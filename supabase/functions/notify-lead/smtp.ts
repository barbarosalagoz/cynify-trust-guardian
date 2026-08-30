// Minimal SMTP submission client: connect, STARTTLS, AUTH LOGIN, send one
// message, quit. Deno globals throughout, so it is guarded as text by
// src/test/lead-notification.test.ts rather than imported by vitest.
//
// Hand-rolled rather than pulled from a library because the whole conversation
// is under a hundred lines, and every SMTP library on npm brings a Node socket
// shim that will not run on this runtime anyway.

import { dotStuff } from "./format.ts";

const CRLF = "\r\n";

export interface SmtpConfig {
  hostname: string;
  port: number;
  username: string;
  password: string;
  timeoutMs: number;
}

/** An SMTP reply: the final three-digit code plus every line of the response. */
export interface Reply {
  code: number;
  text: string;
}

/** Raised for a protocol-level refusal, carrying the server's own words. */
export class SmtpError extends Error {
  constructor(readonly stage: string, readonly reply: Reply) {
    super(`${stage}: ${reply.code} ${reply.text}`);
    this.name = "SmtpError";
  }
}

const withTimeout = <T>(promise: Promise<T>, ms: number, stage: string): Promise<T> =>
  Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`timeout_${stage}`)), ms)
    ),
  ]);

/**
 * Reads until a complete reply has arrived.
 *
 * SMTP replies are multi-line: continuation lines carry a hyphen after the
 * code ("250-STARTTLS") and only the final line uses a space ("250 OK").
 * Stopping at the first newline is the classic bug -- it leaves the rest of
 * EHLO's capability list in the buffer, and every subsequent read is then one
 * reply out of step.
 */
async function readReply(
  conn: Deno.Reader,
  buffer: { rest: string },
  timeoutMs: number,
  stage: string,
): Promise<Reply> {
  const decoder = new TextDecoder();
  const chunk = new Uint8Array(4096);

  for (;;) {
    const lines = buffer.rest.split(CRLF);
    // A complete reply ends with a line matching "NNN " (space, not hyphen).
    for (let i = 0; i < lines.length; i++) {
      if (/^\d{3} /.test(lines[i])) {
        const consumed = lines.slice(0, i + 1);
        buffer.rest = lines.slice(i + 1).join(CRLF);
        const text = consumed.join(" ").trim();
        return { code: Number(consumed[i].slice(0, 3)), text };
      }
    }

    const read = await withTimeout(conn.read(chunk), timeoutMs, stage);
    if (read === null) throw new Error(`connection_closed_during_${stage}`);
    buffer.rest += decoder.decode(chunk.subarray(0, read));
  }
}

async function send(conn: Deno.Writer, line: string, timeoutMs: number, stage: string): Promise<void> {
  await withTimeout(conn.write(new TextEncoder().encode(line)), timeoutMs, stage);
}

async function command(
  conn: Deno.Reader & Deno.Writer,
  buffer: { rest: string },
  line: string,
  expect: number[],
  stage: string,
  timeoutMs: number,
): Promise<Reply> {
  await send(conn, line + CRLF, timeoutMs, stage);
  const reply = await readReply(conn, buffer, timeoutMs, stage);
  if (!expect.includes(reply.code)) throw new SmtpError(stage, reply);
  return reply;
}

const b64 = (value: string): string => {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
};

/**
 * Delivers one message over an authenticated, STARTTLS-upgraded connection.
 *
 * Returns the server's final DATA reply, which carries the provider's queue id
 * -- the one piece of external state that proves the handoff actually
 * happened, rather than that the code merely ran without throwing.
 */
export async function sendMail(
  config: SmtpConfig,
  envelopeFrom: string,
  envelopeTo: string,
  message: string,
): Promise<Reply> {
  const tcp = await withTimeout(
    Deno.connect({ hostname: config.hostname, port: config.port }),
    config.timeoutMs,
    "connect",
  );

  let conn: Deno.Reader & Deno.Writer & Deno.Closer = tcp;
  const buffer = { rest: "" };

  try {
    const greeting = await readReply(conn, buffer, config.timeoutMs, "greeting");
    if (greeting.code !== 220) throw new SmtpError("greeting", greeting);

    await command(conn, buffer, "EHLO cynify.io", [250], "ehlo", config.timeoutMs);
    await command(conn, buffer, "STARTTLS", [220], "starttls", config.timeoutMs);

    // Everything after this point -- crucially AUTH -- is inside TLS.
    conn = await withTimeout(
      Deno.startTls(tcp, { hostname: config.hostname }),
      config.timeoutMs,
      "tls_handshake",
    );
    buffer.rest = "";

    await command(conn, buffer, "EHLO cynify.io", [250], "ehlo_tls", config.timeoutMs);

    await command(conn, buffer, "AUTH LOGIN", [334], "auth_start", config.timeoutMs);
    await command(conn, buffer, b64(config.username), [334], "auth_user", config.timeoutMs);
    await command(conn, buffer, b64(config.password), [235], "auth_password", config.timeoutMs);

    await command(conn, buffer, `MAIL FROM:<${envelopeFrom}>`, [250], "mail_from", config.timeoutMs);
    await command(conn, buffer, `RCPT TO:<${envelopeTo}>`, [250, 251], "rcpt_to", config.timeoutMs);
    await command(conn, buffer, "DATA", [354], "data", config.timeoutMs);

    await send(conn, dotStuff(message) + CRLF + "." + CRLF, config.timeoutMs, "body");
    const accepted = await readReply(conn, buffer, config.timeoutMs, "body_ack");
    if (accepted.code !== 250) throw new SmtpError("body_ack", accepted);

    try {
      await command(conn, buffer, "QUIT", [221], "quit", config.timeoutMs);
    } catch {
      // The message is already accepted; a rude close on QUIT is not a failure.
    }

    return accepted;
  } finally {
    try {
      conn.close();
    } catch {
      // Already closed by the peer.
    }
  }
}

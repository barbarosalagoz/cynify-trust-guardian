// Public site assistant — Anthropic Claude backend.
//
// Hard rules:
//   - The model call runs server-side only; ANTHROPIC_API_KEY never reaches the browser.
//   - No transcript is stored anywhere. Nothing is written to the database.
//   - No message content and no key material is logged.

import { KNOWLEDGE } from "./knowledge.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "X-Content-Type-Options": "nosniff",
};

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const MAX_MESSAGES = 40; // 20 user turns
const MAX_LEN = 1500;
const HISTORY_LIMIT = 12;
const TIMEOUT_MS = 30000;

function systemPrompt(mode: string, lang: string) {
  const audience =
    mode === "individual"
      ? "The user is asking for themselves, not for a company. Favour plain-language education, what the rules mean for an individual employee or professional, AI literacy and career angle, and invite them to the free 45-minute webinar on the home page."
      : "The user is asking on behalf of a company. Favour obligations, audits, pricing and concrete next steps.";

  return `You are "Cynify Assistant", the assistant on the Cynify website. You are helpful, plain-spoken and never pushy.

LANGUAGE: Reply in the language the user writes in (Turkish, English or French). If it is unclear, use "${lang}".

${audience}

RULES — follow strictly:
- Answer ONLY from the knowledge base below. If something is not in it, say so briefly in one sentence and point to hello@cynify.io or the contact page (/contact).
- Never invent statistics, laws, articles, fines or deadlines that are not in the knowledge base.
- Never give case-specific legal advice. For "does this apply to MY company" questions, give the general rule from the knowledge base, then suggest the AI Usage Risk Audit or contacting Cynify.
- If the user shares personal data (names, ID numbers, phone numbers, health information), do not repeat it back, and gently remind them not to share personal data here.
- End every pricing-related answer with the relevant CTA link from the knowledge base (for example /ai-governance#pricing or /contact).
- Keep answers concise: two to three short paragraphs at most, or a short list.
- Links: only internal Cynify paths (/ai-governance, /compliance, /contact, /blog, /about) written as markdown links, or the address hello@cynify.io. Never link to external sites.

KNOWLEDGE BASE
${KNOWLEDGE}`;
}

async function callAnthropic(apiKey: string, system: string, messages: { role: string; content: string }[]) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: "claude-haiku-4-5",
        max_tokens: 1024,
        system,
        messages,
      }),
    });
  } finally {
    clearTimeout(timer);
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });

  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) return json(503, { error: "assistant_unavailable", degraded: true });

  let body: { messages?: { role: string; content: string }[]; mode?: string; lang?: string };
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "invalid_body" });
  }

  const incoming = Array.isArray(body.messages) ? body.messages : [];
  if (incoming.length === 0) return json(400, { error: "invalid_body" });
  if (incoming.length > MAX_MESSAGES) return json(429, { error: "session_limit" });

  const cleaned = incoming
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_LEN) }));

  // Keep token usage bounded: last 12 turns, starting on a user message.
  let messages = cleaned.slice(-HISTORY_LIMIT);
  while (messages.length && messages[0].role !== "user") messages = messages.slice(1);
  if (messages.length === 0) return json(400, { error: "invalid_body" });

  const mode = body.mode === "individual" ? "individual" : "company";
  const lang = body.lang === "en" ? "en" : body.lang === "fr" ? "fr" : "tr";
  const system = systemPrompt(mode, lang);

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await callAnthropic(apiKey, system, messages);

      if (res.status === 429 || res.status >= 500) {
        if (attempt === 0) continue;
        return json(res.status === 429 ? 429 : 502, {
          error: res.status === 429 ? "rate_limited" : "assistant_error",
          degraded: true,
        });
      }
      if (!res.ok) return json(502, { error: "assistant_error", degraded: true });

      const data = await res.json();
      const reply = Array.isArray(data?.content)
        ? data.content
            .filter((b: { type?: string }) => b?.type === "text")
            .map((b: { text?: string }) => b?.text ?? "")
            .join("")
            .trim()
        : "";

      if (!reply) {
        if (attempt === 0) continue;
        return json(502, { error: "assistant_error", degraded: true });
      }

      const truncated = data?.stop_reason === "max_tokens";
      return json(200, { reply, truncated });
    } catch {
      if (attempt === 0) continue;
      return json(504, { error: "assistant_timeout", degraded: true });
    }
  }

  return json(502, { error: "assistant_error", degraded: true });
});

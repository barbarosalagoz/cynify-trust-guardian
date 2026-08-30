import { useEffect, useRef, useState } from "react";
import { X, Send, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/db";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { fallbackAnswer, DEGRADED_NOTICE, TOO_LONG, type FallbackLang } from "./chatFallback";
import { lockupWhite, markWhite } from "@/assets/brand";
import TurnstileWidget from "@/components/security/TurnstileWidget";
import { webinarConfig } from "@/lib/webinar";
import { ALLOWED_FILES, isAllowedPath } from "./chatLinks";

type Msg = { role: "user" | "assistant"; content: string };
type Mode = "company" | "individual" | null;

const MAX_USER_MESSAGES = 20;
const MAX_INPUT_CHARS = 1500;

/** The single permitted external destination: the webinar registration page. */
const ALLOWED_EXTERNAL = webinarConfig.registrationUrl;

const LINK_CLASS = "font-medium text-accent underline underline-offset-2";

/**
 * Inline markdown: `[label](path)` links and `**bold**`.
 *
 * Everything is emitted as React elements with the text passed as children, so
 * it is escaped by React on the way to the DOM. There is no HTML parsing step
 * and no `dangerouslySetInnerHTML` anywhere in this file — which matters more
 * than usual here, because the text being rendered is model output on a public
 * widget, and a prompt injection that persuades the model to emit `<script>`
 * must produce visible text and never markup.
 */
const renderInline = (text: string, keyPrefix: string): React.ReactNode[] => {
  const nodes: React.ReactNode[] = [];
  // One alternation so links and bold are matched in a single left-to-right
  // pass; matching them in two passes would let a link label containing
  // asterisks be rewritten after the link was already built.
  const re = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*\n]+)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;

  while ((m = re.exec(text)) !== null) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    const key = `${keyPrefix}i${i++}`;
    const bold = m[3];

    if (bold !== undefined) {
      nodes.push(
        <strong key={key} className="font-semibold">
          {bold}
        </strong>,
      );
    } else {
      const label = m[1];
      const href = m[2];
      if (href === ALLOWED_EXTERNAL || ALLOWED_FILES.includes(href)) {
        nodes.push(
          <a key={key} href={href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
            {label}
          </a>,
        );
      } else if (isAllowedPath(href)) {
        nodes.push(
          <Link key={key} to={href} className={LINK_CLASS}>
            {label}
          </Link>,
        );
      } else {
        // Unknown destination: keep the words, drop the link. Never render the
        // raw href, which is the part an injection would control.
        nodes.push(label);
      }
    }
    last = m.index + m[0].length;
  }

  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
};

const UL_RE = /^\s*[-*•]\s+(.*)$/;
const OL_RE = /^\s*\d+[.)]\s+(.*)$/;

/**
 * The safe markdown subset the assistant is allowed to use: bold, ordered and
 * unordered lists, links, and blank-line paragraph breaks. Nothing else —
 * headings, tables, images, code fences and raw HTML all fall through as text.
 *
 * Deliberately hand-rolled rather than pulled from a library: the widget ships
 * on every page of the public site, and the subset is small enough that a
 * markdown parser plus a sanitiser would be far more bytes and far more attack
 * surface than the four constructs the assistant actually emits.
 */
const RichText = ({ text }: { text: string }) => {
  const blocks: React.ReactNode[] = [];
  let para: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let k = 0;

  const flushPara = () => {
    if (para.length === 0) return;
    const key = `p${k++}`;
    // pre-wrap so single newlines inside a paragraph survive, as they did
    // before this component understood blocks.
    blocks.push(
      <p key={key} className="whitespace-pre-wrap">
        {renderInline(para.join("\n"), key)}
      </p>,
    );
    para = [];
  };

  const flushList = () => {
    if (!list) return;
    const { ordered, items } = list;
    const key = `l${k++}`;
    const className = `${ordered ? "list-decimal" : "list-disc"} space-y-1 pl-5`;
    const children = items.map((item, n) => <li key={n}>{renderInline(item, `${key}n${n}`)}</li>);
    blocks.push(
      ordered ? (
        <ol key={key} className={className}>
          {children}
        </ol>
      ) : (
        <ul key={key} className={className}>
          {children}
        </ul>
      ),
    );
    list = null;
  };

  for (const line of text.split("\n")) {
    const ol = OL_RE.exec(line);
    const ul = ol ? null : UL_RE.exec(line);

    if (ol || ul) {
      flushPara();
      const ordered = ol !== null;
      const item = ol ? ol[1] : (ul as RegExpExecArray)[1];
      // A change of list type closes the current list and opens a new one,
      // rather than silently rendering ordered items with bullets.
      if (list && list.ordered !== ordered) flushList();
      if (!list) list = { ordered, items: [] };
      list.items.push(item);
      continue;
    }

    flushList();
    if (line.trim() === "") {
      flushPara();
      continue;
    }
    para.push(line);
  }

  flushList();
  flushPara();

  return <div className="space-y-2">{blocks}</div>;
};

const copy = {
  tr: {
    open: "Cynify yapay zekâ asistanını aç",
    close: "Kapat",
    title: "Cynify Asistanı",
    aiBadge: "Yapay zekâ",
    disclosure:
      "Bir yapay zekâ asistanıyla konuşuyorsunuz — insan bir temsilciyle değil. Cynify hakkında genel bilgi verir, hata yapabilir ve hukuki danışmanlık sunmaz. Görüşme kayıtları saklanmaz. İnsan bir uzmana ulaşmak için hello@cynify.io.",
    intro: "Merhaba. Cynify hakkında sorularınızı yanıtlayabilirim. Önce şunu netleştirelim:",
    company: "Şirketim için soruyorum",
    individual: "Kendim için soruyorum",
    placeholder: "Sorunuzu yazın…",
    send: "Gönder",
    notice: "Bu asistan genel bilgi verir; hukuki danışmanlık değildir. Lütfen kişisel veri paylaşmayın.",
    limit: "Bu oturumdaki mesaj sınırına ulaştınız. Devamı için hello@cynify.io adresine yazabilirsiniz.",
    error: "Şu anda yanıt veremiyorum. Lütfen tekrar deneyin veya hello@cynify.io adresine yazın.",
    verification: "Lütfen güvenlik doğrulamasının tamamlanmasını bekleyin.",
  },
  en: {
    open: "Open the Cynify AI assistant",
    close: "Close",
    title: "Cynify Assistant",
    aiBadge: "AI",
    disclosure:
      "You are chatting with an AI assistant, not a human agent. It gives general information about Cynify, can make mistakes and does not provide legal advice. Conversations are not stored. To reach a person, write to hello@cynify.io.",
    intro: "Hello. I can answer questions about Cynify. First, let's clarify one thing:",
    company: "Asking for my company",
    individual: "Asking for myself",
    placeholder: "Type your question…",
    send: "Send",
    notice: "This assistant gives general information, not legal advice. Please do not share personal data.",
    limit: "You have reached the message limit for this session. Write to hello@cynify.io to continue.",
    error: "I can't answer right now. Please try again or write to hello@cynify.io.",
    verification: "Please wait for the security verification to complete.",
  },
} as const;

const ChatAssistant = () => {
  const { lang } = useLanguage();
  const t = copy[lang === "en" ? lang : "tr"];
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [degraded, setDegraded] = useState(false);
  const [tooLong, setTooLong] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [verificationError, setVerificationError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const fallbackLang: FallbackLang = lang === "en" ? lang : "tr";

  const userCount = messages.filter((m) => m.role === "user").length;
  const limited = userCount >= MAX_USER_MESSAGES;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading, mode]);

  useEffect(() => {
    if (open && messages.length === 0) setDegraded(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (open && mode) inputRef.current?.focus();
  }, [open, mode, loading]);

  // Move focus into the panel on open. Without this, focus stays on the
  // launcher and a screen-reader user is never taken to the disclosure --
  // which, with aria-describedby below, is announced with the dialog's name.
  // A disclosure assistive technology never surfaces is hard to defend as
  // "clear and distinguishable", however well it renders visually.
  useEffect(() => {
    if (open) dialogRef.current?.focus();
  }, [open]);

  const send = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading || limited) return;
    if (clean.length > MAX_INPUT_CHARS) {
      setTooLong(true);
      return;
    }
    setTooLong(false);

    if (!degraded && !turnstileToken) {
      setVerificationError(t.verification);
      return;
    }

    setVerificationError("");
    const tokenForRequest = turnstileToken;
    const next: Msg[] = [...messages, { role: "user", content: clean }];
    setMessages(next);
    setInput("");

    if (degraded) {
      setMessages([...next, { role: "assistant", content: fallbackAnswer(clean, fallbackLang) }]);
      return;
    }

    setLoading(true);
    try {
      setTurnstileToken(null);
      const { data, error } = await supabase.functions.invoke("site-chat", {
        body: {
          messages: next,
          mode,
          lang,
          turnstileToken: tokenForRequest,
        },
      });
      if (error || !data?.reply) throw new Error("failed");
      setMessages([...next, { role: "assistant", content: data.reply as string }]);
    } catch {
      setDegraded(true);
      setMessages([...next, { role: "assistant", content: fallbackAnswer(clean, fallbackLang) }]);
    } finally {
      setLoading(false);
      setTurnstileResetKey((value) => value + 1);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? t.close : t.open}
        aria-expanded={open}
        className="fixed bottom-5 right-4 z-[70] inline-flex h-14 w-14 items-center justify-center rounded-full bg-accent shadow-lg shadow-[hsl(var(--cynify-navy)/0.35)] transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:bottom-6 md:right-6"
      >
        {open ? (
          <X className="h-6 w-6 text-[hsl(var(--cynify-navy))]" />
        ) : (
          <>
            <img src={markWhite} role="img" alt="" aria-hidden="true" width={28} height={28} className="h-7 w-7 object-contain" />
            {/* The launcher is the first point of exposure to the assistant.
                Article 50(5) speaks of "first interaction OR exposure", and on
                the stricter reading opening the widget is the exposure. Marking
                the launcher costs nothing and removes the ambiguity, so the
                visitor meets an AI marker before anything else on either
                reading. aria-hidden because the button's accessible name
                already names the assistant as AI in the active locale --
                without this it would be announced twice. */}
            <span
              data-testid="ai-launcher-badge"
              aria-hidden="true"
              className="pointer-events-none absolute -top-1 -right-1 rounded-full border border-white/30 bg-[hsl(var(--cynify-navy))] px-1.5 py-0.5 text-[10px] font-semibold leading-none tracking-wide text-white"
            >
              AI
            </span>
          </>
        )}
      </button>

      {open && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="false"
          aria-label={t.title}
          aria-describedby="cynify-ai-disclosure"
          tabIndex={-1}
          className="fixed inset-x-0 bottom-0 z-[65] flex max-h-[85dvh] flex-col overflow-hidden rounded-t-2xl border border-border bg-background shadow-2xl md:inset-x-auto md:bottom-24 md:right-6 md:h-[560px] md:w-[380px] md:rounded-2xl"
        >
          <div className="flex items-center justify-between gap-3 bg-[hsl(var(--cynify-navy))] px-4 py-3">
            <img src={lockupWhite} role="img" alt="Cynify" width={110} height={28} className="h-6 w-auto object-contain" />
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                {t.aiBadge}
              </span>
              <span className="rounded-full border border-white/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white/80">
                {lang}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.close}
                className="rounded-full p-1 text-white/80 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Article 50(5): the disclosure must reach the user at the latest at
              the time of the first interaction, in a clear and distinguishable
              form. It is deliberately OUTSIDE the scrolling message area below
              -- inside it, the scroll-to-bottom effect could carry it out of
              view before the first message was ever sent. Do not move this
              back into the scroll container. See
              compliance/article50-decision-log.md. */}
          <p
            id="cynify-ai-disclosure"
            data-testid="ai-disclosure"
            role="note"
            className="shrink-0 border-b border-accent/40 bg-accent/10 px-4 py-3 text-[13px] font-medium leading-relaxed text-foreground"
          >
            {t.disclosure}
          </p>

          {degraded && (
            <p className="border-b border-border bg-muted px-4 py-2 text-xs text-muted-foreground">
              {DEGRADED_NOTICE[fallbackLang]}
            </p>
          )}

          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            <p className="text-sm leading-relaxed text-muted-foreground">{t.intro}</p>
            {!mode && (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setMode("company")}
                  className="rounded-xl border border-border px-3 py-2.5 text-left text-sm font-medium transition-colors hover:border-accent hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {t.company}
                </button>
                <button
                  type="button"
                  onClick={() => setMode("individual")}
                  className="rounded-xl border border-border px-3 py-2.5 text-left text-sm font-medium transition-colors hover:border-accent hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {t.individual}
                </button>
              </div>
            )}
            {mode && messages.length === 0 && (
              <p className="text-xs font-medium text-foreground">
                {mode === "company" ? t.company : t.individual}
              </p>
            )}
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
                {m.role === "user" ? (
                  // The visitor's own words are never parsed as markdown. Their
                  // text is echoed verbatim, so treating it as markup would let
                  // someone type a link into their own transcript for no gain.
                  <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl bg-[hsl(var(--cynify-navy))] px-3.5 py-2.5 text-sm leading-relaxed text-white">
                    {m.content}
                  </div>
                ) : (
                  <div
                    data-testid="assistant-message"
                    className="max-w-full text-sm leading-relaxed text-foreground"
                  >
                    <RichText text={m.content} />
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> …
              </div>
            )}
            {tooLong && <p className="text-sm text-muted-foreground">{TOO_LONG[fallbackLang]}</p>}
            {limited && <p className="text-sm text-muted-foreground">{t.limit}</p>}
          </div>

          <div className="border-t border-border px-3 pb-3 pt-2">
            {mode && !degraded && (
              <TurnstileWidget
                action="site_chat"
                onTokenChange={(token) => {
                  setTurnstileToken(token);
                  if (token) setVerificationError("");
                }}
                resetKey={turnstileResetKey}
                compact
                lang={lang}
                className="mb-2 overflow-hidden"
              />
            )}
            {verificationError && (
              <p className="mb-2 text-xs text-destructive" role="alert">
                {verificationError}
              </p>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void send(input);
              }}
              className="flex items-end gap-2"
            >
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                disabled={!mode || limited}
                onChange={(e) => {
                  setInput(e.target.value);
                  if (tooLong) setTooLong(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void send(input);
                  }
                }}
                placeholder={t.placeholder}
                aria-label={t.placeholder}
                className="max-h-28 min-h-[42px] flex-1 resize-none rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
              />
              <button
                type="submit"
                aria-label={t.send}
                disabled={!mode || limited || loading || !input.trim() || (!degraded && !turnstileToken)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-[hsl(var(--cynify-navy))] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            <p className="mt-2 text-[11px] leading-snug text-muted-foreground">{t.notice}</p>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatAssistant;

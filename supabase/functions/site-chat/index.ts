// Public site assistant.
//
// Hard rules:
//   - The model call runs server-side only; LOVABLE_API_KEY never reaches the browser.
//   - No transcript is stored anywhere. Nothing is written to the database.
//   - No message content is logged.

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
const MAX_LEN = 1200;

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
- Keep answers short: 2-5 sentences or a short list. Plain text only — no markdown, no asterisks, no headings.

KNOWLEDGE BASE
${KNOWLEDGE}`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });

  const apiKey = Deno.env.get("LOVABLE_API_KEY");
  if (!apiKey) return json(500, { error: "assistant_unavailable" });

  let body: { messages?: { role: string; content: string }[]; mode?: string; lang?: string };
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "invalid_body" });
  }

  const incoming = Array.isArray(body.messages) ? body.messages : [];
  if (incoming.length === 0) return json(400, { error: "invalid_body" });
  if (incoming.length > MAX_MESSAGES) return json(429, { error: "session_limit" });

  const messages = incoming
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_LEN) }));

  const mode = body.mode === "individual" ? "individual" : "company";
  const lang = body.lang === "en" ? "en" : body.lang === "fr" ? "fr" : "tr";

  try {
    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": apiKey,
        "X-Lovable-AIG-SDK": "fetch",
      },
      body: JSON.stringify({
        model: "google/gemini-3.6-flash",
        messages: [{ role: "system", content: systemPrompt(mode, lang) }, ...messages],
      }),
    });

    if (res.status === 429) return json(429, { error: "rate_limited" });
    if (res.status === 402) return json(402, { error: "credits_exhausted" });
    if (!res.ok) return json(502, { error: "assistant_error" });

    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) return json(502, { error: "assistant_error" });

    return json(200, { reply: reply.trim() });
  } catch {
    return json(502, { error: "assistant_error" });
  }
});

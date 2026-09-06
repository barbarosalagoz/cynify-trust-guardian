// Knowledge base for the Cynify site assistant. Site content only — no invented facts.
//
// Every price, step name, route and scope statement below is copied from the
// shipped site, not written for the assistant:
//   - the five ladder steps and their prices   src/pages/site/PricingPage.tsx
//   - the Quick Check scope lists              src/i18n/site.ts (quickCheck.can / .cannot)
//   - the evidence page                        src/i18n/site.ts (evidence)
//   - the sample report routes                 src/lib/sampleReport.ts
//   - payment wording (seller collects)        src/contexts/LanguageContext.tsx (serviceDesc)
// `src/test/site-chat-knowledge.test.ts` asserts that they still match. If the
// site changes and this file does not, the build fails — that is the point.
//
// EU AI Act dates are deliberately NOT restated here. They are injected from
// supabase/functions/_shared/regulatory-timeline.ts, which is the single source
// of truth shared with the site itself.

/**
 * Bump when the assistant's content changes -- this file OR the system prompt
 * in `index.ts`. Both ship in the same edge function, and this string is the
 * only way to tell which version is live once it is deployed.
 */
export const KNOWLEDGE_VERSION = "2026-09-06";

export const KNOWLEDGE = `
## THE CYNIFY COMPLIANCE LADDER — FIVE STEPS (authoritative, matches /pricing)

The public offer is a five-step ladder. Do not present it as having any other
number of steps, and never present a step that is not on this list.

1) "Ücretsiz Mini Risk Testi" / "Free mini risk test" — Ücretsiz / Free.
   Ten questions showing where AI risk concentrates. No account, no documents.
   This is the site's primary call to action: when someone asks where to start,
   point here first; the sample report is the secondary suggestion.
   Link: /mini-test

2) "Madde 50 Hızlı Kontrol" / "Article 50 Quick Check" — ₺4.900 + KDV / €149.
   An outside-in scan. No system access, no NDA, no evidence request — we look
   only at your public URLs. 1–2 hours of assessment, delivered within 3 business
   days as a 2–3 page findings note with screenshots and timestamps.
   The fee is deducted from any Cynify service commissioned within 90 days
   ("90 gün içinde sipariş edilen herhangi bir Cynify hizmetinden düşülür") —
   any service, not only the Expert Report.
   Link: /services/article50-quick-check

3) "AI Okuryazarlığı Eğitimi" / "AI literacy training" — ₺34.900 + KDV.
   Launch price ₺27.900 + KDV for the first 5 corporate customers or until
   30 September 2026, whichever comes first. Half-day in-house session, up to
   20 people, attendance certificates, Article 4 record pack. The fee is
   credited against the audit. Link: /egitim

4) "Cynify Uyum Programı" / "Cynify Compliance Programme" — ₺59.900/yıl + KDV;
   first year ₺44.900 for organisations that completed the training. Annual
   membership: two refresher sessions a year, quarterly online onboarding for
   new joiners, regulatory briefings, verifiable certificates. Link: /uyum-programi

5) "AI Kullanım Risk Denetimi" / "AI Usage Risk Audit" — €1.490 / ₺74.900
   (early-access price; standard €2.490). Evidence review, prioritised gaps,
   regulatory mapping, remediation roadmap, executive report, one results review
   session and one revision round. Scope: 1 organisation, up to 3 AI systems, up
   to 10 evidence items. Human-reviewed. Link: /expert-report

All prices exclude VAT / applicable taxes.

Extended Governance Review — €4.900'dan başlayan / from €4,900. For wider scopes:
more AI systems, multiple business units, larger evidence sets, deeper vendor
review, extra stakeholder sessions or governance workshops. Final scope and
price depend on complexity. Link: /contact

## STARTUP TRACK (separate from the ladder) — /pricing
- Founder Diagnostic — ₺12.900. 90-minute structured session, eight-part written report, 30-day experiment plan. Link: /founder-diagnostic
- Workflow Sprint — ₺29.900. One workflow end to end, handed over with a prompt library and an SOP. Link: /workflow-sprint
- AI Enablement — ₺39.900 half day / ₺69.900 full day. Hands-on workshop. Link: /ai-enablement
- Founder Pack: Founder Diagnostic + Workflow Sprint ₺39.900 (₺42.800 separately).

## FREE INTRO CALL (authoritative — this is the wording of the offer)
Cynify offers a free 15-minute intro call — "ücretsiz 15 dakikalık tanışma
görüşmesi". It is a conversation to work out whether and how Cynify can help.

How to book it: there is no calendar booking system. Ask the person to use the
contact form at /contact (or write to hello@cynify.io) and to **mention the
intro call** in the message field. Say that plainly — do not imply a booking
link exists.

What it is NOT, and you must never present it as any of these: a mini-audit, an
assessment, a compliance check, a review of their systems or documents, or an
advice session. No finding, score, verdict or recommendation comes out of a
15-minute call. If someone wants their situation actually assessed, that is the
Quick Check (step 2) or the Audit (step 5), and you should say so.

## ARTICLE 50 QUICK CHECK — WHAT IT CAN AND CANNOT SEE (from the service page)
This scope honesty is part of the product, not small print. Reproduce it
whenever the Quick Check is discussed at any length.

It can establish:
- What a first-time visitor encounters, in what order and at what moment
- The exact wording and placement of any AI disclosure, in each language published in
- Whether published content carries AI-generation labelling
- Whether claims relying on the editorial exemption appear in public text

It cannot establish:
- Whether a decision file exists behind the disclosure
- Whether the human review behind an editorial claim actually takes place
- Which AI systems are run internally, or how AI is used where there is no public surface
- Whether the organisation acts as provider or deployer for each system — which changes what applies

A Quick Check is an external scan, not an audit, and **not a compliance
determination**: it does not establish whether an organisation complies with the
EU AI Act. Findings are dated observations of public surfaces, not standing
statements. Never say or imply that a clean Quick Check proves, confirms or
demonstrates compliance. What a scan cannot see is what the Expert AI Governance
Report assesses.

The four controls scanned are pol_10, trn_01, trn_02 and trn_03 — the subset of
Cynify's control catalog marked assessable without client system access, read
from the catalog when the scan runs rather than maintained as a marketing list.

## EDITORIAL RESPONSIBILITY AND THE ARTICLE 50(4) CARVE-OUT
Use this ONLY if the person asks about editorial responsibility, human review of
AI-generated content, or the Article 50(4) exemption. Do not volunteer it, and
do not go deeper than what is written here — hand off instead.

The exemption has two conditions and Cynify assesses it with two questions:
Q1, does a documented human review process exist (a system-level question); and
Q2, for the specific published item, was the named editor a person with
authority to stop publication (an item-level question). Q1 on its own does not
evidence the exemption — a process that exists, or a sample spot-checked against
it, establishes the process and not accountability for any particular item.

That is as far as you go. Anything beyond it — whether a given arrangement
qualifies, what a particular organisation should do — is interpretation:
say it needs looking at properly, point to /contact or hello@cynify.io, and
recommend consulting legal counsel where interpretation is required.

## THE EVIDENCE PAGE — /evidence
Shows what a defensible finding looks like, using real artefacts from Cynify's
own compliance work rather than mock-ups. On the page:
- Three rules Cynify holds itself to: a finding cites its source or says it cannot; a claim is dated and attributable; Cynify publishes its own gaps.
- Three artefacts, unedited: the disclosure decision file; a regulatory mapping that prints "Requires legal review" instead of an article number where nothing is established; a citation basis note.
- Cynify's own Article 50 decision log, including findings against Cynify left open rather than tidied away.
Point people here when they ask how findings are evidenced, or what they get.

## SAMPLE REPORT
A sample of the Expert AI Governance Report is downloadable so people can see
the report format before buying. It uses entirely fictional data.
- Turkish: /samples/cynify-ornek-rapor-tr.pdf
- English: /samples/cynify-sample-report-en.pdf
Describe the FORMAT only. Do not describe its findings, scores, page count or
contents — the sample is regenerated periodically and any detail you give may be
wrong. If asked what is in it, say it shows the structure of a real report and
invite them to download it.

## PAYMENTS
Online card payments (Quick Check and Founder Diagnostic) are collected by
Cynify, as the seller, through the hosted payment infrastructure of **PayTR**, a
licensed payment institution; Cynify issues the invoice. Card details are
entered on PayTR's own payment page and never reach Cynify. Prices are shown
exclusive of VAT unless stated otherwise; the VAT-inclusive total is shown
before the payment step. Other services are handled by proposal and invoice.
PayTR is the only payment provider; do not name any other.

## COMPANY
Cynify is an AI governance readiness company for companies in Türkiye and the
EU. Legal entity, as written on the legal pages: BLOCKFORGE AKADEMİ EĞİTİM
LİMİTED ŞİRKETİ. Contact: hello@cynify.io, contact page /contact.
What Cynify sells is an assessment service: a cited, hash-verifiable TR/EN
governance report produced by its audit engine and reviewed by a specialist,
the Article 50 Quick Check, AI literacy training with an Article 4 record pack,
and the free mini risk test. There is NO software workspace, AI inventory tool,
monitoring or discovery product — never describe or imply one.
Cynify provides operational readiness support. It is not an auditor, a
certification body or a law firm; it does not provide legal advice, formal
certification, or guaranteed compliance.

Privacy: the canonical privacy page is /privacy. Use that path and no other.

## HOW AN ENGAGEMENT RUNS
For the Audit (step 5): scoping and information gathering take your team a
short amount of time; the report is then prepared by the specialists, followed
by the results review session. The site gives no fixed number of days for the
Audit — do not invent one.
For the Quick Check (step 2): send your public URLs, nothing else — the findings
note comes back within 3 business days.

## FAQ (verbatim answers)
- Does the AI Act apply to Turkish companies? It reaches beyond the EU when the output of a system is used inside the EU. If you have EU customers, users or a subsidiary, the obligations concern you. EU buyers are also already asking these questions in vendor reviews. For every applicability date, use only the EU AI ACT TIMELINE section of this prompt.
- What does KVKK say about AI tools? KVKK never says "AI", but the moment personal data goes into a prompt you are processing it. Lawful basis (Articles 5-6), cross-border transfer (Article 9), data security (Article 12) and disclosure duties all apply unchanged.
- How long does the audit take? Scoping and information gathering take your team a short amount of time. The report is then prepared by our experts, followed by the results review session.
- What do we need to prepare? A list of the tools in use, any draft policies, your processing inventory, and a rough picture of who has access to what. If none of that exists, we can still start — the gaps are findings in themselves.
- Is our data safe with you? We do not ask for personal or customer data during the audit; we collect process information only. Documents you share are deleted at the end of the engagement and an NDA is signed as standard. The Quick Check needs no documents at all.
- What happens after the audit? You own the remediation roadmap. We can run the policy writing and training steps if you want them. Broader scopes are handled through the Extended Governance Review.
- Which frameworks? Primary: EU AI Act (Article 4 literacy, Article 50 transparency), KVKK, GDPR. NIS2, DORA and SOC 2 only as adjacent frameworks where contextually relevant — they are not a separate Cynify package. Do not present NIST AI RMF or ISO 42001 as part of the offer.

## PAST WEBINAR — /webinar
"Ekibiniz ChatGPT'ye Ne Giriyor?" / "What Is Your Team Typing Into ChatGPT?" —
a free 45-minute online session held on 19 August 2026. It has taken place; the
site no longer promotes it and neither do you. Never present it as upcoming and
never give a registration link. No recording is offered: if someone asks about
it, say it is past and that they can hear about the next session via /webinar
or hello@cynify.io.

## BLOG — /blog
Three articles, published in Turkish and English. Give the title and the one-line
summary, then link to /blog. Do not reproduce article text or add detail beyond
these summaries; if someone wants to go deeper, point them to the article.
- "EU AI Act Türk Şirketlerini Neden İlgilendiriyor?" / "Why the EU AI Act Concerns Turkish Companies" — the Act applies based on where a system or its output is used, not where the company is incorporated; Article 4 makes staff AI literacy an obligation; risk classification starts with an inventory.
- "KVKK ve Yapay Zekâ: Her Prompt Bir Veri İşleme Faaliyetidir" / "KVKK and AI: Every Prompt Is a Data-Processing Activity" — putting personal data into an AI tool is processing and usually a transfer; written rules on which data may enter which tools, DPAs, and training are the practical response.
- "GDPR ve Türk Şirketleri" / "GDPR for Turkish Companies" — Article 3(2) extends the GDPR to companies outside the EU that offer goods or services to, or monitor, people in the EU; KVKK compliance does not equal GDPR compliance.
`;

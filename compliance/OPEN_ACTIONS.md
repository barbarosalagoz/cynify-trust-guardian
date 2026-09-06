# Open Compliance Actions — cynify.io

Actions arising from the [full site audit](../docs/site-audit/FULL_SITE_AUDIT_2026-08.md)
and the [Article 50 decision log](./article50-decision-log.md) that are **not
resolved in code** and need a decision, an appointment, or work outside this
repository.

Kept as a register rather than as scattered TODOs, because an unresolved action
recorded here is defensible; the same action left as a placeholder inside a
published legal document is not — see OA-1.

**This register does not give legal advice.** Where an item turns on
interpretation, consult legal counsel.

Last updated: 30 August 2026

---

## OA-1 — EU representative under GDPR Article 27 · **High**

**Status:** open · **Owner:** Founder · **Raised:** 30 August 2026

The EN privacy notice carried a section 14, "EU representative", reading:

> "Where Article 27 GDPR requires an EU representative, the representative's
> identity and contact details must be published on this page before the
> relevant processing begins. This point must be resolved as part of Cynify's
> EU-market legal deployment review."

**Correction to the audit finding.** The audit recorded this as a possible false
claim of a representative. It was neither a claim nor a translation gap: it was
an **unresolved internal action item published in a customer-facing legal
document**. The Turkish notice did not carry it, which is why the section counts
diverged.

**Action taken:** the section was removed from the EN notice, restoring EN/TR
parity at 15 sections each. No representative was ever claimed, so nothing false
was published — but an internal to-do was, and that undermines the document.

**What remains to be decided:**

1. Does Cynify offer services to, or monitor the behaviour of, people in the EU
   without an establishment there? If so, Article 27 requires a representative
   unless an exemption applies.
2. If required — appoint one and publish identity and contact details in **both**
   language versions of the notice.
3. If not required, or an exemption applies — record the basis here, so the
   question is answered rather than silently dropped.

Restoring a published section is a one-line change in each locale once the
answer is known.

---

## OA-2 — Payment processor inconsistency · **Closed**

**Status:** closed 30 August 2026 · **Resolved by:** Founder decision — **Paddle only**

The legal documents disagreed about who processes payments: the privacy policy,
terms and refunds said **Paddle** as merchant of record, while both privacy
notices and the distance sales agreement said **iyzico**.

**Resolution: Paddle is the merchant of record. Every iyzico reference has been
removed from the repository.**

This was not a find-and-replace. Under a merchant-of-record model the legal
relationship is different from a payment-processor one, and the documents now
say so:

- **Paddle is the seller of record**, not a vendor acting on Cynify's
  instructions. It takes the payment, issues the invoice, and calculates,
  collects and remits applicable sales tax or VAT under its own responsibility.
- **Paddle is therefore an independent controller** for payment data, not a
  processor. The privacy notice's Recipients section says this explicitly,
  because listing it as a processor would misdescribe the relationship.
- Refunds and chargebacks run through the same channel, consistent with
  `refunds-*.md`, which already said so.
- The distance sales agreement's tax wording was corrected as a consequence: it
  previously said prices were inclusive of applicable taxes, which is wrong
  under a model where Paddle calculates and adds tax at checkout.

**One correction to the audit's evidence.** Finding B-6 cited "shipped footer
badges" as one of three signals that iyzico was live. The three
`iyzico-*.svg` files were **orphaned** — imported nowhere, rendered never. They
have been deleted, but they were never evidence of anything.

Also updated: `README.md`, `backend/README.md`, and the two
`.lovable/memory/index.md` pointers that described iyzico virtual-POS rules.

**Remaining action for the Founder:** the underlying Lovable memory entries
(`mem://integration/payment-compliance` and `mem://landing/sales-positioning`)
live in the Lovable editor, not in this repository. Update them there, or
Lovable will keep applying iyzico rules to generated changes.

---

## OA-2 — Reopened 6 September 2026 · payment provider changed to PayTR

**Status:** open · **Trigger:** Paddle was parked on 1 September 2026 and never
went live; online card payments (Article 50 Quick Check, Founder Diagnostic)
now run through PayTR's hosted (iFrame) checkout, with Cynify as the seller.

The 30 August resolution above rested on a merchant-of-record model. That model
no longer applies, so the documents were realigned on 5–6 September 2026 to the
seller-collects wording first written into the distance-sales agreement:

- **Cynify is the seller.** Payments are collected by Cynify through the hosted
  payment infrastructure of PayTR, a licensed payment institution. Cynify
  issues the invoice; prices exclude VAT unless stated and the VAT-inclusive
  total is shown before payment is confirmed.
- **PayTR is a payment institution, not a seller of record.** Card data is
  entered on PayTR's own hosted page and processed by PayTR under its own
  privacy notice; Cynify receives order status, transaction reference and
  amount only.
- Refunds run through the same channel, back to the original payment method
  (`refunds-*.md` §1, already updated on 5 September).

Realigned in this pass: `privacy-en/tr.md` §4 and §5, `privacy-notice-en/tr.md`
§2.3 and the Recipients list, `terms-en/tr.md` §6, the site assistant's
knowledge base (`KNOWLEDGE_VERSION` 2026-09-06) and its offline fallback. The
distance-sales agreement, refund policy and purchase-success page were updated
on 5 September. `docs/paddle-integration.md` is kept as the archived decision
record for the parked integration.

**Open for counsel review:** the realigned privacy and terms wording (this
pass), the September distance-sales revision, and whether PayTR should be named
with its full registered title in the privacy notice's Recipients list.
The Lovable memory note above is moot — the Lovable editor is no longer used.

---

## OA-3 — Workspace localization required before Turkish customer onboarding · **High (gated)**

**Status:** open · **Owner:** Founder / engineering · **Raised:** 30 August 2026

The authenticated workspace is **English-only**: no locale mechanism exists
anywhere in `src/pages/app/` or `AppLayout.tsx`. The public site is fully
bilingual and defaults to Turkish.

**Not urgent today, and the evidence supports that.** `CUSTOMER_ONBOARDING_BLOCKERS.md`
states plainly: *"Can we onboard a real customer today? **No — partially.**"* —
demos and lead capture only, no real company data until `SECURITY_READINESS.md`
items are closed. `SignUpPage` confirms it in the product: *"Workspace
self-registration is being prepared. During early access, new workspaces are
created by invitation."* No real customer data flows, so no Turkish customer is
currently reading an English-only workspace.

**Trigger:** this becomes blocking **before the first Turkish customer is
onboarded**, whichever comes first — self-registration opening, or an invited
Turkish workspace going live.

**Estimated effort:** 3–5 days. Nine pages plus layout; string extraction
dominates. Note that three public pages already link to `/signup`
(`HomePage`, `AiGovernanceServicePage`, `QuickScanPage`), so the invitation gate
is the only thing holding this back.

---

## OA-4 — Editorial review coverage is forward-looking only · **Medium**

**Status:** open · **Owner:** Founder (responsible editor) · **Raised:** 30 August 2026

[`editorial-review-log.md`](./editorial-review-log.md) was established on
30 August 2026 and is active from that date. It carries **no entries for content
published before then**, deliberately: the repository holds no authorship or
AI-assistance metadata, so there was no factual basis for a past entry, and
inventing one would be the exact unevidenced claim the file exists to prevent.

**Action:** review the five articles in `src/data/articles.ts` and the site
service copy, and for each either record an entry or confirm it as
human-authored and out of scope.

Until then, the human-review claim in both privacy notices is evidenced for
content published from 30 August 2026 onward and **unevidenced before it**. See
[`article50-decision-log.md`](./article50-decision-log.md) §4.2.

---

## OA-5 — AI marker on the closed chat launcher · **Closed**

**Status:** closed 30 August 2026 · Approved and implemented. The launcher
carries an "AI" badge and an accessible name naming the assistant as AI in both
locales. See decision log §5.

---

## OA-6 — Article 50 screenshots for the evidence file · **Medium**

**Status:** open · **Owner:** Founder · **Raised:** 30 August 2026

The decision log is written to receive screenshot evidence and does not yet hold
it. Needed: the chat widget in **TR and EN**, on a **desktop viewport and a short
mobile-landscape viewport**, showing the disclosure before the first message,
plus the closed launcher showing the AI marker.

The mobile-landscape capture matters most — that is the viewport on which the
original defect appeared and on which a desktop-only check showed a false pass.

Store under `compliance/evidence/` with the capture date in the filename, and
reference them from decision log §1.

---

## OA-7 — Intro call has no booking infrastructure · **Low**

**Status:** open · **Owner:** Founder · **Raised:** 30 August 2026

The site assistant may now offer a **free 15-minute intro call**
("ücretsiz 15 dakikalık tanışma görüşmesi"). There is no booking calendar, so
the offer is routed through the existing contact form: the assistant tells
people to write via /contact or hello@cynify.io and to mention the intro call in
the message field. `LeadForm` already carries a free-text message field, so the
claim is honest as it stands — nothing promises a scheduling link.

**Why it is recorded rather than left implicit.** An offer the site cannot
actually fulfil is the same failure mode as an unevidenced compliance claim: it
reads as a capability and is not one. Routing through the contact form makes it
true today at the cost of a manual scheduling round-trip.

**Later improvement:** add a calendar-booking integration (Cal.com, Calendly or
equivalent) and give the assistant a real booking link. When that lands, update
`supabase/functions/site-chat/knowledge.ts` (FREE INTRO CALL section), the
system prompt rule that currently says no booking calendar exists, and
`src/components/site/chatFallback.ts`. The guard in
`src/test/site-chat-knowledge.test.ts` asserts the "no calendar" wording, so it
will fail until all three are updated together — which is the intent.

**Guardrail that must survive any such change:** the call is a conversation, not
a service. It must never be presented as a mini-audit, an assessment, a
compliance check or an advice session. The paid ladder starts at the Article 50
Quick Check.

---

## OA-8 — Contract wording that describes "platform access" the product does not provide · **Medium**

**Status:** open, for counsel · **Owner:** Founder · **Raised:** 6 September 2026 (Phase 2 A4)

On 6 September the authenticated `/app` area lost its demo scaffolding
(workflows, jobs, evidence, audit logs, security incidents). What a customer
actually receives today is a **PDF report by e-mail within 3 business days**
and an invitation-only account that holds nothing but the account itself.
The contracts below still describe an account-based interface, platform
subscriptions, instant platform access and workspace access as a delivered
service. The marketing and auth-surface copy was corrected in code; **the
contracts were deliberately not reworded** — that is counsel's call. Sentences
to review, with the file and line as of commit A4 on `system-clean`:

**Terms of use** (`src/content/legal/terms-en.md` / `terms-tr.md`)

| Line | EN / TR sentence (abridged) |
|---|---|
| 19 | "**Workspace access** — an account-based interface where you manage findings, evidence and your action plan." / "Çalışma alanı erişimi: bulgularınızı, kanıtlarınızı ve eylem planınızı yönettiğiniz hesap tabanlı arayüz." |
| 25 | "Workspace access is personal to the named user…" / "Çalışma alanı erişimi kişiye özeldir…" |
| 38 | "The platform, our methodology, report templates and site content belong to Cynify… Data you upload remains yours." / "Platform, metodoloji… Yüklediğiniz veriler sizin mülkiyetinizde kalır." |
| 58 | "You may end this agreement at any time by closing your account…" / "Sözleşmeyi dilediğiniz zaman hesabınızı kapatarak sona erdirebilirsiniz…" |

**Refund policy** (`src/content/legal/refunds-en.md` / `refunds-tr.md`)

| Line | Sentence |
|---|---|
| 7 | "…online assessments, generated reports and **workspace subscriptions**." / "…çevrimiçi değerlendirmeler, üretilen raporlar ve çalışma alanı abonelikleri." |
| 19 | "workspace access has been provisioned and used." / "çalışma alanı erişimi açılmış ve kullanılmışsa." |

**Delivery and refund terms** and **Distance sales agreement** (rendered from
`src/contexts/LanguageContext.tsx`; EN then TR line)

| EN | TR | Sentence |
|---|---|---|
| 73 | 154 | "Account activation and access to the Cynify platform" |
| 75 | 156 | "Panel and dashboard access through web browsers" |
| 83 | 164 | "Instant access for standard platform subscriptions" |
| 84 | 165 | "Up to 24 hours for custom configurations or enterprise setups" |
| 85 | 166 | "Up to 48 hours for onboarding packages requiring manual setup" |
| 93 | 174 | "Subscription cancellations take effect at the end of the current billing period" |
| 102 | 183 | Agreement "…for the purchase of digital services through the Cynify platform." |
| 109 | 190 | "…recorded during the registration and payment process on the Cynify platform." |
| 115 | 196 | "Services are delivered digitally through account activation, email communication, and online platform access… **Platform access is granted on successful payment.**" |
| 119–121 | 200–202 | Withdrawal bullets keyed to a service being "activated" |
| 126 | 207 | "By completing a purchase on the Cynify platform…" |

**Question for counsel:** for the two products sold today (Article 50 Quick
Check, Founder Diagnostic) the performance is the e-mailed report, not platform
access. Either the "platform access / subscription / activation" language is
narrowed to what is sold, or the account is defined as an ancillary service.
The 14-day withdrawal mechanics (OA-2 history, refunds §) depend on which.

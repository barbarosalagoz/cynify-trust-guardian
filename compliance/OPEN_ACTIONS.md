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

## OA-2 — Payment processor named inconsistently across legal documents · **High**

**Status:** open · **Owner:** Founder · **Raised:** 30 August 2026

Found while consolidating the privacy policies. **The site's legal documents
disagree about who processes payments**, and both statements are live:

| Document | Says |
|---|---|
| `privacy-en.md` / `privacy-tr.md` (before this change) | **Paddle** — "merchant of record for online payments; it handles payment processing, invoicing and tax obligations under its own responsibility" |
| `terms-en.md` / `terms-tr.md` | **Paddle** as merchant of record |
| `refunds-en.md` / `refunds-tr.md` | **Paddle** — refunds issued through the same channel |
| `privacy-notice-en.md` / `privacy-notice-tr.md` | **iyzico** — §2.3 and §5 |
| Distance sales agreement (`LanguageContext`) | **iyzico** |
| Footer payment badges (`src/assets/iyzico-*.svg`) | **iyzico** |

**One of these families is wrong.** A privacy notice that names the wrong
recipient of payment data misstates a GDPR Article 13(1)(e) / KVKK Article 10
disclosure, and terms naming the wrong merchant of record misstate who the
customer is actually contracting with for payment.

**Interim position taken in this PR.** The consolidated privacy policy names
**iyzico**, per the Founder's instruction. That is consistent with the privacy
notices, the distance sales agreement and the payment badges actually shipped —
three independent signals — but it now **conflicts with `terms-*.md` and
`refunds-*.md`, which still say Paddle.** That conflict is deliberately left
visible rather than silently harmonised, because harmonising it would mean
guessing.

**Action:** confirm which provider is live. Then either

- iyzico is correct → update `terms-*.md` and `refunds-*.md` (4 files); or
- Paddle is correct → update the privacy policy payment section, both privacy
  notices, the distance sales agreement, and remove the iyzico footer badges.

Each is roughly a one-hour change. **Do not leave both live.**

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

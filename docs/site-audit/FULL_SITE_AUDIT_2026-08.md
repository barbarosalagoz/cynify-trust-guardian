# Full Site Audit — cynify.io

| | |
|---|---|
| **Date** | 30 August 2026 |
| **Scope** | Every route and surface in `cynify-trust-guardian`, including the authenticated workspace, Supabase edge functions, and the interface with the audit report engine |
| **Branch** | `feature/article50-disclosure-timing` |
| **Status** | Audit complete. **Wave 1 and part of Wave 2 are now fixed in this branch** — see below. |

**Resolved in this branch since the audit was written:**

| Finding | Status |
|---|---|
| **A-1** Expert Report AI notice | ✅ Fixed in the engine repo, `feature/article50-controls` (catalog 1.3.0) |
| **B-1** Two privacy policies | ✅ Consolidated onto `/privacy` with 301s |
| **B-2** Published internal to-do | ✅ Removed; tracked as `OPEN_ACTIONS.md` OA-1 |
| **B-3** Cookie management wording | ✅ Resolved as a side effect of B-1 |
| **B-6** Payment processor conflict | ✅ Resolved — **Paddle only**; every iyzico reference removed (OA-2 closed) |
| **C-1** Workspace English-only | 📋 Deferred to `OPEN_ACTIONS.md` OA-3, gated on first Turkish customer |
| **D-5** `SelfServiceSignUpPage` | 📋 Parked in `docs/BACKLOG.md` |
| **E-2** `/evidence` page | ✅ Built (structure and content; visual polish left for Lovable) |
| **E-1** Route restructure | 📋 `/services/article50-quick-check` approved; rest scheduled |

Still open from Wave 2: **D-1** (chat dialog focus), **D-2** (12px disclosure),
**A-3** (demo-data banner), **A-8**, and the browser-dependent checks.

This is an assessment of our own site against the standard we apply to clients.
It records findings and evidence. It does not give legal advice; where
interpretation is required, consult legal counsel.

---

## Method

Static analysis of the repository at commit `c8499d5`: route table extracted
from `App.tsx`, import graph resolved across `src/` and `supabase/`, locale key
trees walked and compared, legal markdown compared section by section, and
stated data-handling practices read against the edge function source.

Not covered: runtime console errors, live link checking against the deployed
site, and real-device rendering. Those need a running browser and are listed as
follow-up.

**One correction to my own method, recorded because it changes a conclusion.**
An initial TR/EN parity check reported two TR-only keys. That was an artefact of
a regex that matched only line-start keys, while the EN block writes FAQ entries
inline. Corrected with a brace-walking parser: **parity is clean, 223 keys each.**
An earlier dead-code scan likewise produced 40 false positives before being
rewritten to resolve real import specifiers.

---

## Summary of findings

Severity: **High** = a published claim that is false, a live compliance gap, or
conflicting legal documents. **Medium** = weakens defensibility or creates
drift. **Low** = hygiene.

| ID | Finding | Severity | Source at risk |
|---|---|---|---|
| **A-1** | Expert Report PDF carries no AI-generation notice | **High** | AI Act Art. 50(4); our own catalog control `trn_03` |
| **B-1** | Two different privacy policies at different URLs; the Turkish-routed one has no AI transparency section | **High** | KVKK Art. 10; GDPR Arts. 13–14; AI Act Art. 50 |
| **B-2** | Unresolved internal action item published in the EN privacy notice | **High** | GDPR Art. 27 |
| **B-6** | Payment processor named inconsistently across legal documents | **High** | GDPR Art. 13(1)(e); KVKK Art. 10 |
| **C-1** | Authenticated workspace is English-only | **High** | KVKK Art. 10 (clear and plain language); commercial |
| **A-3** | Workspace renders demo governance data to signed-in users | **Medium** | Trust; honesty |
| **B-3** | Cookie text tells users to manage cookies "through browser settings" while the site ships a preferences modal | **Medium** | Cookie consent; ePrivacy/KVKK |
| **D-1** | Chat dialog opens without moving focus; disclosure not linked to the dialog for assistive tech | **Medium** | AI Act Art. 50(5) "clear and distinguishable" |
| **D-2** | Disclosure renders at 12px | **Medium** | Same |
| **A-2** | Portal has no report-delivery surface; disclosure obligation will attach when it lands | **Medium** | Forward requirement |
| **A-8** | Site copy does not yet reflect Article 50 coverage now in catalog v1.2.0 | **Low** | Consistency |
| **D-5** | `SelfServiceSignUpPage.tsx` unreferenced, decision pending | **Low** | Hygiene |
| **E-1** | Ten service-shaped surfaces for four ladder tiers | **Medium** | Conversion; IA |

**Passed, with evidence** — recorded because "we checked and it holds" is itself
audit output: marketing honesty (A-6), engine/site methodology alignment (A-7),
chat data-handling accuracy (B-4), data controller naming (B-5), TR/EN key
parity (C-2), disclosure contrast (D-3), assistant link integrity (D-4).

---

## A. EU AI Act surfaces

### Inventory of AI-touching surfaces

| Surface | Route(s) | AI involved? | Disclosure |
|---|---|---|---|
| Cynify Assistant chat widget | Global (`SiteLayout`) | **Yes** — Anthropic model via `site-chat` | ✅ Fixed this PR: pinned pre-first-exchange, both locales, launcher marked |
| Quick Scan / mini test | `/quick-scan`, `/mini-test` | **No** — deterministic (`scoreQuickScan`) | ✅ Correctly not presented as AI |
| Expert AI Governance Report | Delivered outside the site | **Yes** — `narrative.py` | ❌ **A-1** |
| Workspace dashboard, workflows, jobs, evidence | `/app/*` | No | n/a — but see A-2, A-3 |
| Blog articles | `/blog`, `/blog/:slug` | Unknown | See editorial review log |

### A-1 — Expert Report carries no AI-generation notice · **High**

The audit report engine generates the report's **executive summary, category
explanations, and action wording** with an Anthropic model
(`narrative.py`, `MODEL_ALLOWLIST = {"claude-sonnet-4-6"}`). That text is
delivered to paying clients as our flagship product.

The report's only disclaimer (`locales/*.json` → `methodology.disclaimer`) reads:

> "This is a point-in-time assessment based solely on the answers and notes
> provided by the client at the time of the audit. It does not independently
> verify the accuracy of those answers, and does not constitute legal advice…"

**It says nothing about AI-generated text.** A grep of `pdf_builder.py` for any
AI-generation notice returns nothing.

This is the failure mode our own catalog was built to detect. Control `trn_03`
(roadmap A5) tests whether AI-generated text is disclosed unless a documented
human review process and a named editor apply. We would flag a client for this.

Two mitigating facts, stated fairly: the *substance* of the report — scores,
findings, severities, the action plan, article references — is deterministic and
never model-authored, and `narrative.py` enforces that structurally. And the
newly created `compliance/editorial-review-log.md` now names a responsible
editor, which is one of the two Article 50(4) conditions. But the report is
delivered without either a disclosure or a per-report review record.

**Recommended fix.** Add an AI-generation notice to the engine's three locale
files and render it in the report, stating plainly which parts are
model-authored and which are deterministic. Roughly:

> "The narrative sections of this report — executive summary, category
> explanations and action wording — were drafted by an AI system and reviewed by
> a named Cynify reviewer before delivery. Scores, findings, severities, the
> action plan and all regulatory references are computed deterministically and
> are not model-generated."

Only claim the review half once the review actually happens per report. Engine
repo, not this one; belongs with the Phase 2 work.

### A-2 — Portal has no report-delivery surface yet · **Medium**

The workspace has Dashboard, Workflows, Jobs, Evidence, Audit Logs, Security
Incidents, Settings, Superadmin and Leads. **There is no report viewing or
download surface.** Reports reach clients outside the portal today.

No live gap, therefore. But when report delivery lands in the portal, the A-1
disclosure must be surfaced **in the portal UI as well as inside the PDF** — a
notice inside a downloaded file is not seen by someone reading a summary on
screen. Recording it now so it is designed in rather than retrofitted.

### A-3 — Workspace shows demo data to signed-in users · **Medium**

`useAutomationHooks.ts` falls back to `automationDemoData` whenever
`VITE_API_BASE_URL` is unset and the Rust backend does not answer a probe. The
dashboard renders `demoOrganization.name` and reads:

> "Readiness, evidence, actions and reporting for {demoOrganization.name}."

The code is honest about this — the module docstring says "never used for real
customers", and `STRICT_BACKEND` throws rather than falling back when the env
var is set. `AppLayout.tsx:34` also labels the area **"Cynify Demo Workspace"**,
which substantially mitigates the risk.

Residual concern: that label is **hardcoded**, so it neither appears
conditionally in demo mode nor disappears in production. A real customer would
see "Demo Workspace"; a demo viewer sees no per-page indication once past the
sidebar. For a firm selling evidence integrity, governance figures that are
fabricated should be unmistakably marked at the point they are displayed.

**Recommended fix.** Derive the label from the actual data source and render a
per-page banner when demo data is in use.

### A-6 — Marketing honesty · **Pass**

Checked for implied certification, enforcement claims and compliance
guarantees. **The site is careful, and materially more careful than the norm.**

- Explicit, repeated disclaimers: *"Cynify is not an auditor, a certification
  body or a law firm"* (`site.ts:790`, TR `:255`); *"does not provide legal
  advice, formal certification or guaranteed compliance"* (`:642`, TR `:91`);
  *"Cynify does not certify compliance"* (`:744`, TR `:209`).
- The Quick Scan result carries a full non-determination disclaimer
  (`:962`, TR `:427`), including *"Cynify has not independently verified the
  information provided."*
- `site.ts:270` — *"Neyi çözemeyeceğimizi de yazarız. Sertifika satmıyoruz."*
  ("We also write what we cannot solve. We don't sell certificates.")

**No fabricated enforcement claims.** No "€47M first fines", no "CNIL 14
investigations", no named-company enforcement stories. The only fine figures are
in blog articles and are accurate statements of the statutory tiers: GDPR's 4% /
€20 million (`articles.ts:127`, `:144`) and the AI Act's turnover-percentage
tiers (`:43`, `:62`), both correctly framed as what the law provides rather than
as enforcement that has occurred. `articles.ts:62` goes further and says the
real loss usually arrives *before* any fine — commercially motivated, not
fear-based.

**"Sertifika" hits are training attendance certificates**, not compliance
certification, and sit beside an explicit disclaimer that Cynify provides no
certification service (`ComplianceProgrammePage.tsx:29`, `:54`).

One wording nuance worth a look, not a finding: *"Doğrulama kodlu sertifikalar…
denetimde kanıt niteliğindedir"* ("certificates carry a verification code;
they are evidential in an audit"). Attendance certificates *are* reasonable
evidence of Article 4 AI-literacy measures, so the claim is defensible — but
"kanıt niteliğindedir" is a strong formulation. Consider *"denetimde kanıt
olarak sunulabilir"* ("can be presented as evidence in an audit").

### A-7 — Engine/site methodology alignment · **Pass**

The site describes the methodology as separating *"what is a current obligation,
what is an upcoming obligation, and what requires legal review"* (`site.ts:744`,
TR `:209`).

That maps exactly onto what the engine now does: `MappingStatus` has three
states (`RESOLVED` / `NOT_APPLICABLE` / `REQUIRES_REVIEW`), and catalog v1.1.0
added `activates_on` so controls not yet in force are classified
`NOT_YET_IN_FORCE` rather than scored as gaps. The site does not overclaim
relative to the catalog, and the catalog delivers what the site describes.

### A-8 — Site copy predates catalog v1.2.0 · **Low**

The catalog now carries a nine-control Article 50 category and an
`OUTSIDE_IN` group. No site copy mentions Article 50 coverage. Not a
misstatement — an out-of-date shopfront. Naturally addressed by the Phase 3
Quick Check page.

---

## B. KVKK / GDPR surfaces

### B-1 — Two different privacy policies · **High**

Three privacy surfaces are routed, from **two different content systems**:

| Component | Routes | Source | Sections |
|---|---|---|---|
| `pages/legal/PrivacyPage` | `/privacy` | `content/legal/privacy-{tr,en}.md` | 9, **including "AI transparency"** |
| `pages/PrivacyPolicyPage` | `/privacy-policy`, `/tr/gizlilik-politikasi` | `LanguageContext.tsx` translation keys | 8, **no AI transparency** |
| `pages/legal/PrivacyNoticePage` | `/tr/gizlilik-ve-kvkk-aydinlatma-metni`, `/en/privacy-notice` | `content/legal/privacy-notice-{tr,en}.md` | 16 EN / 15 TR |

The third is legitimately distinct — a KVKK *aydınlatma metni* is a different
instrument from a privacy policy. **The first two are not.** They are two
privacy policies, with different section structures and different content,
served at different URLs.

**This is drift, and it has a compliance consequence.** The Turkish localized
route `/tr/gizlilik-politikasi` serves the `LanguageContext` version, which has
**no AI transparency section at all**. A Turkish visitor following the site's
own localized privacy link gets a policy that never mentions the AI assistant —
while `/privacy` (English-default) does. Our Article 50 decision log treats the
privacy notice as a supplement to the in-product disclosure; on this route the
supplement is missing.

**Proposed canonical structure:**

```
/privacy-notice          → KVKK aydınlatma metni + GDPR notice   (canonical, from markdown)
  /tr/gizlilik-ve-kvkk-aydinlatma-metni   → same component, TR
  /en/privacy-notice                       → same component, EN

/privacy                 → Privacy policy                        (canonical, from markdown)
  /privacy-policy              → 301 → /privacy
  /tr/gizlilik-politikasi      → 301 → /privacy (TR locale)

Retire: PrivacyPolicyPage + the privacy.* key block in LanguageContext.
```

Rationale for keeping the markdown versions: they are the more complete
documents, they already carry the AI transparency section, they are TR/EN
paired as files, and they are reviewable as prose rather than as scattered
translation keys. Redirects preserve any indexed URLs.

**Do not delete anything before deciding** whether the `LanguageContext`
version contains material the markdown lacks — it has a *Payment processing*
section the markdown does not. (Resolved: added, Paddle-only.)

### B-2 — "EU representative" missing from the Turkish notice · **High**

Section-by-section comparison of the privacy notice:

| EN | TR |
|---|---|
| 13. Cookies | 13. Çerezler |
| **14. EU representative** | *— absent —* |
| 15. Changes | 14. Değişiklikler |
| 16. AI transparency | 15. Yapay zekâ şeffaflığı |

**Correction, added on resolution (30 Aug 2026).** The audit framed this as
either a missing TR section or a false EN claim. Reading the section text
showed it was **neither**. It said:

> "Where Article 27 GDPR requires an EU representative, the representative's
> identity and contact details must be published on this page before the
> relevant processing begins. This point must be resolved as part of Cynify's
> EU-market legal deployment review."

That is an **unresolved internal action item published in a customer-facing
legal document** — no representative was ever claimed, so nothing false was
published, but an internal to-do was. Removed from the EN notice, restoring
parity at 15 sections each; the Article 27 question itself is tracked as
[`OPEN_ACTIONS.md` OA-1](../../compliance/OPEN_ACTIONS.md).

Everything else is structurally matched: privacy 10/10 headings, terms 13/13,
cookie policy 23/23, refunds 8/8.

### B-3 — Cookie management text does not match the product · **Medium**

`LanguageContext.tsx:90`:

> "You can manage your cookie preferences through your browser settings."

The site ships a full consent system: `CookieConsentProvider`,
`CookieConsentBanner`, `CookiePreferencesModal`, `CookieCategoryToggle`,
`CookieSettingsLink`, and `ConsentScriptLoader` gating analytics and marketing
categories (`cookieConsent.ts` defaults both to `false`).

Directing users to browser settings understates the control actually offered and
misdescribes the mechanism. Same defect class as the disclosure/notice mismatch
Phase 1 fixed: the document describes behaviour the product does not have.

**Fix:** point at the preferences modal. Resolved automatically if B-1 retires
this key block.

### B-6 — Payment processor named inconsistently across legal documents · **High**

*Found on 30 Aug 2026 while consolidating B-1; not in the original finding set.*

The legal documents disagree about who processes payments, and both statements
are live:

| Document family | Says |
|---|---|
| Privacy policy (markdown), terms, refunds | **Paddle**, merchant of record |
| Both privacy notices, distance sales agreement, shipped footer badges | **iyzico** |

One family is wrong. A privacy notice naming the wrong recipient of payment data
misstates a GDPR Article 13(1)(e) / KVKK Article 10 disclosure; terms naming the
wrong merchant of record misstate who the customer contracts with.

**Resolved 30 Aug 2026: Paddle only.** Every iyzico reference is removed and
the payment sections were restructured to describe a merchant-of-record
relationship rather than a payment-processor one — including that Paddle is an
independent controller for payment data, not a processor acting on our
instructions. See [`OPEN_ACTIONS.md` OA-2](../../compliance/OPEN_ACTIONS.md).

**Correction to this finding's evidence:** the "shipped footer badges" cited
above as one of three signals were three orphaned SVG files, imported nowhere
and rendered never. They were not evidence.

### B-4 — Chat data handling matches the code · **Pass**

The widget disclosure states *"Conversations are not stored."*

`supabase/functions/site-chat/index.ts:4` — *"No transcript or message content
is persisted or logged."* Verified: Supabase is used for **rate limiting only**
(`consumeRateLimit` keyed on `getClientIp`), not transcript storage. No insert
of message content anywhere in the function.

IP processing is disclosed — privacy notice §2 lists "IP address" among
technical and security data. The claim and the code agree.

### B-5 — Data controller identification · **Pass**

BlockForge Akademi Eğitim Danışmanlık Limited Şirketi appears consistently
across all eight legal documents, the assistant knowledge base and the README.
The two informal "operated by BlockForge" instances were aligned to the full
legal name in this PR.

---

## C. TR / EN parity

### C-1 — The workspace is English-only · **High**

`src/pages/app/*` and `AppLayout.tsx` contain **zero** references to
`useLanguage`, `useSiteCopy` or any locale mechanism. Every string is hardcoded
English: "Readiness, evidence, actions and reporting", "Search controls,
evidence, risks, policies, actions…", "Report Incident", "All clear."

The public site is fully bilingual and TR-first (`LanguageContext` defaults to
`tr`). A Turkish customer signs in and the product changes language.

Beyond the commercial problem, KVKK Article 10 expects information in clear and
plain language; a governance workspace whose audit-log and evidence screens are
untranslated works against that for the audience it serves.

**Confirmed not yet customer-facing**, so this is scheduled rather than urgent.
`CUSTOMER_ONBOARDING_BLOCKERS.md`: *"Can we onboard a real customer today?
**No — partially.**"* — demos and lead capture only. `SignUpPage` says so in the
product: *"Workspace self-registration is being prepared. During early access,
new workspaces are created by invitation."* No real customer data flows.

Worth noting all the same: three public pages already link to `/signup`
(`HomePage`, `AiGovernanceServicePage`, `QuickScanPage`), so the invitation gate
is the only thing holding this back. Tracked as
[`OPEN_ACTIONS.md` OA-3](../../compliance/OPEN_ACTIONS.md), triggered by the
first Turkish customer onboarding.

### C-2 — Public site key parity · **Pass**

`src/i18n/site.ts`: **223 keys in each locale block, zero divergence.** All five
legal markdown documents exist in both languages with matching heading counts
(except B-2). Spot-checked compliance-critical strings — the readiness
disclaimer, the certification disclaimer, the Quick Scan non-determination
notice — all say the same thing in both languages.

A full sentence-level review of all 223 keys is a separate exercise; structural
parity is what was verified here.

---

## D. Accessibility & trust basics

### D-1 — Focus is not moved into the chat dialog · **Medium**

`ChatAssistant.tsx` renders `role="dialog"` with `aria-label`, but on open:

- focus stays on the launcher button;
- the textarea is focused only once `mode` is set (`useEffect` on `[open, mode, loading]`);
- the disclosure is a `role="note"` sibling, **not referenced by the dialog**.

A screen-reader user activating the launcher is not moved into the dialog and
may never encounter the disclosure, which is announced only if they happen to
navigate to it. A disclosure that assistive technology does not surface is hard
to defend as "clear and distinguishable" in spirit, even if it passes visually.

**Fix (small):** give the disclosure an `id` and add `aria-describedby` on the
dialog, so the disclosure is announced with the dialog name; move focus to the
dialog container on open. Roughly 20 lines with tests.

### D-2 — Disclosure renders at 12px · **Medium**

`text-[12px]` on the pinned disclosure, against `text-sm` (14px) for the intro
line directly beneath it. The legally significant text is the smallest text in
the panel.

Nothing sets a minimum, but "clear and distinguishable" sits awkwardly with
being smaller than the surrounding conversational copy. **Fix:** raise to
`text-[13px]` or `text-sm`. Interacts with the panel-height trade-off recorded
in decision log §3.4 — worth deciding together.

### D-3 — Contrast · **Pass**

Disclosure uses `text-foreground` on `bg-accent/10` — the standard body
foreground on a 10% accent tint, in both themes. No contrast concern. The
`border-accent/40` left edge provides the distinguishing visual cue.

### D-4 — Assistant link integrity · **Pass**

`ALLOWED_PATHS` = `/`, `/ai-governance`, `/compliance`, `/about`, `/contact`,
`/blog`, `/webinar` — all resolve to real routes in `App.tsx`. The knowledge
base references the same set plus the external webinar URL, which is
allowlisted. The assistant cannot emit a link to a dead internal route.

### D-5 — `SelfServiceSignUpPage.tsx` · **Low** — decision pending

407 lines, unreferenced; `/signup` routes to `SignUpPage`. **Held, not deleted**,
per your instruction. `CUSTOMER_ONBOARDING_BLOCKERS.md` suggests self-service
onboarding is pending, so this may be parked deliberately. Decision needed:
keep as work-in-progress, or remove and recover from git history.

### Not covered — needs a browser

Console errors, live 404s against the deployed site, real-device rendering, and
automated axe/Lighthouse passes. Recommend running these before the redesign
wave, since a redesign invalidates the results.

---

## E. Design assessment — proposal only

No design implementation is included. This section is a proposal for your
review.

### What the site must do

Make a compliance-audit firm look **precise, evidence-driven and trustworthy**,
to two audiences that read very differently: a Turkish SME founder deciding
whether this is worth ₺75,000, and an EU-facing compliance or legal reader
deciding whether the output would survive scrutiny.

### What to keep

- **The disclaimer culture.** The repeated, specific "we are not an auditor /
  we do not certify / findings may require legal review" language is the single
  most differentiating thing on the site. Most competitors overclaim. Keep it
  prominent; do not let a redesign bury it in footers.
- **The navy/cyan palette and the token system.** `--accent 199 89% 60%` on
  `--cynify-navy` is distinctive, works in both themes, and is already
  consistently applied. No reason to change.
- **The interactive Quick Scan.** A working assessment on a marketing site is
  strong proof-of-competence. Deterministic scoring with an honest
  non-determination disclaimer is exactly the right execution.
- **`card-surface` and the hairline-grid backdrop.** Restrained and appropriate;
  reads as instrument panel rather than SaaS landing page.

### E-1 — Ten service surfaces for four ladder tiers · **Medium**

The genuine IA problem. Current service-shaped pages:

`/ai-governance` · `/expert-report` · `/founder-diagnostic` · `/workflow-sprint`
· `/ai-enablement` · `/egitim` · `/uyum-programi` · `/quick-scan` ·
`/compliance` · `/pricing` — **ten**, with the Article 50 Quick Check to come as
an eleventh.

`PricingPage` already groups these into a coherent ladder (free mini test →
literacy training → compliance programme → AI usage risk audit, with Founder
Diagnostic / Workflow Sprint / AI Enablement as a second "Founder Pack" track).
**The pricing page understands the ladder; the navigation does not express it.**
A visitor landing on `/workflow-sprint` cannot tell where it sits relative to
`/expert-report`.

**Proposed structure** — one ladder, one page per rung, everything else
consolidated:

```
/                     Home — the ladder as the primary narrative
/services             Ladder overview: five rungs, one line each, price anchor
  /services/article50-quick-check    NEW  (Phase 3)   — outside-in, entry point
  /services/quick-scan               was /quick-scan, /mini-test
  /services/training                 was /egitim
  /services/compliance-programme     was /uyum-programi, /compliance-programme
  /services/expert-report            was /expert-report, /ai-governance
/founder-pack         Founder Diagnostic + Workflow Sprint + AI Enablement
/pricing              Unchanged — already the strongest page
/evidence             NEW — how we evidence findings (see below)
/about  /blog  /contact  /webinar
```

All former paths become 301 redirects. Nothing is deleted.

### E-2 — The "evidence" brand is asserted, not shown

The literacy → adoption → evidence direction is the right positioning, and the
copy states it. But a visitor never *sees* evidence: no sample finding, no
redacted decision log, no screenshot of a regulatory mapping table with its
`REQUIRES_REVIEW` state.

**Proposal: an `/evidence` page** built from work that now exists —

- the anonymised `templates/disclosure-decision-log-template.md`, rendered;
- a redacted sample finding showing the deterministic severity derivation;
- a regulatory mapping row showing "Requires legal review" where nothing is
  established, with the point made explicitly: *we would rather show a gap than
  a guessed article number*;
- the basis note from the engine's report: *"verified against Commission
  Guidelines C(2026) 5054 final… source-verified, not a legal opinion."*

This is the highest-leverage new page on the site. It converts the differentiator
from a claim into an artefact, and every element already exists.

### E-3 — Visual hierarchy and the bracket motif

The navy/cyan system is solid. The bracket motif from the LinkedIn banner
direction appears nowhere in the product. Used with restraint it would carry the
evidence idea structurally rather than decoratively:

- brackets framing evidence artefacts and pull-quotes, not headings generally;
- as the marker on findings and disclosure blocks — the chat disclosure's
  `border-accent/40` left edge is already a bracket in embryo;
- never as page-level ornament, which would read as decoration and undercut the
  precision the palette establishes.

Suggested hierarchy change on service pages: lead with the **artefact** the
client receives (a report page, a findings note), then the process, then the
price. The pages currently lead with process.

### E-4 — Mobile

The chat widget's constrained-viewport behaviour was the Phase 1 defect, and the
`max-h-[85dvh]` panel remains tight in landscape (decision log §3.4). Beyond
that, mobile behaviour was not assessable statically — `use-mobile.tsx` exists
and `MobileBottomNav.tsx` is present, so responsive handling is deliberate.
Needs a real-device pass, bundled with the D "needs a browser" items.

### Code-safe vs better in Lovable

Explicitly split, since the sync is bound to `main`:

| Change | Where | Why |
|---|---|---|
| Route restructure + 301 redirects | **Code PR** | Structural, testable, breaks links if wrong |
| Retiring duplicate privacy surfaces (B-1) | **Code PR** | Compliance-critical, needs review |
| Workspace localization (C-1) | **Code PR** | Touches every app page; needs string extraction |
| A-1 report AI notice | **Code PR** (engine repo) | Locale files + PDF builder + tests |
| D-1 focus management, D-2 type size | **Code PR** | Behavioural, test-covered |
| `/evidence` page — content and structure | **Code PR** | New route, real content |
| `/evidence` page — visual treatment | **Lovable** | Iterative, visual judgement |
| Bracket motif application | **Lovable** | Pure visual; painful to iterate through PRs |
| Spacing, type scale, hero composition | **Lovable** | Same |
| Service page reordering (artefact-first) | **Lovable**, then commit | Layout judgement, best seen live |

**Rule of thumb:** anything a test can assert, or that carries a compliance
consequence, belongs in a code PR. Anything judged by eye belongs in Lovable —
but remember Lovable edits sync to `main`, which deploys. Do visual work in
Lovable only when you are ready for it to go live, or on a branch Lovable is
pointed at temporarily.

### Effort estimates

| Item | Effort | Notes |
|---|---|---|
| A-1 report AI notice | 0.5–1 day | Engine repo: 3 locale files, PDF builder, tests |
| B-1 privacy consolidation | 1–2 days | Content decision first, then redirects |
| B-2 EU representative | 0.5 day | Mostly a question for counsel |
| B-3 cookie text | 1 hour | Or free, if B-1 retires the key block |
| C-1 workspace localization | 3–5 days | ~9 pages plus layout; string extraction dominates |
| D-1 focus + aria | 2–3 hours | With tests |
| D-2 type size | 15 minutes | Decide with §3.4 |
| A-3 demo-data banner | 2–4 hours | |
| E-1 route restructure | 2–3 days | Plus redirect verification |
| E-2 `/evidence` page | 2–3 days | Content exists; assembly and design |
| E-3 bracket motif | 1–2 days in Lovable | Visual iteration |

---

## Prioritized fix list

### Wave 1 — Compliance blockers (before any design work)

1. **A-1** — AI-generation notice in the Expert Report *(engine repo)*
2. **B-1** — Consolidate privacy surfaces; ensure every locale route reaches a policy with AI transparency
3. **B-2** — Resolve the EU representative divergence *(needs counsel input)*
4. **D-1** — Chat dialog focus management and `aria-describedby`

### Wave 2 — Quick wins

5. **B-3** — Cookie management wording
6. **D-2** — Disclosure type size *(decide with decision log §3.4)*
7. **A-3** — Demo-data banner derived from the real data source
8. **D-5** — Decide `SelfServiceSignUpPage.tsx`
9. **A-6 nuance** — Soften "denetimde kanıt niteliğindedir"
10. Browser pass: console errors, live 404s, axe/Lighthouse

### Wave 3 — Structural

11. **C-1** — Workspace localization
12. **E-1** — Route restructure with redirects
13. **A-2** — Design report delivery with disclosure built in

### Wave 4 — Design

14. **E-2** — `/evidence` page
15. **E-3** — Bracket motif and hierarchy *(Lovable)*
16. **E-4** — Real-device mobile pass

---

## Proposed execution plan

| Wave | Contents | Where | Gate |
|---|---|---|---|
| **0** | This audit + Phase 1 fixes | This PR | Your review |
| **1** | Items 1–4 | Two PRs: engine (A-1), site (B-1, B-2, D-1) | B-2 needs counsel; do not block the rest on it |
| **2** | Items 5–10 | One site PR | After Wave 1 merges |
| **3** | Items 11–13 | Separate PRs — C-1 alone is a week | Sequence after Phase 3 Quick Check ships, so the new service page is built once |
| **4** | Items 14–16 | Code PR for `/evidence` structure; Lovable for visual | After Wave 3, so the route structure is settled before visual work |

**Sequencing note.** Phase 3 (Article 50 Quick Check) creates a new service
page. If E-1's route restructure is going to happen, build that page directly at
`/services/article50-quick-check` rather than at a top-level path that then has
to be redirected. Worth deciding before Phase 3 starts.

---

## Open questions

1. **B-2** — Does an EU representative exist? The EN notice says so; the TR one
   is silent. This determines whether the fix is a translation or a correction.
2. **B-1** — Does the `LanguageContext` privacy policy contain anything the
   markdown lacks that must be preserved? Its *Payment processing* section has
   no markdown counterpart. (Resolved: payments section added, Paddle-only.)
3. **A-3** — Is the workspace customer-facing today, or still preview-only? This
   determines whether C-1 and A-3 are urgent or scheduled.
4. **D-5** — Keep or remove `SelfServiceSignUpPage.tsx`.
5. **E-1** — Adopt the route restructure before Phase 3, so the Quick Check page
   is built once at its final path.

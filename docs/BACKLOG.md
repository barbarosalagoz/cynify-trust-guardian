# Engineering Backlog — cynify.io

Deferred engineering work. Compliance actions live in
[`compliance/OPEN_ACTIONS.md`](../compliance/OPEN_ACTIONS.md); this file is for
code that needs a decision or a scheduled slot.

Last updated: 4 September 2026

---

## Parked, awaiting a decision

### `src/pages/SelfServiceSignUpPage.tsx` — parked, confirm with Founder before delete

407 lines, **unreferenced**. `/signup` routes to `SignUpPage`, not this
component. Verified unreferenced by resolving every import specifier across
`src/` and `supabase/` — not by filename matching.

**Held deliberately, not deleted.** `CUSTOMER_ONBOARDING_BLOCKERS.md` describes
self-service onboarding as pending, and `SignUpPage` currently tells visitors
that *"Workspace self-registration is being prepared. During early access, new
workspaces are created by invitation."* This component is plausibly the parked
implementation of exactly that flow.

**Confirm with the Founder before deleting.** If it is the parked self-service
flow, keep it and note the intended activation date here. If it is superseded,
delete it — git history recovers it.

---

## Scheduled

### Bring notify-lead / notify-purchase into `typecheck:functions`

`npm run typecheck:functions` (added 5 Sep 2026) runs `deno check` on the
edge-function entry points — Deno-side code sits outside `tsconfig.app.json`,
which is how a wrong-arity `consumeRateLimit` call shipped and crashed
paytr-token with a bare 500. The check caught that bug on its pre-fix code
(TS2554 + TS2339) and now gates five of the seven functions.

**notify-lead and notify-purchase are excluded**: their shared SMTP client
(`notify-lead/smtp.ts`) uses `Deno.Reader`/`Deno.Writer`/`Deno.Closer`, types
removed in Deno 2 — pre-existing, runs fine on the deployed edge runtime, but
fails `deno check` under the Deno 2 CLI. Migrate the SMTP client to the
`ReadableStream`/`WritableStream` APIs (or std/io equivalents), then add both
entry points to the script. Do not edit the SMTP client casually — it is
deployed, verified and carries the purchase/lead notification path.

Run locally with `npm run typecheck:functions` (uses `npx deno@^2`; no global
Deno install needed). Worth wiring into CI alongside `npm test`.

### Remove `automationDemoData` — after 7 September 2026

Founder decision, 4 September 2026 (site-audit-sept review): the template-era
NIS2 demo data behind the authenticated `/app` workspace stays for now and is
removed after 7 September. Scope when picked up:

- `src/data/automationDemoData.ts` — "NIS2 Quarterly Compliance Check"
  workflows, runs, jobs and fake evidence rows.
- `src/hooks/useAutomationHooks.ts` — serves that data to `/app` Dashboard,
  Workflows, Jobs and Evidence pages (`useIsDemoData` is also imported by
  `AppLayout`).
- `src/types/domain.ts` — the `nis2_compliance` category entries.

The `/app` pages consuming it need an empty-state (or removal) decision at the
same time; deleting the data alone leaves them rendering nothing. Marketing
surfaces no longer reference any of this (retired on `site-audit-sept`).

### Route restructure onto `/services/*` — approved, do before Phase 3

Site audit finding E-1: ten service-shaped surfaces for four ladder tiers. The
pricing page already expresses the ladder; navigation does not.

**Approved decision:** the Article 50 Quick Check page is built at
**`/services/article50-quick-check`**, so it is built once at its final path
rather than at a top-level route that later needs redirecting.

The broader restructure (moving `/expert-report`, `/quick-scan`, `/egitim`,
`/uyum-programi` and the rest under `/services/`, with 301s in
`public/_redirects`) remains scheduled for Wave 3. Follow the pattern
established by the privacy consolidation in this PR: edge 301s in
`public/_redirects` **plus** client-side `<Navigate replace>` routes, since
in-app navigation never reaches the edge.

### Workspace localization

See [`OPEN_ACTIONS.md` OA-3](../compliance/OPEN_ACTIONS.md). 3–5 days, gated on
the first Turkish customer onboarding.

---

## Approved for Part C

### Surface `too_many_submissions` to the client — approved 31 August 2026

`LeadForm` collapses **six** distinct server rejections into one message,
*"Gönderilemedi. Lütfen tekrar deneyin veya hello@cynify.io adresine yazın."*
(`src/i18n/site.ts:416`): `bot_verification_failed`, `too_many_submissions`,
`origin_not_allowed`, `abuse_protection_unavailable`, `lead_capture_unavailable` and
`submission_not_recorded`.

That collapse cost two debugging sessions during the hosting migration — a Turnstile
hostname mismatch and a rate limit, both of which looked identical from the browser
and neither of which was what the symptoms suggested.

**Approved: surface `too_many_submissions` specifically. Keep the other five
collapsed** — they leak whether bot verification, origin checking or storage failed,
which is exactly what an attacker probes for. Rate limiting is safe to reveal: the
limit is already discoverable by hitting it, and telling an honest visitor to wait is
strictly better than telling them the form is broken.

Copy:

| | |
|---|---|
| TR | Çok fazla deneme. Lütfen birkaç dakika sonra tekrar deneyin. |
| EN | Too many attempts. Please try again in a few minutes. |

Ship alongside the Paddle purchase flow, which introduces its own error surface and
should not repeat the same mistake.

### Rate limits are documented in the testing checklist — done 31 August 2026

`demo-request` allows **5 submissions per 10 minutes per IP** and **3 per 60 minutes
per email**, keyed on salted hashes rather than hostname. Recorded in README's
deployment section so nobody again spends an hour diagnosing a host-specific defect
that is really a spent test budget. Use a fresh email per test submission.

---

## Hygiene

### Unused shadcn/ui primitives

27 files under `src/components/ui/` are unreferenced. **Expected and not a
finding** — it is a vendored component library, and unused primitives are the
normal state. Listed only so a future dead-code scan does not re-raise them.

### Browser-dependent checks not yet run

Console errors, live 404s against the deployed site, real-device mobile
rendering, and automated axe/Lighthouse passes. These need a running browser and
were outside the static audit. Run them **before** the design wave, since a
redesign invalidates the results.

---

## Closed

### Header nav true-centring — **closed 30 August 2026, will not do**

Commit `026ad30` restructured the header into three zones and left one note
open: *"True centring is still open: it needs either a wider header container
or a much later collapse."* **That question is now answered: the offset is
accepted and the item is closed.** It is not deferred work and should not be
re-raised by a future reader of that commit message.

The nav sits left of true container centre by a measured 65–170px, depending on
locale and width (EN is the narrower nav and so the better case; the step at
1536px is the `2xl:` sample-report link widening the control cluster while both
gaps are already at their 24px floor). The full table lives in the code comment
in `SiteLayout.tsx`, next to the grid it explains, which is where anyone
tempted to change the tracks will actually be looking.

**Why closed rather than fixed.** Both real remedies — a wider header container,
or collapsing to the mobile menu much later than the current `navbar: 1240px` —
change the header's whole shape to buy back an offset nobody perceives as
misalignment. The current grid is stable, has zero horizontal overflow at every
width tested, and can never let the control cluster overlap the nav. That is
worth more than symmetry.

Founder decision: the three-zone structure is what was asked for; the residual
offset is accepted.

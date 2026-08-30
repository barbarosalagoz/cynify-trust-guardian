# Engineering Backlog — cynify.io

Deferred engineering work. Compliance actions live in
[`compliance/OPEN_ACTIONS.md`](../compliance/OPEN_ACTIONS.md); this file is for
code that needs a decision or a scheduled slot.

Last updated: 30 August 2026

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

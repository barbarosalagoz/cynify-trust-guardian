# Phase 1 — Authentication & Onboarding Audit

_Read-and-report. No code changed. Audited 31 August 2026 against `main` @ `dfeb643`
and the **live** production surfaces (cynify.io, Supabase project `iapbtqceoubkigcurkdk`)._

Every claim below is either a file:line citation or a recorded live probe. Where a
claim could not be verified without founder credentials it is marked **🔑 needs you**
rather than asserted.

---

## 1. The first-time customer journey

**Entry.** The site header CTA "Çalışma alanı oluştur" links to `/signup`
(`src/components/site/SiteLayout.tsx:191`, mobile `:245`; copy at
`src/i18n/site.ts:161`).

**What `/signup` actually is.** `src/pages/SignUpPage.tsx` is a *static message
page*. It has no form, no fields, no `signUp()` call. It renders:

> "Çalışma alanı için self-servis kayıt hazırlanıyor. Erken erişim döneminde yeni
> çalışma alanları davet ile oluşturulmaktadır." (`SignUpPage.tsx:60`)

…and a single button, "Çalışma Alanı Erişimi Talep Edin", which links to `/contact`.

**So the visible journey is:** header CTA → dead-end message → contact form → sales
inbox. There is no self-service path in the UI, and the page says so honestly.

**But the invisible journey is open.** See Blocker B-1 — the API path that the UI
declines to expose is fully live and unguarded.

**After sign-in**, routing is governed by a single fail-closed state machine,
`WorkspaceRouteGate` (`src/components/auth/WorkspaceRouteGate.tsx:52-86`), in this
precedence:

| # | Condition | Destination |
|---|---|---|
| 1 | auth loading | hold (spinner) |
| 2 | not authenticated | `/login` |
| 3 | profile-security loading | hold |
| 4 | security error **or** `mustChangePassword !== false` | `/change-password` |
| 5 | organization loading | hold |
| 6 | no active organization | `/organization-setup` |
| 7 | onboarding incomplete | `/onboarding` |
| 8 | otherwise | `/app` |

This is genuinely good. It is one authority, it fails closed (an *unreadable*
security state routes to `/change-password`, not to the workspace), and gated pages
consume the gate's own state instance through outlet context rather than re-querying
(`WorkspaceRouteGate.tsx:28-36`, consumed at `ForcedPasswordPage.tsx:37`).

---

## 2. Sign-in

`src/pages/LoginPage.tsx` — email + password, `autoComplete` correct, show/hide
toggle, `role="alert"` on the error region, labels bound by `htmlFor`. Errors are
sanitised centrally (`AuthContext.tsx:26-65`) and never leak provider detail; rate
limiting, unconfirmed email, weak password and misconfiguration all map to neutral
copy. Fully bilingual (TR keys at `LanguageContext.tsx:129`+).

Live: no OAuth/SSO providers are enabled — `email: true`, every other provider
`false`, `saml_enabled: false`, `passkeys_enabled: false`.

```
$ curl -s https://iapbtqceoubkigcurkdk.supabase.co/auth/v1/settings -H "apikey: sb_publishable_..."
{"external":{...,"email":true,"phone":false,...},"disable_signup":false,
 "mailer_autoconfirm":false,"saml_enabled":false,"passkeys_enabled":false}
```

---

## 3. Password reset — **not reachable**

`requestPasswordReset()` is implemented (`AuthContext.tsx:117-123`, wrapping
`supabase.auth.resetPasswordForEmail`) and exported on the context. It is **called
from nowhere**:

```
$ grep -rn "requestPasswordReset" src/
src/contexts/AuthContext.tsx:17    (type)
src/contexts/AuthContext.tsx:117   (definition)
src/contexts/AuthContext.tsx:146   (provider value)
```

Three consequences:

1. `LoginPage.tsx` has **no "forgot password" link**. A locked-out customer has no
   self-service route back in.
2. `App.tsx` has **no `/reset-password` (or equivalent) route**. There is nowhere for
   a recovery link to land.
3. Worse — `detectSessionInUrl` is left at its default `true`
   (`src/integrations/supabase/db.ts:20-26` sets only `storage`, `persistSession`,
   `autoRefreshToken`). A recovery link issued from the Supabase dashboard therefore
   lands on `/` (or whatever `redirectTo` says), supabase-js silently consumes the
   `#access_token…&type=recovery` fragment and **establishes a real session**, and the
   user is dropped on the marketing homepage — signed in, with no password-set form
   anywhere. The recovery token is spent and the password is unchanged.

The only password-setting surface that exists is `ForcedPasswordPage`
(`/change-password`), and the gate only routes there when
`must_change_password` is true or unreadable — never for a recovery flow.

---

## 4. Confirmation emails

**Signup confirmation is required** — live `mailer_autoconfirm: false`. So every
account created must click a link in an email.

`supabase/config.toml` contains **no `[auth]` section at all** — only `project_id`
and three `verify_jwt` flags. Sender address, SMTP provider, and every email template
(confirm signup, invite, magic link, recovery, email change) are therefore
**dashboard-only state that is not represented in this repository**, and cannot be
audited from code.

`AuthContext.signUp` passes `emailRedirectTo` only when a caller supplies it
(`AuthContext.tsx:95-99`); the one caller, the dormant `SelfServiceSignUpPage`, does
**not** supply it (`SelfServiceSignUpPage.tsx:198-200`). So confirmation links use the
project's dashboard-configured Site URL, whatever that currently is.

No locale is ever passed to Supabase Auth. Supabase serves one template set per
project, so **confirmation email language is whatever the single stored template
says** — there is no TR/EN switching, and nothing in the request tells Supabase the
visitor was on the Turkish site.

> 🔑 **Needs you.** I cannot read these without dashboard access. Please check, in
> Supabase → Authentication → Emails: (a) the **From** address and whether custom SMTP
> is configured or it is still Supabase's shared sender (which is heavily rate-limited
> and lands in spam); (b) the **Site URL / Redirect allow-list** — this must gain the
> Pages origins in Part B; (c) whether the **Confirm signup** template is English
> default or Turkish. Note this is a *separate* mail path from lead notifications:
> those go over our own SMTP as `hello@cynify.io`
> (`supabase/functions/notify-lead/index.ts:118`).

---

## 5. Authorization boundaries — can a regular signup reach `/app/admin/*`?

**No.** Four independent layers, and the innermost one is in the database.

1. **Route gate.** `/app/*` is inside `WorkspaceRouteGate`; an unauthenticated or
   half-provisioned user never renders it.
2. **Navigation.** The "Platform" sidebar group (Platform Admin, Leads) renders only
   when `isSuperadmin` (`src/components/AppSidebar.tsx:113`).
3. **Page guard.** `LeadsPage.tsx:159` renders an "Access denied" card for
   non-superadmins; `SuperadminPage.tsx:47` redirects to `/app`. Neither fetches
   before the check (`LeadsPage.tsx:103`, `SuperadminPage.tsx:32`).
4. **Row Level Security — the one that actually matters.** `lead_submissions` has RLS
   enabled, `anon` fully revoked, and both policies gated on a `SECURITY DEFINER`
   helper:

   ```sql
   -- 20260610091357_…sql:43  "Superadmins can read lead submissions"
   USING (public.has_role(auth.uid(), 'superadmin'::app_role))
   -- 20260610102332_…sql:27  "Superadmins can update lead submissions"
   USING/WITH CHECK (public.has_role(auth.uid(), 'superadmin'::app_role))
   ```

   `has_role` is `STABLE SECURITY DEFINER SET search_path = public`
   (`20260418072101_…sql:30`) so the policy cannot recurse into `user_roles`' own RLS,
   and `EXECUTE` is revoked from `PUBLIC, anon` (`20260610070705_…sql:2`).

   A `user`-role account that reached the route by hand-editing the URL would get an
   empty array from PostgREST, not a leak.

Privilege escalation is likewise closed: browser `UPDATE` on `profiles` is revoked
table-wide and re-granted **column-by-column for `display_name` only**
(`20260807193000_…sql:11-30`), and `must_change_password` can only be cleared by a
trigger on an actual `auth.users.encrypted_password` change
(`20260807193000_…sql:163-178`) — there is no authenticated flag-clearing RPC.

**This part of the system is well built.** The finding below is not about these
boundaries; it is about who is allowed through the front door in the first place.

---

## 6. Findings

### 🔴 Blockers

**B-1 — Self-service workspace creation is live and unguarded, contradicting the
"invitation only" promise on the signup page.**

The UI declines to offer registration. The API offers it to anyone. Chain, all four
links verified:

1. **Signups are enabled on the live project.** `"disable_signup": false` from
   `/auth/v1/settings` (above). Corroborated by a deliberately non-mutating probe —
   a disabled instance rejects with `signup_disabled` *before* evaluating the
   password; this instance evaluated it:

   ```
   $ curl -X POST .../auth/v1/signup -d '{"email":"audit-probe@example.com","password":"a"}'
   HTTP 422
   {"code":422,"error_code":"weak_password",
    "msg":"Password should be at least 6 characters. Password is known to be weak…",
    "weak_password":{"reasons":["length","pwned"]}}
   ```
   (422 = no user created. I did not create an account on your production project.)

2. **A confirmed signup is auto-provisioned.** `handle_new_user()` fires
   `AFTER INSERT ON auth.users` and inserts a `profiles` row plus a
   `user_roles` row with `'user'` (`20260418072101_…sql:119-145`). `profiles.
   must_change_password` defaults to **`false`** (`…sql:10`), so the gate's
   fail-closed password check **passes** for a self-registered user.

3. **They can create their own tenant.** `create_organization_for_current_user` is
   `security definer` and its only authorization check is "are you logged in"
   (`20260806043000_…sql:26-29`). Everything after that is input validation. Grant:

   ```sql
   -- 20260806043000_…sql:153-169
   revoke all on function public.create_organization_for_current_user(…) from public, anon;
   grant execute on function public.create_organization_for_current_user(…) to authenticated;
   ```

   No invitation check, no allow-list, no domain restriction. The `invitations` table
   exists with a `select` policy but is never consulted on this path.

4. **The gate then lets them in.** No org → `/organization-setup` → RPC → org +
   owner membership → `/onboarding` → `/app`.

**Net effect:** anyone on the internet with a working mailbox can, in about ninety
seconds and without touching the website, provision a Cynify workspace and become its
**owner**. `CUSTOMER_ONBOARDING_BLOCKERS.md` states we cannot store real customer
operational data yet; this path lets strangers start storing it. It also means the
sentence on `/signup` is factually untrue.

**✅ CLOSED 31 August 2026 — founder flipped `disable_signup` to true. Verified:**

```
$ curl .../auth/v1/settings          →  "disable_signup": true
$ curl -X POST .../auth/v1/signup -d '{"email":"…","password":"a"}'
HTTP 422  {"error_code":"signup_disabled","msg":"Signups not allowed for this instance"}
```

That is the same request that returned `weak_password` before the flip. The endpoint
now rejects on `signup_disabled` **before** it evaluates the password — the exact
discriminator used to prove signups were open in the first place, now reading the
other way. The hole is closed and the `/signup` copy is true.

**Deferred by decision, not forgotten:** invitation-gated self-service is the intended
long-term design and ships as a deliberate feature *after* Paddle — gating
`create_organization_for_current_user` on a redeemed `invitations` row rather than on
"are you logged in". `SelfServiceSignUpPage` is kept for it (P-4). Until then the RPC
remains granted to `authenticated` with no invitation check, which is safe only
because no new `authenticated` principals can be created. **That coupling is the
thing to remember: re-enabling signups without gating the RPC reopens B-1 exactly.**

**B-2 — Password reset is unreachable, and a recovery link silently burns itself.**
Section 3. A customer who forgets their password today has no route back except
emailing you. The `detectSessionInUrl` behaviour makes a dashboard-issued reset
actively misleading: it appears to do nothing while consuming the token.

**✅ FIXED 31 August 2026** — commit `de120fd`. `/forgot-password` and
`/reset-password` now exist, bilingual, outside `WorkspaceRouteGate`;
`requestPasswordReset` defaults `redirectTo` so no caller can send a link somewhere
that cannot set a password; `AuthProvider` watches for `PASSWORD_RECOVERY` and holds
the session on the reset page until the password is actually replaced.
`detectSessionInUrl` deliberately stays on — that session is what makes
`updateUser()` possible; the bug was never that it was established, it was that
nothing noticed. 15 tests, verified against three mutations.

🔑 **Still needs you:** add `/reset-password` to the Supabase Auth **redirect
allow-list** for every origin we serve — `https://cynify.io/reset-password`,
`https://www.cynify.io/reset-password`, and the pages.dev preview during the
migration. Without it Supabase refuses the redirect and the link lands on the Site
URL instead.

**B-3 — Minimum password length is 6 in production, 12 in the UI.** The live probe
returned `Password should be at least 6 characters`. `ForcedPasswordPage` enforces
`MIN_LENGTH = 12` (`ForcedPasswordPage.tsx:10`) — but that is a client-side check on
one page. Anything hitting the auth API directly, including the self-signup path in
B-1, is held to 6. HIBP breach-checking *is* on (`"reasons":["length","pwned"]`),
which is good.

**Client side fixed 31 August 2026** — commit `de120fd`. `src/lib/passwordPolicy.ts`
is now the single 12-character bar, imported by both `ForcedPasswordPage` and the new
`ResetPasswordPage`, with a test asserting neither redeclares it.

🔑 **Server side still needs you:** raise the project's password minimum to 12 in
Supabase → Authentication → Policies. I can no longer verify this from outside — the
probe that read it worked by calling `/auth/v1/signup`, and that endpoint now
short-circuits on `signup_disabled` before reaching the password check. Please
confirm once set.

### 🟡 Friction

**F-1 — The workspace is English-only.** The public site is bilingual and
Turkish-first (`LanguageContext.tsx:16` defaults to `tr`). The authenticated product
is not. Localized: `LoginPage` (via `t()`), `SignUpPage`, `OrganizationSetupPage`
(`:49/:81`), `OnboardingPage` (`:23/:62`). **Not localized — hardcoded English:**
`ForcedPasswordPage` ("Set a new password", "At least 12 characters"), `AppSidebar`
(every nav label), `AppLayout` (search placeholder, demo-data banner),
`DashboardPage`, `SettingsPage`, `LeadsPage`, and the rest of `/app`.

So a Turkish buyer is sold in Turkish, signs in in Turkish, completes onboarding in
Turkish — and then the product turns into English at the exact moment they start
using it. The worst affected screen is `ForcedPasswordPage`, because it is
*mandatory* and it is the **first** screen an invited customer sees.

This is already tracked as OA-3 / `docs/BACKLOG.md` "Workspace localization", gated on
the first Turkish customer. That gating is now the risk: it will be discovered *by*
that customer. Suggest pulling `ForcedPasswordPage` + `AppSidebar` forward as a
one-day slice ahead of the full 3–5 day job.

**F-2 — `/signup` is a dead end reached from a CTA that promises otherwise.** The
header says "Çalışma alanı oluştur" (create a workspace); the page says you cannot.
Either soften the CTA to "Erişim talep edin" — which is already the wording the login
page uses (`LanguageContext.tsx` `login.signUp`: "Erişim talep edin") — or, once B-1
is decided, make the CTA true.

**F-3 — Onboarding email language is unverifiable and probably English.** Section 4.
An invited Turkish customer's very first Cynify email is likely an English Supabase
default from a shared sender. 🔑 needs your dashboard check.

### 🔵 Polish

- **P-1** — `OrganizationContext.tsx:17` says *"DORMANT: intentionally not mounted in
  App.tsx and not routed yet."* It **is** mounted (`App.tsx`, `<OrganizationProvider>`)
  and the gate routes on it. Same stale docstring in `SelfServiceSignUpPage.tsx:11-14`.
  Misleading to the next reader; delete both.
- **P-2** — `ForcedPasswordPage.tsx:158-171`: the `try/finally` around `refresh()`
  sets `verifyWarning = VERIFY_FAILED` unconditionally in `finally`, including on the
  success path. It is harmless today only because a successful refresh flips the gate
  and unmounts the page before paint — but it is a latent "your password was updated,
  but we couldn't verify…" flash the moment that timing changes. Move it into a
  `catch`, or guard on the refreshed value.
- **P-3** — Two Supabase clients exist. `db.ts` is canonical; `client.ts` is the
  Lovable-generated one and is unused by application code but still ships in the tree
  with its own auth storage broker. Once Lovable is gone (Part B), delete `client.ts`
  and `types.ts` and keep `db.ts` + `database.types.ts`.
- **P-4** — `SelfServiceSignUpPage.tsx` (407 lines, unreferenced) — the standing
  `docs/BACKLOG.md` question. **Audit answer: keep it.** It is the working
  implementation of exactly the flow B-1 shows is already live at the API layer. If
  you resolve B-1 by opening self-service, this is most of the front end. If you
  resolve it by closing signups, revisit then.

---

## 7. `CUSTOMER_ONBOARDING_BLOCKERS.md` — corrections

The document is broadly accurate but two lines are now wrong, and one is missing:

- **"Real authentication (no demo bypass…)" listed as outstanding.** Superseded.
  Supabase Auth is live and enforced; the demo bypass is gone; RBAC is enforced
  *server-side* by RLS, not just in the client (Section 5). Items 2 and 3 of the
  "before storing real customer data" list should be marked done, with the residual
  risk restated as B-1 and B-3 rather than as "no real auth".
- **The operator note about "the Lovable Emails sender domain" is stale.** Lead
  notification no longer goes through Lovable — commit `396bd0d` replaced it with
  direct SMTP as `hello@cynify.io` (`supabase/functions/notify-lead/index.ts:118`),
  and `dc67f73` recorded it as verified. That note should be deleted or it will send
  an operator looking for a Lovable setting that no longer matters. (The *auth*
  emails in Section 4 are a genuinely separate, still-unverified path — worth adding
  as its own line.)
- **Missing:** B-1 belongs in this document, because it is precisely the "can we
  onboard a real customer today" question the file exists to answer. Today's honest
  answer is "we have not decided to, but the platform already lets strangers do it."

---

## 8. Effect on Part B (hosting migration)

**None of these block the migration.** B-1/B-2/B-3 are Supabase-side and
host-independent. One item is a hard *dependency* in the other direction, recorded
here so it is not discovered mid-cutover:

Supabase Auth's **Site URL / redirect allow-list** is dashboard state
(Section 4) and will need the new Pages origins before any auth flow can be
exercised on the preview. This is the same class of item as the edge-function
`ALLOWED_ORIGINS` change, which I have measured directly:

```
$ curl -X OPTIONS .../functions/v1/demo-request -H "Origin: …"
https://cynify.io                    → 204   access-control-allow-origin: https://cynify.io
https://www.cynify.io                → 204
https://cynify-site.pages.dev        → 403
https://id-preview--cynify.lovable.app → 403
http://localhost:5173                → 403
```

`ALLOWED_ORIGINS` is currently exactly `https://cynify.io,https://www.cynify.io`.
Proceeding to Part B.

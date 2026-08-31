# Hosting migration — Lovable → Cloudflare Pages

_Started 31 August 2026. Status: **pre-cutover**, awaiting Cloudflare API token._

---

## 1. Rollback target — the current origin

**Do not change or delete any of this until the rollback window closes (see §7).**

Zone `cynify.io` is already on Cloudflare nameservers, so DNS moves are the only
change needed at cutover; the registrar is untouched.

```
$ dig NS cynify.io           →  brodie.ns.cloudflare.com.  chan.ns.cloudflare.com.
$ dig A cynify.io            →  172.67.166.9  104.21.11.126      (Cloudflare anycast = proxied)
$ dig AAAA cynify.io         →  2606:4700:3031::ac43:a609  2606:4700:3034::6815:b7e
$ dig A www.cynify.io        →  185.158.133.1                    (not a Cloudflare IP = unproxied)
$ host 185.158.133.1         →  lovable-app-cd-1-4.p.l5e.io
```

**The origin is Lovable** — `lovable-app-cd-1-4.p.l5e.io` / `185.158.133.1`.
Confirmed independently by the `x-deployment-id: f0ccdf94-2f0a-439c-ac87-b2f28b421c48`
response header served on every cynify.io route.

> The authoritative record dump (record IDs, TTLs, proxy flags) goes here once the
> API token exists. The above is public DNS, which is sufficient to identify the
> rollback target but not to reproduce the records exactly.

### Pre-existing defect found while mapping the origin

**`www.cynify.io` is broken today. It returns HTTP 403, not the site.**

```
$ curl -sI https://www.cynify.io/
HTTP/2 403
x-frame-options: SAMEORIGIN
referrer-policy: same-origin
server: cloudflare
```

The `www` record points straight at Lovable's IP, unproxied, and Lovable does not
recognise `www.cynify.io` as one of its custom domains — so it refuses the host.
Adding `www` as a Pages custom domain at cutover fixes this as a side effect. Worth
knowing that it is broken *now*, so the fix is not mistaken for migration fallout.

---

## 2. Why we are moving

Lovable serves the built SPA but **ignores both `public/_headers` and
`public/_redirects`**. Measured on live, 31 August 2026, via
`scripts/parity-check.sh https://cynify.io` — **9 failures, all of them these two
files**:

### `_redirects` — not applied. Every rule returns 200 instead of 301.

| Path | Live | Required |
|---|---|---|
| `/privacy-policy` | 200 | 301 → `/privacy` |
| `/tr/gizlilik-politikasi` | 200 | 301 → `/privacy` |
| `/fr` | 200 | 301 → `/` |
| `/fr/*` | 200 | 301 → `/` |

These *appear* to work in a browser only because `App.tsx` carries matching
client-side `<Navigate replace>` routes. Search engines and any non-JS client see a
200 serving the SPA shell — so the privacy consolidation (site audit B-1) and the
French retirement have never actually been communicated to crawlers. The retired
`/privacy-policy` was the URL in the sitemap.

### `_headers` — not applied. Three headers present, six missing or weaker.

```
$ curl -sI https://cynify.io/
x-content-type-options: nosniff                             ✓ (matches)
referrer-policy: strict-origin-when-cross-origin            ✓ (matches)
strict-transport-security: max-age=31536000; includeSubDomains   ✗ want 63072000 + preload
<no content-security-policy>                                ✗ MISSING
<no x-frame-options>                                        ✗ MISSING
<no permissions-policy>                                     ✗ MISSING
<no cross-origin-opener-policy>                             ✗ MISSING
<no cross-origin-resource-policy>                           ✗ MISSING
```

The three that *are* present are Lovable's own platform defaults, not ours — the HSTS
max-age is 31536000 where `_headers` asks for 63072000 with `preload`, which proves
the file is not being read. **The site has no CSP and no clickjacking protection in
production**, despite both being committed and reviewed.

### Third, found during this audit: Lovable injects an unconsented analytics script

Live `/` contains a script tag that exists **nowhere in this repository**:

```html
<script defer src="/~flock.js" data-proxy-url="/~api/analytics"></script>
```

```
$ grep -n "flock" index.html dist/index.html   →  no match (exit 1)
$ curl -s https://cynify.io/~flock.js          →  200, minified Parcel bundle
```

It is injected by the host at serve time, loads unconditionally on first paint, and
is first-party-proxied through `/~api/analytics` so it is invisible to a CSP and to
tracker blockers. It directly contradicts the comment at the top of our own
`index.html` — *"No analytics or marketing tags load here. Third-party tags are
injected only after explicit consent"* — and it bypasses `CookieConsentProvider`
entirely. For a KVKK/GDPR compliance vendor this is the sharpest reason of the three
to leave: we cannot honestly publish a cookie policy we do not control.

Migrating removes all three problems, the Lovable dependency, and the subscription.

---

## 3. Cloudflare API token — exact permission set

Create at **My Profile → API Tokens → Create Token → Create Custom Token**.

| Scope | Resource | Permission | Access |
|---|---|---|---|
| Zone | DNS | Edit | `cynify.io` |
| Account | Cloudflare Pages | Edit | your account |
| Account | Workers Scripts | Read | your account |

Notes:
- **Zone → DNS → Edit** already includes read. There is no separate "DNS Read"; the
  Edit permission covers both.
- **Cloudflare Pages** is an *Account* permission, not a Zone one — it will not appear
  in the Zone dropdown. Same for Workers Scripts.
- Under **Zone Resources**, choose `Include → Specific zone → cynify.io` rather than
  "All zones". Under **Account Resources**, `Include → <your account>`.
- Leave **Client IP Address Filtering** empty. Set **TTL** to expire in ~7 days —
  long enough to cover the rollback window, and it then self-revokes.
- Adding a custom domain to a Pages project needs *both* Pages Edit and Zone DNS Edit,
  which is why both are on the list.

Then, in this shell only:

```bash
 export CLOUDFLARE_API_TOKEN='...'     # leading space keeps it out of bash history
```

### ⚠️ Token attempt 1 — rejected, `not_before` is in the future

Issued 31 August 2026, token id `42a4a9b387a343f08cfc71093e712f35`. It verifies as
`"status": "active"` but **cannot authenticate any real call**:

```
$ GET /client/v4/user/tokens/verify
{"success":true,"result":{"status":"active","not_before":"2026-09-07T00:00:00Z"},
 "messages":[{"code":10002,"message":"This API Token can not be used before 2026-09-07 00:00:00+00"}]}

$ GET /client/v4/zones?name=cynify.io
{"success":false,"errors":[{"code":9109,"message":"Invalid access token"}]}
```

Today is 2026-08-31, so the token becomes usable in seven days. The TTL block on the
create-token form has **two** date fields, Start Date and End Date; the ~7 days went
into the start rather than the end.

**Fix without reissuing:** the token secret does not change when its TTL is edited, so
the pasted value stays valid. My Profile → API Tokens → the token → **Edit** → under
TTL set **Start Date to today (or clear it)** and **End Date to 7 September 2026** →
Save.

*Additional note, recorded because it affects handling:* the token value was pasted
into the Claude conversation rather than exported in the shell, so it exists in the
session transcript. It is stored here only in a mode-600 file under the session
scratchpad, never in this repository. **Revoke it at the end of the migration**
rather than relying on the TTL.

---

## 4. Pages project plan

| Setting | Value | Verified how |
|---|---|---|
| Project name | `cynify-site` | — |
| Production branch | `main` | — |
| Build command | `npm run build` | `package.json` scripts |
| Build output directory | **`dist`** | Vite default; confirmed by `vite.config.ts:19` (`prerenderSeo` resolves `dist`) and by a real build emitting `dist/` |
| Node version | 20 | set via `NODE_VERSION` build env var |

The build emits **21 prerendered per-route `index.html` files** (from
`scripts/seo-routes.mjs` via the `prerenderSeo` plugin) plus an SPA shell. Pages will
serve the prerendered file where one exists and fall back to `index.html` otherwise —
which is exactly the behaviour the parity check's `/app`, `/change-password`,
`/organization-setup`, `/onboarding` assertions prove.

`_headers` and `_redirects` are copied from `public/` into `dist/` by the build
(verified). Cloudflare Pages reads both natively — that is the whole point.

Pre-existing gap, unchanged by this migration and **not** a regression to chase:
`/evidence` and `/services/article50-quick-check` are in `public/sitemap.xml` but are
not in `scripts/seo-routes.mjs`, so they get no prerendered head tags on either host.
Worth a separate ticket.

---

## 5. Parity check

`scripts/parity-check.sh <origin>` — every assertion prints its own evidence and the
exit code is the failure count. It covers: all 45 routes from `App.tsx` → 200
(including four with no file on disk, which proves SPA fallback), the four `_redirects`
rules → real 301 with the right Location, seven `_headers` values, both sample PDFs by
size **and** sha256, and the served bundle hashes.

**Baseline, current live host (Lovable), 31 August 2026 — 9 failures:**

```
== 1. Routes -> 200 (SPA fallback verified) ==   45/45 PASS
== 2. _redirects fire as real 301s ==             0/4  PASS   ← all 200, no Location
== 3. _headers applied ==                         2/7  PASS
== 4. Sample PDFs byte-identical to main ==       2/2  PASS
     cynify-ornek-rapor-tr.pdf   110531 bytes  sha256 03be689d021e0090ed942a19290c76f126525c9a146ecd42153c6ed535934bc2
     cynify-sample-report-en.pdf 107198 bytes  sha256 80cb420c9d05ba2c53ef1f0c90a6bfa64d2fd9b4dfee5e702b0d864137b86d5e
failures: 9
```

The preview must reach **0**. The sample-PDF hashes above are the canonical values and
match `public/samples/` on `main` byte-for-byte.

---

## 6. Blocking items that need the founder (🔑)

These are third-party dashboard state. Nothing on the preview will pass without them.

1. **Cloudflare API token** — §3.
2. **Turnstile allowlist.** Add the `*.pages.dev` hostname to the widget's allowed
   hostnames (Cloudflare dashboard → Turnstile → widget `0x4AAAAAAEIonHAQu0bjdBGa` →
   Hostname Management). Without it the contact form fails its challenge on the
   preview. **Remove it again after cutover** — tracked in §7.
3. **Supabase edge-function `ALLOWED_ORIGINS`.** Measured, not assumed:

   ```
   $ curl -X OPTIONS .../functions/v1/demo-request -H "Origin: …"
   https://cynify.io                      → 204   access-control-allow-origin: https://cynify.io
   https://www.cynify.io                  → 204
   https://cynify-site.pages.dev          → 403   ← blocked
   https://id-preview--cynify.lovable.app → 403
   http://localhost:5173                  → 403
   ```

   Current value is exactly `https://cynify.io,https://www.cynify.io`. Add the
   pages.dev origin for testing; **keep both cynify.io entries** so the live site is
   never interrupted. The functions themselves are host-independent — only this
   allow-list is not.
4. **Supabase Auth Site URL / redirect allow-list** — needs the pages.dev origin too,
   or any auth flow tested on the preview will redirect to the old host. See
   `docs/auth-audit-phase1.md` §4.

---

## 7. Rollback window

**Nothing Lovable-related gets deleted for one week.**

- Cutover date: _pending_
- Rollback deadline: _cutover + 7 days_
- Keep untouched until then: the Lovable project and deployment, the `.lovable/`
  directory in this repo, and the Lovable subscription.
- Rollback procedure: point the apex A/AAAA records back at the Lovable origin. The
  Lovable deployment is never modified, so rollback is a DNS change only.
- Post-window cleanup checklist (do **not** run early): cancel the Lovable
  subscription; delete `.lovable/`; delete the unused Lovable-generated
  `src/integrations/supabase/client.ts` and `types.ts`
  (`docs/auth-audit-phase1.md` P-3); remove the pages.dev hostname from the Turnstile
  allowlist; remove the pages.dev origin from `ALLOWED_ORIGINS`; let the API token
  expire.

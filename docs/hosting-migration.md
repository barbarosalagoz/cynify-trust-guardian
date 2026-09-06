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

### Authoritative records — the exact rollback set

Read from the Cloudflare API on 31 August 2026, zone `aa9ddcfa4e212097a0de671755d8987f`:

```
CNAME  cynify.io      -> cynify-trust-guardian.lovable.app   proxied=True   ttl=1     id=ee8df8ea
A      www.cynify.io  -> 185.158.133.1                       proxied=False  ttl=3600  id=8e7553ef
```

Two corrections to what public DNS suggested:

1. **The apex is a proxied CNAME, not an A record.** The `172.67.166.9` / `104.21.11.126`
   answers are Cloudflare's flattening of `cynify-trust-guardian.lovable.app`. **Rollback
   means restoring this CNAME**, not writing A records at the old IPs — those are
   anycast addresses that belong to Cloudflare, not to Lovable, and pinning them would
   produce a subtly broken site that appears to work.
2. **`www` is a grey-clouded A record straight at Lovable's IP.** That is the whole
   explanation for the 403 documented above: unproxied to a host Lovable does not
   recognise as one of its custom domains. Nothing is intercepting it — there is simply
   nothing there.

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

### ⚠️ Token attempts 1 and 2 — still rejected, `not_before` unchanged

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

**Re-checked after the founder reported editing it — unchanged**, same token id, three
consecutive calls:

```
status: active | not_before: 2026-09-07T00:00:00Z | expires_on: <none>
```

`expires_on: <none>` is the tell. **No end date is set at all**, so the one date
entered is still sitting in the *Start Date* field — the edit did not save, or a
different token was edited.

**Recommended fix: clear the TTL entirely.** Leave *both* date fields empty and rely
on manual revocation, which is already on the post-cutover checklist in §7. Two
attempts have now been lost to this field, the token's blast radius is small (DNS on
one zone, Pages, Workers read), and the migration is measured in hours rather than
days. The token secret does not change when its TTL is edited, so the value already
supplied stays valid either way.

*Additional note, recorded because it affects handling:* the token value was pasted
into the Claude conversation rather than exported in the shell, so it exists in the
session transcript. It is stored here only in a mode-600 file under the session
scratchpad, never in this repository. **Revoke it at the end of the migration**
rather than relying on the TTL.

---

## 4. Pages project plan

### The Git connection must be made in the dashboard, not by me

Connecting the GitHub repository is a **GitHub App install-and-authorize handshake**:
Cloudflare's docs describe it only as a dashboard action (*Connect to Git → Add
account → Install & Authorize*), and it requires consent granted in a browser session
against the GitHub account. An API token cannot perform it. The Pages API can create
a project, but not establish that authorization.

This is not a workaround for the token problem — it would be true with a perfectly
working token. It also means **project creation is not blocked by the token**, so it
can happen in parallel with fixing it.

| Setting | Value | Verified how |
|---|---|---|
| Project name | `cynify-site` | — |
| Production branch | `main` | — |
| Build command | `npm run build` | `package.json` scripts |
| Build output directory | **`dist`** | Vite default; confirmed by `vite.config.ts:19` (`prerenderSeo` resolves `dist`) and by a real build emitting `dist/` |
| Node version | 20 | set via `NODE_VERSION` build env var |
| Repository | `barbarosalagoz/cynify-trust-guardian` | `git remote -v` |
| Framework preset | None | the repo builds with plain `vite build` |

### Build environment variables: none required

Verified rather than assumed. A build with **no `.env` file present at all** produces
a bundle carrying both public keys through their in-source literal fallbacks, and
those values are byte-identical to the ones in the currently deployed bundle:

```
$ ls .env                                    → No such file or directory
$ grep -oE "0x4AAAAAA[..]|sb_publishable_[..]" dist/assets/index-*.js
0x4AAAAAAEIonHAQu0bjdBGa                     ← Turnstile site key
sb_publishable_DWKnQ7iFnLCN9oqFAXFL8w_A0LQGclC  ← Supabase publishable key

$ …same grep against https://cynify.io/assets/index-DRwZI7OB.js
0x4AAAAAAEIonHAQu0bjdBGa
sb_publishable_DWKnQ7iFnLCN9oqFAXFL8w_A0LQGclC
```

Both fallbacks are deliberate (`src/integrations/supabase/db.ts:15-17`,
`src/components/security/TurnstileWidget.tsx:42`) and both keys are public by design.
`VITE_GTM_ID` / `VITE_GA4_ID` / `VITE_META_PIXEL_ID` are intentionally empty — when
empty the related script is never loaded under any circumstance — and
`VITE_API_BASE_URL` is optional. So the only build variable to set is `NODE_VERSION`.

Setting the `VITE_SUPABASE_*` variables explicitly in Pages is still worth doing as
belt-and-braces, but nothing breaks without them.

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

### `*.pages.dev` is unreachable from the founder's network — permanently

Discovered 31 August 2026 when the first parity run against
`https://cynify-site.pages.dev` returned HTTP `000` on **every** assertion — no
response at all, including a sha256 of `e3b0c442…`, which is the hash of an empty
file. Diagnosed rather than guessed:

```
getent hosts cynify-site.pages.dev        → resolves (AAAA only locally)
TCP 172.66.44.242:443                     → OPEN
curl -4 https://cynify-site.pages.dev/    → (35) Recv failure: Connection reset by peer
curl -4 https://cynify.io/                → 200
curl -4 https://example.pages.dev/        → (35) Recv failure: Connection reset by peer
```

`cynify.io` and `cynify-site.pages.dev` resolve to the **same Cloudflare anycast
edge**. One returns 200, the other is reset, over the same protocol from the same
machine — so the discriminator is the hostname, and the block sits upstream of us.
`example.pages.dev` failing too confirms it is the whole domain, not this project.
(IPv6 is separately broken on this network — `cynify.io` over v6 also fails — but
that is not the cause, since v4 works for `cynify.io` and not for `pages.dev`.)

**This is a standing constraint, not an incident.** It cannot be fixed from this
repository and it will apply to every future deploy.

### `preview.cynify.io` — the permanent staging hostname

Founder decision, 31 August 2026: **keep it after cutover, permanently.** Because
`*.pages.dev` is unreachable, every future change is verified here first.

```
CNAME  preview.cynify.io -> cynify-site.pages.dev   proxied=True  ttl=1  id=5cb4f7df
Pages custom domain id: 90e7de1f-cfa6-4cb8-8164-193d36d008fe
```

It resolves through `cynify.io`, which this network reaches normally, so the parity
script runs against it unmodified. Attaching it also rehearsed the exact custom-domain
mechanism the cutover uses.

> ⚠️ **What this hostname is, precisely.** A Pages custom domain attached to a project
> serves that project's **production** deployment. `preview.cynify.io` is therefore a
> *reachable mirror of production*, **not** a pre-production gate: after cutover it
> serves the same build as `cynify.io`, at the same moment. It is the right tool for
> "did this deploy land correctly", and the wrong tool for "is this change safe to
> release" — because by the time it appears there, it is already live. Making it a true
> staging gate needs a second Pages project tracking a non-production branch, with this
> hostname attached to that project instead. Recorded so the README's wording, and
> anyone relying on it, matches what it actually does.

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

The preview must reach **0**.

### Preview result, `https://preview.cynify.io` @ `92e47b7` — **failures: 0** ✅

```
== 1. Routes -> 200 (SPA fallback verified) ==   47/47 PASS
== 2. _redirects fire as real 301s ==             4/4  PASS
== 3. _headers applied ==                         7/7  PASS
== 4. Sample PDFs byte-identical to main ==       2/2  PASS
== 5. Bundle carries the expected code ==         6/6  PASS
== 6. CSP ==                                      7/7  PASS + browser clean
== 7. Host-dependent allowlists ==                2/2  PASS + 3 MANUAL
failures: 0     (77 assertions, 0 failures)
```

**Contact form: verified end to end by the founder on `preview.cynify.io` after
`TURNSTILE_ALLOWED_HOSTNAMES` was corrected.** That was the last criterion the script
cannot prove on its own.

Both header failures that motivated the migration are gone: the preview serves the
full CSP, `X-Frame-Options: DENY`, HSTS at `max-age=63072000; includeSubDomains;
preload`, `Permissions-Policy`, COOP and CORP — none of which exist on the current
live host — and all four `_redirects` rules return real 301s with the correct
`Location`.

#### One defect the preview caught, which would have shipped silently

The first preview run failed 20 of 47 routes with `308`, and the split was exactly
the set of prerendered routes: every non-prerendered route returned 200. Cloudflare
Pages derives a page's canonical URL from the file layout — `/about/index.html` is
served at `/about/` and 308-redirects `/about` to it, while `/about.html` is served
at `/about` directly. `prerenderSeo` wrote the directory form, so **all 20 routes
redirected away from the URL they themselves declare as canonical**, and every one of
the 29 sitemap URLs would have taken a hop. Lovable served the directory form at
`/about` with 200, so it had never surfaced.

Fixed in `92e47b7` by emitting `<route>.html`. The redirect now points the other way:

```
/about                            → 200
/about/                           → 308 → /about
/blog/eu-ai-act-turkish-companies → 200
served head: <link rel="canonical" href="https://cynify.io/about" />
```

#### Checks outside the script

```
OPTIONS .../functions/v1/demo-request
  Origin: https://preview.cynify.io  → 204  access-control-allow-origin: https://preview.cynify.io
  Origin: https://cynify.io          → 204
  Origin: https://www.cynify.io      → 204
  Origin: https://evil.example.com   → 403
```

**The contact form needs a human, and when tested it failed — root cause found.**
Completing a Turnstile challenge requires a real browser, so no headless check can
prove it. The founder's A/B on one PC and one network was decisive: `cynify.io/contact`
submitted successfully, `preview.cynify.io/contact` returned *"Gönderilemedi."*

Two theories were tested and **both were wrong**, which is worth recording so they are
not revisited:

- **Not the network / IPv6.** Same machine, same network, live works. The
  `brunhild.challenges.cloudflare.com` `ERR_NAME_NOT_RESOLVED` reproduces identically
  on **live** too, so it is background noise, not the cause. Constraint C-2 stands as
  a description of this network but is **not** what broke the form.
- **Not the CSP.** Headless Chromium was run against both origins and the Turnstile
  request sets are identical — same resources, same order, same types — with **zero**
  CSP violations on the preview:

  ```
  live    : api.js → b/…/api.js → challenge document → blob: scripts → fo/pat/ci fetches
  preview : api.js → b/…/api.js → challenge document → blob: scripts → fo/pat/ci fetches
  CSP violations on preview: []      turnstile error-callback codes: []
  ```

**Actual cause: `TURNSTILE_ALLOWED_HOSTNAMES` — see §6 item 4.** It is a *second*
host-dependent function secret that the original §6 list omitted, so it was never
updated alongside `ALLOWED_ORIGINS`. The failure is entirely server-side, which is
precisely why the browser offered no clue.

---

## 5a. CSP is enforced here for the first time

Lovable never applied `_headers`, so Pages is the first host on which the CSP does
anything at all. It was investigated in headless Chromium against the preview
(`scripts/csp-browser-check.mjs`) rather than from symptom descriptions, and the
result was the opposite of what the symptoms suggested: **the policy needed
narrowing, not widening.**

### What the browser reported on `/contact`, widget rendered

| Reported symptom | What the browser actually showed |
|---|---|
| "CSP blocks some resources" | **One** violation: `static.cloudflareinsights.com/beacon.min.js` — Cloudflare's own RUM beacon, injected by the proxy. Unrelated to the form. |
| "CSP blocks eval" | **No eval violation, ever.** No `eval(` or `new Function(` in the built bundle either. |
| OTS font parsing error | **No font violation.** All four Google Fonts woff2 returned `200 font/woff2`. Did not reproduce. |

Consequently **neither `'unsafe-eval'` nor `'wasm-unsafe-eval'` was added.** Nothing
was shown to need one, and `parity-check.sh` section 6 now *fails* if either ever
appears, so a later speculative edit is caught rather than inherited.

### The two changes, both narrowings

- `font-src`: blanket `https:` → `https://fonts.gstatic.com`. There are **no
  self-hosted fonts**; `src/index.css:1` is
  `@import "https://fonts.googleapis.com/css2?..."`, so the stylesheet needs
  `fonts.googleapis.com` in `style-src` and the woff2 files need `fonts.gstatic.com`
  in `font-src`. (The `@import"…"` string form is why a `url(` grep finds nothing.)
- `connect-src`: `https://*.supabase.co` → `https://iapbtqceoubkigcurkdk.supabase.co`.
  **No `wss:`** — the app opens no websocket. The only `.subscribe()` in `src/` is
  `onAuthStateChange`, an in-process emitter, not a realtime channel.

Paddle will need `js.paddle.com` and `buy.paddle.com` in `script-src`, `frame-src`
and `connect-src` when Part C lands. Not before.

### 🔑 Open decision — the Cloudflare RUM beacon

It is **deliberately left blocked**, not allowlisted. It is an analytics script that
loads before consent, which is precisely the objection this document raises to the
previous host's injected `/~flock.js` in §2. Allowlisting it would swap one
unconsented beacon for another and quietly undo that finding. Blocking it is
functionally harmless.

It is not ours and not configured by us — `grep dist/index.html` finds nothing and the
Pages project reports `web_analytics_tag: None`, so it comes from the zone's automatic
Web Analytics injection. The clean fix removes it at source: **Cloudflare → cynify.io
→ Analytics → Web Analytics → disable automatic setup.** Until then it appears as one
`ACCEPTED` line in parity section 6.

### The likelier cause of the form failure is environmental, not CSP

```
turnstile hidden input present: true | token length: 0 | iframes: 1
requestfailed: brunhild.challenges.cloudflare.com :: net::ERR_NAME_NOT_RESOLVED

challenges.cloudflare.com           A ['104.18.95.41','104.18.94.41']  AAAA [...]
brunhild.challenges.cloudflare.com  A NONE                             AAAA ['2606:4700::6812:1192']
IPv6 egress from this machine: BROKEN
```

The widget renders and its iframe loads, but no token is issued, and a Turnstile
challenge subdomain is **IPv6-only** on a network with **no working IPv6** — the same
fault behind `*.pages.dev` resolving AAAA-only in §5.

**Caveat, stated because it matters:** headless Chromium is exactly what Turnstile
exists to challenge, so `token length: 0` is not on its own proof that a human fails.
The distinguishing test is cheap — **if the form fails in a normal browser but
succeeds on mobile data, the cause is this network's IPv6, not our CSP.**

---

## 5b. Known environment constraints

Properties of the network this project is operated from, not of the code. They will
recur, so they are recorded once here rather than re-diagnosed each time.

### C-1 — No working IPv6 egress

```
curl -6 https://cloudflare-dns.com/   → 000 (no connection)
curl -6 https://cynify.io/            → 000 (no connection)
curl -4 https://cynify.io/            → 200
```

Everything IPv4 works; IPv6 does not leave the network at all.

### C-2 — Turnstile can fail here, because some challenge subdomains are IPv6-only

Turnstile loads `api.js` from `challenges.cloudflare.com`, which is dual-stack and
reachable. But the challenge itself is served from ephemeral per-challenge
subdomains, and at least one observed on 31 August 2026 publishes **no A record at
all**:

```
challenges.cloudflare.com           A ['104.18.95.41','104.18.94.41']   ← dual-stack
brunhild.challenges.cloudflare.com  A NONE   AAAA ['2606:4700::6812:1192',…]  ← v6 only
→ net::ERR_NAME_NOT_RESOLVED in the browser, and no token is issued
```

Combined with C-1, a challenge routed to such a subdomain cannot complete here.

> **Scope of this claim, deliberately narrow.** This is **not** "Turnstile requires
> IPv6." It plainly does not — Turnstile serves an enormous IPv4-only population and
> its entry point is dual-stack. What is evidenced is narrower and still actionable:
> *some* challenge-platform subdomains resolve AAAA-only, so on a network with no
> IPv6 egress a challenge can land on one and fail. Recording the stronger claim
> would mislead whoever later asks whether an IPv4-only production host can use
> Turnstile — it can.

**Practical effect:** a Turnstile failure observed from this network is not evidence
of a site defect. Reproduce on a second network (mobile data is enough) before
treating it as one.

### C-3 — `*.pages.dev` is reset by hostname

See §5. Note the cause is **not** DNS: the local resolver does return A records
(`getent ahostsv4 cynify-site.pages.dev → 172.66.47.14`), and `curl -4` still gets
`Connection reset by peer` while `curl -4 https://cynify.io/` returns 200 from the
same Cloudflare edge. This is why `preview.cynify.io` is permanent.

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
4. **Supabase edge-function `TURNSTILE_ALLOWED_HOSTNAMES`.** ⚠️ **This was missing
   from the original list and it is what broke the preview contact form.**

   There are **two** host-dependent function secrets, not one. `ALLOWED_ORIGINS`
   gates the CORS/origin check; `TURNSTILE_ALLOWED_HOSTNAMES` gates the *hostname
   Cloudflare reports back from siteverify*
   (`_shared/public-endpoint-security.ts:154-160`):

   ```ts
   const allowedHostnames = csvEnv("TURNSTILE_ALLOWED_HOSTNAMES");
   if (allowedHostnames.length > 0 &&
       (!result.hostname || !allowedHostnames.includes(result.hostname))) {
     return { ok: false, reason: "hostname_mismatch" };
   }
   ```

   A submission from `preview.cynify.io` produces a token whose siteverify
   `hostname` is `preview.cynify.io`. If that is not in the list, the check fails,
   `demo-request` returns `400 bot_verification_failed`
   (`demo-request/index.ts:230-234`), and the form shows *"Gönderilemedi."* —
   which is exactly the observed symptom.

   The specific `reason` is deliberately **not** returned to the browser, only the
   generic `bot_verification_failed`. That is correct security design and it is also
   why nothing in the browser hints at the cause: the network tab, the console and
   the CSP are all clean, because the failure is entirely server-side.

   **Full enumeration** — every env var read by every edge function was checked, and
   exactly two are host-dependent. There is no third:

   ```
   ALLOWED_ORIGINS              ← CORS / origin gate
   TURNSTILE_ALLOWED_HOSTNAMES  ← siteverify hostname gate
   (ANTHROPIC_API_KEY, ANTHROPIC_MODEL, CYNIFY_EDGE_SUPABASE_KEY, LEAD_FROM_ADDRESS,
    LEAD_NOTIFY_TO, LEAD_SMTP_*, LEAD_WEBHOOK_SECRET, RATE_LIMIT_SALT,
    SUPABASE_URL, TURNSTILE_SECRET_KEY — none host-dependent)
   ```

   > ⚠️ **Cutover risk this exposes.** `www.cynify.io` returns 403 today, so **no
   > form submission has ever been made from it**. After cutover it will work — and
   > if `TURNSTILE_ALLOWED_HOSTNAMES` does not contain `www.cynify.io`, the contact
   > form will fail for every visitor who arrives on `www`. Verify the value contains
   > **all three** hostnames before cutover: `cynify.io`, `www.cynify.io`,
   > `preview.cynify.io`.

5. **Supabase Auth Site URL / redirect allow-list** — needs the preview origin too,
   or any auth flow tested on the preview will redirect to the old host. See
   `docs/auth-audit-phase1.md` §4.

---

## 6a. Pre-cutover checklist — the four host-dependent allowlists

Every hostname the site is served from must appear in **all four** of these. Three are
third-party dashboard state with no read API available to the parity script, so they
are checked by hand. Recorded as one list because the failure mode is silent: a
missing entry produces a generic client-side error with no diagnostic.

| # | List | Where | Probeable? |
|---|---|---|---|
| 1 | Turnstile **widget** hostname allowlist | Cloudflare → Turnstile → widget `0x4AAAAAAEIonHAQu0bjdBGa` → Hostname Management | ✗ manual |
| 2 | `ALLOWED_ORIGINS` | Supabase function secret | ✅ `parity-check.sh` §7 |
| 3 | `TURNSTILE_ALLOWED_HOSTNAMES` | Supabase function secret | ✗ manual |
| 4 | Supabase Auth redirect allow-list | Supabase → Authentication → URL Configuration | ✗ manual |
| 5 | Paddle **checkout domain approval** | Paddle → Checkout → Website approval | ✗ manual |

**Lists 1 and 3 are different lists with similar names.** List 1 decides whether the
*widget renders and issues a token*. List 3 decides whether the *server accepts the
token the widget issued*. Updating only the first is what broke the preview contact
form — the widget worked perfectly and the server rejected its output.

### Hostnames that must be in all four before cutover

```
cynify.io
www.cynify.io        ← lists 1-4 only; Paddle (list 5) covers it via the apex
preview.cynify.io    ← permanent staging, §5
```

> **List 5 behaves differently from the other four: `www` is not separately
> submittable.** Paddle covers `www.cynify.io` under the apex `cynify.io` entry
> and rejects a separate `www` submission as invalid, so list 5 holds **apex +
> preview only**. This is a Paddle-side rule, confirmed by attempting it — do not
> read the missing `www` row as an oversight and try to "fix" it. Sandbox
> auto-approves domains; **live does not**, so this list must be re-checked
> before the live cutover and is on the go-live checklist.

> ⚠️ **`www.cynify.io` has never been exercised.** It returns 403 today (§1), so no
> form submission has ever been made from it. Cutover makes it work for the first
> time. If any of the four lists omits it, the failure appears only after cutover and
> only for visitors who arrive on `www`.

`parity-check.sh` §7 asserts list 2 for whichever origin it is pointed at, and
additionally asserts that an unknown origin is still rejected 403 so the allowlist
cannot silently degrade into a wildcard. It prints lists 1, 3 and 4 as explicit
`MANUAL` lines. **Only a real browser submission proves all four together** — which is
why the form test is a cutover criterion and not an optional extra.

---

## 6b. Cutover record — 31 August 2026

**Done. `cynify.io` is served by Cloudflare Pages.**

### What was executed

```
POST  pages/projects/cynify-site/domains  {"name":"cynify.io"}      → id 753b9950
POST  pages/projects/cynify-site/domains  {"name":"www.cynify.io"}  → id 0cda4d85
PATCH dns_records/ee8df8ea…  CNAME cynify.io -> cynify-site.pages.dev  proxied=true
PUT   dns_records/8e7553ef…  A→CNAME www     -> cynify-site.pages.dev  proxied=true
```

`www` needed `PUT` rather than `PATCH`: changing an `A` record to a `CNAME` is a type
change, which is a full replace. Both rollback values are stored in the records' own
`comment` fields, so they travel with the records instead of living only in this file.

Custom domains sat at `pending` for roughly two minutes while certificates were
issued, during which the edge still served Lovable. Nothing was broken in that window
— the old site simply kept serving.

### Verified from outside

All three hostnames, full suite, after cutover:

```
https://cynify.io          failures: 0
https://www.cynify.io      failures: 0
https://preview.cynify.io  failures: 0
```

Headers that never existed on the old host are now live:

```
content-security-policy: default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; …
x-frame-options: DENY
strict-transport-security: max-age=63072000; includeSubDomains; preload   (was 31536000, no preload)
permissions-policy: camera=(), microphone=(), geolocation=(), payment=(self)
cross-origin-opener-policy: same-origin
cross-origin-resource-policy: same-site
x-deployment-id: <gone>          ← the Lovable fingerprint is off the site
```

Same build on every hostname: `/assets/index-BRQkX1ph.js` on apex, www and preview.

**The injected analytics script is gone.** `grep -c flock.js` on live returns **0**.
Together with the zone RUM injection being disabled, the site now loads **no**
analytics before consent from any source — closing the §2 finding that was the
sharpest reason to leave.

**`www.cynify.io` works for the first time in its existence** (it returned 403 before
— §1), and its contact form has now been submitted successfully.

### Two false leads during post-cutover testing, recorded so they are not re-chased

1. **`www/contact` showed the app's 404 once, then stopped.** Investigated at every
   layer: no redirect chain on either host (`curl -L` follows nothing), the custom
   domain was `active/verified/validated`, the served HTML was **byte-identical** to
   apex (`sha256 e9250263a4a684a86343b4ef646404ba`) with the correct prerendered
   `<title>İletişim — Cynify</title>`, and headless Chromium rendered `h1: İletişim`
   correctly. No service worker exists in the app to cache anything. Concluded: a
   stale browser cache entry from the `pending` window. `_redirects` was deliberately
   **not** changed — inventing a rule to fix an unreproducible symptom risks creating
   a real defect.

2. **The `www` contact form failed while apex passed, from the same browser.** Not a
   host problem at all: `demo-request` rate-limits **5 submissions per 10 minutes per
   IP** and **3 per 60 minutes per email**, and a day of testing had exhausted the
   email bucket. Confirmed by resubmitting on `www` with a different address, which
   succeeded. This is why every host-level check came back clean — the limit is keyed
   on an IP and email hash, not a hostname.

### Standard post-deploy step

Run the suite against **all three** hostnames, not just one. `www` diverging silently
is exactly the class of thing this catches, and it costs nothing:

```bash
bash scripts/parity-check.sh https://cynify.io
bash scripts/parity-check.sh https://www.cynify.io
bash scripts/parity-check.sh https://preview.cynify.io
```

---

## 7. Rollback window

**Nothing Lovable-related gets deleted for one week.**

- **Cutover date: 31 August 2026**
- **Rollback deadline: 7 September 2026**
- Keep untouched until then: the Lovable project and deployment, the `.lovable/`
  directory in this repo, and the Lovable subscription.
- Rollback procedure: point the apex A/AAAA records back at the Lovable origin. The
  Lovable deployment is never modified, so rollback is a DNS change only.
- Post-window cleanup checklist (do **not** run early): cancel the Lovable
  subscription; delete `.lovable/`; delete the unused Lovable-generated
  `src/integrations/supabase/client.ts` and `types.ts`
  (`docs/auth-audit-phase1.md` P-3); remove the pages.dev hostname from the Turnstile
  allowlist; remove the pages.dev origin from `ALLOWED_ORIGINS`; revoke the API token.
- **Repository part done** (Phase 2 step A3 on `system-clean`, 6 September 2026, by
  Founder decision): `.lovable/`, `client.ts`, `types.ts`, `previewAuthStorage.ts`,
  `lovable-tagger`, `bun.lock` and the Lovable playwright config are removed; the
  hero image moved out of `public/images/lovable/`. The subscription, the two
  pages.dev allowlist entries and the API token remain Founder items.

**Explicitly NOT on the cleanup list:** `preview.cynify.io`, its DNS record, its Pages
custom-domain attachment, and its three allowlist entries. They are permanent by
founder decision — see §5. Deleting them would leave no reachable way to verify a
deploy from this network.

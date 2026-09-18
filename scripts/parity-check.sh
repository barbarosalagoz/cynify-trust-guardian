#!/usr/bin/env bash
# Hosting parity check. Usage: scripts/parity-check.sh https://cynify-site.pages.dev
# Every assertion prints its own evidence. Exit code is the number of failures.
set -uo pipefail
BASE="${1:?usage: parity-check.sh <origin>}"
FAIL=0
pass() { printf '  \033[32mPASS\033[0m %s\n' "$1"; }
fail() { printf '  \033[31mFAIL\033[0m %s\n' "$1"; FAIL=$((FAIL+1)); }

# Every route reachable from src/App.tsx that should render (not redirect).
ROUTES_200=(
  / /ai-governance /quick-scan /mini-test /tarama /expert-report /egitim /uyum-programi
  /founder-diagnostic /workflow-sprint /ai-enablement /pricing /compliance /evidence
  /services/article50-quick-check /about /contact /blog /webinar
  /blog/eu-ai-act-turkish-companies /blog/kvkk-ai-every-prompt-data-processing
  /blog/gdpr-turkish-companies-eu /login /signup /terms /privacy /refunds
  /delivery-and-refund /distance-sales-agreement /forgot-password /reset-password
  /purchase/success /purchase/failed
  /tr/teslimat-ve-iade-kosullari /tr/mesafeli-satis-sozlesmesi
  /tr/cerez-politikasi /en/cookie-policy
  /tr/gizlilik-ve-kvkk-aydinlatma-metni /en/privacy-notice
  /tr/yasal-bilgiler /en/legal-information
  /en/articles/two-clocks /tr/makaleler/iki-saat
  # client-side <Navigate> routes: the edge must still serve the SPA shell (200),
  # the redirect happens in the router.
  /compliance-programme /fiyatlandirma
  # Signed-in area: empty-root shell files written by scripts/prerender.mjs.
  /app /change-password /organization-setup /onboarding
)

echo "== 1. Routes -> 200 (every route has its own file) =="
for r in "${ROUTES_200[@]}"; do
  code=$(curl -s -o /dev/null -m 25 -w '%{http_code}' "$BASE$r")
  [ "$code" = "200" ] && pass "$r -> $code" || fail "$r -> $code (want 200)"
done

echo
echo "== 1a. Unknown URLs are real 404s, not duplicate homepages =="
# dist/404.html turns off the Pages SPA fallback. Each path below has no file:
# it must answer 404 with the NotFound body, noindex and no canonical.
for r in /definitely-not-a-route /app/no-such-page /blog/no-such-article; do
  body=$(curl -s -m 25 -w '\n%{http_code}' "$BASE$r")
  code=${body##*$'\n'}
  [ "$code" = "404" ] && pass "$r -> 404" || fail "$r -> $code (want 404)"
  printf '%s' "$body" | grep -q 'Sayfa bulunamadı' && pass "$r body is the NotFound page" || fail "$r body is not the NotFound page"
  printf '%s' "$body" | grep -q '<meta name="robots" content="noindex">' && pass "$r noindex" || fail "$r has no noindex"
  printf '%s' "$body" | grep -q 'rel="canonical"' && fail "$r declares a canonical" || pass "$r declares no canonical"
done

echo
echo "== 1b. Prerendered routes carry their body in the HTML =="
# Crawlers and link unfurlers do not run JavaScript. Every seo-routes entry must
# serve visible text inside #root, not an empty mount point.
# The indexable routes are the ones in the deployed sitemap, which the build
# generates from seoRoutes(articles, longformArticles); hreflang is expected on
# the static entries that declare alternates and on every long-form article
# URL (hreflangLinkCount), nowhere else. An empty list is a failure, not a pass.
SEO_ROUTES=$(curl -s -m 25 "$BASE/sitemap.xml" | grep -oE '<loc>[^<]+</loc>' | sed -E 's#</?loc>##g; s#^https://cynify\.io##; s#^$#/#' |
  node --input-type=module -e '
    const { hreflangLinkCount } = await import("./scripts/seo-routes.mjs");
    const paths = (await new Promise((ok) => { let d = ""; process.stdin.on("data", (c) => (d += c)).on("end", () => ok(d)); })).split("\n").filter(Boolean);
    console.log(paths.map((p) => `${p} ${hreflangLinkCount(p)}`).join("\n"));')
n_seo=$(printf '%s' "$SEO_ROUTES" | grep -c . || true)
[ "$n_seo" -ge 30 ] && pass "sitemap lists $n_seo indexable routes" || fail "sitemap lists $n_seo indexable routes (want >= 30; $BASE/sitemap.xml unreadable?)"

# Head: exactly one canonical, pointing at the route itself; hreflang only on
# the routes with a separate URL per language (three links), none elsewhere.
while read -r r want_alt; do
  page=$(curl -s -m 25 "$BASE$r")
  words=$(printf '%s' "$page" | sed -n '/<div id="root"/,$p' | sed -e 's/<script[^>]*>.*<\/script>//g' -e 's/<[^>]*>/ /g' | wc -w | tr -d ' ')
  [ "$words" -ge 10 ] && pass "$r body $words words" || fail "$r body $words words (want >= 10: prerendered text)"
  canon=$(printf '%s' "$page" | grep -o 'rel="canonical" href="[^"]*"' | sed 's/.*href="//; s/"$//' | paste -sd' ' -)
  [ "$canon" = "https://cynify.io$r" ] && pass "$r canonical $canon" || fail "$r canonical '${canon}' (want exactly one: https://cynify.io$r)"
  alt=$(printf '%s' "$page" | grep -c 'rel="alternate" hreflang=')
  [ "$alt" = "$want_alt" ] && pass "$r hreflang links $alt" || fail "$r hreflang links $alt (want $want_alt)"
done < <(printf '%s\n' "$SEO_ROUTES")

echo
echo "== 1c. Long-form articles: byline, article meta, JSON-LD, og:image =="
# Every /en/articles/* and /tr/makaleler/* URL in the sitemap is one language
# of a co-authored piece. Its prerendered HTML must carry both authors as
# rel="author" links, article:published_time from the data, exactly one
# Article JSON-LD naming both authors, and an og:image that actually serves.
LONGFORM_ROUTES=$(printf '%s\n' "$SEO_ROUTES" | cut -d' ' -f1 | grep -E '^/(en/articles|tr/makaleler)/' || true)
n_lf=$(printf '%s' "$LONGFORM_ROUTES" | grep -c . || true)
[ "$n_lf" -ge 2 ] && pass "sitemap lists $n_lf long-form article URLs" || fail "sitemap lists $n_lf long-form article URLs (want >= 2)"
for r in $LONGFORM_ROUTES; do
  page=$(curl -s -m 25 "$BASE$r")
  authors=$(printf '%s' "$page" | grep -o 'rel="author' | wc -l | tr -d ' ')
  [ "$authors" = "2" ] && pass "$r byline links 2 authors" || fail "$r byline links $authors authors (want 2)"
  meta_authors=$(printf '%s' "$page" | grep -o 'property="article:author"' | wc -l | tr -d ' ')
  [ "$meta_authors" = "2" ] && pass "$r article:author x2" || fail "$r article:author x$meta_authors (want 2)"
  published=$(printf '%s' "$page" | grep -o 'property="article:published_time" content="[^"]*"' | sed 's/.*content="//; s/"$//')
  [[ "$published" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]] && pass "$r article:published_time $published" || fail "$r article:published_time '$published' (want an ISO date)"
  ld=$(printf '%s' "$page" | grep -o '<script type="application/ld+json">[^<]*</script>' | grep -c '"@type":"Article"')
  [ "$ld" = "1" ] && pass "$r one Article JSON-LD" || fail "$r Article JSON-LD blocks: $ld (want 1)"
  printf '%s' "$page" | grep -o '<script type="application/ld+json">[^<]*</script>' | grep -q '"datePublished":"' && pass "$r JSON-LD has datePublished" || fail "$r JSON-LD lacks datePublished"
  og=$(printf '%s' "$page" | grep -o 'property="og:image" content="[^"]*"' | sed 's/.*content="//; s/"$//; s#^https://cynify\.io##')
  read -r code ctype < <(curl -s -o /dev/null -m 25 -w '%{http_code} %{content_type}' "$BASE$og")
  [ "$code" = "200" ] && [[ "$ctype" == image/png* ]] && pass "$r og:image $og -> $code $ctype" || fail "$r og:image $og -> $code ${ctype:-<none>} (want 200 image/png)"
done

echo
echo "== 2. _redirects fire as real 301s =="
while read -r path want; do
  read -r code loc < <(curl -s -o /dev/null -m 25 -w '%{http_code} %{redirect_url}' "$BASE$path")
  if [ "$code" = "301" ] && [[ "$loc" == *"$want" ]]; then
    pass "$path -> $code $loc"
  else
    fail "$path -> $code ${loc:-<no location>} (want 301 -> *$want)"
  fi
done <<'EOF'
/privacy-policy /privacy
/tr/gizlilik-politikasi /privacy
/fr /
/fr/anything /
/demo /contact
/tr/demo /contact
/tr/ai-yonetisimi /ai-governance
/tr/hakkimizda /about
/tr/iletisim /contact
EOF

# www -> apex is a host-level redirect, which Pages _redirects cannot express;
# it needs a Cloudflare Redirect Rule on the zone. Checked against production
# only (the emulator has no www). Advisory (WARN) until the rule exists; set
# PARITY_STRICT_WWW=1 to make it a failure.
if [ "$BASE" = "https://cynify.io" ]; then
  read -r code loc < <(curl -s -o /dev/null -m 25 -w '%{http_code} %{redirect_url}' "https://www.cynify.io/pricing")
  if [ "$code" = "301" ] && [ "$loc" = "https://cynify.io/pricing" ]; then
    pass "www.cynify.io/pricing -> 301 https://cynify.io/pricing"
  elif [ "${PARITY_STRICT_WWW:-0}" = "1" ]; then
    fail "www.cynify.io/pricing -> $code ${loc:-<no location>} (want 301 https://cynify.io/pricing)"
  else
    echo "  WARN  www.cynify.io/pricing -> $code ${loc:-<no location>} (want 301; Redirect Rule not yet created)"
  fi
else
  echo "  SKIP  www -> apex redirect (host-level rule; checked on https://cynify.io only)"
fi

echo
echo "== 3. _headers applied =="
H=$(curl -s -D - -o /dev/null -m 25 "$BASE/")
printf '%s\n' "$H" | grep -iE '^(content-security-policy|x-frame-options|strict-transport-security|x-content-type-options|referrer-policy|permissions-policy|cross-origin-opener-policy|cross-origin-resource-policy):' | sed 's/^/  /'
for want in \
  'content-security-policy' 'x-frame-options: DENY' \
  'strict-transport-security: max-age=63072000; includeSubDomains; preload' \
  'x-content-type-options: nosniff' 'referrer-policy: strict-origin-when-cross-origin' \
  'permissions-policy' 'cross-origin-opener-policy: same-origin'
do
  printf '%s\n' "$H" | grep -qi "^$want" && pass "header $want" || fail "header missing/wrong: $want"
done

echo
echo "== 4. Sample PDFs byte-identical to main =="
for f in cynify-ornek-rapor-tr.pdf cynify-sample-report-en.pdf; do
  want=$(sha256sum "public/samples/$f" | cut -d' ' -f1)
  wantsize=$(stat -c%s "public/samples/$f")
  tmp=$(mktemp)
  code=$(curl -s -m 90 -o "$tmp" -w '%{http_code}' "$BASE/samples/$f")
  got=$(sha256sum "$tmp" | cut -d' ' -f1); gotsize=$(stat -c%s "$tmp"); rm -f "$tmp"
  if [ "$code" = "200" ] && [ "$got" = "$want" ] && [ "$gotsize" = "$wantsize" ]; then
    pass "$f $gotsize bytes sha256=$got"
  else
    fail "$f http=$code size=$gotsize/$wantsize sha256=$got want=$want"
  fi
done

echo
echo "== 5. Bundle carries the expected code =="
# NOT a hash comparison. Vite filename hashes differ between build environments
# for byte-identical source -- confirmed empirically against the Lovable build --
# so comparing a local dist/ hash to a hosted one produces false negatives.
# Compare content markers instead: strings that exist only in the code we expect.
BUNDLE_PATH=$(curl -s -m 25 "$BASE/" | grep -oE '/assets/index-[A-Za-z0-9_-]+\.js' | head -1)
if [ -z "$BUNDLE_PATH" ]; then
  fail "no bundle referenced from $BASE/"
else
  pass "bundle referenced: $BUNDLE_PATH"
  BUNDLE=$(mktemp)
  curl -s -m 60 -o "$BUNDLE" "$BASE$BUNDLE_PATH"
  # Each marker below was validated to appear in a current build AND to be
  # absent from the pre-migration live bundle, so a pass is real evidence the
  # host is serving current code rather than an accident of a common substring.
  #
  # Two rejected candidates, kept as a warning to whoever edits this list:
  #   "+90 533 817 70 01"  -- already present 6x in the bundled legal markdown,
  #                           so it passes on ANY build. Needs the field prefix.
  #   "PASSWORD_RECOVERY"  -- ships inside supabase-js itself. Always present.
  while IFS='|' read -r marker name; do
    if grep -qF "$marker" "$BUNDLE"; then
      pass "$name"
    else
      fail "$name -- MISSING, host is serving an older commit"
    fi
  done <<'EOF'
/reset-password|password recovery route (de120fd)
Telefon: +90 533 817 70 01|seller phone, TR (d596f67)
Phone: +90 533 817 70 01|seller phone, EN (d596f67)
3 iş günü içinde e-posta ile teslim|3-day delivery SLA, TR (843c0f8)
0x4AAAAAAEIonHAQu0bjdBGa|Turnstile site key inlined
sb_publishable_DWKnQ7iFnLCN9oqFAXFL8w_A0LQGclC|Supabase publishable key inlined
EOF
  rm -f "$BUNDLE"
fi
echo "  (for reference only, hashes are NOT compared across build environments)"
echo "    served:     $BUNDLE_PATH"
ls dist/assets/ 2>/dev/null | grep -E '^index-.*\.js$' | sed 's|^|    local dist: /assets/|'

echo
echo "== 6. CSP =="
CSP=$(printf '%s\n' "$H" | grep -i '^content-security-policy:' | tr -d '\r')
if [ -z "$CSP" ]; then
  fail "no Content-Security-Policy header to test"
else
  # Static assertion: every source the running app is known to need. These are
  # not aspirational -- each was observed being fetched by headless Chromium on
  # the preview. If a directive loses one, the app breaks in a way that is
  # invisible until a real browser enforces it.
  while IFS='|' read -r directive source why; do
    seg=$(printf '%s' "$CSP" | tr ';' '\n' | grep -i "[[:space:]]*$directive[[:space:]]")
    if printf '%s' "$seg" | grep -qF "$source"; then
      pass "$directive allows $source ($why)"
    else
      fail "$directive is MISSING $source ($why)"
    fi
  done <<'EOF'
script-src|https://challenges.cloudflare.com|Turnstile api.js
frame-src|https://challenges.cloudflare.com|Turnstile challenge iframe
connect-src|https://iapbtqceoubkigcurkdk.supabase.co|edge functions + auth
style-src|https://fonts.googleapis.com|Google Fonts stylesheet (src/index.css @import)
font-src|https://fonts.gstatic.com|the woff2 files that stylesheet references
frame-src|https://www.paytr.com|PayTR hosted checkout iframe
frame-src|https://goguvenliodeme.bkm.com.tr|3-D Secure hop inside the PayTR frame (measured live 6 Sep 2026)
EOF
  # Retired hosts must stay gone: Paddle was parked on 1 Sep 2026 and every
  # paddle.com / profitwell.com source was removed from the policy on 6 Sep;
  # the GTM/GA hosts went the same day (never requested, no ID configured).
  if printf '%s' "$H" | grep -qiE 'paddle\.com|profitwell\.com|googletagmanager\.com|google-analytics\.com'; then
    fail "CSP or Permissions-Policy still names a retired host (Paddle/profitwell/GTM/GA)"
  else
    pass "no retired Paddle/profitwell/GTM/GA host in the headers"
  fi
  # Directives that must NOT be present. Nothing in the built bundle contains
  # eval( or new Function(, and no eval violation has ever been observed, so
  # either of these appearing means someone added it speculatively.
  for banned in "'unsafe-eval'" "'wasm-unsafe-eval'"; do
    if printf '%s' "$CSP" | grep -qF "$banned"; then
      fail "CSP contains $banned -- nothing has been shown to need it"
    else
      pass "CSP does not contain $banned"
    fi
  done
  # Phase 2 B1 (6 Sep 2026), each measured over the full sitemap in a browser:
  # no inline scripts exist, so script-src carries no 'unsafe-inline'; images
  # are self + data: only; payment is delegated to PayTR alone.
  SCRIPT_SRC=$(printf '%s' "$CSP" | tr ';' '\n' | grep -i '[[:space:]]*script-src[[:space:]]')
  if printf '%s' "$SCRIPT_SRC" | grep -qF "'unsafe-inline'"; then
    fail "script-src contains 'unsafe-inline' (removed 6 Sep 2026; nothing inline exists)"
  else
    pass "script-src has no 'unsafe-inline'"
  fi
  IMG_SRC=$(printf '%s' "$CSP" | tr ';' '\n' | grep -i '[[:space:]]*img-src[[:space:]]' | sed -E 's/^[[:space:]]*img-src[[:space:]]+//; s/[[:space:]]+$//')
  if [ "$IMG_SRC" = "'self' data:" ]; then
    pass "img-src is exactly 'self' data: (measured: no external image host)"
  else
    fail "img-src is '$IMG_SRC' (want exactly 'self' data:)"
  fi
  PP=$(printf '%s\n' "$H" | grep -i '^permissions-policy:' | tr -d '\r')
  if printf '%s' "$PP" | grep -qF 'payment=(self "https://www.paytr.com")'; then
    pass "Permissions-Policy delegates payment to self and www.paytr.com only"
  else
    fail "Permissions-Policy payment delegation is not (self \"https://www.paytr.com\"): $PP"
  fi

  # Checkout exception (6 Sep 2026): the two routes that embed the PayTR
  # frame carry frame-src https: (the bank's 3-D Secure page opens inside
  # that frame); every other directive must equal the site-wide policy, the
  # header must appear exactly once (Pages merges duplicates into an
  # intersection), and every other route keeps the explicit list.
  SITE_FRAME_SRC="https://challenges.cloudflare.com https://www.paytr.com https://goguvenliodeme.bkm.com.tr"
  csp_of() { curl -s -D - -o /dev/null -m 25 "$BASE$1" | tr -d '\r' | grep -i '^content-security-policy:'; }
  directive_of() { printf '%s' "$1" | tr ';' '\n' | grep -i "^[[:space:]]*$2[[:space:]]" | sed -E "s/^[[:space:]]*$2[[:space:]]+//; s/[[:space:]]+$//"; }
  strip_frame_src() { printf '%s' "$1" | sed -E 's/^[Cc]ontent-[Ss]ecurity-[Pp]olicy: //' | tr ';' '\n' | grep -vi '^[[:space:]]*frame-src[[:space:]]' | sed -E 's/^[[:space:]]+//' | tr '\n' ';'; }
  SITE_REST=$(strip_frame_src "$CSP")
  for r in /services/article50-quick-check /purchase/verify; do
    C=$(csp_of "$r")
    n=$(printf '%s\n' "$C" | grep -c .)
    fs=$(directive_of "$C" frame-src)
    if [ "$n" = "1" ] && [ "$fs" = "https:" ]; then
      pass "$r: one CSP header, frame-src is https: (checkout exception)"
    else
      fail "$r: CSP headers=$n frame-src='$fs' (want exactly one header with frame-src https:)"
    fi
    if [ "$(strip_frame_src "$C")" = "$SITE_REST" ]; then
      pass "$r: every other directive equals the site-wide policy"
    else
      fail "$r: policy differs from site-wide beyond frame-src"
    fi
  done
  for r in / /pricing /founder-diagnostic /contact; do
    fs=$(directive_of "$(csp_of "$r")" frame-src)
    if [ "$fs" = "$SITE_FRAME_SRC" ]; then
      pass "$r: frame-src is the explicit site-wide list"
    else
      fail "$r: frame-src='$fs' (want '$SITE_FRAME_SRC')"
    fi
  done

  # Live assertion: what the browser actually enforced. Skipped rather than
  # failed when Playwright is unavailable, so the script still runs in CI or on
  # a machine without browsers -- but the static checks above always run.
  if [ -f node_modules/playwright/package.json ] || [ -d node_modules/playwright ]; then
    echo "  -- headless Chromium --"
    if node scripts/csp-browser-check.mjs "$BASE/contact"; then
      pass "no unexpected CSP violations in a real browser"
    else
      fail "browser reported unexpected CSP violations (listed above)"
    fi
  else
    echo "  -- headless Chromium unavailable, static header checks only --"
  fi
fi

echo
echo "== 7. Host-dependent allowlists =="
# Four lists must contain every hostname the site is served from. Only one can be
# probed from outside; the rest are third-party dashboard state with no read API
# available to this script. They are printed as explicit MANUAL items rather than
# silently omitted -- a checklist that quietly covers 1 of 4 is worse than one that
# says so, and it was the unlisted fourth that broke the preview contact form.
HOST=$(printf '%s' "$BASE" | sed -E 's#^https?://##; s#/.*##')

# (2) ALLOWED_ORIGINS -- probeable: the edge function echoes the origin it accepts.
PRE=$(curl -s -m 25 -D - -o /dev/null -X OPTIONS   "https://iapbtqceoubkigcurkdk.supabase.co/functions/v1/demo-request"   -H "apikey: sb_publishable_DWKnQ7iFnLCN9oqFAXFL8w_A0LQGclC"   -H "Origin: $BASE" -H "Access-Control-Request-Method: POST" | tr -d '\r')
if printf '%s' "$PRE" | grep -qi "^access-control-allow-origin: $BASE$"; then
  pass "ALLOWED_ORIGINS accepts $BASE"
else
  fail "ALLOWED_ORIGINS does NOT accept $BASE (preflight: $(printf '%s' "$PRE" | head -1))"
fi

# Regression guard: the allowlist must stay an allowlist.
REJ=$(curl -s -m 25 -o /dev/null -w '%{http_code}' -X OPTIONS   "https://iapbtqceoubkigcurkdk.supabase.co/functions/v1/demo-request"   -H "apikey: sb_publishable_DWKnQ7iFnLCN9oqFAXFL8w_A0LQGclC"   -H "Origin: https://not-allowed.example.com" -H "Access-Control-Request-Method: POST")
if [ "$REJ" = "403" ]; then
  pass "ALLOWED_ORIGINS still rejects an unknown origin (403)"
else
  fail "ALLOWED_ORIGINS accepted an unknown origin (got $REJ, want 403)"
fi

# The three that cannot be read from here.
echo "  MANUAL  Turnstile widget hostname allowlist must include: $HOST"
echo "          (Cloudflare -> Turnstile -> widget 0x4AAAAAAEIonHAQu0bjdBGa -> Hostname Management)"
echo "  MANUAL  TURNSTILE_ALLOWED_HOSTNAMES must include: $HOST"
echo "          (Supabase function secret -- NOT the same list as the widget's."
echo "           Gates the siteverify hostname; a miss returns 400 bot_verification_failed"
echo "           with no client-visible reason. This is what broke the preview form.)"
echo "  MANUAL  Supabase Auth redirect allow-list must include: $BASE/reset-password"
echo "  NOTE    Only a real browser submission proves all four together."

echo
echo "failures: $FAIL"
exit "$FAIL"

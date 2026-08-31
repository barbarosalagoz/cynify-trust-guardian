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
  / /ai-governance /quick-scan /mini-test /expert-report /egitim /uyum-programi
  /founder-diagnostic /workflow-sprint /ai-enablement /pricing /compliance /evidence
  /services/article50-quick-check /about /contact /blog /webinar
  /blog/eu-ai-act-turkish-companies /blog/kvkk-ai-every-prompt-data-processing
  /blog/gdpr-turkish-companies-eu /login /signup /terms /privacy /refunds
  /delivery-and-refund /distance-sales-agreement
  /tr/teslimat-ve-iade-kosullari /tr/mesafeli-satis-sozlesmesi
  /tr/cerez-politikasi /en/cookie-policy
  /tr/gizlilik-ve-kvkk-aydinlatma-metni /en/privacy-notice
  # client-side <Navigate> routes: the edge must still serve the SPA shell (200),
  # the redirect happens in the router.
  /compliance-programme /fiyatlandirma /demo /tr/demo /tr/ai-yonetisimi
  /tr/hakkimizda /tr/iletisim
  # SPA fallback proof: no file, no prerender, must still be 200 not 404.
  /app /change-password /organization-setup /onboarding
)

echo "== 1. Routes -> 200 (SPA fallback verified) =="
for r in "${ROUTES_200[@]}"; do
  code=$(curl -s -o /dev/null -m 25 -w '%{http_code}' "$BASE$r")
  [ "$code" = "200" ] && pass "$r -> $code" || fail "$r -> $code (want 200)"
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
EOF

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
echo "== 5. Bundle identity =="
curl -s -m 25 "$BASE/" | grep -oE '/assets/index-[A-Za-z0-9_-]+\.(js|css)' | sort -u | sed 's/^/  served: /'
ls dist/assets/ | grep -E '^index-.*\.(js|css)$' | sed 's|^|  local dist: /assets/|'

echo
echo "failures: $FAIL"
exit "$FAIL"

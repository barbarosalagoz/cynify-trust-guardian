/**
 * Loads a page in headless Chromium and reports Content-Security-Policy
 * violations the browser actually raised.
 *
 * Used by scripts/parity-check.sh section 6. A CSP is only meaningfully tested
 * by a browser: a header can contain every source you expect and still block
 * something, and a static string check cannot see a violation at all.
 *
 * Exits 0 when the only violations are on the accepted list, 1 otherwise.
 * Prints one line per violation either way.
 */
import { chromium } from "playwright";

const url = process.argv[2];
if (!url) {
  console.error("usage: node scripts/csp-browser-check.mjs <url>");
  process.exit(2);
}

/**
 * Violations we have decided not to fix in the CSP.
 *
 * cloudflareinsights: Cloudflare's RUM beacon, injected by the proxy at serve
 * time. Not in our HTML and not configured on the Pages project. Left blocked
 * on purpose -- allowlisting it would load analytics before consent, which is
 * the same objection this project raised to the previous host's injected
 * script. See docs/hosting-migration.md.
 */
const ACCEPTED = [/static\.cloudflareinsights\.com/];

const browser = await chromium.launch();
const page = await browser.newPage();
await page.addInitScript(() => {
  window.__cspViolations = [];
  document.addEventListener("securitypolicyviolation", (e) => {
    window.__cspViolations.push({
      directive: e.effectiveDirective,
      blocked: e.blockedURI,
      sample: e.sample || "",
    });
  });
});

let failed = 0;
try {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
  // Turnstile and any deferred script need time to run and trip a violation.
  await page.waitForTimeout(10000);
  const violations = await page.evaluate(() => window.__cspViolations);

  if (violations.length === 0) {
    console.log("  no CSP violations reported by the browser");
  }
  for (const v of violations) {
    const accepted = ACCEPTED.some((re) => re.test(v.blocked));
    const label = accepted ? "ACCEPTED" : "UNEXPECTED";
    if (!accepted) failed++;
    console.log(
      `  ${label} ${v.directive} blocked=${v.blocked}${v.sample ? ` sample=${v.sample}` : ""}`,
    );
  }
} finally {
  await browser.close();
}
process.exit(failed > 0 ? 1 : 0);

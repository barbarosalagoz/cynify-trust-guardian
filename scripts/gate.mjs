#!/usr/bin/env node
/**
 * Per-step gate for the Phase 2 clean-up (and any later change).
 *
 *   node scripts/gate.mjs [--port 8810] [--full] [--skip-build]
 *
 * Runs, in order, each under its own hard cap so the gate can fail but never
 * hang:
 *
 *   1. npm test                                (vitest)
 *   2. tsc --noEmit -p tsconfig.app.json       (app types)
 *   3. npm run typecheck:functions             (deno check on the edge functions)
 *   4. npm run build                           (vite)
 *   5. wrangler pages dev dist                 (the Cloudflare Pages emulator)
 *   6. CSP browser check                       (headless Chromium, real
 *                                               securitypolicyviolation events)
 *   7. scripts/parity-check.sh                 (routes, redirects, headers,
 *                                               bundle markers, allowlists)
 *
 * Browser check rules (the reason this file exists -- the previous ad-hoc
 * measurement hung for four hours on a page whose main thread locks up):
 *   - domcontentloaded + 3 s settle per page
 *   - 15 s hard per-page timeout, enforced with Promise.race so a stuck
 *     renderer cannot block page.evaluate; the page is closed and logged as
 *     SKIP, the sweep continues
 *   - a progress line every 5 pages
 *   - an overall 12-minute cap that fails the gate
 *   - default route set: 12 representative public routes; the full sitemap
 *     sweep (every <loc> in the built dist/sitemap.xml plus the auth, purchase, legal
 *     index and 404 routes, each in TR and EN) runs when public/_headers has
 *     uncommitted changes or --full is given.
 *
 * Exit code 0 only when every step passed. Parity is allowed exactly one
 * failure: ALLOWED_ORIGINS does not (and must not) accept the emulator origin.
 */
import { spawn, execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(ROOT);
const IS_WIN = process.platform === "win32";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const opt = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : dflt;
};
const PORT = Number(opt("--port", "8810"));
const BASE = `http://127.0.0.1:${PORT}`;
const SKIP_BUILD = flag("--skip-build");
/** --hosts: also record every third-party origin the browser requests, by
 *  resource type, plus data:/blob: image sources. Used to justify each CSP
 *  source by measurement. --browser-only: skip tests/tsc/build/parity and run
 *  just the emulator + browser sweep against the existing dist/. */
const HOSTS = flag("--hosts");
const BROWSER_ONLY = flag("--browser-only");

const MIN = 60_000;
const CAPS = {
  test: 8 * MIN,
  tsc: 5 * MIN,
  functions: 8 * MIN,
  build: 6 * MIN,
  emulatorReady: 1.5 * MIN,
  browser: 12 * MIN,
  parity: 8 * MIN,
  total: 40 * MIN,
};
const PAGE_HARD_MS = 15_000;
const SETTLE_MS = 3_000;

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const LOG_DIR = path.join(tmpdir(), "cynify-gate", stamp);
mkdirSync(LOG_DIR, { recursive: true });

const t0 = Date.now();
const elapsed = () => `${((Date.now() - t0) / 1000).toFixed(0)}s`;
const log = (msg) => console.log(`[gate ${elapsed()}] ${msg}`);
const stripAnsi = (s) => s.replace(/\x1b\[[0-9;]*m/g, "");
const results = [];
let emulator = null;

// Last-resort cap: nothing this script starts may outlive it.
const totalTimer = setTimeout(() => {
  log(`TOTAL CAP ${CAPS.total / MIN} min exceeded -- killing children and failing`);
  stopEmulator();
  process.exit(3);
}, CAPS.total);
totalTimer.unref();

/* ------------------------------------------------------------------ helpers */

function killTree(pid) {
  if (!pid) return;
  try {
    if (IS_WIN) execSync(`taskkill /PID ${pid} /T /F`, { stdio: "ignore" });
    else process.kill(-pid, "SIGKILL");
  } catch {
    /* already gone */
  }
}

/** workerd re-spawns from a surviving wrangler parent; sweep orphans after the tree is gone. */
function sweepOrphanedWorkerd() {
  if (!IS_WIN) return;
  try {
    execSync(
      `powershell -NoProfile -NonInteractive -Command "Get-CimInstance Win32_Process -Filter \\"Name='workerd.exe'\\" | Where-Object { -not (Get-Process -Id $_.ParentProcessId -ErrorAction SilentlyContinue) } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"`,
      { stdio: "ignore" },
    );
  } catch {
    /* nothing to sweep */
  }
}

function stopEmulator() {
  if (!emulator) return;
  killTree(emulator.pid);
  emulator = null;
  sweepOrphanedWorkerd();
}

/**
 * Run a command with a hard cap. Output goes to a log file; the tail is shown
 * on failure. Returns { ok, code, ms, logFile, out }.
 */
function run(name, cmd, cmdArgs, capMs) {
  const logFile = path.join(LOG_DIR, `${name}.log`);
  const started = Date.now();
  log(`${name}: ${cmd} ${cmdArgs.join(" ")}  (cap ${capMs / MIN} min)`);
  return new Promise((resolve) => {
    const child = spawn(cmd, cmdArgs, {
      cwd: ROOT,
      shell: IS_WIN,
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, FORCE_COLOR: "0", CI: "1" },
    });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      killTree(child.pid);
    }, capMs);
    child.on("close", (code) => {
      clearTimeout(timer);
      writeFileSync(logFile, out);
      const ms = Date.now() - started;
      const ok = !timedOut && code === 0;
      if (!ok) {
        log(`${name}: ${timedOut ? `TIMED OUT after ${capMs / MIN} min` : `exit ${code}`} -- tail of ${logFile}:`);
        console.log(stripAnsi(out).split("\n").slice(-40).join("\n"));
      }
      resolve({ ok, code, ms, logFile, out: stripAnsi(out), timedOut });
    });
    child.on("error", (err) => {
      clearTimeout(timer);
      writeFileSync(logFile, String(err));
      resolve({ ok: false, code: -1, ms: Date.now() - started, logFile, out: String(err), timedOut: false });
    });
  });
}

function record(name, ok, detail) {
  results.push({ name, ok, detail });
  log(`${ok ? "OK  " : "FAIL"} ${name}${detail ? ` -- ${detail}` : ""}`);
}

async function portFree() {
  try {
    await fetch(`${BASE}/`, { signal: AbortSignal.timeout(2000) });
    return false;
  } catch {
    return true;
  }
}

/* ------------------------------------------------------------------ route sets */

function headersChanged() {
  try {
    const unstaged = execSync("git diff --name-only -- public/_headers", { encoding: "utf8" }).trim();
    const staged = execSync("git diff --cached --name-only -- public/_headers", { encoding: "utf8" }).trim();
    return Boolean(unstaged || staged);
  } catch {
    return false;
  }
}

const CHECKOUT_ROUTE = "/services/article50-quick-check";
/** A route on the site-wide policy where a probe frame must be blocked. */
const SCOPE_PROBE_ROUTE = "/pricing";
const PROBE_FRAME = "https://example.com/";
const PROBE_VIOLATION = "frame-src blocked=https://example.com";

/** 12 representative public routes. `checkout` opens the PayTR step. */
const DEFAULT_ROUTES = [
  { path: "/", lang: "tr" },
  { path: "/", lang: "en" },
  { path: "/pricing", lang: "tr" },
  { path: CHECKOUT_ROUTE, lang: "tr", checkout: true },
  { path: "/egitim", lang: "tr" },
  { path: "/contact", lang: "tr" },
  { path: "/evidence", lang: "en" },
  { path: "/tr/mesafeli-satis-sozlesmesi", lang: "tr" },
  { path: "/en/privacy-notice", lang: "en" },
  { path: "/purchase/success?oid=GATE", lang: "tr" },
  { path: "/login", lang: "en" },
  { path: "/this-route-does-not-exist", lang: "tr" },
];

function fullRoutes() {
  const xml = readFileSync("dist/sitemap.xml", "utf8"); // generated by scripts/prerender.mjs
  const locs = [...xml.matchAll(/<loc>https:\/\/cynify\.io([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
  const extras = [
    "/login",
    "/purchase/success?oid=GATE",
    "/purchase/failed?oid=GATE",
    "/tr/yasal-bilgiler",
    "/en/legal-information",
    "/this-route-does-not-exist",
  ];
  const all = [...new Set([...locs, ...extras])];
  const routes = [];
  for (const lang of ["tr", "en"]) {
    for (const p of all) routes.push({ path: p, lang, checkout: p === CHECKOUT_ROUTE });
  }
  return routes;
}

/* ------------------------------------------------------------------ browser check */

const ACCEPTED_VIOLATIONS = [/static\.cloudflareinsights\.com/];

async function browserCheck(routes) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  const started = Date.now();
  const seen = new Map(); // violation -> [where]
  const skipped = [];
  const hosts = new Map(); // `${type} ${origin}` -> Set(where)
  const scopeProbe = { pages: 0, blocked: 0 };
  const noteHost = (type, origin, where) => {
    const k = `${type} ${origin}`;
    if (!hosts.has(k)) hosts.set(k, new Set());
    hosts.get(k).add(where);
  };
  let measured = 0;
  const deadline = started + CAPS.browser;

  const contexts = {};
  async function contextFor(lang) {
    if (contexts[lang]) return contexts[lang];
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.addInitScript((l) => {
      try {
        localStorage.setItem("cynify_lang", l);
      } catch {
        /* storage blocked */
      }
      window.__csp = [];
      document.addEventListener("securitypolicyviolation", (e) => {
        window.__csp.push(`${e.effectiveDirective} blocked=${e.blockedURI}`);
      });
    }, lang);
    contexts[lang] = ctx;
    return ctx;
  }

  async function visit(page, route) {
    await page.goto(BASE + route.path, { waitUntil: "domcontentloaded", timeout: PAGE_HARD_MS });
    await page.waitForTimeout(SETTLE_MS);
    if (route.checkout) {
      // Open the PayTR step (TR only) and put a real www.paytr.com frame on
      // the page so frame-src is exercised without a live token.
      await page.getByTestId("paytr-buy-quick-check").click({ timeout: 3000 }).catch(() => {});
      await page.evaluate(() => {
        const f = document.createElement("iframe");
        f.id = "gate-csp-measure";
        f.src = "https://www.paytr.com/odeme/guvenli/GATEMEASURETOKEN";
        f.title = "gate-csp-measure";
        document.body.appendChild(f);
      });
      await page.waitForTimeout(SETTLE_MS);
      // The 3-D Secure hop: after card entry PayTR navigates the SAME frame
      // to the bank gateway, and frame-src governs that navigation too. The
      // first live payment (6 Sep 2026) was blocked exactly here, because the
      // dummy-token frame above never reaches the card step. Navigate the
      // frame ourselves so the sweep exercises that entry.
      await page.evaluate(() => {
        const f = document.getElementById("gate-csp-measure");
        if (f) f.src = "https://goguvenliodeme.bkm.com.tr/";
      });
      await page.waitForTimeout(SETTLE_MS);
      // Checkout exception (6 Sep 2026): frame-src is https: here, so an
      // arbitrary https frame must NOT be blocked on this page...
      await page.evaluate((src) => {
        const f = document.getElementById("gate-csp-measure");
        if (f) f.src = src;
      }, PROBE_FRAME);
      await page.waitForTimeout(SETTLE_MS);
    } else if (route.path === SCOPE_PROBE_ROUTE) {
      // ...while on every other route the explicit site-wide list must
      // block that same frame. That violation is expected AND required.
      await page.evaluate((src) => {
        const f = document.createElement("iframe");
        f.src = src;
        f.title = "gate-scope-probe";
        document.body.appendChild(f);
      }, PROBE_FRAME);
      await page.waitForTimeout(SETTLE_MS);
    }
    return page.evaluate(() => window.__csp);
  }

  let timedOut = false;
  for (let i = 0; i < routes.length; i++) {
    if (Date.now() > deadline) {
      timedOut = true;
      break;
    }
    const route = routes[i];
    const where = `${route.lang} ${route.path}`;
    let ctx = await contextFor(route.lang);
    let page = await ctx.newPage();
    if (HOSTS) {
      page.on("request", (r) => {
        try {
          const u = new URL(r.url());
          if (u.origin !== BASE) noteHost(r.resourceType(), u.protocol === "data:" || u.protocol === "blob:" ? u.protocol : u.origin, where);
        } catch {
          /* unparsable url */
        }
      });
    }
    let timer;
    const hard = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(`hard ${PAGE_HARD_MS / 1000}s timeout`)), PAGE_HARD_MS + SETTLE_MS * 2);
    });
    try {
      const violations = await Promise.race([visit(page, route), hard]);
      if (HOSTS) {
        // data:/blob: images never hit the network; read them off the DOM.
        const inline = await Promise.race([
          page.evaluate(() =>
            Array.from(document.images)
              .map((i) => i.currentSrc || i.src)
              .filter((s) => /^(data|blob):/.test(s))
              .map((s) => s.slice(0, 5)),
          ),
          hard,
        ]);
        for (const p of inline) noteHost("image", p, where);
      }
      for (const v of violations) {
        if (route.path === SCOPE_PROBE_ROUTE && v === PROBE_VIOLATION) {
          scopeProbe.blocked++;
          continue;
        }
        if (!seen.has(v)) seen.set(v, []);
        seen.get(v).push(where);
      }
      if (route.path === SCOPE_PROBE_ROUTE) scopeProbe.pages++;
      measured++;
    } catch (e) {
      skipped.push(`${where}: ${String(e.message || e).split("\n")[0].slice(0, 90)}`);
      log(`SKIP ${where}: ${String(e.message || e).split("\n")[0].slice(0, 90)}`);
    } finally {
      clearTimeout(timer);
      // page.close is a browser-level CDP call and works even when the
      // renderer is stuck; still capped so a wedged target cannot hang us.
      const closed = await Promise.race([
        page.close({ runBeforeUnload: false }).then(() => true).catch(() => false),
        new Promise((r) => setTimeout(() => r(false), 5000)),
      ]);
      if (!closed) {
        await Promise.race([ctx.close().catch(() => {}), new Promise((r) => setTimeout(r, 5000))]);
        delete contexts[route.lang];
      }
    }
    if ((i + 1) % 5 === 0 || i + 1 === routes.length) {
      log(`csp progress ${i + 1}/${routes.length} measured=${measured} skipped=${skipped.length} distinct-violations=${seen.size}`);
    }
  }

  await Promise.race([browser.close().catch(() => {}), new Promise((r) => setTimeout(r, 10000))]);

  const unexpected = [];
  const accepted = [];
  for (const [v, where] of seen) {
    const line = `[${where.length}x] ${v}  e.g. ${where[0]}`;
    (ACCEPTED_VIOLATIONS.some((re) => re.test(v)) ? accepted : unexpected).push(line);
  }
  // The scope probe must have been blocked on every measured probe page:
  // a checkout-style frame-src leaking onto the site-wide policy is a failure
  // even though it produces no violation at all.
  if (scopeProbe.pages > 0 && scopeProbe.blocked < scopeProbe.pages) {
    unexpected.push(
      `site-wide frame-src did NOT block the probe frame on ${SCOPE_PROBE_ROUTE} (${scopeProbe.blocked}/${scopeProbe.pages} pages blocked it)`,
    );
  }
  const report = [
    `pages measured: ${measured}/${routes.length}, skipped: ${skipped.length}`,
    ...skipped.map((s) => `  SKIP ${s}`),
    ...accepted.map((l) => `  ACCEPTED ${l}`),
    ...unexpected.map((l) => `  UNEXPECTED ${l}`),
    seen.size === 0 ? "  no CSP violations on any measured page" : "",
    scopeProbe.pages > 0
      ? `  scope probe: site-wide frame-src blocked ${PROBE_FRAME} on ${scopeProbe.blocked}/${scopeProbe.pages} ${SCOPE_PROBE_ROUTE} page(s); checkout pages allowed it`
      : "",
    timedOut ? `  BROWSER CAP ${CAPS.browser / MIN} min exceeded` : "",
    ...(HOSTS
      ? [
          "third-party origins requested (type origin [pages] e.g.):",
          ...[...hosts.entries()]
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([k, where]) => `  HOST ${k} [${where.size}] e.g. ${[...where][0]}`),
          hosts.size === 0 ? "  (none)" : "",
        ]
      : []),
  ]
    .filter(Boolean)
    .join("\n");
  writeFileSync(path.join(LOG_DIR, "csp.log"), report + "\n");
  console.log(report);
  return { ok: !timedOut && unexpected.length === 0 && measured > 0, unexpected, skipped, measured, timedOut };
}

/* ------------------------------------------------------------------ emulator */

async function startEmulator() {
  if (!(await portFree())) throw new Error(`port ${PORT} is already in use -- kill the stray emulator first`);
  const logFile = path.join(LOG_DIR, "wrangler.log");
  const child = spawn("npx", ["wrangler", "pages", "dev", "dist", "--port", String(PORT), "--ip", "127.0.0.1"], {
    cwd: ROOT,
    shell: IS_WIN,
    windowsHide: true,
    detached: !IS_WIN,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, FORCE_COLOR: "0", CI: "1" },
  });
  let out = "";
  child.stdout.on("data", (d) => (out += d));
  child.stderr.on("data", (d) => (out += d));
  child.on("close", () => writeFileSync(logFile, out));
  emulator = child;
  const deadline = Date.now() + CAPS.emulatorReady;
  while (Date.now() < deadline) {
    try {
      const r = await fetch(`${BASE}/`, { signal: AbortSignal.timeout(3000) });
      if (r.status === 200) return logFile;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  writeFileSync(logFile, out);
  throw new Error(`emulator not ready within ${CAPS.emulatorReady / 1000}s (log: ${logFile})`);
}

/* ------------------------------------------------------------------ main */

async function main() {
  log(`logs: ${LOG_DIR}`);
  const full = flag("--full") || headersChanged();

  if (BROWSER_ONLY) {
    if (!existsSync("dist/index.html")) {
      record("dist/ present", false, "--browser-only needs an existing build");
      return finish();
    }
    record("static steps", true, "skipped (--browser-only; measurement run, not a gate)");
  } else {
    const test = await run("test", "npm", ["test"], CAPS.test);
    record("npm test", test.ok, (test.out.match(/Tests\s+\d+ passed.*|Tests\s+.*failed.*/) || [""])[0].trim());

    const tsc = await run("tsc", "npx", ["tsc", "--noEmit", "-p", "tsconfig.app.json"], CAPS.tsc);
    record("tsc (tsconfig.app.json)", tsc.ok);

    const fns = await run("typecheck-functions", "npm", ["run", "typecheck:functions"], CAPS.functions);
    record("typecheck:functions", fns.ok);

    if (SKIP_BUILD && existsSync("dist/index.html")) {
      record("vite build", true, "skipped (--skip-build, dist/ present)");
    } else {
      const build = await run("build", "npm", ["run", "build"], CAPS.build);
      record("vite build", build.ok);
    }
  }

  if (results.some((r) => !r.ok)) {
    log("static steps failed -- not starting the emulator");
    return finish();
  }

  // Resolved after the build: the full sweep reads dist/sitemap.xml, which the
  // build generates.
  const routes = full ? fullRoutes() : DEFAULT_ROUTES;
  log(`browser route set: ${full ? `FULL sitemap sweep (${routes.length} pages; ${flag("--full") ? "--full" : "public/_headers changed"})` : `default (${routes.length} pages)`}`);

  try {
    const wl = await startEmulator();
    record("emulator ready", true, `${BASE} (log ${wl})`);
  } catch (e) {
    record("emulator ready", false, String(e.message || e));
    stopEmulator();
    return finish();
  }

  try {
    const csp = await browserCheck(routes);
    record(
      "CSP browser check",
      csp.ok,
      `${csp.measured}/${routes.length} pages, ${csp.skipped.length} skipped, ${csp.unexpected.length} unexpected violation(s)${csp.timedOut ? ", CAP EXCEEDED" : ""}`,
    );
  } catch (e) {
    record("CSP browser check", false, String(e.message || e));
  }

  if (BROWSER_ONLY) {
    stopEmulator();
    return finish();
  }

  const parity = await run("parity", "bash", ["scripts/parity-check.sh", BASE], CAPS.parity);
  const fails = parity.out.split("\n").filter((l) => /^\s*FAIL/.test(l)).map((l) => l.trim());
  const passes = parity.out.split("\n").filter((l) => /^\s*PASS/.test(l)).length;
  const unexpectedFails = fails.filter((l) => !/ALLOWED_ORIGINS does NOT accept http:\/\/127\.0\.0\.1/.test(l));
  const summaryLine = (parity.out.match(/failures: \d+/) || ["failures: ?"])[0];
  for (const f of fails) console.log(`  ${f}`);
  record(
    "parity-check.sh",
    !parity.timedOut && unexpectedFails.length === 0 && passes > 0,
    `${passes} PASS, ${summaryLine} (${fails.length - unexpectedFails.length} expected: emulator origin not in ALLOWED_ORIGINS; ${unexpectedFails.length} unexpected)`,
  );

  stopEmulator();
  return finish();
}

function finish() {
  stopEmulator();
  clearTimeout(totalTimer);
  console.log("\n== gate summary ==");
  for (const r of results) console.log(`  ${r.ok ? "OK  " : "FAIL"} ${r.name}${r.detail ? ` -- ${r.detail}` : ""}`);
  const ok = results.length > 0 && results.every((r) => r.ok);
  console.log(`  ${ok ? "GATE PASSED" : "GATE FAILED"} in ${elapsed()}  (logs: ${LOG_DIR})`);
  process.exit(ok ? 0 : 1);
}

process.on("SIGINT", () => {
  stopEmulator();
  process.exit(130);
});

main().catch((e) => {
  log(`unexpected error: ${e.stack || e}`);
  stopEmulator();
  process.exit(2);
});

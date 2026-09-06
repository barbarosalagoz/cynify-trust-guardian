import { defineConfig, devices } from "@playwright/test";

/**
 * Browser smoke tests against the production build.
 *
 *   npm run test:e2e
 *
 * The web server builds the site and serves `dist/` with `vite preview`, so
 * what runs is the same bundle Cloudflare Pages deploys (minus `_headers` and
 * `_redirects`, which only the Pages emulator applies -- those are covered by
 * `npm run gate`). Specs live in `e2e/*.e2e.ts`; vitest only collects
 * `src/**`, so the two runners never pick up each other's files.
 */
const PORT = 4173;

export default defineConfig({
  testDir: "./e2e",
  testMatch: /.*\.e2e\.ts$/,
  timeout: 30_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run build && npx vite preview --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: true,
    timeout: 180_000,
  },
});

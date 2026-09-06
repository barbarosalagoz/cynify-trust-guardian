import { test, expect } from "@playwright/test";

// Smoke: the built bundle boots and the routes a visitor or a PayTR reviewer
// lands on render their key element. The default language is Turkish.

test("home renders the hero and a navigation", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Cynify/);
  await expect(page.locator("h1").first()).toBeVisible();
  await expect(page.getByRole("navigation").first()).toBeVisible();
});

test("contact page shows the lead form", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.locator('form input[type="email"]').first()).toBeVisible();
});

test("quick-check page offers the PayTR checkout (TR)", async ({ page }) => {
  await page.goto("/services/article50-quick-check");
  await expect(page.getByTestId("paytr-buy-quick-check")).toBeVisible();
});

test("unknown routes render the 404 page", async ({ page }) => {
  await page.goto("/this-route-does-not-exist");
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
});

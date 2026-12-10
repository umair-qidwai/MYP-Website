import { expect, test } from "@playwright/test";

test("Shop & Rentals is in the desktop menu and its pages have working images", async ({ page }) => {
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "Main", exact: true });
  await navigation.getByRole("button", { name: "Shop & Rentals", exact: true }).click();
  await navigation.getByRole("link", { name: "Community Store", exact: true }).click();
  await expect(page).toHaveURL(/\/store$/);
  await expect(page.getByRole("heading", { level: 1, name: "Pre-loved goods, community impact" })).toBeVisible();
  const image = page.getByRole("img", { name: /^Photo needed: Inside the Community Store/ }).first();
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
  const listings = page.locator("#section-listings");
  await listings.getByRole("button", { name: "Furniture", exact: true }).click();
  await expect(listings.getByRole("button", { name: "Furniture", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(listings.getByRole("heading", { name: "Three-seat sofa" })).toBeVisible();
  await expect(listings.getByRole("heading", { name: "Winter coats" })).toBeHidden();
  for (const path of ["/shop", "/store", "/event-rentals", "/programs"]) {
    for (const width of [375, 768, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${path} at ${width}px`).toBeLessThanOrEqual(0);
    }
  }
});

test("mobile Shop & Rentals menu reaches the rental inquiry", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("dialog", { name: "Site menu" });
  await menu.getByRole("button", { name: "Shop & Rentals", exact: true }).click();
  await menu.getByRole("link", { name: "Event Rentals", exact: true }).click();
  await expect(page).toHaveURL(/\/event-rentals$/);
  await expect(menu).toBeHidden();
  await page.getByRole("link", { name: "Request availability", exact: true }).click();
  await expect(page).toHaveURL(/#section-rental-inquiry$/);
  await expect(page.getByRole("button", { name: "Request availability" })).toBeVisible();
});

test("rental inquiry confirms receipt only after it is saved", async ({ page }) => {
  await page.goto("/event-rentals");
  await page.getByLabel("Full name").fill("Fixture Event Organizer");
  await page.getByLabel("Email").fill("fixture.organizer@example.org");
  await page.getByLabel("Event date").fill("Saturday, March 14");
  await page.getByLabel("Items and quantities").fill("4 round tables and 20 chairs. This is an isolated test inquiry.");
  await page.waitForTimeout(2500);
  await page.getByRole("button", { name: "Request availability" }).click();
  await expect(page.getByRole("status")).toContainText("Your event is not booked until the team confirms");
});

test("unavailable images show a visible placeholder", async ({ page }) => {
  await page.route("**/static/photos/volunteers.webp", (route) => route.fulfill({ status: 404, body: "Not found" }));
  await page.goto("/get-involved");
  const hero = page.locator("#section-involved-hero img");
  await expect(hero).toHaveAttribute("src", "/static/placeholders/photo.svg");
  await expect.poll(() => hero.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
});

import { expect, test } from "@playwright/test";

test("visitors can find pantry access instructions and request clinic care", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Programs that meet families where they are" })).toBeVisible();
  await page.getByRole("link", { name: "Get Help", exact: true }).first().click();
  await expect(page).toHaveURL(/\/services$/);
  await page.getByRole("link", { name: "Food: See details" }).click();
  await expect(page).toHaveURL(/\/services#section-food$/);
  await expect(page.locator("#section-food").getByText(/Bring your ID on your first visit to register/)).toBeVisible();
  await page.getByRole("link", { name: "Request an appointment", exact: true }).click();
  await expect(page).toHaveURL(/\/services#section-clinic-request$/);
  await expect(page.getByLabel("Full name")).toBeVisible();
  await expect(page.getByLabel("Phone number")).toBeVisible();
  await expect(page.getByLabel("Preferred language")).toBeVisible();
  await expect(page.getByRole("button", { name: "Send Appointment Request" })).toBeVisible();
});

test("the home page search finds anything on the site and opens the best match", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("combobox", { name: "Find what you need" });
  await search.fill("clinic");
  const results = page.getByRole("listbox", { name: "Search results" });
  await expect(results.getByRole("option").first()).toContainText("Clinic");
  await search.fill("no-such-thing-anywhere");
  await expect(page.getByText("No results for “no-such-thing-anywhere”")).toBeVisible();
  await search.press("Escape");
  await expect(results).toBeHidden();
  await page.getByRole("button", { name: "volunteer", exact: true }).click();
  await expect(search).toHaveValue("volunteer");
  await expect(search).toHaveAttribute("aria-activedescendant", /opt-0$/);
  await search.press("ArrowDown");
  await expect(search).toHaveAttribute("aria-activedescendant", /opt-1$/);
  await search.press("ArrowUp");
  const best = await results.getByRole("option").first().getAttribute("href");
  await search.press("Enter");
  await expect(page).toHaveURL((url) => url.pathname + url.hash === best);
});

test("program directory searches, filters and offers a useful empty result", async ({ page }) => {
  await page.goto("/services#section-program-directory");
  const directory = page.locator("#section-program-directory");
  const search = page.getByRole("searchbox", { name: "Search by program or need" });
  await search.fill("clinic");
  await expect(page.getByRole("status")).toHaveText("1 program found");
  await expect(directory.getByRole("heading", { name: "Hilltop Free Clinic", exact: true })).toBeVisible();
  await search.fill("");
  await page.getByRole("button", { name: "Jobs & education", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("1 program found");
  await expect(directory.getByRole("heading", { name: "MY Pathways", exact: true })).toBeVisible();
  await search.fill("no-such-program");
  await expect(page.getByRole("status")).toHaveText("0 programs found");
  await expect(directory.getByRole("link", { name: "contact our team", exact: true })).toBeVisible();
  await search.fill("");
  await page.getByRole("button", { name: "All departments", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("15 programs found");
});

test("visitor pages fit mobile, tablet and desktop and mobile actions stay accessible", async ({ page }) => {
  for (const width of [375, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/services", "/get-involved", "/about", "/impact", "/news"]) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${path} at ${width}px`).toBeLessThanOrEqual(0);
    }
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.locator("header").getByRole("link", { name: "Donate", exact: true }).first()).toBeVisible();
  await expect(page.locator("header").getByRole("link", { name: "Get Help", exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("dialog", { name: "Site menu" });
  await expect(menu.getByRole("link", { name: "Get Help", exact: true })).toBeVisible();
  await expect(menu.getByRole("link", { name: "Volunteer", exact: true })).toBeVisible();
  await menu.getByRole("link", { name: "Get Help", exact: true }).click();
  await expect(page).toHaveURL(/\/services$/);
  await expect(menu).toBeHidden();
});

test("header menu links to a section land on that section, from another page or the same one", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });
  const directory = page.locator("#section-program-directory");
  const openDirectoryLink = async () => {
    await nav.getByRole("button", { name: /our programs/i }).hover();
    await nav.getByRole("link", { name: "Program Directory", exact: true }).click();
  };
  await openDirectoryLink();
  await expect(page).toHaveURL(/\/services#section-program-directory$/);
  await expect(directory).toBeInViewport();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(directory).not.toBeInViewport();
  await openDirectoryLink();
  await expect(directory).toBeInViewport();
});

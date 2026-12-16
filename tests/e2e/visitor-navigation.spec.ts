import { expect, test } from "@playwright/test";

test("visitors can find pantry access instructions and request clinic care", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Programs that meet families where they are" })).toBeVisible();
  await expect(page.getByRole("link", { name: /MY Family Pantry/ }).first()).toBeVisible();
  await page.getByRole("link", { name: "Get Help", exact: true }).first().click();
  await expect(page).toHaveURL(/\/get-help$/);
  const food = page.locator("#need-food");
  await expect(food.getByRole("heading", { name: "MY Family Pantry & Mid-Ohio Market" })).toBeVisible();
  await expect(food.getByText(/Bring your ID on your first visit to register/)).toBeVisible();
  await page.goto("/programs");
  await page.getByRole("searchbox", { name: "Search programs" }).fill("groceries");
  await page.getByRole("link", { name: /MY Family Pantry/ }).click();
  await expect(page).toHaveURL(/\/programs\/my-family-pantry$/);
  await expect(page.getByRole("heading", { level: 1, name: "MY Family Pantry & Mid-Ohio Market" })).toBeVisible();
  await expect(page.getByText(/Bring your ID on your first visit to register/).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Volunteer sign-up" })).toHaveAttribute("href", /volunteerhub/);
  await page.goto("/programs/hilltop-free-clinic");
  await page.getByRole("link", { name: "Request an appointment", exact: true }).first().click();
  await expect(page).toHaveURL(/\/programs\/hilltop-free-clinic\/request$/);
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
  await page.goto("/programs");
  const directory = page.locator("#section-program-directory");
  const status = directory.getByRole("status");
  const search = page.getByRole("searchbox", { name: "Search programs" });
  await expect(status).toHaveText("10 programs");
  await search.fill("doctor");
  await expect(status).toHaveText("1 program");
  await expect(directory.getByRole("heading", { name: "Hilltop Free Clinic", exact: true })).toBeVisible();
  await search.fill("");
  await page.getByRole("button", { name: "Jobs & English", exact: true }).click();
  await expect(page).toHaveURL(/\/programs\?category=jobs-english$/);
  await expect(status).toHaveText("1 program in Jobs & English");
  await expect(directory.getByRole("heading", { name: "MY Pathways", exact: true })).toBeVisible();
  await search.fill("no-such-program");
  await expect(status).toHaveText("0 programs in Jobs & English");
  await expect(directory.getByRole("link", { name: "contact our team", exact: true })).toBeVisible();
  await directory.getByRole("button", { name: "show all programs" }).click();
  await expect(status).toHaveText("10 programs");
  await expect(search).toHaveValue("");
});

test("visitor pages fit mobile, tablet and desktop and mobile actions stay accessible", async ({ page }) => {
  for (const width of [375, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/programs", "/get-help", "/volunteer", "/programs/hilltop-free-clinic", "/get-involved", "/about", "/impact", "/news"]) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${path} at ${width}px`).toBeLessThanOrEqual(0);
    }
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const hero = page.getByRole("region", { name: /Protect\. Educate\. Empower Our Youth\./ });
  await expect(hero.getByRole("link")).toHaveText(["Get Help", "Volunteer", "Donate"]);
  const volunteer = hero.getByRole("link", { name: "Volunteer", exact: true });
  await expect(volunteer).toBeVisible();
  await volunteer.click();
  await expect(page).toHaveURL(/\/volunteer$/);
  await page.goto("/");
  await expect(page.locator("header").getByRole("link", { name: "Donate", exact: true }).first()).toBeVisible();
  await expect(page.locator("header").getByRole("link", { name: "Get Help", exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("dialog", { name: "Site menu" });
  await expect(menu.getByRole("link", { name: "Get Help", exact: true })).toBeVisible();
  await expect(menu.getByRole("link", { name: "Volunteer", exact: true })).toBeVisible();
  await menu.getByRole("link", { name: "Get Help", exact: true }).click();
  await expect(page).toHaveURL(/\/get-help$/);
  await expect(menu).toBeHidden();
});

test("the Our Programs menu lists each program and opens its page", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });
  const openProgram = async (name: string) => {
    await page.mouse.move(0, 600); // away from the menu, and let it finish closing, so hovering opens it afresh
    await expect(nav.getByRole("link", { name: "MY Pathways", exact: true })).toHaveCount(0);
    await nav.getByRole("button", { name: /our programs/i }).hover();
    await nav.getByRole("link", { name, exact: true }).click();
  };
  await openProgram("Hilltop Free Clinic");
  await expect(page).toHaveURL(/\/programs\/hilltop-free-clinic$/);
  await expect(page.getByRole("heading", { level: 1, name: "Hilltop Free Clinic" })).toBeVisible();
  await openProgram("MY Pathways");
  await expect(page).toHaveURL(/\/programs\/my-pathways$/);
});

test("old program addresses lead to the new pages", async ({ page }) => {
  for (const [from, to] of [
    ["/services", /\/get-help$/],
    ["/get-help", /\/get-help$/],
    ["/youth", /\/programs\?category=youth$/],
    ["/free-clinic", /\/programs\/hilltop-free-clinic$/],
    ["/wellnesswarriors", /\/programs\/my-wellness-warriors$/],
  ] as const) {
    await page.goto(from);
    await expect(page, from).toHaveURL(to);
  }
  // An old address reached inside the site (client-side navigation, as a link in content would do)
  await page.goto("/programs/my-leaders-lab");
  await expect(page.getByRole("heading", { level: 1, name: "MY Leaders Lab" })).toBeVisible();
  await page.evaluate(() => {
    history.pushState(null, "", "/climatejustice");
    dispatchEvent(new PopStateEvent("popstate"));
  });
  await expect(page).toHaveURL(/\/programs\/climate-justice-lab$/);
  await expect(page.getByRole("heading", { level: 1, name: "Climate Justice Lab" })).toBeVisible();
});

test("Get Help groups the services by need and leaves out the programs people join", async ({ page }) => {
  await page.goto("/get-help");
  const jump = page.getByRole("navigation", { name: "Jump to a need" });
  for (const need of ["Food", "Healthcare", "Jobs & English", "Household goods", "Family support"]) await expect(jump.getByText(need, { exact: true })).toBeVisible();
  await jump.getByRole("link", { name: /Healthcare/ }).click();
  await expect(page).toHaveURL(/#need-healthcare$/);
  const health = page.locator("#need-healthcare");
  await health.getByRole("link", { name: "Request an appointment", exact: true }).click();
  await expect(page).toHaveURL(/\/programs\/hilltop-free-clinic\/request$/);
  await page.goto("/get-help");
  await expect(page.getByRole("heading", { name: "The Community Table & MY Soup Kitchen" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "MY Leaders Lab" })).toHaveCount(0);
});

test("Volunteer lists every program with a volunteer sign-up", async ({ page }) => {
  await page.goto("/volunteer");
  const programs = page.locator("#section-volunteer-programs");
  await expect(programs.getByRole("link", { name: "Volunteer sign-up" })).toHaveCount(10);
  for (const name of ["The Community Table & MY Soup Kitchen", "Wellness Parents", "Hilltop Free Clinic"])
    await expect(programs.getByRole("heading", { name, exact: true })).toBeVisible();
  await programs.getByRole("link", { name: "Wellness Parents", exact: true }).click();
  await expect(page).toHaveURL(/\/programs\/wellness-parents$/);
});

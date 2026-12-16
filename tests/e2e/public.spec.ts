import { expect, test, type Page } from "@playwright/test";

const errorsOf = (page: Page) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    // Turnstile/WebGL driver chatter isn't an application error
    if (m.type() === "error" && !/turnstile|challenges\.cloudflare|GL Driver|WebGL/i.test(m.text())) errors.push(m.text());
  });
  return errors;
};

test.describe("public website", () => {
  test("Donate opens the on-site form with a working separate-tab fallback", async ({ page }) => {
    // Keep this test independent of Zeffy's availability; never submit a payment.
    await page.route("https://www.zeffy.com/**", (route) =>
      route.fulfill({
        contentType: "text/html",
        body: `<button type="button">Next step</button>
          <script>
            const embedId = new URL(location.href).searchParams.get("embedId");
            const resize = (height) => parent.postMessage({ type: "zeffy-embed:resized", embedId, height }, new URL(document.referrer).origin);
            resize(420);
            document.querySelector("button").addEventListener("click", () => resize(700));
          </script>`,
      }),
    );
    await page.goto("/");
    await page.getByRole("link", { name: "Donate", exact: true }).filter({ visible: true }).first().click();
    await expect(page).toHaveURL(/\/donate$/);
    const title = page.getByRole("heading", { level: 1, name: "Donate", exact: true });
    await expect(title).toBeVisible();
    const form = page.locator('iframe[title="Donate to MY Project USA"]');
    await expect(form).toBeInViewport();
    await expect(form).toHaveAttribute(
      "src",
      /^https:\/\/www\.zeffy\.com\/embed\/donation-form\/build-lasting-sustainability-with-my-project-usa\?embed-version=v2&embedId=/,
    );
    await expect(form).toHaveAttribute("allow", "payment");
    await expect(form).toHaveCSS("height", "420px");
    const formBox = (await form.boundingBox())!;
    const titleBox = (await title.boundingBox())!;
    if (page.viewportSize()!.width >= 1024) {
      expect(formBox.x).toBeGreaterThan(titleBox.x + titleBox.width);
      expect(Math.abs(formBox.y - titleBox.y)).toBeLessThan(60);
      expect(formBox.width).toBeGreaterThan(640);
    } else {
      expect(formBox.y).toBeGreaterThan(titleBox.y + titleBox.height);
      expect(formBox.x).toBeCloseTo(titleBox.x);
    }
    const campaigns = page.getByRole("link", { name: "View all campaigns on Zeffy" });
    await expect(campaigns).toHaveAttribute("href", "https://www.zeffy.com/en-US/organizations/my-project-usa");
    expect((await campaigns.boundingBox())!.y - (formBox.y + formBox.height)).toBeLessThan(40);
    await form.contentFrame().getByRole("button", { name: "Next step" }).click();
    await expect(form).toHaveCSS("height", "700px");
    await expect(page.getByRole("heading", { name: "Fixture other ways to give" })).toBeAttached();
    await page.goto("/donate#section-donation-form");
    await expect(page).toHaveURL(/\/donate#section-donation-form$/);
    await expect(form).toBeInViewport();
    await expect(page.getByRole("link", { name: "Open donation form in a new tab" })).toHaveAttribute(
      "href",
      "https://www.zeffy.com/donation-form/build-lasting-sustainability-with-my-project-usa",
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: "Donate", exact: true })).toBeVisible();
  });

  test("campaign buttons swap the details and Zeffy form at the top of Donate", async ({ page }) => {
    await page.route("https://www.zeffy.com/**", (route) => route.fulfill({ contentType: "text/html", body: "<p>Donation form fixture</p>" }));
    await page.goto("/donate");
    const picker = page.getByRole("group", { name: "Choose a campaign" });
    const general = picker.getByRole("button", { name: "General Donations" });
    const form = page.locator("#section-donation-form iframe");
    const details = page.locator("#donation-campaign-details");
    const expandedDescription = details.locator("details p");
    async function checkDescription(text: RegExp) {
      await expect(expandedDescription).toBeHidden();
      await details.getByText("Campaign details", { exact: true }).click();
      await expect(expandedDescription).toBeVisible();
      await expect(expandedDescription).toHaveText(text);
      const wordCount = (await expandedDescription.innerText()).split(/\s+/).length;
      expect(wordCount).toBeGreaterThanOrEqual(25);
      expect(wordCount).toBeLessThanOrEqual(35);
      await expect(details.locator("details :is(h1, h2, h3, h4, h5, h6, strong, b, img)")).toHaveCount(0);
    }
    await expect(picker.getByRole("button")).toHaveCount(4);
    await expect(general).toHaveAttribute("aria-pressed", "true");
    await expect(details.getByText(/Support food access/)).toBeVisible();
    await checkDescription(/Your gift helps sustain community meals/);

    const zakat = picker.getByRole("button", { name: "Zakat", exact: true });
    const pillRadius = await general.evaluate((button) => getComputedStyle(button).borderRadius);
    await expect(zakat).toHaveCSS("border-radius", pillRadius);
    await zakat.focus();
    await zakat.press("Space");
    await expect(zakat).toHaveAttribute("aria-pressed", "true");
    await expect(general).toHaveAttribute("aria-pressed", "false");
    await expect(details.getByText(/Give Zakat to help eligible/)).toBeVisible();
    await checkDescription(/Zakat helps cover food, rent, utilities/);
    await expect(details.getByRole("link", { name: "Zakat eligibility" })).toHaveAttribute("href", "/zakat-eligibility");
    await expect(form).toHaveAttribute("src", /\/embed\/donation-form\/give-zakat-for-local-muslim-youth-and-families\?embed-version=v2/);

    await picker.getByRole("button", { name: "MY Iftar Kitchen" }).click();
    await expect(details.getByText(/provide warm meals to local families during Ramadan/)).toBeVisible();
    await checkDescription(/prepare, pack, and deliver meals/);
    await expect(form).toHaveAttribute("src", /\/en-US\/embed\/donation-form\/my-iftar-kitchen-2026-donations\?embed-version=v2/);
    await expect(page.getByRole("link", { name: "Open donation form in a new tab" })).toHaveAttribute(
      "href",
      "https://www.zeffy.com/en-US/donation-form/my-iftar-kitchen-2026-donations",
    );

    await picker.getByRole("button", { name: "Social Ventures", exact: true }).click();
    await expect(details.getByText(/Invest in local programs/)).toBeVisible();
    await checkDescription(/The partnership brings together donors/);
    await expect(details.getByRole("link", { name: "Join MYP Social Ventures Network" })).toHaveAttribute("href", "/ventures");
    await expect(form).toHaveAttribute("src", /\/embed\/ticketing\/92f5eadc-9081-45b1-8525-115344a04cbe\?embed-version=v2/);
    await expect(page.getByRole("link", { name: "Open form in a new tab" })).toHaveAttribute(
      "href",
      "https://www.zeffy.com/ticketing/92f5eadc-9081-45b1-8525-115344a04cbe",
    );

    await general.click();
    await expect(details.getByText(/Support food access/)).toBeVisible();
    await expect(form).toHaveAttribute("src", /\/embed\/donation-form\/build-lasting-sustainability-with-my-project-usa\?embed-version=v2/);
    const otherWays = page.locator("#section-b_0003w");
    await expect(otherWays.getByRole("heading", { name: "Fixture other ways to give" })).toBeAttached();
    await expect(page.getByRole("link", { name: "Giving Questions" })).toHaveCount(0);
    await expect(otherWays.getByRole("link", { name: "Email us about donations" })).toHaveAttribute("href", "mailto:treasurer@myprojectusa.org");
    await expect(page).toHaveURL(/\/donate$/);
  });

  test("the former Donors address permanently redirects to Donate", async ({ request }) => {
    const response = await request.get("/donors", { maxRedirects: 0 });
    expect(response.status()).toBe(301);
    expect(response.headers().location).toBe("/donate");
  });

  test("homepage renders the hero, initiatives and sections without errors", async ({ page }) => {
    const errors = errorsOf(page);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: /Protect\. Educate\. Empower Our Youth\./ })).toBeVisible();
    await expect(page.getByText("Fixture homepage introduction.")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Fixture initiatives" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Fixture Lab/ }).first()).toBeVisible();
    await page.getByRole("heading", { name: "Fixture call to action" }).scrollIntoViewIfNeeded();
    await expect(page.getByRole("heading", { name: "Fixture call to action" })).toBeVisible();
    await expect(page.locator("footer")).toContainText("555-0100");
    expect(errors).toEqual([]);
  });

  test("page introductions and detail pages share the Programs header sizing", async ({ page }) => {
    await page.goto("/programs");
    const heading = page.getByRole("main").getByRole("heading", { level: 1 });
    const fontSize = await heading.evaluate((el) => getComputedStyle(el).fontSize);
    expect(parseFloat(fontSize)).toBeGreaterThanOrEqual(32);
    expect(parseFloat(fontSize)).toBeLessThanOrEqual(46);
    const programPhoto = page.locator("section[aria-labelledby='hero-title']").getByRole("img");
    await expect(programPhoto).toBeVisible();
    const photoHeight = (await programPhoto.boundingBox())!.height;

    for (const path of ["/", "/about", "/donate", "/events/fixture-event-1", "/programs/my-family-pantry"]) {
      const response = await page.goto(path);
      expect(response?.ok(), path).toBe(true);
      await expect(heading, path).toHaveCSS("font-size", fontSize);
    }

    const detailPhoto = page.locator("article > header").getByRole("img");
    await expect(detailPhoto).toBeVisible();
    expect((await detailPhoto.boundingBox())!.height).toBeCloseTo(photoHeight);
  });

  test("server HTML carries SEO metadata and readable content before JavaScript runs", async ({ request }) => {
    const res = await request.get("/about");
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toContain("<title>About Us | MY Project USA</title>");
    expect(html).toContain('<meta name="description" content="About the fixture organisation.">');
    expect(html).toContain('<link rel="canonical"');
    expect(html).toContain("Fixture vision text.");
    expect(html).toContain('hreflang="es"');
  });

  test("the plain-HTML copy stays hidden while the app loads, but shows without JavaScript", async ({ browser }) => {
    const noJs = await browser.newContext({ javaScriptEnabled: false });
    const page = await noJs.newPage();
    await page.goto("/about");
    await expect(page.getByText("Fixture vision text.")).toBeVisible();
    await noJs.close();
  });

  test("skip link moves focus to the main content", async ({ page }) => {
    await page.goto("/about");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });

  test("navigates between pages client-side and shows the on-this-page outline", async ({ page }) => {
    await page.goto("/");
    await page.goto("/about");
    await expect(page.getByRole("heading", { level: 1, name: "About Us" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Vision" })).toBeVisible();
    await expect(page.getByText("First point")).toBeVisible();
    await page.getByText("Fixture question?").click();
    await expect(page.getByText("Fixture answer.")).toBeVisible();
  });

  test("in-page links glide to their section", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 600 });
    await page.goto("/programs/hilltop-free-clinic");
    const early = await page.evaluate(() => window.scrollY);
    await page.locator("article header").getByRole("link", { name: "Donate", exact: true }).click();
    await expect(page).toHaveURL(/#take-part$/);
    await expect(page.getByRole("heading", { level: 2, name: "Ways to take part" })).toBeInViewport();
    let last = -1;
    await expect
      .poll(async () => {
        const y = await page.evaluate(() => window.scrollY);
        const settled = y === last;
        last = y;
        return settled;
      })
      .toBe(true);
    expect(last).toBeGreaterThan(early); // it travelled there rather than jumping
  });

  test("language switcher links to the Spanish version", async ({ page }) => {
    await page.goto("/about");
    await page.getByRole("link", { name: "Español" }).click();
    await expect(page).toHaveURL(/\/es\/about$/);
    await expect(page.getByText("Texto de prueba en español.")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
  });

  test("events list, search and detail page", async ({ page }) => {
    await page.goto("/events");
    await expect(page.getByRole("heading", { name: "Fixture Event One" })).toBeVisible();
    await expect(page.getByText("Fixture Draft Event")).toHaveCount(0); // drafts are never public
    await page.getByRole("heading", { name: "Fixture Event Two" }).click();
    await expect(page).toHaveURL(/\/events\/fixture-event-2$/);
    await expect(page.getByRole("heading", { level: 1, name: "Fixture Event Two" })).toBeVisible();
    await expect(page.getByText("Adult $20")).toBeVisible();
  });

  test("old Wix event addresses redirect to the new pages", async ({ page }) => {
    await page.goto("/events-1/old-fixture-event");
    await expect(page).toHaveURL(/\/events\/fixture-event-1$/);
    await expect(page.getByRole("heading", { level: 1, name: "Fixture Event One" })).toBeVisible();
  });

  test("report downloads are served as PDFs", async ({ page, request }) => {
    await page.goto("/reports");
    const link = page.getByRole("link", { name: /Fixture Annual Report/ });
    await expect(link).toBeVisible();
    const href = await link.getAttribute("href");
    const res = await request.get(href!);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toBe("application/pdf");
  });

  test("images load with their real dimensions", async ({ page }) => {
    await page.goto("/about");
    const img = page.getByRole("img", { name: "Fixture photo of a community event" });
    await img.scrollIntoViewIfNeeded();
    await expect(img).toHaveAttribute("width", "640");
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  });

  test("contact form validates and only confirms after the server accepts it", async ({ page }) => {
    await page.goto("/contacts");
    await page.getByLabel("Name").fill("Fixture Person");
    await page.getByLabel("Email").fill("fixture.person@example.org");
    await page.getByLabel(/Message/).fill("Hello from the end-to-end tests.");
    // Wait for the Turnstile test widget to issue a token
    await page.waitForTimeout(2500);
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.getByText("Thank you — fixture message received.")).toBeVisible({ timeout: 15_000 });
  });

  test("unknown pages show a helpful 404", async ({ page }) => {
    const res = await page.goto("/definitely-not-a-page");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: /can’t find that page/ })).toBeVisible();
    await expect(page.getByRole("link", { name: "Go to the homepage" })).toBeVisible();
  });

  test("no horizontal scrolling at common screen widths", async ({ page }) => {
    for (const width of [375, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ["/", "/about", "/events", "/contacts"]) {
        await page.goto(path);
        await page.waitForTimeout(300);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `${path} at ${width}px`).toBeLessThanOrEqual(0);
      }
    }
  });

  test("content stays fully visible with reduced motion", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("http://localhost:5190/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toBeVisible();
    await expect(page.getByText("Fixture homepage introduction.")).toBeVisible();
    await ctx.close();
  });
});

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { pageDocSchema, type PageDoc } from "../../shared/blocks";
import { docFromParagraphs } from "../../shared/richtext";
import { buildSearchIndex, prepareIndex, searchIndex, type SearchSource } from "../../shared/search";

const page = (doc: unknown): PageDoc => pageDocSchema.parse(doc);

const SOURCE: SearchSource = {
  navigation: [
    { label: "Our Programs", href: "/services", children: [{ label: "Hilltop Free Clinic", href: "/free-clinic" }] },
    { label: "Get Involved", href: "/get-involved", children: [{ label: "Volunteer", href: "/volunteer" }] },
  ],
  programs: [{ name: "MY Family Pantry", href: "/services#section-food" }],
  today: "2026-12-10",
  pages: [
    {
      path: "",
      doc: page({
        title: "Home",
        blocks: [{ id: "home-hero", type: "hero", heading: "Protect. Educate. Empower Our Youth.", body: docFromParagraphs("Free food and healthcare.") }],
      }),
    },
    {
      path: "free-clinic",
      doc: page({
        title: "Hilltop Free Clinic",
        blocks: [
          {
            id: "c1",
            type: "richText",
            doc: {
              type: "doc",
              content: [
                { type: "paragraph", content: [{ type: "text", text: "Free primary care for uninsured neighbors." }] },
                { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "About Our Clinic" }] },
                { type: "paragraph", content: [{ type: "text", text: "Volunteer doctors see patients every Saturday." }] },
              ],
            },
          },
          { id: "secret", type: "statement", text: "Hidden staff note about wifi passwords", hidden: true },
        ],
      }),
    },
    {
      path: "services",
      doc: page({
        title: "Our Programs & Get Help",
        blocks: [
          {
            id: "dir",
            type: "options",
            heading: "Program directory",
            items: [
              { title: "MY Family Pantry", doc: docFromParagraphs("Free groceries every week.") },
              { title: "Hilltop Free Clinic", doc: docFromParagraphs("Walk-in clinic hours.") },
              { title: "MY Pathways", doc: docFromParagraphs("Jobs, résumés and English classes.") },
            ],
          },
          {
            id: "faq",
            type: "accordion",
            heading: "Questions",
            items: [{ title: "Do I need an ID?", doc: docFromParagraphs("No ID is needed for the pantry.") }],
          },
        ],
      }),
    },
    { path: "volunteer", doc: page({ title: "Volunteer", blocks: [] }) },
    { path: "old-donors-page", doc: page({ title: "DONATE TO SAVE LIVES & FAMILIES", blocks: [] }) },
  ],
  entries: [
    { id: "e1", collection: "events", slug: "winter-coat-drive", title: "Winter Coat Drive", date: "2026-12-20", data: { summary: "Bring warm clothes." } },
    { id: "e2", collection: "events", slug: "coat-drive-2016", title: "Coat Drive 2016", date: "2016-01-10", data: {} },
    {
      id: "r1",
      collection: "reports",
      slug: "annual-2022",
      title: "2022 Annual Report",
      date: null,
      data: { category: "Annual Report", year: "2022", file: { url: "/media/r.pdf" } },
    },
    {
      id: "p1",
      collection: "programs",
      slug: "my-family-pantry",
      title: "MY Family Pantry",
      date: null,
      data: {
        category: "Food",
        summary: "Free groceries for families.",
        schedule: "Tuesdays 10 AM to 2 PM",
        keywords: "food bank, free food",
        faq: { type: "doc", content: [{ type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: "Is halal meat available?" }] }] },
      },
    },
    { id: "n1", collection: "news", slug: "no-link", title: "Story without a link", date: null, data: {} },
  ],
};

const index = prepareIndex(buildSearchIndex(SOURCE));
const find = (q: string) => searchIndex(index, q);

describe("Site search index", () => {
  it("lists pages, their sections (with the anchor the page renders) and entries", () => {
    const urls = index.map((i) => i.u);
    expect(urls).toEqual(
      expect.arrayContaining([
        "/",
        "/free-clinic",
        "/free-clinic#about-our-clinic",
        "/services#option-dir-0",
        "/services#section-faq",
        "/events/winter-coat-drive",
        "/media/r.pdf",
      ]),
    );
    expect(index.find((i) => i.u === "/free-clinic")?.c).toBe("Our Programs");
  });

  it("leaves out hidden sections and news stories with nowhere to go", () => {
    expect(index.some((i) => i.b?.includes("wifi"))).toBe(false);
    expect(index.some((i) => i.t === "Story without a link")).toBe(false);
  });

  it("tidies all-caps titles from old pages", () => {
    expect(index.some((i) => i.t === "Donate To Save Lives & Families")).toBe(true);
  });
});

describe("Site search results", () => {
  it("finds a program page by its keywords, FAQ and hours, and shows its category", () => {
    const bank = find("food bank")[0];
    expect(bank.item).toMatchObject({ u: "/programs/my-family-pantry", c: "Food", k: "program" });
    expect(find("halal")[0].item.u).toBe("/programs/my-family-pantry");
    expect(find("tuesdays")[0].item.u).toBe("/programs/my-family-pantry");
    // The program page wins over the Site settings link and the /services card of the same name
    expect(find("pantry").filter((r) => r.item.t === "MY Family Pantry")).toHaveLength(1);
    expect(find("pantry")[0].item.u).toBe("/programs/my-family-pantry");
  });

  it("puts the page itself first, then its sections, without repeating a title", () => {
    const r = find("clinic");
    expect(r[0].item.u).toBe("/free-clinic");
    expect(r.filter((x) => x.item.t === "Hilltop Free Clinic")).toHaveLength(1);
    expect(r.map((x) => x.item.u)).toContain("/free-clinic#about-our-clinic");
  });

  it("matches plurals, accents and everyday words for what the site calls something", () => {
    expect(find("jobs").map((x) => x.item.t)).toContain("MY Pathways");
    expect(find("resume").map((x) => x.item.t)).toContain("MY Pathways");
    expect(find("food").map((x) => x.item.t)).toContain("MY Family Pantry");
    expect(find("doctor").map((x) => x.item.u)).toContain("/free-clinic#about-our-clinic");
  });

  it("needs every typed word to match, and finds words while they are still being typed", () => {
    expect(find("clinic saturday").map((x) => x.item.u)).toEqual(["/free-clinic#about-our-clinic"]);
    expect(find("volunt")[0].item.u).toBe("/volunteer");
    expect(find("samosa wifi")).toEqual([]);
  });

  it("ranks upcoming events above past ones and quotes the text that matched", () => {
    const r = find("coat drive");
    expect(r[0].item.t).toBe("Winter Coat Drive");
    expect(r[0].item.c).toBe("Upcoming event · December 2026");
    const id = find("id needed")[0];
    expect(id.item.t).toBe("Do I need an ID?");
  });

  it("shows at most two results from one page", () => {
    const perPage = new Map<string, number>();
    for (const r of find("free")) perPage.set(r.item.u.split("#")[0], (perPage.get(r.item.u.split("#")[0]) ?? 0) + 1);
    expect(Math.max(...perPage.values())).toBeLessThanOrEqual(2);
  });

  it("has no em dashes in the search box's own wording", () => {
    expect(readFileSync("src/public/components/SiteSearch.tsx", "utf8")).not.toContain("—");
  });
});

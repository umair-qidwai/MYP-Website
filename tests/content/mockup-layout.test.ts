import { existsSync, readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { pageDocSchema, type BlockOf, type PageDoc } from "../../shared/blocks";
import { LAYOUT_PAGES, PHOTO_NEEDS } from "../../shared/site-layout";

/** Builds a CMS from the original import, applies every migration up to and including 0007, with staff edits in between. */
function migratedDatabase() {
  const db = new DatabaseSync(":memory:");
  const names = readdirSync("migrations")
    .filter((name) => name.endsWith(".sql"))
    .sort();
  const bundle = JSON.parse(readFileSync("migration/bundle/content.json", "utf8"));
  for (const name of names.filter((name) => name < "0005")) db.exec(readFileSync(`migrations/${name}`, "utf8"));
  const fakeMedia = (value: unknown) => JSON.stringify(value).replace(/wix-media:/g, "/media/original/");
  const insert = db.prepare(
    "INSERT OR REPLACE INTO pages (id,path,title,status,draft_json,published_json,has_changes,created_at,updated_at) VALUES (?,?,?,'published',?,?,0,'2026-11-19','2026-11-19')",
  );
  for (const p of bundle.pages) insert.run(`original_${p.path}`, p.path, p.doc.title, fakeMedia(p.doc), fakeMedia(p.doc));
  const settings = db.prepare("INSERT OR REPLACE INTO settings (key,value_json,updated_at) VALUES (?,?,'2026-11-19')");
  for (const [key, value] of Object.entries(bundle.settings)) settings.run(key, fakeMedia(value));
  db.exec(readFileSync("migrations/0005_visitor_navigation.sql", "utf8"));
  db.exec(readFileSync("migrations/0006_shop_rentals_and_visuals.sql", "utf8"));

  // Staff edits made before 0007: a pending draft, and a section added to a page this layout rebuilds
  const draft = JSON.stringify({ title: "Pending staff edits", seo: {}, blocks: [] });
  db.prepare("UPDATE pages SET has_changes = 1, draft_json = ? WHERE path = 'about'").run(draft);
  const custom = JSON.stringify({
    id: "staff-section",
    type: "richText",
    layout: "default",
    doc: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Staff-added information." }] }] },
  });
  db.prepare("UPDATE pages SET published_json = json_insert(published_json, '$.blocks[#]', json(?)) WHERE path = 'services'").run(custom);

  db.exec(readFileSync("migrations/0007_mockup_layout.sql", "utf8"));
  return { db, draft };
}

describe("mockup layout migration (0007)", () => {
  it("rebuilds the main pages with valid, editable sections and keeps staff work", () => {
    const { db, draft } = migratedDatabase();
    try {
      const rows = db.prepare("SELECT path,draft_json,published_json FROM pages WHERE status = 'published' AND deleted_at IS NULL").all() as {
        path: string;
        draft_json: string;
        published_json: string;
      }[];
      const pages = new Map<string, PageDoc>();
      for (const row of rows) {
        expect(pageDocSchema.safeParse(JSON.parse(row.published_json)).success, row.path).toBe(true);
        expect(pageDocSchema.safeParse(JSON.parse(row.draft_json)).success, `${row.path} draft`).toBe(true);
        const doc = JSON.parse(row.published_json) as PageDoc;
        expect(new Set(doc.blocks.map((b) => b.id)).size, `${row.path} IDs`).toBe(doc.blocks.length);
        pages.set(row.path, doc);
      }

      // Every rebuilt page opens with a short header
      for (const path of Object.keys(LAYOUT_PAGES)) {
        const first = pages.get(path)!.blocks[0];
        expect(first.type, path).toBe("hero");
        if (first.type === "hero") expect(first.heading.split(/\s+/).length, `${path} heading`).toBeLessThanOrEqual(7);
      }

      // Existing forms and the directory are reused; a staff-added section survives at the end
      const services = pages.get("services")!;
      expect(services.blocks.map((b) => b.id)).toEqual(expect.arrayContaining(["food", "healthcare", "clinic-request", "program-directory"]));
      expect(services.blocks.at(-1)!.id).toBe("staff-section");
      const directory = services.blocks.find((b): b is BlockOf<"options"> => b.id === "program-directory" && b.type === "options")!;
      expect(directory.items.length).toBeGreaterThan(10);
      expect(directory.items.every((item) => !item.image)).toBe(true);

      // Pending draft untouched; published About has the advisors as one list
      expect(rows.find((row) => row.path === "about")!.draft_json).toBe(draft);
      const advisors = pages.get("about")!.blocks.find((b) => b.id === "about-advisors");
      expect(advisors?.type).toBe("accordion");
      if (advisors?.type === "accordion") {
        expect(advisors.items).toHaveLength(11);
        expect(advisors.items[0].title).toContain("Abdul-Malik Ahmad");
      }
      expect(pages.get("about")!.blocks.some((b) => b.id.startsWith("about-boa-"))).toBe(false);

      // Café menu, store and rental listings with category tabs
      for (const [path, id] of [
        ["my-community-cafe", "order"],
        ["store", "listings"],
        ["event-rentals", "rental-items"],
      ]) {
        const block = pages.get(path)!.blocks.find((b) => b.id === id);
        expect(block?.type, `${path} ${id}`).toBe("catalog");
        if (block?.type === "catalog") expect(block.filter).toBe(true);
      }

      // Navigation: same order as the mockup, Shop & Rentals with its two pages
      const nav = JSON.parse((db.prepare("SELECT value_json FROM settings WHERE key = 'navigation'").get() as { value_json: string }).value_json);
      expect(nav.main.map((item: { label: string }) => item.label)).toEqual([
        "About Us",
        "Our Programs",
        "Café & Catering",
        "Shop & Rentals",
        "Get Involved",
        "Contact Us",
      ]);

      // In-site anchor links all land on a section that exists
      const anchors = (doc: PageDoc) => new Set(doc.blocks.flatMap((b) => [`section-${b.id}`, ...("items" in b ? b.items.map((_, i) => `option-${b.id}-${i}`) : [])]));
      const settingsJson = (db.prepare("SELECT group_concat(value_json) AS v FROM settings").get() as { v: string }).v;
      const links: [string, string][] = [];
      for (const [path, doc] of pages) for (const m of JSON.stringify(doc).matchAll(/"(?:href|link)":"(\/?[^"#:]*#[^"]+)"/g)) links.push([path, m[1]]);
      for (const m of settingsJson.matchAll(/"href":"(\/[^"#:]*#[^"]+)"/g)) links.push(["settings", m[1]]);
      for (const [from, href] of links) {
        if (href.startsWith("/#!")) continue;
        const [target, hash] = href.split("#");
        const doc = pages.get(target === "" ? from : target.slice(1));
        expect(doc && anchors(doc).has(hash), `${from} → ${href}`).toBe(true);
      }

      const redirect = db.prepare("SELECT to_path FROM redirects WHERE from_path = ?");
      expect((redirect.get("/cafe") as { to_path: string }).to_path).toBe("/my-community-cafe");

      // Previous versions are recoverable from revision history
      const previous = db
        .prepare("SELECT data_json FROM revisions WHERE entity_id = 'original_services' AND action = 'publish' ORDER BY id DESC LIMIT 1")
        .get() as { data_json: string };
      expect(JSON.parse(previous.data_json).blocks.some((b: { id: string }) => b.id === "get-help")).toBe(true);
    } finally {
      db.close();
    }
  });

  it("ships every photo-needed placeholder it references", () => {
    for (const name of Object.keys(PHOTO_NEEDS)) expect(existsSync(`public/static/placeholders/needed/${name}.svg`), name).toBe(true);
    for (const [path, page] of Object.entries(LAYOUT_PAGES))
      for (const [, ref] of JSON.stringify(page).matchAll(/"src":"(\/static\/[^"?]+)"/g)) expect(existsSync(`public${ref}`), `${path}: ${ref}`).toBe(true);
  });
});

import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { pageDocSchema, type PageDoc } from "../../shared/blocks";
import { isSectionLink, type NavItem } from "../../shared/settings";
import { ABOUT_JUMPS, LAYOUT_NAVIGATION } from "../../shared/site-layout";

const MIGRATION = readFileSync("migrations/0014_menu_pages_only.sql", "utf8");

/** The original import plus every migration before 0014; `before` runs just before 0014. */
function migratedDatabase(before?: (db: DatabaseSync) => void) {
  const db = new DatabaseSync(":memory:");
  const names = readdirSync("migrations")
    .filter((name) => name.endsWith(".sql"))
    .sort();
  for (const name of names.filter((name) => name < "0005")) db.exec(readFileSync(`migrations/${name}`, "utf8"));
  const bundle = JSON.parse(readFileSync("migration/bundle/content.json", "utf8"));
  const media = (value: unknown) => JSON.stringify(value).replace(/wix-media:/g, "/media/original/");
  const insert = db.prepare(
    "INSERT OR REPLACE INTO pages (id,path,title,status,draft_json,published_json,has_changes,created_at,updated_at) VALUES (?,?,?,'published',?,?,0,'2026-11-19','2026-11-19')",
  );
  for (const p of bundle.pages) insert.run(`original_${p.path}`, p.path, p.doc.title, media(p.doc), media(p.doc));
  const settings = db.prepare("INSERT OR REPLACE INTO settings (key,value_json,updated_at) VALUES (?,?,'2026-11-19')");
  for (const [key, value] of Object.entries(bundle.settings)) settings.run(key, media(value));
  for (const name of names.filter((name) => name >= "0005" && name < "0014")) db.exec(readFileSync(`migrations/${name}`, "utf8"));
  before?.(db);
  db.exec(MIGRATION);
  return db;
}
const navigation = (db: DatabaseSync) =>
  JSON.parse((db.prepare("SELECT value_json FROM settings WHERE key = 'navigation'").get() as { value_json: string }).value_json) as { main: NavItem[] };
const about = (db: DatabaseSync) => {
  const row = db.prepare("SELECT draft_json, published_json FROM pages WHERE path = 'about'").get() as { draft_json: string; published_json: string };
  return { draft: JSON.parse(row.draft_json) as PageDoc, published: JSON.parse(row.published_json) as PageDoc };
};

describe("Menu lists pages; pages link to their sections (0014)", () => {
  it("leaves only the About Us section links in the menu, matching the layout source", () => {
    const nav = navigation(migratedDatabase());
    expect(nav).toEqual(LAYOUT_NAVIGATION);
    const sections = nav.main.flatMap((item) => item.children.filter((c, i) => isSectionLink(c.href, item, i)).map((c) => `${item.label} › ${c.label}`));
    expect(sections).toEqual(["About Us › Leadership & Board", "About Us › Partners", "About Us › Awards & Recognition", "About Us › Jobs"]);
    expect(nav.main.find((item) => item.label === "Café & Catering")!.children).toEqual([]);
  });

  it("puts the About section links right under the About header, each landing on a section of the page", () => {
    const db = migratedDatabase();
    for (const doc of Object.values(about(db))) {
      expect(doc.blocks.slice(0, 2).map((b) => b.id)).toEqual(["about-hero", "about-jumps"]);
      expect(doc.blocks[1]).toEqual(ABOUT_JUMPS);
      for (const button of ABOUT_JUMPS.buttons) expect(doc.blocks.map((b) => `#section-${b.id}`)).toContain(button.href);
      expect(() => pageDocSchema.parse(doc)).not.toThrow();
    }
  });

  it("keeps menu items staff added, and an unpublished About draft", () => {
    const db = migratedDatabase((db) => {
      db.prepare("UPDATE settings SET value_json = json_insert(value_json, '$.main[2].children[#]', json(?)) WHERE key = 'navigation'").run(
        JSON.stringify({ label: "Ramadan specials", href: "/ramadan" }),
      );
      db.prepare("UPDATE pages SET has_changes = 1, draft_json = ? WHERE path = 'about'").run(JSON.stringify({ title: "Pending", seo: {}, blocks: [] }));
    });
    expect(navigation(db).main[2].children).toEqual([{ label: "Ramadan specials", href: "/ramadan" }]);
    expect(about(db).draft.blocks).toEqual([]);
    expect(about(db).published.blocks[1].id).toBe("about-jumps");
  });

  it("can run twice", () => {
    const db = migratedDatabase();
    const before = [navigation(db), about(db)];
    db.exec(MIGRATION);
    expect([navigation(db), about(db)]).toEqual(before);
  });

  it("treats only links into a page listed above as sections", () => {
    const item: NavItem = {
      label: "About Us",
      href: "/about",
      children: [
        { label: "Awards", href: "/about#section-about-awards" },
        { label: "Store", href: "/store" },
        { label: "Store hours", href: "/store#section-hours" },
        { label: "Clinic", href: "/free-clinic#section-request" },
      ],
    };
    expect(item.children.map((c, i) => isSectionLink(c.href, item, i))).toEqual([true, false, true, false]);
  });
});

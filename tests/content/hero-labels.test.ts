import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { pageDocSchema, type PageDoc } from "../../shared/blocks";
import { LAYOUT_PAGES } from "../../shared/site-layout";

const MIGRATION = readFileSync("migrations/0013_hero_labels_and_highlight.sql", "utf8");
const PATHS = ["", "services", "about", "my-community-cafe", "shop", "store", "event-rentals", "get-involved"];

/** The original import plus every migration before 0013; `before` runs just before 0013. */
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
  for (const name of names.filter((name) => name >= "0005" && name < "0013")) db.exec(readFileSync(`migrations/${name}`, "utf8"));
  before?.(db);
  db.exec(MIGRATION);
  return db;
}
const page = (db: DatabaseSync, path: string) => {
  const row = db.prepare("SELECT draft_json, published_json FROM pages WHERE path = ?").get(path) as { draft_json: string; published_json: string };
  return { draft: JSON.parse(row.draft_json) as PageDoc, published: JSON.parse(row.published_json) as PageDoc };
};
const hero = (doc: PageDoc) => doc.blocks.find((b) => b.type === "hero") as Record<string, unknown>;

describe("Page header labels and highlight (0013)", () => {
  it("removes the label above each header and sets only “Empower” in purple on the home page", () => {
    const db = migratedDatabase();
    for (const which of ["draft", "published"] as const) {
      for (const path of PATHS) {
        expect(hero(page(db, path)[which]).eyebrow, path || "home").toBeUndefined();
        expect(() => pageDocSchema.parse(page(db, path)[which]), path).not.toThrow();
      }
      expect(hero(page(db, "")[which])).toMatchObject({ heading: "Protect. Educate. Empower Our Youth.", highlight: "Empower" });
    }
    // The layout source agrees
    for (const path of PATHS) expect(JSON.stringify(LAYOUT_PAGES[path].blocks[0]), path || "home").not.toContain('"eyebrow"');
  });

  it("keeps a label staff wrote, and an unpublished draft", () => {
    const db = migratedDatabase((db) => {
      db.prepare("UPDATE pages SET published_json = json_set(published_json, '$.blocks[0].eyebrow', 'Open every Saturday') WHERE path = 'shop'").run();
      db.prepare("UPDATE pages SET has_changes = 1, draft_json = ? WHERE path = 'about'").run(JSON.stringify({ title: "Pending", seo: {}, blocks: [] }));
    });
    expect(hero(page(db, "shop").published).eyebrow).toBe("Open every Saturday");
    expect(page(db, "about").draft.blocks).toEqual([]);
    expect(hero(page(db, "about").published).eyebrow).toBeUndefined();
  });

  it("can run twice", () => {
    const db = migratedDatabase();
    const before = PATHS.map((path) => page(db, path));
    db.exec(MIGRATION);
    expect(PATHS.map((path) => page(db, path))).toEqual(before);
  });
});

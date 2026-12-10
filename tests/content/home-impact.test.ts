import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { pageDocSchema, type PageDoc } from "../../shared/blocks";

const MIGRATION = readFileSync("migrations/0016_home_impact_tiles.sql", "utf8");

/** The original import plus every migration through 0016; `before` runs just before 0016. */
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
  for (const name of names.filter((name) => name >= "0005" && name < "0016")) db.exec(readFileSync(`migrations/${name}`, "utf8"));
  before?.(db);
  db.exec(MIGRATION);
  return db;
}
const page = (db: DatabaseSync, path: string) => {
  const row = db.prepare("SELECT draft_json, published_json FROM pages WHERE path = ?").get(path) as { draft_json: string; published_json: string };
  return { draft: JSON.parse(row.draft_json) as PageDoc, published: JSON.parse(row.published_json) as PageDoc };
};
const block = (doc: PageDoc, id: string) => doc.blocks.find((b) => b.id === id) as Record<string, unknown> | undefined;

describe("Home impact section back to the tiles (0016)", () => {
  it("shows the same figures and tiles as the Impact page", () => {
    const db = migratedDatabase();
    const impact = block(page(db, "impact").published, "impact-highlights")!;
    for (const which of ["draft", "published"] as const) {
      const home = page(db, "")[which];
      expect(block(home, "home-impact")).toEqual({ ...impact, id: "home-impact" });
      expect(() => pageDocSchema.parse(home)).not.toThrow();
    }
    expect((impact.items as unknown[]).length).toBe(14);
  });

  it("keeps a section staff edited, and an unpublished draft", () => {
    const db = migratedDatabase((db) => {
      db.prepare(
        "UPDATE pages SET published_json = json_set(published_json, '$.blocks', json((SELECT json_group_array(json(CASE WHEN json_extract(value, '$.id') = 'home-impact' THEN json_set(value, '$.heading', 'Our year') ELSE value END)) FROM json_each(published_json, '$.blocks')))), has_changes = 1, draft_json = ? WHERE path = ''",
      ).run(JSON.stringify({ title: "Pending", seo: {}, blocks: [] }));
      db.prepare(
        "UPDATE pages SET published_json = json_set(published_json, '$.blocks', json((SELECT json_group_array(json(CASE WHEN json_extract(value, '$.id') = 'home-impact' THEN json_remove(value, '$.items[3]') ELSE value END)) FROM json_each(published_json, '$.blocks')))) WHERE path = ''",
      ).run();
    });
    expect(block(page(db, "").published, "home-impact")).toMatchObject({ heading: "Our year", tone: "ink" });
    expect(page(db, "").draft.blocks).toEqual([]);
  });

  it("can run twice", () => {
    const db = migratedDatabase();
    const before = page(db, "");
    db.exec(MIGRATION);
    expect(page(db, "")).toEqual(before);
  });
});

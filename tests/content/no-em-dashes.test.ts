import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { pageDocSchema } from "../../shared/blocks";
import { LAYOUT_NAVIGATION, LAYOUT_PAGES } from "../../shared/site-layout";
import { buildVisitorPages } from "../../shared/visitor-content";

const MIGRATION = readFileSync("migrations/0015_remove_em_dashes.sql", "utf8");

/** The original import plus every migration through 0015. */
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
  for (const name of names.filter((name) => name >= "0005" && name < "0015")) db.exec(readFileSync(`migrations/${name}`, "utf8"));
  before?.(db);
  db.exec(MIGRATION);
  return db;
}
const liveText = (db: DatabaseSync) =>
  (
    db
      .prepare(
        "SELECT path AS k, title || draft_json || coalesce(published_json, '') AS v FROM pages WHERE deleted_at IS NULL UNION ALL SELECT key, value_json FROM settings",
      )
      .all() as { k: string; v: string }[]
  ).map((r) => [r.k, r.v] as const);

describe("No em dashes on the website (0015)", () => {
  it("leaves no em dash in any live page or setting, and every page still parses", () => {
    const db = migratedDatabase();
    for (const [k, v] of liveText(db)) expect(v.includes("—"), k).toBe(false);
    for (const { published_json } of db.prepare("SELECT published_json FROM pages WHERE deleted_at IS NULL AND published_json IS NOT NULL").all() as {
      published_json: string;
    }[])
      expect(() => pageDocSchema.parse(JSON.parse(published_json))).not.toThrow();
  });

  it("rewrites each dash to fit its sentence", () => {
    const db = migratedDatabase((db) => {
      db.prepare("UPDATE pages SET published_json = json_set(published_json, '$.blocks[0].heading', ?) WHERE path = 'contacts'").run(
        "Bibi Khan — Founder and President",
      );
    });
    const text = (path: string) => (db.prepare("SELECT published_json FROM pages WHERE path = ?").get(path) as { published_json: string }).published_json;
    expect(text("")).toContain("family support, rooted in the Hilltop community");
    expect(text("contacts")).toContain("Bibi Khan, Founder and President");
  });

  it("can run twice", () => {
    const db = migratedDatabase();
    const before = liveText(db);
    db.exec(MIGRATION);
    expect(liveText(db)).toEqual(before);
  });

  it("has none in the layout source either", () => {
    expect(JSON.stringify([LAYOUT_PAGES, LAYOUT_NAVIGATION, buildVisitorPages()])).not.toContain("—");
  });
});

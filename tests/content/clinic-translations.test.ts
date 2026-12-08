import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { pageDocSchema, type PageDoc } from "../../shared/blocks";

const TRANSLATED = ["ar", "es", "fr", "ht"].flatMap((lang) => [`${lang}/free-clinic`, `${lang}/freeclinicteam`]);

/** The original import plus every migration through 0009. */
function migratedDatabase() {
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
  for (const name of names.filter((name) => name >= "0005" && name < "0010")) db.exec(readFileSync(`migrations/${name}`, "utf8"));
  return db;
}
const page = (db: DatabaseSync, path: string) =>
  db.prepare("SELECT status, deleted_at, draft_json, published_json FROM pages WHERE path = ?").get(path) as {
    status: string;
    deleted_at: string | null;
    draft_json: string;
    published_json: string;
  };

describe("clinic translations removal (0009)", () => {
  it("archives the translated clinic pages and redirects their addresses to the English pages", () => {
    const db = migratedDatabase();
    for (const path of TRANSLATED) {
      expect(page(db, path), path).toMatchObject({ status: "archived" });
      expect(page(db, path).deleted_at, path).not.toBeNull();
      const english = path.split("/")[1];
      expect(db.prepare("SELECT to_path FROM redirects WHERE from_path = ?").get(`/${path}`), path).toEqual({ to_path: `/${english}` });
    }
    expect(page(db, "free-clinic").deleted_at).toBeNull();
    expect(page(db, "freeclinicteam").deleted_at).toBeNull();
  });

  it("swaps the clinic page's dead language list for an interpreter note and keeps the logo", () => {
    const db = migratedDatabase();
    const row = page(db, "free-clinic");
    for (const json of [row.published_json, row.draft_json]) {
      expect(json).not.toMatch(/select your language|Af-Soomaali|Kreyòl/);
      const doc = pageDocSchema.parse(JSON.parse(json)) as PageDoc;
      const logo = doc.blocks.find((b) => b.id === "b_0006z");
      expect(logo).toMatchObject({ type: "split", heading: "Care in your language", image: { alt: expect.stringMatching(/logo/) } });
      expect(JSON.stringify(logo)).toMatch(/Interpreters are available/);
      expect(JSON.stringify(doc.blocks.find((b) => b.id === "b_00070"))).toMatch(/About Our Clinic/);
    }
  });

  it("can run twice", () => {
    const db = migratedDatabase();
    const before = page(db, "free-clinic").published_json;
    db.exec(readFileSync("migrations/0009_remove_clinic_translations.sql", "utf8"));
    expect(page(db, "free-clinic").published_json).toBe(before);
    expect(db.prepare("SELECT count(*) AS n FROM redirects WHERE from_path = '/es/free-clinic'").get()).toEqual({ n: 1 });
  });
});

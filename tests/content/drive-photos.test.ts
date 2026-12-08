import { existsSync, readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { pageDocSchema, type PageDoc } from "../../shared/blocks";
import { PHOTOS } from "../../shared/site-layout";

// 0010 ran on the live site first; 0011 adds the clinic and meals photos found afterwards
const MIGRATIONS = ["migrations/0010_drive_photos_2026.sql", "migrations/0011_clinic_and_meals_photos.sql"].map((f) => readFileSync(f, "utf8"));

/** The original import plus every migration through 0011; `beforeLast` runs just before 0010. */
function migratedDatabase(beforeLast?: (db: DatabaseSync) => void) {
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
  beforeLast?.(db);
  for (const sql of MIGRATIONS) db.exec(sql);
  return db;
}
const page = (db: DatabaseSync, path: string) => {
  const row = db.prepare("SELECT draft_json, published_json FROM pages WHERE path = ?").get(path) as { draft_json: string; published_json: string };
  return { draft: JSON.parse(row.draft_json) as PageDoc, published: JSON.parse(row.published_json) as PageDoc };
};
const block = (doc: PageDoc, id: string) => doc.blocks.find((b) => b.id === id) as Record<string, unknown> & { image?: unknown; items?: { image?: unknown }[] };

describe("Real photos migrations (0010, 0011)", () => {
  it("puts each new photo in its section, and every photo file exists", () => {
    const db = migratedDatabase();
    for (const which of ["draft", "published"] as const) {
      const home = page(db, "")[which];
      expect(block(home, "home-hero").image).toEqual(PHOTOS.funRun);
      expect(block(home, "home-programs").items!.map((i) => i.image)).toContainEqual(PHOTOS.wellnessWarriors);
      expect(block(home, "home-programs").items!.map((i) => i.image)).toContainEqual(PHOTOS.clinic);
      expect(block(home, "home-programs").items!.map((i) => i.image)).toContainEqual(PHOTOS.meals);
      expect(block(home, "home-climate").image).toEqual(PHOTOS.climateLab);
      expect(block(home, "home-shop").items!.map((i) => i.image)).toContainEqual(PHOTOS.donationSorting);
      expect(block(page(db, "services")[which], "family").image).toEqual(PHOTOS.wellnessWarriors);
      expect(block(page(db, "services")[which], "healthcare").image).toEqual(PHOTOS.clinic);
      expect(block(page(db, "services")[which], "meals").image).toEqual(PHOTOS.meals);
      expect(block(page(db, "shop")[which], "shop-choices").items!.map((i) => i.image)).toContainEqual(PHOTOS.donationSorting);
      expect(block(page(db, "about")[which], "about-awards").image).toEqual(PHOTOS.youthAwards);
      for (const path of ["", "services", "shop", "about"]) expect(() => pageDocSchema.parse(page(db, path)[which]), path).not.toThrow();
    }
    // The About page keeps its mural photo; only the home page repeated the mural strip
    expect(JSON.stringify(block(page(db, "about").published, "about-hero"))).toContain("/static/photos/community.webp");
    for (const p of Object.values(PHOTOS)) if (p.src.startsWith("/static/")) expect(existsSync(`public${p.src}`), p.src).toBe(true);
  });

  it("keeps a photo staff already changed, and an unpublished draft", () => {
    const own = { src: "/media/original/staff-photo", alt: "Staff choice", width: 1200, height: 900 };
    const db = migratedDatabase((db) => {
      db.prepare("UPDATE pages SET published_json = json_set(published_json, '$.blocks[0].image', json(?)) WHERE path = ''").run(JSON.stringify(own));
      db.prepare("UPDATE pages SET has_changes = 1, draft_json = ? WHERE path = 'about'").run(JSON.stringify({ title: "Pending", seo: {}, blocks: [] }));
    });
    expect(block(page(db, "").published, "home-hero").image).toEqual(own);
    expect(page(db, "about").draft.blocks).toEqual([]);
    expect(block(page(db, "about").published, "about-awards").image).toEqual(PHOTOS.youthAwards);
  });

  it("can run twice", () => {
    const db = migratedDatabase();
    const before = ["", "services", "shop", "about"].map((path) => page(db, path));
    for (const sql of MIGRATIONS) db.exec(sql);
    expect(["", "services", "shop", "about"].map((path) => page(db, path))).toEqual(before);
  });
});

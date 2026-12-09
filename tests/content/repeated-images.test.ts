import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { pageDocSchema, type PageDoc } from "../../shared/blocks";

const MIGRATION = readFileSync("migrations/0012_stop_repeated_images.sql", "utf8");
// Old Wix sidebar tiles, by import-bundle key (live data uses the Wix hash; the migration matches both)
const SIDEBAR = ["img_0f2ae0661929814f", "img_7edaa4096cfec1e1", "img_ccd82c6111111dbe", "img_7a8f6cc823b09947", "img_499362cc44e11763", "img_6d043548412b0008", "img_663cb5e8985309d3"];
const STOCK = ["/static/photos/volunteers.webp", "/static/photos/community.webp"];

/** The original import plus every migration before 0012; `before` runs just before 0012. */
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
  for (const name of names.filter((name) => name >= "0005" && name < "0012")) db.exec(readFileSync(`migrations/${name}`, "utf8"));
  before?.(db);
  db.exec(MIGRATION);
  return db;
}
const pages = (db: DatabaseSync) =>
  (db.prepare("SELECT path, has_changes, draft_json, published_json FROM pages WHERE deleted_at IS NULL").all() as Record<string, string>[]).map((r) => ({
    path: r.path,
    draft: JSON.parse(r.draft_json) as PageDoc,
    published: JSON.parse(r.published_json) as PageDoc,
  }));
const page = (db: DatabaseSync, path: string) => pages(db).find((p) => p.path === path)!;
const block = (doc: PageDoc, id: string) => doc.blocks.find((b) => b.id === id) as Record<string, unknown> & { image?: unknown; items?: { image?: unknown }[] };

describe("Repeated images migration (0012)", () => {
  it("removes the old sidebar tiles from every page and keeps the rest of each page", () => {
    const db = migratedDatabase();
    for (const p of pages(db))
      for (const doc of [p.draft, p.published]) {
        for (const key of SIDEBAR) expect(JSON.stringify(doc), p.path).not.toContain(key);
        expect(() => pageDocSchema.parse(doc), p.path).not.toThrow();
      }
    // The partners list keeps its text, and the flyers gallery keeps its real flyers
    expect(JSON.stringify(block(page(db, "partners").published, "b_000dz"))).toContain("Muslim American Family Services");
    expect(page(db, "event-flyers").published.blocks.find((b) => b.type === "gallery")).toBeTruthy();
  });

  it("gives pages without their own photo a text header, and link cards no stock photo", () => {
    const db = migratedDatabase();
    for (const path of ["contacts", "team", "news", "impact", "donate", "volunteer"]) {
      const hero = page(db, path).published.blocks[0] as Record<string, unknown>;
      expect(hero.type, path).toBe("hero");
      expect(hero.image, path).toBeUndefined();
    }
    for (const [path, id] of [
      ["news", "news-explore"],
      ["impact", "impact-explore"],
      ["climatejustice", "climate-next-steps"],
      ["youth", "youth-next-steps"],
      ["youth", "youth-enrollment"],
      ["youth", "youth-family"],
    ])
      for (const item of block(page(db, path).published, id).items!) expect(item.image, `${path} ${id}`).toBeUndefined();
    // Each stock photo now appears at most once per page
    for (const p of pages(db)) for (const src of STOCK) expect(JSON.stringify(p.published).split(src).length - 1, `${p.path} ${src}`).toBeLessThanOrEqual(1);
  });

  it("keeps a header photo staff chose, and an unpublished draft", () => {
    const own = { src: "/media/original/staff-photo", alt: "Staff choice", width: 1200, height: 900 };
    const db = migratedDatabase((db) => {
      db.prepare("UPDATE pages SET published_json = json_set(published_json, '$.blocks[0].image', json(?)) WHERE path = 'news'").run(JSON.stringify(own));
      db.prepare("UPDATE pages SET has_changes = 1, draft_json = ? WHERE path = 'partners'").run(JSON.stringify({ title: "Pending", seo: {}, blocks: [] }));
    });
    expect(page(db, "news").published.blocks[0]).toMatchObject({ image: own });
    expect(page(db, "partners").draft.blocks).toEqual([]);
    expect(JSON.stringify(page(db, "partners").published)).not.toContain(SIDEBAR[4]);
  });

  it("can run twice", () => {
    const db = migratedDatabase();
    const before = pages(db);
    db.exec(MIGRATION);
    expect(pages(db)).toEqual(before);
  });
});

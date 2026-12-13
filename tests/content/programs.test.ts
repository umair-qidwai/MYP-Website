import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { pageDocSchema, type PageDoc } from "../../shared/blocks";
import { getCollection, PROGRAM_CATEGORIES } from "../../shared/collections";
import { entryDocSchema } from "../../shared/collections-schema";
import { LINK_UPDATES, MOVED_PAGES, PROGRAMS, PROGRAMS_CATEGORY_NAV } from "../../shared/programs-content";
import type { NavItem } from "../../shared/settings";

const MIGRATION = readFileSync("migrations/0017_programs.sql", "utf8");

/** The original import plus every migration before 0017; `before` runs just before 0017. */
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
  for (const name of names.filter((name) => name >= "0005" && name < "0017")) db.exec(readFileSync(`migrations/${name}`, "utf8"));
  before?.(db);
  db.exec(MIGRATION);
  return db;
}
const page = (db: DatabaseSync, path: string) => {
  const row = db.prepare("SELECT draft_json, published_json, deleted_at FROM pages WHERE path = ?").get(path) as
    { draft_json: string; published_json: string; deleted_at: string | null } | undefined;
  return row && { draft: JSON.parse(row.draft_json) as PageDoc, published: JSON.parse(row.published_json) as PageDoc, deleted: row.deleted_at };
};
const setting = <T>(db: DatabaseSync, key: string) =>
  JSON.parse((db.prepare("SELECT value_json FROM settings WHERE key = ?").get(key) as { value_json: string }).value_json) as T;
const liveText = (db: DatabaseSync) =>
  db
    .prepare(
      `SELECT 'page:' || path AS k, draft_json || coalesce(published_json, '') AS v FROM pages WHERE deleted_at IS NULL
       UNION ALL SELECT 'entry:' || slug, draft_json || coalesce(published_json, '') FROM entries WHERE deleted_at IS NULL
       UNION ALL SELECT 'setting:' || key, value_json FROM settings`,
    )
    .all() as { k: string; v: string }[];

describe("Programs in one place (0017)", () => {
  it("adds one published, valid entry per program, in order", () => {
    const db = migratedDatabase();
    const rows = db.prepare("SELECT slug, status, published_json FROM entries WHERE collection = 'programs' ORDER BY sort_order").all() as {
      slug: string;
      status: string;
      published_json: string;
    }[];
    expect(rows.map((r) => r.slug)).toEqual(PROGRAMS.map((p) => p.slug));
    const def = getCollection("programs")!;
    for (const r of rows) {
      expect(r.status).toBe("published");
      const doc = entryDocSchema(def).parse(JSON.parse(r.published_json));
      expect(PROGRAM_CATEGORIES).toContain(doc.data.category);
      expect(doc.data.summary).toBeTruthy();
      expect(doc.data.helpUrl).toBeTruthy();
    }
  });

  it("creates the directory and the clinic appointment page, keeping the live appointment form", () => {
    const db = migratedDatabase((db) => {
      // Staff had reworded the form on the Services page
      db.prepare(
        "UPDATE pages SET published_json = json_set(published_json, '$.blocks', json((SELECT json_group_array(json(CASE WHEN json_extract(value, '$.id') = 'clinic-request' THEN json_set(value, '$.intro', 'Edited by staff') ELSE value END)) FROM json_each(published_json, '$.blocks')))) WHERE path = 'services'",
      ).run();
    });
    const directory = page(db, "programs")!;
    expect(directory.published.blocks.find((b) => b.id === "program-directory")).toMatchObject({ type: "collection", collection: "programs", search: true });
    const request = page(db, "programs/hilltop-free-clinic/request")!;
    for (const doc of [directory.draft, directory.published, request.draft, request.published]) expect(() => pageDocSchema.parse(doc)).not.toThrow();
    expect(request.published.blocks.find((b) => b.id === "clinic-request")).toMatchObject({ type: "form", intro: "Edited by staff" });
  });

  it("archives the replaced pages and redirects their addresses", () => {
    const db = migratedDatabase();
    for (const [path, to] of Object.entries(MOVED_PAGES)) {
      expect(page(db, path)?.deleted, path).toBeTruthy();
      expect(db.prepare("SELECT to_path FROM redirects WHERE from_path = ?").get(`/${path}`)).toEqual({ to_path: to });
    }
    const hops = db.prepare(
      `SELECT from_path, to_path FROM redirects WHERE to_path IN (${Object.keys(MOVED_PAGES)
        .map(() => "?")
        .join(",")})`,
    );
    expect(hops.all(...Object.keys(MOVED_PAGES).map((p) => `/${p}`))).toEqual([]);
  });

  it("leaves no link to an old address in live content", () => {
    const db = migratedDatabase();
    for (const { k, v } of liveText(db)) for (const [from] of LINK_UPDATES) expect(v.includes(JSON.stringify(from)), `${k} links to ${from}`).toBe(false);
  });

  it("shows the programs on the home page and lists the categories in the menu", () => {
    const db = migratedDatabase();
    const home = page(db, "")!;
    for (const doc of [home.draft, home.published]) {
      expect(doc.blocks.find((b) => b.id === "home-programs")).toMatchObject({ type: "collection", collection: "programs", limit: 6 });
      expect(() => pageDocSchema.parse(doc)).not.toThrow();
    }
    const nav = setting<{ main: NavItem[] }>(db, "navigation").main;
    expect(nav.find((i) => i.label === "Our Programs")).toEqual(PROGRAMS_CATEGORY_NAV);
    expect(nav.map((i) => i.label)).toEqual(["About Us", "Our Programs", "Café & Catering", "Shop & Rentals", "Get Involved", "Contact Us"]);
    expect(setting<{ buttons: { href: string }[] }>(db, "quickLinks").buttons.map((b) => b.href)).toContain("/programs");
  });

  it("keeps a program staff already created, and can run twice", () => {
    const db = migratedDatabase((db) =>
      db
        .prepare(
          "INSERT INTO entries (id, collection, slug, title, status, draft_json, created_at, updated_at) VALUES ('mine', 'programs', 'my-pathways', 'Pathways (staff)', 'draft', '{}', 'x', 'x')",
        )
        .run(),
    );
    expect(db.prepare("SELECT title FROM entries WHERE slug = 'my-pathways'").get()).toEqual({ title: "Pathways (staff)" });
    const before = liveText(db);
    db.exec(MIGRATION);
    expect(liveText(db)).toEqual(before);
  });

  it("uses no em dashes in program text", () => {
    expect(MIGRATION.includes("—")).toBe(false);
  });
});

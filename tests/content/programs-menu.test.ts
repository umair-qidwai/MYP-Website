import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { PROGRAMS, PROGRAMS_CATEGORY_NAV, PROGRAMS_NAV } from "../../shared/programs-content";
import type { NavItem } from "../../shared/settings";

const NAME = "0020_programs_menu_lists_programs.sql";
const MIGRATION = readFileSync(`migrations/${NAME}`, "utf8");

/** The original import plus every migration before 0020; `before` runs just before 0020. */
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
  for (const name of names.filter((name) => name >= "0005" && name < NAME)) db.exec(readFileSync(`migrations/${name}`, "utf8"));
  before?.(db);
  db.exec(MIGRATION);
  return db;
}
const navigation = (db: DatabaseSync) =>
  (JSON.parse((db.prepare("SELECT value_json FROM settings WHERE key = 'navigation'").get() as { value_json: string }).value_json) as { main: NavItem[] })
    .main;
const programsItem = (db: DatabaseSync) => navigation(db).find((i) => i.href === "/programs");

describe('"Our Programs" lists the programs (0020)', () => {
  it("replaces the categories with a link to each program, matching the source", () => {
    let before: NavItem[] = [];
    const db = migratedDatabase((db) => {
      before = navigation(db);
      expect(before.find((i) => i.href === "/programs")).toEqual(PROGRAMS_CATEGORY_NAV);
    });
    expect(programsItem(db)).toEqual(PROGRAMS_NAV);
    expect(PROGRAMS_NAV.children).toHaveLength(PROGRAMS.length);
    // Every other menu item is untouched
    expect(navigation(db).filter((i) => i.href !== "/programs")).toEqual(before.filter((i) => i.href !== "/programs"));
  });

  it("uses the live titles, leaves out unpublished and deleted programs, and includes ones staff added", () => {
    const db = migratedDatabase((db) => {
      db.exec(`UPDATE entries SET published_json = json_set(published_json, '$.title', 'Free Clinic') WHERE slug = 'hilltop-free-clinic'`);
      db.exec(`UPDATE entries SET status = 'draft' WHERE slug = 'my-pathways'`);
      db.exec(`UPDATE entries SET deleted_at = '2026-12-01' WHERE slug = 'wellness-parents'`);
      db.exec(`INSERT INTO entries (id, collection, slug, title, status, sort_order, draft_json, published_json, has_changes, created_at, updated_at)
        VALUES ('program_new', 'programs', 'new-program', 'New Program', 'published', 99, '{"title":"New Program","data":{}}', '{"title":"New Program","data":{}}', 0, '2026-12-01', '2026-12-01')`);
    });
    const links = programsItem(db)!.children;
    expect(links).toContainEqual({ label: "Free Clinic", href: "/programs/hilltop-free-clinic" });
    expect(links.map((l) => l.href)).not.toContain("/programs/my-pathways");
    expect(links.map((l) => l.href)).not.toContain("/programs/wellness-parents");
    expect(links.at(-1)).toEqual({ label: "New Program", href: "/programs/new-program" });
  });

  it("backs up the menu first and can run twice", () => {
    const db = migratedDatabase();
    const backups = db.prepare("SELECT data_json FROM revisions WHERE entity_type = 'setting' AND entity_id = 'navigation' ORDER BY id DESC").all() as {
      data_json: string;
    }[];
    expect((JSON.parse(backups[0].data_json) as { main: NavItem[] }).main.find((i) => i.href === "/programs")).toEqual(PROGRAMS_CATEGORY_NAV);
    db.exec(MIGRATION);
    expect(programsItem(db)).toEqual(PROGRAMS_NAV);
  });
});

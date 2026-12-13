import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { pageDocSchema, type PageDoc } from "../../shared/blocks";
import { getCollection } from "../../shared/collections";
import { entryDocSchema } from "../../shared/collections-schema";
import { GET_HELP_PAGE, GET_HELP_SECTIONS, PROGRAMS, VOLUNTEER_PAGE } from "../../shared/programs-content";

const NAME = "0021_get_help_and_volunteer.sql";
const MIGRATION = readFileSync(`migrations/${NAME}`, "utf8");

/** The original import plus every migration before 0021; `before` runs just before 0021. */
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
const page = (db: DatabaseSync, path: string) => {
  const row = db.prepare("SELECT draft_json, published_json, has_changes FROM pages WHERE path = ? AND deleted_at IS NULL").get(path) as
    | { draft_json: string; published_json: string; has_changes: number }
    | undefined;
  return row && { draft: JSON.parse(row.draft_json) as PageDoc, published: JSON.parse(row.published_json) as PageDoc };
};
const helpSections = (db: DatabaseSync) =>
  Object.fromEntries(
    (
      db.prepare("SELECT slug, json_extract(published_json, '$.data.helpSection') AS s FROM entries WHERE collection = 'programs'").all() as {
        slug: string;
        s: string | null;
      }[]
    ).map((r) => [r.slug, r.s]),
  );
const redirect = (db: DatabaseSync, from: string) =>
  (db.prepare("SELECT to_path FROM redirects WHERE from_path = ?").get(from) as { to_path: string } | undefined)?.to_path;
const liveText = (db: DatabaseSync) =>
  (
    db
      .prepare(
        `SELECT draft_json || coalesce(published_json, '') AS v FROM pages WHERE deleted_at IS NULL UNION ALL SELECT value_json FROM settings`,
      )
      .all() as { v: string }[]
  )
    .map((r) => r.v)
    .join("\n");

describe("Get Help and Volunteer filled from Programs (0021)", () => {
  it("puts each service under its need, leaves the youth programs off Get Help, and keeps every entry valid", () => {
    const db = migratedDatabase();
    const sections = helpSections(db);
    for (const { slug } of PROGRAMS) expect(sections[slug], slug).toBe(GET_HELP_SECTIONS[slug] ?? null);
    expect(sections["my-leaders-lab"]).toBeNull();
    const def = getCollection("programs")!;
    for (const r of db.prepare("SELECT draft_json, published_json FROM entries WHERE collection = 'programs'").all() as { draft_json: string; published_json: string }[])
      for (const doc of [r.draft_json, r.published_json]) expect(() => entryDocSchema(def).parse(JSON.parse(doc))).not.toThrow();
  });

  it("creates Get Help and rebuilds Volunteer as views of the programs", () => {
    const db = migratedDatabase();
    for (const [path, source, view] of [
      ["get-help", GET_HELP_PAGE, "help"],
      ["volunteer", VOLUNTEER_PAGE, "volunteer"],
    ] as const) {
      const p = page(db, path)!;
      for (const doc of [p.draft, p.published]) {
        expect(() => pageDocSchema.parse(doc)).not.toThrow();
        expect(doc.blocks.map((b) => b.id)).toEqual(source.blocks.map((b) => b.id));
        expect(doc.blocks.find((b) => b.type === "collection")).toMatchObject({ collection: "programs", show: view });
      }
    }
    // The old hand-written list is gone, along with its typo
    expect(JSON.stringify(page(db, "volunteer")!.published)).not.toContain("helo");
  });

  it("gives Get Help its own address and points the Get Help links at it", () => {
    const db = migratedDatabase();
    expect(redirect(db, "/get-help")).toBeUndefined();
    expect(redirect(db, "/services")).toBe("/get-help");
    const text = liveText(db);
    expect(text).not.toContain('"label":"Get Help","href":"/programs"');
    expect(text).toContain('"label":"Get Help","href":"/get-help"');
  });

  it("keeps a section staff chose, a Volunteer draft with unpublished changes, and a Get Help page that already exists", () => {
    const db = migratedDatabase((db) => {
      db.exec(`UPDATE entries SET published_json = json_set(published_json, '$.data.helpSection', 'Family support') WHERE slug = 'my-pathways'`);
      db.exec(`UPDATE pages SET draft_json = json_set(draft_json, '$.title', 'Volunteer (staff draft)'), has_changes = 1 WHERE path = 'volunteer'`);
      db.exec(`INSERT INTO pages (id, path, title, status, draft_json, published_json, has_changes, created_at, updated_at)
        VALUES ('staff_help', 'get-help', 'Staff Help', 'published', '{"title":"Staff Help","seo":{},"blocks":[]}', '{"title":"Staff Help","seo":{},"blocks":[]}', 0, 'x', 'x')`);
    });
    expect(helpSections(db)["my-pathways"]).toBe("Family support");
    const volunteer = page(db, "volunteer")!;
    expect(volunteer.draft.title).toBe("Volunteer (staff draft)");
    expect(volunteer.published.blocks.map((b) => b.id)).toEqual(VOLUNTEER_PAGE.blocks.map((b) => b.id));
    expect(page(db, "get-help")!.published.title).toBe("Staff Help");
  });

  it("backs up what it replaces and can run twice without undoing later staff edits", () => {
    const db = migratedDatabase();
    const backup = db
      .prepare("SELECT r.data_json FROM revisions r JOIN pages p ON p.id = r.entity_id WHERE p.path = 'volunteer' AND r.action = 'publish' ORDER BY r.id DESC")
      .get() as { data_json: string };
    expect(backup.data_json).toContain("Neighbors Feeding Neighbors");
    db.exec(`UPDATE pages SET published_json = json_set(published_json, '$.blocks[1].heading', 'Staff heading') WHERE path = 'volunteer'`);
    db.exec(MIGRATION);
    expect(page(db, "volunteer")!.published.blocks[1]).toMatchObject({ heading: "Staff heading" });
    expect(db.prepare("SELECT count(*) AS n FROM pages WHERE path IN ('get-help', 'volunteer')").get()).toEqual({ n: 2 });
  });
});

import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { pageDocSchema } from "../../shared/blocks";
import { ABOUT_AWARDS, LAYOUT_NAVIGATION } from "../../shared/site-layout";

const MIGRATION = readFileSync("migrations/0008_about_menu_order_and_awards.sql", "utf8");
const block = (id: string) => ({ id, type: "cta", heading: id, buttons: [] });
const ABOUT_AFTER_0007 = { title: "About", seo: {}, blocks: [block("about-hero"), block("team-profiles"), block("about-jobs")] };

/** A CMS as 0007 left it: Impact in the middle of the About Us menu, and no awards section on the About page. */
function databaseAfter0007({ pendingDraft = false } = {}) {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync("migrations/0001_init.sql", "utf8"));
  const nav = JSON.parse(readFileSync("migrations/0007_mockup_layout.sql", "utf8").match(/VALUES \('navigation', '(.*?)', strftime/)![1]);
  db.prepare("INSERT OR REPLACE INTO settings (key, value_json, updated_at) VALUES ('navigation', ?, '2026-11-28')").run(JSON.stringify(nav));
  const draft = pendingDraft ? { title: "Pending staff edits", seo: {}, blocks: [] } : ABOUT_AFTER_0007;
  db.prepare(
    "INSERT OR REPLACE INTO pages (id, path, title, status, draft_json, published_json, has_changes, created_at, updated_at) VALUES ('p_about', 'about', 'About', 'published', ?, ?, ?, '2026-11-28', '2026-11-28')",
  ).run(JSON.stringify(draft), JSON.stringify(ABOUT_AFTER_0007), pendingDraft ? 1 : 0);
  return { db, before: nav, draft };
}
const navigation = (db: DatabaseSync) => JSON.parse((db.prepare("SELECT value_json FROM settings WHERE key = 'navigation'").get() as { value_json: string }).value_json);
const aboutPage = (db: DatabaseSync) => {
  const row = db.prepare("SELECT draft_json, published_json FROM pages WHERE path = 'about'").get() as { draft_json: string; published_json: string };
  return { draft: JSON.parse(row.draft_json), published: JSON.parse(row.published_json) };
};
const ids = (doc: { blocks: { id: string }[] }) => doc.blocks.map((b) => b.id);

describe("About Us menu and awards section migration (0008)", () => {
  it("adds an awards section above Jobs and a menu item that lands on it, with Impact last", () => {
    const { db, before } = databaseAfter0007();
    db.exec(MIGRATION);
    const nav = navigation(db);
    expect(nav.main[0].children).toEqual(LAYOUT_NAVIGATION.main[0].children);
    expect(nav.main[0].children.at(-1).href).toBe("/impact");
    expect(nav.main.slice(1)).toEqual(before.main.slice(1));

    const { draft, published } = aboutPage(db);
    for (const doc of [draft, published]) {
      expect(ids(doc)).toEqual(["about-hero", "team-profiles", "about-awards", "about-jobs"]);
      // 0008 adds the section with a "photo needed" placeholder; 0010 swaps in the real photo
      expect(doc.blocks[2]).toEqual({ ...ABOUT_AWARDS, image: expect.objectContaining({ src: "/static/placeholders/needed/awards.svg" }) });
      expect(() => pageDocSchema.parse(doc)).not.toThrow();
    }
    // Every About Us link to a section has that section on the page
    for (const child of nav.main[0].children.filter((c: { href: string }) => c.href.startsWith("/about#"))) {
      expect(["section-team-profiles", "section-about-collaborators-b_0001m", ...ids(published).map((id) => `section-${id}`)]).toContain(child.href.split("#")[1]);
    }
  });

  it("can run twice without adding anything again", () => {
    const { db } = databaseAfter0007();
    db.exec(MIGRATION);
    db.exec(MIGRATION);
    expect(navigation(db).main[0].children).toEqual(LAYOUT_NAVIGATION.main[0].children);
    expect(ids(aboutPage(db).published)).toEqual(["about-hero", "team-profiles", "about-awards", "about-jobs"]);
  });

  it("leaves an unpublished staff draft alone but still updates the live page", () => {
    const { db, draft } = databaseAfter0007({ pendingDraft: true });
    db.exec(MIGRATION);
    expect(aboutPage(db).draft).toEqual(draft);
    expect(ids(aboutPage(db).published)).toContain("about-awards");
  });

  it("keeps staff menu edits and does not add a second awards link", () => {
    const { db, before } = databaseAfter0007();
    before.main[0].children.splice(1, 0, { label: "Awards", href: "/awards" }, { label: "Our History", href: "/history" });
    db.prepare("UPDATE settings SET value_json = ? WHERE key = 'navigation'").run(JSON.stringify(before));
    db.exec(MIGRATION);
    expect(navigation(db).main[0].children.map((c: { label: string }) => c.label)).toEqual([
      "Leadership & Board",
      "Awards",
      "Our History",
      "Partners",
      "Jobs",
      "Impact & Reports",
    ]);
  });
});

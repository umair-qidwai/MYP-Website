import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { pageDocSchema, type PageDoc } from "../../shared/blocks";
import { PHOTOS } from "../../shared/site-layout";
import { REMAINING_TEXT_PAGES } from "../../shared/text-pages-content";
import published from "../../shared/text-pages-published.json";

const migrationName = "0018_text_pages_rebuild.sql";
const migration = readFileSync(`migrations/${migrationName}`, "utf8");
const paths = ["issues", "fgm"];
const previousMigrations = readdirSync("migrations")
  .filter((name) => name.endsWith(".sql") && name < migrationName)
  .sort();

// The original Wix import ran after 0004. Later migrations update that data before the pilot runs.
function databaseBeforePilot() {
  const db = new DatabaseSync(":memory:");
  for (const name of previousMigrations.filter((name) => name < "0005")) db.exec(readFileSync(`migrations/${name}`, "utf8"));
  const bundle = JSON.parse(readFileSync("migration/bundle/content.json", "utf8"));
  const media = (value: unknown) => JSON.stringify(value).replaceAll("wix-media:", "/media/original/");
  const insertPage = db.prepare(
    "INSERT OR REPLACE INTO pages (id,path,title,status,draft_json,published_json,has_changes,created_at,updated_at) VALUES (?,?,?,'published',?,?,0,'2026-11-19','2026-11-19')",
  );
  for (const p of bundle.pages) insertPage.run(`original_${p.path}`, p.path, p.doc.title, media(p.doc), media(p.doc));
  const insertSetting = db.prepare("INSERT OR REPLACE INTO settings (key,value_json,updated_at) VALUES (?,?,'2026-11-19')");
  for (const [key, value] of Object.entries(bundle.settings)) insertSetting.run(key, media(value));
  for (const name of previousMigrations.filter((name) => name >= "0005")) db.exec(readFileSync(`migrations/${name}`, "utf8"));
  return db;
}

function databaseBefore(name: string) {
  const db = databaseBeforePilot();
  for (const previous of readdirSync("migrations")
    .filter((file) => file.endsWith(".sql") && file >= migrationName && file < name)
    .sort()) {
    db.exec(readFileSync(`migrations/${previous}`, "utf8"));
  }
  return db;
}

type PageRow = { id: string; draft_json: string; published_json: string; has_changes: number };
const page = (db: DatabaseSync, path: string) => db.prepare("SELECT * FROM pages WHERE path = ?").get(path) as PageRow;

/** Collect destinations (including embeds) and contact details, regardless of which block displays them. */
function linksAndContacts(doc: PageDoc) {
  const found = new Set<string>();
  const visit = (value: unknown, field?: string) => {
    if (typeof value === "string") {
      if (value && field && ["href", "url", "link", "imageLink", "sourceLink", "src"].includes(field)) {
        found.add(value);
        return;
      }
      for (const email of value.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi) ?? []) found.add(email.toLowerCase());
      for (const phone of value.match(/(?<!\d)(?:\+?1[ .-]?)?(?:\(\d{3}\)|\d{3})[ .-]?\d{3}[ .-]?\d{4}(?!\d)/g) ?? []) {
        found.add(phone.replace(/\D/g, "").slice(-10));
      }
      for (const phone of value.match(/\b(?:1-833-510-HELP|988|911|233733)\b/gi) ?? []) found.add(phone.toUpperCase());
    } else if (Array.isArray(value)) {
      value.forEach((item) => visit(item));
    } else if (value && typeof value === "object") {
      for (const [key, child] of Object.entries(value)) visit(child, key);
    }
  };
  visit(doc);
  return [...found].sort();
}

const isSiteMedia = (link: string) => /^\/(?:media\/|static\/photos\/)/.test(link);
const isLegacyMedia = (link: string) => /^https:\/\/[^/]+\.(?:wixstatic|usrfiles|filesusr)\.com\//i.test(link);

it("keeps Wix-hosted media out of the current layout and text-page sources", () => {
  expect(JSON.stringify([PHOTOS, published])).not.toMatch(/https:\/\/[^/"\s]+\.(?:wixstatic|usrfiles|filesusr)\.com\//i);
});

describe("Text page pilot (0018)", () => {
  let db: DatabaseSync;
  beforeEach(() => {
    db = databaseBeforePilot();
  });
  afterEach(() => db.close());

  it.each(paths)("rebuilds /%s with valid blocks and preserves destinations, contacts and forms", (path) => {
    const original = pageDocSchema.parse(JSON.parse(page(db, path).published_json));
    db.exec(migration);
    const row = page(db, path);
    const updated = pageDocSchema.parse(JSON.parse(row.published_json));
    const { blocks: oldBlocks, ...oldMetadata } = original;
    const { blocks: newBlocks, ...newMetadata } = updated;
    expect(newBlocks[0]?.type).toBe("hero");
    expect(newBlocks).not.toEqual(oldBlocks);
    expect(newMetadata).toEqual(oldMetadata);
    expect(row.draft_json).toEqual(row.published_json);
    expect(linksAndContacts(updated).filter((value) => !value.startsWith("#"))).toEqual(linksAndContacts(original));
    expect(newBlocks.filter((block) => block.type === "form")).toEqual(oldBlocks.filter((block) => block.type === "form"));
    expect(row.published_json).not.toContain("—");
  });

  it("preserves pending drafts and backs up both versions of each page", () => {
    db.prepare("UPDATE pages SET draft_json = json_set(draft_json, '$.title', ?), has_changes = 1 WHERE path = 'fgm'").run("Staff draft");
    const originals = paths.map((path) => page(db, path));
    const revisionQuery = db.prepare("SELECT action, data_json FROM revisions WHERE entity_type = 'page' AND entity_id = ? ORDER BY id");
    const revisionCounts = originals.map((row) => revisionQuery.all(row.id).length);
    db.exec(migration);

    const updated = page(db, "fgm");
    expect(updated.has_changes).toBe(1);
    expect(updated.draft_json).toBe(originals[1].draft_json);
    expect(updated.published_json).not.toBe(originals[1].published_json);
    for (const [index, row] of originals.entries()) {
      expect(revisionQuery.all(row.id).slice(revisionCounts[index])).toEqual([
        { action: "save", data_json: row.draft_json },
        { action: "publish", data_json: row.published_json },
      ]);
    }
  });

  it("leaves all other pages, settings and entries unchanged", () => {
    const otherPages = db.prepare("SELECT * FROM pages WHERE path NOT IN ('issues', 'fgm') ORDER BY path");
    const settings = db.prepare("SELECT * FROM settings ORDER BY key");
    const entries = db.prepare("SELECT * FROM entries ORDER BY id");
    const snapshots = [otherPages, settings, entries].map((statement) => statement.all());
    db.exec(migration);
    expect([otherPages, settings, entries].map((statement) => statement.all())).toEqual(snapshots);
  });

  it("skips archived, unpublished and deleted pilot pages", () => {
    const original = page(db, "issues");
    const revisions = db.prepare("SELECT COUNT(*) AS count FROM revisions WHERE entity_type = 'page' AND entity_id = ?");
    const count = revisions.get(original.id);
    const updateStatus = db.prepare("UPDATE pages SET status = ?, deleted_at = ? WHERE path = 'issues'");
    for (const [status, deleted] of [
      ["archived", null],
      ["draft", null],
      ["published", "2026-12-10"],
    ] as const) {
      updateStatus.run(status, deleted);
      const before = page(db, "issues");
      db.exec(migration);
      expect(page(db, "issues")).toEqual(before);
      expect(revisions.get(original.id)).toEqual(count);
    }
  });
});

describe("Remaining text pages (0019)", () => {
  const followupName = "0019_remaining_text_pages.sql";
  const followup = readFileSync(`migrations/${followupName}`, "utf8");
  const followupPaths = REMAINING_TEXT_PAGES.map(({ path }) => path);
  let db: DatabaseSync;

  beforeEach(() => {
    db = databaseBefore(followupName);
  });
  afterEach(() => db.close());

  it("rebuilds all remaining published pages, preserving destinations, media, contacts and forms", () => {
    const originalRows = followupPaths.map((path) => page(db, path));
    db.exec(followup);

    for (const [index, path] of followupPaths.entries()) {
      const currentLocal = pageDocSchema.parse(published[path as keyof typeof published]);
      const original = pageDocSchema.parse(JSON.parse(originalRows[index].published_json));
      const row = page(db, path);
      const updated = pageDocSchema.parse(JSON.parse(row.published_json));
      expect(updated.blocks[0]?.type, path).toBe("hero");
      expect(updated.blocks, path).not.toEqual(original.blocks);
      expect(row.draft_json, path).toBe(row.published_json);
      const { blocks: oldBlocks, ...oldMetadata } = original;
      const { blocks: newBlocks, ...newMetadata } = updated;
      expect(newMetadata, path).toEqual(oldMetadata);
      expect(
        newBlocks.filter((block) => block.type === "form"),
        path,
      ).toEqual(oldBlocks.filter((block) => block.type === "form"));
      expect(
        newBlocks.filter((block) => block.type === "form"),
        path,
      ).toEqual(currentLocal.blocks.filter((block) => block.type === "form"));
      const historicLinks = linksAndContacts(updated);
      const currentLinks = linksAndContacts(currentLocal);
      expect(historicLinks, path).toEqual(expect.arrayContaining(currentLinks.filter((link) => !isSiteMedia(link))));
      // This migration predates the move to Cloudflare. Count the files across both hostings.
      const historicMedia = historicLinks.filter((link) => isSiteMedia(link) || isLegacyMedia(link));
      expect(currentLinks.filter(isSiteMedia), path).toHaveLength(historicMedia.length);
      expect(row.published_json, path).not.toContain("—");
      for (const [index, block] of newBlocks.entries()) {
        if (block.type !== "richText" || block.layout !== "default" || block.doc.content.length <= 3) continue;
        const preceding = newBlocks[index - 1];
        // The public renderer already gives these blocks an image-beside-text layout.
        expect(preceding, `${path} / ${block.id}`).toMatchObject({ type: "image" });
        expect(preceding?.type === "image" && preceding.size !== "full" && !preceding.caption, path).toBe(true);
      }
      const ids = new Set(newBlocks.map((block) => block.id));
      expect(ids.size, path).toBe(newBlocks.length);
      for (const block of newBlocks) {
        if (block.type !== "buttons" || block.label !== "On this page") continue;
        for (const button of block.buttons) expect(ids.has(button.href.replace(/^#section-/, "")), `${path} / ${button.href}`).toBe(true);
      }
    }
    expect(followupPaths).toHaveLength(18);
    expect(new Set(followupPaths)).toEqual(new Set(Object.keys(published)));
  });

  it("keeps staff drafts, records both revisions, and affects only the listed published pages", () => {
    const dirtyPath = "awards";
    db.prepare("UPDATE pages SET draft_json = json_set(draft_json, '$.title', ?), has_changes = 1 WHERE path = ?").run("Staff draft", dirtyPath);
    db.prepare("UPDATE pages SET status = 'archived' WHERE path = 'ppe'").run();
    const refreshed = followupPaths.filter((path) => path !== "ppe");
    const unchangedPages = db.prepare(`SELECT * FROM pages WHERE path NOT IN (${refreshed.map(() => "?").join(",")}) ORDER BY path`);
    const settings = db.prepare("SELECT * FROM settings ORDER BY key");
    const entries = db.prepare("SELECT * FROM entries ORDER BY id");
    const before = refreshed.map((path) => page(db, path));
    const previousRevisionId = db.prepare("SELECT coalesce(max(id), 0) AS id FROM revisions").get() as { id: number };
    const allUnchanged = [unchangedPages.all(...refreshed), settings.all(), entries.all()];
    db.exec(followup);

    const updated = page(db, dirtyPath);
    const original = before[refreshed.indexOf(dirtyPath)];
    expect(updated.has_changes).toBe(1);
    expect(updated.draft_json).toBe(original.draft_json);
    expect(updated.published_json).not.toBe(original.published_json);
    expect([unchangedPages.all(...refreshed), settings.all(), entries.all()]).toEqual(allUnchanged);
    const revisions = db.prepare("SELECT entity_id, action, data_json FROM revisions WHERE id > ? ORDER BY entity_id, action");
    expect(revisions.all(previousRevisionId.id)).toEqual(
      before
        .sort((a, b) => (a.id < b.id ? -1 : 1))
        .flatMap((row) => [
          { entity_id: row.id, action: "publish", data_json: row.published_json },
          { entity_id: row.id, action: "save", data_json: row.draft_json },
        ]),
    );
  });
});

describe("Desktop layout sections (0022)", () => {
  const name = "0022_desktop_layouts.sql";
  const layoutMigration = readFileSync(`migrations/${name}`, "utf8");
  const rebuilt = ["ventures", "donate", "about"];
  let db: DatabaseSync;
  beforeEach(() => {
    db = databaseBefore(name);
  });
  afterEach(() => db.close());

  it("preserves live Ventures images, the recurring donation link, and staff content outside the old sections", () => {
    const custom = { id: "staff-note", type: "statement", text: "A staff note" };
    db.prepare(
      `UPDATE pages SET published_json = json_insert(
        json_set(published_json, '$.blocks[1].image.src', '/media/ventures-cover.png', '$.blocks[1].image.mediaId', 'current-cover'),
        '$.blocks[#]', json(?)
      ), has_changes = 1 WHERE path = 'ventures'`,
    ).run(JSON.stringify(custom));
    const originals = rebuilt.map((path) => page(db, path));
    const cutoff = db.prepare("SELECT MAX(id) AS id FROM revisions").get() as { id: number };
    const otherPages = db.prepare("SELECT * FROM pages WHERE path NOT IN ('ventures', 'donate', 'about') ORDER BY path");
    const otherBefore = otherPages.all();
    db.exec(layoutMigration);

    for (const [index, path] of rebuilt.entries()) {
      const previous = originals[index];
      const current = page(db, path);
      const oldDoc = pageDocSchema.parse(JSON.parse(previous.published_json));
      const doc = pageDocSchema.parse(JSON.parse(current.published_json));
      expect(doc.blocks, path).not.toEqual(oldDoc.blocks);
      expect(linksAndContacts(doc), path).toEqual(expect.arrayContaining(linksAndContacts(oldDoc)));
      expect(current.published_json, path).not.toContain("—");
      expect(current.draft_json, path).toBe(path === "ventures" ? previous.draft_json : current.published_json);
      expect(db.prepare("SELECT action, data_json FROM revisions WHERE entity_id = ? AND id > ? ORDER BY id").all(previous.id, cutoff.id)).toEqual([
        { action: "save", data_json: previous.draft_json },
        { action: "publish", data_json: previous.published_json },
      ]);
    }
    expect(otherPages.all()).toEqual(otherBefore);
    const ventures = pageDocSchema.parse(JSON.parse(page(db, "ventures").published_json));
    expect(ventures.blocks.find((block) => block.id === "venture-levels")).toMatchObject({ type: "cards", columns: 4 });
    expect(ventures.blocks.find((block) => block.id === "venture-presentation")).toMatchObject({
      type: "gallery",
      images: expect.arrayContaining([
        { image: expect.objectContaining({ src: "/media/ventures-cover.png", mediaId: "current-cover" }), caption: expect.any(String) },
      ]),
    });
    expect(JSON.parse(page(db, "ventures").published_json).blocks.at(-1)).toEqual(custom);
    expect(pageDocSchema.parse(JSON.parse(page(db, "about").published_json)).blocks.find((block) => block.id === "about-advisors")).toMatchObject({
      layout: "heading-left",
    });

    const lastRevision = db.prepare("SELECT MAX(id) AS id FROM revisions").get();
    db.exec(layoutMigration);
    expect(db.prepare("SELECT MAX(id) AS id FROM revisions").get()).toEqual(lastRevision);
  });
});

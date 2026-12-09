import { existsSync, readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { pageDocSchema, type PageDoc } from "../../shared/blocks";
import { richToText } from "../../shared/richtext";
import { buildVisitorPages } from "../../shared/visitor-content";
import { buildCommercePages } from "../../shared/site-presentation";

describe("pictures and commerce pages", () => {
  it("uses real local image assets and concise introductions for editable pages", () => {
    for (const [path, page] of Object.entries(buildVisitorPages())) {
      expect(pageDocSchema.safeParse(page).success, path).toBe(true);
      if (["privacy", "terms", "accessibility"].includes(path)) continue;
      expect(page.blocks[0].type, path).toBe("hero");
      if (page.blocks[0].type === "hero") {
        // Pages without a photo of their own get a text header instead of repeating a stock photo
        if (["contacts", "team", "news", "impact", "donate", "volunteer"].includes(path)) expect(page.blocks[0].image, path).toBeUndefined();
        else expect(page.blocks[0].image, path).toBeDefined();
        expect(richToText(page.blocks[0].body).split(/\s+/).length, `${path} introduction`).toBeLessThanOrEqual(12);
      }
      const refs = [...JSON.stringify(page).matchAll(/"src":"(\/static\/[^"?]+)"/g)].map((m) => m[1]);
      for (const ref of refs) expect(existsSync(`public${ref}`), ref).toBe(true);
    }
  });

  it("upgrades an existing CMS while preserving pending drafts and unrelated content", () => {
    const db = new DatabaseSync(":memory:");
    try {
      const names = readdirSync("migrations")
        .filter((name) => name.endsWith(".sql"))
        .sort();
      const bundle = JSON.parse(readFileSync("migration/bundle/content.json", "utf8"));
      for (const name of names.filter((name) => name < "0005")) db.exec(readFileSync(`migrations/${name}`, "utf8"));
      const fakeMedia = (value: unknown) => JSON.stringify(value).replace(/wix-media:/g, "/media/original/");
      const insert = db.prepare(
        "INSERT OR REPLACE INTO pages (id,path,title,status,draft_json,published_json,has_changes,created_at,updated_at) VALUES (?,?,?,'published',?,?,0,'2026-11-19','2026-11-19')",
      );
      for (const p of bundle.pages) insert.run(`original_${p.path}`, p.path, p.doc.title, fakeMedia(p.doc), fakeMedia(p.doc));
      const settings = db.prepare("INSERT OR REPLACE INTO settings (key,value_json,updated_at) VALUES (?,?,'2026-11-19')");
      for (const [key, value] of Object.entries(bundle.settings)) settings.run(key, fakeMedia(value));
      db.exec(readFileSync("migrations/0005_visitor_navigation.sql", "utf8"));
      const draft = JSON.stringify({ title: "Pending staff edits", seo: {}, blocks: [] });
      db.prepare("UPDATE pages SET has_changes = 1, draft_json = ? WHERE path = 'youth'").run(draft);
      const custom = JSON.stringify({
        id: "staff-section",
        type: "richText",
        layout: "default",
        doc: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Staff-added information." }] }] },
      });
      db.prepare("UPDATE pages SET published_json = json_insert(published_json, '$.blocks[#]', json(?)) WHERE path = 'services'").run(custom);
      db.exec(readFileSync("migrations/0006_shop_rentals_and_visuals.sql", "utf8"));
      const rows = db.prepare("SELECT path,draft_json,published_json FROM pages WHERE status = 'published' AND deleted_at IS NULL").all() as {
        path: string;
        draft_json: string;
        published_json: string;
      }[];
      for (const row of rows) {
        const published = pageDocSchema.safeParse(JSON.parse(row.published_json));
        expect(published.success, row.path).toBe(true);
        expect(pageDocSchema.safeParse(JSON.parse(row.draft_json)).success, `${row.path} draft`).toBe(true);
        const doc = JSON.parse(row.published_json) as PageDoc;
        expect(new Set(doc.blocks.map((b) => b.id)).size, `${row.path} IDs`).toBe(doc.blocks.length);
      }
      const nav = JSON.parse((db.prepare("SELECT value_json FROM settings WHERE key = 'navigation'").get() as { value_json: string }).value_json);
      expect(nav.main.map((item: { label: string }) => item.label)).toEqual([
        "About Us",
        "Our Programs",
        "Café & Catering",
        "Shop & Rentals",
        "Get Involved",
        "News & Events",
        "Contact",
      ]);
      for (const [path, expected] of Object.entries(buildCommercePages()))
        expect(JSON.parse(rows.find((row) => row.path === path)!.published_json)).toEqual(pageDocSchema.parse(expected));
      expect(rows.find((row) => row.path === "youth")!.draft_json).toBe(draft);
      const services = JSON.parse(rows.find((row) => row.path === "services")!.published_json) as PageDoc;
      expect(services.blocks.some((b) => b.id === "staff-section")).toBe(true);
      const details = services.blocks.find((b) => b.id === "service-details");
      expect(details?.type).toBe("accordion");
      if (details?.type === "accordion") expect(richToText(details.items[0].doc)).toContain("first visit");
      const previous = db
        .prepare("SELECT data_json FROM revisions WHERE entity_id = 'original_services' AND action = 'publish' ORDER BY id DESC LIMIT 1")
        .get() as { data_json: string };
      expect(JSON.parse(previous.data_json).blocks.some((b: { id: string }) => b.id === "staff-section")).toBe(true);
    } finally {
      db.close();
    }
  });
});

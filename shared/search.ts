/**
 * Site search: the Worker turns every published page, section, event, article, report and program into a small
 * list of searchable items; the browser downloads that list once and matches as the visitor types.
 */
import type { Block, PageDoc } from "./blocks";
import { getCollection } from "./collections";
import { richToText, type RichDoc, type RichNode } from "./richtext";
import type { NavItem } from "./settings";
import { slugify } from "./slug";
import type { PublicEntry } from "./types";

export type SearchKind = "page" | "section" | "event" | "article" | "news" | "report" | "file" | "program";

/** One thing a visitor can land on. Short keys keep the downloaded list small. */
export type SearchItem = {
  /** Title */
  t: string;
  /** Where it goes: a site path (with an optional #section), a file, or an outside link */
  u: string;
  /** What it is / where it sits, shown under the title ("Hilltop Free Clinic", "Event · March 2024") */
  c: string;
  k: SearchKind;
  /** Text to search and to quote from */
  b?: string;
  /** Extra words that find it as well as its title does, never shown (a program's keywords: "groceries, food bank") */
  x?: string;
  /** Ranking weight: menu pages above old pages, upcoming events above past ones */
  w?: number;
};

export type SearchSource = {
  pages: { path: string; doc: PageDoc }[];
  entries: PublicEntry[];
  navigation: NavItem[];
  programs?: { name: string; href: string }[];
  /** Today, YYYY-MM-DD: events from this day on rank higher */
  today?: string;
};

const BODY_MAX = 900;
const PAGE_BODY_MAX = 1400;

const clean = (s: string | undefined | null): string => (s ?? "").replace(/\s+/g, " ").trim();
const cut = (s: string, max: number) => (s.length > max ? s.slice(0, max).replace(/\s\S*$/, "") : s);
const join = (...parts: (string | undefined | null)[]) => clean(parts.filter(Boolean).join(" "));
const docText = (doc: RichDoc | undefined) => clean(richToText(doc));

/** Old Wix copies and one-off registration pages: still findable, but below the pages in the menu. */
const LEGACY_PATH = /^(copy-of-|old-)|(^|-)(registraion|registration)(-|$)|^register-|-\d{4}$|conference201\d|^event-/;

const plainNodes = (nodes: RichNode[] = []): string => nodes.map((n) => (n.type === "text" ? n.text : "content" in n ? plainNodes(n.content) : "")).join("");

/** A rich-text document split at its headings: text before the first heading, then one part per heading. */
function splitAtHeadings(doc: RichDoc | undefined) {
  const lead: RichNode[] = [];
  const parts: { heading: string; id: string; nodes: RichNode[] }[] = [];
  for (const n of doc?.content ?? []) {
    if (n.type === "heading" && n.attrs.level < 4) {
      const heading = clean(plainNodes(n.content));
      if (heading) {
        parts.push({ heading, id: slugify(heading), nodes: [] });
        continue;
      }
    }
    (parts.length ? parts[parts.length - 1].nodes : lead).push(n);
  }
  return { lead: docText({ type: "doc", content: lead }), parts: parts.map((p) => ({ ...p, text: docText({ type: "doc", content: p.nodes }) })) };
}

const monthYear = (date: string | null | undefined) => {
  if (!date || !/^\d{4}-\d{2}/.test(date)) return "";
  const d = new Date(`${date.slice(0, 10)}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
};

/** "DONATE TO SAVE LIVES & FAMILIES" (old pages) → "Donate To Save Lives & Families"; "FGM" stays. */
const tidyTitle = (t: string) => {
  const s = clean(t);
  return /[A-Z]{4,}/.test(s) && s === s.toUpperCase() && s.includes(" ") ? titleCase(s) : s;
};

const titleCase = (label: string) =>
  label !== label.toUpperCase()
    ? label
    : label
        .split(" ")
        .map((w) => (["MY", "USA", "MYP"].includes(w) ? w : w.charAt(0) + w.slice(1).toLowerCase()))
        .join(" ");

/** Builds the list the browser searches. Pages and entries must already be published and visible. */
export function buildSearchIndex(src: SearchSource): SearchItem[] {
  const out: SearchItem[] = [];
  // Menu position of each page: "/youth" → "Our Programs"; top-level pages rank highest
  const menu = new Map<string, { group: string; weight: number }>();
  for (const n of src.navigation) {
    const top = n.href.split("#")[0];
    if (top.startsWith("/") && !menu.has(top)) menu.set(top, { group: titleCase(n.label), weight: 1.6 });
    for (const c of n.children) {
      const p = c.href.split("#")[0];
      if (p.startsWith("/") && !menu.has(p)) menu.set(p, { group: titleCase(n.label), weight: 1.4 });
    }
  }

  for (const { path, doc } of src.pages) {
    const href = `/${path}`;
    const inMenu = menu.get(href);
    const weight = path === "" ? 1.2 : (inMenu?.weight ?? (LEGACY_PATH.test(path) ? 0.55 : 1));
    const title = tidyTitle(doc.title) || "Home";
    const pageTitle = path === "" ? "Home" : title;
    const at = (anchor: string) => `${href === "/" ? "/" : href}#${anchor}`;
    const sectionWeight = weight * 0.9;
    const pageBody: string[] = [doc.intro ?? "", doc.seo?.description ?? ""];
    const section = (t: string | undefined, anchor: string, body: string, k: SearchKind = "section") => {
      const name = tidyTitle(t ?? "");
      if (!name) return false;
      out.push({ t: name, u: at(anchor), c: pageTitle, k, b: cut(clean(body), BODY_MAX) || undefined, w: sectionWeight });
      return true;
    };

    for (const b of doc.blocks) {
      if (b.hidden) continue;
      const anchor = `section-${b.id}`;
      switch (b.type) {
        case "hero":
          pageBody.push(b.eyebrow ?? "", b.heading, docText(b.body));
          break;
        case "richText": {
          const { lead, parts } = splitAtHeadings(b.doc);
          pageBody.push(lead);
          for (const p of parts) if (p.id) section(p.heading, p.id, p.text);
          break;
        }
        case "statement":
        case "quote":
          pageBody.push(b.text);
          break;
        case "cta":
          pageBody.push(b.heading, b.text ?? "");
          break;
        case "image":
          pageBody.push(b.caption ?? "");
          break;
        case "split":
          if (!section(b.heading, anchor, join(b.eyebrow, docText(b.doc)))) pageBody.push(docText(b.doc));
          break;
        case "cards":
          section(b.heading, anchor, join(b.eyebrow, b.intro, ...b.items.map((it) => it.title)));
          for (const it of b.items) section(it.title, anchor, join(it.text, b.heading));
          break;
        case "options":
          section(b.heading, anchor, join(b.eyebrow, b.intro));
          b.items.forEach((it, i) => section(it.title, `option-${b.id}-${i}`, join(it.eyebrow, docText(it.doc), ...it.buttons.map((x) => x.label), b.heading)));
          break;
        case "catalog":
          section(b.heading, anchor, join(b.intro, b.note, ...new Set(b.items.map((it) => it.category))));
          for (const it of b.items) section(it.title, anchor, join(it.category, it.meta, it.price, it.badge, it.text, b.heading));
          break;
        case "stats":
          if (!section(b.heading, anchor, join(b.eyebrow, ...b.items.map((it) => `${it.value} ${it.label}`))))
            pageBody.push(...b.items.map((it) => `${it.value} ${it.label}`));
          break;
        case "accordion":
          section(b.heading, anchor, b.items.map((it) => it.title).join(" "));
          for (const it of b.items) section(it.title, anchor, docText(it.doc));
          break;
        case "timeline":
          section(b.heading, anchor, b.items.map((it) => join(it.date, it.title, it.text)).join(" "));
          break;
        case "downloads":
          section(b.heading, anchor, b.items.map((it) => it.title).join(" "));
          for (const it of b.items) {
            const url = it.file?.url || it.url;
            if (url) out.push({ t: clean(it.title), u: url, c: pageTitle, k: "file", b: cut(clean(it.description), BODY_MAX) || undefined, w: sectionWeight });
          }
          break;
        case "form":
          section(b.title, anchor, join(b.intro, ...b.fields.map((f) => f.label)));
          break;
        case "gallery":
        case "programs":
        case "social":
        case "video":
        case "collection":
          section(b.heading, anchor, "");
          break;
        case "embed":
          section(b.title, anchor, "");
          break;
        case "buttons":
          break;
        default:
          exhaustive(b);
      }
    }
    out.push({
      t: pageTitle,
      u: href,
      c: inMenu && inMenu.group.toLowerCase() !== pageTitle.toLowerCase() ? inMenu.group : "Page",
      k: "page",
      b: cut(clean(pageBody.join(" ")), PAGE_BODY_MAX) || undefined,
      w: weight,
    });
  }

  for (const e of src.entries) {
    const def = getCollection(e.collection);
    const d = e.data as Record<string, unknown>;
    const str = (key: string) => (typeof d[key] === "string" ? (d[key] as string) : "");
    const body = cut(join(str("summary"), str("location"), str("outlet"), str("author"), str("tags"), docText(d.body as RichDoc | undefined)), BODY_MAX);
    const when = monthYear(e.date);
    if (e.collection === "events" && def?.publicPath) {
      const upcoming = !!src.today && !!e.date && e.date.slice(0, 10) >= src.today;
      out.push({
        t: clean(e.title),
        u: `/${def.publicPath}/${e.slug}`,
        c: upcoming ? `Upcoming event · ${when}` : when ? `Event · ${when}` : "Event",
        k: "event",
        b: body || undefined,
        w: upcoming ? 1.3 : 0.75,
      });
    } else if (e.collection === "articles" && def?.publicPath) {
      out.push({ t: clean(e.title), u: `/${def.publicPath}/${e.slug}`, c: when ? `Blog · ${when}` : "Blog", k: "article", b: body || undefined, w: 0.9 });
    } else if (e.collection === "news") {
      const url = str("url");
      if (url)
        out.push({ t: clean(e.title), u: url, c: [str("outlet") || "In the news", when].filter(Boolean).join(" · "), k: "news", b: body || undefined, w: 0.8 });
    } else if (e.collection === "reports") {
      const file = d.file as { url?: string } | undefined;
      const url = file?.url || str("url");
      if (url)
        out.push({
          t: clean(e.title),
          u: url,
          c: [str("category") || "Report", str("year")].filter(Boolean).join(" · "),
          k: "report",
          b: body || undefined,
          w: 0.95,
        });
    } else if (e.collection === "programs") {
      const richText = (key: string) => docText(d[key] as RichDoc | undefined);
      out.push({
        t: clean(e.title),
        u: `/${def?.publicPath ?? "programs"}/${e.slug}`,
        c: str("category") || "Program",
        k: "program",
        b: cut(join(str("summary"), str("audience"), str("schedule"), str("location"), str("cost"), richText("body"), richText("faq")), BODY_MAX) || undefined,
        x: clean(join(str("keywords").replace(/,/g, " "), str("category"))) || undefined,
        w: 1.5,
      });
    } else if (def?.publicPath) {
      // Any other collection with its own pages
      out.push({ t: clean(e.title), u: `/${def.publicPath}/${e.slug}`, c: def.singular, k: "page", b: body || undefined, w: 1 });
    }
  }

  // Site settings › Programs, unless the program already has its own page in the list
  const listed = new Set(out.map((it) => it.u));
  for (const p of src.programs ?? [])
    if (p.name && p.href && !listed.has(p.href)) out.push({ t: clean(p.name), u: p.href, c: "Program", k: "program", w: 1.3 });

  // The same place reached twice (a program and its page): keep the first, most descriptive one
  const seen = new Set<string>();
  return out.filter((it) => {
    const key = `${it.u}|${it.t.toLowerCase()}`;
    if (!it.t || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function exhaustive(b: never): void {
  void (b as Block);
}

// ── Matching (runs in the browser) ───────────────────────────────────────────

/** Lowercase, accents removed, punctuation as spaces: "Café & Catering" → "cafe and catering". */
export const normalize = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Everyday words people type, and the words the site uses for the same thing. */
const RELATED: Record<string, string[]> = {
  food: ["pantry", "groceries", "grocery", "meal", "meals", "market", "soup"],
  hungry: ["food", "pantry", "meal"],
  groceries: ["pantry", "food", "market"],
  clinic: ["health", "medical", "doctor", "healthcare"],
  doctor: ["clinic", "medical", "health"],
  medical: ["clinic", "health", "healthcare"],
  health: ["clinic", "medical", "healthcare", "wellness"],
  job: ["jobs", "employment", "career", "careers", "hiring", "workforce"],
  work: ["jobs", "employment", "career"],
  youth: ["teen", "teens", "kids", "leaders", "young"],
  kids: ["youth", "children", "child"],
  mental: ["wellness", "counseling", "helpline"],
  counseling: ["mental", "wellness", "helpline"],
  donate: ["donation", "donations", "give", "giving", "zakat", "drop"],
  give: ["donate", "donation", "giving"],
  clothes: ["clothing", "clothes", "drop off", "donations"],
  clothing: ["clothes"],
  volunteer: ["volunteering", "volunteers", "get involved"],
  help: ["get help", "services", "helpline", "support"],
  rent: ["rentals", "rental", "event rentals"],
  shop: ["store", "shop"],
  coffee: ["cafe", "catering"],
  cafe: ["catering", "coffee"],
  contact: ["contact us", "phone", "email", "address"],
};

/** "jobs" → "job", "families" → "family": so a typed plural finds the singular. */
export const stem = (w: string) =>
  w.length > 4 && w.endsWith("ies")
    ? w.slice(0, -3) + "y"
    : w.length > 4 && w.endsWith("es")
      ? w.slice(0, -2)
      : w.length > 3 && w.endsWith("s") && !w.endsWith("ss")
        ? w.slice(0, -1)
        : w;

type Prepared = SearchItem & { nt: string; nc: string; nb: string; nx: string };
export type PreparedIndex = Prepared[];

export const prepareIndex = (items: SearchItem[]): PreparedIndex =>
  items.map((it) => ({ ...it, nt: ` ${normalize(it.t)} `, nc: ` ${normalize(it.c)} `, nb: ` ${normalize(it.b ?? "")} `, nx: ` ${normalize(it.x ?? "")} ` }));

export type SearchResult = { item: SearchItem; score: number; snippet?: string };

/** How well one word matches one field: whole word > start of a word > anywhere. */
function wordScore(field: string, w: string): number {
  if (field.includes(` ${w} `)) return 1;
  if (field.includes(` ${w}`)) return 0.8;
  return w.length >= 4 && field.includes(w) ? 0.4 : 0;
}

const best1 = (field: string, forms: string[]) => Math.max(...forms.map((f) => wordScore(field, f)));

function termScore(it: Prepared, term: string): number {
  // A typed word, its singular ("jobs" → "job"), then the related words, at a discount
  const forms = [...new Set([term, stem(term)])];
  const fields = [10 * best1(it.nt, forms), 8 * best1(it.nx, forms), 3 * best1(it.nc, forms), 2 * best1(it.nb, forms)];
  let best = Math.max(...fields);
  // The strongest match counts in full; matching in more places (keywords, category and text) breaks ties
  if (best > 0) return best + 0.2 * (fields.reduce((a, b) => a + b, 0) - best);
  for (const f of forms)
    for (const r of RELATED[f] ?? []) best = Math.max(best, 0.6 * Math.max(10 * wordScore(it.nt, r), 8 * wordScore(it.nx, r), 2 * wordScore(it.nb, r)));
  return best;
}

/** A short quote from the text around the first word that matched. */
function snippetFor(text: string | undefined, terms: string[]): string | undefined {
  if (!text) return undefined;
  // Same length as `text` (accents dropped letter by letter), so positions found here index into it
  const lower = text
    .split("")
    .map(
      (ch) =>
        ch
          .normalize("NFKD")
          .replace(/[\u0300-\u036f]/g, "")
          .charAt(0) || ch,
    )
    .join("")
    .toLowerCase();
  let at = -1;
  for (const t of terms) {
    const m = new RegExp(`\\b${escapeRe(stem(t))}`).exec(lower);
    if (m && (at < 0 || m.index < at)) at = m.index;
  }
  if (at < 0) return undefined;
  const start = Math.max(0, text.lastIndexOf(" ", Math.max(0, at - 40)) + 1);
  let s = text.slice(start, start + 140);
  if (start + 140 < text.length) s = s.replace(/\s\S*$/, "") + "…";
  return (start > 0 ? "…" : "") + s;
}

export const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Words of a query, as matched: normalized, with very common words dropped. */
export function queryTerms(query: string): string[] {
  const STOP = new Set(["a", "an", "the", "and", "or", "of", "for", "to", "in", "on", "at", "my", "i", "is", "me", "do", "how", "where", "can"]);
  const words = normalize(query).split(" ").filter(Boolean);
  const kept = words.filter((w) => !STOP.has(w));
  return kept.length ? kept : words;
}

/** Best matches for `query`, at most `limit`, never more than two from the same page. */
export function searchIndex(index: PreparedIndex, query: string, limit = 8): SearchResult[] {
  const terms = queryTerms(query);
  if (!terms.length) return [];
  const phrase = ` ${terms.join(" ")}`;
  const scored: SearchResult[] = [];
  for (const it of index) {
    let total = 0;
    let bodyOnly = true;
    let ok = true;
    for (const t of terms) {
      const s = termScore(it, t);
      if (!s) {
        ok = false;
        break;
      }
      if (s > 2) bodyOnly = false;
      total += s;
    }
    if (!ok) continue;
    if (terms.length > 1 && it.nt.includes(phrase)) total += 8;
    if (it.nt.trim() === terms.join(" ")) total += 6;
    if (it.k === "page") total += 1; // a whole page beats one of its sections on an equal match
    const score = total * (it.w ?? 1);
    scored.push({ item: it, score, snippet: bodyOnly ? snippetFor(it.b, terms) : undefined });
  }
  scored.sort((a, b) => b.score - a.score || a.item.t.length - b.item.t.length);
  const perPage = new Map<string, number>();
  const titles = new Set<string>();
  const urls = new Set<string>();
  const out: SearchResult[] = [];
  for (const r of scored) {
    // One "Hilltop Free Clinic" is enough, even if three pages have a section by that name
    const title = normalize(r.item.t);
    const page = r.item.u.split("#")[0];
    const n = perPage.get(page) ?? 0;
    if (n >= 2 || titles.has(title) || urls.has(r.item.u)) continue;
    perPage.set(page, n + 1);
    titles.add(title);
    urls.add(r.item.u);
    const { item } = r;
    out.push({ ...r, item: { t: item.t, u: item.u, c: item.c, k: item.k, b: item.b } });
    if (out.length >= limit) break;
  }
  return out;
}

import { Link } from "react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ImageRef } from "@shared/blocks";
import { getCollection } from "@shared/collections";
import type { RichDoc, RichNode } from "@shared/richtext";
import type { PublicEntry } from "@shared/types";
import { Img } from "../components/Img";
import { RichText } from "../components/RichText";
import { EditorialText, needsDesktopLayout } from "../components/EditorialText";
import { Reveal } from "../components/Reveal";
import { Button } from "../components/Button";
import { fmtDate } from "../blocks/Collection";
import { ProgramView } from "./ProgramView";

export function EntryView({ collection, entry, related }: { collection: string; entry: PublicEntry; related: PublicEntry[] }) {
  if (collection === "programs") return <ProgramView entry={entry} related={related} />;
  return <GenericEntry collection={collection} entry={entry} related={related} />;
}

/** The article import used runs of spaces for some paragraph breaks. Keep inline links and marks. */
function articleParagraphs(body: RichDoc | undefined): RichDoc | undefined {
  const paragraph = body?.content[0];
  if (body?.content.length !== 1 || paragraph?.type !== "paragraph") return body;
  const groups: RichNode[][] = [[]];
  for (const node of paragraph.content ?? []) {
    if (node.type !== "text") {
      groups[groups.length - 1].push(node);
      continue;
    }
    const parts = node.text.split(/ {3,}/);
    for (const [index, text] of parts.entries()) {
      if (index) groups.push([]);
      if (text) groups[groups.length - 1].push({ ...node, text });
    }
  }
  if (groups.length === 1) return body;
  return { type: "doc", content: groups.filter((content) => content.length).map((content) => ({ ...paragraph, content })) };
}

function GenericEntry({ collection, entry, related }: { collection: string; entry: PublicEntry; related: PublicEntry[] }) {
  const def = getCollection(collection);
  const d = entry.data;
  const image = d.image as ImageRef | undefined;
  const back = def?.publicPath ? `/${def.publicPath}` : "/";
  const isEvent = collection === "events";
  const isArticle = collection === "articles";
  const body = d.body as RichDoc | undefined;
  const prose = isArticle ? articleParagraphs(body) : body;
  const editorial = prose && needsDesktopLayout(prose);
  const meta = [
    d.date ? fmtDate(d.date) : null,
    d.time ? String(d.time) : null,
    d.location ? String(d.location) : null,
    d.price ? String(d.price) : null,
    !isEvent && d.author ? String(d.author) : null,
  ].filter(Boolean) as string[];

  return (
    <article>
      <header className={`page-header ${isArticle ? "" : "text-center"}`} style={{ animation: "fade-up .9s var(--ease-out-expo) both" }}>
        <div className="wrap">
          <Link to={back} className="inline-flex items-center gap-0.5 text-[0.875rem] text-brand hover:underline">
            <ChevronLeft className="size-4" aria-hidden /> {isEvent ? "All events" : (def?.label ?? "Back")}
          </Link>
          <h1 className={`display page-title mt-4 text-ink ${isArticle ? "max-w-4xl" : "mx-auto max-w-3xl"}`}>{entry.title}</h1>
          {meta.length > 0 && <p className="mt-5 text-[1.0625rem] text-muted">{meta.join(" · ")}</p>}
        </div>
      </header>

      {image && !isArticle && (
        <Reveal className="mx-auto mt-10 max-w-3xl px-[var(--gutter)] md:mt-12">
          <Img image={image} priority sizes="(min-width: 1024px) 64rem, 100vw" className="w-full rounded-[28px]" />
        </Reveal>
      )}

      {(Boolean(d.summary) || Boolean(body) || Boolean(d.registerUrl) || (image && isArticle)) && (
        <div className={`${isArticle || editorial ? "wrap" : "wrap-text"} ${isArticle ? "py-10 md:py-14" : "py-14 md:py-20"}`}>
          {image && isArticle && (
            <Reveal className="mb-8 max-w-3xl">
              <Img image={image} priority sizes="(min-width: 1024px) 48rem, 100vw" className="w-full rounded-[28px]" />
            </Reveal>
          )}
          {d.summary ? <p className="lede mb-8 max-w-2xl !text-ink">{String(d.summary)}</p> : null}
          {editorial ? <EditorialText doc={prose} /> : <RichText doc={prose} className="prose-myp max-w-[80ch]" />}
          {d.registerUrl ? <Button href={String(d.registerUrl)} label={String(d.registerLabel || "Register")} className="mt-8" /> : null}
        </div>
      )}

      {related.length > 0 && def?.publicPath && (
        <section className="mt-12 bg-mist py-20 md:py-24" aria-labelledby="related-h">
          <div className="wrap">
            <div className="mb-10 flex items-end justify-between gap-6">
              <h2 id="related-h" className="headline text-[clamp(1.75rem,3.5vw,2.5rem)]">
                More {def.label.toLowerCase()}
              </h2>
              <Link to={back} className="hidden items-center gap-0.5 text-[0.9375rem] text-brand hover:underline sm:inline-flex">
                View all <ChevronRight className="size-4" aria-hidden />
              </Link>
            </div>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.slice(0, 3).map((r) => {
                const im = r.data.image as ImageRef | undefined;
                return (
                  <li key={r.id}>
                    <Link to={`/${def.publicPath}/${r.slug}`} className="group block">
                      <div className="aspect-[4/3] overflow-hidden rounded-[20px] bg-white">
                        {im && <Img image={im} sizes="30vw" fit="contain" className="transition-transform duration-700 group-hover:scale-[1.02]" />}
                      </div>
                      <h3 className="mt-4 text-[1.0625rem] font-semibold leading-snug tracking-[-0.015em] group-hover:text-brand">{r.title}</h3>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}
    </article>
  );
}

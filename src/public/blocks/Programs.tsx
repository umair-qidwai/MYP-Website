import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Briefcase, ChevronRight, HeartHandshake, Leaf, Search, ShoppingBasket, Stethoscope, Users, type LucideIcon } from "lucide-react";
import type { BlockOf, ImageRef } from "@shared/blocks";
import { categorySlug, PROGRAM_CATEGORIES } from "@shared/collections";
import { richToText, type RichDoc } from "@shared/richtext";
import type { PublicEntry } from "@shared/types";
import { Img } from "../components/Img";
import { Reveal } from "../components/Reveal";
import { SmartLink } from "../components/SmartLink";

/** An icon for each program category, used where a program has no photo and in its page's quick facts. */
export const CATEGORY_ICON: Record<string, LucideIcon> = {
  Food: ShoppingBasket,
  Healthcare: Stethoscope,
  Youth: Users,
  Families: HeartHandshake,
  "Jobs & English": Briefcase,
  Environment: Leaf,
};

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
export const programHref = (e: PublicEntry) => `/programs/${e.slug}`;

/** Everything a visitor might type to find a program, lower-cased. */
function searchText(e: PublicEntry): string {
  const d = e.data;
  return [e.title, d.category, d.summary, d.keywords, d.audience, d.access, d.schedule, d.location, richToText(d.body as RichDoc | undefined)]
    .map((v) => (typeof v === "string" ? v : ""))
    .join(" ")
    .toLowerCase();
}

/** Programs as cards: photo, category, name, one or two sentences and how to start. */
export function ProgramCards({ items, columns = 3 }: { items: PublicEntry[]; columns?: 2 | 3 }) {
  return (
    <ul className={`grid gap-5 sm:grid-cols-2 ${columns === 3 ? "lg:grid-cols-3" : ""}`}>
      {items.map((e, i) => {
        const image = e.data.image as ImageRef | undefined;
        const category = str(e.data.category);
        const Icon = CATEGORY_ICON[category] ?? Users;
        const access = str(e.data.access);
        return (
          <Reveal as="li" key={e.id} delay={(i % columns) * 0.05}>
            <Link
              to={programHref(e)}
              className="group flex h-full flex-col overflow-hidden rounded-[24px] bg-mist transition-shadow duration-300 hover:shadow-[0_14px_40px_-18px_rgb(0_0_0/0.3)]"
            >
              <div className="aspect-[16/10] overflow-hidden bg-brand-soft">
                {image ? (
                  <Img
                    image={image}
                    alt=""
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                    fit="cover"
                    className="transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="grid h-full place-items-center">
                    <Icon aria-hidden className="size-12 text-brand/60" strokeWidth={1.5} />
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                {category && <p className="eyebrow mb-1.5 text-brand">{category}</p>}
                <h3 className="text-[1.25rem] font-semibold leading-snug tracking-[-0.02em] text-ink group-hover:text-brand">{e.title}</h3>
                {str(e.data.summary) && <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-2">{str(e.data.summary)}</p>}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
                  {access ? (
                    <span className="rounded-full bg-white px-3 py-1 text-[0.8125rem] font-medium text-ink-2 ring-1 ring-black/10">{access}</span>
                  ) : (
                    <span />
                  )}
                  <span className="inline-flex items-center gap-0.5 text-[0.9375rem] font-medium text-brand">
                    Learn more <ChevronRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          </Reveal>
        );
      })}
    </ul>
  );
}

/**
 * The program directory: a search box and category filters over every program. The chosen category lives in the
 * address (/programs?category=youth), so the menu can link straight to a filtered list and visitors can share it.
 */
export function ProgramDirectory({ block, entries }: { block: BlockOf<"collection">; entries: PublicEntry[] }) {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(() => params.get("q") ?? "");
  const used = new Set(entries.map((e) => str(e.data.category)));
  const categories = [
    ...PROGRAM_CATEGORIES.filter((c) => used.has(c)),
    ...[...used].filter((c) => c && !(PROGRAM_CATEGORIES as readonly string[]).includes(c)),
  ];
  const category = categories.find((c) => categorySlug(c) === params.get("category")) ?? "";
  const indexed = useMemo(() => entries.map((e) => ({ e, text: searchText(e) })), [entries]);
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matching = indexed.filter(({ e, text }) => (!category || str(e.data.category) === category) && words.every((w) => text.includes(w))).map((x) => x.e);

  const choose = (value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set("category", categorySlug(value));
    else next.delete("category");
    setParams(next, { replace: true, preventScrollReset: true });
  };

  return (
    <>
      <div className="mb-10 rounded-[24px] bg-mist p-5 sm:p-6">
        <label htmlFor={`search-${block.id}`} className="mb-2 block text-base font-medium text-ink">
          Search programs
        </label>
        <div className="relative">
          <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            id={`search-${block.id}`}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try groceries, doctor, jobs, teens or parents"
            className="min-h-12 w-full rounded-xl border border-hairline bg-white pl-11 pr-4 text-base text-ink placeholder:text-muted"
          />
        </div>
        {categories.length > 1 && (
          <div role="group" aria-label="Filter by category" className="mt-4 flex flex-wrap gap-2">
            {["", ...categories].map((value) => (
              <button
                key={value || "all"}
                type="button"
                aria-pressed={category === value}
                onClick={() => choose(value)}
                className={`min-h-11 rounded-full px-4 py-2 text-sm font-medium transition-colors ${category === value ? "bg-brand text-white" : "bg-white text-ink hover:bg-brand-soft"}`}
              >
                {value || "All programs"}
              </button>
            ))}
          </div>
        )}
        <p role="status" className="mt-4 text-sm text-ink-2">
          {matching.length} {matching.length === 1 ? "program" : "programs"}
          {category ? ` in ${category}` : ""}
        </p>
      </div>
      {matching.length > 0 ? (
        <ProgramCards items={matching} />
      ) : (
        <div className="mx-auto max-w-xl text-center">
          <p className="text-[1.0625rem] text-ink-2">No programs match {query.trim() ? `“${query.trim()}”` : "this filter"}.</p>
          <p className="mt-2 text-base text-muted">
            Try another word,{" "}
            <button
              type="button"
              className="font-medium text-brand underline"
              onClick={() => {
                setQuery("");
                choose("");
              }}
            >
              show all programs
            </button>{" "}
            or{" "}
            <SmartLink href="/contacts" className="font-medium text-brand underline">
              contact our team
            </SmartLink>{" "}
            and we will help you find the right one.
          </p>
        </div>
      )}
    </>
  );
}

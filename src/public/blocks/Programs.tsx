import { useMemo, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import {
  Armchair,
  Briefcase,
  ChevronRight,
  Clock,
  DoorOpen,
  HandCoins,
  HandHeart,
  HeartHandshake,
  Leaf,
  MapPin,
  Search,
  ShoppingBasket,
  Stethoscope,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { BlockOf, ImageRef } from "@shared/blocks";
import { categorySlug, GET_HELP_NEEDS, PROGRAM_CATEGORIES } from "@shared/collections";
import { richToText, type RichDoc } from "@shared/richtext";
import type { PublicEntry } from "@shared/types";
import { Button } from "../components/Button";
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

/** An icon for each need on the Get Help page. */
const NEED_ICON: Record<string, LucideIcon> = {
  Food: ShoppingBasket,
  Healthcare: Stethoscope,
  "Jobs & English": Briefcase,
  "Household goods": Armchair,
  "Family support": HeartHandshake,
};

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
export const programHref = (e: PublicEntry) => `/programs/${e.slug}`;

/** "3275 Sullivant Ave., Columbus" gets a map link; "Confirmed with your appointment" doesn't. */
export const isAddress = (s: string) => /\d+\s+\S+/.test(s);
export const mapLink = (s: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s)}`;

/** One labelled fact with an icon: a program's "When", "Where" and so on. */
export function Fact({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3.5">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-brand">
        <Icon aria-hidden className="size-[1.125rem]" strokeWidth={1.8} />
      </span>
      <div className="min-w-0">
        <dt className="text-[0.8125rem] font-medium uppercase tracking-[0.06em] text-muted">{label}</dt>
        <dd className="mt-1 break-words text-[1rem] leading-snug text-ink">{children}</dd>
      </div>
    </div>
  );
}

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

/**
 * Get Help: the programs that are services, grouped by the need they answer (each program's "Get Help section"), with
 * what someone needs to know before they go. Needs with no programs are left out; programs with no section are not shown.
 */
export function ProgramsByNeed({ entries }: { entries: PublicEntry[] }) {
  const used = new Set(entries.map((e) => str(e.data.helpSection)).filter(Boolean));
  const needs = [...GET_HELP_NEEDS.filter((n) => used.has(n)), ...[...used].filter((n) => !(GET_HELP_NEEDS as readonly string[]).includes(n))];
  if (!needs.length) return <p className="text-center text-muted">Nothing here yet.</p>;
  const programsFor = (need: string) => entries.filter((e) => str(e.data.helpSection) === need);
  return (
    <>
      <nav aria-label="Jump to a need" className="mb-14">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {needs.map((need) => {
            const Icon = NEED_ICON[need] ?? HeartHandshake;
            const count = programsFor(need).length;
            return (
              <li key={need}>
                <a
                  href={`#need-${categorySlug(need)}`}
                  className="flex h-full flex-col items-start gap-3 rounded-[20px] bg-mist p-5 transition-colors hover:bg-brand-soft"
                >
                  <Icon aria-hidden className="size-7 text-brand" strokeWidth={1.6} />
                  <span className="text-[1.0625rem] font-semibold leading-snug text-ink">{need}</span>
                  <span className="text-[0.8125rem] text-muted">
                    {count} {count === 1 ? "program" : "programs"}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="space-y-14">
        {needs.map((need) => {
          const Icon = NEED_ICON[need] ?? HeartHandshake;
          return (
            <section key={need} id={`need-${categorySlug(need)}`} aria-labelledby={`need-${categorySlug(need)}-h`} className="scroll-mt-28">
              <h3 id={`need-${categorySlug(need)}-h`} className="headline mb-6 flex items-center gap-3 text-[clamp(1.375rem,2.4vw,1.75rem)] text-ink">
                <Icon aria-hidden className="size-7 text-brand" strokeWidth={1.6} />
                {need}
              </h3>
              <ul className="grid gap-5">
                {programsFor(need).map((e) => (
                  <HelpCard key={e.id} entry={e} />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}

function HelpCard({ entry: e }: { entry: PublicEntry }) {
  const [summary, schedule, location, access, cost, helpText, helpUrl] = [
    e.data.summary,
    e.data.schedule,
    e.data.location,
    e.data.access,
    e.data.cost,
    e.data.helpText,
    e.data.helpUrl,
  ].map(str);
  const facts = [
    schedule && (
      <Fact key="when" icon={Clock} label="When">
        {schedule}
      </Fact>
    ),
    location && (
      <Fact key="where" icon={MapPin} label="Where">
        {location}
        {isAddress(location) && (
          <>
            {" "}
            <SmartLink href={mapLink(location)} className="whitespace-nowrap font-medium text-brand hover:underline">
              Get directions
            </SmartLink>
          </>
        )}
      </Fact>
    ),
    access && (
      <Fact key="how" icon={DoorOpen} label="How to start">
        {access}
      </Fact>
    ),
    cost && (
      <Fact key="cost" icon={HandCoins} label="Cost">
        {cost}
      </Fact>
    ),
  ].filter(Boolean);
  return (
    <Reveal as="li">
      <article className="rounded-[24px] bg-mist p-6 sm:p-8">
        <h4 className="text-[1.25rem] font-semibold leading-snug tracking-[-0.02em] text-ink">
          <Link to={programHref(e)} className="hover:text-brand">
            {e.title}
          </Link>
        </h4>
        {summary && <p className="mt-2 max-w-3xl text-[1rem] leading-relaxed text-ink-2">{summary}</p>}
        {facts.length > 0 && <dl className="mt-6 grid gap-5 sm:grid-cols-2">{facts}</dl>}
        {helpText && <p className="mt-6 max-w-3xl text-[0.9375rem] leading-relaxed text-ink-2">{helpText}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {helpUrl && <Button href={helpUrl} label={str(e.data.helpLabel) || "Get help"} />}
          <Button href={programHref(e)} label="Program details" style="secondary" className="!bg-white ring-1 ring-black/5 hover:!bg-brand-soft" />
        </div>
      </article>
    </Reveal>
  );
}

/** Volunteer: every program with a volunteer sign-up link, in directory order, with what volunteers do there. */
export function VolunteerPrograms({ entries }: { entries: PublicEntry[] }) {
  const items = entries.filter((e) => str(e.data.volunteerUrl));
  if (!items.length) return <p className="text-center text-muted">Nothing here yet.</p>;
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((e, i) => {
        const category = str(e.data.category);
        return (
          <Reveal as="li" key={e.id} delay={(i % 3) * 0.05} className="flex">
            <article className="flex w-full flex-col rounded-[24px] bg-mist p-6 sm:p-7">
              <HandHeart aria-hidden className="size-7 text-brand" strokeWidth={1.6} />
              {category && <p className="eyebrow mt-4 text-brand">{category}</p>}
              <h3 className="mt-1.5 text-[1.25rem] font-semibold leading-snug tracking-[-0.02em] text-ink">
                <Link to={programHref(e)} className="hover:text-brand">
                  {e.title}
                </Link>
              </h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-2">
                {str(e.data.volunteerText) || "Give your time and help this program reach more neighbors."}
              </p>
              <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-6">
                <Button href={str(e.data.volunteerUrl)} label="Volunteer sign-up" />
                <Button href={programHref(e)} label="About the program" style="link" />
              </div>
            </article>
          </Reveal>
        );
      })}
    </ul>
  );
}

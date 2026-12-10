import type { ReactNode } from "react";
import { Link } from "react-router";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  DoorOpen,
  HandCoins,
  HandHeart,
  Mail,
  MapPin,
  Phone,
  Tag,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { ImageRef } from "@shared/blocks";
import type { RichDoc, RichNode } from "@shared/richtext";
import type { PublicEntry } from "@shared/types";
import { Img } from "../components/Img";
import { RichText } from "../components/RichText";
import { Reveal } from "../components/Reveal";
import { Button } from "../components/Button";
import { SmartLink } from "../components/SmartLink";
import { CATEGORY_ICON, ProgramCards } from "../blocks/Programs";

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const hasText = (doc: unknown) => !!(doc as RichDoc | undefined)?.content?.some((n) => n.type !== "paragraph" || (n.content?.length ?? 0) > 0);
/** "3275 Sullivant Ave., Columbus" gets a map link; "Confirmed with your appointment" doesn't. */
const isAddress = (s: string) => /\d+\s+\S+/.test(s);
const mapLink = (s: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s)}`;

/** Splits "Common questions" into question/answer pairs: each heading is a question, what follows is its answer. */
function faqItems(doc: RichDoc | undefined): { intro: RichNode[]; items: { q: string; a: RichNode[] }[] } {
  const intro: RichNode[] = [];
  const items: { q: string; a: RichNode[] }[] = [];
  for (const node of doc?.content ?? []) {
    if (node.type === "heading") {
      const q = (node.content ?? []).map((n) => (n.type === "text" ? n.text : "")).join("");
      if (q.trim()) items.push({ q, a: [] });
    } else if (items.length) items[items.length - 1].a.push(node);
    else intro.push(node);
  }
  return { intro, items };
}

function Fact({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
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

function ActionCard({
  icon: Icon,
  title,
  text,
  href,
  label,
  primary,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  href: string;
  label: string;
  primary?: boolean;
}) {
  return (
    <Reveal as="li" className="flex">
      <div className={`flex w-full flex-col rounded-[24px] p-6 sm:p-7 ${primary ? "bg-brand text-white" : "bg-mist"}`}>
        <Icon aria-hidden className={`size-7 ${primary ? "text-white/80" : "text-brand"}`} strokeWidth={1.6} />
        <h3 className={`mt-4 text-[1.25rem] font-semibold tracking-[-0.02em] ${primary ? "text-white" : "text-ink"}`}>{title}</h3>
        {text && <p className={`mt-2 text-[0.9375rem] leading-relaxed ${primary ? "text-white/85" : "text-ink-2"}`}>{text}</p>}
        <div className="mt-auto pt-6">
          <Button
            href={href}
            label={label}
            style={primary ? "primary" : "secondary"}
            tone={primary ? "dark" : undefined}
            className={primary ? "" : "!bg-white ring-1 ring-black/5 hover:!bg-brand-soft"}
          />
        </div>
      </div>
    </Reveal>
  );
}

/** One program's page: the same template for every program, with any empty part left out. */
export function ProgramView({ entry, related }: { entry: PublicEntry; related: PublicEntry[] }) {
  const d = entry.data;
  const image = d.image as ImageRef | undefined;
  const category = str(d.category);
  const CategoryIcon = CATEGORY_ICON[category] ?? Tag;
  const joins = category === "Youth" || category === "Families"; // programs people join, rather than services they use
  const [summary, audience, cost, access, schedule, location, phone, email] = [
    d.summary,
    d.audience,
    d.cost,
    d.access,
    d.schedule,
    d.location,
    d.phone,
    d.email,
  ].map(str);
  const helpUrl = str(d.helpUrl);
  const helpText = str(d.helpText);
  const volunteerUrl = str(d.volunteerUrl);
  const faq = faqItems(d.faq as RichDoc | undefined);
  const more = [...related.filter((r) => str(r.data.category) === category), ...related.filter((r) => str(r.data.category) !== category)].slice(0, 3);

  const facts = [
    audience && (
      <Fact key="who" icon={UserRound} label="Who it’s for">
        {audience}
      </Fact>
    ),
    cost && (
      <Fact key="cost" icon={HandCoins} label="Cost">
        {cost}
      </Fact>
    ),
    access && (
      <Fact key="how" icon={DoorOpen} label="How to start">
        {access}
      </Fact>
    ),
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
    (phone || email) && (
      <Fact key="contact" icon={phone ? Phone : Mail} label="Contact">
        {phone && (
          <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="block font-medium text-brand hover:underline">
            {phone}
          </a>
        )}
        {email && (
          <a href={`mailto:${email}`} className="block font-medium text-brand hover:underline">
            {email}
          </a>
        )}
      </Fact>
    ),
  ].filter(Boolean);

  return (
    <article>
      <header className="pt-28 sm:pt-32 lg:pt-36" style={{ animation: "fade-up .9s var(--ease-out-expo) both" }}>
        <div className={`wrap grid items-center gap-10 ${image ? "lg:grid-cols-[1fr_1.05fr] lg:gap-16" : ""}`}>
          <div className={image ? "" : "mx-auto max-w-3xl text-center"}>
            <Link to="/programs" className="inline-flex items-center gap-0.5 text-[0.875rem] text-brand hover:underline">
              <ChevronLeft className="size-4" aria-hidden /> All programs
            </Link>
            {category && <p className="eyebrow mt-6 text-brand">{category}</p>}
            <h1 className="display mt-2 text-[clamp(2.25rem,5vw,3.5rem)] text-ink">{entry.title}</h1>
            {summary && <p className={`lede mt-5 max-w-xl ${image ? "" : "mx-auto"}`}>{summary}</p>}
            <div className={`mt-8 flex flex-wrap items-center gap-3 ${image ? "" : "justify-center"}`}>
              {helpUrl && <Button href={helpUrl} label={str(d.helpLabel) || (joins ? "Join" : "Get help")} />}
              {volunteerUrl && <Button href="#take-part" label="Volunteer" style="secondary" />}
              <Button href="#take-part" label={str(d.donateLabel) || "Donate"} style="secondary" />
            </div>
          </div>
          {image && (
            <div className="overflow-hidden rounded-[28px] bg-mist">
              <Img image={image} priority sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3] w-full object-cover" />
            </div>
          )}
        </div>
      </header>

      {facts.length > 0 && (
        <section aria-label="Quick facts" className="wrap mt-12 md:mt-16">
          <dl className="grid gap-6 rounded-[28px] bg-brand-soft p-6 sm:grid-cols-2 sm:p-8 lg:grid-cols-3">{facts}</dl>
        </section>
      )}

      <section id="take-part" aria-labelledby="take-part-h" className="wrap scroll-mt-28 py-14 md:py-20">
        <h2 id="take-part-h" className="headline mb-8 text-center text-[clamp(1.625rem,2.8vw,2.25rem)] text-ink md:mb-10">
          Ways to take part
        </h2>
        <ul className="grid gap-5 md:grid-cols-3">
          {(helpUrl || helpText) && (
            <ActionCard
              primary
              icon={CategoryIcon}
              title={joins ? "Join" : "Get help"}
              text={helpText}
              href={helpUrl || "/contacts"}
              label={str(d.helpLabel) || (helpUrl ? (joins ? "Join" : "Get help") : "Contact our team")}
            />
          )}
          {volunteerUrl && (
            <ActionCard
              icon={HandHeart}
              title="Volunteer"
              text={str(d.volunteerText) || "Give your time and help this program reach more neighbors."}
              href={volunteerUrl}
              label="Volunteer sign-up"
            />
          )}
          <ActionCard
            icon={HandCoins}
            title={str(d.donateLabel) || "Donate"}
            text={str(d.donateText) || "Your gift keeps this program running for the families who rely on it."}
            href={str(d.donateUrl) || "/donate"}
            label={str(d.donateLabel) || "Donate"}
          />
        </ul>
      </section>

      {hasText(d.body) && (
        <section aria-labelledby="about-h" className="wrap-text pb-14 md:pb-20">
          <h2 id="about-h" className="headline mb-6 text-[clamp(1.5rem,2.6vw,2.125rem)] text-ink">
            About {entry.title}
          </h2>
          <RichText doc={d.body as RichDoc} className="prose-myp" />
        </section>
      )}

      {(faq.items.length > 0 || faq.intro.length > 0) && (
        <section aria-labelledby="faq-h" className="wrap-text pb-14 md:pb-20">
          <h2 id="faq-h" className="headline mb-8 text-[clamp(1.5rem,2.6vw,2.125rem)] text-ink">
            Common questions
          </h2>
          {faq.intro.length > 0 && <RichText doc={{ type: "doc", content: faq.intro }} className="prose-myp mb-6" />}
          {faq.items.length > 0 && (
            <div className="border-t border-hairline">
              {faq.items.map((it, i) => (
                <details key={i} className="group border-b border-hairline [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left text-[1.0625rem] font-medium text-ink">
                    {it.q}
                    <ChevronDown aria-hidden className="size-5 shrink-0 text-muted transition-transform duration-300 group-open:rotate-180" />
                  </summary>
                  <div className="pb-6">
                    <RichText doc={{ type: "doc", content: it.a }} className="prose-myp" />
                  </div>
                </details>
              ))}
            </div>
          )}
        </section>
      )}

      {more.length > 0 && (
        <section className="bg-mist py-16 md:py-24" aria-labelledby="more-programs-h">
          <div className="wrap">
            <div className="mb-10 flex items-end justify-between gap-6">
              <h2 id="more-programs-h" className="headline text-[clamp(1.75rem,3.5vw,2.5rem)]">
                More programs
              </h2>
              <Link to="/programs" className="inline-flex items-center gap-0.5 text-[0.9375rem] text-brand hover:underline">
                All programs <ChevronRight className="size-4" aria-hidden />
              </Link>
            </div>
            <div className="[&_a]:bg-white">
              <ProgramCards items={more} />
            </div>
          </div>
        </section>
      )}
    </article>
  );
}

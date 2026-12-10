import { useRef } from "react";
import { m, useReducedMotion, useScroll, useTransform } from "motion/react";
import type { BlockOf } from "@shared/blocks";
import { RichText } from "../components/RichText";
import { ButtonRow } from "../components/Button";
import { Img } from "../components/Img";
import { MuralRibbon } from "../components/MuralRibbon";
import { SiteSearch } from "../components/SiteSearch";

/** Sets `words` in the brand colour wherever they first appear in `text`. */
function Highlighted({ text, words }: { text: string; words: string }) {
  const at = text.indexOf(words);
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <span className="text-brand">{words}</span>
      {text.slice(at + words.length)}
    </>
  );
}

/**
 * "Protect. Educate. Empower Our Youth." → the words chosen in the editor are set in the brand colour (by default,
 * the last sentence). On the large home header the last sentence starts its own line and is not broken.
 */
function Headline({ text, highlight, keepLastLine }: { text: string; highlight?: string; keepLastLine?: boolean }) {
  const parts = text.match(/[^.!?]+[.!?]+\s*/g);
  const words = highlight?.trim();
  if (!parts || parts.length < 2) return words ? <Highlighted text={text} words={words} /> : <>{text}</>;
  const last = parts.pop()!.trim();
  const lead = parts.join("");
  const lastLine = words ? <Highlighted text={last} words={words} /> : <span className="text-brand">{last}</span>;
  return (
    <>
      {words ? <Highlighted text={lead} words={words} /> : lead}
      {keepLastLine ? <span className="sm:block sm:whitespace-nowrap">{lastLine}</span> : lastLine}
    </>
  );
}

/**
 * Page-opening section. With a photo: headline, one-line mission and buttons beside the photo (which
 * keeps its own proportions), then the mural band. Without: a centred headline.
 */
export function HeroBlock({ block, search }: { block: BlockOf<"hero">; search?: boolean }) {
  const reduce = useReducedMotion();
  const frame = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: frame, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-24, 24]);
  const ratio = block.image?.width && block.image?.height ? block.image.width / block.image.height : 4 / 3;
  const withImage = !!block.image && block.variant !== "plain";
  const compact = !!block.compact;
  const enter = (delay: number) => ({ animation: reduce ? undefined : `fade-up 1s var(--ease-out-expo) ${delay}s both` });

  if (!withImage) {
    return (
      <section className="pb-12 pt-32 text-center sm:pt-36 lg:pt-40" aria-labelledby="hero-title">
        <div className="wrap" style={enter(0)}>
          {block.eyebrow && <p className="mb-3 text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-brand">{block.eyebrow}</p>}
          <h1 id="hero-title" className="display mx-auto max-w-3xl text-[clamp(2rem,4vw,3rem)] text-ink">
            <Headline text={block.heading} highlight={block.highlight} />
          </h1>
          <RichText doc={block.body} className="lede mx-auto mt-5 max-w-xl [&_p+p]:mt-3" />
          <ButtonRow buttons={block.buttons} align="center" className="mt-8" />
          {search && <SiteSearch className="mx-auto mt-10 text-left" />}
        </div>
      </section>
    );
  }

  return (
    <section className={`overflow-x-clip pt-28 sm:pt-32 lg:pt-36 ${compact ? "pb-6 sm:pb-10" : ""}`} aria-labelledby="hero-title">
      <div className="wrap grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          <div style={enter(0)}>
            {block.eyebrow && <p className="mb-4 text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-brand">{block.eyebrow}</p>}
            <h1 id="hero-title" className={`display text-ink ${compact ? "text-[clamp(2rem,3.6vw,2.875rem)]" : "text-[clamp(2.25rem,4.6vw,3.75rem)]"}`}>
              <Headline text={block.heading} highlight={block.highlight} keepLastLine={!compact} />
            </h1>
          </div>
          <div style={enter(0.12)}>
            <RichText doc={block.body} className={`${compact ? "mt-4 max-w-lg text-lg leading-relaxed text-ink-2" : "lede mt-6 max-w-xl"} [&_p+p]:mt-3`} />
            <ButtonRow buttons={block.buttons} className="mt-8" />
          </div>
          {search && (
            <div className="relative z-20" style={enter(0.18)}>
              <SiteSearch className="mt-10" />
            </div>
          )}
        </div>
        <div ref={frame} style={enter(0.2)}>
          <m.div
            style={{ y: compact ? 0 : y, aspectRatio: compact ? "16 / 10" : String(ratio) }}
            className={`overflow-hidden rounded-[28px] bg-mist ${compact ? "max-h-[22rem]" : "shadow-[0_40px_80px_-40px_rgb(40_20_70/0.45)]"}`}
          >
            <Img image={block.image!} priority sizes="(min-width: 1024px) 40rem, 100vw" fit="cover" />
          </m.div>
        </div>
      </div>
      {!compact && <MuralRibbon className="mt-16 sm:mt-24" />}
    </section>
  );
}

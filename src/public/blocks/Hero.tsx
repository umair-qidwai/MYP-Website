import { useRef, type ReactNode } from "react";
import { m, useReducedMotion, useScroll, useTransform } from "motion/react";
import type { BlockOf, ImageRef } from "@shared/blocks";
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
 * the last sentence). On the home hero the last sentence starts its own line on wider screens.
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

function HeroPhoto({ image, decorated, animation }: { image: ImageRef; decorated: boolean; animation?: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: frame, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-24, 24]);
  return (
    <div ref={frame} style={{ animation }}>
      <m.div style={{ y: decorated && animation ? y : 0 }} className={`hero-photo ${decorated ? "shadow-[0_40px_80px_-40px_rgb(40_20_70/0.45)]" : ""}`}>
        <Img image={image} priority sizes="(min-width: 1024px) 40rem, 100vw" fit="cover" />
      </m.div>
    </div>
  );
}

/** Page-opening headline, introduction and buttons, with a photo when provided. */
export function HeroBlock({ block, home = false, aside, children }: { block: BlockOf<"hero">; home?: boolean; aside?: ReactNode; children?: ReactNode }) {
  const reduce = useReducedMotion();
  const image = block.variant === "plain" ? undefined : block.image;
  const decorated = !aside && !block.compact;
  const enter = (delay: number) => ({ animation: reduce ? undefined : `fade-up 1s var(--ease-out-expo) ${delay}s both` });

  if (!image && !aside) {
    const splitIntro = !home && (block.body?.content.filter((node) => node.type === "paragraph" && node.content?.length).length ?? 0) > 1;
    return (
      <section className={`page-header pb-6 sm:pb-10 ${splitIntro ? "" : "text-center"}`} aria-labelledby="hero-title">
        <div className={`wrap ${splitIntro ? "section-split" : ""}`} style={enter(0)}>
          <div>
            {block.eyebrow && <p className="mb-3 text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-brand">{block.eyebrow}</p>}
            <h1 id="hero-title" className={`display page-title max-w-3xl text-ink ${splitIntro ? "" : "mx-auto"}`}>
              <Headline text={block.heading} highlight={block.highlight} />
            </h1>
          </div>
          <div>
            <RichText doc={block.body} className={`lede [&_p+p]:mt-3 ${splitIntro ? "" : "mx-auto mt-5 max-w-xl"}`} />
            <ButtonRow buttons={block.buttons} align={splitIntro ? "start" : "center"} className="mt-8" />
            {home && <SiteSearch className="mx-auto mt-6 text-left" />}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={`page-header overflow-x-clip ${aside ? "max-sm:pt-24" : decorated ? "" : "pb-6 sm:pb-10"}`} aria-labelledby="hero-title">
      <div className={`wrap ${aside ? "donation-hero" : `grid items-center lg:grid-cols-[1fr_1.1fr] lg:gap-16 ${home ? "gap-8" : "gap-10"}`}`}>
        <div>
          <div style={enter(0)}>
            {block.eyebrow && <p className="mb-4 text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-brand">{block.eyebrow}</p>}
            <h1 id="hero-title" className="display page-title text-ink">
              <Headline text={block.heading} highlight={block.highlight} keepLastLine={home && decorated} />
            </h1>
          </div>
          <div style={enter(0.12)}>
            <RichText doc={block.body} className="mt-4 max-w-lg text-lg leading-relaxed text-ink-2 [&_p+p]:mt-3" />
            <ButtonRow buttons={block.buttons} className={home ? "mt-6" : "mt-8"} />
          </div>
          {children}
          {home && (
            <div className="relative z-20" style={enter(0.18)}>
              <SiteSearch className="mt-6" />
            </div>
          )}
        </div>
        {aside ?? (image && <HeroPhoto image={image} decorated={decorated} animation={enter(0.2).animation} />)}
      </div>
      {decorated && <MuralRibbon className="mt-12 sm:mt-16" />}
    </section>
  );
}

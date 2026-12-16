import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ExternalLink, Play } from "lucide-react";
import type { BlockOf } from "@shared/blocks";
import { embedFallbackUrl, ZEFFY_ORIGIN } from "@shared/embeds";
import { Section } from "./Content";

/** YouTube facade: a poster image until the visitor presses play (faster pages, no tracking until then). */
// Sharpest first (1280×720); not every video has it, so fall back to 640×480, then 480×360
const POSTERS = ["maxresdefault", "sddefault", "hqdefault"];

function LiteYouTube({ url, title }: { url: string; title: string }) {
  const [on, setOn] = useState(false);
  const [poster, setPoster] = useState(0);
  const next = () => setPoster((p) => Math.min(p + 1, POSTERS.length - 1));
  const u = new URL(url);
  const id = u.pathname.match(/\/embed\/([^/?]+)/)?.[1] ?? "";
  const isList = id === "videoseries";
  const src = `${url}${url.includes("?") ? "&" : "?"}autoplay=1&rel=0`;
  if (on || isList) {
    return (
      <iframe
        src={isList && !on ? url : src}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        loading="lazy"
        className="absolute inset-0 h-full w-full"
      />
    );
  }
  return (
    <button type="button" onClick={() => setOn(true)} className="group absolute inset-0 h-full w-full" aria-label={`Play video: ${title}`}>
      <img
        src={`https://i.ytimg.com/vi/${id}/${POSTERS[poster]}.jpg`}
        onError={next}
        // A missing size comes back as a 120×90 grey placeholder rather than an error
        onLoad={(e) => e.currentTarget.naturalWidth <= 120 && next()}
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/10 to-transparent" />
      <span className="absolute left-1/2 top-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-xl backdrop-blur transition-transform duration-500 group-hover:scale-105">
        <Play className="ml-1 size-7 fill-current" aria-hidden />
      </span>
      <span className="absolute bottom-5 left-5 right-5 text-left font-semibold text-paper">{title}</span>
    </button>
  );
}

/**
 * Bloomerang sign-up widget, isolated in a sandboxed iframe with an opaque origin:
 * its third-party script can't read this site's cookies or call the CMS API.
 */
function Bloomerang({ url, title }: { url: string; title: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(420);
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow) return;
      const h = Number((e.data as { mypEmbedHeight?: number })?.mypEmbedHeight);
      if (h > 50 && h < 5000) setHeight(Math.ceil(h) + 8);
    };
    window.addEventListener("message", on);
    return () => window.removeEventListener("message", on);
  }, []);
  const widget = url.match(/(\d+)\.js$/)?.[1] ?? "";
  return (
    <iframe
      ref={ref}
      src={`/static/embed/bloomerang.html?w=${widget}`}
      title={title}
      sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
      loading="lazy"
      className="w-full rounded-2xl bg-white"
      style={{ height }}
    />
  );
}

function ZeffyForm({ url, title }: { url: string; title: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const embedId = useId();
  const [height, setHeight] = useState<number>();
  const src = new URL(url);
  src.searchParams.set("embed-version", "v2");
  src.searchParams.set("embedId", embedId);
  // Zeffy's v2 embed uses the regular checkout on iPhones and iPods.
  if (/iPhone|iPod/i.test(navigator.userAgent) && !src.searchParams.has("disableExpressCheckout")) {
    src.searchParams.set("disableExpressCheckout", "true");
  }

  useLayoutEffect(() => {
    const resize = (event: MessageEvent) => {
      if (event.origin !== ZEFFY_ORIGIN || event.source !== ref.current?.contentWindow) return;
      const data = event.data;
      if (data?.type !== "zeffy-embed:resized" || data.embedId !== embedId) return;
      if (Number.isFinite(data.height) && data.height > 0) setHeight(Math.ceil(data.height));
    };
    window.addEventListener("message", resize);
    return () => window.removeEventListener("message", resize);
  }, [embedId]);

  return (
    <iframe
      ref={ref}
      src={src.toString()}
      title={title}
      allow="payment"
      referrerPolicy="strict-origin-when-cross-origin"
      className="block h-[min(75svh,800px)] w-full bg-white"
      style={{ height }}
    />
  );
}

export function EmbedBlock({ block, inline = false }: { block: BlockOf<"embed">; inline?: boolean }) {
  const aspect = { "16:9": "aspect-video", "4:3": "aspect-[4/3]", "1:1": "aspect-square", tall: "h-[min(80vh,900px)]", form: "h-[min(1100px,140vh)]" }[
    block.aspect
  ];
  const url = (() => {
    try {
      return new URL(block.url);
    } catch {
      return null;
    }
  })();
  const host = url?.hostname.replace(/^www\./, "") ?? "";
  const zeffy = block.provider === "zeffy";
  const zeffyLink = url?.pathname.includes("/embed/ticketing/") ? "Open form in a new tab" : "Open donation form in a new tab";
  const resize = inline && zeffy && url?.origin === ZEFFY_ORIGIN && /\/embed\/(donation-form|ticketing)\//.test(url.pathname);
  const frame =
    block.provider === "bloomerang" ? (
      <Bloomerang url={block.url} title={block.title} />
    ) : (
      <div className="flex flex-col">
        <div className={`relative overflow-hidden rounded-[24px] bg-mist ${resize ? "" : aspect}`}>
          {resize ? (
            <ZeffyForm key={block.url} url={block.url} title={block.title} />
          ) : block.provider === "youtube" ? (
            <LiteYouTube url={block.url} title={block.title} />
          ) : (
            <iframe
              src={block.url}
              title={block.title}
              loading={inline ? "eager" : "lazy"}
              className="absolute inset-0 h-full w-full bg-white"
              referrerPolicy="strict-origin-when-cross-origin"
              allow={block.provider === "google-map" ? "fullscreen" : zeffy ? "payment" : undefined}
            />
          )}
        </div>
        {block.provider !== "youtube" && (
          <p className={`${zeffy ? `order-first mb-3 ${inline ? "text-right" : ""}` : "mt-3"} text-sm text-muted`}>
            {zeffy && !inline && "If the form doesn’t load, "}
            <a
              href={embedFallbackUrl(block.url, block.provider)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 underline decoration-ink/25 underline-offset-4 hover:decoration-ink"
            >
              {zeffy ? zeffyLink : block.provider === "google-form" ? "Open this form in a new tab" : `Open on ${host}`}
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
          </p>
        )}
      </div>
    );

  if (inline) return frame;
  return (
    <Section>
      <div className="wrap">
        <div className={`mx-auto ${block.aspect === "form" ? "max-w-3xl" : "max-w-5xl"}`}>{frame}</div>
      </div>
    </Section>
  );
}

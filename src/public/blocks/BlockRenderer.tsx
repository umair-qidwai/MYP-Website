import type { Block, BlockOf } from "@shared/blocks";
import { DONATION_HELP_BLOCK_ID, DONATION_PATH } from "@shared/donation";
import type { PublicEntry } from "@shared/types";
import { ButtonRow } from "../components/Button";
import { HeroBlock } from "./Hero";
import {
  AccordionBlock,
  ButtonsBlock,
  CardsBlock,
  CatalogBlock,
  CtaBlock,
  DownloadsBlock,
  GalleryBlock,
  ImageBlock,
  OptionsBlock,
  ProgramsBlock,
  QuoteBlock,
  RichTextBlock,
  SocialBlock,
  SplitBlock,
  StatementBlock,
  StatsBlock,
  TimelineBlock,
  VideoBlock,
} from "./Content";
import { EmbedBlock } from "./Embed";
import { FormBlock } from "./Form";
import { CollectionBlock } from "./Collection";
import { blockAnchor } from "../components/OnThisPage";

type Paired = { image: BlockOf<"image">; text: BlockOf<"richText">; buttons?: BlockOf<"buttons"> };
type PosterVideo = { image: BlockOf<"image">; video: BlockOf<"video"> };
type VideoGroup = { clips: PosterVideo[] };

/** Imported videos can have a separate image block for the first frame. */
function isVideoPoster(image: BlockOf<"image">, video: BlockOf<"video">) {
  if (image.link || image.caption || image.image.alt || image.size === "full" || video.heading || video.videos.length !== 1) return false;
  const url = video.videos[0].file.url;
  const source =
    url.match(/^https:\/\/video\.wixstatic\.com\/video\/([\da-f]+)_([\da-f]+)\//i) ??
    url.match(/\/imported\/\d{4}\/\d{2}\/m_[\da-f]+-([\da-f]+)-([\da-f]+)\.mp4$/i);
  if (!source) return false;
  const [, owner, id] = source;
  const poster = image.image.src;
  return (
    poster.startsWith(`https://static.wixstatic.com/media/${owner}_${id}f000.`) || (poster.includes("/imported/") && poster.endsWith(`-${owner}-${id}f000.jpg`))
  );
}

/**
 * Pages brought over from the old site are stacks of separate image, text and button blocks, each in a
 * narrow centred column, which reads like a phone layout on a laptop. An image followed by plain text
 * (and its buttons) is shown as one image-beside-text section instead, alternating sides down the page.
 */
function pairBlocks(blocks: Block[]): (Block | Paired | VideoGroup)[] {
  const out: (Block | Paired | VideoGroup)[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    const next = blocks[i + 1];
    if (b.type === "image" && b.size !== "full" && !b.caption && next?.type === "richText" && next.layout === "default" && next.doc.content.length > 0) {
      const after = blocks[i + 2];
      const buttons = after?.type === "buttons" && !after.label && after.buttons.length <= 4 ? after : undefined;
      out.push({ image: b, text: next, buttons });
      i += buttons ? 2 : 1;
    } else if (b.type === "image" && next?.type === "video" && isVideoPoster(b, next)) {
      const previous = out.at(-1);
      const clip = { image: b, video: next };
      if (previous && "clips" in previous) previous.clips.push(clip);
      else out.push({ clips: [clip] });
      i++;
    } else out.push(b);
  }
  return out;
}

/** Rough length of a rich-text document, to tell a long text from a short one. */
function textLength(doc: BlockOf<"richText">["doc"]): number {
  return JSON.stringify(doc).length;
}

export function Blocks({ blocks, collections, path }: { blocks: Block[]; collections: Record<string, PublicEntry[]>; path: string }) {
  let splitIndex = 0;
  let pairIndex = 0;
  const homeHeroId = path === "" ? blocks.find((b) => !b.hidden && b.type === "hero")?.id : undefined;
  const visible = blocks.filter((block) => !block.hidden);
  const paymentOptions =
    `/${path}` === DONATION_PATH && visible.find((block) => block.type === "options" && (block.id === "b_0003w" || block.heading === "Other ways to pay"));
  const paymentHelp = paymentOptions && visible.find((block): block is BlockOf<"buttons"> => block.type === "buttons" && block.id === DONATION_HELP_BLOCK_ID);
  return (
    <>
      {pairBlocks(visible.filter((block) => block !== paymentHelp)).map((b) => {
        if ("image" in b && "text" in b) return renderPair(b);
        if ("clips" in b) {
          const [first] = b.clips;
          return (
            <VideoBlock
              key={first.video.id}
              block={{ ...first.video, videos: b.clips.flatMap(({ video }) => video.videos) }}
              posters={b.clips.map(({ image, video }) => ({ src: image.image.src, imageAnchor: blockAnchor(image), videoAnchor: blockAnchor(video) }))}
            />
          );
        }
        return (
          <div key={b.id} id={blockAnchor(b)}>
            {renderBlock(b)}
          </div>
        );
      })}
    </>
  );

  function renderPair({ image, text, buttons }: Paired) {
    const split: BlockOf<"split"> = {
      id: image.id,
      type: "split",
      doc: text.doc,
      image: image.image,
      imageLink: image.link,
      imageSide: pairIndex++ % 2 === 0 ? "left" : "right",
      buttons: buttons?.buttons ?? [],
      tone: text.tone,
    };
    return (
      <div key={image.id} id={blockAnchor(image)}>
        {/* Keep links to the text and buttons blocks working */}
        <span id={blockAnchor(text)} />
        {buttons && <span id={blockAnchor(buttons)} />}
        <SplitBlock block={split} index={splitIndex++} tall={textLength(text.doc) > 1500} />
      </div>
    );
  }

  function renderBlock(b: Block) {
    switch (b.type) {
      case "hero":
        return <HeroBlock key={b.id} block={b} home={b.id === homeHeroId} />;
      case "richText":
        return <RichTextBlock key={b.id} block={b} />;
      case "statement":
        return <StatementBlock key={b.id} block={b} />;
      case "image":
        return <ImageBlock key={b.id} block={b} />;
      case "gallery":
        return <GalleryBlock key={b.id} block={b} />;
      case "split":
        return <SplitBlock key={b.id} block={b} index={splitIndex++} />;
      case "cards":
        return <CardsBlock key={b.id} block={b} />;
      case "options":
        return (
          <OptionsBlock key={b.id} block={b}>
            {b === paymentOptions && paymentHelp && (
              <div id={blockAnchor(paymentHelp)} className="pt-5">
                <ButtonRow buttons={paymentHelp.buttons} align="center" />
              </div>
            )}
          </OptionsBlock>
        );
      case "catalog":
        return <CatalogBlock key={b.id} block={b} />;
      case "stats":
        return <StatsBlock key={b.id} block={b} />;
      case "accordion":
        return <AccordionBlock key={b.id} block={b} />;
      case "cta":
        return <CtaBlock key={b.id} block={b} />;
      case "quote":
        return <QuoteBlock key={b.id} block={b} />;
      case "timeline":
        return <TimelineBlock key={b.id} block={b} />;
      case "downloads":
        return <DownloadsBlock key={b.id} block={b} />;
      case "embed":
        return <EmbedBlock key={b.id} block={b} />;
      case "buttons":
        return <ButtonsBlock key={b.id} block={b} />;
      case "collection":
        return <CollectionBlock key={b.id} block={b} entries={collections[b.collection] ?? []} />;
      case "form":
        return <FormBlock key={b.id} block={b} path={path} />;
      case "programs":
        return <ProgramsBlock key={b.id} block={b} />;
      case "social":
        return <SocialBlock key={b.id} block={b} />;
      case "video":
        return <VideoBlock key={b.id} block={b} />;
      default:
        return null;
    }
  }
}

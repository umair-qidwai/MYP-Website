import { useState } from "react";
import { Link } from "react-router";
import type { Block, BlockOf, PageDoc } from "@shared/blocks";
import { LANGUAGES, type Lang } from "@shared/constants";
import { donationCampaigns, DONATION_PATH, withDonationHelp } from "@shared/donation";
import type { PublicEntry } from "@shared/types";
import { Blocks } from "../blocks/BlockRenderer";
import { EmbedBlock } from "../blocks/Embed";
import { HeroBlock } from "../blocks/Hero";
import { ButtonRow } from "../components/Button";
import { blockAnchor } from "../components/OnThisPage";
import { useSite } from "../SiteContext";
import { navLabel } from "../layout/Header";
import { DonationCampaigns } from "./DonationCampaigns";

/** The menu section a page belongs to (shown above its title). */
function useSection(path: string): string | null {
  const { settings } = useSite();
  const href = `/${path}`;
  if (settings.navigation.main.some((n) => n.href === href)) return null;
  for (const n of settings.navigation.main) {
    if (n.children.some((c) => c.href === href) && n.label.toUpperCase() !== "HOME") return navLabel(n.label);
  }
  return null;
}

export function LanguageSwitcher({ translations, current }: { translations: Record<string, string>; current: Lang }) {
  const order: Lang[] = ["en", "es", "fr", "ht", "ar", "so"];
  return (
    <nav aria-label="Language" className="inline-flex flex-wrap justify-center gap-1 rounded-full bg-mist p-1">
      {order
        .filter((l) => translations[l] !== undefined)
        .map((l) => (
          <Link
            key={l}
            to={`/${translations[l]}`}
            lang={l}
            hrefLang={l}
            aria-current={l === current ? "page" : undefined}
            className={`rounded-full px-3.5 py-1.5 text-[0.8125rem] font-medium transition-colors ${l === current ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"}`}
          >
            {LANGUAGES[l].label}
          </Link>
        ))}
    </nav>
  );
}

export function PageView({
  path,
  page,
  collections,
  translations,
}: {
  path: string;
  page: PageDoc;
  collections: Record<string, PublicEntry[]>;
  translations?: Record<string, string>;
}) {
  const section = useSection(path);
  const [selectedCampaign, setSelectedCampaign] = useState<string>();
  const isDonatePage = `/${path}` === DONATION_PATH;
  const pageBlocks = isDonatePage ? withDonationHelp(page.blocks) : page.blocks;
  const [first, second] = pageBlocks.filter((block) => !block.hidden);
  const startsWithHero = first?.type === "hero";
  const lang = (page.lang ?? "en") as Lang;
  const showTitle = !startsWithHero && !page.hideTitle;
  const openingBlock = startsWithHero ? second : first;
  const donationForm =
    isDonatePage && (startsWithHero || showTitle) && openingBlock?.type === "embed" && openingBlock.provider === "zeffy" ? openingBlock : undefined;
  const donationHero = donationForm && first?.type === "hero" ? first : undefined;
  const formId = donationForm && blockAnchor(donationForm);
  const campaignLinks =
    donationForm && pageBlocks.find((block): block is BlockOf<"buttons"> => block.type === "buttons" && block.id === "donation-all-campaigns" && !block.hidden);
  const campaigns = donationForm ? donationCampaigns(pageBlocks, donationForm) : [];
  const activeCampaign = campaigns.find((campaign) => campaign.id === selectedCampaign) ?? campaigns.find((campaign) => campaign.url === donationForm?.url);
  const choices = activeCampaign && formId && (
    <DonationCampaigns campaigns={campaigns} selected={activeCampaign} onSelect={setSelectedCampaign} formId={formId} />
  );
  const form = donationForm && (
    <div id={formId}>
      <EmbedBlock
        block={
          activeCampaign && activeCampaign.url !== donationForm.url ? { ...donationForm, title: activeCampaign.title, url: activeCampaign.url } : donationForm
        }
        inline
      />
      {campaignLinks && (
        <div id={blockAnchor(campaignLinks)} className="mt-3">
          <ButtonRow buttons={campaignLinks.buttons.map((button) => ({ ...button, style: "link" }))} />
        </div>
      )}
    </div>
  );
  const movedItems = new Set(campaigns.map((campaign) => campaign.item));
  const blocks = donationForm
    ? pageBlocks.flatMap<Block>((block) => {
        if (block === donationForm || block === donationHero || block === campaignLinks) return [];
        if (block.type !== "options") return [block];
        const items = block.items.filter((item) => !movedItems.has(item));
        return items.length === block.items.length ? [block] : items.length ? [{ ...block, items }] : [];
      })
    : pageBlocks;

  return (
    <article lang={page.lang} dir={LANGUAGES[lang]?.dir}>
      {donationHero ? (
        <div id={blockAnchor(donationHero)}>
          <HeroBlock
            block={{ ...donationHero, buttons: donationHero.buttons.filter(({ href }) => !campaigns.some((campaign) => campaign.actionHref === href)) }}
            aside={form}
          >
            {choices}
          </HeroBlock>
        </div>
      ) : showTitle ? (
        <header className={`page-header ${form ? "max-sm:pt-24" : "pb-4 text-center md:pb-8"}`} style={{ animation: "fade-up .9s var(--ease-out-expo) both" }}>
          <div className={`wrap ${form ? "donation-hero" : ""}`}>
            <div>
              {section && section.toLowerCase() !== page.title.toLowerCase() && <p className="eyebrow mb-4 text-muted">{section}</p>}
              <h1 className={`display page-title max-w-3xl text-ink ${form ? "" : "mx-auto"}`}>{page.title}</h1>
              {page.intro && <p className={`lede mt-6 max-w-2xl ${form ? "" : "mx-auto"}`}>{page.intro}</p>}
              {translations && (
                <div className="mt-8">
                  <LanguageSwitcher translations={translations} current={lang} />
                </div>
              )}
              {choices}
            </div>
            {form}
          </div>
        </header>
      ) : (
        <>
          {!startsWithHero && <div className="pt-28" />}
          {page.hideTitle && !startsWithHero && <h1 className="sr-only">{page.title}</h1>}
        </>
      )}
      <div className="pb-6 md:pb-10">
        <Blocks blocks={blocks} collections={collections} path={path} />
      </div>
    </article>
  );
}

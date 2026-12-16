import type { DonationCampaign } from "@shared/donation";
import { ClampedText } from "../blocks/Content";
import { ButtonRow } from "../components/Button";
import { Img } from "../components/Img";
import { RichText } from "../components/RichText";
import { SmartLink } from "../components/SmartLink";

const detailsId = "donation-campaign-details";

export function DonationCampaigns({
  campaigns,
  selected,
  onSelect,
  formId,
}: {
  campaigns: DonationCampaign[];
  selected: DonationCampaign;
  onSelect: (id: string) => void;
  formId: string;
}) {
  const { item, showFullText } = selected;
  const buttons = item?.buttons.map((button) =>
    button.href === selected.actionHref && button.href !== "/ventures" ? { ...button, href: `#${formId}` } : button,
  );
  const image = item?.image && <Img image={item.image} sizes="(min-width: 1024px) 21rem, 100vw" className="mt-3 max-h-48 rounded-xl object-contain" />;

  return (
    <div className="mt-6">
      <div role="group" aria-label="Donation campaigns" className="grid grid-cols-2 gap-2">
        {campaigns.map((campaign) => {
          const active = campaign.id === selected.id;
          return (
            <button
              key={campaign.id}
              id={campaign.id}
              type="button"
              aria-pressed={active}
              aria-controls={`${detailsId} ${formId}`}
              onClick={() => onSelect(campaign.id)}
              className={`min-h-11 rounded-xl px-3 py-2 text-sm leading-snug font-semibold transition-colors ${active ? "bg-brand text-white" : "bg-mist text-ink hover:bg-brand-soft"}`}
            >
              {campaign.title}
            </button>
          );
        })}
      </div>
      <p role="status" className="sr-only">
        {selected.title} selected
      </p>
      <div id={detailsId}>
        {item && (
          <section key={selected.id} aria-label={selected.title} className="mt-3 rounded-2xl bg-mist p-4">
            {item.eyebrow && <p className="eyebrow text-brand">{item.eyebrow}</p>}
            {showFullText ? <RichText doc={item.doc} className="prose-myp" /> : <ClampedText doc={item.doc} />}
            {image &&
              (item.imageLink ? (
                <SmartLink href={item.imageLink} className="block">
                  {image}
                </SmartLink>
              ) : (
                image
              ))}
            {buttons && <ButtonRow buttons={buttons} className="mt-3" />}
          </section>
        )}
      </div>
    </div>
  );
}

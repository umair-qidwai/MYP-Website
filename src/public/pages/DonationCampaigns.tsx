import { ChevronDown } from "lucide-react";
import type { DonationCampaign } from "@shared/donation";
import { richToText } from "@shared/richtext";
import { ButtonRow } from "../components/Button";
import { Img } from "../components/Img";
import { RichText } from "../components/RichText";
import { SmartLink } from "../components/SmartLink";

const detailsId = "donation-campaign-details";

const campaignCopy: Record<string, { label?: string; summary: string }> = {
  "General Donations": { summary: "Support food access, healthcare, and job training for local youth and families." },
  "Zakat for Muslim Children & Families": { label: "Zakat", summary: "Give Zakat to help eligible local Muslim families with food, housing, and healthcare." },
  "MY Iftar Kitchen": { summary: "Help MY Iftar Kitchen serve meals during Ramadan." },
  "MYP Social Ventures Partnership": {
    label: "Social Ventures",
    summary: "Partner with MY Project USA to invest in programs that support local youth and families.",
  },
};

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
  const { item } = selected;
  const summary = campaignCopy[selected.title]?.summary ?? richToText(item?.doc).split("\n")[0];
  const links = (item?.buttons ?? [])
    .filter(({ href }) => href !== selected.actionHref || href === "/ventures")
    .map((button) => ({ ...button, style: "link" as const }));
  const image = item?.image && <Img image={item.image} sizes="(min-width: 1024px) 21rem, 100vw" className="mt-4 max-h-48 rounded-xl object-contain" />;

  return (
    <div className="mt-6 max-w-md">
      <p id="donation-campaign-label" className="mb-3 text-sm font-semibold text-ink">
        Choose a campaign
      </p>
      <div role="group" aria-labelledby="donation-campaign-label" className="grid grid-cols-2 gap-2">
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
              className={`min-h-11 rounded-full border px-3 py-2 text-sm leading-snug font-medium transition-colors ${active ? "border-brand bg-brand text-white" : "border-hairline bg-white text-ink hover:border-brand hover:bg-brand-soft"}`}
            >
              {campaignCopy[campaign.title]?.label ?? campaign.title}
            </button>
          );
        })}
      </div>
      <p role="status" className="sr-only">
        {selected.title} selected
      </p>
      <div id={detailsId} className="mt-4 border-t border-hairline pt-4">
        {summary && <p className="line-clamp-3 text-sm leading-relaxed text-ink-2">{summary}</p>}
        {item && (!!item.doc?.content.length || image || links.length > 0) && (
          <details key={selected.id} className="group mt-2">
            <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-brand hover:underline [&::-webkit-details-marker]:hidden">
              Campaign details
              <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
            </summary>
            <div className="pb-2">
              {item.eyebrow && <p className="eyebrow text-brand">{item.eyebrow}</p>}
              <RichText doc={item.doc} className="prose-myp !text-sm" />
              {image &&
                (item.imageLink ? (
                  <SmartLink href={item.imageLink} className="block">
                    {image}
                  </SmartLink>
                ) : (
                  image
                ))}
              <ButtonRow buttons={links} className="mt-3" />
            </div>
          </details>
        )}
      </div>
    </div>
  );
}

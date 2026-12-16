import { ChevronDown } from "lucide-react";
import type { ButtonRef } from "@shared/blocks";
import type { DonationCampaign } from "@shared/donation";
import { richToText } from "@shared/richtext";
import { ButtonRow } from "../components/Button";

const detailsId = "donation-campaign-details";

const campaignCopy: Record<string, { label?: string; summary: string; details: string; link?: ButtonRef }> = {
  "General Donations": {
    summary: "Support food access, healthcare, and job training for local youth and families.",
    details:
      "Your gift helps sustain community meals, essential healthcare, and job training. One-time and recurring donations support these programs and help MY Project USA plan for future needs.",
  },
  "Zakat for Muslim Children & Families": {
    label: "Zakat",
    summary: "Give Zakat to help eligible local Muslim families with food, housing, and healthcare.",
    details:
      "Zakat helps cover food, rent, utilities, healthcare, and job training. MY Project USA directs these gifts to eligible recipients and programs serving local Muslim youth and families.",
    link: { label: "Zakat eligibility", href: "/zakat-eligibility", style: "link" },
  },
  "MY Iftar Kitchen": {
    summary: "Help MY Iftar Kitchen provide warm meals to local families during Ramadan.",
    details:
      "Donations help MY Iftar Kitchen prepare, pack, and deliver meals to older neighbors and families in need. Volunteers bring meals to people who may have trouble reaching distribution sites.",
  },
  "MYP Social Ventures Partnership": {
    label: "Social Ventures",
    summary: "Invest in local programs through the MY Project USA Social Ventures Partnership.",
    details:
      "The partnership brings together donors, investors, and community leaders to support MY Project USA and other local nonprofits. Partners choose a level of support that fits their goals.",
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
  const copy = campaignCopy[selected.title];
  const original = richToText(item?.doc);
  const summary = copy?.summary ?? original.split("\n")[0];
  const description = copy?.details ?? original.replace(/\s+/g, " ");
  const links: ButtonRef[] = (item?.buttons ?? [])
    .filter(({ href }) => href !== selected.actionHref || href === "/ventures")
    .map((button) => ({ ...button, style: "link" }));
  const relatedLink = copy?.link;
  if (relatedLink && !links.some(({ href }) => href === relatedLink.href)) links.push(relatedLink);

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
        {(description || links.length > 0) && (
          <details key={selected.id} className="group mt-2">
            <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-brand hover:underline [&::-webkit-details-marker]:hidden">
              Campaign details
              <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
            </summary>
            <div className="pb-2">
              {description && <p className="text-sm leading-relaxed text-ink-2">{description}</p>}
              <ButtonRow buttons={links} className="mt-3" />
            </div>
          </details>
        )}
      </div>
    </div>
  );
}

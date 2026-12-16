export const ZEFFY_ORIGIN = "https://www.zeffy.com";

/** Convert a public campaign link into the matching Zeffy form embed. */
export function zeffyCampaignEmbedUrl(href: string): string | undefined {
  try {
    const url = new URL(href);
    if (url.origin !== ZEFFY_ORIGIN && url.origin !== "https://zeffy.com") return;
    const match = url.pathname.match(/^(\/[a-z]{2}(?:-[a-z]{2})?)?(?:\/embed)?\/(donation-form|fundraising|ticketing)\/([^/]+)\/?$/i);
    if (!match) return;
    const [, locale = "", type, campaign] = match;
    url.hostname = "www.zeffy.com";
    url.pathname = `${locale}/embed/${type === "fundraising" ? "donation-form" : type}/${campaign}`;
    return url.href;
  } catch {
    return undefined;
  }
}

/** The public form URL is more useful than an embed URL when opened separately. */
export function embedFallbackUrl(url: string, provider: string): string {
  try {
    const out = new URL(url);
    out.searchParams.delete("embedded");
    if (provider === "zeffy") out.pathname = out.pathname.replace("/embed/", "/");
    return out.href;
  } catch {
    return url; // An unfinished embed in the editor can have an empty address.
  }
}

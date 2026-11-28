import type { ReactNode } from "react";
import { Link } from "react-router";
import { useSite } from "../SiteContext";
import { SmartLink } from "../components/SmartLink";
import { SocialIcon, SOCIAL_LABEL } from "../components/SocialIcon";
import { MuralRibbon } from "../components/MuralRibbon";
import { navLabel } from "./Header";

const PARTICIPATE = [
  { label: "Get Help", href: "/services" },
  { label: "Volunteer", href: "/volunteer" },
  { label: "Donate", href: "/donate" },
  { label: "News & Events", href: "/news" },
  { label: "Impact & Reports", href: "/impact" },
];

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-3 text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-ink">{title}</p>
      <ul className="space-y-2">{children}</ul>
    </div>
  );
}

const linkCls = "hover:text-ink hover:underline";

export function Footer() {
  const { settings } = useSite();
  const { contact } = settings;
  const explore = settings.navigation.main.filter((n) => n.label.toUpperCase() !== "HOME" && n.href);

  return (
    <footer className="bg-mist text-[0.875rem] leading-relaxed text-muted" aria-labelledby="footer-title">
      <MuralRibbon moving={false} height="clamp(3.5rem, 6vw, 5rem)" />
      <h2 id="footer-title" className="sr-only">
        Site footer
      </h2>
      <div className="wrap py-14 md:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link to="/" className="text-[1rem] font-semibold text-ink">
              {settings.site.name}
            </Link>
            {settings.site.description && <p className="mt-3 max-w-sm">{settings.site.description}</p>}
            {contact.taxId && <p className="mt-3 text-[0.8125rem]">501(c)(3) · Tax Exempt ID: {contact.taxId}</p>}
            <ul className="mt-6 flex gap-2">
              {settings.social.links.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${SOCIAL_LABEL[s.platform]} (opens in a new tab)`}
                    className="grid size-9 place-items-center rounded-full bg-white text-ink-2 ring-1 ring-black/5 transition-colors hover:text-ink"
                  >
                    <SocialIcon platform={s.platform} className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 md:col-span-8">
            <Column title="Explore">
              {explore.map((n) => (
                <li key={n.label}>
                  <SmartLink href={n.href} className={linkCls}>
                    {navLabel(n.label)}
                  </SmartLink>
                </li>
              ))}
            </Column>
            <Column title="Participate & support">
              {PARTICIPATE.map((n) => (
                <li key={n.href}>
                  <SmartLink href={n.href} className={linkCls}>
                    {n.label}
                  </SmartLink>
                </li>
              ))}
            </Column>
            <Column title="Contact">
              {contact.visitAddress && (
                <li>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.visitAddress)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkCls}
                  >
                    {contact.visitAddress}
                  </a>
                </li>
              )}
              {contact.phone && (
                <li>
                  <a className={linkCls} href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}>
                    {contact.phone}
                  </a>
                </li>
              )}
              {contact.email && (
                <li>
                  <a className={linkCls} href={`mailto:${contact.email}`}>
                    {contact.email}
                  </a>
                </li>
              )}
              <li>
                <SmartLink href="/contacts" className={linkCls}>
                  Contact Us
                </SmartLink>
              </li>
              <li>
                <SmartLink href="/contact-8-1" className={linkCls}>
                  Newsletter sign-up
                </SmartLink>
              </li>
            </Column>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-hairline pt-6 text-[0.8125rem] sm:flex-row sm:items-center sm:justify-between">
          <p>{contact.copyright}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <SmartLink href="/privacy" className={linkCls}>
              Privacy
            </SmartLink>
            <SmartLink href="/terms" className={linkCls}>
              Terms
            </SmartLink>
            <SmartLink href="/accessibility" className={linkCls}>
              Accessibility
            </SmartLink>
            <Link to="/admin/" rel="nofollow" className={linkCls}>
              Staff sign in
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

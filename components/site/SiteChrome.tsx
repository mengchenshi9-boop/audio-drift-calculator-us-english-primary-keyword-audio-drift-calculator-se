// The site's shared header and footer. Every page renders them; the look is
// this site's own (app/globals.css + the recipe), the geometry the layout
// kit's (Header / Footer in components/Layout.tsx). Nav and footer groups come
// from lib/site-config.json; the current page's link carries aria-current.

import { Header, Footer, Brand } from "@/components/Layout";
import { siteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";

function normalize(path: string): string {
  return path.endsWith("/") && path !== "/" ? path.slice(0, -1) : path;
}

function navLinks(routePath?: string) {
  const config = siteConfig;
  const current = normalize(routePath ?? "");
  const seen = new Set<string>();
  const links: React.ReactNode[] = [];
  const push = (label: string, href: string, key: string) => {
    const path = normalize(href);
    if (seen.has(path)) return;
    seen.add(path);
    links.push(
      <a key={key} href={href} aria-current={path === current ? "page" : undefined}>
        {label}
      </a>,
    );
  };
  for (const entry of config.nav ?? []) push(entry.label, entry.href, `nav-${entry.href}`);
  // The contact page is the site's one way to reach its owner; it stays in the
  // header row next to the nav links when the nav does not already carry it.
  const contact = (config.footerGroups ?? []).flatMap((group) => group.links).find((link) => link.href === "/contact/");
  if (contact) push(contact.label, contact.href, "chrome-contact");
  return links;
}

export function SiteHeader({ routePath }: { routePath?: string }) {
  const config = siteConfig;
  const strings = uiStringsFor(config.language);
  return (
    <Header
      brand={<Brand name={config.brandName ?? config.title} logo={config.brandLogo} />}
      links={navLinks(routePath)}
      menuLabel={strings.chrome.menu}
    />
  );
}

export function SiteFooter() {
  const config = siteConfig;
  const strings = uiStringsFor(config.language);
  return (
    <Footer
      smallprint={
        <>
          <p>{config.footerNote}</p>
          <p>{strings.chrome.copyright}</p>
        </>
      }
    >
      {(config.footerGroups ?? []).map((group) => (
        <div key={group.title} className="ss-footer-group">
          <h2 className="ss-footer-title">{group.title}</h2>
          <ul className="ss-footer-links">
            {group.links.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Footer>
  );
}

import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { DocSections, RichText } from "./doc";
import ContactForm from "./ContactForm";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";

export default function ContactPage({ content, config }: NativeRouteProps) {
  const strings = uiStringsFor(config.language);
  return (
    <>
      <SiteHeader config={config} currentPath="/contact/" />
      <main id="main" className="doc-page">
        <h1>{content.h1}</h1>
        <RichText text={content.heroText} id="hero" />
        <ContactForm strings={strings.contactForm} />
        <DocSections sections={content.sections} />
        <a href="/#tool">{config.brandName ?? config.title}</a>
      </main>
      <SiteFooter config={config} />
    </>
  );
}

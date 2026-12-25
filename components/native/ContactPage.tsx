import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { DocSections, RichText } from "./doc";
import ContactForm from "./ContactForm";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";

export default function ContactPage({ content, config }: NativeRouteProps) {
  const strings = uiStringsFor(config.language);
  const sections = content.sections;
  const formSection = sections.find((section) => section.id === "form");
  const renderSection = (section: (typeof sections)[number]) =>
    section.id === "form" && formSection ? (
      <section id="form" aria-labelledby="form-title" className="ss-section">
        <h2 id="form-title">{formSection.title}</h2>
        <RichText text={formSection.body} id="form-body" />
        <ContactForm strings={strings.contactForm} />
      </section>
    ) : (
      <DocSections sections={[section]} />
    );
  return (
    <>
      <SiteHeader config={config} currentPath="/contact/" />
      <main id="main" className="doc-page">
        <h1>{content.h1}</h1>
        <RichText text={content.heroText} id="hero" />
        {sections.map(renderSection)}
      </main>
      <SiteFooter config={config} />
    </>
  );
}

import { Section } from "@/components/Layout";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { DocSections, RichText } from "./doc";
import type { NativeRouteProps } from "./registry";

export default function PrivacyPage({ content }: NativeRouteProps) {
  return (
    <>
      <SiteHeader routePath="/privacy/" />
      <main id="main" className="doc-page">
        <h1>{content.h1}</h1>
        <RichText text={content.heroText} id="hero" />
        <DocSections sections={content.sections} />
      </main>
      <SiteFooter />
    </>
  );
}

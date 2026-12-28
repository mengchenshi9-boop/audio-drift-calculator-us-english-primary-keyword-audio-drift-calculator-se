import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { DocSections, RichText } from "./doc";
import type { NativeRouteProps } from "./registry";

export default function FormulaGuidePage({ content, config }: NativeRouteProps) {
  return (
    <>
      <SiteHeader config={config} currentPath="/audio-drift-calculator-formula/" />
      <main id="main" className="doc-page">
        <h1>{content.h1}</h1>
        <RichText text={content.heroText} id="hero" />
        <DocSections sections={content.sections} />
        <a className="doc-return" href="/#tool">{config.brandName ?? config.title}</a>
      </main>
      <SiteFooter config={config} />
    </>
  );
}

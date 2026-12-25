import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { Faq, Section, cardColumns } from "@/components/Layout";
import { DocSections, RichText } from "./doc";
import type { NativeRouteProps } from "./registry";

export default function FfmpegGuidePage({ content, config }: NativeRouteProps) {
  const ctas = (content.ctas ?? []).filter((cta) => cta.href);
  const columns = cardColumns(ctas.length || 1);
  return (
    <>
      <SiteHeader config={config} currentPath="/fix-audio-drift-ffmpeg/" />
      <main id="main" className="doc-page">
        <h1>{content.h1}</h1>
        <RichText text={content.heroText} id="hero" />
        <DocSections sections={content.sections} />
        <Section id="related-guides" title="Related guide">
          <p>
            Need the correction factor itself before you retime anything?{" "}
            <a href="/audio-drift-calculator-formula/">The audio drift formula</a> works the percentage
            out from two measured sync points, with the worked example behind the numbers this page retimes.
          </p>
        </Section>
        {content.faq?.length ? (
          <Section id="faq" title="Frequently asked questions">
            <Faq items={content.faq.map((entry) => ({ question: entry.question, answer: entry.answer }))} />
          </Section>
        ) : null}
        {ctas.length ? (
          <Section id="get-the-numbers" title="Get the correction number first">
            <div className="ss-cards" data-columns={String(columns)}>
              {ctas.map((cta) => (
                <a key={cta.href} className={cta.primary ? "ss-primary" : "ss-secondary"} href={cta.href}>
                  {cta.label}
                </a>
              ))}
            </div>
          </Section>
        ) : null}
      </main>
      <SiteFooter config={config} />
    </>
  );
}

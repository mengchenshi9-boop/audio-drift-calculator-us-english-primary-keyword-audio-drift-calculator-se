// The home page: the tool is the first screen — H1, the calculator, nothing
// else above it. The approved copy's sections follow in the order the content
// lists them, each rendered from its own keys (steps, items, faq).

import { HeroTool, Section, Points, Faq, Closing, type Point } from "@/components/Layout";
import type { NativeRouteProps } from "./registry";
import DriftCalculator from "./DriftCalculator";
import { RichText, DocTable } from "./doc";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";

type SectionLike = {
  id: string;
  title: string;
  body?: string;
  lead?: string;
  steps?: readonly { title: string; body: string }[];
  items?: readonly { title: string; body: string }[];
  faq?: readonly { question: string; answer: string }[];
  table?: { caption?: string; columns: string[]; rows: { cells: string[] }[]; lastCheckedAt?: string };
  lastCheckedAt?: string;
};

/** A drawn-in-code figure for "How to measure a sync offset": two claps on a
    timeline and the small drift gap that grows between them. */
function OffsetFigure() {
  return (
    <figure className="adc-figure" aria-label="Diagram: the sync offset measured at two claps, and the drift that grows between them">
      <svg viewBox="0 0 320 170" role="img" focusable="false" aria-labelledby="adc-figure-title" aria-label="Diagram: the sync offset measured at two claps, and the drift that grows between them">
        <title id="adc-figure-title">The sync offset measured at two claps, and the drift that grows between them</title>
        <line x1="16" y1="30" x2="304" y2="30" className="adc-figure-line" />
        <line x1="16" y1="140" x2="304" y2="140" className="adc-figure-line" />
        <text x="16" y="20" className="adc-figure-text">Clap 1 — align the tracks</text>
        <text x="16" y="160" className="adc-figure-text">Clap 2 — measure the gap</text>
        <path d="M64 30 L64 22 L84 22 L84 38 L104 38 L104 22 L124 22 L124 30" className="adc-figure-wave" />
        <path d="M64 140 L64 132 L84 132 L84 148 L104 148 L104 132 L124 132 L124 140" className="adc-figure-wave" />
        <line x1="124" y1="52" x2="124" y2="118" className="adc-figure-line" />
        <rect x="124" y="76" width="76" height="18" rx="4" className="adc-figure-gap" />
        <text x="132" y="89" className="adc-figure-text adc-figure-gap-label">drift</text>
        <path d="M132 140 L204 140" className="adc-figure-wave" />
        <text x="214" y="144" className="adc-figure-text">later</text>
      </svg>
      <figcaption className="adc-figure-caption">The offset you type twice; the drift is the difference between the two.</figcaption>
    </figure>
  );
}

export default function HomePage({ content, config }: NativeRouteProps) {
  const strings = uiStringsFor(config.language);
  const sections = (content.sections ?? []) as readonly SectionLike[];

  const renderSection = (section: SectionLike) => {
    const items: readonly Point[] = section.steps ?? section.items ?? [];
    if (section.id === "formula") {
      return (
        <Section key={section.id} id={section.id} title={section.title}>
          {section.body ? <RichText text={section.body} id={section.id} /> : null}
          <p><a href="/audio-drift-calculator-formula/">Audio drift calculator formula guide</a></p>
          <details className="ss-faq-item">
            <summary>Formulas and worked example</summary>
            <Points items={items} />
            {section.table ? <DocTable table={section.table} id={section.id} /> : null}
          </details>
        </Section>
      );
    }
    return (
      <Section key={section.id} id={section.id} title={section.title} lead={section.lead} aside={section.id === "how-to-measure" ? <OffsetFigure /> : undefined}>
        {section.body ? <RichText text={section.body} id={section.id} /> : null}
        {items.length ? <Points items={items} ordered={Boolean(section.steps)} /> : null}
        {section.faq?.length ? <Faq items={section.faq} /> : null}
        {section.table ? <DocTable table={section.table} id={section.id} /> : null}
      </Section>
    );
  };

  const toolSection = sections.find((section) => section.id === "tool");
  const lastChecked = sections
    .map((s) => s.lastCheckedAt ?? s.table?.lastCheckedAt ?? "")
    .filter(Boolean)
    .sort()
    .at(-1);
  const rest = sections.filter((section) => section.id !== "tool");

  return (
    <>
      <SiteHeader config={config} />
      <main id="main">
      <HeroTool
        id="tool"
        title={content.h1}
        lead={
          <>
            <RichText text={content.heroText ?? ""} id="hero" />
            <p className="ss-hero-ctas">
              <a className="ss-primary" href="#tool">{(content.ctas ?? [])[0]?.label}</a>
            </p>
          </>
        }
      >
        <DriftCalculator strings={strings.tool} id="tool" />
      </HeroTool>

      {/* The copy's "tool" section renders after the calculator itself: the
          tool owns the first screen (id "tool"), its explanatory section
          follows under its own anchor so ids stay unique. */}
      {toolSection ? (
        <Section
          id="drift-fixes"
          title={toolSection.title}
          aside={
            <figure className="adc-figure" aria-label="The site's three example clock pairs, drawn as offset pair icons">
              <img src="/images/entities/pair-48000-48048.svg" alt="" width={220} height={80} loading="lazy" />
              <img src="/images/entities/pair-48048-48000.svg" alt="" width={220} height={80} loading="lazy" />
              <img src="/images/entities/pair-23976-24.svg" alt="" width={220} height={80} loading="lazy" />
              <figcaption className="adc-figure-caption">The clock pairs in the table below, drawn as offset pairs.</figcaption>
            </figure>
          }
        >
          {toolSection.body ? <RichText text={toolSection.body} id={toolSection.id} /> : null}
          {toolSection.items?.length ? <Points items={toolSection.items} /> : null}
          {toolSection.table ? <DocTable table={toolSection.table} id={toolSection.id} /> : null}
        </Section>
      ) : null}

      {rest.map(renderSection)}

      {lastChecked ? (
        <p className="adc-last-checked">Page last updated: {lastChecked}</p>
      ) : null}
      <Closing
        id="closing"
        title={(content.ctas ?? [])[0]?.label}
        line={strings.tool.closingNote}
        action={
          <a className="ss-primary" href="#tool">
            {(content.ctas ?? [])[0]?.label}
          </a>
        }
      />
      </main>
      <SiteFooter config={config} />
    </>
  );
}

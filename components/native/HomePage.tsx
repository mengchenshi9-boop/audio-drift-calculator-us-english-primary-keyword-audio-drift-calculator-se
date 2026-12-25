// The home page: the tool is the first screen — H1, the calculator, nothing
// else above it. The approved copy's sections follow in the order the content
// lists them, each rendered from its own keys (steps, items, faq).

import { HeroTool, Section, Points, Faq, Closing, type Point } from "@/components/Layout";
import type { NativeRouteProps } from "./registry";
import DriftCalculator from "./DriftCalculator";
import { RichText } from "./doc";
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
};

export default function HomePage({ content, config }: NativeRouteProps) {
  const strings = uiStringsFor(config.language);
  const sections = (content.sections ?? []) as readonly SectionLike[];

  const renderSection = (section: SectionLike) => {
    const items: readonly Point[] = section.steps ?? section.items ?? [];
    return (
      <Section key={section.id} id={section.id} title={section.title} lead={section.lead}>
        {section.body ? <RichText text={section.body} id={section.id} /> : null}
        {items.length ? <Points items={items} ordered={Boolean(section.steps)} /> : null}
        {section.faq?.length ? <Faq items={section.faq} /> : null}
      </Section>
    );
  };

  const toolSection = sections.find((section) => section.id === "tool");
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
        {toolSection ? <input type="hidden" value={toolSection.id} readOnly aria-hidden="true" /> : null}
      </HeroTool>

      {rest.map(renderSection)}

      <Closing
        id="closing"
        title={(content.ctas ?? [])[0]?.label}
        line={strings.tool.storedNote}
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

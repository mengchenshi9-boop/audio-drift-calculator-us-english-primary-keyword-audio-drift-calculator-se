// Shared pieces for the site's document pages (privacy, terms, cookies) and
// the contact page: the approved copy arrives as markdown-lite strings
// ([label](href) links, blank-line paragraphs) and renders as live links in
// the layout kit's reading column.

import { Section } from "@/components/Layout";
import { Fragment, type ReactNode } from "react";

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

function inlineText(text: string, keyBase: string): ReactNode[] {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(LINK)) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    parts.push(
      <a key={`${keyBase}-${match.index}`} href={match[2]}>
        {match[1]}
      </a>,
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

/** A copy string as paragraphs; the copy's markdown links stay live. */
export function RichText({ text, id }: { text: string; id: string }) {
  const paragraphs = text.split(/\n\n+/).filter((part) => part.trim());
  return paragraphs.length <= 1 ? (
    <p>{inlineText(text.trim(), id)}</p>
  ) : (
    <>
      {paragraphs.map((paragraph, index) => (
        <p key={`${id}-${index}`}>{inlineText(paragraph.trim(), `${id}-${index}`)}</p>
      ))}
    </>
  );
}

export type DocSection = { id: string; title: string; body: string };

/** The document's sections in the order the content lists them. */
export function DocSections({ sections }: { sections: readonly DocSection[] }) {
  return (
    <>
      {sections.map((section) => (
        <Fragment key={section.id}>
          <Section id={section.id} title={section.title}>
            <RichText text={section.body} id={section.id} />
          </Section>
        </Fragment>
      ))}
    </>
  );
}

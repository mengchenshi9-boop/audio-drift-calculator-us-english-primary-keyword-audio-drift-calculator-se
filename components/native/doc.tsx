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

/** A copy table rendered in the layout kit's scroll frame. */
export function DocTable({ table, id }: { table: { caption?: string; columns: string[]; rows: { cells: string[] }[] }; id: string }) {
  return (
    <div className="ss-scroll">
      <table>
        {table.caption ? <caption>{table.caption}</caption> : null}
        <thead>
          <tr>{table.columns.map((column, index) => <th key={index} scope="col">{column}</th>)}</tr>
        </thead>
        <tbody>
          {table.rows.map((row, rowIndex) => (
            <tr key={rowIndex}>{row.cells.map((cell, index) => <td key={index}>{inlineText(cell, `${id}-t${rowIndex}-${index}`)}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type Passage = { title: string; body: string };
export type DocSection = { steps?: readonly Passage[]; items?: readonly Passage[]; id: string; title: string; body: string; table?: { caption?: string; columns: string[]; rows: { cells: string[] }[] } };

/** The document's sections in the order the content lists them. */
export function DocSections({ sections }: { sections: readonly DocSection[] }) {
  return (
    <>
      {sections.map((section) => (
        <Fragment key={section.id}>
          <Section id={section.id} title={section.title}>
            <RichText text={section.body} id={section.id} />
            {section.steps?.length ? <ol className="adc-steps">{section.steps.map((step,i) => <li key={i}>
              <h3>{step.title}</h3><RichText text={step.body} id={`${section.id}-step-${i}`} />
            </li>)}</ol> : null}
            {section.items?.map((item,i) => <div className="adc-case" key={i}>
              <h3>{item.title}</h3><RichText text={item.body} id={`${section.id}-case-${i}`} />
            </div>)}
            {section.table ? <DocTable table={section.table} id={section.id} /> : null}
          </Section>
        </Fragment>
      ))}
    </>
  );
}

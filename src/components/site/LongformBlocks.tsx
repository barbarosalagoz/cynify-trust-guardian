import { ExternalLink } from "lucide-react";
import type { Inline, LongformBlock } from "@/data/longform";

const LINK_CLASS =
  "rounded-sm font-medium text-foreground underline decoration-accent/60 underline-offset-4 transition-colors hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const isExternal = (href: string) => /^https?:\/\//.test(href);

/** Plain runs and inline links, as they appear inside a paragraph, list item or quote. */
export const InlineContent = ({ content }: { content: Inline[] }) => (
  <>
    {content.map((node, i) =>
      typeof node === "string" ? (
        node
      ) : (
        <a
          key={i}
          href={node.href}
          className={LINK_CLASS}
          {...(isExternal(node.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {node.text}
        </a>
      ),
    )}
  </>
);

const PARAGRAPH = "mt-5 leading-[1.75] text-muted-foreground";
const LIST = "mt-5 space-y-2 pl-6 leading-[1.7] text-muted-foreground marker:text-accent";

/** One block of a long-form piece. Headings get an id so the URL can point at a section. */
export const LongformBlockView = ({ block, lead = false }: { block: LongformBlock; lead?: boolean }) => {
  switch (block.type) {
    case "h2":
      return (
        <h2 id={slugify(block.text)} className="mt-12 scroll-mt-24 font-display text-xl font-semibold leading-snug text-foreground md:text-2xl">
          {block.text}
        </h2>
      );
    case "p":
      return (
        <p className={`${PARAGRAPH} ${lead ? "text-[1.0625rem] text-foreground" : ""}`}>
          <InlineContent content={block.content} />
        </p>
      );
    case "ul":
      return (
        <ul className={`${LIST} list-disc`}>
          {block.items.map((item, i) => (
            <li key={i}>
              <InlineContent content={item} />
            </li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className={`${LIST} list-decimal`}>
          {block.items.map((item, i) => (
            <li key={i}>
              <InlineContent content={item} />
            </li>
          ))}
        </ol>
      );
    case "blockquote":
      return (
        <figure className="my-10 ml-1 mr-3">
          <blockquote className="bracket-frame border-l-2 border-accent pl-5 font-display text-lg leading-relaxed text-foreground md:text-xl">
            <p>
              <InlineContent content={block.content} />
            </p>
          </blockquote>
          {block.attribution && <figcaption className="mt-3 pl-5 text-sm text-muted-foreground">— {block.attribution}</figcaption>}
        </figure>
      );
    case "table":
      return (
        <div className="mt-6 overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[32rem] border-collapse text-sm">
            {block.caption && <caption className="caption-top px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{block.caption}</caption>}
            <thead className="bg-muted/60">
              <tr>
                {block.head.map((h, i) => (
                  <th key={i} scope="col" className="px-4 py-3 text-left font-semibold text-foreground">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r} className="border-t border-border">
                  {row.map((cell, c) =>
                    c === 0 ? (
                      <th key={c} scope="row" className="px-4 py-3 text-left font-medium text-foreground">
                        {cell}
                      </th>
                    ) : (
                      <td key={c} className="px-4 py-3 text-muted-foreground">
                        {cell}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "citation": {
      const { provision, instrument, href } = block.citation;
      const text = `${provision}, ${instrument}`;
      return (
        <p className="mt-5 inline-flex max-w-full items-center gap-2 rounded-lg border border-border bg-muted/40 px-4 py-2.5 font-mono text-[0.8125rem] text-foreground">
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
          {href ? (
            <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-sm hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <cite className="not-italic">{text}</cite>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            </a>
          ) : (
            <cite className="not-italic">{text}</cite>
          )}
        </p>
      );
    }
  }
};

/** Stable heading ids: lower-case ASCII-ish, hyphenated; Turkish letters are folded so ids survive copy-paste. */
export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/ı/g, "i")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

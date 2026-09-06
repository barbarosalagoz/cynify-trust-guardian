import { Fragment, type ReactNode } from "react";
import { Link } from "react-router-dom";

/**
 * Minimal, safe Markdown renderer. Builds React elements only — no HTML strings,
 * no dangerouslySetInnerHTML. Supports headings, paragraphs, bullet lists, tables,
 * bold, inline code and links (http(s), mailto, tel and internal paths only).
 */

export type Heading = { id: string; level: number; text: string };

/**
 * Line-ending agnostic. The legal markdown is LF in git, but a Windows
 * checkout with core.autocrlf turns it into CRLF before `?raw` embeds it in
 * the bundle; the heading regex then never matched a line ending in "\r",
 * the paragraph loop refused the same line, and the renderer spun forever
 * (every local emulator sweep of the legal pages hit the 15 s hard timeout
 * until 6 September 2026). Production builds on Linux never saw it.
 */
export const splitLines = (markdown: string): string[] => markdown.replace(/\r\n?/g, "\n").split("\n");

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

function safeHref(raw: string): string | null {
  const href = raw.trim();
  if (href.startsWith("/") || href.startsWith("#")) return href;
  if (/^(https?:|mailto:|tel:)/i.test(href)) {
    try {
      if (/^https?:/i.test(href)) return new URL(href).toString();
      return href;
    } catch {
      return null;
    }
  }
  return null;
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let i = 0;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const key = `${keyPrefix}-i${i++}`;
    if (match[1] !== undefined) {
      const href = safeHref(match[2]);
      const label = match[1];
      if (!href) {
        nodes.push(<Fragment key={key}>{label}</Fragment>);
      } else if (href.startsWith("https://cynify.io/") || href.startsWith("/")) {
        const path = href.startsWith("/") ? href : href.replace("https://cynify.io", "");
        nodes.push(
          <Link key={key} to={path} className="rounded-sm font-medium text-foreground underline decoration-accent/60 underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {label}
          </Link>,
        );
      } else {
        nodes.push(
          <a
            key={key}
            href={href}
            target={/^https?:/i.test(href) ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="rounded-sm font-medium text-foreground underline decoration-accent/60 underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {label}
          </a>,
        );
      }
    } else if (match[3] !== undefined) {
      nodes.push(<strong key={key} className="font-semibold text-foreground">{match[3]}</strong>);
    } else if (match[4] !== undefined) {
      nodes.push(
        <code key={key} className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">
          {match[4]}
        </code>,
      );
    }
    last = pattern.lastIndex;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

const splitRow = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((c) => c.trim());

export function extractHeadings(markdown: string): Heading[] {
  return splitLines(markdown)
    .filter((l) => /^#{2,3}\s+/.test(l))
    .map((l) => {
      const level = l.match(/^#+/)![0].length;
      const text = l.replace(/^#+\s+/, "").trim();
      return { id: slugify(text), level, text };
    });
}

export function stripTitle(markdown: string) {
  const lines = splitLines(markdown);
  const idx = lines.findIndex((l) => l.startsWith("# "));
  const title = idx >= 0 ? lines[idx].replace(/^#\s+/, "").trim() : "";
  const rest = idx >= 0 ? [...lines.slice(0, idx), ...lines.slice(idx + 1)] : lines;
  return { title, body: rest.join("\n") };
}

const Markdown = ({ source }: { source: string }) => {
  const lines = splitLines(source);
  const blocks: ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    // Every branch below must consume at least one line. If none does (a line
    // that looks like a block opener to the paragraph exclusion but not to the
    // block matcher), fall through as a one-line paragraph instead of looping.
    const startedAt = i;

    if (!line.trim()) {
      i++;
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].trim();
      const id = slugify(text);
      const cls =
        level <= 2
          ? "font-display text-xl font-bold text-foreground mt-10 mb-3 scroll-mt-24"
          : "font-display text-base font-semibold text-foreground mt-7 mb-2 scroll-mt-24";
      const Tag = (level <= 2 ? "h2" : "h3") as "h2" | "h3";
      blocks.push(
        <Tag key={`h-${key++}`} id={id} className={cls}>
          {renderInline(text, `h${key}`)}
        </Tag>,
      );
      i++;
      continue;
    }

    if (line.trim().startsWith("|")) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        tableLines.push(lines[i]);
        i++;
      }
      const header = splitRow(tableLines[0]);
      const bodyRows = tableLines.slice(2).map(splitRow);
      blocks.push(
        <div key={`t-${key++}`} className="my-6 -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <thead>
              <tr>
                {header.map((h, hi) => (
                  <th
                    key={hi}
                    scope="col"
                    className="border border-border bg-muted/60 p-3 text-left align-top font-semibold text-foreground"
                  >
                    {renderInline(h, `th${hi}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bodyRows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci} className="border border-border p-3 align-top text-muted-foreground">
                      {renderInline(cell, `td${ri}-${ci}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={`u-${key++}`} className="my-4 list-disc space-y-2 pl-6 text-muted-foreground">
          {items.map((it, ii) => (
            <li key={ii} className="leading-relaxed">
              {renderInline(it, `li${ii}`)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    const paragraph: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^\s*[-*]\s+/.test(lines[i]) && !lines[i].trim().startsWith("|") && !/^#{1,6}\s/.test(lines[i])) {
      paragraph.push(lines[i].trim());
      i++;
    }
    if (i === startedAt) {
      paragraph.push(line.trim());
      i++;
    }
    blocks.push(
      <p key={`p-${key++}`} className="my-4 leading-relaxed text-muted-foreground">
        {renderInline(paragraph.join(" "), `p${key}`)}
      </p>,
    );
  }

  return <>{blocks}</>;
};

export default Markdown;
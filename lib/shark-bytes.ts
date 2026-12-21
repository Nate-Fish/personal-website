// Shark Bytes: a weekly DNS security digest.
// Each issue is one Markdown file in content/shark-bytes/YYYY-MM-DD.md.
// This file reads them for the site (at build time) and for the weekly email.
// Plain TypeScript with no path aliases, so Node can run it directly too.

import fs from "node:fs";
import path from "node:path";

export const ISSUES_DIR = path.join(process.cwd(), "content", "shark-bytes");

export type Inline =
  | { kind: "text"; text: string }
  | { kind: "bold"; text: string }
  | { kind: "code"; text: string }
  | { kind: "link"; text: string; href: string };

export type Block = { kind: "bullet"; parts: Inline[] } | { kind: "para"; parts: Inline[] };

export type IssueSection = { heading: string; blocks: Block[] };

export type Issue = {
  slug: string; // YYYY-MM-DD, also the URL: /shark-bytes/<slug>
  number: number;
  date: string; // YYYY-MM-DD
  week: string; // e.g. "Dec 14 – Dec 20, 2026"
  title: string;
  sections: IssueSection[];
  markdown: string; // the file as written
};

const DATE_FILE = /^\d{4}-\d{2}-\d{2}\.md$/;

// [text](https://…), **bold** and `code`. Anything else is plain text.
const INLINE = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`/g;

export function parseInline(src: string): Inline[] {
  const out: Inline[] = [];
  let last = 0;
  for (const m of src.matchAll(INLINE)) {
    const at = m.index ?? 0;
    if (at > last) out.push({ kind: "text", text: src.slice(last, at) });
    if (m[1] !== undefined) out.push({ kind: "link", text: m[1], href: m[2] });
    else if (m[3] !== undefined) out.push({ kind: "bold", text: m[3] });
    else out.push({ kind: "code", text: m[4] });
    last = at + m[0].length;
  }
  if (last < src.length) out.push({ kind: "text", text: src.slice(last) });
  return out;
}

export function parseIssue(slug: string, markdown: string): Issue {
  const fm = markdown.match(/^---\n([\s\S]*?)\n---\n/);
  if (!fm) throw new Error(`Shark Bytes ${slug}: missing front matter`);
  const meta: Record<string, string> = {};
  for (const line of fm[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  for (const key of ["issue", "date", "week", "title"]) {
    if (!meta[key]) throw new Error(`Shark Bytes ${slug}: front matter needs "${key}"`);
  }

  const sections: IssueSection[] = [];
  let current: IssueSection | null = null;
  for (const raw of markdown.slice(fm[0].length).split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("## ")) {
      current = { heading: line.slice(3).trim(), blocks: [] };
      sections.push(current);
    } else if (current && /^[-*] /.test(line)) {
      current.blocks.push({ kind: "bullet", parts: parseInline(line.slice(2).trim()) });
    } else if (current) {
      current.blocks.push({ kind: "para", parts: parseInline(line) });
    }
  }
  if (!sections.length) throw new Error(`Shark Bytes ${slug}: no "## " sections`);

  return {
    slug,
    number: Number(meta.issue),
    date: meta.date,
    week: meta.week,
    title: meta.title,
    sections,
    markdown,
  };
}

// Newest first.
export function getIssues(dir: string = ISSUES_DIR): Issue[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => DATE_FILE.test(f))
    .sort()
    .reverse()
    .map((f) => parseIssue(f.replace(/\.md$/, ""), fs.readFileSync(path.join(dir, f), "utf8")));
}

export function getIssue(slug: string): Issue | undefined {
  return getIssues().find((i) => i.slug === slug);
}

export const plainText = (parts: Inline[]) => parts.map((p) => p.text).join("");

// "2026-12-21" -> "December 21, 2026", without time-zone drift.
export function longDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export const issueNo = (n: number) => String(n).padStart(3, "0");

// The paste-ready version: one line per news item, its bold lead plus its first source.
// Built from the issue itself, so every issue gets one with no extra writing.
export type BriefItem = { text: string; source?: { name: string; href: string } };

const SKIP_IN_BRIEF = /short version|worth watching|in brief/i;
export const BRIEF_HEADING = /^in brief$/i;

const withStop = (t: string) => (/[.!?]$/.test(t) ? t : `${t}.`);

// An issue can write its own "## In brief" section (one line per item, with a link).
// Without one, the brief is built from each news item's bold lead and first source.
export function briefItems(issue: Issue): BriefItem[] {
  const own = issue.sections.find((s) => BRIEF_HEADING.test(s.heading));
  if (own) {
    return own.blocks.map((b) => {
      const link = b.parts.find((p): p is Extract<Inline, { kind: "link" }> => p.kind === "link");
      const text = plainText(b.parts.filter((p) => p.kind !== "link")).replace(/[\s·—–-]+$/, "").trim();
      return { text: withStop(text), source: link ? { name: link.text, href: link.href } : undefined };
    });
  }
  const items: BriefItem[] = [];
  for (const s of issue.sections) {
    if (SKIP_IN_BRIEF.test(s.heading)) continue;
    for (const b of s.blocks) {
      if (b.kind !== "bullet") continue;
      const bold = b.parts.find((p) => p.kind === "bold");
      const link = b.parts.find((p): p is Extract<Inline, { kind: "link" }> => p.kind === "link");
      const text = bold ? bold.text.trim() : (plainText(b.parts.filter((p) => p.kind !== "link")).match(/^.*?[.!?](\s|$)/)?.[0] ?? "").trim();
      if (!text) continue;
      items.push({ text: withStop(text), source: link ? { name: link.text, href: link.href } : undefined });
    }
  }
  return items;
}

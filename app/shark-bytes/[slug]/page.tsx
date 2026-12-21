import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import SectionLabel from "@/components/SectionLabel";
import SharkFin from "@/components/SharkFin";
import SharkIssue from "@/components/SharkIssue";
import { site } from "@/content/site";
import { sharkBytes } from "@/content/shark-bytes";
import { getIssue, getIssues, issueNo, plainText } from "@/lib/shark-bytes";

export const dynamicParams = false;

export function generateStaticParams() {
  return getIssues().map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const issue = getIssue((await params).slug);
  if (!issue) return {};
  const title = `${sharkBytes.name} ${issueNo(issue.number)}: ${issue.title}`;
  const first = issue.sections[0]?.blocks[0];
  const description = first ? plainText(first.parts) : sharkBytes.dek;
  return {
    title,
    description,
    alternates: { canonical: `/shark-bytes/${issue.slug}` },
    openGraph: { images: [sharkBytes.shareImage], type: "article", title: `${title} · ${site.name}`, description, url: `/shark-bytes/${issue.slug}` },
  };
}

export default async function SharkBytesIssuePage({ params }: { params: Promise<{ slug: string }> }) {
  const issue = getIssue((await params).slug);
  if (!issue) notFound();
  const issues = getIssues();
  const i = issues.findIndex((x) => x.slug === issue.slug);
  const newer = issues[i - 1];
  const older = issues[i + 1];

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header home="/" />
      <main id="main" className="wrap project-page shark-bytes">
        <a className="ul mono-label muted back-link sb-back" href="/shark-bytes">
          ← {sharkBytes.name}
          <SharkFin className="sb-back-fin" />
        </a>
        <p className="grid mono-label sb-kicker"><span className="side"><SectionLabel>3.0 Projects · {sharkBytes.no}</SectionLabel></span></p>
        <SharkIssue issue={issue} asPage />
        <footer className="grid pp-foot mono-label">
          {older ? <a className="ul" href={`/shark-bytes/${older.slug}`}>← Issue {issueNo(older.number)}</a> : <a className="ul" href="/shark-bytes">← All issues</a>}
          {newer ? <a className="ul pp-next" href={`/shark-bytes/${newer.slug}`}>Issue {issueNo(newer.number)} →</a> : <a className="ul pp-next" href="/shark-bytes/feed.xml">RSS feed →</a>}
        </footer>
      </main>
    </>
  );
}

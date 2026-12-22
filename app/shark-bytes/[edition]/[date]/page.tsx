import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import SectionLabel from "@/components/SectionLabel";
import SharkFin from "@/components/SharkFin";
import SharkIssue from "@/components/SharkIssue";
import { site } from "@/content/site";
import { sharkBytes } from "@/content/shark-bytes";
import { getEdition, getIssue, getIssues, issueNo, plainText } from "@/lib/shark-bytes";

export const dynamicParams = false;

type P = { params: Promise<{ edition: string; date: string }> };

export function generateStaticParams() {
  return getIssues().map((i) => ({ edition: i.edition, date: i.slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { edition, date } = await params;
  const issue = getIssue(edition, date);
  if (!issue) return {};
  const name = getEdition(edition)?.name ?? edition;
  const title = `${sharkBytes.name} · ${name} ${issueNo(issue.number)}: ${issue.title}`;
  const first = issue.sections[0]?.blocks[0];
  const description = first ? plainText(first.parts) : sharkBytes.dek;
  return {
    title,
    description,
    alternates: { canonical: `/shark-bytes/${issue.path}` },
    openGraph: { images: [sharkBytes.shareImage], type: "article", title: `${title} · ${site.name}`, description, url: `/shark-bytes/${issue.path}` },
  };
}

export default async function SharkBytesIssuePage({ params }: P) {
  const { edition, date } = await params;
  const issue = getIssue(edition, date);
  if (!issue) notFound();
  const name = getEdition(edition)?.name ?? edition;
  const issues = getIssues(edition);
  const i = issues.findIndex((x) => x.slug === issue.slug);
  const newer = issues[i - 1];
  const older = issues[i + 1];

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header home="/" />
      <main id="main" className="wrap project-page shark-bytes">
        <a className="ul mono-label muted back-link sb-back" href={`/shark-bytes/${edition}`}>
          ← {name}
          <SharkFin className="sb-back-fin" />
        </a>
        <p className="grid mono-label sb-kicker"><span className="side"><SectionLabel>{sharkBytes.name}</SectionLabel></span></p>
        <SharkIssue issue={issue} asPage />
        <footer className="grid pp-foot mono-label">
          {older ? <a className="ul" href={`/shark-bytes/${older.path}`}>← Issue {issueNo(older.number)}</a> : <a className="ul" href="/shark-bytes">← All editions</a>}
          {newer ? <a className="ul pp-next" href={`/shark-bytes/${newer.path}`}>Issue {issueNo(newer.number)} →</a> : <a className="ul pp-next" href={`/shark-bytes/${edition}/feed.xml`}>RSS feed →</a>}
        </footer>
      </main>
    </>
  );
}

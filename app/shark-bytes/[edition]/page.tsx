import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import SectionLabel from "@/components/SectionLabel";
import SharkFin from "@/components/SharkFin";
import SharkIssue from "@/components/SharkIssue";
import { site } from "@/content/site";
import { sharkBytes } from "@/content/shark-bytes";
import { getEdition, getEditions, getIssues, issueNo, longDate } from "@/lib/shark-bytes";

export const dynamicParams = false;

// Before editions existed, DNS issues lived at /shark-bytes/YYYY-MM-DD. Those links still work.
const LEGACY = /^\d{4}-\d{2}-\d{2}$/;

export function generateStaticParams() {
  return [
    ...getEditions().map((e) => ({ edition: e.id })),
    ...getIssues("dns").map((i) => ({ edition: i.slug })),
  ];
}

export async function generateMetadata({ params }: { params: Promise<{ edition: string }> }): Promise<Metadata> {
  const id = (await params).edition;
  if (LEGACY.test(id)) return { robots: { index: false }, alternates: { canonical: `/shark-bytes/dns/${id}` } };
  const e = getEdition(id);
  if (!e) return {};
  return {
    title: `${sharkBytes.name}: ${e.name}`,
    description: e.blurb,
    alternates: { canonical: `/shark-bytes/${e.id}`, types: { "application/rss+xml": `/shark-bytes/${e.id}/feed.xml` } },
    openGraph: { images: [sharkBytes.shareImage], title: `${sharkBytes.name}: ${e.name} · ${site.name}`, description: e.blurb, url: `/shark-bytes/${e.id}` },
  };
}

export default async function SharkBytesEditionPage({ params }: { params: Promise<{ edition: string }> }) {
  const id = (await params).edition;
  if (LEGACY.test(id)) {
    return (
      <main className="wrap project-page">
        <meta httpEquiv="refresh" content={`0; url=/shark-bytes/dns/${id}`} />
        <p className="mono-label">Moved to <a className="ul" href={`/shark-bytes/dns/${id}`}>/shark-bytes/dns/{id} →</a></p>
      </main>
    );
  }
  const e = getEdition(id);
  if (!e) notFound();
  const issues = getIssues(e.id);
  const [latest, ...older] = issues;

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header home="/" />
      <main id="main" className="wrap project-page shark-bytes">
        <a className="ul mono-label muted back-link sb-back" href="/shark-bytes">
          ← All editions
          <SharkFin className="sb-back-fin" />
        </a>
        <div className="grid pp-head sb-ed-head">
          <span className="side"><SectionLabel>{sharkBytes.name}</SectionLabel></span>
          <h1 className="pp-title sb-ed-title">{e.name}</h1>
          <p className="display-serif pp-dek">{e.blurb}</p>
          <p className="mono-label sb-ed-meta">
            <span className="muted">Weekly, Wednesdays · {issues.length} {issues.length === 1 ? "issue" : "issues"} · </span>
            <a className="ul" href={`/shark-bytes/${e.id}/feed.xml`}>RSS feed</a>
          </p>
        </div>
        {latest ? (
          <div className="sb-latest">
            <p className="grid mono-label sb-kicker"><span className="side">Latest issue</span></p>
            <SharkIssue issue={latest} />
          </div>
        ) : (
          <div className="grid sb-section">
            <p className="sb-body muted sb-week-soon">The first issue lands on the next Wednesday run.</p>
          </div>
        )}
        {older.length ? (
          <section className="sb-archive" aria-labelledby="archive-label">
            <div className="grid sb-archive-head">
              <h2 id="archive-label" className="h-reset side mono-label">Earlier issues</h2>
            </div>
            <ol className="sb-archive-list">
              {older.map((i) => (
                <li key={i.path}>
                  <a className="sb-archive-row" href={`/shark-bytes/${i.path}`}>
                    <span className="mono-small muted">{issueNo(i.number)}</span>
                    <span className="sb-archive-title">{i.title}</span>
                    <span className="mono-label muted sb-archive-date">{longDate(i.date)}</span>
                  </a>
                </li>
              ))}
            </ol>
          </section>
        ) : null}
        <footer className="grid pp-foot mono-label">
          <a className="ul" href="/shark-bytes">← All editions</a>
          <a className="ul pp-next" href={`/shark-bytes/${e.id}/feed.xml`}>RSS feed →</a>
        </footer>
      </main>
    </>
  );
}

import type { Metadata } from "next";
import Header from "@/components/Header";
import SectionLabel from "@/components/SectionLabel";
import SharkFin from "@/components/SharkFin";
import SharkIssue from "@/components/SharkIssue";
import { site } from "@/content/site";
import { projectHref } from "@/content/project-pages";
import { sharkBytes } from "@/content/shark-bytes";
import { getIssues, issueNo, longDate } from "@/lib/shark-bytes";

export const metadata: Metadata = {
  title: sharkBytes.name,
  description: sharkBytes.dek,
  alternates: { canonical: "/shark-bytes", types: { "application/rss+xml": "/shark-bytes/feed.xml" } },
  openGraph: { images: [sharkBytes.shareImage], title: `${sharkBytes.name} · ${site.name}`, description: sharkBytes.dek, url: "/shark-bytes" },
};

export default function SharkBytesPage() {
  const issues = getIssues();
  const [latest] = issues;

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header home="/" />
      <main id="main" className="wrap project-page shark-bytes">
        <a className="ul mono-label muted back-link" href="/#projects">← All projects</a>
        <div className="grid pp-head">
          <span className="side"><SectionLabel>3.0 Projects · {sharkBytes.no}</SectionLabel></span>
          <h1 className="pp-title sb-title">
            {sharkBytes.name}
            <SharkFin className="sb-title-fin" />
          </h1>
          <p className="display-serif pp-dek">{sharkBytes.dek}</p>
          <dl className="pp-meta mono-label">
            {sharkBytes.meta.map((m) => (
              <div key={m.label}>
                <dt className="muted">{m.label}</dt>
                <dd>{m.value}</dd>
              </div>
            ))}
            <div>
              <dt className="muted">Issues</dt>
              <dd>{issues.length}</dd>
            </div>
            <div>
              <dt className="muted">Follow</dt>
              <dd><a className="ul" href="/shark-bytes/feed.xml">RSS feed</a></dd>
            </div>
          </dl>
        </div>

        {latest ? (
          <div className="sb-latest">
            <p className="grid mono-label sb-kicker"><span className="side">Latest issue</span></p>
            <SharkIssue issue={latest} />
            <p className="grid mono-label sb-permalink">
              <a className="ul" href={`/shark-bytes/${latest.slug}`}>Permalink to issue {issueNo(latest.number)} →</a>
            </p>
          </div>
        ) : (
          <p className="pp-body pp-placeholder">The first issue lands on Monday.</p>
        )}

        <section className="sb-archive" aria-labelledby="archive-label">
          <div className="grid sb-archive-head">
            <h2 id="archive-label" className="h-reset side mono-label">Archive</h2>
          </div>
          <ol className="sb-archive-list">
            {issues.map((i) => (
              <li key={i.slug}>
                <a className="sb-archive-row" href={`/shark-bytes/${i.slug}`}>
                  <span className="mono-small muted">{issueNo(i.number)}</span>
                  <span className="sb-archive-title">{i.title}</span>
                  <span className="mono-label muted sb-archive-date">{longDate(i.date)}</span>
                </a>
              </li>
            ))}
          </ol>
        </section>

        <div className="pp-sections sb-about">
          {sharkBytes.about.map((s) => (
            <section key={s.label} className="grid pp-section">
              <h2 className="h-reset side mono-label">{s.label}</h2>
              <p className="pp-body">{s.body}</p>
            </section>
          ))}
        </div>

        <footer className="grid pp-foot mono-label">
          <a className="ul" href="/#projects">← Back to the homepage</a>
          {projectHref("keel") ? <a className="ul pp-next" href={projectHref("keel")}>Next: Keel →</a> : null}
        </footer>
      </main>
    </>
  );
}

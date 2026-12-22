import type { Metadata } from "next";
import Header from "@/components/Header";
import SectionLabel from "@/components/SectionLabel";
import SharkFin from "@/components/SharkFin";
import SharkPicker, { type PickerEdition, type PickerIssue } from "@/components/SharkPicker";
import { site } from "@/content/site";
import { projectHref } from "@/content/project-pages";
import { sharkBytes } from "@/content/shark-bytes";
import { briefItems, getEditions, getIssues, issueNo, longDate } from "@/lib/shark-bytes";

export const metadata: Metadata = {
  title: sharkBytes.name,
  description: sharkBytes.dek,
  alternates: { canonical: "/shark-bytes", types: { "application/rss+xml": "/shark-bytes/feed.xml" } },
  openGraph: { images: [sharkBytes.shareImage], title: `${sharkBytes.name} · ${site.name}`, description: sharkBytes.dek, url: "/shark-bytes" },
};

export default function SharkBytesPage() {
  const issues = getIssues();
  const editions = getEditions();
  const names = new Map(editions.map((e) => [e.id, e.name]));
  const pickerEditions: PickerEdition[] = editions.map((e) => {
    const latest = issues.find((i) => i.edition === e.id);
    return {
      id: e.id,
      name: e.name,
      blurb: e.blurb,
      latest: latest
        ? { path: latest.path, number: issueNo(latest.number), date: latest.date, week: latest.week, title: latest.title, brief: briefItems(latest) }
        : undefined,
    };
  });
  const archive: PickerIssue[] = issues.map((i) => ({
    path: i.path,
    edition: i.edition,
    editionName: names.get(i.edition) ?? i.edition,
    number: issueNo(i.number),
    title: i.title,
    date: longDate(i.date),
  }));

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
              <dt className="muted">Issues so far</dt>
              <dd>{issues.length}</dd>
            </div>
            <div>
              <dt className="muted">Follow</dt>
              <dd><a className="ul" href="/shark-bytes/feed.xml">RSS feed</a></dd>
            </div>
          </dl>
          <p className="note sb-lede-disclaimer">{sharkBytes.disclaimer}</p>
        </div>

        <SharkPicker editions={pickerEditions} archive={archive} />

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

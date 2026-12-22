import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import SectionLabel from "@/components/SectionLabel";
import { site } from "@/content/site";
import { essays, getEssay } from "@/content/essays";

export const dynamicParams = false;

export function generateStaticParams() {
  return essays.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const e = getEssay((await params).slug);
  if (!e) return {};
  return {
    title: e.title,
    description: e.dek,
    alternates: { canonical: `/writing/${e.slug}` },
    openGraph: { type: "article", title: `${e.title} · ${site.name}`, description: e.dek, url: `/writing/${e.slug}` },
  };
}

const fmt = (d: string) =>
  new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

export default async function EssayPage({ params }: { params: Promise<{ slug: string }> }) {
  const e = getEssay((await params).slug);
  if (!e) notFound();
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header home="/" />
      <main id="main" className="wrap project-page essay">
        <a className="ul mono-label muted back-link" href="/#writing">← Field Notes</a>
        <article>
          <div className="grid pp-head">
            <span className="side"><SectionLabel>Field Notes · {e.no}</SectionLabel></span>
            <h1 className="essay-title">{e.title}</h1>
            <p className="display-serif pp-dek">{e.dek}</p>
            <p className="pp-meta mono-label muted"><span>{site.name}</span><span>{fmt(e.date)}</span></p>
          </div>
          <div className="essay-body">
            {e.sections.map((s, i) => (
              <section key={i} className="grid essay-section">
                {s.heading ? <h2 className="h-reset side mono-label">{s.heading}</h2> : <span className="side" />}
                <div className="essay-text">
                  {s.paras.map((p, j) => <p key={j}>{p}</p>)}
                </div>
              </section>
            ))}
          </div>
        </article>
        <footer className="grid pp-foot mono-label">
          <a className="ul" href="/#writing">← Back to the homepage</a>
          <a className="ul pp-next" href={site.linkedin} target="_blank" rel="noopener">Tell me where I'm wrong on LinkedIn ↗</a>
        </footer>
      </main>
    </>
  );
}

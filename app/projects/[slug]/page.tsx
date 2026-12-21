import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import SectionLabel from "@/components/SectionLabel";
import { shareImage, site } from "@/content/site";
import { getProjectPage, projectPages } from "@/content/project-pages";

export const dynamicParams = false;

export function generateStaticParams() {
  // A static build needs at least one page here. With none finished, build an unlinked "not found" page.
  if (!projectPages.length) return [{ slug: "none" }];
  return projectPages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const page = getProjectPage((await params).slug);
  if (!page) return {};
  return {
    title: page.title,
    description: page.dek,
    alternates: { canonical: `/projects/${page.slug}` },
    openGraph: { images: [shareImage], title: `${page.title} · ${site.name}`, description: page.dek, url: `/projects/${page.slug}` },
  };
}

export default async function ProjectPageView({ params }: { params: Promise<{ slug: string }> }) {
  const page = getProjectPage((await params).slug);
  if (!page) notFound();
  const i = projectPages.indexOf(page);
  const next = projectPages[(i + 1) % projectPages.length];

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header home="/" />
      <main id="main" className="wrap project-page">
        <a className="ul mono-label muted back-link" href="/#projects">← All projects</a>
        <div className="grid pp-head">
          <span className="side"><SectionLabel>3.0 Projects · {page.no}</SectionLabel></span>
          <h1 className="pp-title">{page.title}</h1>
          <p className="display-serif pp-dek">{page.dek}</p>
          <dl className="pp-meta mono-label">
            {page.meta.map((m) => (
              <div key={m.label}>
                <dt className="muted">{m.label}</dt>
                <dd>{m.href ? <a className="ul" href={m.href} target="_blank" rel="noopener">{m.value}</a> : m.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        {page.figures?.length ? (
          <div className="pp-figures">
            {page.figures.map((f) => (
              <figure key={f.src}>
                <img src={f.src} width={f.width} height={f.height} alt={f.alt} />
                <figcaption className="note">{f.caption}</figcaption>
              </figure>
            ))}
          </div>
        ) : null}
        <div className="pp-sections">
          {page.sections.map((s, n) => (
            <section key={s.label} className="grid pp-section">
              <h2 className="h-reset side mono-label">
                <span className="mono-num muted">{page.no}.{n + 1}</span> {s.label}
              </h2>
              <div className="pp-body">
                <p>{s.body}</p>
                {s.items ? (
                  <dl className="pp-items">
                    {s.items.map((x) => (
                      <div key={x.name}>
                        <dt>{x.name}</dt>
                        <dd>{x.text}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                {s.link ? <a className="ul mono-label pp-link" href={s.link.href} target="_blank" rel="noopener">{s.link.label}</a> : null}
              </div>
            </section>
          ))}
        </div>
        <footer className="grid pp-foot mono-label">
          <a className="ul" href="/#projects">← Back to the homepage</a>
          {next.slug !== page.slug ? (
            <a className="ul pp-next" href={`/projects/${next.slug}`}>Next: {next.title} →</a>
          ) : null}
        </footer>
      </main>
    </>
  );
}

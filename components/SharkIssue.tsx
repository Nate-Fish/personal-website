import type { Inline, Issue } from "@/lib/shark-bytes";
import { BRIEF_HEADING, briefItems, getEdition, issueNo, longDate } from "@/lib/shark-bytes";
import { sharkBytes } from "@/content/shark-bytes";
import SharkBrief from "./SharkBrief";

function Parts({ parts }: { parts: Inline[] }) {
  return (
    <>
      {parts.map((p, i) => {
        if (p.kind === "bold") return <strong key={i}>{p.text}</strong>;
        if (p.kind === "code") return <code key={i}>{p.text}</code>;
        if (p.kind === "link")
          return (
            <a key={i} className="sb-src" href={p.href} target="_blank" rel="noopener">
              {p.text}<span aria-hidden="true"> ↗</span>
            </a>
          );
        return <span key={i}>{p.text}</span>;
      })}
    </>
  );
}

export const briefHeading = (editionName: string, issue: Issue) =>
  `Shark Bytes · ${editionName} · week of ${issue.week}`;

// One issue, laid out on the site grid: section names in the margin, items in the main column.
// `headingLevel` lets the issue sit under a page h1 (h2 title) or be the page itself (h1 title).
export default function SharkIssue({ issue, asPage = false }: { issue: Issue; asPage?: boolean }) {
  const Title = asPage ? "h1" : "h2";
  const Heading = asPage ? "h2" : "h3";
  const no = issueNo(issue.number);
  const brief = briefItems(issue);
  const edition = getEdition(issue.edition);
  const editionName = edition?.name ?? issue.edition;
  const id = `issue-${issue.edition}-${issue.slug}`;
  return (
    <article className="sb-issue" aria-labelledby={id}>
      <header className="grid sb-issue-head">
        <p className="side mono-label sb-issue-no">
          <a className="ul" href={`/shark-bytes/${issue.edition}`}>{editionName}</a>
          <span className="accent">Issue {no}</span>
          <span className="muted">{longDate(issue.date)}</span>
        </p>
        <Title id={id} className={asPage ? "sb-issue-title sb-issue-title-page" : "sb-issue-title"}>
          {issue.title}
        </Title>
        <p className="mono-label muted sb-week">Week of {issue.week}</p>
      </header>
      {brief.length ? (
        <section className="grid sb-section sb-brief-section">
          <Heading className="h-reset side mono-label">
            <span className="mono-num muted">{no}.0</span> In brief
          </Heading>
          <SharkBrief items={brief} heading={briefHeading(editionName, issue)} />
        </section>
      ) : null}
      {issue.sections.filter((s) => !BRIEF_HEADING.test(s.heading)).map((s, n) => {
        const lead = n === 0 && /short version/i.test(s.heading);
        return (
          <section key={s.heading} className={`grid sb-section${lead ? " sb-lead" : ""}`}>
            <Heading className="h-reset side mono-label">
              <span className="mono-num muted">{no}.{n + 1}</span> {s.heading}
            </Heading>
            <div className="sb-body">
              {s.blocks.some((b) => b.kind === "bullet") ? (
                lead ? (
                  <ol>
                    {s.blocks.map((b, i) => (
                      <li key={i}><span className="sb-n mono-small accent" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span><span><Parts parts={b.parts} /></span></li>
                    ))}
                  </ol>
                ) : (
                  <ul>
                    {s.blocks.map((b, i) => (
                      <li key={i}><Parts parts={b.parts} /></li>
                    ))}
                  </ul>
                )
              ) : (
                s.blocks.map((b, i) => <p key={i}><Parts parts={b.parts} /></p>)
              )}
            </div>
          </section>
        );
      })}
      <p className="grid note sb-disclaimer"><span>{sharkBytes.disclaimer}</span></p>
    </article>
  );
}

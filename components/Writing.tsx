import { writing } from "@/content/writing";
import SectionLabel from "./SectionLabel";
import { essayForTopic } from "@/content/essays";

// A short strip until the first essay is published. The full-page masthead that goes
// with real essays is in git history (components/Writing.tsx before this change).
export default function Writing() {
  return (
    <section id="writing" className="writing" aria-labelledby="writing-label">
      <div className="wrap grid">
        <span className="side mono-label"><SectionLabel>4.0 Writing</SectionLabel></span>
        <div className="writing-head">
          <h2 id="writing-label" className="field-notes">{writing.title}</h2>
          <p className="writing-sub">{writing.sub}</p>
        </div>
        <div className="writing-topics">
          <h3 className="h-reset mono-label muted">Currently thinking about</h3>
          <ul>
            {writing.topics.map((t) => {
              const e = essayForTopic(t);
              return <li key={t}>{e ? <a className="topic-link" href={`/writing/${e.slug}`}>{t}<span className="topic-read mono-label"> Read →</span></a> : t}</li>;
            })}
          </ul>
          <p className="note">{writing.note}</p>
        </div>
      </div>
    </section>
  );
}

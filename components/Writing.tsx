import { writing } from "@/content/writing";
import SectionLabel from "./SectionLabel";

export default function Writing() {
  return (
    <section id="writing" className="writing" aria-labelledby="writing-label">
      <div className="masthead">
        <div className="wrap">
          <div className="grid masthead-top mono-label">
            <span className="side"><SectionLabel>4.0 Writing</SectionLabel></span>
            <span className="vol muted">Vol. 1</span>
            <span className="kind muted">Essays, observations, research</span>
          </div>
          <h2 id="writing-label" className="field-notes">{writing.title}</h2>
          <div className="grid masthead-foot">
            <p className="masthead-sub">{writing.sub}</p>
            <p className="note masthead-note">{writing.note}</p>
          </div>
        </div>
      </div>
      <div className="wrap topics-wrap">
        <div className="grid">
          <h3 className="h-reset mono-label muted side topics-label">Currently thinking about</h3>
          {writing.topics.map((t) => (
            <div key={t.no} className="topic">
              <div className="mono-small muted">{t.no}</div>
              <p>{t.title}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

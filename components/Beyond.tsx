import { beyond } from "@/content/beyond";
import SectionLabel from "./SectionLabel";
import RideLog from "./RideLog";

export default function Beyond() {
  const now = beyond.currently.filter((c) => c.value);
  return (
    <section id="beyond" className="dark beyond" aria-labelledby="beyond-label">
      <div className="wrap">
        <div className="grid section-head">
          <h2 id="beyond-label" className="h-reset side"><SectionLabel light>5.0 Beyond work</SectionLabel></h2>
          <p className="display-serif head-text wide">{beyond.heading}</p>
        </div>
        <div className="grid sub-section">
          <div className="side">
            <h3 className="h-reset mono-label paper">5.1 Snow · Ride log</h3>
            <p className="note side-note">(8) One day at a time, newest first. Use the arrows or the dates; on a phone, swipe.</p>
          </div>
          <div className="main-col"><RideLog /></div>
        </div>
        {now.length ? (
          <div className="grid sub-section currently">
            <h3 className="h-reset mono-label paper side">5.2 Currently</h3>
            {now.map((c) => (
              <div key={c.label} className="now-item">
                <div className="mono-label muted">{c.label}</div>
                <p>{c.value}</p>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

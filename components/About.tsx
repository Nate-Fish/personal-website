import { about } from "@/content/about";
import SectionLabel from "./SectionLabel";
import InkLead from "./InkLead";
import PortraitSwitch from "./PortraitSwitch";
import { photos } from "@/content/photos";

export default function About() {
  return (
    <section id="about" className="about wrap" aria-labelledby="about-label">
      <div className="grid about-grid">
        <div className="side about-label">
          <h2 id="about-label" className="h-reset"><SectionLabel>1.0 About</SectionLabel></h2>
          {about.note ? <p className="note side-note">{about.note}</p> : null}
        </div>
        <div className="main-col about-lead"><InkLead text={about.lead} /></div>
        {/* The portrait sits beside the chapters, its top on the first chapter rule. */}
        <div className="side about-portrait">
          <PortraitSwitch photo={photos.portrait.src} drawing={photos.portrait.drawing} alt={photos.portrait.alt} />
        </div>
        <div className="main-col chapters">
          {about.chapters.map((c) => (
            <div key={c.no} className="chapter">
              <div className="chapter-label">
                <span className="mono-label">{c.name}</span>
                <span className="mono-label muted">{c.where}</span>
              </div>
              <p>
                {c.body}
                {"aside" in c && c.aside ? <> <span className="muted">{c.aside}</span></> : null}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

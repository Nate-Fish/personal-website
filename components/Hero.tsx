import { site } from "@/content/site";
import ParseTree, { BRACKETS } from "./ParseTree";

export default function Hero() {
  return (
    <section id="top" className="hero wrap" aria-label="Introduction">
      <div className="hero-top mono-small">
        <span className="caps">Fig. 1 · A sentence, parsed</span>
        <span className="brackets">{BRACKETS}</span>
      </div>
      <ParseTree />
      <div className="hero-foot grid">
        <p className="note hero-note">{site.heroNote} <span className="hover-hint">{site.heroHint}</span></p>
        <p className="hero-intro">{site.intro}</p>
        <div className="hero-links mono-label">
          <a className="ul" href={site.linkedin} target="_blank" rel="noopener">LinkedIn ↗</a>
          <a className="ul" href="#about">Read on ↓</a>
        </div>
      </div>
    </section>
  );
}

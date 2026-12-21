import { contact } from "@/content/contact";
import { site } from "@/content/site";
import SectionLabel from "./SectionLabel";

export default function Contact() {
  const year = 2026;
  return (
    <section id="contact" className="contact" aria-labelledby="contact-label">
      <div className="wrap">
        <div className="grid contact-grid">
          <span className="full"><SectionLabel>6.0 Contact</SectionLabel></span>
          <h2 id="contact-label" className="contact-head">{contact.headline}</h2>
          <a className="ul contact-link" href={site.linkedin} target="_blank" rel="noopener">{contact.linkLabel} ↗</a>
          <p className="note contact-note">{contact.note}</p>
        </div>
        <footer className="grid footer mono-label muted">
          <span>© {year} {site.name}</span>
          <span>Set in Geist, Newsreader and Geist Mono</span>
          <span>Built with Next.js · Hosted on Cloudflare</span>
          <a className="ul ink back" href="#top">Back to top ↑</a>
        </footer>
      </div>
    </section>
  );
}

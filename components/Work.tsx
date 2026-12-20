"use client";

import { useState } from "react";
import { roles, workIntro } from "@/content/work";
import { site } from "@/content/site";
import SectionLabel from "./SectionLabel";
import VideoFeature from "./VideoFeature";

export default function Work() {
  const [open, setOpen] = useState(0);

  return (
    <section id="work" className="dark work" aria-labelledby="work-label">
      <div className="wrap">
        <div className="grid section-head">
          <h2 id="work-label" className="h-reset side"><SectionLabel light>2.0 Work</SectionLabel></h2>
          <p className="display-serif head-text">{workIntro.heading}</p>
          <p className="note head-note">{workIntro.note}</p>
        </div>

        <ul className="roles">
          {roles.map((r, i) => {
            const isOpen = open === i;
            const panel = `role-${i}`;
            return (
              <li key={r.no} className={`role${isOpen ? " open" : ""}`}>
                <h3 className="h-reset">
                  <button type="button" className="role-row" aria-expanded={isOpen} aria-controls={panel} onClick={() => setOpen(isOpen ? -1 : i)}>
                    <span className="role-no mono-small"><span className="mark" aria-hidden="true" />{r.no}</span>
                    <span className="role-name">{r.name}</span>
                    <span className="role-meta mono-label">{r.meta.map((m) => <span key={m}>{m}</span>)}</span>
                  </button>
                </h3>
                <div id={panel} className="role-panel" hidden={!isOpen}>
                  <div className={`grid-sub role-cols${r.learned ? "" : " two"}`}>
                    <div className="col-a">
                      <div className="mono-label muted">The problem</div>
                      <p>{r.problem}</p>
                    </div>
                    <div className="col-b">
                      <div className="mono-label muted">What I did</div>
                      <p>{r.did}</p>
                    </div>
                    {r.learned ? (
                      <div className="col-c">
                        <div className="mono-label muted">What I learned</div>
                        <p className="learned">{r.learned}</p>
                      </div>
                    ) : null}
                  </div>
                  {r.links?.length ? (
                    <div className="role-links mono-label">
                      {r.links.map((l) => (
                        <a key={l.href} className="link-accent" href={l.href} target="_blank" rel="noopener">{l.label} ↗</a>
                      ))}
                    </div>
                  ) : null}
                  {r.feature === "panw" ? <VideoFeature /> : null}
                </div>
              </li>
            );
          })}
        </ul>

        <div className="work-foot">
          <p className="note">{workIntro.earlier}</p>
          <a className="link-accent mono-label" href={site.linkedin} target="_blank" rel="noopener">Full history on LinkedIn ↗</a>
        </div>
      </div>
    </section>
  );
}

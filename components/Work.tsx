"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { roles, workIntro } from "@/content/work";
import { site } from "@/content/site";
import { about } from "@/content/about";
import SectionLabel from "./SectionLabel";
import VideoFeature from "./VideoFeature";
import CompanyLogo from "./CompanyLogo";

export default function Work() {
  // Every job starts open on desktop and closed on phones. The static HTML
  // can't know the screen size, so `null` means "use the default": rows render
  // open, and CSS hides them on narrow screens until this effect picks a side.
  const [open, setOpen] = useState<Set<number> | null>(null);
  useEffect(() => {
    const phone = window.matchMedia("(max-width: 760px)").matches;
    setOpen(phone ? new Set() : new Set(roles.map((_, i) => i)));
  }, []);
  // When a tall panel above the clicked row closes, the row would slide up
  // out from under the cursor. Remember where the row was and scroll so it
  // stays put.
  const anchor = useRef<{ el: HTMLElement; top: number } | null>(null);

  const toggle = (i: number, el: HTMLElement) => {
    anchor.current = { el, top: el.getBoundingClientRect().top };
    setOpen((prev) => {
      const next = new Set(prev ?? []);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  useLayoutEffect(() => {
    const a = anchor.current;
    anchor.current = null;
    if (!a) return;
    const shift = a.el.getBoundingClientRect().top - a.top;
    if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: "instant" as ScrollBehavior });
  }, [open]);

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
            const isOpen = open ? open.has(i) : true;
            const panel = `role-${i}`;
            return (
              <li key={r.no} className={`role${isOpen ? " open" : ""}${open ? "" : " auto"}`}>
                <h3 className="h-reset">
                  <button type="button" className="role-row" aria-expanded={isOpen} aria-controls={panel} onClick={(e) => toggle(i, e.currentTarget)}>
                    <span className="role-no mono-small"><span className="mark" aria-hidden="true" />{r.no}</span>
                    <span className="role-name">
                      {r.name.split(" ").slice(0, -1).join(" ")}{r.name.includes(" ") ? " " : ""}
                      <span className="role-tail">{r.name.split(" ").slice(-1)[0]}<CompanyLogo name={r.name} /></span>
                    </span>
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
                      <div className="mono-label muted">{r.feature === "panw" ? "What I do" : "What I did"}</div>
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
          <p className="note work-earlier">
            Before all this: Software engineer at Ciena, and computer science and linguistics at UCLA, where I was a{" "}
            <span className="paper">{about.education.honor}</span>, {about.education.honorNote}.
          </p>
          <a className="link-accent mono-label" href={site.linkedin} target="_blank" rel="noopener">Full history on LinkedIn ↗</a>
        </div>
      </div>
    </section>
  );
}

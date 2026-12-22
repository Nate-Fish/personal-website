"use client";

import { useState } from "react";
import { projects, projectsIntro, type Project } from "@/content/projects";
import SectionLabel from "./SectionLabel";
import SharkFin from "./SharkFin";

function Preview({ kind }: { kind: Project["preview"] }) {
  if (kind === "site") {
    return (
      <svg viewBox="0 0 280 150" className="preview-art" role="img" aria-label="The parse tree from this site's headline">
        <path d="M46.4 112V88H84.4V112M65.4 88V40H161.5V64M108 112V64H215V88M180.6 112V88H249.5V112" fill="none" stroke="var(--ink)" />
        <rect x="109.5" y="36" width="8" height="8" fill="var(--accent)" />
        <g fontFamily="var(--font-geist)" fontSize="15" fill="var(--ink)">
          <text x="22" y="134">Build</text><text x="78" y="134">it</text><text x="98" y="134">to</text><text x="125" y="134">understand</text><text x="243" y="134">it.</text>
        </g>
      </svg>
    );
  }
  if (kind === "keel") {
    const mods = ["Money", "Calendar", "Training", "Reading", "Travel", "To-dos", "Snow days"];
    const ys = mods.map((_, i) => 24 + i * 17);
    const mid = (ys[0] + ys[ys.length - 1]) / 2 - 3.5;
    const d = ys.map((y) => `M84 ${y - 3.5}H104`).join("") + `M104 ${ys[0] - 3.5}V${ys[ys.length - 1] - 3.5}M104 ${mid}H150M198 ${mid}H222`;
    return (
      <svg viewBox="0 0 280 150" className="preview-art" role="img" aria-label="Keel: seven parts of daily life joined in one app, connected to Claude">
        <path d={d} fill="none" stroke="var(--ink)" />
        <rect x="150" y={mid - 4} width="8" height="8" fill="var(--accent)" />
        <g fontFamily="var(--font-mono)" fontSize="10" fill="var(--graphite)">
          {mods.map((m, i) => <text key={m} x="20" y={ys[i]}>{m}</text>)}
          <text x="200" y={mid - 6}>MCP</text>
        </g>
        <g fontFamily="var(--font-geist)" fontSize="15" fill="var(--ink)">
          <text x="163" y={mid + 5}>Keel</text><text x="226" y={mid + 5}>Claude</text>
        </g>
      </svg>
    );
  }
  return (
    <div className="preview-art preview-news" aria-hidden="true">
      <div className="mono-label muted news-top"><span>Network security</span><span>Weekly</span></div>
      <div className="news-title">Shark Bytes</div>
      <div className="news-rule"><SharkFin className="news-fin" /></div>
    </div>
  );
}

// A project with its own page is a link; hovering or focusing it still updates the preview.
function Row({ p, selected, onSelect, children }: { p: Project; selected: boolean; onSelect: () => void; children: React.ReactNode }) {
  const cls = `log-row${selected ? " sel" : ""}`;
  if (p.href) {
    return <a className={cls} href={p.href} onMouseEnter={onSelect} onFocus={onSelect}>{children}</a>;
  }
  return (
    <button type="button" className={cls} aria-pressed={selected} onMouseEnter={onSelect} onFocus={onSelect} onClick={onSelect}>
      {children}
    </button>
  );
}

export default function Projects() {
  const [sel, setSel] = useState(0);
  const p = projects[sel];

  return (
    <section id="projects" className="projects wrap" aria-labelledby="projects-label">
      <div className="grid section-head">
        <h2 id="projects-label" className="h-reset side"><SectionLabel>3.0 Projects</SectionLabel></h2>
        <p className="display-serif head-text">{projectsIntro.heading}</p>
        <p className="note head-note">(3) <span className="preview-hint">{projectsIntro.hoverNote} </span>{projectsIntro.note}</p>
      </div>
      <div className="grid">
        <div className="log">
          <div className="log-head mono-label muted" aria-hidden="true">
            <span>No.</span><span>Entry</span><span>Tags</span><span className="right">Status</span>
          </div>
          <ul>
            {projects.map((x, i) => (
              <li key={x.no}>
                <Row p={x} selected={i === sel} onSelect={() => setSel(i)}>
                  <span className="mono-small muted">{x.no}</span>
                  <span className="log-entry">
                    <span className="log-title">{x.title}</span>
                    <span className="log-line">{x.line}</span>
                  </span>
                  <span className="mono-label muted log-tags">{x.tags}</span>
                  <span className="mono-label log-status"><span className={`dot${x.active ? " on" : ""}`} aria-hidden="true" />{x.status}{x.href ? <span className="log-go" aria-hidden="true"> →</span> : null}</span>
                </Row>
              </li>
            ))}
          </ul>
        </div>
        <aside className="preview" aria-live="polite">
          <div className="mono-label muted preview-head"><span>Preview</span><span>{p.no}</span></div>
          <div key={p.no} className="preview-body">
            <Preview kind={p.preview} />
            <p className="preview-note">{p.note}</p>
            {p.href ? <a className="ul mono-label preview-link" href={p.href}>Open the project page →</a> : null}
          </div>
        </aside>
      </div>
    </section>
  );
}

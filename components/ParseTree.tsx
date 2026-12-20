"use client";

import { useState } from "react";

/*
  The hero headline, drawn as a sentence with its syntax tree.
  [S [VP [V Build] [NP it]] [CP [C to] [VP [V understand] [NP it]]]]

  To change the headline, change WORDS, the tree paths and the labels together.
  Word widths are fixed with textLength so the tree lines up exactly in any browser.
*/

export const HEADLINE = "Build it to understand it.";
export const BRACKETS = "[S [VP [V Build] [NP it]] [CP [C to] [VP [V understand] [NP it]]]]";

const WORDS = [
  { t: "Build", x: 0, w: 257 },
  { t: "it", x: 295, w: 67 },
  { t: "to", x: 400, w: 105 },
  { t: "understand", x: 543, w: 583 },
  { t: "it.", x: 1164, w: 87 },
];

// Each segment has a key; PATHS_FOR lists the segments from a word up to the root.
const SEGMENTS: { k: string; d: string; step: 1 | 2 | 3 | 4 }[] = [
  { k: "A", d: "M128.5 262V196", step: 1 },
  { k: "B", d: "M328.5 262V196", step: 1 },
  { k: "F", d: "M452.5 262V132", step: 1 },
  { k: "G", d: "M834.5 262V196", step: 1 },
  { k: "H", d: "M1197.5 262V196", step: 1 },
  { k: "C", d: "M128.5 196H228.5", step: 2 },
  { k: "D", d: "M328.5 196H228.5", step: 2 },
  { k: "I", d: "M834.5 196H1016", step: 2 },
  { k: "J", d: "M1197.5 196H1016", step: 2 },
  { k: "K", d: "M1016 196V132", step: 2 },
  { k: "L", d: "M452.5 132H734.25", step: 3 },
  { k: "M", d: "M1016 132H734.25", step: 3 },
  { k: "N", d: "M734.25 132V68", step: 3 },
  { k: "E", d: "M228.5 196V68", step: 3 },
  { k: "O", d: "M228.5 68H481.4", step: 4 },
  { k: "P", d: "M734.25 68H481.4", step: 4 },
];
const PATHS_FOR = ["ACEO", "BDEO", "FLNP", "GIKMNP", "HJKMNP"];

const LABELS = [
  { t: "CP", x: 742, y: 122 },
  { t: "VP", x: 236.5, y: 186 },
  { t: "VP", x: 1024, y: 186 },
  { t: "V", x: 136.5, y: 256 },
  { t: "NP", x: 336.5, y: 256 },
  { t: "C", x: 460.5, y: 256 },
  { t: "V", x: 842.5, y: 256 },
  { t: "NP", x: 1205.5, y: 256 },
];

// Phone: the tree turns sideways and the words stack.
const M_WORDS = [
  { t: "Build", y: 52, w: 120 },
  { t: "it", y: 112, w: 31 },
  { t: "to", y: 172, w: 49 },
  { t: "understand", y: 232, w: 272 },
  { t: "it.", y: 292, w: 41 },
];
const M_SEGMENTS: { d: string; step: 1 | 2 | 3 | 4 }[] = [
  { d: "M56 36H76", step: 1 },
  { d: "M56 96H76", step: 1 },
  { d: "M36 156H76", step: 1 },
  { d: "M56 216H76", step: 1 },
  { d: "M56 276H76", step: 1 },
  { d: "M56 36V96", step: 2 },
  { d: "M56 216V276", step: 2 },
  { d: "M56 66H16", step: 2 },
  { d: "M56 246H36", step: 2 },
  { d: "M36 156V246", step: 3 },
  { d: "M36 201H16", step: 3 },
  { d: "M16 66V201", step: 4 },
];

export default function ParseTree() {
  const [hi, setHi] = useState(-1);
  const lit = hi >= 0 ? PATHS_FOR[hi] : "";

  return (
    <h1 className="headline">
      <span className="sr-only">{HEADLINE}</span>
      <svg className="tree tree-wide" viewBox="0 36 1312 364" aria-hidden="true">
        <g fill="none" strokeWidth="1">
          {SEGMENTS.map((s) => (
            <path key={s.k} className={`draw s${s.step}`} pathLength={1} d={s.d} vectorEffect="non-scaling-stroke"
              stroke={lit.includes(s.k) ? "var(--accent)" : "var(--ink)"} />
          ))}
        </g>
        <rect className="fade" x="477.4" y="64" width="8" height="8" fill="var(--accent)" />
        <g className="tree-labels">
          <text className="fade" x="493" y="58" fill="var(--accent)">S</text>
          {LABELS.map((l, i) => <text key={i} x={l.x} y={l.y}>{l.t}</text>)}
        </g>
        <g className="tree-words">
          {WORDS.map((w, i) => (
            <text key={i} x={w.x} y="372" textLength={w.w} lengthAdjust="spacing"
              onMouseEnter={() => setHi(i)} onMouseLeave={() => setHi(-1)}
              fill={hi === i ? "var(--accent)" : "var(--ink)"}>{w.t}</text>
          ))}
        </g>
      </svg>
      <svg className="tree tree-narrow" viewBox="0 0 360 310" aria-hidden="true">
        <g fill="none" stroke="var(--ink)" strokeWidth="1">
          {M_SEGMENTS.map((s, i) => (
            <path key={i} className={`draw s${s.step}`} pathLength={1} d={s.d} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
        <rect className="fade" x="12" y="129.5" width="8" height="8" fill="var(--accent)" />
        <g className="tree-labels small">
          <text className="fade" x="22" y="126" fill="var(--accent)">S</text>
          <text x="40" y="196">CP</text>
          <text x="60" y="61">VP</text>
          <text x="60" y="241">VP</text>
        </g>
        <g className="tree-words narrow">
          {M_WORDS.map((w, i) => (
            <text key={i} x="84" y={w.y} textLength={w.w} lengthAdjust="spacing">{w.t}</text>
          ))}
        </g>
      </svg>
    </h1>
  );
}

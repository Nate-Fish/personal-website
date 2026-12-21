"use client";

import { useRef, useState } from "react";
import type { SnowDay } from "@/content/beyond";

const fmt = (n: number) => n.toLocaleString("en-US");
const dt = (d: SnowDay) => new Date(`${d.date}T12:00:00Z`);
const fmtDate = (d: SnowDay, o: Intl.DateTimeFormatOptions) => dt(d).toLocaleDateString("en-US", { ...o, timeZone: "UTC" });
const P = (x: number) => x.toFixed(1);

type MapShape = { contours: string[]; lifts: string[]; runs: string[]; base: [number, number]; real: boolean };

// Draws the real GPS track when Keel provides one, otherwise a repeatable illustrative shape.
function mapFor(d: SnowDay): MapShape {
  const seed = Number(d.date.replace(/-/g, "")) % 233280;
  let t = seed;
  const r = () => { t = (t * 9301 + 49297) % 233280; return t / 233280; };
  r(); r();
  const peak: [number, number] = [250 + r() * 60, 70 + r() * 40];
  const contours = [1, 2, 3, 4, 5, 6].map((k) => {
    const R = 34 * k, ph = r() * 6.28;
    let p = "";
    for (let a = 0; a <= 64; a++) {
      const th = (a / 64) * Math.PI * 2;
      const rr = R * (1 + 0.14 * Math.sin(3 * th + ph) + 0.07 * Math.sin(5 * th + k));
      p += (a ? "L" : "M") + P(peak[0] + rr * Math.cos(th) * 1.25) + " " + P(peak[1] + rr * Math.sin(th));
    }
    return p + "Z";
  });

  if (d.track && (d.track.runs.length || d.track.lifts.length)) {
    // Real GPS lines, drawn in the same hand-drawn style as the illustrative maps.
    const all = [...d.track.runs, ...d.track.lifts].flat();
    const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const s = 300 / Math.max(maxX - minX, maxY - minY, 1e-9);
    const ox = 50 + (300 - (maxX - minX) * s) / 2, oy = 350 - (300 - (maxY - minY) * s) / 2;
    const px = (p: [number, number]): [number, number] => [ox + (p[0] - minX) * s, oy - (p[1] - minY) * s];
    // Smooth each line with a Catmull-Rom spline so it reads like the drawn style.
    const smooth = (seg: [number, number][]) => {
      const q = seg.map(px);
      if (q.length < 3) return "M" + q.map((p) => `${P(p[0])} ${P(p[1])}`).join("L");
      let out = `M${P(q[0][0])} ${P(q[0][1])}`;
      for (let i = 0; i < q.length - 1; i++) {
        const p0 = q[Math.max(0, i - 1)], p1 = q[i], p2 = q[i + 1], p3 = q[Math.min(q.length - 1, i + 2)];
        const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
        const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
        out += `C${P(c1[0])} ${P(c1[1])} ${P(c2[0])} ${P(c2[1])} ${P(p2[0])} ${P(p2[1])}`;
      }
      return out;
    };
    // Lifts as straight dashed lines from bottom to top, like the drawn maps.
    const lifts = d.track.lifts.map((seg) => {
      const [a, b] = [px(seg[0]), px(seg[seg.length - 1])];
      return `M${P(a[0])} ${P(a[1])}L${P(b[0])} ${P(b[1])}`;
    });
    // Highlight the run with the biggest drop in the accent colour by putting it first.
    const drops = d.track.drops ?? d.track.runs.map(() => 0);
    const order = d.track.runs.map((_, i) => i).sort((x, y) => drops[y] - drops[x]);
    const runs = order.map((i) => smooth(d.track!.runs[i]));
    const base = px(d.track.base ?? d.track.runs[0][0]);
    return { contours, lifts, runs, base, real: true };
  }

  const base: [number, number] = [70 + r() * 40, 320 + r() * 30];
  const tops: [number, number][] = [[peak[0] - 10, peak[1] + 18], [peak[0] - 110, peak[1] + 50], [peak[0] + 40, peak[1] + 90]];
  const lifts = tops.map((tp) => `M${P(base[0] + 8)} ${P(base[1])}L${P(tp[0])} ${P(tp[1])}`);
  const shown = Math.min(d.runs, 7);
  const runs: string[] = [];
  for (let k = 0; k < shown; k++) {
    const tp = tops[k % 3], off = (k - shown / 2) * 16 + (r() - 0.5) * 20, amp = 5 + r() * 9, f = 2 + Math.floor(r() * 3);
    const dx = base[0] - tp[0], dy = base[1] - tp[1], len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
    let p = "";
    for (let s = 0; s <= 40; s++) {
      const u = s / 40, w = Math.sin(u * Math.PI) * (off + amp * Math.sin(u * f * Math.PI));
      p += (s ? "L" : "M") + P(tp[0] + dx * u + nx * w) + " " + P(tp[1] + dy * u + ny * w);
    }
    runs.push(p);
  }
  return { contours, lifts, runs, base, real: false };
}

export default function RideLog({ days }: { days: SnowDay[] }) {
  const n = days.length;
  const [i, setI] = useState(0);
  const sx = useRef<number | null>(null);
  const go = (k: number) => setI(Math.max(0, Math.min(n - 1, k)));
  if (!n) return null;
  const max = Math.max(...days.map((x) => x.vertical));
  const d = days[i];
  const map = mapFor(d);

  return (
    <div className="ridelog" role="region" aria-roledescription="carousel" aria-label="Days on snow" tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); go(i + 1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); }
      }}>
      <div className="ride-bar">
        <div role="tablist" aria-label="Choose a day" className="rail">
          {days.map((x, j) => (
            <button key={x.date} type="button" role="tab" aria-selected={j === i} tabIndex={-1}
              className={`tick${j === i ? " on" : ""}`} onClick={() => go(j)}
              aria-label={`${fmtDate(x, { month: "short", day: "numeric" })}, ${x.resort}`}>
              <span className="tick-bar" style={{ height: Math.round((x.vertical / max) * 56) + 4 }} />
              <span className="tick-label">{fmtDate(x, { month: "short", day: "numeric" })}</span>
            </button>
          ))}
        </div>
        <div className="arrows">
          <button type="button" className="arw" aria-label="Newer day" onClick={() => go(i - 1)} disabled={i === 0}>←</button>
          <button type="button" className="arw" aria-label="Older day" onClick={() => go(i + 1)} disabled={i === n - 1}>→</button>
        </div>
      </div>

      <article key={d.date} className="ride-card" aria-live="polite"
        onPointerDown={(e) => { sx.current = e.clientX; }}
        onPointerUp={(e) => {
          if (sx.current == null) return;
          const dx = e.clientX - sx.current;
          sx.current = null;
          if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
        }}>
        <div className="ride-info">
          <div className="mono-label muted">Day {String(n - i).padStart(2, "0")} of {String(n).padStart(2, "0")} · {fmtDate(d, { weekday: "long" })}</div>
          <h3 className="ride-resort">{d.resort}</h3>
          <p className="ride-date">{fmtDate(d, { month: "long", day: "numeric", year: "numeric" })}</p>
          <dl className="ride-stats">
            <div><dt className="mono-label muted">Runs</dt><dd className="num">{d.runs}</dd></div>
            <div><dt className="mono-label muted">Feet of vertical</dt><dd className="num">{fmt(d.vertical)}</dd></div>
            <div><dt className="mono-label muted">Top speed</dt><dd className="num">{d.topSpeed}<span className="unit"> mph</span></dd></div>
            <div><dt className="mono-label muted">Snow</dt><dd className="snow">{d.snow}</dd></div>
          </dl>
        </div>
        <figure className="ride-map">
          <div className="map-frame">
          <svg viewBox="0 0 400 400" role="img" aria-label={`Map of the day at ${d.resort}${map.real ? "" : ", illustrative shape"}`}>
            <g fill="none" stroke="var(--line-dark)">{map.contours.map((c, k) => <path key={k} d={c} />)}</g>
            <g fill="none" stroke="var(--muted-dark)" strokeDasharray="3 4">{map.lifts.map((c, k) => <path key={k} d={c} />)}</g>
            <g fill="none" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
              {map.runs.map((c, k) => <path key={k} className="trk" pathLength={1} d={c} stroke={k === 0 ? "var(--accent)" : "var(--paper)"} />)}
            </g>
            <rect x={map.base[0] - 4} y={map.base[1] - 4} width="8" height="8" fill="var(--accent)" />
            <text x={map.base[0] + 10} y={map.base[1] + 16} className="map-text">Base</text>
            <text x="20" y="28" className="map-text caps">{d.resort} · {fmtDate(d, { month: "short", day: "numeric" })}</text>
          </svg>
            {/* Phones: arrows on the map itself, so it's clear you can swipe. */}
            <button type="button" className="arw map-arw prev" aria-label="Newer day" onClick={() => go(i - 1)} disabled={i === 0}>←</button>
            <button type="button" className="arw map-arw next" aria-label="Older day" onClick={() => go(i + 1)} disabled={i === n - 1}>→</button>
          </div>
          <figcaption className="note">
            <span className="legend"><span className="paper">—</span> Runs   ┄ Lifts   <span className="accent">■</span> Base</span>
            <span>{map.real ? "(6) My GPS track from Slopes, redrawn. The red line is the biggest drop of the day." : "(6) Illustrative track. The real GPS line appears once a GPX file is added."}</span>
          </figcaption>
        </figure>
      </article>
    </div>
  );
}

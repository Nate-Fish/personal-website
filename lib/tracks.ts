// Loads real GPS tracks for snow days at build time.
//
// For each day it looks, in order, for:
//   1. content/tracks/YYYY-MM-DD.gpx  (drop a Slopes export here by hand)
//   2. Keel: GET {KEEL_TRACKS_URL}/snow-days/YYYY-MM-DD/track  (GPX body)
//      with "Authorization: Bearer {KEEL_TRACKS_TOKEN}" when that is set.
// Days without a track keep the illustrative map.
//
// Nothing here runs in a visitor's browser: tracks are read once at build,
// simplified, projected to local metres and shipped as plain coordinates.

import { readFile } from "node:fs/promises";
import path from "node:path";
import type { SnowDay, Track } from "@/content/beyond";

type Pt = { lat: number; lon: number; ele: number | null; speed: number | null };

function parseGpx(xml: string): Pt[] {
  const pts: Pt[] = [];
  const re = /<trkpt\b([^>]*)>([\s\S]*?)<\/trkpt>|<trkpt\b([^>]*)\/>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) {
    const attrs = m[1] ?? m[3] ?? "";
    const lat = Number(/lat="([-\d.]+)"/.exec(attrs)?.[1]);
    const lon = Number(/lon="([-\d.]+)"/.exec(attrs)?.[1]);
    const eleM = m[2] ? /<ele>([-\d.]+)<\/ele>/.exec(m[2]) : null;
    const spM = m[2] ? /<(?:\w+:)?speed>([\d.]+)<\/(?:\w+:)?speed>/.exec(m[2]) : null;
    if (Number.isFinite(lat) && Number.isFinite(lon))
      pts.push({ lat, lon, ele: eleM ? Number(eleM[1]) : null, speed: spM ? Number(spM[1]) : null });
  }
  return pts;
}

// Ramer–Douglas–Peucker on projected points.
function simplify(pts: [number, number][], eps: number): [number, number][] {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]];
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1e-9;
  let max = 0, idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + b[0] * a[1] - b[1] * a[0]) / len;
    if (d > max) { max = d; idx = i; }
  }
  if (max <= eps) return [a, b];
  return [...simplify(pts.slice(0, idx + 1), eps).slice(0, -1), ...simplify(pts.slice(idx), eps)];
}

function toTrack(pts: Pt[]): Track | undefined {
  if (pts.length < 2) return undefined;
  const lat0 = pts.reduce((s, p) => s + p.lat, 0) / pts.length;
  const lon0 = pts.reduce((s, p) => s + p.lon, 0) / pts.length;
  const k = Math.cos((lat0 * Math.PI) / 180);
  // Local metres: x east, y north.
  const xy = (p: Pt): [number, number] => [(p.lon - lon0) * 111320 * k, (p.lat - lat0) * 110540];

  const hasEle = pts.filter((p) => p.ele !== null).length > pts.length / 2;
  if (!hasEle) return { runs: [simplify(pts.map(xy), 6)], lifts: [] };

  // Smooth elevation, then split the day into climbing (lift) and descending
  // (run) stretches. Short wobbles are folded into their neighbours.
  const W = 8;
  const ele = pts.map((_, i) => {
    let s = 0, n = 0;
    for (let j = Math.max(0, i - W); j <= Math.min(pts.length - 1, i + W); j++) { s += pts[j].ele ?? 0; n++; }
    return s / n;
  });
  type Seg = { from: number; to: number; up: boolean };
  const segs: Seg[] = [];
  for (let i = 1; i < pts.length; i++) {
    const up = ele[i] > ele[i - 1];
    const last = segs[segs.length - 1];
    if (last && last.up === up) last.to = i;
    else segs.push({ from: i - 1, to: i, up });
  }
  // Merge stretches with under 25 m of elevation change into the one before.
  const merged: Seg[] = [];
  for (const s of segs) {
    const change = Math.abs(ele[s.to] - ele[s.from]);
    const last = merged[merged.length - 1];
    if (last && (change < 25 || last.up === s.up)) last.to = s.to;
    else merged.push({ ...s });
  }
  // Re-label each merged stretch by its net direction, then join neighbours again.
  const final: Seg[] = [];
  for (const s of merged) {
    const up = ele[s.to] > ele[s.from];
    const last = final[final.length - 1];
    if (last && last.up === up) last.to = s.to;
    else final.push({ from: s.from, to: s.to, up });
  }
  const runs: [number, number][][] = [], lifts: [number, number][][] = [], drops: number[] = [];
  for (const s of final) {
    const drop = Math.abs(ele[s.to] - ele[s.from]);
    if (drop < 40) continue; // walking around the base, lift lines
    const raw = pts.slice(s.from, s.to + 1).map(xy);
    const line = simplify(raw, 6);
    // A descent that is almost a straight line is a gondola or a drive, not a run.
    const pathLen = raw.reduce((t, p, i) => (i ? t + Math.hypot(p[0] - raw[i - 1][0], p[1] - raw[i - 1][1]) : 0), 0);
    const straight = Math.hypot(raw[raw.length - 1][0] - raw[0][0], raw[raw.length - 1][1] - raw[0][1]);
    // A long gondola ride down moves at a steady ~4-5 m/s; a real run is faster most of the way.
    const speeds = pts.slice(s.from, s.to + 1).map((p) => p.speed).filter((v): v is number => v !== null);
    const sorted = [...speeds].sort((a, b) => a - b);
    const p80 = sorted[Math.floor(sorted.length * 0.8)] ?? 0;
    const slow = speeds.length > 10 && drop > 200 && p80 < 5;
    const transit = !s.up && ((straight > 300 && pathLen / straight < 1.12) || slow);
    if (s.up || transit) lifts.push(line);
    else { runs.push(line); drops.push(drop); }
  }
  return runs.length || lifts.length ? { runs, lifts, drops, base: xy(pts[0]) } : undefined;
}

async function fromFile(date: string): Promise<string | null> {
  try { return await readFile(path.join(process.cwd(), "content", "tracks", `${date}.gpx`), "utf8"); }
  catch { return null; }
}

async function fromKeel(date: string): Promise<string | null> {
  const base = process.env.KEEL_TRACKS_URL;
  if (!base) return null;
  try {
    const res = await fetch(`${base.replace(/\/$/, "")}/snow-days/${date}/track`, {
      headers: process.env.KEEL_TRACKS_TOKEN ? { Authorization: `Bearer ${process.env.KEEL_TRACKS_TOKEN}` } : {},
      cache: "force-cache",
    });
    return res.ok ? await res.text() : null;
  } catch {
    return null; // A Keel outage should never break the build.
  }
}

export { parseGpx, toTrack };

export async function withTracks(days: SnowDay[]): Promise<SnowDay[]> {
  return Promise.all(
    days.map(async (d) => {
      if (d.track) return d;
      const gpx = (await fromFile(d.date)) ?? (await fromKeel(d.date));
      const track = gpx ? toTrack(parseGpx(gpx)) : undefined;
      return track ? { ...d, track } : d;
    }),
  );
}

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

type Pt = { lat: number; lon: number; ele: number | null };

function parseGpx(xml: string): Pt[] {
  const pts: Pt[] = [];
  const re = /<trkpt\b([^>]*)>([\s\S]*?)<\/trkpt>|<trkpt\b([^>]*)\/>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) {
    const attrs = m[1] ?? m[3] ?? "";
    const lat = Number(/lat="([-\d.]+)"/.exec(attrs)?.[1]);
    const lon = Number(/lon="([-\d.]+)"/.exec(attrs)?.[1]);
    const eleM = m[2] ? /<ele>([-\d.]+)<\/ele>/.exec(m[2]) : null;
    if (Number.isFinite(lat) && Number.isFinite(lon)) pts.push({ lat, lon, ele: eleM ? Number(eleM[1]) : null });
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

  // Split into lift (climbing) and run (descending) segments by elevation trend.
  const runs: [number, number][][] = [], lifts: [number, number][][] = [];
  const hasEle = pts.filter((p) => p.ele !== null).length > pts.length / 2;
  let cur: Pt[] = [pts[0]], climbing: boolean | null = null;
  const flush = () => {
    if (cur.length > 1) (climbing ? lifts : runs).push(simplify(cur.map(xy), 6));
  };
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    if (hasEle) {
      // Look ahead ~10 points so GPS noise doesn't flip the state.
      const ahead = pts[Math.min(i + 10, pts.length - 1)];
      const up = (ahead.ele ?? 0) - (p.ele ?? 0) > 3;
      if (climbing === null) climbing = up;
      if (up !== climbing) { cur.push(p); flush(); cur = [p]; climbing = up; continue; }
    }
    cur.push(p);
  }
  flush();
  return runs.length || lifts.length ? { runs, lifts } : undefined;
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

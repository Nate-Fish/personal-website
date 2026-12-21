export const beyond = {
  heading: "Off the clock, I'm outside. In winter that means a snowboard, and a spreadsheet's worth of data about every day on it.",
};

export type SnowDay = {
  date: string; // YYYY-MM-DD
  resort: string;
  runs: number;
  vertical: number; // feet
  topSpeed: number; // mph
  snow: string;
  // Filled in at build time by lib/tracks.ts from a GPX file or Keel.
  // Without one, the map draws an illustrative shape and says so.
  track?: Track;
};

// Local metres (x east, y north), split into downhill runs and lift rides.
// base is where the day started (the first GPS point).
export type Track = { runs: [number, number][][]; lifts: [number, number][][]; drops?: number[]; base?: [number, number] };

// From Keel (snow_days), newest first.
export const snowDays: SnowDay[] = [
  { date: "2026-12-19", resort: "Kirkwood", runs: 26, vertical: 14764, topSpeed: 41, snow: "Spring / slush" },
  { date: "2026-12-13", resort: "Kirkwood", runs: 13, vertical: 11060, topSpeed: 37, snow: "Hardpack / icy" },
  { date: "2026-12-12", resort: "Heavenly", runs: 17, vertical: 17520, topSpeed: 37, snow: "Hardpack / icy" },
  { date: "2026-12-05", resort: "Kirkwood", runs: 10, vertical: 4419, topSpeed: 33, snow: "Powder" },
  { date: "2026-11-21", resort: "Heavenly", runs: 8, vertical: 6391, topSpeed: 54, snow: "Powder" },
];

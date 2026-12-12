import type { Night } from "./departure.ts";
export type Place = [number, number, number, number?];
// Anchored to interior wall faces. Entry hall, dining wing, kitchen,
// private suites, records floor and roof space.
export const mounts: Place[] = [
  [-13.4, 7.77, 0.99],
  [9.96, 7.78, 7.66],
  [-21.45, 7.78, -9.66],
  [26.09, 7.78, 1.34],
  [-20.3, 12.25, 1.34, 1],
  [7.3, 12.57, -9.66, 1],
  [22.64, 12.25, -3.34, 1],
  [-10.7, 16.75, -9.66, 2],
  [1, 16.75, 1.34, 2],
  [9.8, 21.25, -9.66, 3],
];
export const stations: Record<string, Place> = {
  bug: [113.03, 16, -102.26, 1],
  phone: [112.86, 15.56, -91.27, 1],
  beacon: [-94.26, 29.53, -120.46, 3],
  rescue: [-46.57, 6.42, 15.1],
  ...Object.fromEntries(mounts.map((v, i) => ["lens" + i, v])),
};
export const allMounted = (1 << mounts.length) - 1;
export const complete = (n: Night) =>
  n.ritual && n.bug && n.mounted === allMounted;
export const pad = { x: -48, z: 15, level: 0 };
export const remaining = (seconds: number) => {
  const s = Math.max(0, Math.ceil(seconds));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
};

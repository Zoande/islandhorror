import { amount, type Fittings } from "./fittings.ts";
import type { Point } from "./world.ts";
export const items: Record<string, [string, string, string]> = {
  cutters: [
    "Wire cutters",
    "Rust in the joint. The wire stretches between the stone piers look thin enough.",
    "M4 28 12 16l-2-5 4-8 2 7 3-7 3 8-2 5 8 12-4 1-8-12-8 12Z M14 13h4",
  ],
  bar: [
    "Pry bar",
    "Old shipyard iron. Lift boards or force a cell lock. The noise will travel.",
    "M5 26 23 5q6-5 6 4l-2 2-1-3L8 28H4Z",
  ],
  driver: [
    "Screwdriver",
    "A flat blade. The steel service shutters use the same screws.",
    "M5 23 14 14l4 4-9 10-5 1Z M16 16 26 6m-2 0 5-3-3 5",
  ],
  staff: [
    "Staff key",
    "Three notches, green enamel. Opens staff quarters and the east records room.",
    "M14 13a6 6 0 1 0-3 3l12 12 5-5-3-3-2 2-2-2 2-2-2-2-2 2Z M7 9h3",
  ],
  ward: [
    "Ward key",
    "Red tag. The number was filed off. Fits the sliding grilles below the house.",
    "M4 5h10v10H4Z M14 14l13 13m-4-4 4-4m-8 0 4-4M7 10h4",
  ],
  bandage: [
    "Bandage",
    "Clean gauze. Use to recover from a grab or bind a teammate’s wounds.",
    "M5 20 20 5q7-5 9 4L12 28Q2 30 5 20ZM11 14l7 7M14 11l7 7",
  ],
  kit: [
    "Medical case",
    "Enough supplies to bring a fallen survivor back on their feet here and now.",
    "M3 9H29V27H3Z M11 9V5H21V9M16 13v10m-5-5h10",
  ],
  wedge: [
    "Doorstop",
    "Jam a closed door for a few seconds. Pull it free before the Keeper breaks through.",
    "M3 22 21 9 29 13v10L11 26 3 24Z M11 26 29 13M21 9v9",
  ],
  bottle: [
    "Glass bottle",
    "Throw it against a hard surface. He listens for breaking glass.",
    "M21 3 29 11l-2 2-1-1-5 5-1 5-9 8-9-9 9-9 5-1 5-5-2-1ZM8 16l9 9",
  ],
  clock: [
    "Wind-up alarm",
    "Set it down. Eight seconds to get away before the bells start.",
    "M27 18a11 11 0 1 1-22 0 11 11 0 1 1 22 0ZM16 10v8l5 2M4 10Q1 2 11 4M21 4Q31 2 28 10M8 26l-2 3m18-3 2 3",
  ],
  glow: [
    "Light stick",
    "Snap and drop to mark a turn in the maze. Burns for three minutes.",
    "M5 23 23 5l4 4-18 18Z M9 19l4 4M21 8l4 4M5 23q-6 7 3 5",
  ],
  matches: [
    "Matchbook",
    "A sickly yellow flame. Leave a small votive burning as a landmark.",
    "M4 12h19v16H4ZM4 18h19M9 15V6m5 9V6m5 9V6M27 24V10q-5-4 0-8 5 6 0 8",
  ],
  battery: [
    "Spare cell",
    "A dry 6 volt cell. Press R to fit it to your flashlight.",
    "M10 6h12v23H10ZM13 6V3h6v3M10 16h12m-9-5h6m-3-3v6",
  ],
};
export type Drop = Required<Point> & {
  kind: string;
  y: number;
  inside?: string;
  born?: number;
  source?: number[];
  expires?: number;
};
export type Drops = Record<string, Drop | null>;
export function stock(fit: Fittings) {
  const out: Drops = {};
  function put(
    kind: string,
    x: number,
    y: number,
    z: number,
    level = 0,
    inside?: string,
  ) {
    out["i" + Object.keys(out).length] = { x, y, z, level, kind, inside };
  }
  put("battery", 10.29, 2.073, 159);
  put("glow", 7.7, 2.184, 154);
  put("cutters", 54.87, 5.94, 33.32);
  put("cutters", 35.76, 2.24, 128.43);
  put("bar", 23.94, 2.24, 128.39);
  put("driver", 78.88, 5.92, 19.77);
  put("battery", 45.83, 5.94, 33.35);
  put("bottle", -23.1, 6.41, -6.11);
  put("bottle", 17.25, 6.41, 5.69);
  put("bottle", 60.8, 5.94, 33.37);
  put("matches", -24.52, 6.41, -6.13);
  put("clock", 9.75, 6.41, -6.39);
  put("bandage", 56.49, 6.02, -16.01);
  put("kit", 64.95, 6.02, -16.01);
  put("bandage", 68.84, 6.02, -16.01);
  put("glow", 52.84, 6.02, -16.01);
  put("bandage", -16.89, 6.41, 4.76);
  put("battery", 25.48, 6.45, -17.67);
  // Explicit compartment locations resolve to stable fixture IDs at load.
  function socket(kind: string, name: string) {
    const i = fit.list.findIndex((f) => f.socket === name);
    if (i < 0) return;
    const f = fit.list[i];
    put(kind, f.x, f.y + 0.035, f.z, f.level, String(i));
  }
  function stash(
    kind: string,
    type: string,
    x: number,
    z: number,
    level = 0,
    drawer = 0,
  ) {
    const id = fit.list.findIndex(
      (f) =>
        f.kind === type &&
        f.level === level &&
        Math.abs(f.x - x) < 0.08 &&
        Math.abs(f.z - z) < 0.08,
    );
    if (id < 0) return;
    const f = fit.list[id + drawer];
    put(
      kind,
      f.x,
      f.y + (type === "drawer" ? 0.035 : -0.38),
      f.z,
      level,
      String(id + drawer),
    );
  }
  stash("wedge", "drawer", 16.67, 87.89, 0, 2);
  socket("ward", "admissions");
  stash("staff", "chest", -68, 37.74, 1);
  stash("bandage", "chest", -62.24, 47.74, 1);
  stash("battery", "drawer", -11.47, 4.04, 0, 2);
  stash("wedge", "drawer", -11.11, -6.88);
  stash("clock", "chest", -17.42, -56.42);
  stash("glow", "drawer", 23.23, -5.58);
  socket("kit", "casebook");
  stash("driver", "drawer", -17.37, -6.12);
  stash("glow", "chest", 3.5, -28, -1);
  stash("bandage", "chest", 10.5, -28, -1);
  stash("battery", "drawer", 4.23, -5.85, 2, 2);
  stash("bottle", "drawer", 4.23, 5.04, 2, 1);
  return out;
}
export function displayed(d: Drop, fit: Fittings, t: number): Drop | undefined {
  if (d.inside) {
    const f = fit.list[+d.inside],
      a = amount(fit.changes[d.inside], t);
    if (a < 0.3) return;
    const h = f.s * (0.49 * a - 0.22);
    return { ...d, x: d.x + (f.side ? h : 0), z: d.z + (f.side ? 0 : h) };
  }
  if (d.born !== undefined && d.source) {
    const u = Math.min(
      1,
      Math.max(0, (t - d.born) / (d.kind === "glass" ? 0.72 : 0.35)),
    );
    const [x, y, z] = d.source;
    return {
      ...d,
      x: x + (d.x - x) * u,
      y:
        y +
        (d.y - y) * u +
        Math.sin(u * Math.PI) * (d.kind === "glass" ? 1.5 : 0.21),
      z: z + (d.z - z) * u,
    };
  }
  return d;
}

import { smooth, distance, type Block, World, type Point } from "./world.ts";
export type Fixture = Required<Point> & {
  kind: string;
  style?: string;
  height?: number;
  metal?: boolean;
  paint?: number;
  socket?: string;
  y: number;
  w: number;
  side: boolean;
  s: number;
};
export type Change = {
  open: boolean;
  at: number;
  sign: number;
  forced?: boolean;
  wedge?: boolean;
  fast?: boolean;
};
export type Changes = Record<string, Change>;
export const locker = (f: Fixture) =>
  f.kind === "locker" || f.kind === "wardrobe";
export const bed = (f: Fixture) => f.kind === "bed" || f.kind === "clinic";
export function lock(f: Fixture) {
  if (f.kind === "wire") return "cutters";
  if (f.kind === "cage") return "ward";
  if (f.kind !== "door" || f.level !== 0) return "";
  if (
    (f.x === -20 && f.z === -54.5) ||
    f.x === -29 ||
    (f.x === 108 && f.z === -104)
  )
    return "bar";
  if ((f.x === 60 && f.z === -17) || (f.x === -58 && f.z === -4.5))
    return "driver";
  if ((f.x === 24 && f.z === -3) || (f.x === -64 && f.z === 33) || f.x === -98)
    return "staff";
  return "";
}
export const amount = (c: Change | undefined, t: number) => {
  if (!c) return 0;
  const u = smooth(c.at, c.at + (c.fast ? 0.24 : 0.58), t);
  return c.open ? u : 1 - u;
};
// One hinge calculation feeds the mesh, handle target and moving collision.
export function leaves(f: Fixture, c: Change | undefined, t: number) {
  const a = amount(c, t),
    side = f.side,
    half = f.kind === "door" && f.w > 1.8;
  const w = f.w / (half ? 2 : 1);
  return (half ? [1, -1] : [1]).map((s) => {
    const u = s * w * (Math.cos(a * 1.52) / 2) - (s * f.w) / 2,
      v = ((c?.sign ?? 1) * w * Math.sin(a * 1.52)) / 2;
    return {
      x: f.x + (side ? v : u),
      z: f.z + (side ? u : v),
      w,
      s,
      angle: side
        ? Math.PI / 2 - s * (c?.sign ?? 1) * a * 1.52
        : s * (c?.sign ?? 1) * a * 1.52,
    };
  });
}
export class Fittings {
  list: Fixture[];
  changes: Changes = {};
  last = "";
  constructor(list: Fixture[] = []) {
    this.list = list;
  }
  sync(w: World, t: number, changes: Changes) {
    this.changes = changes;
    let token = ":";
    for (const id in changes) {
      const c = changes[id];
      token +=
        id +
        ":" +
        c.at +
        ":" +
        (c.open ? 1 : 0) +
        ":" +
        Math.round(amount(c, t) * 8) +
        ",";
    }
    if (token === this.last) return;
    this.last = token;
    const fixed: Block[] = [],
      doors: Block[] = [];
    w.panes.clear();
    this.list.forEach((f, i) => {
      const c = changes[i],
        a = amount(c, t);
      if (f.kind === "window" && !c?.forced) w.panes.add(f);
      if (f.kind === "cage" || f.kind === "wire") {
        if (a < 0.7)
          fixed.push([
            f.x,
            f.z,
            f.side ? 0.08 : f.w,
            f.side ? f.w : 0.08,
            0,
            f.level,
          ]);
      } else if (f.kind === "door") {
        for (const l of leaves(f, c, t)) {
          const dx = Math.cos(l.angle),
            dz = Math.sin(l.angle);
          const n = Math.ceil(l.w / 0.28);
          for (let j = 0; j < n; j++) {
            const u = l.w * ((j + 0.5) / n - 0.5);
            (a > 0.94 ? fixed : doors).push([
              l.x + dx * u,
              l.z + dz * u,
              0.1 + Math.abs((dx * l.w) / n),
              0.1 + Math.abs((dz * l.w) / n),
              1,
              f.level,
            ]);
          }
        }
      }
    });
    w.fences = new World(fixed);
    w.doors = new World(doors);
    w.invalidate();
  }
  near(p: Point, r: number) {
    const out: { f: Fixture; id: string }[] = [];
    for (let i = 0; i < this.list.length; i++) {
      const f = this.list[i];
      if (
        f.level === (p.level ?? 0) &&
        Math.abs(f.x - p.x) < r &&
        distance(f, p) < r
      )
        out.push({ f, id: String(i) });
    }
    return out;
  }
}

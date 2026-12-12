import { Frontier } from "./frontier.ts";
// Metres, Y up. Bearings start at north (-Z), clockwise.
export type Point = { x: number; z: number; level?: number };
export type Block = [number, number, number, number, number, number?]; // centre, full extents, eye obstruction (0/1)
export type Lamp = [number, number, number, number, number, number, number];
export type Floor = {
  x: number;
  z: number;
  w: number;
  d: number;
  y: number;
  level: number;
};
export type Stair = {
  x: number;
  z: number;
  w: number;
  run: number;
  rise: number;
  y: number;
  low: number;
};
export type Station = Required<Point> & {
  role: number;
  leg: number;
  index: number;
  kind: "supper" | "keys" | "chart" | "cook" | "fold";
  stopX: number;
  stopZ: number;
  yaw: number;
};
export type Estate = {
  stations?: Station[];
  cover?: number[][];
  fixtures?: import("./fittings.ts").Fixture[];
  stairs?: Stair[];
  floors?: Floor[];
  blocks: Block[];
  lights: Lamp[];
};
export const clamp = (a: number, l = 0, h = 1) => Math.min(h, Math.max(l, a));
export function smooth(a: number, b: number, x: number) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.z - b.z);
export function rng(seed: number) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export const sites = [
  // x,z, footprint width/depth, elevation
  [20, 86, 10, 9, 5],
  [29, 134, 18, 14, 1.3],
  [28, -108, 18, 28, 8],
  [108, -96, 20, 16, 10],
  [-98, -114, 14, 14, 14],
  [-154, -57, 10, 12, 8],
  [-126, -36, 25, 24, 7],
  [-125, 0, 31, 24, 6],
  [-139, 30, 18, 20, 5],
  [-19, 112, 12, 9, 4],
  [94, -22, 27, 29, 5],
];
export function shore(x: number, z: number) {
  const a = Math.atan2(z, x);
  return (
    (1 - Math.cbrt((Math.abs(x) / 180) ** 3 + (Math.abs(z) / 155) ** 3)) * 155 +
    3.2 * Math.sin(5 * a) +
    2.4 * Math.cos(9 * a) +
    1.2 * Math.sin(0.28 * x + 0.17 * z)
  );
}
export function drive(z: number) {
  return (
    9 * smooth(75, 144, z) +
    7 *
      Math.sin((z - 76) * 0.088) *
      smooth(76, 88, z) *
      (1 - smooth(126, 144, z))
  );
}
export function terrain(x: number, z: number) {
  const rim = Math.max(Math.abs(x) - 98, Math.abs(z) - 78);
  if (rim <= 0) return 5;
  const s = shore(x, z),
    n =
      Math.sin(0.117 * x + z * 0.18) * Math.sin(0.21 * z) +
      0.4 * Math.cos(0.32 * x - 0.11 * z);
  const cliff = smooth(24, -66, z);
  const hill = 5.7 + 2.35 * n + cliff * 3.1 + Math.cos(0.1 * x) * 1.47;
  let h = Math.min((s - 3) * (0.26 + cliff * 1.16), hill);
  const road = 1.3 + 3.7 * smooth(144, 90, z);
  h +=
    (road - h) *
    smooth(16, 3, Math.abs(x - drive(z))) *
    smooth(153, 144, z) *
    smooth(74, 82, z);
  h += (5 - h) * smooth(18, 0, rim);
  for (const [a, b, w, d, y] of sites) {
    const margin = Math.max(Math.abs(x - a) - w / 2, Math.abs(z - b) - d / 2);
    if (margin < 11) h += (y - h) * smooth(11, 1, margin);
  }
  if (x < -98 && x >= -154 && z >= 10 && z <= 42)
    h +=
      Math.max(0, 5 - h) *
      smooth(9, 3, Math.abs(z - 20)) *
      smooth(-154, -146, x);
  if (x > 98 && x < 171) {
    const along = clamp((x - 103) / 61);
    const lane = 3 + along * 16.5;
    h +=
      (5 - along * 3.7 - h) *
      smooth(9, 3.8, Math.abs(z - lane)) *
      smooth(171, 164, x);
  }
  return h;
}
export function pier(x: number, z: number, r = 0) {
  return (
    x >= 164 &&
    ((x < 188 - r && Math.abs(z - 20) < 2.78 - r) ||
      (x > 181.8 + r && x < 188.2 - r && Math.abs(z - 20) < 9.6 - r) ||
      (x > 187 && x <= 191.65 - r && Math.abs(z - 20) < 1.33 - r))
  );
}
export function cockpit(x: number, z: number, r = 0) {
  return (
    (x > 4.49 + r && x < 6.56 - r && z > 162.26 + r && z < 164.43 - r) ||
    (x >= 6.15 - r && x < 7.6 && z > 162.52 + r && z < 164.13 - r)
  );
}
export function deck(x: number, z: number) {
  return Math.abs(x - 9) < 1.9 && z >= 144 && z < 166;
}
export function ground(x: number, z: number) {
  if (cockpit(x, z)) return 1.23;
  if (deck(x, z) || pier(x, z)) return 1.3;
  if (Math.abs(x) <= 30 && z >= -29.2 && z <= 13.2) return 5.54;
  if (Math.abs(x) <= 30 && z > 13.2 && z < 15)
    return 5 + (0.54 * (15 - z)) / 1.8;
  if (Math.abs(x) <= 30 && z < -29.2 && z > -31)
    return 5 + (0.54 * (z + 31)) / 1.8;
  if (z >= -29.2 && z <= 13.2 && Math.abs(x) < 31.8)
    return 5 + (0.54 * (31.8 - Math.abs(x))) / 1.8;
  return terrain(x, z);
}

const width = 800,
  plane = width * width;
const key = (x: number, z: number, level = 0) =>
  Math.round(x * 2) +
  400 +
  (Math.round(z * 2) + 400) * width +
  (level + 1) * plane;
const point = (i: number): Point => ({
  x: ((i % width) - 400) / 2,
  z: ((Math.floor(i / width) % width) - 400) / 2,
  level: Math.floor(i / plane) - 1,
});
const bucket = (x: number, z: number, level: number) =>
  Math.floor(x / 4) + 128 * Math.floor(z / 4) + level * 16384;

export class World {
  cover: number[][] = [];
  concealed(p: Point) {
    return (
      !p.level &&
      this.cover.some(
        ([x, z, w, d]) =>
          Math.abs(p.x - x) < w / 2 + 0.24 && Math.abs(p.z - z) < d / 2 + 0.24,
      )
    );
  }
  panes = new Set<import("./fittings.ts").Fixture>();
  windows: import("./fittings.ts").Fixture[] = [];
  fences?: World;
  doors?: World;
  private routing = false;
  invalidate() {
    this.cells.clear();
  }
  buckets = new Map<number, Block[]>();
  floors: Floor[];
  stairs: Stair[];
  private cells = new Map<number, number>();
  constructor(data: Estate | Block[]) {
    const {
      blocks,
      floors = [],
      stairs = [],
    } = Array.isArray(data) ? ({ blocks: data } as Estate) : data;
    if (!Array.isArray(data))
      this.windows = data.fixtures?.filter((f) => f.kind === "window") ?? [];
    if (!Array.isArray(data)) this.cover = data.cover ?? [];
    this.stairs = stairs;
    this.floors = floors;
    for (const b of blocks) {
      const [x, z, w, d, , floor = 0] = b;
      for (
        let i = Math.floor((x - w / 2 - 1) / 4);
        i <= Math.floor((x + w / 2 + 1) / 4);
        i++
      )
        for (
          let j = Math.floor((z - d / 2 - 1) / 4);
          j <= Math.floor((z + d / 2 + 1) / 4);
          j++
        ) {
          const k = bucket(i * 4, j * 4, floor);
          if (!this.buckets.has(k)) this.buckets.set(k, []);
          this.buckets.get(k)!.push(b);
        }
    }
  }
  blocked(x: number, z: number, r: number, vision = false, level = 0) {
    if (
      this.fences?.blocked(x, z, r, vision, level) ||
      (!this.routing && this.doors?.blocked(x, z, r, vision, level))
    )
      return true;
    const blocks = this.buckets.get(bucket(x, z, level));
    if (blocks)
      for (const [a, b, w, d, tall] of blocks) {
        if (
          (!vision || tall) &&
          Math.abs(x - a) < w * 0.5 + r &&
          Math.abs(z - b) < d * 0.5 + r
        )
          return true;
      }
    return false;
  }
  private ramp(x: number, z: number, level: number) {
    for (const s of this.stairs) {
      if (
        (s.low === level || s.low + 1 === level) &&
        Math.abs(x - s.x) <= s.w / 2 &&
        z >= s.z - s.run &&
        z <= s.z
      )
        return s;
    }
  }
  // Floors exchange ownership at the mid-flight seam. The side walls prevent
  // lateral transitions, while vertical height is continuous across the seam.
  private transition(x: number, z: number, level: number) {
    const s = this.ramp(x, z, level);
    if (!s) return level;
    const seam = s.z - s.run / 2;
    const next = s.low + Number(z <= seam + 1e-8);
    // A grid step can span the seam but must never jump over an end rail
    // and land a whole storey away on the other end of the flight.
    return next === level || Math.abs(z - seam) <= 0.501 ? next : NaN;
  }
  private floor(x: number, z: number, level: number) {
    return this.floors.find(
      (f) =>
        f.level === level &&
        Math.abs(x - f.x) <= f.w / 2 &&
        Math.abs(z - f.z) <= f.d / 2,
    );
  }
  height(p: Point) {
    const { x, z, level = 0 } = p,
      s = this.ramp(x, z, level);
    if (s) return s.y + (s.rise * (s.z - z)) / s.run;
    return this.floor(x, z, level)?.y ?? ground(x, z);
  }
  private landed = false;
  private launched = false;
  traffic(
    n: { rescue: number; departed: number; launched: boolean },
    time: number,
  ) {
    this.landed = !!n.rescue && time >= n.rescue && !n.departed;
    this.launched = n.launched;
  }
  free(x: number, z: number, r = 0.28, level = 0) {
    if (!Number.isFinite(level) || this.blocked(x, z, r, false, level))
      return false;
    if (level !== 0) return !!this.floor(x, z, level);
    if (
      this.landed &&
      Math.abs(x + 48) < 1.36 + r &&
      z > 11.6 - r &&
      z < 17.5 + r
    )
      return false;
    if (pier(x, z, r) || (!this.launched && cockpit(x, z, r))) return true;
    if (deck(x, z)) return Math.abs(x - 9) < 1.9 - r && z < 166 - r;
    return terrain(x, z) > 0.24 && !(Math.abs(x - 9) < 2.1 && z >= 144);
  }
  private advance(p: Point, x: number, z: number) {
    const level = this.transition(x, z, p.level ?? 0);
    if (this.free(x, z, 0.28, level)) {
      p.x = x;
      p.z = z;
      p.level = level;
    }
  }
  move(p: Point, dx: number, dz: number) {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.11));
    for (let i = 0; i < n; i++) {
      this.advance(p, p.x + dx / n, p.z);
      this.advance(p, p.x, p.z + dz / n);
    }
  }
  clear(a: Point, b: Point, walk = false) {
    const n = Math.max(1, Math.ceil(distance(a, b) / 0.12)),
      h = this.height(a) + 1.62,
      k = this.height(b) + 1.38;
    let level = a.level ?? 0;
    for (let i = 1; i <= n; i++) {
      const t = i / n,
        x = a.x + (b.x - a.x) * t,
        z = a.z + (b.z - a.z) * t;
      level = this.transition(x, z, level);
      if (!Number.isFinite(level)) return false;
      if (
        walk
          ? !this.free(x, z, 0.28, level)
          : this.blocked(x, z, 0.025, true, level) ||
            this.height({ x, z, level }) > h + (k - h) * t
      )
        return false;
    }
    return level === (b.level ?? 0);
  }
  // Lazy, layered half-metre navigation graph. All movement and route smoothing
  // use the same ramp test; upper floors never project onto the ground grid.
  private cell(x: number, z: number, level: number) {
    const id = key(x, z, level);
    const cached = this.cells.get(id);
    if (cached !== undefined) return cached;
    level = this.transition(x, z, level);
    const res = this.free(x, z, 0.365, level) ? key(x, z, level) : -1;
    this.cells.set(id, res);
    return res;
  }
  route(from: Point, to: Point) {
    this.routing = true;
    try {
      return this.search(from, to);
    } finally {
      this.routing = false;
    }
  }
  private search(from: Point, to: Point) {
    const nearest = (p: Point, requireLine: boolean) => {
      let best = Infinity,
        selected = -1;
      const origin = point(key(p.x, p.z, p.level));
      for (let i = -3; i <= 3; i++)
        for (let j = -3; j <= 3; j++) {
          const id = this.cell(
            origin.x + i / 2,
            origin.z + j / 2,
            origin.level!,
          );
          if (id < 0) continue;
          const q = point(id),
            d = distance(p, q);
          if (
            d < best &&
            q.level === (p.level ?? 0) &&
            (!requireLine || this.clear(p, q, true))
          ) {
            best = d;
            selected = id;
          }
        }
      return selected;
    };
    const start = nearest(from, true),
      goal = nearest(to, false);
    if (start < 0 || goal < 0) return [];
    const prev = new Map([[start, -1]]),
      cost = new Map([[start, 0]]);
    const queue = new Frontier(),
      closed = new Set<number>();
    queue.push(start, 0, 0);
    const target = point(goal);
    // Weighted Manhattan distance via a possible stair seam. A search for a
    // different floor should approach a stair, not circle the floor below it.
    // Detached towers share numeric levels. Prefer the staircase whose first
    // landing is in the destination building, even for higher floors.
    const arrival =
      target.level! > 0 ? this.floor(target.x, target.z, 1) : undefined;
    const estimate = (q: Point) => {
      const manhattan = Math.abs(target.x - q.x) + Math.abs(target.z - q.z);
      if (q.level === target.level) return manhattan;
      let via = Infinity;
      const low = q.level! < target.level! ? q.level! : q.level! - 1;
      for (const s of this.stairs) {
        if (s.low !== low) continue;
        if (
          arrival &&
          q.level! < target.level! &&
          (Math.abs(s.x - arrival.x) > arrival.w / 2 ||
            Math.abs(s.z - arrival.z) > arrival.d / 2)
        )
          continue;
        const z = s.z - s.run / 2;
        via = Math.min(
          via,
          Math.abs(s.x - q.x) +
            Math.abs(z - q.z) +
            Math.abs(target.x - s.x) +
            Math.abs(target.z - z),
        );
      }
      return (
        Math.min(via, manhattan + 100) + Math.abs(q.level! - target.level!) * 34
      );
    };
    let end = start,
      best = Infinity;
    // An unreachable sound should yield the closest investigated position.
    for (let i = 0; i < 35000; i++) {
      const entry = queue.pop();
      if (!entry) break;
      const { id, cost: g } = entry;
      if (g !== cost.get(id) || closed.has(id)) continue;
      closed.add(id);
      const p = point(id),
        level = p.level!;
      const d =
        (p.x - to.x) ** 2 +
        (p.z - to.z) ** 2 +
        1e6 * (level - (to.level ?? 0)) ** 2;
      if (d < best) {
        best = d;
        end = id;
      }
      if (id === goal) {
        end = id;
        break;
      }
      for (const next of [
        this.cell(p.x + 0.5, p.z, level),
        this.cell(p.x - 0.5, p.z, level),
        this.cell(p.x, p.z + 0.5, level),
        this.cell(p.x, p.z - 0.5, level),
      ]) {
        if (
          next >= 0 &&
          !closed.has(next) &&
          (cost.get(next) ?? Infinity) > g + 0.5
        ) {
          prev.set(next, id);
          cost.set(next, g + 0.5);
          queue.push(next, g + 0.5, g + 0.5 + estimate(point(next)) * 1.29);
        }
      }
    }
    const path: Point[] = [];
    while (end !== start) {
      path.push(point(end));
      end = prev.get(end)!;
    }
    return path.reverse();
  }
}
export function sheltered(x: number, z: number) {
  return [
    [94, -22, 24, 26],
    [185, 20, 6, 19],
    [0, -10, 58, 36],
    [0, 10, 21, 5],
    [-46, -53, 11, 8],
    [-20, -59, 9, 9],
    [20, -59, 11, 9],
    [79, 22, 9, 14],
    [-58, 0, 10, 9],
    [60, -7, 22, 20],
    [52, 40, 22, 16],
    [-64, 41, 20, 16],
    [48, -52, 14, 14],
    ...sites.slice(0, 6),
  ].some(([a, b, w, d]) => Math.abs(x - a) < w / 2 && Math.abs(z - b) < d / 2);
}

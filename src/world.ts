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
export type Estate = {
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
export function shore(x: number, z: number) {
  const a = Math.atan2(z, x);
  return (
    (1 -
      Math.pow(
        Math.pow(Math.abs(x) / 64, 3) + Math.pow(Math.abs(z) / 54, 3),
        1 / 3,
      )) *
      55 +
    1.7 * Math.sin(5 * a) +
    1.4 * Math.cos(9 * a) +
    0.75 * Math.sin(0.53 * x + 0.28 * z)
  );
}
export function drive(z: number) {
  return 9 * smooth(22, 48, z);
}
export function terrain(x: number, z: number) {
  const s = shore(x, z),
    n =
      Math.sin(0.37 * x + z * 0.18) * Math.sin(0.41 * z) +
      0.4 * Math.cos(0.92 * x - 0.41 * z);
  const rim = Math.min(40 - Math.abs(x), z + 35, 23 - z);
  const coast =
    Math.min(5, (s - 2) * 0.31) +
    n * 0.48 +
    (0.8 + 1.6 * Math.cos(0.16 * z + 0.12 * x)) * smooth(1, 10, s);
  const road = 1.3 + 3.7 * smooth(48, 23, z);
  let h =
    coast +
    (road - coast) * smooth(12, 2, Math.abs(x - drive(z))) * smooth(53, 48, z);
  h += (5 - h) * smooth(-11, 0, rim);
  return h;
}
export function deck(x: number, z: number) {
  return Math.abs(x - 9) < 1.9 && z >= 48 && z < 70;
}
export function ground(x: number, z: number) {
  if (deck(x, z)) return 1.3;
  if (Math.abs(x) <= 20.2 && z >= -11.2 && z <= 13.2) return 5.54;
  if (Math.abs(x) <= 20.2 && z > 13.2 && z < 15)
    return 5 + (0.54 * (15 - z)) / 1.8;
  if (Math.abs(x) <= 20.2 && z < -11.2 && z > -13)
    return 5 + (0.54 * (z + 13)) / 1.8;
  if (z >= -11.2 && z <= 13.2 && Math.abs(x) < 22)
    return 5 + (0.54 * (22 - Math.abs(x))) / 1.8;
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
    return s ? s.low + Number(z <= s.z - s.run / 2) : level;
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
  free(x: number, z: number, r = 0.28, level = 0) {
    if (this.blocked(x, z, r, false, level)) return false;
    if (level !== 0) return !!this.floor(x, z, level);
    if (deck(x, z)) return Math.abs(x - 9) < 1.9 - r && z < 70 - r;
    return terrain(x, z) > 0.24 && !(Math.abs(x - 9) < 2.1 && z >= 48);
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
      queue = [start];
    let end = start,
      best = Infinity;
    for (let i = 0; i < queue.length; i++) {
      const id = queue[i],
        p = point(id),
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
        if (next >= 0 && !prev.has(next)) {
          prev.set(next, id);
          queue.push(next);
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
  return (
    (Math.abs(x) < 19 && z < 8 && z > -10) ||
    (x > 28.8 && x < 39.2 && z >= 0.5 && z < 4.4) ||
    (Math.abs(x) < 10.3 && z >= 8 && z < 12.6) ||
    [
      [-29, -25, 11, 8],
      [-10, -27, 9, 9],
      [15, -27, 11, 9],
      [34, -3, 8, 7],
      [-32, 11, 10, 9],
    ].some(([a, b, w, d]) => Math.abs(x - a) < w / 2 && Math.abs(z - b) < d / 2)
  );
}

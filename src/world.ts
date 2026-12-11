// Metres, Y up. Bearings start at north (-Z), clockwise.
export type Point = { x: number; z: number };
export type Block = [number, number, number, number, number]; // centre, full extents, eye obstruction (0/1)
export type Lamp = [number, number, number, number, number, number, number];
export type Estate = { blocks: Block[]; lights: Lamp[] };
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

const width = 300,
  step = 0.5,
  cell = (a: number) => Math.round(a / step) + 150;
const key = (x: number, z: number) => cell(x) + width * cell(z);
const point = (i: number) => ({
  x: ((i % width) - 150) * step,
  z: (Math.floor(i / width) - 150) * step,
});
export class World {
  buckets = new Map<number, Block[]>();
  open = new Uint8Array(width * width);
  constructor(blocks: Block[]) {
    for (const b of blocks) {
      const [x, z, w, d] = b;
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
          const k = i + j * 100;
          if (!this.buckets.has(k)) this.buckets.set(k, []);
          this.buckets.get(k)!.push(b);
        }
    }
    for (let i = 0; i < this.open.length; i++) {
      const { x, z } = point(i);
      this.open[i] = +this.free(x, z, 0.37);
    }
  }
  blocked(x: number, z: number, r: number, vision = false) {
    const blocks = this.buckets.get(
      Math.floor(x / 4) + 100 * Math.floor(z / 4),
    );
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
  free(x: number, z: number, r = 0.28) {
    if (this.blocked(x, z, r)) return false;
    if (deck(x, z)) return Math.abs(x - 9) < 1.9 - r && z < 70 - r;
    return terrain(x, z) > 0.24 && !(Math.abs(x - 9) < 2.1 && z >= 48);
  }
  move(p: Point, x: number, z: number) {
    if (this.free(p.x + x, p.z)) p.x += x;
    if (this.free(p.x, p.z + z)) p.z += z;
  }
  clear(a: Point, b: Point, walk = false) {
    const n = Math.ceil(distance(a, b) / 0.12),
      h = ground(a.x, a.z) + 1.62,
      k = ground(b.x, b.z) + 1.38;
    for (let i = 1; i <= n; i++) {
      const t = i / n,
        x = a.x + (b.x - a.x) * t,
        z = a.z + (b.z - a.z) * t;
      if (
        walk
          ? !this.free(x, z, 0.28)
          : this.blocked(x, z, 0.025, true) || terrain(x, z) > h + (k - h) * t
      )
        return false;
    }
    return true;
  }
  // Flood once per route, choosing the closest reachable point for obstructed goals.
  route(from: Point, to: Point) {
    let start = key(from.x, from.z),
      best = Infinity;
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++) {
        const id = key(from.x, from.z) + i + j * width,
          d = distance(point(id), from);
        if (this.open[id] && d < best && this.clear(from, point(id), true)) {
          start = id;
          best = d;
        }
      }
    const prev = new Int32Array(this.open.length),
      queue = new Int32Array(prev.length);
    let end = start,
      tail = 1;
    best = Infinity;
    queue[0] = start;
    prev[start] = -1;
    for (let head = 0; head < tail; head++) {
      const a = queue[head],
        p = point(a),
        d = (p.x - to.x) ** 2 + (p.z - to.z) ** 2;
      if (d < best) {
        best = d;
        end = a;
        if (d < 0.13) break;
      }
      for (const b of [a - 1, a + 1, a - width, a + width]) {
        if (this.open[b] && !prev[b]) {
          prev[b] = a;
          queue[tail++] = b;
        }
      }
    }
    const result: Point[] = [];
    while (end !== start) {
      result.push(point(end));
      end = prev[end];
    }
    return result.reverse();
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

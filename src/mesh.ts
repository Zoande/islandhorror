import { litter } from "./paths.ts";
import { drive, terrain, rng, shore, type Estate } from "./world.ts";
export type V = [number, number, number];
const { sin, cos, PI } = Math;
const TAU = 2 * PI;
export const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const scale = (a: V, t: number): V => [a[0] * t, a[1] * t, a[2] * t];
export const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V, b: V): V => [
  a[1] * b[2] - b[1] * a[2],
  a[2] * b[0] - b[2] * a[0],
  a[0] * b[1] - b[0] * a[1],
];
const unit = (a: V) => scale(a, 1 / (Math.hypot(...a) || 1));
const radial = (a: number, r: number, h: number): V => [
  r * cos(a),
  h,
  r * sin(a),
];
// Packed to match the Blender exporter, little endian.
export const color = (rgb: number, kind: number) =>
  ((rgb >> 16) | (rgb & 0xff00) | ((rgb & 255) << 16) | (kind << 24)) >>> 0;
export class Mesh {
  data = new Float32Array(7 * 3072);
  bytes = new Uint32Array(this.data.buffer);
  size = 0;
  grow(n: number) {
    if (this.size + n > this.data.length) {
      const d = new Float32Array(Math.max(this.data.length * 2, this.size + n));
      d.set(this.data);
      this.data = d;
      this.bytes = new Uint32Array(d.buffer);
    }
  }
  tri(a: V, b: V, c: V, col: number) {
    this.grow(21);
    const [x, y, z] = unit(cross(sub(b, a), sub(c, a)));
    for (const p of [a, b, c]) {
      let i = this.size;
      this.data[i++] = p[0];
      this.data[i++] = p[1];
      this.data[i++] = p[2];
      this.data[i++] = x;
      this.data[i++] = y;
      this.data[i++] = z;
      this.bytes[i++] = col;
      this.size = i;
    }
  }
  quad(a: V, b: V, c: V, d: V, col: number) {
    this.tri(a, b, c, col);
    this.tri(a, c, d, col);
  }
  rod(a: V, b: V, r: number, s: number, col: number, n = 7) {
    const dir = unit(sub(b, a)),
      u = unit(cross(dir, Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
      v = cross(dir, u);
    const ring = (i: number) =>
      add(scale(u, cos((TAU * i) / n)), scale(v, sin((TAU * i) / n)));
    let last = ring(0);
    for (let i = 1; i <= n; i++) {
      const p = ring(i);
      this.quad(
        add(a, scale(last, r)),
        add(a, scale(p, r)),
        add(b, scale(p, s)),
        add(b, scale(last, s)),
        col,
      );
      last = p;
    }
  }
  blob(pos: V, r: V, col: number, n = 8, jitter = 0, random = Math.random) {
    const ring = (i: number, j: number): V => {
      const a = (TAU * i) / n + j * 0.17,
        t = (j * PI) / 4 - PI / 2,
        k = 1 + jitter * (random() - 0.5);
      return add(pos, [
        r[0] * cos(a) * cos(t) * k,
        r[1] * sin(t) * k,
        r[2] * sin(a) * cos(t) * k,
      ]);
    };
    let layer = Array.from({ length: n }, () => ring(0, 0));
    for (let j = 1; j <= 4; j++) {
      const next = layer.map((_, i) => ring(i, j));
      for (let i = 0; i < n; i++) {
        let k = (i + 1) % n;
        if (j !== 1) this.tri(layer[i], layer[k], next[i], col);
        if (j !== 4) this.tri(layer[k], next[i], next[k], col);
      }
      layer = next;
    }
  }
}
export function landscape(estate: Estate, asset: ArrayBuffer) {
  const m = new Mesh(),
    rand = rng(123457);
  m.grow(asset.byteLength / 4);
  m.bytes.set(new Uint32Array(asset));
  m.size = asset.byteLength / 4;
  const vertex = (x: number, z: number): V => [x, terrain(x, z), z];
  for (let x = -74; x < 74; x++)
    for (let z = -62; z < 62; z++) {
      m.quad(
        vertex(x, z),
        vertex(x + 1, z),
        vertex(x + 1, z + 1),
        vertex(x, z + 1),
        color(0xffffff, 0),
      );
    }
  const trees: V[] = [];
  function palm(x: number, z: number, h: number, lean: number, az: number) {
    let pos = vertex(x, z);
    trees.push(pos);
    estate.blocks.push([x, z, 0.5, 0.5, 1]);
    const trunk = (t: number) =>
      add(pos, radial(az, lean * t * (2 - t), t * h));
    for (let i = -1; i < 13; i++) {
      const r = 0.31 - 0.01 * i;
      m.rod(
        trunk(i / 13),
        trunk((i + 1) / 13),
        r,
        r - 0.037,
        color(i % 2 ? 0x846953 : 0x735844, 11),
      );
    }
    const crown = trunk(1);
    for (let i = 0; i < 8; i++) {
      const a = (TAU * i) / 8;
      m.rod(
        add(crown, radial(a, 0.1, 0.2)),
        add(crown, radial(a, 0.61, -1 - rand())),
        0.15,
        0.016,
        color(0x513824, 11),
        4,
      );
    }
    for (let i = 0; i < 17; i++) {
      const a = az + i * 2.4 + rand() * 0.32,
        l = (3.55 + rand() * 2.2) * Math.min(1, h / 8),
        rise = (i / 16 - 0.67) * l;
      const mid = (t: number) =>
        add(
          crown,
          radial(
            a,
            l * t * (i > 13 ? 0.77 : 1),
            rise * t + l * 1.39 * t * (1 - t),
          ),
        );
      const green = color(
        [0x758542, 0x597441, 0x3c613d, 0x577448, 0x87924d][i % 5],
        8,
      );
      const wing = (s: number, t: number, w: number) =>
        add(mid(t), radial(a + (s * PI) / 2, w, -w * 0.49));
      for (let j = 0; j < 13; j++) {
        let t = j / 13,
          u = (j + 1) / 13;
        for (const s of [-1, 1]) {
          const w =
            (0.38 + 0.27 * rand()) * sin((0.048 + t * 0.94) * PI) ** 0.65;
          const tip = add(wing(s, u, w), radial(a, 0.11 + 0.39 * t, -0.25 * t));
          m.quad(
            mid(t),
            mid(u),
            tip,
            add(wing(s, t, w * 0.97), radial(a, 0.17 * t, -0.19 * t)),
            green,
          );
        }
      }
    }
  }
  for (const [x, z, h, lean, a] of [
    [2.3, 46, 11, 1, 2],
    [15.4, 48, 10, 2.4, 0],
    [20.6, 45, 13, 2.6, 0.6],
    [-4, 48, 8, 2, 2],
    [13.8, 38, 12, 2, -1],
    [-1, 33, 12, 2, 2],
    [10, 29, 9, 1, 2],
    [-9, 24, 11, 1, 3],
    [9, 17, 12, 1, 1],
    [-9, 17, 10, 1, 3],
    [-24, 14, 9, 1, 3],
    [24, 14, 12, 1, 1],
    [-23, -24, 10, 1, 1],
    [0, -25, 11, 1, 2],
    [4, -23, 8, 1, 1],
    [38, -14, 9, 1, 2],
    [-27, 2, 10, 1, 1],
  ])
    palm(x, z, h, lean, a);
  for (let i = 0; i < 330; i++) {
    const x = rand() * 126 - 63,
      z = rand() * 105 - 52;
    if (
      terrain(x, z) < 0.85 ||
      (Math.abs(x) < 42 && z < 24 && z > -36) ||
      (z > 18 && Math.abs(x - drive(z)) < 5) ||
      trees.some((p) => Math.hypot(x - p[0], z - p[2]) < 4.2)
    )
      continue;
    palm(x, z, 5 + rand() * 9, rand() * 3.4, rand() * TAU);
  }
  // Layers of pandanus, beach grasses, and volcanic rubble
  function bush(x: number, z: number, r: number) {
    const p = vertex(x, z);
    for (let i = 0; i < 14; i++) {
      const a = rand() * TAU,
        h = r * (0.4 + rand() * 0.89),
        l = r * (0.32 + rand());
      const tip = add(p, radial(a, l, h * 0.72)),
        q = add(p, radial(a, l * 0.5, h * 0.84));
      const leaf = color([0x6a8246, 0x455b35, 0x324a34, 0x84864d][i % 4], 8);
      for (const s of [-1, 1])
        m.tri(p, add(q, radial(a + (s * PI) / 2, r * 0.137, -0.08)), tip, leaf);
    }
  }
  for (let i = 0; i < 4300; i++) {
    const x = rand() * 136 - 68,
      z = rand() * 116 - 58,
      s = shore(x, z),
      h = terrain(x, z);
    if (s < -4 || (z >= 23 && Math.abs(x - drive(z)) < 2.8)) continue;
    if (s < 5.2 || (s < 13 && rand() < 0.22)) {
      let r = 0.12 + rand() ** 3 * 1.47;
      m.blob(
        [x, h - 0.18 * r, z],
        [r, r * 0.83, r * 0.82],
        color(i % 2 ? 0x635c51 : 0x524f4a, 2),
        6,
        0.57,
        rand,
      );
      if (r > 0.74 && h > -0.4)
        estate.blocks.push([x, z, r * 1.4, r * 1.35, 0]);
    } else if (z > 24 || z < -36 || Math.abs(x) > 42) {
      if (rand() < 0.68) bush(x, z, 0.37 + rand() * 1.64);
      const p = vertex(x, z);
      for (let j = 0; j < 7; j++) {
        const q = add(p, radial(rand() * TAU, 0.26, 0));
        m.tri(
          p,
          q,
          add(q, radial(j, 0.14, 0.12 + rand() * 0.55)),
          color(0x7d8048, 8),
        );
      }
    }
  }
  for (const [x, z, w, d] of [
    [-14, 15.9, 10, 1],
    [14, 15.9, 10, 1],
    [-7, 21.8, 5, 1],
    [7, 21.8, 5, 1],
    [-24, 3, 1, 11],
    [27, 4, 1, 14],
    [12, -19, 12, 1],
    [-13, -19, 15, 1],
    [-36, -10, 2, 14],
  ]) {
    for (let i = 0; i < Math.max(w, d) * 4; i++)
      bush(
        x + (rand() - 0.5) * w,
        z + (rand() - 0.5) * d,
        0.48 + rand() * 0.67,
      );
  }
  // Sagging power lines flank the east spur to the generator.
  const iron = color(0x372f29, 4);
  let last: V | undefined;
  for (const [x, z] of [
    [12, 47],
    [10.45, 36],
    [6.9, 26],
    [18, 25],
    [30, 22],
    [37, 12],
    [39, 1],
  ]) {
    let p = vertex(x, z),
      q = add(p, [0, 6, 0]);
    m.rod(add(p, [0, -0.32, 0]), q, 0.139, 0.093, color(0x593e28, 5));
    estate.blocks.push([x, z, 0.32, 0.32, 1]);
    m.rod(add(q, [-1, -0.4, 0]), add(q, [1, -0.4, 0]), 0.084, 0.084, iron);
    for (let s of [-0.78, 0.78]) {
      m.rod(add(q, [s, -0.45, 0]), add(q, [s, -0.18, 0]), 0.076, 0.076, iron);
      if (last) {
        const start = last;
        const wire = (t: number) =>
          add(add(scale(start, 1 - t), scale(q, t)), [
            s,
            -0.19 - 0.96 * sin(t * PI),
            0,
          ]);
        for (let i = 0; i < 12; i++)
          m.rod(wire(i / 12), wire((i + 1) / 12), 0.018, 0.018, iron, 3);
      }
    }
    last = q;
    if (z === 47 || z === 26 || z === 12) {
      const bulb = add(p, [-1, 3.54, 0]);
      m.rod(add(p, [0, 3.97, 0]), add(bulb, [0, 0.23, 0]), 0.06, 0.06, iron);
      m.rod(bulb, add(bulb, [0, 0.3, 0]), 0.36, 0.055, iron);
      m.blob(add(bulb, [0, -0.075, 0]), [0.12, 0.15, 0.12], color(0xffb255, 6));
      estate.lights.push([...bulb, 10, 1.52, 0.62, 0.2]);
    }
  }
  litter(m);
  return m;
}

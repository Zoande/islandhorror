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
export const radial = (a: number, r: number, h: number): V => [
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

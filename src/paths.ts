import { drive, rng, terrain, clamp } from "./world.ts";
import { type Mesh, type V, color } from "./geometry.ts";

// Rasterize distance from each path once, in metres relative to its half-width.
// The renderer and the scatter pass sample the same field.
export const resolution = 768;
const size = 128,
  density = resolution / size;
export const paths = new Uint8Array(resolution * resolution * 2).fill(255);
function line(
  x: number,
  z: number,
  X: number,
  Z: number,
  width: number,
  channel: number,
) {
  const dx = X - x,
    dz = Z - z;
  for (
    let j = Math.floor((64 + Math.min(z, Z) - width * 2) * density);
    j < Math.ceil((64 + Math.max(z, Z) + width * 2) * density);
    j++
  ) {
    for (
      let i = Math.floor((64 + Math.min(x, X) - width * 2) * density);
      i < Math.ceil((64 + Math.max(x, X) + width * 2) * density);
      i++
    ) {
      const a = (i + 0.5) / density - 64 - x,
        b = (j + 0.5) / density - 64 - z;
      const t = clamp((a * dx + b * dz) / (dx * dx + dz * dz));
      const d = Math.hypot(a - t * dx, b - t * dz);
      const at = (j * resolution + i) * 2 + channel;
      paths[at] = Math.min(paths[at], Math.round((d / width) * 127));
    }
  }
}
function trail(width: number, channel: number, ...points: number[][]) {
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1],
      [a, b] = points[i];
    line(x, z, a, b, width, channel);
  }
}
for (let z = 20; z < 48; z++) line(drive(z), z, drive(z + 1), z + 1, 2.14, 0);
trail(1.59, 0, [0, 24], [14, 24], [26, 25], [33, 22], [34, 11], [34, 2]);
trail(1.34, 0, [-32, -15], [-21, -15.3], [2, -15], [21, -15], [29, -13.6]);
trail(0.86, 1, [-32, 6], [-32, 3.8], [-31, -2], [-29, -11], [-29, -21]);
trail(0.79, 1, [-10, -15], [-10, -23]);
trail(0.89, 1, [15, -15], [15, -23]);
trail(
  0.73,
  1,
  [-32, -14],
  [-38, -19],
  [-37, -31],
  [-30, -33],
  [-18, -32],
  [-3, -29],
  [1, -25],
  [2, -20],
);
trail(
  0.78,
  1,
  [0.5, 23],
  [-10, 25],
  [-24, 25],
  [-32.5, 23],
  [-34, 19],
  [-31, 17],
  [-23, 16],
  [-16, 17],
  [0, 17],
);
trail(0.74, 1, [1, 17], [11, 17], [22.5, 16], [29, 14], [34, 11]);
trail(0.72, 1, [22, -15], [22.8, -10], [24.6, -4], [23.7, 5], [22, 16]);
trail(
  0.79,
  1,
  [-23, 16],
  [-25, 12],
  [-24, 5],
  [-25, -5],
  [-23, -11],
  [-23, -15],
);
trail(0.67, 1, [34, 6], [29, 4], [28, -3], [31, -11], [32, -14]);
trail(
  0.74,
  1,
  [-22, -1],
  [-32, -0.3],
  [-37, -1],
  [-43, -6],
  [-49, -5],
  [-54, 1],
);
trail(0.59, 1, [34, 17], [38, 16], [43, 19], [47, 18], [53, 12]);
trail(0.72, 1, [7, 41], [1, 40], [-8, 36], [-16, 34], [-23, 27], [-25, 24]);

function at(x: number, z: number) {
  const j =
    (Math.floor((x + 64) * density) +
      resolution * Math.floor((z + 64) * density)) *
    2;
  return Math.min(paths[j], paths[j + 1]) / 127;
}
// Exact interpolation of the terrain triangles under the tiny stones.
function yAt(x: number, z: number) {
  const a = Math.floor(x),
    b = Math.floor(z),
    u = x - a,
    v = z - b;
  const tl = terrain(a, b),
    br = terrain(a + 1, b + 1);
  return (
    tl * (1 - Math.max(u, v)) +
    br * Math.min(u, v) +
    Math.abs(u - v) * (u > v ? terrain(a + 1, b) : terrain(a, b + 1))
  );
}
export function litter(m: Mesh) {
  const random = rng(174),
    circle = Math.PI * 2;
  const stone = [0xa09279, 0x645b51, 0x907b64, 0x675342, 0x433e37, 0xbbb197];
  const leaves = [0xab622c, 0x996134, 0x7d4919, 0xc0a354, 0x766c2d, 0x4d5426];
  for (let i = 0; i < 20000; i++) {
    const x = random() * 106 - 53,
      z = random() * 87 - 36;
    if (
      (Math.abs(x) < 20.5 && z >= -12 && z < 14) ||
      (z > 47.9 && Math.abs(x - 9) < 2.1)
    )
      continue;
    const d = at(x, z);
    if (d > 1.8 || (d < 0.72 && random() < 0.86)) continue;
    if (d > 1.08 && random() < 0.36) {
      for (let j = 0; j < 7; j++) {
        const u = x + random() * 0.23,
          v = z + random() * 0.23,
          h = yAt(u, v);
        const l = 0.06 + random() * 0.23;
        m.tri(
          [u - 0.018, h - 0.014, v],
          [u + 0.022, h - 0.014, v + 0.012],
          [u + 0.27 * l + random() * 0.11, h + l, v + random() * 0.14 - 0.07],
          color(j % 2 ? 0x978737 : 0x566338, 7),
        );
      }
    } else if (d < 1.22) {
      for (let j = 0; j < 3; j++) {
        const u = x + random() * 0.39,
          v = z + random() * 0.39,
          r = 0.017 + random() ** 3 * (d < 0.75 ? 0.049 : 0.096);
        const h = yAt(u, v),
          col = color(stone[Math.floor(random() * stone.length)], 7);
        const tip: V = [u + 0.12 * r, h + 0.71 * r, v];
        const points: V[] = Array.from({ length: 5 }, (_, k) => {
          let a = (k * circle) / 5;
          return [
            u + Math.cos(a) * r,
            h - 0.27 * r,
            v + Math.sin(a) * r * 0.77,
          ];
        });
        for (let k = 0; k < 5; k++)
          m.tri(points[k], points[(k + 1) % 5], tip, col);
      }
    }
  }
  for (let i = 0; i < 460; i++) {
    const x = random() * 89 - 44,
      z = random() * 82 - 33;
    if (
      (Math.abs(x) < 20 && z > -11 && z < 12) ||
      (z > 48 && Math.abs(x - 9) < 2)
    )
      continue;
    if (at(x, z) < 0.69 && random() < 0.66) continue;
    for (let j = 0; j < 9; j++) {
      const a = random() * circle,
        l = 0.08 + random() * 0.22;
      const u = x + random() * 1.7,
        v = z + random() * 1.7;
      const col = color(leaves[Math.floor(random() * leaves.length)], 7);
      const point = (along: number, side: number, h: number): V => {
        const px = u + l * (along * Math.cos(a) - side * Math.sin(a)),
          pz = v + l * (along * Math.sin(a) + side * Math.cos(a));
        return [px, yAt(px, pz) + h, pz];
      };
      const stem = point(-0.43, 0, 0.013),
        tip = point(0.57, 0, 0.02 + l * 0.053);
      for (const s of [-1, 1])
        m.tri(stem, point(0.02, 0.17 * s, 0.029), tip, col);
    }
  }
  // Split, dried palm fronds near the drive and in the court.
  for (const [x, z] of [
    [6.5, 45],
    [8.7, 39],
    [1.84, 33],
    [5.3, 30],
    [-2.8, 24],
    [4.4, 19],
    [18, 23],
    [30, 11],
    [28, 6],
    [-29, 17],
    [25, -11],
    [-16, -16],
    [-24, -6],
    [8, -16],
  ]) {
    const angle = random() * circle;
    const blade = (u: number, v: number, h: number): V => {
      const a = x + Math.sin(angle) * u + Math.cos(angle) * v,
        b = z + Math.cos(angle) * u - Math.sin(angle) * v;
      return [a, yAt(a, b) + h, b];
    };
    for (let j = 0; j < 12; j++) {
      const t = j / 12,
        u = t * 1.95;
      m.rod(
        blade(u, 0, 0.039),
        blade(u + 0.168, 0, 0.039),
        0.022,
        0.016,
        color(0x926636, 7),
        3,
      );
      for (let s of [-1, 1]) {
        const w = (0.28 + random() * 0.24) * Math.sin(t * 3.13);
        m.tri(
          blade(u, 0, 0.034),
          blade(u + 0.138, 0, 0.034),
          blade(u + 0.56, w * s, 0.028),
          color(random() > 0.5 ? 0x966934 : 0x77602d, 7),
        );
      }
    }
  }
}

import { drive, rng, terrain, clamp, sheltered } from "./world.ts";
import { type Mesh, type V, color } from "./geometry.ts";

// Rasterize distance from each path once, in metres relative to its half-width.
// The renderer and the scatter pass sample the same field.
export const resolution = 1536;
const size = 384,
  density = resolution / size;
export const paths = new Uint8Array(resolution * resolution * 2).fill(255);
export const pathSegments: number[][] = [];
function line(
  x: number,
  z: number,
  X: number,
  Z: number,
  width: number,
  channel: number,
) {
  pathSegments.push([x, z, X, Z, width, channel]);
  const dx = X - x,
    dz = Z - z;
  for (
    let j = Math.floor((192 + Math.min(z, Z) - width * 2) * density);
    j < Math.ceil((192 + Math.max(z, Z) + width * 2) * density);
    j++
  ) {
    for (
      let i = Math.floor((192 + Math.min(x, X) - width * 2) * density);
      i < Math.ceil((192 + Math.max(x, X) + width * 2) * density);
      i++
    ) {
      const a = (i + 0.5) / density - 192 - x,
        b = (j + 0.5) / density - 192 - z;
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
for (let z = 20; z < 144; z++) line(drive(z), z, drive(z + 1), z + 1, 2.52, 0);
trail(
  1.95,
  0,
  [0, 60],
  [28, 58],
  [53, 55],
  [79, 52],
  [81, 27],
  [86, 18],
  [77, -3],
  [77, -32],
  [79, -48],
  [68, -37],
  [39, -36],
  [31, -35],
  [0, -35],
  [-47, -37],
  [-79, -34],
  [-82, 10],
  [-76, 49],
  [-55, 56],
  [-31, 54],
  [0, 60],
);
trail(2.4, 0, [94, -10], [94, 1], [103, 3], [164, 19.5]);
trail(1.23, 1, [35, 129], [46, 102], [57, 76]);
trail(1.72, 0, [0, 26], [-39, 26], [-63, 23], [-63, 9], [-58, -5]);
trail(1.7, 0, [0, 26], [35, 27], [54, 25], [79, 24]);
trail(1.84, 0, [52, 40], [52, 56]);
trail(1.6, 0, [60, -7], [61, 12], [54, 25]);
trail(1.32, 0, [-96, 7], [-79, 9], [-58, 8], [-44, 3], [-38, -1], [-29, -1]);
trail(1.48, 0, [29, -1], [48, -1], [61, 3], [86, 1], [98, 1]);
trail(
  1.58,
  0,
  [0, -29],
  [0, -37],
  [-5, -42],
  [0, -63],
  [0, -75],
  [11, -86],
  [28, -92],
  [28, -103],
);
trail(1.25, 1, [7, 92], [20, 92], [20, 86]);
trail(1.89, 0, [9, 143], [29, 142], [29, 134]);
for (const [x, z] of [
  [-46, -53],
  [-20, -59],
  [20, -59],
  [48, -52],
])
  trail(1.14, 1, [x, -35], [x, z]);
for (const s of [-1, 1]) {
  trail(1.17, 1, [s * 34, 26], [s * 36, 9], [s * 34, -18], [s * 32, -36]);
  trail(0.9, 1, [s * 4, 17], [s * 26, 17], [s * 34, 12]);
  trail(0.86, 1, [s * 24, 26], [s * 21, 38], [s * 9, 51], [0, 57]);
}
trail(
  1.21,
  1,
  [96, 1],
  [105, -10],
  [118, -26],
  [104, -52],
  [108, -96],
  [84, -101],
  [60, -97],
  [28, -90],
);
trail(
  0.98,
  1,
  [0, -76],
  [-27, -86],
  [-52, -82],
  [-75, -95],
  [-98, -104],
  [-98, -114],
);
trail(
  0.98,
  1,
  [-96, 7],
  [-113, 9],
  [-125, 0],
  [-127, -26],
  [-126, -36],
  [-143, -43],
  [-154, -57],
);
trail(1.08, 1, [-98, -104], [-127, -89], [-129, -58], [-126, -36]);
trail(
  1.04,
  1,
  [-116, 6],
  [-126, 25],
  [-139, 30],
  [-132, 52],
  [-119, 76],
  [-89, 93],
  [-61, 115],
  [-19, 112],
  [0, 108],
);
trail(1.08, 1, [9, 136], [-17, 138], [-64, 132], [-85, 118], [-115, 82]);
trail(
  0.98,
  1,
  [29, 136],
  [52, 128],
  [76, 124],
  [106, 102],
  [110, 54],
  [99, 31],
  [95, 1],
);
trail(1.12, 1, [-58, 26], [-59, 42], [-64, 54]);
export function pathDistance(x: number, z: number) {
  const j =
    (Math.floor((x + 192) * density) +
      resolution * Math.floor((z + 192) * density)) *
    2;
  return Math.min(paths[j], paths[j + 1]) / 127;
}
// Exact interpolation of the terrain triangles under the tiny stones.
function yAt(x: number, z: number) {
  const a = Math.floor(x / 2) * 2,
    b = Math.floor(z / 2) * 2,
    u = (x - a) * 0.5,
    v = (z - b) * 0.5;
  const tl = terrain(a, b),
    br = terrain(a + 2, b + 2);
  return (
    tl * (1 - Math.max(u, v)) +
    br * Math.min(u, v) +
    Math.abs(u - v) * (u > v ? terrain(a + 2, b) : terrain(a, b + 2))
  );
}
export function litter(m: Mesh) {
  const random = rng(174),
    circle = Math.PI * 2;
  const stone = [0xa09279, 0x645b51, 0x907b64, 0x675342, 0x433e37, 0xbbb197];
  const leaves = [0xab622c, 0x996134, 0x7d4919, 0xc0a354, 0x766c2d, 0x4d5426];
  for (let i = 0; i < 65000; i++) {
    const x = random() * 330 - 165,
      z = random() * 282 - 132;
    if (
      sheltered(x, z) ||
      (Math.abs(x) < 29.5 && z >= -29 && z < 14) ||
      (Math.abs(x + 138) < 2.4 && z > 21.6 && z < 30.4) ||
      (Math.abs(x - 58) < 2.4 && z > -52.4 && z < -43.6) ||
      (z > 143.9 && Math.abs(x - 9) < 2.1)
    )
      continue;
    const d = pathDistance(x, z);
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
      sheltered(x, z) ||
      (Math.abs(x) < 20 && z > -11 && z < 12) ||
      (z > 48 && Math.abs(x - 9) < 2)
    )
      continue;
    if (pathDistance(x, z) < 0.69 && random() < 0.66) continue;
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

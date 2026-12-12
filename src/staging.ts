import { field } from "./field.ts";
import type { Snapshot } from "./round.ts";
import { prop } from "./equipment.ts";
import { joinery } from "./panels.ts";
import { type Mesh, color, type V } from "./geometry.ts";
import { flow, pattern, ready } from "./departure.ts";
const gilt = color(0xe19740, 12),
  bronze = color(0x926142, 4),
  tile = color(0xe1cfa7, 12),
  ink = color(0x170f14, 7),
  wine = color(0x89251c, 7),
  lit = color(0xffbf78, 6),
  green = color(0x37b594, 6);
export function stage(m: Mesh, s: Snapshot, t: number, eye: V) {
  field(m, s, t, eye);
  const n = s.night;
  const near = (x: number, z: number, r = 26) =>
    Math.hypot(eye[0] - x, eye[2] - z) < r;
  function face(x: number, y: number, z: number, scale: number, c = tile) {
    const pt = (a: number, b: number, d: number): V => [
      x + a * scale,
      y + b * scale,
      z + d * scale,
    ];
    m.blob(pt(0, 0, 0), [0.134 * scale, 0.18 * scale, 0.068 * scale], c, 12);
    for (const a of [-1, 1])
      m.blob(
        pt(a * 0.054, 0.034, 0.064),
        [0.033 * scale, 0.012 * scale, 0.013 * scale],
        ink,
      );
    m.rod(
      pt(0, 0.028, 0.064),
      pt(0, -0.045, 0.085),
      0.009 * scale,
      0.024 * scale,
      bronze,
    );
    m.rod(
      pt(-0.029, -0.089, 0.065),
      pt(0.03, -0.089, 0.065),
      0.008 * scale,
      0.008 * scale,
      wine,
    );
  }
  function tag(x: number, y: number, z: number) {
    const { box: b, point: p } = joinery(m, x, y, z);
    b(wine, 0, 0, 0, 0.26, 0.131, 0.013);
    for (let i = 0; i < 3; i++)
      b(tile, i * 0.034, 0.0, 0.013, 0.012, 0.09, 0.009);
    for (const i of [-1, 1])
      m.rod(
        p(-0.063 - i * 0.024, -0.045, 0.013),
        p(-0.063 + i * 0.024, 0.045, 0.013),
        0.007,
        0.007,
        tile,
      );
  }
  const live = (i: number) =>
    !n.sail &&
    ready(
      i,
      s.members.find((m) => m.id === (i ? 9 : 18)),
      t,
    );
  if (near(67, -5)) {
    const h = live(0) ? 0.059 * Math.sin(t * 3) : 0;
    face(67.4, 6.21 + h, -5.1, 1);
    tag(67.42, 6.045 + h, -5);
  }
  if (near(0, -25)) {
    const owner = s.members.find((m) => m.id === 9);
    if (live(1) && owner) {
      face(owner.x - 0.33, 15.83, -25.1, 1);
      tag(owner.x - 0.33, 15.62, -25);
    }
  }
  if (near(94, -22, 46)) {
    if (live(2)) {
      face(94, 6.03, -21.9, 1.1);
      tag(94, 5.84, -21.82);
      const { box } = joinery(m, 94, 9.43, -29.79);
      box(color(0xdac6a0, 12), 0, 0, 0, 5.64, 5.94, 0.027);
      box(ink, 0, 0, 0.04, 5.36, 5.63, 0.036);
      m.blob([94, 9.82, -29.6], [1.33, 1.83, 0.18], color(0x584330, 12));
      face(94, 9.52, -29.47, 8, color(0xc49369, 12));
      m.blob([94, 7.35, -29.6], [2.52, 0.71, 0.13], color(0x5b4b42, 12));
      for (let i = 0; i < 26; i++)
        box(ink, 0, -2.61 + i * 0.216, 0.97, 5.43, 0.011, 0.014);
      m.rod([94, 10.73, -12.33], [94, 10.73, -12.44], 0.134, 0.124, lit);
    }
    for (let i = 0; i < n.silk; i++) {
      const { box } = joinery(m, 83.37 + i * 0.59, 5.98, -9.86);
      for (let j = 0; j < 7; j++)
        box(
          j === 3 ? gilt : wine,
          0.059 * (j - 3),
          0.52,
          (j % 2) * 0.055,
          0.068,
          0.95,
          0.09,
        );
      face(83.37 + i * 0.59, 7.02, -9.71, 0.82);
    }
  }
  if (near(23, 128)) {
    if (n.engine === "bench" || n.engine === "ready")
      prop(m, "pump", [23.06, 2.4, 128.51], 0.3, 0, false);
    const { box, point: p } = joinery(m, 23.06, 2.65, 128.13);
    box(ink, 0, 0, -0.1, 1.93, 0.75, 0.1);
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.6;
      m.rod(p(x, 0, -0.05), p(x, 0, 0.08), 0.19, 0.18, bronze, 16);
      m.rod(p(x, 0, 0.085), p(x, 0, 0.091), 0.156, 0.156, ink, 16);
      for (const j of [0, 1]) {
        const a = Math.PI * 0.5 * (j ? pattern[i] : n.valves[i]),
          u = Math.sin(a),
          v = Math.cos(a),
          y = j ? -0.261 : 0,
          c = j ? tile : gilt;
        const at = (d: number, q = 0) =>
          p(x + u * d + v * q, y + v * d - u * q, 0.105);
        m.rod(at(-0.056), at(0.081), 0.014, 0.014, c);
        m.tri(at(0.112), at(0.036, 0.05), at(0.036, -0.05), c);
      }
      m.blob(
        p(x, 0.25, 0.034),
        [0.045, 0.042, 0.04],
        flow(n) > i ? green : wine,
      );
    }
  }
  if (near(81, 24) || near(-7, -35)) {
    for (const [x, y, z, rot] of [
      [81.16, 6.62, 24.49, Math.PI],
      [-7, 2.38, -35, 0],
    ]) {
      const { box, point } = joinery(m, x, y, z, rot);
      box(ink, 0, 0, 0, 0.66, 1.1, 0.19);
      box(n.dark ? wine : lit, 0, 0.41, 0.109, 0.33, 0.06, 0.021);
      for (const a of [-0.16, 0.16])
        m.rod(
          point(a, 0, 0.12),
          point(a, n.dark ? -0.27 : 0.27, 0.39),
          0.035,
          0.035,
          gilt,
        );
      box(wine, 0, n.dark ? -0.27 : 0.27, 0.39, 0.61, 0.135, 0.14);
    }
  }
}

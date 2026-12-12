import type { Snapshot } from "./round.ts";
import { joinery } from "./panels.ts";
import { type Mesh, color, type V } from "./geometry.ts";
import { mounts, stations } from "./assignment.ts";
import { smooth } from "./world.ts";
const paper = color(0xf6d9a1, 12),
  red = color(0xdf4c25, 7),
  bulb = color(0xff3d1a, 6),
  black = color(0x171d1c, 4),
  silver = color(0x9ca5a1, 4),
  led = color(0x76fff0, 6),
  ghost = color(0xffffff, 25);
export function field(m: Mesh, s: Snapshot, t: number, eye: V) {
  const n = s.night;
  const near = (x: number, z: number, r = 19) =>
    Math.hypot(x - eye[0], z - eye[2]) < r;
  for (const [i, [x, y, z]] of mounts.entries()) {
    const set = !!(n.mounted & (1 << i));
    if (!near(x, z, 13) || Math.abs(eye[1] - y) > 3 || (!set && n.sail))
      continue;
    const c = set ? black : ghost,
      trim = set ? silver : ghost;
    const { box: b, point: p } = joinery(
      m,
      x,
      y,
      z,
      i === 1 || i === 6 ? Math.PI : 0,
      0.14,
    );
    b(trim, 0, 0, -0.142, 0.155, 0.19, 0.062);
    b(c, 0, 0, 0, 0.33, 0.2, 0.24);
    b(trim, 0, 0.116, 0, 0.22, 0.038, 0.23);
    m.rod(p(0, 0, 0.1), p(0, 0, 0.205), 0.074, 0.095, c, 12);
    m.rod(p(0, 0, 0.205), p(0, 0, 0.224), 0.096, 0.09, trim, 12);
    m.blob(p(0, 0, 0.217), [0.071, 0.071, 0.02], c);
    b(set ? bulb : ghost, 0.12, 0.06, 0.122, 0.025, 0.02, 0.02);
  }
  if (near(113, -97)) {
    const { box: b, point: p } = joinery(m, 112.86, 15.56, -91.27);
    b(black, 0, 0, 0, 0.48, 0.167, 0.41);
    b(red, 0, 0.09, 0.019, 0.41, 0.026, 0.29);
    for (let i = 0; i < 12; i++)
      b(
        paper,
        ((i % 3) - 1) * 0.063,
        0.118,
        0.004 + Math.floor(i / 3) * 0.039,
        0.052,
        0.025,
        0.031,
      );
    b(black, 0, 0.185, -0.109, 0.52, 0.064, 0.08);
    for (const a of [-1, 1])
      m.blob(p(0.212 * a, 0.168, -0.109), [0.079, 0.077, 0.089], black);
    for (let i = 0; i < 33; i++)
      m.rod(
        p(
          -0.238 - 0.008 * i,
          0.104 + 0.014 * Math.sin(i),
          -0.11 + 0.055 * Math.sin(0.11 * i),
        ),
        p(
          -0.246 - 0.008 * i,
          0.104 + 0.014 * Math.sin(i + 1),
          -0.11 + 0.055 * Math.sin(0.11 * (i + 1)),
        ),
        0.012,
        0.012,
        black,
      );
    b(led, 0, 0.115, -0.069, 0.145, 0.013, 0.017);
    const { box: panel } = joinery(m, 113.03, 16, -102.26);
    panel(red, 0, 0, 0, 0.55, 0.49, 0.185);
    panel(black, 0, 0, 0.096, 0.441, 0.381, 0.04);
    for (let j = 0; j < 7; j++)
      panel(silver, 0, 0.114 - j * 0.028, 0.12, 0.32, 0.011, 0.017);
    panel(n.bug ? bulb : led, 0, -0.128, 0.128, 0.26, 0.039, 0.021);
    if (!n.bug && !n.sail) panel(ghost, 0, 0.023, 0.163, 0.14, 0.088, 0.059);
  }
  if (near(12, 2)) {
    const { box } = joinery(m, 12.79, 16.12, 2.64);
    box(paper, 0, 0, 0, 0.324, 0.43, 0.01);
    for (let j = 0; j < 7; j++)
      box(
        black,
        -0.02,
        0.12 - 0.028 * j,
        0.01,
        j % 3 === 0 ? 0.139 : 0.219,
        0.005,
        0.008,
      );
    box(red, 0, 0.196, 0.01, 0.024, 0.024, 0.02);
  }
  if (near(-94, -120) && !n.blast && (!n.sail || t < n.sail)) {
    const { box: b } = joinery(m, -94.26, 29.53, -120.46);
    b(n.planted ? red : ghost, 0, 0, 0, 0.5, 0.38, 0.26);
    for (const a of [-1, 1])
      b(n.planted ? silver : ghost, a * 0.16, 0, 0, 0.037, 0.396, 0.27);
  }
  if (n.blast && t - n.blast < 220) {
    const age = t - n.blast;
    for (let i = 0; i < 35; i++) {
      const a = i * 2.39,
        h = (i * 1.17 + age * 2.55) % 33;
      if (h > age * 8) continue;
      const r = 1 + h * 0.22;
      m.blob(
        [-98 + Math.cos(a) * r + h * 0.5, 33 + h, -114 + Math.sin(a) * r],
        [r, r * 1.47, r],
        h < 4 ? bulb : color(0x202126, 7),
        7,
      );
    }
    if (age < 5) {
      for (let i = 0; i < 44; i++) {
        const a = i * 2.39,
          d = (3 + (i % 7)) * age;
        const height = 35 + age * (7 + (i % 9)) - 4.9 * age * age;
        if (height < 14) continue;
        const x = -98 + Math.cos(a) * d,
          z = -114 + Math.sin(a) * d;
        m.rod(
          [x, height, z],
          [
            x + 0.54 * Math.cos(a + age * 12),
            height + 0.41 * Math.sin(age * 12),
            z + 0.21,
          ],
          0.12,
          0.06,
          i % 3 ? black : bulb,
          4,
        );
      }
    }
    if (age < 1.6)
      m.blob(
        [-98, 34, -114],
        [7, 10, 7].map((x) => x * Math.sin(age * 1.96)) as V,
        color(0xffd05c, 6),
      );
  }
}

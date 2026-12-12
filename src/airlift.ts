import type { Night } from "./departure.ts";
import { joinery } from "./panels.ts";
import { type Mesh, color, type V } from "./geometry.ts";
import { smooth, clamp } from "./world.ts";
import { pad } from "./assignment.ts";
import type { Beam } from "./equipment.ts";

const { sin, cos, PI } = Math;
const fuselage = color(0x424e49, 4),
  belly = color(0x232e2e, 4),
  trim = color(0xbab9a8, 4),
  rubber = color(0x111515, 7),
  glass = color(0x18272e, 16),
  door = color(0x161b1a, 4),
  blue = color(0x59d5ff, 6),
  red = color(0xff3514, 6),
  white = color(0xfdeac4, 6),
  tan = color(0x918871, 7);

export function aircraft(n: Night, t: number): V {
  const approach = 1 - smooth(-34, 0, t - n.rescue);
  const lift = n.departed ? Math.max(0, t - n.departed) : 0;
  return [
    pad.x + 24 * approach,
    5.08 + approach * 44 + Math.min(85, lift ** 1.5),
    pad.z + 166 * approach ** 2 - Math.max(0, lift - 2) ** 2,
  ];
}
export function airlift(m: Mesh, n: Night, t: number, eye: V, beams?: Beam[]) {
  if (!n.rescue || t < n.rescue - 34) return;
  const [x, y, z] = aircraft(n, t);
  const near = Math.hypot(x - eye[0], y - eye[1], z - eye[2]);
  if (near < 164) {
    const { point: p, box: b } = joinery(m, x, y, z);
    // Circumferential body stations taper from a curved nose into the tail boom.
    const sections = [
      [-3.97, 0.23, 0.27, 1.31],
      [-3.59, 0.83, 0.66, 1.49],
      [-2.64, 1.24, 1.07, 1.68],
      [-1.28, 1.42, 1.28, 1.78],
      [1.58, 1.42, 1.28, 1.78],
      [2.67, 1.05, 0.86, 1.94],
      [4, 0.45, 0.48, 2.24],
      [8.65, 0.18, 0.19, 2.99],
    ];
    const ring = (i: number, j: number) => {
      const [d, width, h, c] = sections[i],
        a = ((j + 0.5) * PI) / 6;
      return p(width * sin(a), c + h * cos(a), d);
    };
    for (let i = 0; i < sections.length - 1; i++)
      for (let j = 0; j < 12; j++) {
        if (i === 3 && j >= 1 && j <= 3) continue;
        const pane = (i === 1 || i === 2) && (j <= 2 || j >= 8 || j === 11);
        const a = ring(i, j),
          b0 = ring(i, j + 1),
          c = ring(i + 1, j + 1),
          d = ring(i + 1, j);
        m.quad(a, b0, c, d, pane ? glass : j >= 4 && j <= 6 ? belly : fuselage);
        if (pane || i === 3) {
          m.rod(a, d, 0.025, 0.025, belly);
          m.rod(a, b0, 0.026, 0.026, belly);
        }
      }
    m.blob(p(0, 1.36, -3.91), [0.25, 0.25, 0.19], belly);
    b(belly, 0, 0.79, 0.19, 2.83, 0.18, 2.96);
    b(door, 0, 1.76, 1.5, 2.49, 1.91, 0.13);
    b(door, 0, 1.76, -1.23, 2.49, 1.91, 0.13);
    b(white, 0, 2.7, 0.1, 0.32, 0.052, 1.82);
    b(fuselage, -0.87, 1.04, 0.21, 0.76, 0.35, 2.51);
    for (let i = 0; i < 3; i++) {
      const d = -0.61 + i * 0.83;
      b(rubber, -1.04, 1.57, d, 0.32, 0.77, 0.71);
      b(belly, -0.77, 1.23, d, 0.57, 0.11, 0.73);
      b(fuselage, -1.03, 2.035, d, 0.23, 0.21, 0.42);
      for (const side of [-1, 1]) {
        m.rod(
          p(-0.86, 1.94, d + side * 0.24),
          p(-0.802, 1.32, d + side * 0.08),
          0.035,
          0.035,
          tan,
          5,
        );
        b(trim, -0.793, 1.36, d + side * 0.086, 0.028, 0.098, 0.064);
      }
    }
    for (const j of [-1, 1]) {
      const d = 0.135 + j * 1.29;
      m.rod(p(1.33, 0.79, d), p(1.33, 2.54, d), 0.048, 0.048, trim);
      m.rod(p(1.44, 1.27, d), p(1.44, 1.91, d), 0.035, 0.035, tan);
    }
    for (let i = 0; i < 10; i++) {
      b(belly, 0.48, 0.893, -1.06 + i * 0.25, 1.7, 0.025, 0.054);
      b(i % 2 ? rubber : tan, 1.66, 0.52, -0.91 + i * 0.25, 0.028, 0.08, 0.242);
    }
    b(rubber, 0.54, 1.73, 1.412, 0.6, 0.87, 0.066);
    b(tan, 0.54, 1.85, 1.365, 0.29, 0.061, 0.038);
    b(tan, 0.54, 1.85, 1.365, 0.059, 0.29, 0.038);
    b(trim, 1.44, 0.5, 0.21, 0.43, 0.09, 2.54);
    for (const side of [-1, 1]) {
      const u = side * 1.35;
      b(trim, u, 1.16, -2.16, 0.024, 0.17, 1.34);
      b(glass, u, 1.97, -1.97, 0.055, 0.67, 0.95);
      b(fuselage, u, 1.65, 2.02, 0.16, 1.62, 1.05);
      b(glass, u * 1.065, 2.01, 2.05, 0.027, 0.58, 0.67);
      for (let j = 0; j < 4; j++)
        b(trim, u * 1.067, 1.45, 1.71 + j * 0.21, 0.02, 0.055, 0.104);
      m.rod(
        p(side * 0.64, 2.87, -1.46),
        p(side * 0.64, 2.91, 2.18),
        0.39,
        0.31,
        belly,
        12,
      );
      m.rod(
        p(side * 0.64, 2.91, 2.14),
        p(side * 0.64, 3, 2.64),
        0.25,
        0.32,
        rubber,
        12,
      );
      for (const a of [-1.76, 1.79])
        m.rod(p(0.79 * side, 0.94, a), p(u, 0.14, a), 0.077, 0.083, trim);
      m.rod(p(u, 0.128, -2.69), p(u, 0.128, 2.87), 0.096, 0.096, belly);
      m.rod(p(u, 0.128, -2.69), p(u, 0.4, -3.24), 0.096, 0.08, belly);
      b(side === 1 ? blue : red, u * 1.1, 1.57, 2.34, 0.1, 0.1, 0.14);
    }
    b(belly, 0, 3.54, 8.48, 0.21, 2.01, 0.71);
    b(trim, 0, 3.07, 7.24, 3.87, 0.1, 0.48);
    b(red, 0, 4.59, 8.48, 0.14, 0.12, 0.43);
    for (let j = 0; j < 4; j++) {
      const a = t * 24 + (j * PI) / 2;
      m.rod(
        p(0.2 * sin(a), 3.7, 0.2 * cos(a)),
        p(7.51 * sin(a), 3.56, 7.51 * cos(a)),
        0.135,
        0.059,
        rubber,
        5,
      );
      m.rod(
        p(0.24, 3.63, 8.5),
        p(0.24, 3.63 + 1.23 * cos(a * 3), 8.5 + 1.23 * sin(a * 3)),
        0.088,
        0.054,
        trim,
      );
    }
    m.rod(p(0, 2.81, 0), p(0, 3.76, 0), 0.21, 0.13, trim);
    m.blob(p(0, 3.65, 0), [0.51, 0.18, 0.51], belly);
    m.blob(p(0, 0.82, -3.16), [0.21, 0.13, 0.18], white);
    beams?.push(
      [...p(0, 0.74, -3.1), 24, 0.12, -0.91, -0.38, 1],
      [...p(1, 2.24, 0.06), 6, 0.7, 0.62, 0.44, 0],
    );
    if (sin(t * 8) > 0.22)
      beams?.push([...p(0, 4.72, 8.49), 7, 0.98, 0.04, 0.01, 0]);
  }
  if (Math.hypot(eye[0] - pad.x, eye[2] - pad.z) > 52) return;
  for (const [i, s] of n.squad.entries()) {
    if (t < n.rescue + 0.74 * i || (n.departed && !s.fall)) continue;
    const down = s.fall ? smooth(0, 0.84, t - s.fall) : 0;
    const walk = clamp(1 - (t - n.rescue - i * 0.74) / 3.7) * sin(11 * t + i);
    const { point: p, box: b } = joinery(
      m,
      s.x,
      5.1 + down * 0.22 + 0.49 * (1 - smooth(0, 0.82, t - n.rescue - 0.74 * i)),
      s.z,
      s.yaw,
      down * 1.57,
    );
    const at = (a: number, h: number, d: number) => p(a, h - down * 0.9, d);
    const flash = t - s.shot < 0.13;
    for (const j of [-1, 1]) {
      const knee = at(j * 0.139, 0.48, -0.06 + j * 0.19 * walk);
      const boot = at(j * 0.157, 0.12, j * 0.35 * walk);
      m.rod(boot, knee, 0.081, 0.099, belly);
      m.rod(knee, at(j * 0.125, 0.86, 0), 0.102, 0.125, fuselage);
      m.blob(boot, [0.098, 0.097, 0.14], rubber);
      const elbow = at(0.29 * j, 1.08, -0.14);
      m.rod(at(0.21 * j, 1.34, 0), elbow, 0.113, 0.083, belly);
      m.rod(elbow, at(0.086 * j, 1.29, -0.45), 0.086, 0.072, fuselage);
      b(tan, 0.14 * j, 1.02 - down * 0.9, -0.17, 0.142, 0.19, 0.087);
    }
    m.rod(at(0, 0.83, 0), at(0, 1.39, 0), 0.203, 0.292, fuselage, 10);
    b(belly, 0, 1.15 - down * 0.9, 0.18, 0.45, 0.49, 0.21);
    m.blob(at(0, 1.58, -0.03), [0.154, 0.191, 0.159], rubber);
    m.blob(at(0, 1.71, -0.028), [0.18, 0.124, 0.188], fuselage);
    b(blue, 0, 1.625 - down * 0.9, -0.17, 0.246, 0.05, 0.034);
    b(rubber, 0.04, 1.32 - down * 0.9, -0.47, 0.112, 0.14, 0.68);
    if (flash && !down) {
      const glow = at(0.04, 1.32, -0.87);
      m.blob(glow, [0.102, 0.102, 0.164], white);
      beams?.push([...glow, 6, 1, 0.33, 0.06, 0]);
    }
  }
}

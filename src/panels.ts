import { color, Mesh, type V } from "./geometry.ts";
import {
  amount,
  bed,
  leaves,
  locker,
  lock,
  type Fittings,
} from "./fittings.ts";
const brass = color(0xca9656, 4),
  steel = color(0x677574, 4),
  iron = color(0x242827, 4),
  oak = color(0x805034, 5),
  teak = color(0x462e23, 5),
  pine = color(0xa98258, 5),
  jade = color(0x32625e, 4),
  black = color(0x110e0d, 7);
export function joinery(
  m: Mesh,
  x: number,
  y: number,
  z: number,
  r = 0,
  tilt = 0,
) {
  const c = Math.cos(r),
    s = Math.sin(r),
    a = Math.cos(tilt),
    b = Math.sin(tilt);
  function point(u: number, v: number, w: number): V {
    return [
      x + c * u - s * (w * a + v * b),
      y + v * a - w * b,
      z + s * u + c * (w * a + v * b),
    ];
  }
  function box(
    col: number,
    u: number,
    v: number,
    w: number,
    X: number,
    Y: number,
    Z: number,
  ) {
    const corner = (i: number, j: number, k: number) =>
      point(u + (X * i) / 2, v + (Y * j) / 2, w + (Z * k) / 2);
    const A = corner(-1, -1, -1),
      B = corner(1, -1, -1),
      C = corner(1, 1, -1),
      D = corner(-1, 1, -1),
      E = corner(-1, -1, 1),
      F = corner(1, -1, 1),
      G = corner(1, 1, 1),
      H = corner(-1, 1, 1);
    m.quad(A, D, C, B, col);
    m.quad(E, F, G, H, col);
    m.quad(A, E, H, D, col);
    m.quad(F, B, C, G, col);
    m.quad(D, H, G, C, col);
    m.quad(A, B, F, E, col);
  }
  return { point, box };
}
export function panels(m: Mesh, fixtures: Fittings, t: number, eye: V) {
  fixtures.list.forEach((f, i) => {
    const { kind: k, x, y, z, w } = f;
    const d = (x - eye[0]) ** 2 + (z - eye[2]) ** 2 + (y - eye[1]) ** 2;
    if (
      d > (k === "wire" ? 72 ** 2 : k === "door" ? 44 ** 2 : 24 ** 2) ||
      bed(f)
    )
      return;
    const c = fixtures.changes[i],
      a = amount(c, t);
    const { box, point } = joinery(m, x, y, z, f.side ? Math.PI / 2 : 0);
    if (k === "window") {
      if (!c?.forced) {
        const top = 0.83 + (f.height ?? 2.25);
        m.quad(
          point(-w / 2, 0.83, 0),
          point(w / 2, 0.83, 0),
          point(w / 2, top, 0),
          point(-w / 2, top, 0),
          color(0x82a8ad, 19),
        );
        for (const s of [-1, 1])
          box(steel, s * (w / 2 - 0.078), 1.92, 0, 0.052, 2.18, 0.06);
        box(steel, 0, 1.98, 0, w, 0.035, 0.04);
      } else {
        for (let j = 0; j < 12; j++) {
          const u = w * (j / 12 - 0.5),
            h = j % 2 ? 0.83 : 3.06;
          m.tri(
            point(u, h, 0),
            point(u + w * 0.074, h, 0),
            point(
              u + 0.034,
              h + (0.04 + 0.09 * Math.sin(j + 1) ** 2) * (j % 2 ? 1 : -1),
              0.018,
            ),
            color(0x94babb, 4),
          );
        }
      }
      return;
    }
    if (k === "wire") {
      for (let j = 8; j <= 24; j++) box(steel, 0, j * 0.31, 0, w, 0.018, 0.023);
      for (let j = 0; j < 4; j++)
        box(iron, w * (j / 4 - 0.5), 4.86, 0, 0.026, 5.25, 0.026);
      if (Math.abs(x - 57) < 1 && z === 75)
        for (const u of [-0.6, 0.6])
          box(color(0xe4aa51, 12), u, 1.6, 0.03, 0.13, 0.43, 0.045);

      if (a > 0.5) {
        for (const s of [-1, 1])
          box(steel, s * (w / 2 - 0.025), 1.1, 0, 0.045, 2.2, 0.045);
        return;
      }
      for (let j = 0; j <= 7; j++)
        box(steel, 0, j * 0.31, 0, w, j ? 0.017 : 0.08, 0.023);
      for (let j = 0; j < 4; j++)
        box(iron, w * (j / 4 - 0.5), 1.12, 0, 0.026, 2.24, 0.026);
    } else if (k === "cage") {
      const u = a * w;
      for (let j = -3; j <= 3; j++)
        box(steel, u + j * 0.225, 1.46, 0, 0.05, 2.92, 0.05);
      for (const h of [0.14, 1.04, 2.78]) box(iron, u, h, 0, w, 0.09, 0.12);
      box(brass, u + w * 0.36, 1.07, 0, 0.19, 0.24, 0.14);
    } else if (k === "drawer") {
      const s = f.side ? -f.s : f.s,
        h = s * a * 0.49;
      const finish = f.paint ? color(f.paint, f.metal ? 4 : 5) : oak;
      const pull = f.metal ? steel : brass;
      box(finish, 0, 0.119, h, w, 0.231, 0.054);
      if (d < 100) {
        box(
          f.metal ? iron : teak,
          0,
          0.12,
          h + s * 0.029,
          w - 0.046,
          0.176,
          0.012,
        );
        box(finish, 0, 0.12, h + s * 0.04, w - 0.075, 0.149, 0.014);
        if (f.metal) {
          // Index frame and recessed finger cup on enamel filing drawers.
          box(iron, 0, 0.148, h + s * 0.052, 0.242, 0.085, 0.023);
          box(color(0xe4d8b7, 7), 0, 0.154, h + s * 0.066, 0.211, 0.047, 0.006);
          box(steel, 0, 0.089, h + s * 0.084, 0.231, 0.044, 0.072);
          box(iron, 0, 0.064, h + s * 0.074, 0.186, 0.018, 0.042);
        } else if (f.paint === 0x3e261c || f.paint === 0x825333) {
          // Turned rosettes with swinging bail pulls on dark joinery.
          for (const u of [-1, 1]) {
            const a = u * Math.min(w * 0.23, 0.151);
            m.rod(
              point(a, 0.139, h + s * 0.046),
              point(a, 0.139, h + s * 0.078),
              0.051,
              0.032,
              brass,
              8,
            );
            m.rod(
              point(a, 0.139, h + s * 0.076),
              point(a * 0.78, 0.089, h + s * 0.118),
              0.011,
              0.013,
              brass,
              5,
            );
          }
          box(
            brass,
            0,
            0.089,
            h + s * 0.117,
            Math.min(w * 0.36, 0.237),
            0.026,
            0.025,
          );
          box(iron, 0, 0.163, h + s * 0.051, 0.019, 0.036, 0.008);
        } else {
          m.rod(
            point(0, 0.121, h + s * 0.045),
            point(0, 0.121, h + s * 0.098),
            0.033,
            0.021,
            brass,
            6,
          );
          m.rod(
            point(0, 0.121, h + s * 0.098),
            point(0, 0.121, h + s * 0.129),
            0.05,
            0.037,
            color(0xcdbaa1, 4),
            8,
          );
        }
      } else box(pull, 0, 0.116, h + s * 0.102, 0.215, 0.03, 0.032);
      if (a) {
        box(teak, 0, 0.014, h - 0.34 * s, w, 0.03, 0.67);
        const tray = h - 0.347 * s;
        box(f.metal ? steel : pine, 0, 0.031, tray, w - 0.048, 0.007, 0.603);
        if (!f.socket && d < 81 && w > 0.39) {
          // Ordinary personal effects stay in the shallow tray when it moves.
          if (i % 4 === 0) {
            for (let j = 0; j < 3; j++)
              box(
                color(0xcdbea1, 7),
                0.018 * j,
                0.041 + 0.008 * j,
                tray + 0.072 * s,
                0.256,
                0.007,
                0.216,
              );
            for (let j = 0; j < 4; j++)
              box(
                iron,
                0.021,
                0.063,
                tray + (0.051 + 0.018 * j) * s,
                0.145,
                0.003,
                0.006,
              );
          } else if (i % 4 === 1) {
            box(teak, 0, 0.076, tray, 0.024, 0.083, 0.614);
            for (let j = 0; j < 4; j++)
              box(
                j % 2 ? steel : brass,
                -0.059 - j * 0.026,
                0.048,
                tray + j * 0.036 * s,
                0.016,
                0.024,
                0.219,
              );
          } else if (i % 4 === 2) {
            for (let j = 0; j < 2; j++)
              box(
                j ? color(0xcab593, 7) : jade,
                0,
                0.057 + 0.045 * j,
                tray + 0.039 * s,
                w * 0.61,
                0.044,
                0.264,
              );
          }
        }
        box(teak, 0, 0.098, h - 0.66 * s, w, 0.16, 0.03);
        for (const sign of [-1, 1])
          box(
            teak,
            sign * (w / 2 - 0.019),
            0.085,
            h - 0.34 * s,
            0.036,
            0.158,
            0.68,
          );
      }
    } else if (k === "door" || locker(f)) {
      for (const l of leaves(f, c, t)) {
        const { box: b } = joinery(m, l.x, y, l.z, l.angle);
        const W = l.w;
        if (locker(f)) {
          const paint = k === "wardrobe" ? teak : jade;
          b(paint, 0, 0.81, 0, W, 1.62, 0.054);
          b(paint, 0, 2.045, 0, W, 0.313, 0.054);
          for (let j = 0; j < 4; j++)
            b(paint, 0, 1.653 + j * 0.069, 0, W, 0.044, 0.067);
          b(brass, W * 0.33, 1, 0.05, 0.046, 0.2, 0.08);
          if (d < 70) {
            b(iron, 0, 1.35, 0.03, W * 0.42, 0.095, 0.013);
            b(pine, 0, 1.35, 0.042, W * 0.36, 0.056, 0.013);
          }
          continue;
        }
        const H = f.height ?? 3.26,
          clinic = f.style === "ward",
          utility = f.style === "plant" || clinic;
        const base = clinic
          ? color(0x44685c, 4)
          : utility
            ? jade
            : f.style === "service"
              ? oak
              : teak;
        const edge = utility ? steel : brass;
        const latch = l.s * (W * 0.5 - 0.135);
        b(base, 0, H / 2, 0, W - 0.021, H, 0.089);
        if (d > 440) continue;
        for (const q of [-1, 1]) {
          b(edge, 0, 0.168, 0.05 * q, W - 0.07, 0.244, 0.017);
          if (utility) {
            b(iron, 0, 1.91, q * 0.053, W - 0.24, 0.64, 0.029);
            b(color(0x608587, 16), 0, 1.91, q * 0.071, W - 0.32, 0.548, 0.02);
            for (let i = -1; i <= 1; i++)
              b(steel, 0, 2.69 + i * 0.09, 0.064 * q, W - 0.31, 0.035, 0.052);
            if (d < 120)
              for (let i = -2; i <= 2; i++)
                b(
                  iron,
                  ((W - 0.32) * i) / 6,
                  1.91,
                  0.083 * q,
                  0.013,
                  0.545,
                  0.015,
                );
          } else {
            for (const [h, tall] of [
              [0.67, 0.61],
              [1.97, 1.45],
              [2.91, 0.28],
            ]) {
              b(oak, 0, h, q * 0.052, W - 0.218, tall, 0.025);
              if (d < 142) {
                b(teak, 0, h, q * 0.069, W - 0.272, tall - 0.054, 0.012);
                b(base, 0, h, q * 0.084, W - 0.358, tall - 0.135, 0.027);
              }
            }
          }
          b(iron, latch, 1.14, q * 0.078, 0.118, 0.316, 0.044);
          b(edge, latch, 1.19, q * 0.125, 0.079, 0.09, 0.093);
          b(edge, latch - 0.085 * l.s, 1.19, q * 0.176, 0.21, 0.046, 0.055);
          if (d < 100) {
            b(edge, latch, 1.06, q * 0.107, 0.036, 0.062, 0.015);
            for (const y of [0.48, 1.58, 2.81])
              b(
                edge,
                -l.s * (W * 0.5 - 0.018),
                y,
                q * 0.059,
                0.042,
                0.165,
                0.053,
              );
          }
        }
      }
      if (!c?.forced && lock(f)) {
        if (lock(f) === "bar")
          for (const sign of [-1, 1])
            box(pine, 0, 1.28 + sign * 0.34, 0, w + 0.26, 0.18, 0.27);
        else if (lock(f) === "driver")
          for (let j = 0; j < 6; j++)
            box(steel, 0, 1 + j * 0.21, 0, w + 0.04, 0.134, 0.21);
        else box(brass, 0, 1.24, 0, 0.24, 0.34, 0.25);
      }
      if (c?.wedge) box(pine, 0, 0.058, 0, 0.21, 0.116, 0.47);
    }
  });
}

import { Mesh, color, type V } from "./geometry.ts";
import { joinery } from "./panels.ts";
import type { Survivor } from "./round.ts";
import type { Camera } from "./render.ts";
import { displayed, type Drops } from "./items.ts";
import type { Fittings } from "./fittings.ts";
const brass = color(0xe4ae54, 12),
  nickel = color(0xc4c7b8, 12),
  wood = color(0xac6536, 5),
  rubber = color(0x191e21, 4),
  enamel = color(0xb72d18, 12),
  bone = color(0xf4ebce, 12),
  green = color(0x287a61, 12),
  mint = color(0x32fda2, 6),
  flame = color(0xff9b43, 6);
export function prop(
  m: Mesh,
  k: string,
  o: V,
  yaw: number,
  tilt = 0,
  held = false,
) {
  const { point: p, box: b } = joinery(m, ...o, yaw, tilt);
  function rod(
    material: number,
    u: number,
    v: number,
    x: number,
    y: number,
    r: number,
    end = r,
    z = 0,
  ) {
    m.rod(p(u, v, z), p(x, y, z), r, end, material, 9);
  }
  const post = (c: number, y: number, h: number, r: number, r2 = r) =>
    rod(c, 0, y, 0, y + h, r, r2);
  const seal = (c: number, y: number, r: number) =>
    m.rod(p(0, y, -0.001), p(0, y, 0.001), r, r, c, 12);
  if (k === "diversion") {
    b(enamel, 0, 0, 0, 0.33, 0.23, 0.17);
    for (const s of [-1, 1]) b(nickel, 0.116 * s, 0, 0, 0.027, 0.24, 0.18);
    b(rubber, 0, 0.14, 0, 0.16, 0.048, 0.045);
    b(bone, 0, 0, 0.09, 0.112, 0.08, 0.008);
  } else if (k === "camera") {
    b(rubber, -0.073, 0.022, 0, 0.224, 0.128, 0.082);
    b(nickel, -0.073, 0.087, 0, 0.222, 0.017, 0.087);
    b(rubber, 0, 0.014, 0.025, 0.062, 0.133, 0.079);
    b(rubber, -0.089, 0.108, 0, 0.074, 0.042, 0.071);
    b(green, -0.089, 0.108, 0.038, 0.045, 0.026, 0.008);
    b(nickel, -0.098, 0.023, 0.044, 0.136, 0.092, 0.008);
    b(color(0x26373c, 12), -0.098, 0.023, 0.05, 0.129, 0.086, 0.005);
    for (let i = 0; i < 5; i++)
      rod(
        i === 1 ? enamel : nickel,
        -0.017,
        0.054 - i * 0.017,
        -0.017,
        0.048 - i * 0.017,
        0.005,
        0.005,
        0.065,
      );
    for (let j = 0; j < 3; j++)
      post(j === 2 ? enamel : nickel, 0.088 + 0.007 * j, 0.007, 0.018);
    for (let j = 0; j < 9; j++)
      m.rod(
        p(-0.089, 0.027, -0.04 - j * 0.014),
        p(-0.089, 0.027, -0.054 - j * 0.014),
        0.066,
        0.064,
        j === 0 || j === 6 ? brass : j % 2 ? rubber : color(0x393932, 4),
        16,
      );
    m.blob(p(-0.089, 0.027, -0.164), [0.055, 0.052, 0.014], green);
  } else if (k === "pump") {
    b(green, 0, 0, 0, 0.27, 0.15, 0.142);
    b(nickel, 0, 0.077, 0, 0.283, 0.026, 0.164);
    for (const s of [-1, 1]) rod(brass, 0.12 * s, 0, 0.202 * s, 0, 0.042);
    for (let j = 0; j < 6; j++)
      b(rubber, -0.09 + j * 0.034, 0, 0.072, 0.012, 0.123, 0.021);
    b(enamel, 0, 0.101, 0, 0.101, 0.027, 0.063);
  } else if (k === "hush") {
    b(bone, 0, 0, 0, 0.197, 0.09, 0.135);
    for (const v of [-0.046, 0.026, 0.051])
      b(brass, 0, v, 0, 0.204, 0.009, 0.14);
    for (const u of [-0.085, 0.085]) {
      for (const z of [-0.053, 0.053])
        rod(brass, u, -0.065, u, 0.05, 0.011, 0.006, z);
      b(green, u * 0.87, 0, 0.068, 0.015, 0.05, 0.004);
    }
    for (let i = -5; i <= 5; i++)
      b(
        i % 2 ? nickel : rubber,
        i * 0.011,
        0.057,
        0,
        0.008,
        0.004,
        0.058 - i * 0.003,
      );
    rod(brass, 0, 0.05, 0, 0.097, 0.005);
    for (const s of [-1, 1]) {
      rod(brass, 0.022 * s, 0.1, 0.022 * s, 0.108, 0.021);
      rod(rubber, 0.022 * s, 0.099, 0.022 * s, 0.109, 0.012);
    }
    b(brass, 0, 0.012, 0.07, 0.029, 0.03, 0.008);
  } else if (k === "cutters") {
    for (const s of [-1, 1]) {
      for (let j = 0; j < 6; j++)
        rod(
          rubber,
          s * (0.069 - 0.002 * j),
          -0.18 + 0.016 * j,
          s * (0.069 - 0.002 * j),
          -0.174 + 0.016 * j,
          0.024,
        );
      rod(enamel, s * 0.069, -0.183, s * 0.041, 0.031, 0.023);
      rod(nickel, s * 0.041, 0.031, -s * 0.039, 0.152, 0.017, 0.024);
      rod(rubber, -s * 0.039, 0.152, -s * 0.019, 0.238, 0.028, 0.011);
    }
    seal(brass, 0.117, 0.037);
  } else if (k === "bar") {
    post(enamel, -0.22, 0.47, 0.02);
    post(nickel, -0.26, 0.04, 0.008, 0.02);
    rod(nickel, 0, 0.249, -0.033, 0.286, 0.02);
    rod(nickel, -0.033, 0.286, -0.093, 0.254, 0.02, 0.012);
  } else if (k === "driver") {
    post(enamel, -0.076, 0.155, 0.03);
    post(rubber, 0.059, 0.022, 0.032);
    post(nickel, 0.081, 0.17, 0.009);
    b(nickel, 0, 0.246, 0, 0.031, 0.054, 0.006);
  } else if (k === "ward" || k === "staff") {
    const c = k === "ward" ? nickel : brass;
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6;
      rod(
        c,
        Math.sin(a) * 0.041,
        0.051 + Math.cos(a) * 0.041,
        Math.sin(a + 0.524) * 0.041,
        0.051 + Math.cos(a + 0.524) * 0.041,
        0.007,
      );
    }
    post(c, -0.105, 0.121, 0.009);
    for (let j = 0; j < 3; j++)
      b(c, 0.014, -0.098 + 0.019 * j, 0, 0.035, 0.01, 0.014);
    b(k === "ward" ? enamel : green, -0.052, 0.083, 0, 0.096, 0.054, 0.014);
    for (const s of [-1, 1])
      b(bone, -0.057, 0.084, s * 0.008, 0.038, 0.009, 0.002);
  } else if (k === "kit" || k === "matches") {
    const h = k === "kit" ? 1 : 0.51;
    b(k === "kit" ? green : enamel, 0, 0, 0, 0.28 * h, 0.19 * h, 0.093 * h);
    b(rubber, 0, 0.109 * h, 0, 0.13 * h, 0.037 * h, 0.035 * h);
    for (const s of [-1, 1]) {
      b(bone, 0, 0, s * 0.048 * h, 0.104 * h, 0.028 * h, 0.006 * h);
      if (k === "kit")
        b(bone, 0, 0, s * 0.048 * h, 0.028 * h, 0.105 * h, 0.007 * h);
    }
  } else if (k === "wedge") {
    const a = p(-0.104, -0.041, -0.052),
      c = p(-0.104, -0.041, 0.052),
      d = p(0.104, 0.041, -0.052),
      e = p(0.104, 0.041, 0.052),
      f = p(0.104, -0.041, -0.052),
      g = p(0.104, -0.041, 0.052);
    m.quad(a, c, e, d, wood);
    m.quad(a, c, g, f, wood);
    m.quad(d, e, g, f, wood);
    m.tri(a, d, f, wood);
    m.tri(c, g, e, wood);
  } else if (k === "bottle" || k === "glass") {
    post(green, -0.14, 0.18, 0.054);
    post(green, 0.04, 0.064, 0.054, 0.024);
    post(green, 0.104, 0.085, 0.023);
    post(bone, -0.09, 0.091, 0.055);
    post(brass, 0.179, 0.017, 0.027);
  } else if (k === "bandage") {
    post(bone, -0.068, 0.136, 0.071);
    post(enamel, -0.024, 0.048, 0.072);
    b(bone, 0, 0, 0.073, 0.011, 0.036, 0.002);
    b(bone, 0, 0, 0.073, 0.036, 0.011, 0.002);
  } else if (k === "clock" || k === "ring") {
    m.rod(p(0, 0, -0.045), p(0, 0, 0.045), 0.1, 0.1, enamel, 14);
    for (const s of [-1, 1]) {
      m.rod(p(0, 0, s * 0.044), p(0, 0, s * 0.046), 0.085, 0, bone, 14);
      b(rubber, 0.022, 0, s * 0.05, 0.056, 0.008, 0.009);
      b(rubber, 0, 0.029, s * 0.05, 0.008, 0.062, 0.009);
      m.blob(p(s * 0.078, 0.099, 0), [0.049, 0.029, 0.045], brass);
    }
  } else if (k === "battery") {
    post(rubber, -0.075, 0.15, 0.048);
    post(brass, 0.038, 0.043, 0.049);
    post(nickel, 0.08, 0.008, 0.018);
    post(enamel, -0.073, 0.029, 0.049);
    b(bone, 0, 0.001, 0.047, 0.044, 0.009, 0.005);
    b(bone, 0, 0.001, 0.047, 0.009, 0.044, 0.005);
  } else if (k === "votive") {
    post(bone, -0.07, 0.15, 0.052);
    post(flame, 0.083, 0.086, 0.022, 0);
  } else {
    post(k === "lit" ? mint : green, -0.12, 0.24, 0.022);
    for (const s of [-1, 1]) post(bone, s * 0.109 - 0.009, 0.021, 0.024);
  }
  if (!held)
    m.blob(p(0, 0.01, 0.052), [0.009, 0.009, 0.009], color(0xffdf9a, 6), 4);
}
function torch(m: Mesh, o: V, yaw: number, pitch: number, q: number) {
  const { point: p, box: b } = joinery(m, ...o, yaw, pitch);
  function ring(c: number, z: number, r: number, h: number, r2 = r) {
    m.rod(p(0, 0, z), p(0, 0, z - h), r, r2, c, 14);
  }
  ring(rubber, 0.101, 0.048, 0.26);
  ring(rubber, 0.106, 0.001, 0.005, 0.048);
  ring(brass, 0.108, 0.023, 0.003, 0.026);
  ring(rubber, 0.11, 0.001, 0.002, 0.023);
  for (let i = 0; i < 8; i++)
    ring(i === 0 ? brass : rubber, 0.094 - i * 0.023, 0.051, 0.009);
  ring(brass, -0.084, 0.055, 0.019);
  ring(rubber, -0.103, 0.055, 0.072, 0.089);
  ring(nickel, -0.174, 0.09, 0.009);
  ring(rubber, -0.181, 0.091, 0.039);
  ring(color(0xffecb6, 6), -0.219, 0.083, 0.006, 0.001);
  b(rubber, 0, 0.048, -0.015, 0.084, 0.049, 0.119);
  // Recessed rear-facing battery gauge stays legible at steep aim angles.
  const gauge = joinery(m, ...p(0, 0.068, 0.04), yaw, pitch + 1.06).box;
  gauge(nickel, 0, 0, 0, 0.084, 0.017, 0.041);
  gauge(rubber, 0, 0.008, 0, 0.08, 0.008, 0.037);
  for (let j = 0; j < 5; j++)
    gauge(
      q > j * 0.2 ? (q < 0.21 ? color(0xff3d19, 6) : mint) : color(0x394244, 4),
      0.0141 * (j - 2),
      0.013,
      0,
      0.008,
      0.003,
      0.02,
    );
}
export type Beam = [...V, number, ...V, number];
export function hands(
  m: Mesh,
  p: Survivor,
  h: V[],
  beams: Beam[],
  now: number,
  view?: Camera,
) {
  const yaw = view?.yaw ?? p.yaw,
    pitch = view?.pitch ?? p.pitch;
  if (p.light) {
    torch(m, h[0], yaw, pitch, p.battery);
    if (!view)
      beams.push([
        ...h[0],
        16,
        Math.sin(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        -Math.cos(yaw) * Math.cos(pitch),
        1,
      ]);
  }
  const k = p.slots[p.selected];
  if (p.guarding || (p.gesture === "strike" && p.gestureEnd > now)) return;
  if (k && p.gesture === "swing" && p.gestureEnd > now) {
    const arc = Math.sin((Math.PI * (p.gestureEnd - now)) / 0.56);
    prop(m, k, h[1], yaw - 0.24 - arc * 0.68, pitch - 0.34 - arc * 1.03, true);
    return;
  }
  if (k === "camera") prop(m, "camera", h[1], yaw - 0.14, pitch - 0.1, true);
  else if (k) prop(m, k, h[1], yaw - 0.24, pitch - 0.34, true);
}
export function equipment(
  m: Mesh,
  drops: Drops,
  fit: Fittings,
  t: number,
  eye: V,
  beams: Beam[],
) {
  for (const d of Object.values(drops)) {
    if (!d || Math.abs(d.x - eye[0]) + Math.abs(d.z - eye[2]) > 28) continue;
    const q = displayed(d, fit, t);
    if (!q) continue;
    const standing =
      !q.inside &&
      ["hush", "bottle", "glass", "ring", "lit", "votive", "battery"].includes(
        q.kind,
      );
    const h = standing
      ? q.kind === "hush"
        ? 0.065
        : q.kind === "battery"
          ? 0.081
          : 0.14
      : q.kind === "clock" || q.kind === "bandage"
        ? 0.078
        : 0.058;
    prop(
      m,
      q.kind,
      [q.x, q.y + h, q.z],
      standing ? 0 : 1.04,
      standing ? 0 : Math.PI * 0.5,
    );
    if (q.kind === "lit" || q.kind === "votive")
      beams.push([
        q.x,
        q.y + 0.24,
        q.z,
        4,
        ...(q.kind === "lit" ? ([0.06, 1, 0.65] as V) : ([1, 0.34, 0.08] as V)),
        0,
      ]);
  }
}

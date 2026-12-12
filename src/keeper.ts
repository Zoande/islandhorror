import type { Pose } from "./motion.ts";
import { Mesh, color, type V } from "./geometry.ts";
import { clamp, ground, distance, smooth } from "./world.ts";
import { Session, angle } from "./simulation.ts";
import type { Camera } from "./render.ts";

const { sin, cos } = Math;
const oil = color(0x392e24, 5),
  hem = color(0x624633, 11),
  pants = color(0x191c20, 4);
const skin = color(0xe4cfad, 12),
  shadow = color(0x09040a, 4),
  lip = color(0x492022, 12);
const iris = color(0xffcb74, 6),
  tooth = color(0xc9a878, 12);

// The Keeper wears a salt-stained raincoat and a cracked porcelain face.
export function keeper(
  mesh: Mesh,
  x: number,
  z: number,
  yaw: number,
  phase: number,
  speed: number,
  time: number,
  shock: number,
  base = ground(x, z),
  carrying = false,
) {
  const stride = sin(phase) * clamp(speed / 2),
    run = clamp((speed - 1.6) / 2.8);
  const y = base,
    bob = 0.046 * Math.abs(stride) + 0.013 * sin(time * 2.7);
  const lean = 0.08 * run + shock * 0.08;
  function at(a: number, h: number, b: number): V {
    return [
      x + a * cos(yaw) + b * sin(yaw),
      y + h,
      z + a * sin(yaw) - b * cos(yaw),
    ];
  }
  for (const s of [-1, 1]) {
    const pulling = carrying && s === 1;
    const swing = pulling ? 0 : stride * s;
    const hip = at(0.119 * s, 1.03 + bob, 0);
    const knee = at(0.137 * s, 0.55 + 0.094 * swing, 0.11 + 0.23 * swing);
    const ankle = at(
      0.157 * s,
      0.115 + Math.max(0, -s * cos(phase)) * 0.18 * clamp(speed),
      swing * 0.45,
    );
    mesh.rod(hip, knee, 0.136, 0.11, pants);
    mesh.rod(knee, ankle, 0.11, 0.08, oil);
    mesh.blob(ankle, [0.103, 0.112, 0.103], pants);
    mesh.rod(
      ankle,
      at(0.157 * s, ankle[1] - y, 0.217 + swing * 0.45),
      0.098,
      0.072,
      pants,
    );
    const shoulder = at(0.274 * s, 1.71 + bob, lean);
    const elbow = at(
      0.383 * s,
      pulling ? 1.27 + bob : 1.32 + bob + 0.32 * shock,
      pulling ? -0.31 : lean - 0.116 - swing * 0.27,
    );
    const wrist = at(
      pulling ? 0.171 : 0.36 * s,
      pulling ? 0.806 + bob : 1.01 + bob + 0.2 * run + 0.64 * shock,
      pulling ? -0.47 : lean + 0.08 - 0.39 * swing + 0.31 * shock,
    );
    mesh.blob(shoulder, [0.15, 0.16, 0.154], oil);
    mesh.rod(shoulder, elbow, 0.143, 0.106, oil);
    mesh.rod(elbow, wrist, 0.117, 0.086, hem);
    mesh.blob(wrist, [0.085, 0.129, 0.072], pants);
    for (let j = 0; j < 4; j++) {
      const offset = (j - 1.5) * 0.032;
      mesh.rod(
        [
          wrist[0] + cos(yaw) * offset,
          wrist[1] - 0.04,
          wrist[2] + sin(yaw) * offset,
        ],
        [
          wrist[0] + cos(yaw) * offset + 0.059 * sin(yaw),
          wrist[1] - 0.21 + 0.015 * Math.abs(j - 2),
          wrist[2] + sin(yaw) * offset - 0.059 * cos(yaw),
        ],
        0.018,
        0.011,
        pants,
        4,
      );
    }
  }
  mesh.rod(
    at(0, 0.69 + bob, -0.075),
    at(0, 1.4 + bob, lean * 0.5),
    0.364,
    0.247,
    oil,
    12,
  );
  mesh.rod(
    at(0, 1.25 + bob, lean * 0.5),
    at(0, 1.72 + bob, lean),
    0.244,
    0.319,
    hem,
    12,
  );
  mesh.blob(at(0, 1.67 + bob, lean), [0.334, 0.238, 0.29], oil, 12);
  for (let j = 0; j < 6; j++)
    mesh.blob(
      at(0, 1.03 + 0.124 * j + bob, 0.29 + (lean * j) / 6),
      [0.021, 0.021, 0.022],
      color(0xa58c60, 4),
      5,
    );
  const tilt = 0.112 + 0.07 * sin(time * 1.9) + shock * 0.15;
  const head = (a: number, h: number, b: number) =>
    at(
      a * cos(tilt) - h * sin(tilt),
      2.015 + bob + h * cos(tilt) + a * sin(tilt),
      0.18 + lean + b,
    );
  mesh.blob(head(0, 0.016, -0.075), [0.232, 0.302, 0.23], pants, 13);
  mesh.blob(head(0, 0.0, 0), [0.169, 0.234, 0.155], skin, 16);
  for (const s of [-1, 1]) {
    mesh.blob(head(0.067 * s, 0.041, 0.138), [0.05, 0.049, 0.036], shadow, 10);
    mesh.blob(head(0.065 * s, 0.038, 0.171), [0.009, 0.009, 0.009], iris, 6);
    mesh.rod(
      head(0.064 * s, 0.012, 0.147),
      head(0.09 * s, -0.072, 0.125),
      0.012,
      0.003,
      lip,
      4,
    );
    mesh.rod(
      head(0.026 * s, 0.084, 0.144),
      head(0.124 * s, 0.109, 0.078),
      0.018,
      0.009,
      oil,
    );
  }
  mesh.rod(head(0, 0.022, 0.132), head(0, -0.038, 0.171), 0.014, 0.028, lip);
  mesh.blob(head(0.011, -0.107, 0.12), [0.085, 0.086, 0.057], lip, 12);
  mesh.blob(head(0.014, -0.106, 0.14), [0.069, 0.072, 0.054], shadow, 12);
  for (let j = -3; j <= 3; j++) {
    const a = j * 0.016 + 0.013;
    mesh.rod(
      head(a, -0.048 - j * j * 0.002, 0.177),
      head(a, -0.08 - 0.009 * sin(j * 6.79), 0.186),
      0.009,
      0.005,
      tooth,
      5,
    );
    mesh.rod(
      head(a, -0.165 + j * j * 0.002, 0.177),
      head(a, -0.146 + 0.011 * sin(j * 4.79), 0.186),
      0.008,
      0.004,
      tooth,
      5,
    );
  }
}
export function shot(
  sim: Session,
  mesh: Mesh,
  yaw: number,
  pitch: number,
  p: Pose,
  k: Pose,
  carrying = false,
  active = true,
): Camera {
  const { time, death } = sim;
  const shock = death ? 1 : 0;
  const fear = !active
    ? 0
    : clamp(1 - Math.hypot(distance(k, p), p.y - k.y) / 16) *
      (sim.enemy.mode === "chase" ? 1 : 0.45);
  const walking = clamp(sim.speed / 4);
  const bob = sin(sim.stride * 2) * walking * 0.036 + 0.007 * sin(time * 2.55);
  const rush = smooth(0, 0.26, death);
  const facing = angle(p, k);
  const shiver = sin(time * 67) * 0.014 * shock;
  const dist = 0.91 - rush * 0.21;
  const eye: V = death
    ? [k.x - dist * sin(facing), k.y + 2.02 + shiver, k.z + dist * cos(facing)]
    : [p.x, p.y + 1.64 + bob - sim.crouch * 0.6 + sim.lift, p.z];
  mesh.size = 0;
  if (active)
    keeper(
      mesh,
      k.x,
      k.z,
      death ? facing + Math.PI : k.yaw,
      sim.enemy.stride,
      k.speed,
      time,
      shock,
      k.y,
      carrying,
    );
  for (const t of sim.trail) {
    const h = sim.world.height(t);
    const a = t.yaw + 0.1 * t.side;
    const point = (u: number, v: number): V => {
      const x = t.x + u * cos(a) + v * sin(a),
        z = t.z + u * sin(a) - v * cos(a);
      return [
        x,
        Math.max(h - 0.1, sim.world.height({ x, z, level: t.level })) +
          (h === 5.54 ? 0.043 : 0.023),
        z,
      ];
    };
    const fade = clamp((time - t.time) / 12);
    if (fade > 0.93) continue;
    const ink = color(0x161415 + Math.round(fade * 36) * 0x010101, 7);
    for (const [a, b] of [
      [-0.14, -0.066],
      [-0.03, 0.12],
    ])
      mesh.quad(
        point(-0.053, a),
        point(0.053, a),
        point(0.047, b),
        point(-0.047, b),
        ink,
      );
  }
  return {
    eye,
    underground: p.level === -1,
    yaw: death ? facing + shiver : yaw,
    pitch: death ? 0.035 + shiver : pitch + 0.004 * walking * sin(sim.stride),
    time,
    flash: death ? 0.56 : +sim.light,
    storm: sim.storm,
    fear,
    shock,
    black: sim.fade,
  };
}

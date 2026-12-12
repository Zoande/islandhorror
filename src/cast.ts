import { mat4, vec3 } from "gl-matrix";
import type { V } from "./geometry.ts";
import type { Survivor } from "./round.ts";
import { clamp, smooth } from "./world.ts";
import { wrap } from "./simulation.ts";
import type { Camera } from "./render.ts";

export async function loadCast(gpu: GPUDevice) {
  const [res, meta] = await Promise.all([
    fetch("/cast.bin"),
    fetch("/cast.json"),
  ]);
  const raw = await new Response(
    res.body!.pipeThrough(new DecompressionStream("gzip")),
  ).arrayBuffer();
  const buffer = gpu.createBuffer({
    size: raw.byteLength,
    usage: GPUBufferUsage.VERTEX,
    mappedAtCreation: true,
  });
  new Uint8Array(buffer.getMappedRange()).set(new Uint8Array(raw));
  buffer.unmap();
  const offsets = [0];
  for (const n of await meta.json()) offsets.push(offsets.at(-1)! + n);
  return { buffer, offsets };
}
const joint = (
  parent: mat4,
  x: number,
  y: number,
  z: number,
  rx = 0,
  ry = 0,
  rz = 0,
) => {
  const m = mat4.translate(mat4.create(), parent, [x, y, z]);
  mat4.rotateY(m, m, ry);
  mat4.rotateX(m, m, rx);
  mat4.rotateZ(m, m, rz);
  return m;
};
const { sin, cos } = Math;
export class Cast {
  matrices = new Float32Array(84 * 16);
  ranges: [number, number, boolean][] = [];
  phase = Array(6).fill(0);
  facing: number[] = [];
  guards = new Float32Array(6);
  readiness = new Float32Array(12);
  reset() {
    this.ranges.length = 0;
    this.matrices.fill(0);
  }
  animate(
    p: Survivor,
    y: number,
    dt: number,
    now: number,
    first?: Camera,
    idle = false,
    pulled = false,
  ) {
    const i = p.character,
      b = i * 14;
    const bone = (j: number, m: mat4) => {
      this.matrices.set(m, 16 * (b + j));
      return m;
    };
    const t = now + i * 12.7,
      breath = sin(t * 2.35);
    const down =
      p.status === "down" || p.status === "dead" || p.status === "taken";
    const run = clamp(p.speed / 5.9),
      stride = clamp(p.speed / 2.5);
    const phase = (this.phase[i] += dt * (3.25 + run * 7.7) * stride);
    const swing = sin(phase) * stride;
    let turn = this.facing[i] ?? p.yaw;
    turn += wrap(p.yaw - turn) * clamp(dt * (idle ? 6 : 11));
    this.facing[i] = turn;
    const duck = down ? 0 : p.crouch;
    const bend = duck * 0.95;
    const jump = clamp(p.lift * 3);
    const reach =
      p.gestureEnd > now
        ? Math.sin(Math.min(1, (p.gestureEnd - now) * 2) * Math.PI * 0.82)
        : 0;
    const jab = p.gestureEnd > now && p.gesture === "strike";
    const heavy = p.gestureEnd > now && p.gesture === "swing";
    const block = (this.guards[i] += clamp(
      +p.guarding - this.guards[i],
      -dt * 4.9,
      dt * 6.4,
    ));
    const phaseTime = now - p.swingStart;
    const peak = heavy ? 0.22 : 0.26;
    const drive =
      smooth(0.04, peak, phaseTime) *
      (1 -
        smooth(
          peak,
          Math.max(peak + 0.05, p.gestureEnd - p.swingStart),
          phaseTime,
        ));
    const coil = jab || heavy ? Math.sin(Math.PI * clamp(phaseTime / peak)) : 0;
    const root = joint(
      mat4.create(),
      p.x,
      y + p.lift + (down ? 0.21 : 0.91 - 0.38 * duck + 0.032 * Math.abs(swing)),
      p.z,
      down ? 1.57 : 0,
      -turn,
    );
    bone(1, root);
    const spine = bone(
      6,
      joint(
        root,
        0,
        0.005 * breath,
        0,
        -0.055 - run * 0.18 - duck * 0.36 - (p.health < 40 ? 0.14 : 0),
        swing * 0.09,
        0.03 * swing,
      ),
    );
    bone(
      7,
      joint(
        spine,
        0,
        0.652,
        -0.065 * Math.max(0, -p.pitch),
        clamp(p.pitch, -1.05, 1.22) * 0.58 +
          0.04 +
          duck * 0.26 +
          (idle ? 0.1 * sin(t) : 0),
        -clamp(wrap(p.yaw - turn), -0.74, 0.74) +
          (idle ? sin(t * 0.72) * 0.32 : 0),
      ),
    );
    const hands: V[] = [];
    for (let a = 0; a < 2; a++) {
      const s = a ? 1 : -1;
      const knee = Math.max(0, -s * cos(phase)) * stride * (0.64 + 0.68 * run);
      const hip = bone(
        2 + a,
        joint(
          root,
          s * 0.093,
          0,
          0,
          (pulled && a === 1 ? 0.69 : 0) +
            bend +
            0.22 * jump +
            knee * 0.47 +
            s * swing * (0.46 + 0.28 * run),
          0,
          s * 0.035,
        ),
      );
      bone(4 + a, joint(hip, 0, -0.42, 0, -bend * 1.88 - knee - jump * 0.59));
      const hold =
        !idle &&
        (p.guarding ||
          p.seated ||
          (a
            ? !(p.gesture === "strike" && p.gestureEnd > now) &&
              !!p.slots[p.selected]
            : p.light));
      const slot = i * 2 + a;
      const ready = (this.readiness[slot] += clamp(
        +hold - this.readiness[slot],
        -dt * 5,
        dt * 4.8,
      ));
      const raised = ready * ready * (3 - 2 * ready);
      const fist = jab && (p.combo === 1 ? a === 0 : a === 1);
      const sweep = heavy && a ? drive : 0;
      const action =
        p.status === "grab"
          ? 0.75 + 0.14 * sin(t * 16)
          : p.drag >= 0
            ? 0.6
            : fist
              ? drive
              : jab
                ? 0.32 * drive
                : heavy
                  ? sweep
                  : reach;
      const shoulder = bone(
        8 + a,
        joint(
          spine,
          s * 0.222,
          0.427,
          0,
          block * 0.19 +
            sweep * 0.35 +
            raised * (0.52 + p.pitch * 0.65 + action * 0.49) +
            (1 - raised) * (action * 1.21 - s * swing * 0.74 + 0.05 * breath),
          0,
          s * (0.126 + 0.07 * stride),
        ),
      );
      let elbow = joint(
        shoulder,
        0,
        -0.32,
        0,
        block * 0.39 +
          raised * (1.09 + p.pitch * 0.26) +
          (1 - raised) * (0.18 + run * 0.48 + action * 0.28),
      );
      if (first) {
        const camera = joint(
          mat4.create(),
          ...first.eye,
          first.pitch,
          -first.yaw,
        );
        const lift = Math.max(block, raised, action, jump);
        elbow = joint(
          camera,
          s *
            (0.264 +
              0.015 * swing -
              action * 0.072 -
              block * 0.074 -
              sweep * 0.23),
          -0.56 +
            0.266 * lift +
            0.017 * breath +
            action * 0.108 +
            block * 0.02 +
            sweep * 0.034 -
            0.052 * s * swing * (1 - lift),
          -0.12 + 0.068 * coil - (fist ? 0.36 : heavy ? 0.17 : 0.06) * action,
          1.81 +
            0.121 * s * swing +
            0.07 * breath +
            action * 0.127 +
            block * 0.55 +
            coil * 0.27,
          s * (0.16 + block * 0.19 + sweep * 0.14),
          s * (0.03 + 0.23 * block - 0.13 * coil),
        );
      }
      bone(10 + a, elbow);
      const hand = bone(12 + a, joint(elbow, 0, -0.275, 0));
      hands.push(
        Array.from(vec3.transformMat4(vec3.create(), [0, -0.05, 0], hand)) as V,
      );
    }
    const offset = i * 13;
    if (first) {
      if (pulled) this.ranges.push([offset + 1, offset + 5, true]);
      if (!down && !p.hidden) this.ranges.push([offset + 9, offset + 13, true]);
    } else if (p.robe < 0 || p.status !== "free")
      this.ranges.push([offset, offset + 13, false]);
    return hands;
  }
}

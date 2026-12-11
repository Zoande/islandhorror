import { clamp, type Point, type World } from "./world.ts";

// Transport data is independent of animation bones and client frame rate.
// Times are seconds on a common session clock. Epoch changes on respawn.
export type Pose = Point & {
  y: number;
  pitch?: number;
  lift?: number;
  crouch?: number;
  yaw: number;
  speed: number;
  epoch: number;
  time: number;
};
export function pose(
  world: World,
  p: Point,
  yaw: number,
  speed: number,
  time: number,
  epoch: number,
): Pose {
  return {
    x: p.x,
    z: p.z,
    level: p.level ?? 0,
    y: world.height(p),
    yaw,
    speed,
    time,
    epoch,
  };
}
export function blend(a: Pose, b: Pose, t: number): Pose {
  if (a.epoch !== b.epoch || Math.hypot(a.x - b.x, a.z - b.z, a.y - b.y) > 6)
    return b;
  const delta = b.yaw - a.yaw;
  const mix = (l: number, r: number) => l + t * (r - l);
  return {
    x: mix(a.x, b.x),
    z: mix(a.z, b.z),
    y: mix(a.y, b.y),
    pitch: mix(a.pitch ?? 0, b.pitch ?? 0),
    lift: clamp(mix(a.lift ?? 0, b.lift ?? 0), 0, 2),
    crouch: clamp(mix(a.crouch ?? 0, b.crouch ?? 0)),
    yaw: a.yaw + Math.atan2(Math.sin(delta), Math.cos(delta)) * t,
    speed: mix(a.speed, b.speed),
    time: mix(a.time, b.time),
    epoch: b.epoch,
    level: t < 0.5 ? a.level : b.level,
  };
}

// One small timeline per remote identity. Reorder late snapshots; coast for at
// most 80ms on packet loss and then hold. Local camera input never waits here.
export class PoseBuffer {
  private frames: Pose[] = [];
  private delay = 0.11;
  private jitter = 0;
  private received = 0;
  push(p: Pose, arrival: number) {
    const last = this.frames.at(-1);
    if (last && p.epoch < last.epoch) return;
    if (last && p.epoch > last.epoch) this.frames = [];
    else if (last && p.time > last.time) {
      const variation = Math.abs(
        arrival - this.received - (p.time - last.time),
      );
      this.jitter += 0.18 * (variation - this.jitter);
      this.delay = clamp(0.1 + 2 * this.jitter, 0.1, 0.26);
    }
    if (!this.frames.length || !last || p.time > last.time)
      this.received = arrival;
    const at = this.frames.findIndex((q) => q.time >= p.time);
    if (at < 0) this.frames.push({ ...p });
    else if (this.frames[at].time !== p.time)
      this.frames.splice(at, 0, { ...p });
    if (this.frames.length > 32) this.frames.shift();
  }
  sample(now: number) {
    const t = now - this.delay,
      q = this.frames;
    if (!q.length) return;
    if (q.length === 1 || t <= q[0].time) return q[0];
    let i = 1;
    while (i < q.length - 1 && q[i].time < t) i++;
    const a = q[i - 1],
      b = q[i],
      dt = b.time - a.time;
    const result = blend(
      a,
      b,
      clamp((t - a.time) / dt, 0, 1 + Math.min(0.08 / dt, 1)),
    );
    if (t > b.time + 0.08) return { ...result, speed: 0 };
    return result;
  }
}

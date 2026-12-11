import { World, type Estate, type Point, clamp, distance } from "./world.ts";
import { Session, step, angle, wrap, type Cue } from "./simulation.ts";
import { pose } from "./motion.ts";

export type Seat = { id: number; character: number; online: boolean };
export const approach = 3.25;
export function berth(id: number) {
  const [x, z] = [
    [9.25, 164.4],
    [8.29, 163.13],
    [9.78, 162.33],
    [8.65, 161.4],
    [9.74, 160.32],
    [8.29, 159.44],
  ][id];
  return { x, z, level: 0 };
}
export function survivor(seat: Seat) {
  return {
    ...seat,
    ...berth(seat.id),
    yaw: -0.058,
    pitch: -0.038,
    speed: 0,
    crouch: 0,
    lift: 0,
    light: false,
    epoch: 0,
    gesture: "",
    gestureEnd: 0,
    health: 100,
    battery: 1,
    slots: ["", "", ""],
    selected: 0,
    hidden: "",
    cell: "",
    steps: 0,
    nextPress: 0,
    status: "free",
    until: 0,
    captures: 0,
    drag: -1,
    struggle: 0,
    immune: 0,
  };
}
export type Survivor = ReturnType<typeof survivor>;
export type Motion = Pick<
  Survivor,
  | "x"
  | "z"
  | "level"
  | "yaw"
  | "pitch"
  | "speed"
  | "crouch"
  | "lift"
  | "light"
  | "epoch"
>;
export type Intent = { kind: string; id?: string; slot?: number };
export type Effect = { at: Point; sound: string };
export class Round {
  sim: Session;
  solo: boolean;
  people: Survivor[];
  focus = -1;
  effects: Effect[] = [];
  ended = false;
  constructor(data: Estate, seats: Seat[], solo = false) {
    this.people = seats.map(survivor);
    this.solo = solo;
    this.sim = new Session(new World(data));
  }
  get time() {
    return this.sim.time;
  }
  update(id: number, m: Motion) {
    const p = this.people.find((p) => p.id === id);
    if (!p || p.status !== "free" || p.epoch !== m.epoch) return;
    const { x, z, level, yaw, pitch, speed, crouch, lift, light } = m;
    if (
      ![x, z, level, yaw, pitch, speed, crouch, lift].every(Number.isFinite) ||
      Math.abs(x) > 190 ||
      Math.abs(z) > 170 ||
      !Number.isInteger(level) ||
      level < -1 ||
      level > 3
    )
      return;
    if (!p.hidden)
      Object.assign(p, {
        x,
        z,
        level,
        speed: clamp(speed, 0, 7),
        crouch: clamp(crouch),
        lift: clamp(lift, 0, 2),
      });
    Object.assign(p, {
      yaw,
      pitch: clamp(pitch, -1.47, 1.47),
      light: !!light && p.battery > 0,
    });
  }
  act(id: number, a: Intent) {
    const p = this.people.find((q) => q.id === id);
    if (p && Number.isInteger(a.slot) && a.slot! >= 0 && a.slot! < 3)
      p.selected = a.slot!;
  }
  tick() {
    const s = this.sim,
      k = s.enemy;
    s.time += step;
    s.cues.length = 0;
    const active = this.people.filter(
      (p) => p.online && p.status === "free" && !p.hidden,
    );
    let best = Infinity,
      seen: Survivor | undefined;
    for (const p of active) {
      p.battery = Math.max(0, p.battery - (p.light ? step / 840 : 0));
      if (!p.battery) p.light = false;
      const d = distance(k, p);
      if (
        d > (p.light ? 39 : p.crouch > 0.5 ? 10 : 24) ||
        (d > 2 &&
          Math.abs(wrap(angle(k, p) - k.yaw)) >
            (this.focus === p.id ? 1.68 : 1.04)) ||
        !s.world.clear(k, p)
      )
        continue;
      const score = d - (this.focus === p.id ? 9 : 0);
      if (score < best) {
        best = score;
        seen = p;
      }
    }
    const target = seen ?? active.find((p) => p.id === this.focus) ?? active[0];
    if (target) {
      s.player = target;
      s.light = target.light;
      s.quiet = target.crouch > 0.5;
      if (seen) this.focus = target.id;
    } else s.player = { x: 185, z: 170, level: 0 };
    k.advance(s, 0);
    for (const sound of s.cues)
      this.effects.push({ at: { x: k.x, z: k.z, level: k.level }, sound });
  }
  snapshot() {
    const s = this.sim,
      k = s.enemy;
    return {
      time: s.time,
      people: this.people,
      keeper: {
        ...pose(s.world, k, k.yaw, k.speed, s.time, 0),
        mode: k.mode,
        stride: k.stride,
      },
      effects: this.effects.splice(0),
    };
  }
}
export type Snapshot = ReturnType<Round["snapshot"]>;

import { pose } from "./motion.ts";
import {
  World,
  clamp,
  distance,
  ground,
  rng,
  sheltered,
  type Point,
} from "./world.ts";

export const step = 1 / 60;
export function floodedWalk(p: Point) {
  return (
    p.level === -1 &&
    ((p.x < -42 && p.x > -130 && Math.abs(p.z - 20) < 2.78) ||
      (p.x > 35 && p.x < 55 && Math.abs(p.z + 46.5) < 4.5))
  );
}
export function footfall(p: Point, quiet: boolean, running: boolean) {
  return (
    (quiet ? 1.9 : running ? 24 : 8) *
    (floodedWalk(p) ? 1.55 : p.z > 144 ? 1.32 : 1)
  );
}
export type Command = {
  forward: number;
  right: number;
  yaw: number;
  sprint: boolean;
  jump?: boolean;
  towing?: boolean;
  quiet: boolean;
  light: boolean;
};
export type Footprint = Point & { yaw: number; side: number; time: number };
export type Cue =
  | "water"
  | "wood"
  | "gravel"
  | "tile"
  | "boot"
  | "catch"
  | "thunder"
  | "alert"
  | "gasp"
  | "switch";
const pos = (x: number, z: number, level = 0) => ({ x, z, level });
const copy = (p: Point) => pos(p.x, p.z, p.level);
export const angle = (a: Point, b: Point) => Math.atan2(b.x - a.x, a.z - b.z);
export const wrap = (v: number) => Math.atan2(Math.sin(v), Math.cos(v));
const patrol = [
  pos(0, 6),
  pos(0, 18),
  pos(4, 32),
  pos(0, 15),
  pos(-18, 17),
  pos(-22, 0),
  pos(0, -1),
  pos(16, -1),
  pos(22, -12),
  pos(6, -12),
  pos(0, -24, 1),
  pos(17, -23, 1),
  pos(0, -24, 1),
  pos(0, -11),
  pos(0, 4),
  pos(0, 24),
  pos(8, 43),
  pos(0, 17),
  pos(24, 16),
  pos(28, -1),
  pos(20, -1),
  pos(10, -23),
  pos(10, -12, -1),
  pos(-21, -7, -1),
  pos(-10, -23),
  pos(0, -1),
];
type Mode = "patrol" | "chase" | "inspect" | "search";
export class Keeper {
  level = 0;
  x = -11;
  z = -1;
  yaw = Math.PI / 2;
  stride = 0;
  speed = 0;
  mode: Mode = "patrol";
  target = pos(0, -1);
  path: Point[] = [];
  next = 0;
  pause = 0;
  repath = 0;
  searches = 0;
  lastPrint = -1;
  scan = 0;
  anchor = pos(0, -1);
  seed = rng(391);
  // One guess based on two visible positions. No live target after contact breaks.
  lead?: ReturnType<typeof pos>;
  seek(goal: Point, mode: Mode) {
    if (
      this.target.level !== goal.level ||
      distance(this.target, goal) > 0.9 ||
      mode !== this.mode
    )
      this.repath = 0;
    if (
      mode !== "chase" &&
      !(mode === "inspect" && this.mode === "chase" && goal === this.target)
    )
      this.lead = undefined;
    this.target = copy(goal);
    this.mode = mode;
    this.pause = 0;
    if (mode === "inspect" || mode === "chase") {
      this.anchor = copy(goal);
      this.searches = 3;
    }
  }
  perceive(sim: Session, sound: number) {
    const p = sim.player,
      w = sim.world,
      d = Math.hypot(distance(this, p), w.height(p) - w.height(this));
    const facing = Math.abs(wrap(angle(this, p) - this.yaw));
    const range =
      (sim.light ? 39 : sim.quiet ? 12 : 24) *
      (sheltered(p.x, p.z) && !sim.light ? 0.77 : 1);
    const visible =
      d < range &&
      (facing < (this.mode === "chase" ? 1.68 : 1.04) || d < 2) &&
      w.clear(this, p);
    if (visible) {
      if (this.mode !== "chase" && sim.time > sim.lastAlert + 5) {
        sim.cues.push("alert");
        sim.lastAlert = sim.time;
      }
      const travel = distance(p, this.target);
      this.lead = undefined;
      if (
        this.mode === "chase" &&
        p.level === this.target.level &&
        travel > 0.11 &&
        travel < 1.6
      ) {
        const scale = Math.min(3.8, travel * 5) / travel;
        const next = pos(
          p.x + (p.x - this.target.x) * scale,
          p.z + (p.z - this.target.z) * scale,
          p.level,
        );
        if (w.clear(p, next, true)) this.lead = next;
      }
      this.seek(p, "chase");
      return;
    }
    if (this.mode === "chase") this.seek(this.target, "inspect");
    if (
      sound &&
      d <
        sound *
          (w.clear(this, p) ? 1 : this.level === (p.level ?? 0) ? 0.59 : 0.27)
    ) {
      // Footfall bearings give approximate positions, sampled only at the event.
      const spread = Math.min(d * 0.21, 3.8);
      this.seek(
        pos(
          p.x + (this.seed() - 0.5) * spread,
          p.z + (this.seed() - 0.5) * spread,
          p.level,
        ),
        "inspect",
      );
      return;
    }
    for (let i = sim.trail.length - 1; i >= 0; i--) {
      const track = sim.trail[i];
      if (track.time <= this.lastPrint) break;
      const dist = distance(this, track);
      if (
        dist < 4.8 &&
        dist > 0.55 &&
        Math.abs(wrap(angle(this, track) - this.yaw)) < 1.65 &&
        w.clear(this, track)
      ) {
        this.lastPrint = track.time;
        this.seek(track, "inspect");
        return;
      }
    }
  }
  advance(sim: Session, sound: number, dedicated = false) {
    const world = sim.world;
    if (sound || this.scan-- <= 0) {
      this.scan = 5;
      if (!dedicated) this.perceive(sim, sound);
    }
    if (this.pause > 0) {
      this.pause -= step;
      this.yaw += step * 1.65;
      this.speed = 0;
      return;
    }
    const dist = distance(this, this.target);
    this.repath -= step;
    if (this.repath <= 0) {
      this.path = world.clear(this, this.target, true)
        ? [this.target]
        : world.route(this, this.target);
      this.repath = this.mode === "chase" ? 0.28 : 30;
    }
    while (this.path.length && distance(this, this.path[0]) < 0.115)
      this.path.shift();
    if (
      (dist < 0.46 && this.level === (this.target.level ?? 0)) ||
      (!this.path.length && this.repath > 0)
    ) {
      this.speed = 0;
      if (dedicated) {
        if (dist < 0.55 && world.clear(this, this.target, true)) {
          this.path = [this.target];
        } else {
          this.repath = 0;
          this.pause = 0.2;
          return;
        }
      } else {
        if (this.mode === "chase") return;
        if (this.searches > 0) {
          let next = this.lead;
          const trailing = !!next;
          // Prefer the last visible direction, then sweep plausible places
          // behind cover. Skip destinations inside furniture and solid walls.
          for (let attempt = 0; !next && attempt < 10; attempt++) {
            const a = this.seed() * Math.PI * 2,
              r = 2 + this.seed() * 6;
            const candidate = pos(
              this.anchor.x + Math.sin(a) * r,
              this.anchor.z + Math.cos(a) * r,
              this.anchor.level,
            );
            if (!world.free(candidate.x, candidate.z, 0.32, candidate.level))
              continue;
            if (attempt < 4 && world.clear(this.anchor, candidate)) continue;
            next = candidate;
          }
          this.searches--;
          this.seek(next ?? this.anchor, "search");
          this.pause = trailing ? 0.14 : 0.45 + this.seed() * 0.95;
        } else {
          this.seek(patrol[this.next++ % patrol.length], "patrol");
          this.pause = 0.44;
        }
        return;
      }
    }
    // Shorten the grid route only where a body, not merely a ray, fits.
    if (this.path.length > 1 && this.scan === 5) {
      for (let i = Math.min(11, this.path.length - 1); i > 0; i--) {
        if (world.clear(this, this.path[i], true)) {
          this.path.splice(0, i);
          break;
        }
      }
    }
    const waypoint = this.path[0];
    const bearing = angle(this, waypoint);
    const turn = wrap(bearing - this.yaw);
    this.yaw += clamp(turn, -step * 5, step * 5);
    const pace =
      this.mode === "chase"
        ? 4.48
        : this.mode === "patrol"
          ? 1.79
          : this.mode === "inspect"
            ? 3.19
            : 1.95;
    this.speed = pace * Math.max(0.1, Math.cos(turn));
    const prev = copy(this);
    const length = Math.min(distance(this, waypoint), step * this.speed);
    world.move(this, Math.sin(bearing) * length, -Math.cos(bearing) * length);
    const walk = distance(this, prev);
    if (walk < 0.0001) {
      this.repath = 0;
      this.pause = 0.22;
    }
    const phase = this.stride;
    this.stride += walk * 3.48;
    if (Math.floor(this.stride / Math.PI) !== Math.floor(phase / Math.PI))
      sim.cues.push("boot");
  }
}

export class Session {
  world: World;
  player = pos(9.26, 164.65);
  enemy = new Keeper();
  time = 0;
  stride = 0;
  speed = 0;
  stamina = 1;
  crouch = 0;
  lift = 0;
  vertical = 0;
  vault?: { start: Point; end: Point; t: number };
  shattered?: import("./fittings.ts").Fixture;
  jump(yaw: number, sprint = false) {
    const p = this.player;
    if (this.exhausted || this.lift > 0 || this.vault || this.stamina < 0.19)
      return;
    this.stamina -= 0.19;
    this.vertical = 4.2;
    for (const f of this.world.windows) {
      if (f.level !== p.level || distance(f, p) > 1.65) continue;
      const d = f.side ? f.x - p.x : f.z - p.z;
      if (
        Math.abs(d) > 1.21 ||
        Math.abs(f.side ? f.z - p.z : f.x - p.x) > f.w * 0.5 - 0.34
      )
        continue;
      if ((f.side ? Math.sin(yaw) : -Math.cos(yaw)) * Math.sign(d) < 0.62)
        continue;
      const q = copy(p);
      if (f.side) q.x = f.x + Math.sign(d) * 0.78;
      else q.z = f.z + Math.sign(d) * 0.78;
      if (
        !this.world.free(q.x, q.z, 0.3, p.level) ||
        !this.world.clear(p, q) ||
        Math.abs(this.world.height(p) - this.world.height(q)) > 0.75
      )
        continue;
      if (this.world.panes.has(f)) {
        if (!sprint || this.speed < 3.6) return;
        this.shattered = f;
      }
      this.vault = { start: copy(p), end: q, t: 0 };
      this.vertical = 0;
      return;
    }
  }
  exhausted = false;
  quiet = false;
  light = false;
  trail: Footprint[] = [];
  cues: Cue[] = [];
  lastAlert = -10;
  death = 0;
  fade = 0;
  cycle = 0;
  thunder = 21;
  storm = 0;
  weather = rng(384);
  constructor(world: World) {
    this.world = world;
  }
  snapshot(yaw: number) {
    return {
      player: pose(
        this.world,
        this.player,
        yaw,
        this.speed,
        this.time,
        this.cycle,
      ),
      keeper: pose(
        this.world,
        this.enemy,
        this.enemy.yaw,
        this.enemy.speed,
        this.time,
        this.cycle,
      ),
    };
  }
  tick(cmd: Command, controller = false) {
    this.time += step;
    this.cues.length = 0;
    this.fade = Math.max(0, this.fade - step * 0.91);
    if (this.death) {
      this.death += step;
      if (this.death >= 2.46) {
        const cycle = this.cycle + 1;
        Object.assign(this, new Session(this.world), { cycle, fade: 1 });
      }
      return;
    }
    const delay = this.time - this.thunder;
    this.storm =
      delay < 0
        ? 0
        : Math.exp(-delay * 5) * (0.55 + 0.35 * Math.cos(delay * 42));
    if (delay > 1.17) {
      this.cues.push("thunder");
      this.thunder = this.time + 20 + this.weather() * 48;
    }
    if (cmd.light !== this.light) this.cues.push("switch");
    this.light = cmd.light;
    this.quiet = cmd.quiet;
    this.crouch += clamp(+cmd.quiet - this.crouch, -step * 4, step * 4);
    if (cmd.jump && !cmd.towing) this.jump(cmd.yaw, cmd.sprint);
    if (this.vault) {
      const v = this.vault,
        t = Math.min(1, (v.t += step / 0.69));
      const u = t * t * (3 - 2 * t);
      this.player.x = v.start.x + (v.end.x - v.start.x) * u;
      this.player.z = v.start.z + (v.end.z - v.start.z) * u;
      this.lift = 0.94 * Math.sin(Math.PI * t);
      if (t >= 1) {
        this.vault = undefined;
        this.lift = 0;
        this.cues.push("wood");
      }
    } else if (this.lift || this.vertical) {
      this.vertical -= step * 12.8;
      this.lift = Math.max(0, this.lift + this.vertical * step);
      if (!this.lift) {
        this.vertical = 0;
        this.cues.push("gravel");
      }
    }
    const moving = cmd.forward !== 0 || cmd.right !== 0;
    const run =
      !cmd.towing && cmd.sprint && !cmd.quiet && !this.exhausted && moving;
    this.stamina = clamp(
      this.stamina + step * (run ? -0.157 : this.lift ? 0 : 0.093),
    );
    if (this.stamina <= 0) {
      this.exhausted = true;
      this.cues.push("gasp");
    }
    if (this.stamina > 0.36) this.exhausted = false;
    const pace = moving
      ? cmd.towing
        ? 1.52
        : cmd.quiet
          ? 1.32
          : run
            ? 5.95
            : 3.04
      : 0;
    this.speed += clamp(pace - this.speed, -step * 24, step * 18);
    const p = this.player,
      prev = copy(p);
    const yaw = cmd.yaw + Math.atan2(cmd.right, cmd.forward);
    if (moving && !this.vault)
      this.world.move(
        p,
        Math.sin(yaw) * step * this.speed,
        -Math.cos(yaw) * step * this.speed,
      );
    const start = this.stride;
    this.stride += distance(p, prev) * (run ? 2.91 : 3.87);
    let sound = 0;
    if (
      !this.lift &&
      Math.floor(start / Math.PI) !== Math.floor(this.stride / Math.PI)
    ) {
      const side = Math.floor(this.stride / Math.PI) % 2 === 0 ? 1 : -1;
      const hard =
        p.level === -1 || sheltered(p.x, p.z) || ground(p.x, p.z) === 5.54;
      const flooded = floodedWalk(p);
      this.cues.push(
        flooded
          ? "water"
          : p.z > 144 || p.level > 0
            ? "wood"
            : hard
              ? "tile"
              : "gravel",
      );
      sound = footfall(p, cmd.quiet, run);
      if (!cmd.quiet)
        this.trail.push({
          x: p.x + 0.12 * side * Math.cos(yaw),
          z: p.z + 0.12 * side * Math.sin(yaw),
          level: p.level,
          time: this.time,
          side,
          yaw,
        });
    }
    while (this.trail.length && this.trail[0].time < this.time - 12)
      this.trail.shift();
    if (controller) return;
    this.enemy.advance(this, sound);
    if (
      distance(p, this.enemy) < 1.07 &&
      this.world.clear(this.enemy, p, true)
    ) {
      this.death = step;
      this.cues.push("catch");
    }
  }
}

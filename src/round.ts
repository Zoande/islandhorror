import { dial, emergency } from "./response.ts";
import { strike, impact } from "./encounters.ts";
import { Fittings, locker, lock } from "./fittings.ts";
import { choices } from "./interaction.ts";
import { stock, displayed, type Drops } from "./items.ts";
import { World, type Estate, type Point, clamp, distance } from "./world.ts";
import { Session, step, angle, wrap, footfall } from "./simulation.ts";
import { pose } from "./motion.ts";

export type Seat = { id: number; character: number; online: boolean };
export const approach = 3.25;
export function berth(id: number) {
  const [x, z] = [
    [9.25, 164.4],
    [8.02, 164.55],
    [10, 163.6],
    [8.34, 161.4],
    [10.05, 160.8],
    [8.64, 158.4],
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
    slots: ["", "", "camera"],
    selected: 0,
    robe: -1,
    seated: false,
    entered: false,
    gap: false,

    aim: false,
    hitAt: 0,
    contactAt: 0,
    swingStart: 0,
    guarding: false,
    guardHeld: false,
    guardAt: -10,
    stagger: 0,
    combo: 0,
    dining: false,
    attire: -1,
    recognized: [] as number[],
    scrutiny: {} as Record<number, number>,
    alarm: 0,
    compromised: false,
    hidden: "",
    cell: "",
    callEnd: 0,
    reply: "",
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
export type Intent = {
  kind: string;
  id?: string;
  slot?: number;
  verb?: string;
  at?: number;
  yaw?: number;
  pitch?: number;
  zoom?: number;
  aspect?: number;
};
export type Effect = { at: Point; sound: string; owner?: number };
import {
  evacuate,
  interact,
  newNight,
  nightTick,
  safe,
  qualify,
} from "./departure.ts";
import { Household } from "./household.ts";
export class Round {
  night = newNight();
  household: Household;
  sim: Session;
  solo: boolean;
  people: Survivor[];
  fit: Fittings;
  drops: Drops;
  moved: Drops = {};
  serial = 0;
  witness = -1;
  focus = -1;
  effects: Effect[] = [];
  ended = false;
  constructor(data: Estate, seats: Seat[], solo = false) {
    this.fit = new Fittings(data.fixtures);
    this.drops = stock(this.fit);
    this.people = seats.map(survivor);
    this.solo = solo;
    this.sim = new Session(new World(data));
    this.fit.sync(this.sim.world, 0, {});
    this.household = new Household(data);
    Object.assign(this.sim.enemy, {
      x: 0,
      z: 20,
      level: -1,
      target: { x: 0, z: 20, level: -1 },
    });
    this.household.night = this.night;
  }
  get time() {
    return this.sim.time;
  }
  update(id: number, m: Motion) {
    const p = this.people.find((p) => p.id === id);
    if (!p || p.epoch !== m.epoch) return;
    if (p.status !== "free") {
      if (Number.isFinite(m.yaw) && Number.isFinite(m.pitch)) {
        p.yaw = m.yaw;
        p.pitch = m.pitch;
      }
      return;
    }
    const { x, z, level, yaw, pitch, speed, crouch, lift, light } = m;
    if (
      ![x, z, level, yaw, pitch, speed, crouch, lift].every(Number.isFinite) ||
      Math.abs(x) > 193 ||
      Math.abs(z) > 170 ||
      !Number.isInteger(level) ||
      level < -1 ||
      level > 3
    )
      return;
    if (!p.hidden && !p.seated) {
      if (Math.abs(x) < 95 && Math.abs(z) < 75) p.entered = true;
      const d = distance(p, m);
      if (d < 3 && lift <= 0) p.steps += d;
      if (p.steps > (speed > 4 ? 1.07 : 0.83)) {
        p.steps = 0;
        if (crouch < 0.5)
          this.sim.trail.push({ x, z, level, time: this.time, side: 1, yaw });
        this.noise(m, "step", footfall(m, crouch > 0.5, speed > 4), p.id);
      }
      Object.assign(p, {
        x,
        z,
        level,
        speed: clamp(speed, 0, 7),
        crouch: clamp(crouch),
        lift: clamp(lift, 0, 2),
      });
    }
    Object.assign(p, {
      yaw,
      pitch: clamp(pitch, -1.05, 1.22),
      light: !p.hidden && !!light && p.battery > 0,
    });
  }
  noise(
    at: Point,
    sound: string,
    radius: number,
    owner = -1,
    sighting?: Point,
  ) {
    const q = { x: at.x, z: at.z, level: at.level ?? 0 };
    this.effects.push({ at: q, sound, owner });
    if (sound === "glass" || sound === "ring")
      this.household.distract(this, at);
    if (!this.night.sail) {
      if (["impact", "shot", "thud", "slam", "parry", "block"].includes(sound))
        this.household.disturbance(this, at, Math.min(radius, 28));
      return;
    }
    if (this.people.some((n) => n.status === "taken" || n.status === "grab"))
      return;
    const s = this.sim,
      k = s.enemy,
      d = distance(k, q);
    if (
      radius > 0 &&
      k.mode !== "chase" &&
      d < radius * (k.level !== q.level ? 0.27 : s.world.clear(k, q) ? 1 : 0.63)
    ) {
      if (sighting) {
        // A report goes stale at the corner. No tracking through the wall.
        k.seek(
          { x: sighting.x, z: sighting.z, level: sighting.level ?? 0 },
          "inspect",
        );
        return;
      }
      const spread = sound === "step" ? Math.min(3, d * 0.21) : 0;
      k.seek(
        {
          ...q,
          x: q.x + (k.seed() - 0.5) * spread,
          z: q.z + (k.seed() - 0.5) * spread,
        },
        "inspect",
      );
    }
  }
  gesture(p: Survivor, name: string) {
    p.gesture = name;
    p.gestureEnd = this.time + 0.54;
  }
  scatter(p: Survivor, kind: string) {
    const world = this.sim.world;
    const to = { x: p.x, z: p.z, level: p.level };
    const range = kind === "glass" ? 11 : 1;
    for (let d = 0.1; d <= range; d += 0.1) {
      const x = p.x + Math.sin(p.yaw) * d,
        z = p.z - Math.cos(p.yaw) * d;
      if (
        !world.free(x, z, 0.11, p.level) ||
        Math.abs(world.height({ x, z, level: p.level }) - world.height(p)) > 1.3
      )
        break;
      to.x = x;
      to.z = z;
    }
    const life =
      kind === "glass"
        ? 0.72
        : kind === "ring"
          ? 8
          : kind === "lit"
            ? 180
            : kind === "votive"
              ? 240
              : 0;
    const id = "id" + this.serial++;
    this.moved[id] = this.drops[id] = {
      ...to,
      y: world.height(to) + 0.027,
      kind,
      born: this.time,
      source: [p.x, world.height(p) + 1.2, p.z],
      expires: life ? this.time + life : undefined,
    };
    this.gesture(p, "drop");
  }
  remove(p: Survivor) {
    this.household.returnRobe(p);
    p.online = false;
    p.status = "left";
    p.cell = "";
    for (const k of p.slots) if (k) this.scatter(p, k);
    p.slots.fill("");
    p.drag = -1;
  }
  change(
    id: string,
    open: boolean,
    sign = 1,
    fast = false,
    forced = false,
    wedge = false,
  ) {
    this.fit.changes[id] = { open, at: this.time, sign, fast, forced, wedge };
  }
  updateGuard(p: Survivor) {
    if (
      p.status !== "free" ||
      p.aim ||
      p.hidden ||
      p.seated ||
      p.drag >= 0 ||
      this.night.sail
    )
      p.guardHeld = false;
    const on =
      p.guardHeld &&
      this.time >= p.hitAt &&
      (p.guarding || this.time >= p.stagger);
    if (on && !p.guarding && this.time - p.guardAt > 0.55)
      p.guardAt = this.time;
    p.guarding = on;
  }
  act(id: number, a: Intent) {
    const p = this.people.find((q) => q.id === id);
    if (!p?.online) return;
    if (
      p.status === "grab" &&
      a.kind === "struggle" &&
      this.solo &&
      this.time >= p.nextPress
    ) {
      p.nextPress = this.time + 0.068;
      if (++p.struggle >= 9 && p.health > 32) this.release(p, 32);
      return;
    }
    if (p.status === "caged") {
      if (a.kind === "tap" && this.time > p.nextPress) {
        p.nextPress = this.time + 1.3;
        this.noise(p, "metal", 26);
      }
      return;
    }
    if (p.status !== "free") return;
    if (p.hidden) {
      if (a.kind === "tap") {
        p.hidden = "";
        p.epoch++;
        this.noise(p, "wood", 4);
      }
      return;
    }
    if (a.kind === "dial") {
      dial(this, p, a.verb ?? "");
      return;
    }
    if (a.kind === "guard") {
      p.guardHeld = a.verb === "up" && !p.aim && !p.seated && p.drag < 0;
      this.updateGuard(p);
      return;
    }
    if (a.kind === "aim") {
      p.guarding = false;
      p.aim = a.verb === "up" && p.slots[p.selected] === "camera";
      return;
    }
    if (a.kind === "photo" && p.slots[p.selected] === "camera") {
      // Keep the orientation of the captured frame between network movement samples.
      const camera =
        Number.isFinite(a.yaw) && Number.isFinite(a.pitch)
          ? { ...p, yaw: a.yaw!, pitch: a.pitch! }
          : p;
      const time = Number.isFinite(a.at)
        ? clamp(a.at!, this.time - 0.35, this.time + 0.05)
        : this.time;
      const i = qualify(
        camera,
        this.sim.world,
        this.household.list,
        time,
        this.night,
        clamp(a.zoom ?? 1, 1, 3),
        clamp(a.aspect ?? 1.77, 0.5, 4),
      );
      if (i === 2) this.night.ritual = true;

      this.noise(p, "shutter", 13, p.id);
      this.household.shutter(this, p);
      return;
    }
    if (a.kind === "hit") {
      if (Number.isFinite(a.yaw)) p.yaw = a.yaw!;
      strike(this, p);
      return;
    }
    if (a.kind === "piano" && p.seated && !p.dining) {
      this.noise(p, "key" + clamp(Math.round(a.slot ?? 0), 0, 7), 16, p.id);
      return;
    }
    if (typeof a.id === "string" && a.id.startsWith("@")) {
      interact(this, p, a);
      return;
    }
    if (Number.isInteger(a.slot) && a.slot! >= 0 && a.slot! < 3)
      p.selected = a.slot!;
    const held = p.slots[p.selected];
    if (a.kind === "land") {
      this.noise(p, "step", 16, p.id);
      return;
    }
    if (a.kind === "select") return;
    if (a.kind === "reload" || (a.kind === "use" && held === "battery")) {
      const i = p.slots.indexOf("battery");
      if (i >= 0 && p.battery < 1) {
        p.slots[i] = "";
        p.battery = 1;
        this.gesture(p, "reload");
        this.noise(p, "click", 2);
      }
      return;
    }
    if (a.kind === "drop" && held) {
      this.scatter(p, held);
      this.noise(p, "drop", 5);
      p.slots[p.selected] = "";
      return;
    }
    if (a.kind === "use" && held) {
      const use: Record<string, string> = {
        bottle: "glass",
        clock: "ring",
        matches: "votive",
        glow: "lit",
      };
      if (use[held]) this.scatter(p, use[held]);
      else if ((held === "bandage" || held === "kit") && p.health < 100) {
        p.health = Math.min(100, p.health + (held === "kit" ? 70 : 36));
        this.gesture(p, "treat");
      } else return;
      p.slots[p.selected] = "";
      this.noise(p, "click", 3);
      return;
    }
    if (
      a.kind === "hold" &&
      typeof a.id === "string" &&
      (/^n\d{1,2}$/.test(a.id) || a.id === "hanger" || a.id === "rail")
    ) {
      if (p.drag < 0) this.household.act(this, p, a.id, a.verb);
      return;
    }
    if (typeof a.id !== "string" || !/^(?:i[d]?|p)?\d{1,6}$/.test(a.id)) return;
    const key = a.id;
    if (this.people.some((n) => n.cell === key && n.status === "taken")) return;
    const option = choices(key, p, this.fit, this.drops, this.people);
    const verb =
      a.kind === "tap"
        ? option.tap
        : a.kind === "hold"
          ? option.hold
          : undefined;
    if (!verb || verb === "Inspect") return;
    const inReach = (q: Point) => q.level === p.level && distance(p, q) < 3.15;
    if (key.startsWith("i")) {
      const d = this.drops[key];
      const slot = held ? p.slots.indexOf("") : p.selected;
      if (!d || slot < 0 || !inReach(d) || !displayed(d, this.fit, this.time))
        return;
      if (key.startsWith("id")) {
        delete this.drops[key];
        delete this.moved[key];
      } else this.drops[key] = this.moved[key] = null;
      p.slots[slot] = d.kind;
      p.selected = slot;
      if (d.kind === "ward" || d.kind === "staff" || d.kind === "hush")
        this.household.witness(this, p);
      this.gesture(p, "take");
      this.noise(p, "click", 2);
      return;
    }
    if (key.startsWith("p")) {
      const q = this.people.find((q) => q.id === +key.slice(1));
      if (!q || !q.online || q === p) return;
      if (verb === "Release") {
        p.drag = -1;
        return;
      }
      if (!inReach(q) || !this.sim.world.clear(p, q)) return;
      if (verb === "Drag") {
        if (!this.people.some((n) => n.drag === q.id)) p.drag = q.id;
      } else if (verb === "Pull free") this.release(q, 18);
      else if (verb === "Revive" || verb === "Dress wounds") {
        q.health = Math.min(100, q.health + 42);
        this.release(q, 0);
        p.slots[p.selected] = "";
      }
      this.gesture(p, "assist");
      return;
    }
    const f = this.fit.list[+key],
      c = this.fit.changes[key];
    if (!f || !inReach(f) || (c && this.time < c.at + (c.fast ? 0.24 : 0.58)))
      return;
    if (f.kind === "window") {
      if (verb !== "Break glass" || c?.forced) return;
      this.change(key, true, 1, true, true);
      this.household.witness(this, p);
      this.noise(f, "glass", 43, p.id);
      this.gesture(p, "strike");
      if (a.verb === "vault") p.health = Math.max(1, p.health - 8);
      return;
    }
    if (verb === "Resuscitate") {
      const q = this.people.find((n) => n.id === p.drag && n.status === "down");
      if (q) {
        q.health = 55;
        this.release(q, 0);
        q.x = p.x;
        q.z = p.z;
        q.level = p.level;
        this.noise(f, "click", 7);
      }
      return;
    }
    if (verb.startsWith("Hide")) {
      if (this.people.some((n) => n.online && n.hidden === key) || p.drag >= 0)
        return;
      if ((locker(f) || f.kind === "booth" || f.kind === "linen") && p.z < f.z)
        return;
      const k = this.sim.enemy;
      if (
        this.night.sail &&
        distance(k, p) < 13 &&
        this.sim.world.clear(k, p) &&
        (distance(k, p) < 2 || Math.abs(wrap(angle(k, p) - k.yaw)) < 1.38)
      ) {
        this.witness = p.id;
        k.seek(p, "inspect");
      }
      p.guarding = false;
      p.hidden = key;
      p.speed = p.lift = 0;
      p.light = false;
      if (c?.open) this.change(key, false);
      this.noise(p, "wood", p.crouch > 0.5 ? 2 : 6);
      return;
    }
    this.gesture(p, verb);
    if (a.kind === "hold" || verb === "Pull doorstop")
      this.household.witness(this, p);
    if (verb === "Jam door") {
      p.slots[p.selected] = "";
      this.change(key, false, 1, false, c?.forced, true);
    } else if (verb === "Pull doorstop") {
      const empty = p.slots.indexOf("");
      if (empty < 0) this.scatter(p, "wedge");
      else p.slots[empty] = "wedge";
      this.change(key, false, 1, false, c?.forced);
    } else {
      const open = !c?.open;
      if (
        !open &&
        this.people.some(
          (n) =>
            n.online &&
            n.level === f.level &&
            Math.abs(f.side ? n.x - f.x : n.z - f.z) < 0.43 &&
            Math.abs(f.side ? n.z - f.z : n.x - f.x) < f.w / 2 + 0.24,
        )
      )
        return;
      const side = locker(f)
        ? 1
        : (f.side ? p.x - f.x : p.z - f.z) > 0
          ? -1
          : 1;
      if (f.kind === "wire") for (const q of this.people) q.gap = true;
      this.change(key, open, open ? side : c!.sign, p.speed > 4, true);
      if (open && f.kind === "cage")
        for (const q of this.people)
          if (q.cell === key && q.status === "caged") this.release(q, 0);
    }
    const loud = (held === "bar" && a.kind === "hold") || p.speed > 4;
    this.noise(
      f,
      loud ? "slam" : f.kind === "wire" || f.kind === "cage" ? "metal" : "wood",
      loud ? 36 : p.crouch > 0.5 ? 3 : 12,
    );
  }
  release(p: Survivor, cost: number) {
    if (p.status === "taken") {
      if (this.phase === "lock") this.change(p.cell, true, 1, false, true);
      this.sim.enemy.seek(p, "search");
      this.marks = [];
    }
    p.health = Math.max(0, p.health - cost);
    p.status = p.health ? "free" : "down";
    p.epoch++;
    p.immune = this.time + 5;
    p.struggle = 0;
    p.speed = 0;
    p.cell = "";
    for (const n of this.people) if (n.drag === p.id) n.drag = -1;
    if (cost) {
      this.sim.enemy.pause = 2.4;
      this.noise(p, "slam", 0);
    }
  }
  breakAt = 0;
  forcing = "";
  lostAt = 0;
  opensPath() {
    const k = this.sim.enemy;
    if (!k.path.length) return false;
    const heading = angle(k, k.path[0]);
    for (const { id, f } of this.fit.near(k, 1.9)) {
      if (f.kind !== "door") continue;
      const c = this.fit.changes[id];
      if (c?.open || (c && this.time - c.at < 0.55)) continue;
      const across = f.side ? k.x - f.x : k.z - f.z;
      const along = f.side ? k.z - f.z : k.x - f.x;
      if (
        Math.abs(across) > 1.3 ||
        Math.abs(along) > f.w * 0.5 + 0.12 ||
        across * (f.side ? Math.sin(heading) : -Math.cos(heading)) > -0.04
      )
        continue;
      if (c?.wedge || (lock(f) && !c?.forced)) {
        if (this.forcing !== id) {
          this.forcing = id;
          this.breakAt = this.time + (c?.wedge ? 4.5 : 2.1);
          this.noise(f, "slam", 0);
        }
        if (this.time < this.breakAt) {
          k.speed = 0;
          return true;
        }
      }
      this.change(id, true, across > 0 ? -1 : 1, true, true);
      this.noise(f, "slam", 0);
      this.forcing = "";
      k.pause = 0.31;
      break;
    }
    return false;
  }
  capture(p: Survivor) {
    evacuate(this, "alarm");
    this.household.returnRobe(p);
    p.guarding = p.dining = p.seated = false;
    p.aim = false;
    p.status = "grab";
    p.hidden = "";
    p.drag = -1;
    p.light = false;
    p.lift = p.speed = p.struggle = 0;
    p.until = this.time + (this.solo ? 3 : 2.25);
    p.captures++;
    p.epoch++;
    this.noise(p, "catch", 0, p.id);
    this.sim.enemy.speed = 0;
  }
  // Follow the Keeper's actual path around corners and down the stairs.
  // The escort only ends by intervention or by closing a physical grille.
  phase: "walk" | "unlock" | "enter" | "withdraw" | "lock" = "walk";
  marks: Point[] = [];
  gateAt = 0;
  follow(p: Survivor) {
    const k = this.sim.enemy;
    const end = this.marks.at(-1);
    if (!end || distance(k, end) > 0.038)
      this.marks.push({ x: k.x, z: k.z, level: k.level });
    let remaining = 0;
    for (let i = this.marks.length - 1; i > 0; i--)
      remaining += distance(this.marks[i], this.marks[i - 1]);
    if (remaining < 1.17 && distance(p, this.marks[0]) < 0.08) return;
    const q = this.marks[0],
      d = distance(p, q);
    const u = Math.min(1, 0.064 / Math.max(0.001, d));
    p.x += (q.x - p.x) * u;
    p.z += (q.z - p.z) * u;
    if (u === 1) {
      p.level = q.level ?? 0;
      if (this.marks.length > 1) this.marks.shift();
    }
  }
  escort(p: Survivor) {
    const s = this.sim,
      k = s.enemy;
    if (p.status === "grab") {
      k.yaw = angle(k, p);
      if (this.time < p.until) return;
      if (this.solo) {
        p.status = "dead";
        p.until = this.time + 2.35;
        return;
      }
      for (const item of p.slots) if (item) this.scatter(p, item);
      p.slots.fill("");
      p.health = Math.max(0, p.health - 28);
      if (!p.health || p.captures >= 3) {
        p.health = 0;
        p.status = p.captures >= 4 ? "dead" : "down";
        p.epoch++;
        k.pause = 2;
        return;
      }
      const cells = this.fit.list.flatMap((f, i) =>
        f.kind === "cage" && !this.people.some((n) => n.cell === String(i))
          ? [i]
          : [],
      );
      if (!cells.length) {
        p.status = "down";
        p.health = 0;
        return;
      }
      // Use the nearest empty bay along the ward aisle.
      cells.sort(
        (a, b) => distance(k, this.fit.list[a]) - distance(k, this.fit.list[b]),
      );
      p.cell = String(cells[0]);
      p.status = "taken";
      this.phase = "walk";
      this.marks = [];
      k.path = [];
      k.repath = 0;
      k.pause = 0;
    }
    const f = this.fit.list[+p.cell];
    const outside = { x: f.x, z: f.z - 1.5, level: -1 };
    const inside = { x: f.x, z: f.z + 2.5, level: -1 };
    const walk = (to: Point) => {
      if (k.level === -1 && distance(k, to) < 0.26) {
        k.speed = 0;
        return true;
      }
      if (
        k.mode !== "inspect" ||
        distance(k.target, to) > 0.1 ||
        k.target.level !== to.level
      ) {
        k.seek(to, "inspect");
        k.repath = 0;
      }
      if (!this.opensPath()) k.advance(s, 0, true);
      return false;
    };
    switch (this.phase) {
      case "walk":
        if (walk(outside)) {
          this.phase = "unlock";
          this.gateAt = this.time + 0.72;
          this.change(p.cell, true, 1, false, true);
          this.noise(f, "metal", 0);
        }
        this.follow(p);
        break;
      case "unlock":
        k.yaw += clamp(wrap(Math.PI - k.yaw), -0.09, 0.09);
        if (this.time >= this.gateAt) this.phase = "enter";
        break;
      case "enter":
        if (walk(inside)) this.phase = "withdraw";
        this.follow(p);
        break;
      case "withdraw":
        if (walk(outside)) {
          this.phase = "lock";
          this.gateAt = this.time + 0.61;
          this.change(p.cell, false);
          this.noise(f, "metal", 0);
        }
        break;
      case "lock":
        k.yaw += clamp(wrap(Math.PI - k.yaw), -0.1, 0.1);
        if (this.time >= this.gateAt) {
          p.status = "caged";
          p.epoch++;
          p.speed = 0;
          k.seek({ x: f.x > 0 ? -18 : 18, z: 20.5, level: -1 }, "patrol");
          this.witness = -1;
        }
    }
  }
  tick() {
    const s = this.sim,
      k = s.enemy;
    s.time += step;
    s.cues.length = 0;
    this.fit.sync(s.world, this.time, this.fit.changes);
    while (s.trail.length && this.time - s.trail[0].time > 12) s.trail.shift();
    for (const [id, d] of Object.entries(this.moved)) {
      if (!d?.expires || this.time < d.expires) continue;
      if (d.kind === "glass") this.noise(d, "glass", 39);
      if (d.kind === "ring") this.noise(d, "ring", 56);
      delete this.moved[id];
      delete this.drops[id];
    }
    const online = this.people.filter((p) => p.online);
    if (!online.length) return;
    for (const p of online) {
      impact(this, p);
      this.updateGuard(p);
      if (p.status === "free" && p.drag >= 0) {
        const q = online.find((n) => n.id === p.drag && n.status === "down");
        if (q) {
          if (distance(q, p) > 0.66) {
            const target = { ...p, x: p.x, z: p.z };
            s.world.move(
              target,
              Math.sin(angle(p, q)) * 0.65,
              -Math.cos(angle(p, q)) * 0.65,
            );
            q.x = target.x;
            q.z = target.z;
            q.level = target.level;
          }
        } else p.drag = -1;
      }
      if (p.status === "free" && p.light) {
        p.battery = Math.max(0, p.battery - step / 840);
        if (!p.battery) p.light = false;
      }
    }
    nightTick(this);
    emergency(this);
    this.sim.world.traffic(this.night, this.time);
    this.household.tick(this);
    for (const id in this.fit.changes) {
      const c = this.fit.changes[id];
      if (!c.open && !c.wedge && !c.forced && this.time > c.at + 1)
        delete this.fit.changes[id];
    }
    const captive = this.people.find(
      (p) => p.status === "grab" || p.status === "taken",
    );
    if (
      online.every(
        (p) => safe(p) || ["caged", "dead", "down"].includes(p.status),
      ) ||
      (this.night.launched &&
        this.night.sail &&
        this.time >= this.night.sail &&
        !!this.night.departed)
    ) {
      if (online.some(safe)) {
        // Once nobody can still board, start the crossing immediately.
        // Never shorten a sailing while another survivor is still ashore.
        if (!this.night.ending) {
          this.night.ending = this.time + 9;
          if (online.some((p) => p.status === "airlift"))
            this.night.departed ||= this.time;
          if (online.some((p) => p.status === "yacht"))
            this.night.sail = Math.min(this.time, this.night.sail);
          if (online.some((p) => p.status === "launch")) {
            this.night.castOff = Math.min(this.time, this.night.castOff);
            this.night.launched = true;
          }
          this.noise({ x: 185, z: 20, level: 0 }, "horn", 0);
        }
        this.ended = this.time >= this.night.ending;
        return;
      }
      if (!this.lostAt) this.lostAt = this.time + 2.45;
      this.ended = this.time >= this.lostAt;
      return;
    }
    this.lostAt = 0;
    if (captive) this.escort(captive);
    else if (this.night.sail) this.hunt(online);
    else k.speed = 0;
    for (const sound of s.cues)
      this.effects.push({ at: { x: k.x, z: k.z, level: k.level }, sound });
  }
  hunt(online: Survivor[]) {
    const s = this.sim,
      k = s.enemy;
    const witnessed = online.find((p) => p.id === this.witness && p.hidden);
    if (!witnessed) this.witness = -1;
    const active = online.filter(
      (p) => p.status === "free" && !p.hidden && this.time > p.immune,
    );
    let best = Infinity,
      seen: Survivor | undefined;
    for (const p of active) {
      const d = distance(k, p);
      if (
        d >
          (p.light
            ? 39
            : p.crouch > 0.5
              ? s.world.concealed(p)
                ? 3.1
                : 11
              : 24) ||
        (d > 2 &&
          Math.abs(wrap(angle(k, p) - k.yaw)) >
            (this.focus === p.id ? 1.68 : 1.04)) ||
        !s.world.clear(k, p)
      )
        continue;
      const score = d - (this.focus === p.id ? 8 : 0);
      if (score < best) {
        best = score;
        seen = p;
      }
    }
    if (!seen && witnessed) {
      if (distance(k, witnessed) < 1.32 && s.world.clear(k, witnessed, true)) {
        this.capture(witnessed);
        this.witness = -1;
        return;
      }
      k.seek(witnessed, "inspect");
    }
    if (seen) this.focus = seen.id;
    s.player = seen ?? { x: 500, z: 500, level: 0 };
    s.light = !!seen?.light;
    s.quiet = !!seen && seen.crouch > 0.5;
    if (!this.opensPath()) k.advance(s, 0, !!witnessed && !seen);
    for (const p of active) {
      if (distance(k, p) < 1.06 && s.world.clear(k, p, true)) {
        this.capture(p);
        break;
      }
    }
  }
  snapshot() {
    const s = this.sim,
      k = s.enemy;
    return {
      night: this.night,
      members: this.household.snapshot(),
      spare: this.household.spareAvailable,
      fitted: this.household.fittedAvailable,
      pulling:
        this.people.some((q) => q.status === "taken") &&
        this.phase !== "withdraw" &&
        this.phase !== "lock",
      lostAt: this.lostAt,
      changes: this.fit.changes,
      moved: this.moved,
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

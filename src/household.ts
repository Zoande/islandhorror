import type { Round, Survivor } from "./round.ts";
import {
  World,
  distance,
  clamp,
  type Point,
  type Block,
  type Estate,
  type Station,
} from "./world.ts";
import { angle, wrap, step } from "./simulation.ts";
import { lock } from "./fittings.ts";

// The index of an outfit is its unique check token. 15 is the patched spare.
export const spare = 15,
  fitted = 16;
export const rail = { x: -14.85, z: -9.46, level: 1 };
export const hook = { x: -55.28, z: -4.02, level: 0 };
export const roles = [
  "porter",
  "cook",
  "steward",
  "laundress",
  "dresser",
  "orderly",
  "engineer",
  "courier",
  "registrar",
  "host",
  "cantor",
  "patron",
  "gate Watcher",
  "house Watcher",
  "choir Watcher",
  "laundry spare",
  "late guest",
];
export const watcher = (i: number) => i >= 12 && i < spare;
export const guest = (i: number) => (i >= 9 && i < 12) || i === fitted;
type Stop = [x: number, z: number, level?: number, yaw?: number];
const point = ([x, z, level = 0]: Stop) => ({ x, z, level });
// Four legs per person. Bell changes are staggered and do not interrupt a task.
const posts: Stop[][][] = [
  [
    [
      [30, 132],
      [28, 139, 0, 3.14],
      [13, 99],
    ],
    [
      [-25, -24],
      [-26, -13],
      [-17, -24],
    ],
    [
      [-62, 46],
      [-64, 53],
    ],
    [
      [24, 125],
      [28, 131],
    ],
  ],
  [
    [
      [-23, -7.55],
      [-25, -5, 0, 3.12],
    ],
    [
      [-27, -12, 0, 3],
      [8, -1],
      [16, 5, 0, 3.14],
    ],
    [
      [16, -6],
      [-23, -5],
    ],
    [
      [-25, -23],
      [-22, -7.5],
    ],
  ],
  [
    [
      [21, -7],
      [23, -16],
    ],
    [
      [12, 5, 0, -1.6],
      [15, 5, 0, 3],
    ],
    [
      [-2, -30],
      [3, -39],
    ],
    [
      [3, -4],
      [20, -1],
    ],
  ],
  [
    [
      [-60, -1.92],
      [-55, -2],
      [-59, 2],
    ],
    [
      [-22, -24, 1],
      [-25, -18, 1],
    ],
    [
      [-56, 42],
      [-68, 42],
    ],
    [
      [-55, -2],
      [-59, 1],
    ],
  ],
  [
    [
      [-17, -5, 1, 3],
      [-15, -8, 1],
    ],
    [
      [-24, -24, 1],
      [-16, -1, 1],
    ],
    [
      [-4, -23, 2, 3],
      [-6, -20, 2],
    ],
    [
      [19, -6, 1],
      [15, -4, 1],
    ],
  ],
  [
    [
      [56, -1.63, 0, 3.14],
      [56, -5],
      [58, -14],
    ],
    [
      [62, -8, 1],
      [61, -2, 1],
    ],
    [
      [60, -13],
      [65, -5],
    ],
    [
      [64, -9, 1],
      [58, -6, 1],
    ],
  ],
  [
    [
      [77, 21],
      [49, 39],
      [55, 36],
    ],
    [
      [-8, -32, -1],
      [-20, -28, -1],
    ],
    [
      [39, -47, -1],
      [51, -47, -1],
    ],
    [
      [78, 23],
      [79, 29],
    ],
  ],
  [
    [
      [109, -92],
      [109, -101, 1],
    ],
    [
      [22, 86],
      [15, 92],
    ],
    [
      [58, 68],
      [52, 43],
    ],
    [
      [106, -98],
      [111, -91, 1],
    ],
  ],
  [
    [
      [23, -19, 1],
      [10, -6, 1],
    ],
    [
      [4, -6, 2],
      [6, 5, 2],
    ],
    [
      [13, 4, 2],
      [12, -7, 2],
    ],
    [
      [-9, 3],
      [-10, -6],
    ],
  ],
  [
    [
      [-2, 5],
      [2, -3],
    ],
    [
      [9, 6.6, 0, 0],
      [12, 3],
    ],
    [
      [0, -37],
      [27, -115],
    ],
    [
      [4, -25, 2],
      [10, 3, 1],
    ],
  ],
  [
    [
      [-26.5, 3.67],
      [9, -4.76],
    ],
    [
      [7.5, 6.3],
      [10, -5],
    ],
    [
      [-2, -42],
      [28, -119],
    ],
    [
      [26, -115],
      [30, -96],
    ],
  ],
  [
    [
      [10, -5.51, 0, 3.14],
      [24, 3],
      [18, -57],
    ],
    [
      [11.7, 6.26],
      [23, 4],
    ],
    [
      [-125, -32],
      [-154, -54],
    ],
    [
      [-117, 7],
      [-14, 3],
    ],
  ],
  [
    [
      [3, 74, 0, 3.14],
      [18, 85],
    ],
    [
      [-15, 58],
      [11, 77],
    ],
    [
      [0, 36],
      [7, 62],
    ],
    [
      [5, 78],
      [21, 85],
    ],
  ],
  [
    [
      [-2, -21, 1, 3.14],
      [-22, -1, 1, 1.57],
    ],
    [
      [16, -1, 1],
      [17, -8, 1],
    ],
    [
      [0, 2],
      [0, -30],
    ],
    [
      [4, -21, 1],
      [-10, -1, 1],
    ],
  ],
  [
    [
      [14, 4, 2],
      [24, -9, 2],
    ],
    [
      [1, -68],
      [31, -99],
    ],
    [
      [23, -111],
      [28, -91],
    ],
    [
      [16, 4, 2],
      [9, -1, 2],
    ],
  ],
];
export type Member = Required<Point> & {
  id: number;
  yaw: number;
  speed: number;
  mode: "work" | "walk" | "look" | "call" | "sleep" | "search";
  bare: boolean;
  task?: number;
};
type Worker = Member & {
  goal: Point;
  path: Point[];
  leg: number;
  index: number;
  until: number;
  stuck: number;
  target: number;
  doubt: number;
  known: Map<number, number>;
  challenge: number;
  lastReport: number;
  taskYaw: number;
  investigate: number;
  missing: boolean;
};
export function resident(id: number): Worker {
  const start = posts[id][0][0];
  return {
    ...point(start),
    id,
    leg: 0,
    index: 0,
    yaw: start[3] ?? 0,
    taskYaw: start[3] ?? 0,
    goal: point(start),
    path: [],
    speed: 0,
    mode: "work",
    until: 6 + id * 0.83,
    stuck: 0,
    bare: false,
    target: -1,
    doubt: 0,
    known: new Map(),
    challenge: 0,
    lastReport: -90,
    investigate: 0,
    missing: false,
  };
}
export const memberVerb = (p: Survivor, m: Member) => {
  if (watcher(m.id) || p.robe >= 0) return;
  if (m.mode === "sleep") return m.bare ? undefined : "Take robe and mask";
  if (p.slots[p.selected] === "hush" && m.mode !== "call")
    return "Play the Hush";
};
function allowed(id: number, p: Point) {
  if (p.level === -1) return id === 6;
  if ((p.level ?? 0) >= 2) return [4, 5, 8, 9].includes(id);
  if (p.x > 49 && p.x < 71 && p.z >= -17 && p.z <= 3) return id === 5;
  if (guest(id))
    return p.x > -40 && p.x < 50 && (p.level !== 1 || id === fitted);
  return !(
    p.level === 1 &&
    Math.abs(p.x) < 29 &&
    p.z < 8 &&
    p.z > -28 &&
    ![3, 4, 8].includes(id)
  );
}

export class Household {
  list: Worker[] = [];
  spareAvailable = true;
  fittedAvailable = true;
  plan: World;
  stations: Station[];
  station(m: Worker) {
    return this.stations.find(
      (a) => a.role === m.id && a.leg === m.leg && a.index === m.index,
    );
  }
  count = 0;
  nextRoute = 0;
  nextBell = 120;
  lastMessage = -100;
  returns = new Map<string, number>();
  constructor(data: Estate) {
    // Static route graph ignores ordinary swinging leaves. Sealed entrances stay
    // off the job routes, so nobody quietly unlocks a tool gate for the player.
    const walls: Block[] = [];
    for (const f of data.fixtures ?? [])
      if (lock(f))
        walls.push([
          f.x,
          f.z,
          f.side ? 0.19 : f.w,
          f.side ? f.w : 0.19,
          1,
          f.level,
        ]);
    this.stations = data.stations ?? [];
    this.plan = new World({ ...data, blocks: [...data.blocks, ...walls] });
    if (!data.fixtures?.some((f) => f.socket === "admissions")) return;
    for (let id = 0; id < posts.length; id++) {
      const m = resident(id),
        a = this.station(m);
      if (a) {
        m.x = a.stopX;
        m.z = a.stopZ;
        m.level = a.level;
        m.goal = point([m.x, m.z, m.level]);
        m.yaw = m.taskYaw = a.yaw;
      }

      if (!this.plan.free(m.x, m.z, 0.3, m.level)) {
        for (let r = 0.25; r < 3; r += 0.25) {
          const x = m.x + r * Math.sin(16 * r),
            z = m.z + r * Math.cos(16 * r);
          if (this.plan.free(x, z, 0.34, m.level)) {
            Object.assign(m, { x, z });
            break;
          }
        }
      }

      this.list.push(m);
    }
  }
  snapshot(): Member[] {
    return this.list.map((m) => {
      const { id, x, z, level, yaw, speed, mode, bare } = m;
      const a = mode === "work" && !bare && this.station(m);
      const task =
        a && level === a.level && Math.hypot(x - a.stopX, z - a.stopZ) < 0.59
          ? this.stations.indexOf(a)
          : undefined;
      return {
        task,
        id,
        x: Math.round(x * 100) / 100,
        z: Math.round(z * 100) / 100,
        level,
        yaw: Math.round(yaw * 100) / 100,
        speed,
        mode,
        bare,
      };
    });
  }
  returnRobe(p: Survivor) {
    if (p.robe === spare) this.spareAvailable = true;
    else if (p.robe === fitted) this.fittedAvailable = true;
    else if (p.robe >= 0 && this.list[p.robe]) this.list[p.robe].bare = false;
    p.robe = -1;
  }
  act(r: Round, p: Survivor, key: string, expected?: string) {
    const t = r.time,
      w = r.sim.world;
    if (key === "hanger" || key === "rail") {
      const upstairs = key === "rail",
        spot = upstairs ? rail : hook;
      if (
        expected &&
        expected !==
          (p.robe >= 0
            ? "Return robe"
            : upstairs
              ? "Wear guest silk"
              : "Wear patched robe")
      )
        return;
      if (
        p.level !== spot.level ||
        distance(p, spot) > 2.7 ||
        !w.clear(p, spot)
      )
        return;
      if (p.robe >= 0) this.returnRobe(p);
      else if (upstairs) {
        if (!this.fittedAvailable) return;
        p.robe = fitted;
        this.fittedAvailable = false;
      } else if (this.spareAvailable) {
        p.robe = spare;
        this.spareAvailable = false;
      } else return;
    } else {
      const m = this.list[Number(key.slice(1))];
      if (!m || m.level !== p.level || distance(p, m) > 2.65 || !w.clear(p, m))
        return;
      const action = memberVerb(p, m);
      if (expected && action !== expected) return;
      if (action === "Play the Hush") {
        // A second nearby witness breaks the spell before the charge is spent.
        if (
          this.list.some(
            (n) =>
              m !== n &&
              n.mode !== "sleep" &&
              n.level === m.level &&
              distance(n, m) < 4 &&
              w.clear(n, m),
          )
        ) {
          this.inspect(m, p, t + 4);
          r.noise(m, "murmur", 4);
          return;
        }
        p.slots[p.selected] = "";
        m.mode = "sleep";
        m.speed = 0;
        m.until = t + 45;
        m.doubt = 0;
        m.target = -1;
        m.path = [];
        m.investigate = 0;
        r.noise(m, "music", 6);
      } else if (action === "Take robe and mask") {
        m.bare = true;
        p.robe = m.id;
      } else return;
    }
    r.gesture(p, "change");
    this.witness(r, p);
    r.noise(p, "cloth", 5);
  }
  witness(r: Round, p: Survivor) {
    for (const n of this.list)
      if (n.mode !== "sleep" && this.sees(n, p, r.sim.world, 12)) {
        n.known.set(p.robe >= 0 ? p.robe : -1 - p.id, r.time + 46);
        n.doubt = 1;
        n.target = p.id;
      }
  }
  sees(m: Worker, p: Point, w: World, range: number) {
    const d = distance(m, p);
    return (
      m.level === p.level &&
      d < range &&
      (d < 1.46 || Math.abs(wrap(angle(m, p) - m.yaw)) < 1.04) &&
      w.clear(m, p)
    );
  }
  inspect(m: Worker, at: Point, end: number) {
    m.goal = { x: at.x, z: at.z, level: at.level };
    m.investigate = end;
    m.path = [];
    m.until = 0;
    m.stuck = 0;
  }
  distract(r: Round, at: Point) {
    for (const m of this.list) {
      if (
        m.level !== at.level ||
        distance(m, at) > 19 ||
        m.mode === "sleep" ||
        m.mode === "call"
      )
        continue;
      m.doubt = 0;
      m.target = -1;
      this.inspect(m, at, r.time + 10);
    }
  }
  report(r: Round, m: Worker, p: Point, token: number) {
    const t = r.time;
    m.mode = "call";
    m.speed = 0;
    m.until = t + 2.35;
    m.lastReport = t;
    m.doubt = 0;
    m.target = -1;
    m.known.set(token, t + 50);
    r.noise(m, "cry", 26, -1, p);
    // Only the closest Watcher in earshot receives a location. They search the
    // sighting, never a pointer to a player behind a wall.
    const sentry = this.list
      .filter(
        (n) =>
          watcher(n.id) &&
          n !== m &&
          n.level === m.level &&
          distance(n, m) < 28 &&
          n.mode !== "call",
      )
      .sort((a, b) => distance(a, m) - distance(b, m))[0];
    if (sentry) {
      sentry.known.set(token, t + 45);
      this.inspect(sentry, p, t + 14);
    }
    if (watcher(m.id)) {
      this.inspect(m, p, t + 11);
      m.until = t + 1.6;
      if (t > this.lastMessage + 7) {
        this.lastMessage = t;
        r.noise(m, "bell", 58, -1, p);
      }
    }
  }
  perceive(r: Round, m: Worker) {
    const t = r.time,
      w = r.sim.world,
      guard = watcher(m.id);
    if (m.mode === "sleep" || m.mode === "call" || t < m.lastReport + 6) return;
    if (m.id === 4) {
      if (this.fittedAvailable) m.missing = false;
      else if (
        !m.missing &&
        m.level === rail.level &&
        distance(m, rail) < 2.57 &&
        w.clear(m, rail)
      ) {
        m.missing = true;
        this.report(r, m, rail, fitted);
        return;
      }
    }
    if (guard || m.id === 3) {
      const loss = this.list.find(
        (n) =>
          n.bare &&
          n.mode === "sleep" &&
          !m.known.has(n.id) &&
          this.sees(m, n, w, 7),
      );
      if (loss) {
        this.report(r, m, loss, loss.id);
        return;
      }
      if (
        m.id === 3 &&
        !this.spareAvailable &&
        !m.missing &&
        distance(m, hook) < 3 &&
        m.level === 0 &&
        w.clear(m, hook)
      ) {
        m.missing = true;
        this.report(r, m, hook, spare);
        return;
      }
      if (this.spareAvailable) m.missing = false;
    }
    let threat = 0,
      who: Survivor | undefined;
    for (const p of r.people) {
      if (
        !p.online ||
        p.status !== "free" ||
        p.hidden ||
        p.immune > t ||
        p.z > 145
      )
        continue;
      const d = distance(m, p);
      if (
        !this.sees(
          m,
          p,
          w,
          p.light
            ? 19
            : p.crouch > 0.5
              ? w.concealed(p)
                ? 2.4
                : 6
              : guard
                ? 16
                : 11,
        )
      )
        continue;
      const token = p.robe >= 0 ? p.robe : -1 - p.id;
      const known = (m.known.get(token) ?? 0) > t;
      const obvious = p.light || p.speed > 4.1 || p.drag >= 0 || p.lift > 0.12;
      const restricted = p.robe >= 0 && !allowed(p.robe, p);
      const rate = known
        ? 2.3
        : p.robe < 0
          ? obvious
            ? 1.12
            : 0.52
          : obvious
            ? 0.58
            : restricted && (guard || d < 4)
              ? 0.42
              : guard && d < 4
                ? p.robe === spare
                  ? 0.49
                  : 0.32
                : 0;
      if (rate > threat) {
        who = p;
        threat = rate;
      }
    }
    if (!who) {
      if (m.mode === "look" && m.doubt > 0 && m.doubt < 1)
        m.doubt = Math.min(m.doubt, 0.5);
      m.doubt = Math.max(0, m.doubt - 0.145);
      if (!m.doubt) m.target = -1;
      return;
    }
    if (m.target !== who.id) {
      m.target = who.id;
      m.doubt = 0;
    }
    if (!m.doubt && t > m.challenge) {
      r.noise(m, "murmur", 0);
      m.challenge = t + 6;
    }
    m.doubt += threat * 0.2;
    m.yaw = angle(m, who);
    if (m.doubt >= 1)
      this.report(r, m, who, who.robe >= 0 ? who.robe : -1 - who.id);
  }

  next(m: Worker, t: number) {
    const leg = Math.floor((t - m.id * 0.8) / 120 + 4) % 4;
    m.index = m.leg === leg ? (m.index + 1) % posts[m.id][leg].length : 0;
    m.mode = "walk";
    m.leg = leg;
    // A different guest leaves a vacant setting on later repetitions.
    const night = Math.floor(t / 480);
    if (leg === 1 && night > 0 && m.id === 9 + ((night - 1) % 3)) m.index = 1;
    const station = posts[m.id][leg][m.index];
    m.goal = point(station);
    m.taskYaw = station[3] ?? 0;
    const a = this.station(m);
    if (a) {
      m.goal = { x: a.stopX, z: a.stopZ, level: a.level };
      m.taskYaw = a.yaw;
    }
    m.path = [];
    m.investigate = 0;
    m.stuck = 0;
  }
  step(r: Round, m: Worker) {
    const t = r.time,
      dt = step * 3,
      w = r.sim.world;
    m.speed = 0;
    if (m.mode === "sleep") {
      if (t < m.until) return;
      m.mode = "work";
      if (m.bare) {
        this.report(r, m, m, m.id);
        return;
      }
    }
    if (m.mode === "call" && t < m.until) return;
    if (m.mode === "call" && !m.investigate) {
      this.next(m, t);
    }
    if (m.doubt > 0) {
      m.mode = "look";
      const suspect = r.people.find((p) => p.id === m.target);
      if (
        watcher(m.id) &&
        suspect &&
        distance(m, suspect) > 1.88 &&
        this.sees(m, suspect, w, 5)
      ) {
        const d = dt * 0.63;
        w.move(m, Math.sin(m.yaw) * d, -Math.cos(m.yaw) * d);
        m.speed = 0.63;
        m.path = [];
      }
      return;
    }
    if (t < m.until) {
      if (m.mode !== "walk") m.mode = "work";
      return;
    }
    if (m.investigate && t >= m.investigate) this.next(m, t);
    if (m.mode === "look" && !m.investigate && !m.path.length) m.mode = "work";
    if (!m.path.length) {
      if (!m.investigate && m.mode === "work") this.next(m, t);
      if (t < this.nextRoute) return;
      if (this.plan.fences !== w.fences) {
        this.plan.fences = w.fences;
        this.plan.invalidate();
      }
      this.nextRoute = t + 0.052;
      m.path = this.plan.route(m, m.goal);
    }
    while (
      m.path.length &&
      distance(m, m.path[0]) < 0.062 &&
      m.path[0].level === m.level
    )
      m.path.shift();
    const node = m.path[0];
    if (m.stuck > 1.0 && m.stuck < 1.6) {
      m.path = [];
      m.stuck = 1.65;
      return;
    }
    if (!node || m.stuck > 2.7) {
      m.until = t + (m.investigate ? 3.2 : 8 + ((m.id * 7 + m.index * 3) % 14));
      if (
        !m.investigate &&
        this.station(m)?.kind === "supper" &&
        distance(m, m.goal) < 0.59 &&
        t % 480 < 240
      )
        m.until = Math.floor(t / 480) * 480 + 241 + m.id * 0.8;
      m.path = [];
      m.investigate = 0;
      m.mode = "work";
      m.stuck = 0;
      m.yaw = m.taskYaw;
      if (this.station(m)?.kind === "keys" && distance(m, m.goal) < 0.6)
        r.noise(m, "music", 0);
      if (m.id === 5 || m.id === 6) r.noise(m, "metal", 0);
      return;
    }
    m.mode = m.investigate ? "search" : "walk";
    const yaw = angle(m, node);
    m.yaw += clamp(wrap(yaw - m.yaw), -0.31, 0.31);
    for (const { id, f } of r.fit.near(m, 1.58)) {
      if (f.kind !== "door") continue;
      const c = r.fit.changes[id];
      if (c?.open || c?.wedge || (lock(f) && !c?.forced)) continue;
      const across = f.side ? m.x - f.x : m.z - f.z;
      if (
        Math.abs(f.side ? m.z - f.z : m.x - f.x) > f.w * 0.5 ||
        Math.abs(across) > 1.21 ||
        across * (f.side ? Math.sin(yaw) : -Math.cos(yaw)) >= -0.02
      )
        continue;
      r.change(id, true, across > 0 ? -1 : 1, false, c?.forced);
      this.returns.set(id, t + 3.1);
      m.path = [];
      m.until = t + 0.57;
      m.mode = "walk";
      r.noise(f, "wood", 0);
      return;
    }
    // Yield to a lower-numbered walker without immobilizing a whole corridor.
    if (
      this.list.some(
        (n) =>
          n.id < m.id &&
          n.speed &&
          n.level === m.level &&
          distance(n, m) < 0.68 &&
          distance(n, node) < distance(m, node),
      ) &&
      m.stuck < 0.58
    ) {
      m.stuck += dt;
      return;
    }
    const speed = m.investigate ? 2.16 : 1.29 + 0.065 * (m.id % 5);
    const d = Math.min(distance(m, node), dt * speed);
    const x = m.x,
      z = m.z;
    w.move(m, Math.sin(yaw) * d, -Math.cos(yaw) * d);
    if (Math.hypot(m.x - x, m.z - z) < 0.003) {
      m.stuck += dt;
      return;
    }
    m.stuck = 0;
    m.speed = speed;
    if (
      Math.floor((t + 2 * m.id) * 1.78) !==
        Math.floor((t + 2 * m.id - dt) * 1.78) &&
      r.people.some((p) => distance(p, m) < 14)
    )
      r.noise(m, "cloth", 0);
  }
  tick(r: Round) {
    if (!this.list.length) return;
    const frame = this.count++,
      t = r.time;
    if (t >= this.nextBell) {
      this.nextBell += 120;
      r.noise({ x: 0, z: -5, level: 0 }, "assembly", 0);
    }
    for (const [id, at] of this.returns) {
      if (t < at) continue;
      const f = r.fit.list[+id],
        c = r.fit.changes[id];
      if (!c?.open || Math.abs(c.at + 3.1 - at) > 0.01) {
        this.returns.delete(id);
        continue;
      }
      if (
        [...this.list, ...r.people, r.sim.enemy].some(
          (p) => p.level === f.level && distance(p, f) < 2.21,
        )
      )
        continue;
      this.returns.delete(id);
      r.change(id, false, c.sign, false, c.forced);
    }
    for (const m of this.list) {
      if ((m.id + frame) % 12 === 0) this.perceive(r, m);
      if ((m.id + frame) % 3 === 0) this.step(r, m);
    }
  }
}

// Stateless packets keep reconnects simple. Avoid repeating keys for the
// fifteen roles at 20 Hz. Task indices refer to the Blender station table.
type MemberPacket = readonly [
  number,
  number,
  number,
  number,
  number,
  number,
  Member["mode"],
  boolean,
  number | null,
];
export function packHouse(list: Member[]): MemberPacket[] {
  return list.map((m) => [
    m.id,
    m.x,
    m.z,
    m.level,
    m.yaw,
    m.speed,
    m.mode,
    m.bare,
    m.task ?? null,
  ]);
}
export function unpackHouse(rows: MemberPacket[]): Member[] {
  return rows.map(([id, x, z, level, yaw, speed, mode, bare, task]) => ({
    id,
    x,
    z,
    level,
    yaw,
    speed,
    mode,
    bare,
    task: task ?? undefined,
  }));
}

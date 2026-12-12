import { duty, responding } from "./response.ts";
import { confront, sleep } from "./encounters.ts";
import { changeCover, discover, relay, updateIncidents } from "./incidents.ts";
import { cycle, exposure, onPier, type Night } from "./departure.ts";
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

import {
  spare,
  fitted,
  guest,
  security,
  watcher,
  senior,
  identity,
  suspicion,
} from "./etiquette.ts";
export { spare, fitted, guest, security, watcher } from "./etiquette.ts";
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
  "west gate guard",
  "east gate guard",
  "pier guard",
  "physician",
  "surgeon",
  "projectionist",
  "usher",
  "purser",
  "ambassador",
  "violinist",
  "minister",
  "collector",
  "heiress",
  "novelist",
  "envoy",
  "banker",
  "curator",
  "gallery Watcher",
  "maritime Watcher",
  "laundry spare",
  "late guest",
  "checkroom guest",
];
type Stop = [x: number, z: number, level?: number, yaw?: number];
const point = ([x, z, level = 0]: Stop) => ({ x, z, level });
// Four legs per person. Bell changes are staggered and do not interrupt a task.
const posts: Stop[][][] = [
  [
    [
      [30.97, 138.45, 0, -2.62],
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
// Linked tasks use six bells. Short loops continue between appointments.
function circuit(...legs: Stop[][]) {
  posts.push(Array.from({ length: 4 }, (_, i) => legs[i % legs.length]));
}
circuit(
  [
    [-2, 76, 0, 3.14],
    [-9, 79, 0, 2.1],
    [-2, 72, 0, 3.14],
  ],
  [
    [0, 78, 0, 3.14],
    [13, 84],
    [18, 87],
  ],
);
circuit(
  [
    [2, 72, 0, 3.14],
    [16, 88],
    [4, 78],
  ],
  [
    [3, 77, 0, 3.14],
    [9, 73, 0, 3.14],
  ],
);
circuit([
  [96, 1, 0, 1.57],
  [85, 6],
  [82, 24],
  [94, 1, 0, 1.57],
]);
circuit(
  [
    [68.54, -5.11, 0, -1.57],
    [65, -4.24],
    [60, 1],
  ],
  [
    [65, -5],
    [53, -14],
    [59, 0],
  ],
);
circuit(
  [
    [55, -5],
    [61, -7],
    [60, 1],
  ],
  [
    [58, -4],
    [60, -12],
    [65, -9],
  ],
);
circuit(
  [
    [92, -11, 1],
    [101, -12, 1],
    [103, -28, 1],
  ],
  [
    [92, -12, 1],
    [83, -23, 1],
  ],
);
circuit([
  [91, -14],
  [96, -26],
  [84, -21],
  [85, -11.5],
]);
circuit(
  [
    [184, 17],
    [168, 20],
    [185, 27],
  ],
  [
    [175, 20],
    [183, 15],
  ],
);
for (let i = 0; i < 9; i++) {
  const x = 88 + (i % 3) * 3,
    z = -27 + Math.floor(i / 3) * 6;
  circuit(
    [
      [x, z],
      [90 + (i % 3) * 4, -12],
    ],
    [
      [i < 3 ? -23 : i < 6 ? 10 : 84, i < 3 ? 4 : i < 6 ? 4 : -21],
      [i < 6 ? 0 : 80, i < 6 ? 4 : -17],
    ],
    [
      [84, -21],
      [98, -16],
    ],
    [
      [102, -29],
      [92, -15],
    ],
  );
}
circuit([
  [102, -16, 1],
  [90, -12, 1],
  [104, -28, 1],
]);
circuit([
  [186, 23],
  [166, 20],
  [136, 12],
  [184, 18],
]);

export type Member = Required<Point> & {
  id: number;
  yaw: number;
  speed: number;
  mode: "work" | "walk" | "look" | "call" | "sleep" | "search";
  bare: boolean;
  task?: number;
  pitch?: number;
  intent?: "fall" | "run" | "signal" | "wind" | "aim" | "flinch" | "fire";
  subject?: number;
  beat?: number;
};
export type Worker = Member & {
  goal: Point;
  path: Point[];
  leg: number;
  index: number;
  until: number;
  stuck: number;
  target: number;
  doubt: number;
  known: Set<number>;
  incident?: {
    person: number;
    token: number;
    at: Required<Point>;
    recipient: number;
    signal: number;
    repath: number;
    started: number;
  };
  rival: number;
  cooldown: number;
  ranged: boolean;
  mark: Point;
  challenge: number;
  contact?: Point;
  taskYaw: number;
  investigate: number;
  sweepUntil: number;
  missing: boolean;
  hurt: number;
  hits: number;
  escape: number;
  fleeYaw: number;
  attack: number;
  trained: boolean;
  gone: boolean;
  appointment: string;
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
    known: new Set(),
    rival: -1,
    cooldown: 0,
    ranged: false,
    mark: { x: 0, z: 0 },
    challenge: 0,
    investigate: 0,
    sweepUntil: 0,
    missing: false,
    hurt: -10,
    hits: 0,
    escape: 0,
    fleeYaw: 0,
    attack: 0,
    trained: false,
    gone: false,
    appointment: "",
  };
}
export const memberVerb = (p: Survivor, m: Member) => {
  if (watcher(m.id)) return;
  if (p.robe >= 0 && m.mode === "sleep")
    return m.bare ? undefined : "Swap disguise";
  if (m.mode === "sleep") return m.bare ? undefined : "Take robe and mask";
  if (p.slots[p.selected] === "hush" && m.mode !== "call")
    return "Play the Hush";
  if (
    m.id !== 0 &&
    m.mode !== "call" &&
    m.mode !== "look" &&
    distance(m, p) < 2.06 &&
    Math.abs(wrap(angle(m, p) - m.yaw)) > 1.86
  )
    return "Knock out";
};
export class Household {
  night?: Night;
  lastSight = new Map<number, Required<Point>>();
  // An appointment persists until reached. It may be interrupted by a door,
  // local investigation or sleep and is resumed on the next staggered tick.
  appointment(r: Round, m: Worker): Stop | undefined {
    const n = r.night,
      t = r.time,
      a = cycle(t),
      i = m.id;
    if (n.sail) {
      const remaining = n.sail - t;
      if (responding(r, i)) return duty(r, m);
      if (remaining <= 0) {
        m.gone = true;
        return;
      }
      if (watcher(i)) return duty(r, m);
      if (m.x > 188.6 && onPier(m)) {
        m.gone = true;
        return;
      }
      if (m.x >= 164 && t < n.sail - 227 + (i % 6) * 2)
        return [168 + (i % 6), 18.3 + (i % 3)];
      return [190, 20];
    }
    if (i === 0 && !m.trained) return [30.97, 138.45, 0, -2.62];
    if (i === 18 && a < 175) return [68.54, -5.11, 0, -1.57];
    if (i === 7 && a >= 135 && a < 177) return [66.1, -4.1];
    if (i === 7 && a >= 177 && a < 345) return [2, -24, 2, -1.57];
    if (i === 9 && a >= 241 && a < 360) return [0, -25.46, 2, Math.PI];
    if (i === 20 && a >= 417 && a < 600) return [93.2, -11.4, 1, 0];
    if (i === 21 && a >= 445 && a < 600) return [90, -15, 0, 0.4];
    if (i === 10 && a > 246 && a < 378) {
      m.leg = 2;
      m.index = 1;
      return [28, -118.9, 0, 0];
    }
    if (guest(i) && a >= 360 && a < 600) {
      if (i === 9) return [93.02, -22, 0, Math.PI];
      const theta = (((i < 12 ? i - 10 : i - 21) + 0.5) * Math.PI) / 6;
      return [
        94 + 3.46 * Math.sin(theta),
        -22 + 3.46 * Math.cos(theta),
        0,
        -theta + (exposure(2, t) ? Math.PI : 0),
      ];
    }
  }
  // A Watcher first studies a silhouette, then breaks eye contact and runs
  // toward clear ground. Never use player pursuit steering for this role.
  react(r: Round, m: Worker, dt: number) {
    const t = r.time,
      w = r.sim.world;
    if (m.hurt + 0.32 > t) return true;
    if (m.intent === "flinch") m.intent = undefined;
    if (
      r.night.sail &&
      (!watcher(m.id) ||
        onPier(m) ||
        r.night.guards.includes(m.id) ||
        r.night.rescue)
    )
      return false;
    const porter = m.id === 0 && !m.trained;
    if (!porter && m.rival < 0 && !watcher(m.id)) return false;
    const contacts = r.people
      .filter(
        (p) =>
          p.online &&
          p.status === "free" &&
          !p.hidden &&
          p.level === m.level &&
          (p.immune <= t || p.id === m.rival) &&
          (porter
            ? p.z < 141.35 && p.z >= 127 && p.x > 20 && p.x < 38
            : p.z < 145) &&
          distance(p, m) < (porter ? 14 : watcher(m.id) ? 23 : 11) &&
          w.clear(m, p),
      )
      .sort((a, b) => distance(a, m) - distance(b, m));
    const p =
      porter || watcher(m.id)
        ? contacts[0]
        : contacts.find((q) => q.id === m.rival);
    if (watcher(m.id)) {
      // A closer bystander cannot hide a second journalist looking our way.
      // Carry momentum beyond a corner without tracking anyone out of view.
      const threat = contacts.find(
        (q) =>
          distance(m, q) < 5.4 || Math.abs(wrap(angle(q, m) - q.yaw)) < 0.35,
      );
      if (threat) {
        m.escape = t + 1.65;
        m.fleeYaw = angle(threat, m);
      }
      if (m.escape > t) {
        for (const offset of [0, 0.82, -0.82, 1.47, -1.47]) {
          const dir = m.fleeYaw + offset,
            dx = Math.sin(dir),
            dz = -Math.cos(dir);
          const next = { x: m.x + 0.55 * dx, z: m.z + 0.55 * dz };
          if (!w.free(next.x, next.z, 0.32, m.level)) continue;
          if (
            contacts.some(
              (q) => distance(q, m) < 5.4 && distance(q, next) < distance(q, m),
            )
          )
            continue;
          m.yaw = dir;
          w.move(m, dx * dt * 4.25, dz * dt * 4.25);
          m.speed = 4.25;
          break;
        }
        m.mode = m.speed ? "walk" : "look";
        m.path = [];
        return true;
      }
      if (!p || r.night.sail) return false;
      m.yaw = angle(m, p);
      m.mode = "look";
      return true;
    }
    if (!p) {
      if (porter) {
        m.doubt = 0;
        m.target = -1;
      }
      if (m.rival >= 0 && !m.incident) {
        m.rival = -1;
        if (!porter && m.contact) this.inspect(m, m.contact, t + 8);
        m.contact = undefined;
      }
      m.attack = 0;
      if (m.intent !== "run" && m.intent !== "signal") m.intent = undefined;
      return false;
    }
    m.contact = { x: p.x, z: p.z, level: p.level };
    if (porter) m.rival = p.id;
    confront(r, m, p, dt, porter);
    return true;
  }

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
    return this.list
      .filter((m) => !m.gone)
      .map((m) => {
        const { id, x, z, level, yaw, speed, mode, bare } = m;
        const a =
          (mode === "work" || (mode === "look" && !m.intent && m.doubt > 0)) &&
          !bare &&
          this.station(m);
        const task =
          a && level === a.level && Math.hypot(x - a.stopX, z - a.stopZ) < 0.59
            ? this.stations.indexOf(a)
            : undefined;
        return {
          task,
          intent: m.intent,
          subject: m.intent
            ? (m.incident?.person ?? (m.rival >= 0 ? m.rival : undefined))
            : undefined,
          beat: m.intent ? m.attack || undefined : undefined,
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
    if (p.robe === 36 && this.night) this.night.silk++;
    else if (p.robe === spare) this.spareAvailable = true;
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
      if (
        !m ||
        m.gone ||
        m.level !== p.level ||
        distance(p, m) > 2.65 ||
        !w.clear(p, m)
      )
        return;
      const action = memberVerb(p, m);
      if (expected && action !== expected) return;
      if (action === "Play the Hush" || action === "Knock out") {
        // A second nearby witness breaks the spell before the charge is spent.
        if (
          action === "Play the Hush" &&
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
        if (action === "Play the Hush") p.slots[p.selected] = "";
        sleep(r, m, action === "Knock out" ? 72 : 45);
        r.noise(m, action === "Knock out" ? "thud" : "music", 6);
      } else if (
        action === "Take robe and mask" ||
        action === "Swap disguise"
      ) {
        this.returnRobe(p);
        m.bare = true;
        p.robe = m.id;
      } else return;
    }
    r.gesture(p, "change");
    this.witness(r, p);
    r.noise(p, "cloth", 5);
  }
  witness(r: Round, p: Survivor) {
    if (r.night.sail) return;
    changeCover(r, p);
    for (const n of this.list)
      if (!n.gone && n.mode !== "sleep" && this.sees(n, p, r.sim.world, 12))
        discover(r, n, p);
  }
  shutter(r: Round, p: Survivor) {
    if (r.night.sail) return;
    for (const n of this.list) {
      if (
        n.gone ||
        n.mode === "sleep" ||
        (n.id === 0 && !n.trained) ||
        distance(p, n) > 8 ||
        n.level !== p.level
      )
        continue;
      if (this.sees(n, p, r.sim.world, 8)) {
        const value = (p.scrutiny[n.id] ?? 0) + 0.46;
        if (value >= 1) discover(r, n, p);
        else p.scrutiny[n.id] = value;
      } else if (!n.incident && distance(n, p) < 5 && r.sim.world.clear(n, p)) {
        n.yaw = angle(n, p);
        n.challenge = r.time + 1.4;
      }
    }
  }
  sees(m: Worker, p: Point, w: World, range: number) {
    const d = distance(m, p);
    return (
      m.level === p.level &&
      d < range &&
      (d < ("crouch" in p && Number(p.crouch) > 0.5 ? 0.68 : 1.46) ||
        Math.abs(wrap(angle(m, p) - m.yaw)) < 1.04) &&
      w.clear(m, p)
    );
  }
  inspect(m: Worker, at: Point, end: number) {
    m.goal = { x: at.x, z: at.z, level: at.level };
    m.investigate = end;
    m.sweepUntil = 0;
    m.path = [];
    m.until = 0;
    m.stuck = 0;
  }
  // A noise gives the room a location, never the identity of the maker.
  disturbance(r: Round, at: Point, radius: number) {
    for (const n of this.list) {
      if (
        n.gone ||
        n.mode === "sleep" ||
        n.incident ||
        n.rival >= 0 ||
        n.doubt > 0 ||
        n.level !== at.level ||
        n.hurt + 0.32 > r.time ||
        distance(n, at) > radius ||
        (n.id === 0 && !n.trained)
      )
        continue;
      const clear = r.sim.world.clear(n, at);
      if (!clear && distance(n, at) > radius * 0.46) continue;
      if (senior(n.id) && !watcher(n.id) && !n.investigate)
        this.inspect(n, at, r.time + 9);
      else if (clear && !n.investigate) {
        n.yaw = angle(n, at);
        n.until = Math.max(n.until, r.time + 1.35);
      }
    }
  }
  distract(r: Round, at: Point) {
    for (const m of this.list) {
      if (
        m.level !== at.level ||
        distance(m, at) > 19 ||
        m.gone ||
        m.mode === "sleep" ||
        m.mode === "call" ||
        m.incident
      )
        continue;
      m.doubt = 0;
      m.target = -1;
      this.inspect(m, at, r.time + 10);
    }
  }
  // Missing clothing creates a local search. No witness can identify
  // a thief they never actually saw.
  missingGarment(r: Round, m: Worker, at: Point) {
    m.missing = true;
    m.mode = "call";
    m.until = r.time + 1.7;
    this.inspect(m, at, r.time + 8);
    m.until = r.time + 1.7;
    r.noise(m, "murmur", 0);
  }
  perceive(r: Round, m: Worker) {
    const t = r.time,
      w = r.sim.world;
    if (
      r.night.sail ||
      m.mode === "sleep" ||
      m.incident ||
      (m.id === 0 && !m.trained)
    )
      return;
    if (m.id === 4 || m.id === 3) {
      const present = m.id === 4 ? this.fittedAvailable : this.spareAvailable;
      const spot = m.id === 4 ? rail : hook;
      if (present) m.missing = false;
      else if (
        !m.missing &&
        m.level === spot.level &&
        distance(m, spot) < 2.57 &&
        w.clear(m, spot)
      ) {
        this.missingGarment(r, m, spot);
        return;
      }
    }
    if (senior(m.id) && !m.investigate && t > m.challenge) {
      const fallen = this.list.find(
        (n) => n.mode === "sleep" && n !== m && this.sees(m, n, w, 7),
      );
      if (fallen) {
        m.challenge = t + 15;
        this.inspect(m, fallen, t + 7);
        r.noise(m, "murmur", 0);
      }
    }
    let most = 0,
      target = -1;
    for (const p of r.people) {
      const d = distance(m, p),
        before = p.scrutiny[m.id] ?? 0;
      if (!before && d > 21) continue;
      const visible =
        p.online &&
        p.status === "free" &&
        !p.hidden &&
        p.immune <= t &&
        p.z < 145 &&
        this.sees(
          m,
          p,
          w,
          p.light
            ? 20
            : p.crouch > 0.5
              ? w.concealed(p)
                ? 2.4
                : 6
              : watcher(m.id)
                ? 17
                : security(m.id)
                  ? 15
                  : 11,
        );
      const rate = visible ? suspicion(m, p, d, m.known.has(identity(p))) : 0;
      const now = clamp(before + (rate > 0 ? rate * 0.2 : -0.116));
      if (now > 0) p.scrutiny[m.id] = now;
      else delete p.scrutiny[m.id];
      if (now >= 1) {
        if (p.alarm && m.known.has(identity(p))) {
          // A guard who personally saw the original incident resumes pursuit.
          // No fresh alarm, no second grace period, no knowledge for bystanders.
          if (security(m.id) && m.rival < 0) m.rival = p.id;
        } else {
          discover(r, m, p);
          if (m.incident) return;
        }
      }
      if (now > most) {
        most = now;
        target = p.id;
      }
      if (rate > 0 && !before && t >= m.challenge) {
        m.challenge = t + 5;
        r.noise(m, "murmur", 0);
      }
    }
    m.doubt = most;
    m.target = target;
    if (most && target >= 0) {
      const q = r.people.find((p) => p.id === target)!;
      if (!q.hidden && this.sees(m, q, w, 20)) m.yaw = angle(m, q);
    }
  }

  next(m: Worker, t: number) {
    const leg = Math.min(3, Math.floor(((t - m.id * 0.8 + 720) % 720) / 120));
    m.index = m.leg === leg ? (m.index + 1) % posts[m.id][leg].length : 0;
    m.mode = "walk";
    m.leg = leg;
    // A different guest leaves a vacant setting on later repetitions.
    const night = Math.floor(t / 720);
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
      m.intent = undefined;
      m.attack = 0;
      m.mode = "work";
      if (m.bare) {
        this.missingGarment(r, m, m);
        return;
      }
    }
    if (m.hurt + 0.32 > t) return;
    if (m.incident && relay(r, m)) return;
    if (!m.incident && m.mode === "call" && t < m.until) return;
    if (this.react(r, m, dt)) return;
    const goal = m.incident ? undefined : this.appointment(r, m);
    if (m.gone) return;
    if (goal && (r.night.sail || !m.investigate)) {
      const at = point(goal),
        stamp = JSON.stringify(at);
      if (stamp !== m.appointment || m.investigate) {
        m.appointment = stamp;
        m.goal = at;
        m.taskYaw = goal[3] ?? 0;
        m.investigate = 0;
        m.path = [];
        m.mode = "walk";
        m.until = 0;
        m.stuck = 0;
      }
      if (distance(m, at) < 0.55 && m.level === at.level) {
        m.yaw = goal[3] ?? 0;
        m.mode = "work";
        m.until = t + 0.1;
        return;
      }
      if (m.mode === "work" && t >= m.until) m.mode = "walk";
    } else if (m.appointment && !m.investigate) {
      m.appointment = "";
      this.next(m, t);
      m.until = 0;
    }
    if (m.incident && m.intent === "signal") return;
    if (m.mode === "call" && !m.investigate) {
      this.next(m, t);
    }
    if (m.doubt > 0 && !r.night.sail) {
      m.mode = "look";
      const suspect = r.people.find((p) => p.id === m.target);
      if (
        security(m.id) &&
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
    if (!r.night.sail && !m.incident && t < m.sweepUntil) {
      m.mode = "search";
      m.yaw += dt * 1.72;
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
      if (m.investigate && !m.incident && !r.night.sail) m.sweepUntil = t + 3.2;
      m.until = t + (m.investigate ? 3.2 : 8 + ((m.id * 7 + m.index * 3) % 14));
      if (
        !m.investigate &&
        this.station(m)?.kind === "supper" &&
        distance(m, m.goal) < 0.59 &&
        t % 720 < 240
      )
        m.until = Math.floor(t / 720) * 720 + 241 + m.id * 0.8;
      m.path = [];
      m.investigate = 0;
      m.mode = "work";
      m.stuck = 0;
      if (t >= m.sweepUntil) m.yaw = m.taskYaw;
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
    const speed = r.night.sail
      ? responding(r, m.id)
        ? 4.2
        : 3.15
      : m.incident
        ? 4.12
        : m.appointment
          ? 2.16
          : m.investigate
            ? 2.16
            : 1.29 + 0.065 * (m.id % 5);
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
    updateIncidents(r);
    if (!this.list.length) return;
    const frame = this.count++,
      t = r.time;
    if (!r.night.sail && t >= this.nextBell) {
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
        [
          ...this.list,
          ...r.people,
          ...(r.night.sail ? [r.sim.enemy] : []),
        ].some((p) => p.level === f.level && distance(p, f) < 2.21)
      )
        continue;
      this.returns.delete(id);
      r.change(id, false, c.sign, false, c.forced);
    }
    for (const m of this.list) {
      if (m.gone && watcher(m.id) && responding(r, m.id)) m.gone = false;
      if (m.gone) continue;
      if (r.night.sail && r.time >= r.night.sail && !responding(r, m.id)) {
        m.gone = true;
        continue;
      }
      if (!r.night.sail && (m.id + frame) % 12 === 0) this.perceive(r, m);
      if ((m.id + frame) % 3 === 0) this.step(r, m);
    }
  }
}

// Stateless packets keep reconnects simple. Avoid repeating keys for the
// household at 20 Hz. Task indices refer to the Blender station table.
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
  Member["intent"]?,
  (number | null)?,
  (number | null)?,
];
export function packHouse(list: Member[]): MemberPacket[] {
  return list.map((m) => {
    const row: MemberPacket = [
      m.id,
      m.x,
      m.z,
      m.level,
      m.yaw,
      m.speed,
      m.mode,
      m.bare,
      m.task ?? null,
    ];
    return m.intent
      ? [
          m.id,
          m.x,
          m.z,
          m.level,
          m.yaw,
          m.speed,
          m.mode,
          m.bare,
          m.task ?? null,
          m.intent,
          m.subject ?? null,
          m.beat ?? null,
        ]
      : row;
  });
}
export function unpackHouse(rows: MemberPacket[]): Member[] {
  return rows.map(
    ([
      id,
      x,
      z,
      level,
      yaw,
      speed,
      mode,
      bare,
      task,
      intent,
      subject,
      beat,
    ]) => ({
      id,
      x,
      z,
      level,
      yaw,
      speed,
      mode,
      bare,
      task: task ?? undefined,
      intent,
      subject: subject ?? undefined,
      beat: beat ?? undefined,
    }),
  );
}

import { stations, complete } from "./assignment.ts";
import { cancel, changeCover } from "./incidents.ts";
import type { Round, Survivor, Intent } from "./round.ts";
import type { Choice } from "./interaction.ts";
import type { Member } from "./household.ts";
import { guest } from "./household.ts";
import { distance, type World, type Point } from "./world.ts";
import { angle, wrap } from "./simulation.ts";

export function newNight() {
  return {
    ritual: false,
    bug: false,
    mounted: 0,
    clue: false,
    planted: false,
    blast: 0,
    blackout: false,
    guards: [32, 33] as number[],
    drawn: [-1, -1],
    sweepEnd: 0,
    lastPierX: 165,
    clear: [false, false, false],
    rescue: 0,
    departed: 0,
    sweep: 0,
    nextLoss: 0,
    squad: [] as {
      x: number;
      z: number;
      yaw: number;
      fall: number;
      shot: number;
    }[],

    exposed: false,
    dark: false,
    sail: 0,

    silk: 5,
    launched: false,
    castOff: 0,
    engine: "idle" as
      "idle" | "broken" | "bench" | "ready" | "tested" | "starting",
    valves: [0, 0, 0],
    primed: 0,
    warned: 0,
    ending: 0,
  };
}
export type Night = ReturnType<typeof newNight>;
export const evidence = ["", "", "Ritual captured"];
export const pattern = [1, 3, 2];
export const valveNames = ["Inlet", "Jacket", "Return"];
export const arrows = ["↑", "→", "↓", "←"];
export function flow(n: Night) {
  const fault = n.valves.findIndex((v, i) => v !== pattern[i]);
  return fault < 0 ? 3 : fault;
}
export const onPier = (p: Point) =>
  p.level === 0 && p.x > 164 && Math.abs(p.z - 20) < 11;
export const safe = (p: Survivor) =>
  p.status === "yacht" || p.status === "launch" || p.status === "airlift";
export const actors = [18, 9, 9];
export const marks = [
  { x: 68.54, z: -5.11, level: 0 },
  { x: 0, z: -25.46, level: 2 },
  { x: 93.02, z: -22, level: 0 },
];
export const cycle = (t: number) => t % 720;
const windows = [
  [12, 175, 30, 15],
  [300, 360, 20, 8],
  [480, 600, 30, 12],
];
export function exposure(i: number, t: number) {
  const a = cycle(t);
  const [start, end, period, span] = windows[i];
  return a >= start && a < end && a % period < span;
}
export function ready(i: number, m: Member | undefined, t: number) {
  return (
    !!m &&
    m.mode !== "sleep" &&
    !m.bare &&
    m.id === actors[i] &&
    m.level === marks[i].level &&
    distance(m, marks[i]) < 0.9 &&
    exposure(i, t)
  );
}
// Use the same perspective and actor pose as the viewfinder. The gallery
// overlooks a single open chamber across the level seam.
export function qualify(
  p: Survivor,
  w: World,
  members: Member[],
  t: number,
  night: Night,
  zoom: number,
  aspect: number,
) {
  if (night.sail || p.hidden || p.status !== "free") return -1;
  const balcony =
    p.level === 1 && p.x > 87 && p.x < 101 && p.z >= -13 && p.z < -9;
  if (
    !balcony &&
    (p.level !== 0 || p.x < 82 || p.x > 106 || p.z < -35 || p.z > -8)
  )
    return -1;
  const framed = (q: Point, height: number) => {
    const a = wrap(angle(p, q) - p.yaw),
      d = distance(p, q);
    const front = Math.cos(a) * d,
      up = height - (w.height(p) + 1.64 - 0.6 * p.crouch + p.lift);
    const depth = front * Math.cos(p.pitch) + up * Math.sin(p.pitch);
    const half = depth * Math.tan(0.56 / zoom) * 0.95;
    return (
      depth > 0 &&
      Math.abs(Math.sin(a) * d) < half * aspect &&
      Math.abs(up * Math.cos(p.pitch) - front * Math.sin(p.pitch)) < half &&
      (balcony || w.clear(p, q))
    );
  };
  const center = { x: 94, z: -22, level: 0 };
  if (!framed(center, 6.35)) return -1;
  const circle = members.filter(
    (m) =>
      guest(m.id) &&
      m.mode !== "sleep" &&
      !m.bare &&
      m.level === 0 &&
      distance(m, center) < 6.6 &&
      framed(m, 6.55),
  );
  return circle.length >= 3 ? 2 : -1;
}
export function evacuate(r: Round, reason: "alarm" | "power" | "call") {
  const n = r.night;
  if (reason === "alarm") {
    n.exposed = true;
    if (!n.guards.includes(14)) n.guards.push(14);
  }
  if (reason === "power") n.dark = true;
  if (!n.sail) {
    n.sail = r.time + 360;
    n.blackout = reason === "power";

    r.noise({ x: 94, z: -22, level: 0 }, "assembly", 0);
    r.sim.trail.length = 0;
    // The alarm report and the engine start override this first sweep.
    const [x, , z] = reason === "power" ? waypoints.power : waypoints.signal;
    r.sim.enemy.seek({ x, z, level: 0 }, "inspect");
    for (const p of r.people) {
      p.alarm = 0;
      p.guarding = p.guardHeld = false;
      p.scrutiny = {};
      p.compromised = false;
      p.recognized = [];
    }
    for (const m of r.household.list) {
      cancel(m);
      m.doubt = 0;
      m.target = -1;
      m.investigate = 0;
      m.path = [];
      m.until = Math.min(m.until, r.time + 4);
    }
  }
}
export const waypoints: Record<string, [number, number, number, number?]> = {
  ...stations,
  helm: [6.3, 2.14, 162.29],
  power: [81.16, 6.62, 24.49],
  trip: [-7, 2.38, -35, -1],
  silk: [84.56, 6.32, -10.07],
  signal: [170, 2.51, 21.82],
  ramp: [189.85, 2.14, 20],
  jig: [23.06, 2.49, 128.26],
  v0: [22.46, 2.65, 128.12],
  v1: [23.06, 2.65, 128.12],
  v2: [23.66, 2.65, 128.12],
  supper: [9.77, 6.38, 3.15],
  music: [-26.84, 6.37, 2.78],
  log: [4.19, 15.65, 7, 2],
  screen: [12.79, 16.12, 2.64, 2],
};
export function operation(
  key: string,
  p: Survivor,
  n: Night,
  t: number,
): Choice | undefined {
  const id = "@" + key,
    hold = (hold: string, seconds = 1.1) => ({ id, hold, seconds }),
    read = (description: string) => ({ id, hold: "Inspect", description });
  if (key.startsWith("lens")) {
    if (!n.sail && !(n.mounted & (1 << Number(key.slice(4)))))
      return hold("Place camera", 1.35);
    return;
  }
  switch (key) {
    case "bug":
      return !n.sail && !n.bug ? hold("Plant bug", 3) : undefined;
    case "phone":
      return { id, tap: "Use telephone" };
    case "beacon":
      return n.planted || (n.sail && t >= n.sail)
        ? undefined
        : p.slots.includes("diversion")
          ? hold("Place lighthouse case", 2)
          : read("The missing case is in the basement property office.");
    case "rescue":
      return n.rescue && t >= n.rescue && t < n.rescue + 180 && !n.departed
        ? { id, tap: "Board helicopter" }
        : undefined;
    case "supper":
      return { id, tap: p.dining ? "Stand up" : "Take a place at supper" };
    case "music":
      return { id, tap: p.seated ? "Stand up" : "Sit at piano" };
    case "log":
      return read(
        "XIII · discharged without a name. The doctor prepares the mask in the east ward. The host poses by the upstairs mirror.",
      );
    case "screen":
      return read("If the power fails, evacuation begins.");
    case "power":
    case "trip":
      return !n.dark
        ? hold(n.sail ? "Cut the lights" : "Cut power · end gathering", 2)
        : read("The island feed is dead.");
    case "silk":
      return p.robe >= 0
        ? hold("Return disguise")
        : n.silk
          ? hold("Borrow guest silk")
          : undefined;
    case "signal":
      return read(
        "Masked guests only. Last launch six minutes after the siren.",
      );
    case "ramp":
      if (n.sail && t >= n.sail) return;
      if (!guest(p.robe)) return read("Only masked guests can join the line.");
      if (!n.sail)
        return p.compromised || p.alarm
          ? read("They know this disguise.")
          : hold("Slip aboard", 2.5);
      if (
        !n.clear[0] ||
        !n.clear[1] ||
        (n.exposed && (!n.clear[2] || n.drawn[1] === p.id))
      )
        return read("The gangway is under watch.");
      return hold("Board the yacht", 1.1);
    case "helm":
      if (n.launched) return;
      if (n.engine === "idle")
        return complete(n) || n.sail
          ? { id, tap: "Escape" }
          : read("Finish the assignment first.");
      if (n.engine === "broken")
        return read(
          "Cooling pump split. Find a spare at the motor pool and test it in the boatworks.",
        );
      if (n.engine === "tested")
        return p.slots.includes("pump")
          ? hold("Install pump and start engine", 2)
          : read("Bring the tested pump here from the boatworks.");
      if (n.engine === "starting")
        return t >= n.primed
          ? hold("Board launch", 0.65)
          : read("Wait for the pump to prime. The engine is loud.");
      if (n.engine === "bench" || n.engine === "ready")
        return read("The pump is still on the boatworks bench.");
      break;
    case "jig":
      if (n.engine === "ready")
        return p.slots.includes("")
          ? { id, tap: "Take tested pump" }
          : read("Drop an item to carry the pump.");
      if (n.engine !== "bench")
        return n.engine === "broken" && p.slots.includes("pump")
          ? hold("Fit pump to testing rig")
          : read(
              "Cooling rig · fit the spare from the garage. Match the arrows engraved under the three valves.",
            );
      break;
    default:
      if (key.startsWith("v") && n.engine === "bench") {
        const i = +key[1];
        return {
          id,
          tap: "Turn " + valveNames[i] + " " + arrows[n.valves[i]],
          hold: "Test flow",
          seconds: 0.6,
        };
      }
  }
}
export function interact(r: Round, p: Survivor, a: Intent) {
  const key = a.id!.slice(1),
    pos = waypoints[key],
    n = r.night,
    t = r.time;
  if (
    !Array.isArray(pos) ||
    distance(p, { x: pos[0], z: pos[2] }) > 3 ||
    p.level !== (pos[3] ?? 0)
  )
    return;
  const c = operation(key, p, n, t);
  const verb = a.kind === "hold" ? c?.hold : c?.tap;
  if (!verb || verb === "Inspect" || (a.verb && verb !== a.verb)) return;
  if (key.startsWith("lens")) {
    n.mounted |= 1 << Number(key.slice(4));
    r.household.witness(r, p);
  }
  r.gesture(p, "action");
  r.noise(p, "click", 4);
  switch (key) {
    case "rescue":
      p.status = "airlift";
      p.light = false;
      p.epoch++;
      p.drag = -1;
      for (const k of p.slots) if (k) r.scatter(p, k);
      p.slots.fill("");
      break;
    case "bug":
      n.bug = true;
      r.household.witness(r, p);
      break;
    case "beacon":
      n.planted = true;
      p.slots[p.slots.indexOf("diversion")] = "";
      break;
    case "supper":
    case "music":
      if (!p.seated && key === "supper") {
        // Use the walkable strip immediately behind the chair for navigation.
        const place = { x: 9.77, z: 2.4, level: 0 };
        if (p.drag >= 0 || !r.sim.world.clear(p, place)) return;
      }
      if (
        !p.seated &&
        r.people.some(
          (q) => q.online && q.seated && q.dining === (key === "supper"),
        )
      )
        return;
      p.seated = !p.seated;
      p.dining = p.seated && key === "supper";
      if (p.dining) {
        p.x = 9.77;
        p.z = 2.4;
        p.crouch = p.lift = 0;
        p.epoch++;
      }
      p.guarding = false;
      p.light = false;
      p.speed = 0;
      p.aim = false;
      break;
    case "power":
    case "trip":
      evacuate(r, "power");
      r.noise(p, "metal", 33);
      break;
    case "silk":
      if (p.robe >= 0) r.household.returnRobe(p);
      else {
        n.silk--;
        p.robe = 36;
      }
      if (!n.sail) {
        changeCover(r, p);
        r.household.witness(r, p);
      }
      break;
    case "signal":
      return;
    case "ramp":
      if (!n.sail) evacuate(r, "call");
      p.status = "yacht";
      p.light = false;
      p.epoch++;
      p.drag = -1;
      for (const k of p.slots) if (k) r.scatter({ ...p, x: 168, z: 20 }, k);
      p.slots.fill("");
      break;
    case "jig":
      if (n.engine === "ready") collectPump(p, n);
      else {
        p.slots[p.slots.indexOf("pump")] = "";
        n.engine = "bench";
      }
      break;
    case "v0":
    case "v1":
    case "v2":
      if (a.kind === "tap") {
        const i = +key[1];
        n.valves[i] = (n.valves[i] + 1) % 4;
      } else if (flow(n) === 3) {
        collectPump(p, n);
        r.noise(p, "music", 6);
      } else {
        n.warned = t + 4;
        r.noise(p, "metal", 27);
      }
      break;
    case "helm":
      if (n.engine === "idle") {
        n.engine = "broken";
        r.noise(p, "stall", 34);
      } else if (n.engine === "tested") {
        p.slots[p.slots.indexOf("pump")] = "";
        evacuate(r, "call");
        n.engine = "starting";
        n.primed = t + 26;
        r.noise(p, "motor", 300);
        r.sim.enemy.seek(p, "inspect");
      } else if (n.engine === "starting") {
        n.castOff ||= t + 22;
        p.status = "launch";
        p.light = false;
        p.epoch++;
        p.drag = -1;
      }
      break;
  }
}
function collectPump(p: Survivor, n: Night) {
  const empty = p.slots.indexOf("");
  if (empty === -1) {
    n.engine = "ready";
    return;
  }
  p.slots[empty] = "pump";
  p.selected = empty;
  n.engine = "tested";
}
export function nightTick(r: Round) {
  const n = r.night,
    t = r.time;
  if (!n.launched && n.castOff && t >= n.castOff) {
    n.launched = true;
    for (const p of r.people) {
      if (
        !safe(p) &&
        p.level === 0 &&
        p.x > 4 &&
        p.x < 7.6 &&
        Math.abs(p.z - 163.4) < 1.5
      ) {
        p.x = 7.92;
        p.epoch++;
      }
    }
  }
  if (
    !n.clue &&
    !n.planted &&
    r.people.some(
      (p) =>
        p.online &&
        (p.slots.includes("diversion") ||
          (p.level === -1 && distance(p, { x: 4.15, z: -34.66 }) < 2.6) ||
          (p.level === 3 && distance(p, { x: -94.26, z: -120.46 }) < 6)),
    )
  )
    n.clue = true;
  if (n.sail && t < n.sail && n.planted && !n.blast && t >= n.sail - 180) {
    n.blast = t;
    r.noise({ x: -98, z: -114, level: 3 }, "blast", 0);
  }
  if (n.sail && !n.ending) {
    const left = n.sail - t;
    if ([30, 0].some((at) => left <= at && left > at - 1 / 60))
      r.noise({ x: 185, z: 20 }, "horn", 0);
  }
  if (n.engine === "starting" && t < n.primed && Math.floor(t * 60) % 180 === 0)
    r.noise({ x: 7, z: 162, level: 0 }, "motor", 300);
}

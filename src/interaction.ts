import {
  amount,
  bed,
  leaves,
  locker,
  lock,
  type Fittings,
} from "./fittings.ts";
import { operation, waypoints, type Night } from "./departure.ts";
import type { Survivor } from "./round.ts";
import { items, displayed, type Drops } from "./items.ts";
import { distance, type World, type Point } from "./world.ts";
import {
  type Member,
  memberVerb,
  hook,
  rail,
  roles,
  watcher,
} from "./household.ts";
export type Choice = {
  id: string;
  tap?: string;
  hold?: string;
  seconds?: number;
  description?: string;
};
export function choices(
  id: string,
  p: Survivor,
  fit: Fittings,
  drops: Drops,
  crew: Survivor[],
): Choice {
  const held = p.slots[p.selected];
  if (p.hidden) return { id, tap: "Step out" };
  if (p.status === "caged") return { id, tap: "Rattle bars" };
  if (id.startsWith("p")) {
    const q = crew.find((v) => v.id === +id.slice(1));
    if (q?.status === "down")
      return {
        id,
        tap: p.drag === q.id ? "Release" : "Drag",
        hold: held === "kit" ? "Revive" : undefined,
        seconds: 2.5,
      };
    if (q?.status === "grab" || q?.status === "taken")
      return { id, hold: "Pull free", seconds: 1.15 };
    if (q && q.health < 100 && held === "bandage")
      return { id, hold: "Dress wounds", seconds: 1.3 };
    return { id };
  }
  if (id.startsWith("i")) {
    const d = drops[id];
    if (!d || !items[d.kind]) return { id };
    const [name, description] = items[d.kind];
    return {
      id,
      tap: p.slots.includes("") ? "Take " + name : "Hands full",
      hold: "Inspect",
      description,
    };
  }
  const f = fit.list[+id];
  if (!f) return { id };
  const c = fit.changes[id],
    open = c?.open;
  const required = lock(f);
  if (required && !c?.forced) {
    const force = required === "ward" && held === "bar";
    const appropriate = held === required || force;
    if (!appropriate)
      return {
        id,
        hold: "Inspect",
        description: (
          {
            bar: "Nailed shut. A pry bar should lift the boards.",
            driver: "A service shutter on slotted screws.",
            staff: "Green paint on the lock. A staff entrance.",
            cutters:
              "A woven section. The strands would give way to wire cutters.",
            ward: "A red latch. A ward key would be quiet. A pry bar would be quick.",
          } as Record<string, string>
        )[required],
      };
    return {
      id,
      hold: force
        ? "Force grille"
        : (
            {
              bar: "Pry boards",
              driver: "Remove shutter",
              cutters: "Cut fence",
              staff: "Unlock",
              ward: "Unlock cell",
            } as Record<string, string>
          )[required],
      seconds: force ? 2.45 : required === "cutters" ? 1.65 : 1.1,
    };
  }
  if (f.kind === "wire") return { id };
  if (f.kind === "booth" || f.kind === "linen")
    return {
      id,
      hold: f.kind === "linen" ? "Hide between sheets" : "Hide in confessional",
      seconds: 0.6,
    };
  if (f.kind === "window")
    return c?.forced
      ? {
          id,
          hold: "Inspect",
          description: "Broken glass. Face the sill and press Space to vault.",
        }
      : {
          tap: "Break glass",
          id,
          hold: "Inspect",
          description:
            "Strike the pane or sprint and vault through it. Flying glass will cut you.",
        };
  if (c?.wedge) return { id, tap: "Pull doorstop" };
  if (bed(f))
    return p.drag >= 0 && f.kind === "clinic"
      ? { id, hold: "Resuscitate", seconds: 2.25 }
      : { id, tap: "Hide beneath bed" };
  if (locker(f))
    return {
      id,
      tap: open ? "Close" : "Open",
      hold: "Hide inside",
      seconds: 0.6,
    };
  if (f.kind === "door" && !open && held === "wedge")
    return { id, tap: "Open", hold: "Jam door", seconds: 0.8 };
  const description =
    f.kind === "door"
      ? "The hinges are dry. Crouch before opening to keep it quiet."
      : f.kind === "cage"
        ? "The lock has given way."
        : "There are scrape marks along the inside.";
  return { id, tap: open ? "Close" : "Open", hold: "Inspect", description };
}
// Project interaction volumes onto the aim line. Stop before the target's
// own collision shell so a closed door can still be opened from either side.
export function focus(
  p: Survivor,
  w: World,
  fit: Fittings,
  drops: Drops,
  crew: Survivor[],
  t: number,
  members: Member[] = [],
  spareAvailable = true,
  fittedAvailable = true,
  night?: Night,
) {
  if (p.seated) return { id: p.dining ? "@supper" : "@music", tap: "Stand up" };
  if (p.hidden || p.status === "caged")
    return choices(p.hidden || p.cell, p, fit, drops, crew);
  if (p.status !== "free") return;
  let best = Infinity,
    choice: Choice | undefined;
  const x = Math.sin(p.yaw),
    z = -Math.cos(p.yaw),
    a = Math.sin(p.pitch),
    b = Math.cos(p.pitch);
  const y = w.height(p) + 1.64 - 0.6 * p.crouch + p.lift;
  function check(
    id: string,
    q: Point,
    h: number,
    r: number,
    v: number,
    priority = 0,
    option?: Choice,
  ) {
    const dx = q.x - p.x,
      dz = q.z - p.z,
      dy = h - y;
    const forward = dx * x + dz * z,
      depth = forward * b + dy * a;
    if (depth < 0.02 || depth > 2.65 || distance(p, q) > 2.58) return;
    const error = Math.hypot((dx * z - dz * x) / r, (dy * b - forward * a) / v);
    const score = error + 0.16 * depth + priority;
    if (error > 1 || score >= best) return;
    const len = distance(p, q),
      k = Math.max(0, 1 - Math.min(0.45, r) / len);
    if (!w.clear(p, { x: p.x + dx * k, z: p.z + dz * k, level: p.level }))
      return;
    const c = option ?? choices(id, p, fit, drops, crew);
    if (!c.hold && !c.tap) return;
    choice = c;
    best = score;
  }
  if (night)
    for (const [key, [x, h, z, l = 0]] of Object.entries(waypoints)) {
      if (l !== p.level || Math.hypot(p.x - x, p.z - z) > 2.7) continue;
      const option = operation(key, p, night, t);
      if (option)
        check(
          option.id,
          { x, z, level: l },
          h,
          key.startsWith("v") ? 0.29 : 0.72,
          key.startsWith("v") ? 0.43 : 0.79,
          -0.56,
          option,
        );
    }
  for (const [id, d] of Object.entries(drops)) {
    if (!d || d.level !== p.level || distance(d, p) > 2.7) continue;
    const q = displayed(d, fit, t);
    if (q) check(id, q, q.y + 0.075, 0.32, 0.28, -0.85);
  }
  for (const m of members) {
    if (m.level !== p.level || distance(p, m) > 2.7) continue;
    const id = "n" + m.id,
      sleep = m.mode === "sleep",
      verb = memberVerb(p, m);
    if (
      !verb &&
      (m.intent === "aim" || m.intent === "wind" || m.intent === "fire")
    )
      continue;
    check(
      id,
      m,
      w.height(m) + (sleep ? 0.28 : 1.04),
      0.5,
      sleep ? 0.35 : 0.9,
      -0.35,
      {
        id,
        hold: verb ?? "Inspect",
        seconds: verb ? 1.12 : 0.53,
        description: watcher(m.id)
          ? "The " +
            roles[m.id] +
            ". A direct look makes them retreat, even in a mask."
          : sleep
            ? "Breathing very slowly."
            : "The " +
              roles[m.id] +
              ". The music box from the net hut might work if they’re alone.",
      },
    );
  }
  if (p.level === 1 && (p.robe >= 0 || fittedAvailable))
    check("rail", rail, 11.43, 0.44, 0.84, -0.25, {
      id: "rail",
      hold: p.robe >= 0 ? "Return robe" : "Wear guest silk",
      seconds: 1.05,
    });
  if (p.level === 0 && (p.robe >= 0 || spareAvailable))
    check("hanger", hook, 6.44, 0.44, 0.84, -0.25, {
      id: "hanger",
      hold: p.robe >= 0 ? "Return robe" : "Wear patched robe",
      seconds: 1.05,
    });
  for (const q of crew)
    if (q.online && q.id !== p.id && !q.hidden && p.level === q.level)
      check(
        "p" + q.id,
        q,
        w.height(q) + (q.status === "down" ? 0.26 : 1),
        0.62,
        0.82,
        -0.4,
      );
  for (const { id, f } of fit.near(p, 3.8)) {
    const c = fit.changes[id];
    if (f.kind === "door" || locker(f)) {
      for (const l of leaves(f, c, t))
        check(id, l, f.y + 1.36, l.w * 0.54 + 0.1, 1.39);
      if (c?.open) check(id, f, f.y + 1.26, f.w / 2, 1.22, 0.42);
    } else if (f.kind === "drawer")
      check(
        id,
        {
          ...f,
          x: f.x + (f.side ? f.s * 0.49 * amount(c, t) : 0),
          z: f.z + (f.side ? 0 : f.s * 0.49 * amount(c, t)),
        },
        f.y + 0.12,
        0.38,
        0.16,
      );
    else if (bed(f)) check(id, f, f.y + 0.47, 1.26, 0.78);
    else check(id, f, f.y + 1.13, f.w / 2 + 0.1, 1.24);
  }
  if (p.drag >= 0 && choice?.hold !== "Resuscitate")
    return choices("p" + p.drag, p, fit, drops, crew);
  return choice;
}

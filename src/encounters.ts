import type { Round, Survivor } from "./round.ts";
import type { Worker } from "./household.ts";
import { angle, wrap } from "./simulation.ts";
import { distance } from "./world.ts";
import { security, tool, watcher } from "./etiquette.ts";
import { cancel, discover } from "./incidents.ts";

export function sleep(r: Round, m: Worker, seconds: number) {
  cancel(m);
  m.mode = "sleep";
  m.intent = "fall";
  m.attack = r.time + 1.06;
  m.speed = 0;
  m.until = r.time + seconds;
  m.path = [];
  m.investigate = 0;
  m.target = -1;
  m.doubt = 0;
  m.hits = 0;
  if (m.id === 0) m.trained = true;
  for (const p of r.people) delete p.scrutiny[m.id];
}

export function strike(r: Round, p: Survivor) {
  const t = r.time;
  if (t < p.hitAt || p.seated || p.aim || p.drag >= 0 || t < p.stagger) return;
  p.guarding = false;
  const heavy = tool(p.slots[p.selected]);
  p.combo = p.hitAt > 0 && t - p.hitAt < 0.55 && !heavy ? (p.combo + 1) % 3 : 0;
  p.hitAt = t + (heavy ? 0.56 : p.combo === 2 ? 0.89 : 0.69);
  r.gesture(p, heavy ? "swing" : "strike");
  p.gestureEnd = p.hitAt;
  p.contactAt = t + (heavy ? 0.22 : 0.26);
  p.swingStart = t;
}
export function impact(r: Round, p: Survivor) {
  const t = r.time;
  if (!p.contactAt || t < p.contactAt) return;
  p.contactAt = 0;
  if (
    p.status !== "free" ||
    p.hidden ||
    p.seated ||
    p.aim ||
    !["strike", "swing"].includes(p.gesture)
  )
    return;
  const heavy = p.gesture === "swing" && tool(p.slots[p.selected]);

  const h = r.household;
  const m = h.list
    .filter(
      (n) =>
        !n.gone &&
        n.mode !== "sleep" &&
        n.level === p.level &&
        distance(n, p) < (heavy ? 2.36 : 2.06) &&
        Math.abs(wrap(angle(p, n) - p.yaw)) < 0.96 &&
        r.sim.world.clear(p, n),
    )
    .sort((a, b) => distance(a, p) - distance(b, p))[0];
  if (!m) {
    // Even a miss in full view can blow cover.
    if (!r.night.sail)
      for (const n of h.list) {
        if (
          n.gone ||
          n.mode === "sleep" ||
          !h.sees(n, p, r.sim.world, heavy ? 8 : 5)
        )
          continue;
        const value = (p.scrutiny[n.id] ?? 0) + (heavy ? 0.75 : 0.5);
        if (value >= 1) discover(r, n, p);
        else p.scrutiny[n.id] = value;
      }
    r.noise(p, "cloth", 3);
    return;
  }
  if (watcher(m.id)) {
    discover(r, m, p);
    m.escape = t + 2.6;
    m.fleeYaw = angle(p, m);
    r.noise(m, "warning", 0);
    return;
  }
  const ambush =
    p.crouch > 0.5 &&
    !m.incident &&
    m.rival < 0 &&
    Math.abs(wrap(angle(m, p) - m.yaw)) > 2;
  const force = ambush ? 6 : heavy ? 2.5 : 1;
  m.hits = (t - m.hurt > 5 ? 0 : m.hits) + force;
  m.hurt = t;
  m.mode = "look";
  m.speed = 0;
  m.attack = 0;
  m.cooldown = t + (heavy ? 0.61 : 0.36);
  if (m.hits >= (security(m.id) ? 6 : m.id === 0 ? 3 : 4)) {
    sleep(r, m, m.id === 0 ? 135 : 68);
  } else {
    m.yaw = angle(m, p);
    discover(r, m, p);
    m.intent = "flinch";
  }
  h.witness(r, p);
  r.noise(p, heavy ? "impact" : "thud", heavy ? 19 : 10, p.id);
}

// Combat plays out in simulation time so a delayed frame never awards
// several hits at once. A strike is interruptible until the final beat.
export function confront(
  r: Round,
  m: Worker,
  p: Survivor,
  dt: number,
  porter: boolean,
) {
  const t = r.time,
    w = r.sim.world,
    d = distance(m, p),
    a = angle(m, p);
  m.yaw = a;
  m.path = [];
  const ranged = security(m.id) && d > 3.1;
  if (m.attack && m.ranged !== ranged) {
    m.attack = 0;
    m.cooldown = t + 0.24;
  }
  if (!ranged && d > 1.36) {
    m.mode = "walk";
    m.speed = porter ? 3.6 : 4.08;
    m.intent = undefined;
    m.attack = 0;
    w.move(m, Math.sin(a) * dt * m.speed, -Math.cos(a) * dt * m.speed);
    return;
  }
  m.mode = "look";
  if (t < m.cooldown) {
    if (m.intent !== "fire" || m.cooldown - t < 1.78) m.intent = undefined;
    return;
  }
  if (!m.attack) {
    m.attack = t + (ranged ? 1.27 : porter ? 1.22 : 0.67);
    m.ranged = ranged;
    m.mark = { x: p.x, z: p.z };
    r.noise(m, ranged ? "warning" : "breath", 0);
  }
  m.intent = ranged ? "aim" : "wind";
  if (t < m.attack) return;
  m.attack = 0;
  m.cooldown = t + (porter ? 0.69 : ranged ? 2 : 0.71);
  const block =
    p.guarding && Math.abs(wrap(angle(p, m) - p.yaw)) < 1.28 && !ranged;
  const parry = block && t - p.guardAt < 0.34;
  if (ranged) {
    m.intent = "fire";
    r.noise(m, "shot", 44);
    if (distance(p, m.mark) > 1.35 || !w.clear(m, p)) return;
  } else {
    m.intent = undefined;
    if (!w.clear(m, p, true)) return;
    if (parry) {
      m.hurt = t;
      m.cooldown = t + 1.4;
      m.intent = "flinch";
      p.hitAt = t;
      r.noise(p, "parry", 7, p.id);
      return;
    }
    r.noise(p, block ? "block" : "thud", 10, p.id);
  }
  if (p.immune > t) return;
  const damage = ranged ? 23 : porter ? 5 : security(m.id) ? 13 : 9;
  p.health = Math.max(
    porter ? Math.min(50, p.health) : 0,
    p.health - (block ? 2 : damage),
  );
  p.stagger = t + (block ? 0.05 : 0.22);
  p.immune = t + 0.46;
  if (!p.health) {
    p.status = "down";
    p.epoch++;
    p.speed = 0;
    p.drag = -1;
    p.seated = p.dining = p.guarding = p.light = p.aim = false;
    for (const k of p.slots) if (k) r.scatter(p, k);
    p.slots.fill("");
    r.household.returnRobe(p);
  }
}

import type { Round, Survivor } from "./round.ts";
import type { Worker } from "./household.ts";
import { identity, fighter, senior, watcher, security } from "./etiquette.ts";
import { distance } from "./world.ts";
import { angle } from "./simulation.ts";
import { evacuate } from "./departure.ts";

// Remember the outfit at the incident, never an evolving pointer to its wearer.
function remember(m: Worker, p: Survivor) {
  m.known.add(identity(p));
  if (!p.recognized.includes(m.id)) p.recognized.push(m.id);
  p.compromised = true;
}
export function changeCover(r: Round, p: Survivor) {
  if (p.attire === p.robe) return;
  p.attire = p.robe;
  p.scrutiny = {};
  p.alarm = 0;
  p.recognized = [];
  for (const m of r.household.list) {
    if (m.known.has(identity(p))) p.recognized.push(m.id);
    if (m.target === p.id) {
      m.target = -1;
      m.doubt = 0;
    }
    if (m.rival === p.id) {
      m.rival = -1;
      m.attack = 0;
      m.intent = undefined;
      if (!m.incident)
        r.household.inspect(
          m,
          m.contact ?? { x: m.x, z: m.z, level: m.level },
          r.time + 4,
        );
      m.contact = undefined;
    }
  }
  p.compromised = p.recognized.length > 0;
}
export function discover(r: Round, m: Worker, p: Survivor) {
  if (
    r.night.sail ||
    m.gone ||
    m.mode === "sleep" ||
    (m.id === 0 && !m.trained)
  )
    return;
  changeCover(r, p);
  remember(m, p);
  if (m.incident) return;
  const at = { x: p.x, z: p.z, level: p.level };
  delete p.scrutiny[m.id];
  m.incident = {
    person: p.id,
    token: identity(p),
    at,
    recipient: -1,
    signal: 0,
    repath: 0,
    started: r.time,
  };
  m.target = -1;
  m.doubt = 0;
  m.path = [];
  m.investigate = 0;
  m.until = 0;
  if (fighter(m.id)) m.rival = p.id;
  m.mode = "look";
  m.intent = senior(m.id) ? "signal" : "run";
  r.noise(m, senior(m.id) ? "warning" : "cry", 0);
}
export function cancel(m: Worker) {
  m.incident = undefined;
  m.intent = undefined;
  m.contact = undefined;
  m.rival = -1;
  m.attack = 0;
}
function deliver(r: Round, m: Worker) {
  const job = m.incident!,
    h = r.household;
  const person = r.people.find((q) => q.id === job.person);
  const same = person && identity(person) === job.token;
  const repeat = h.list.some(
    (n) => watcher(n.id) && n !== m && n.known.has(job.token),
  );
  for (const n of h.list)
    if (watcher(n.id)) {
      n.known.add(job.token);
      if (same) remember(n, person);
    }
  if (same && person.status === "free" && !person.alarm) {
    person.alarm = r.time + (repeat ? 22 : 42);
    h.lastSight.set(person.id, job.at);
  }
  // A responding guard only gets a place to investigate. The uniform is
  // remembered by the eyewitnesses and Watchers, not by the whole building.
  const guard = h.list
    .filter(
      (n) =>
        security(n.id) &&
        n !== m &&
        !n.gone &&
        !n.incident &&
        n.mode !== "sleep" &&
        n.level === job.at.level,
    )
    .sort((a, b) => distance(a, job.at) - distance(b, job.at))[0];
  if (guard && distance(guard, job.at) < 48)
    h.inspect(guard, job.at, r.time + 15);
  r.noise(m, "bell", 0);
  if (person) delete person.scrutiny[m.id];
  m.incident = undefined;
  m.intent = undefined;
  m.investigate = 0;
  m.path = [];
  m.until = 0;
  m.mode = "work";
}
export function updateIncidents(r: Round) {
  if (r.night.sail) return;
  for (const p of r.people) {
    changeCover(r, p);
    if (p.alarm && r.time >= p.alarm && p.online && p.status === "free") {
      evacuate(r, "alarm");
      r.sim.enemy.seek(
        r.household.lastSight.get(p.id) ?? { x: 0, z: 6, level: 0 },
        "inspect",
      );
      return;
    }
  }
}
// Return true while stopped to pass the message. Otherwise the shared
// doorway and stair walker follows the recipient's last observed position.
export function relay(r: Round, m: Worker) {
  const job = m.incident;
  if (!job) return false;
  const t = r.time,
    h = r.household,
    w = r.sim.world;
  const canReceive = (n: Worker) =>
    n !== m && senior(n.id) && !n.gone && n.mode !== "sleep";
  if (!senior(m.id)) {
    const subject = r.people.find((p) => p.id === job.person);
    if (
      m.rival >= 0 &&
      subject &&
      subject.online &&
      subject.level === m.level &&
      subject.status === "free" &&
      !subject.hidden &&
      distance(m, subject) < 5 &&
      t - job.started < 4 &&
      w.clear(m, subject)
    )
      return false;
    m.rival = -1;
    m.attack = 0;
    let receiver = h.list[job.recipient];
    if (!receiver || !canReceive(receiver) || m.stuck > 2.65) {
      const rank = (n: Worker) =>
        distance(m, n) +
        Math.abs(m.level - n.level) * 26 +
        (n === receiver ? 40 : 0);
      receiver = h.list.filter(canReceive).sort((a, b) => rank(a) - rank(b))[0];
      job.recipient = receiver?.id ?? -1;
      job.repath = 0;
    }
    if (
      !receiver ||
      receiver.level !== m.level ||
      distance(m, receiver) > 3.4 ||
      !w.clear(m, receiver)
    ) {
      job.signal = 0;
      m.intent = "run";
      if (!receiver) return true;
      if (
        !m.investigate ||
        (t >= job.repath && distance(receiver, m.goal) > 1.65) ||
        m.goal.level !== receiver.level
      ) {
        h.inspect(m, receiver, t + 25);
        job.repath = t + 1.25;
      }
      return false;
    }
    m.yaw = angle(m, receiver);
    if (!receiver.incident && receiver.speed > 0) {
      receiver.until = t + 0.45;
      receiver.speed = 0;
    }
  }
  if (!job.signal)
    job.signal = t + (senior(m.id) ? (security(m.id) ? 3.6 : 2.4) : 1.1);
  if (t >= job.signal) {
    deliver(r, m);
    return false;
  }
  if (!security(m.id) || m.rival < 0) m.intent = "signal";
  m.mode = "call";
  return !watcher(m.id) && !security(m.id);
}

import type { Round, Survivor } from "./round.ts";
import type { Worker } from "./household.ts";
import { angle } from "./simulation.ts";
import { distance, smooth } from "./world.ts";
import { pad, stations } from "./assignment.ts";
import { watcher } from "./etiquette.ts";

export function dial(r: Round, p: Survivor, value: string) {
  const [x, , z, level] = stations.phone;
  if (
    typeof value !== "string" ||
    !/^\d{1,32}$/.test(value) ||
    p.level !== level ||
    distance(p, { x, z }) > 3 ||
    r.time < p.callEnd
  )
    return;
  const n = r.night;
  p.callEnd = r.time + 6.6;
  p.reply =
    value !== "911"
      ? "busy"
      : !n.sail
        ? "mistake"
        : r.people.filter((q) => q.online).length === 1
          ? "alone"
          : "crew";
  if (n.departed) p.reply = "busy";
  if (value === "911" && n.sail && !n.rescue) {
    n.rescue = r.time + 480;
    r.noise(p, "ring", 30);
  }
}
type Stop = [number, number, number?, number?];
const active = (p: Survivor) => p.online && p.status === "free" && !p.hidden;
// At the boarding post one scout follows a sighting back down the pier.
// The extra inspector shadows a separate decoy and watches the approach again if they leave.
export function duty(r: Round, m: Worker): Stop | undefined {
  const n = r.night,
    t = r.time,
    w = r.sim.world,
    id = m.id;
  const index = n.guards.indexOf(id);
  if (index >= 0 && t < n.sail) {
    const home: Stop = [185 + index * 0.8, 19.1 + index, 0, -1.57];
    if (index === 1) {
      n.clear[1] = !!n.blast && m.x < 179;
      return n.blast ? [133, 12, 0, -1.57] : home;
    }
    const j = index === 0 ? 0 : 1;
    const candidates = r.people.filter(
      (p) =>
        active(p) &&
        p.level === 0 &&
        p.x > 158 &&
        p.x < 182 &&
        Math.abs(p.z - 20) < 4 &&
        distance(m, p) < 25 &&
        w.clear(m, p),
    );
    const subject =
      candidates.find((p) => p.id === n.drawn[j]) ??
      candidates.find((p) => j === 0 || p.id !== n.drawn[0]) ??
      candidates[0];
    if (j === 0) {
      if (t >= n.sweepEnd && subject && m.x > 180) {
        n.drawn[0] = subject.id;
        n.sweepEnd = t + 31;
        r.noise(m, "warning", 0);
      }
      if (t < n.sweepEnd) {
        n.clear[0] = m.x < 179;
        // Trail the sighting toward shore, then sweep the pier to the last crates.
        if (subject && subject.id === n.drawn[0] && subject.x < m.x)
          n.lastPierX = Math.max(165, Math.min(177, Math.round(subject.x)));
        return [t < n.sweepEnd - 22 ? n.lastPierX : 165, 18.55, 0, -1.57];
      }
    } else if (subject) {
      n.drawn[1] = subject.id;
      n.clear[2] = m.x < 179 && subject.x < 178;
      return [
        Math.max(165, Math.min(181, Math.round(subject.x) + 1)),
        21.2,
        0,
        -1.57,
      ];
    }
    n.clear[index] = false;
    n.drawn[j] = -1;
    return home;
  }
  if (!n.rescue || n.departed) return [144 + (id % 4) * 3, 15 + (id % 3)];
  const target = r.people
    .filter(
      (p) =>
        active(p) &&
        p.level === m.level &&
        distance(m, p) < 24 &&
        w.clear(m, p),
    )
    .sort((a, b) => distance(m, a) - distance(m, b))[0];
  if (target && m.challenge < t) {
    m.challenge = t + 5;
    r.noise(m, "warning", 120, -1, target);
  }
  const tour: Stop[] = [
    [0, 21],
    [59, -4],
    [101, -84],
    [6, 112],
    [-35, 34],
    [1, 1],
    [85, 5],
  ];
  if (t >= n.rescue - 34)
    return [-48 + Math.sin(id * 4) * 4, 15 + Math.cos(id * 4) * 4];
  return tour[(Math.floor(t / 48) + id) % tour.length];
}
export function responding(r: Round, id: number) {
  return (
    !!r.night.rescue &&
    !r.night.departed &&
    (watcher(id) || (id >= 23 && id <= 26 && r.time >= r.night.rescue - 50))
  );
}
export function emergency(r: Round) {
  const n = r.night,
    t = r.time,
    k = r.sim.enemy;
  if (!n.rescue || n.departed) return;
  const elapsed = t - n.rescue;
  if (
    elapsed >= 180 ||
    r.people.filter((p) => p.online).every((p) => p.status === "airlift")
  ) {
    n.departed = t;
    r.noise(pad, "horn", 0);
    return;
  }
  const busy = r.people.some(
    (p) => p.status === "grab" || p.status === "taken",
  );
  // Periodic sweeps of the reporting station, then the noise of the aircraft.
  if (!busy && k.mode !== "chase" && t >= n.sweep) {
    n.sweep = t + (elapsed < -50 ? 69 : 8);
    const leads = [
      { x: 109, z: -91, level: 0 },
      { x: 0, z: 16, level: 0 },
      { x: 28, z: 101, level: 0 },
      { x: 74, z: -17, level: 0 },
    ];
    k.seek(
      elapsed < -50
        ? leads[Math.floor((elapsed + 480) / 69) % 4]
        : { ...pad, x: -45 },
      "inspect",
    );
  }
  if (elapsed < -50) return;
  for (const m of r.household.list) {
    if (m.id < 23 || m.id > 26 || !m.gone) continue;
    Object.assign(m, {
      gone: false,
      x: 89 + (m.id - 23) * 2,
      z: -12,
      level: 0,
      appointment: "",
      path: [],
      mode: "walk",
      until: 0,
      bare: false,
    });
  }
  if (elapsed < 0) return;
  if (!n.squad.length) {
    r.noise(pad, "horn", 0);
    // Keep anyone waiting under the skids clear of the new collision volume.
    for (const p of [...r.people, ...r.household.list, k]) {
      if (
        !p.level &&
        Math.abs(p.x - pad.x) < 1.77 &&
        p.z > 11.2 &&
        p.z < 17.9
      ) {
        p.x = pad.x + (p.x < pad.x ? -2 : 2);
        if ("epoch" in p && typeof p.epoch === "number") p.epoch++;
      }
    }
    for (let i = 0; i < 5; i++)
      n.squad.push({ x: -46.8, z: 15, yaw: 0, fall: 0, shot: -1 });
  }
  const enemies = r.household.list.filter(
    (m) =>
      responding(r, m.id) && !m.gone && m.mode !== "sleep" && m.level === 0,
  );
  for (let i = 0; i < 5; i++) {
    const s = n.squad[i];
    if (s.fall) continue;
    const a = 1.25 * i + 0.4,
      run = smooth(i * 0.74, i * 0.74 + 3.7, elapsed);
    // Disembark through the starboard door. Two flankers pass around
    // the nose and tail instead of crossing through the cabin.
    const destX = pad.x + 5.6 * Math.sin(a),
      destZ = pad.z - 5.6 * Math.cos(a);
    const flank = destX < pad.x;
    const turn = flank ? smooth(0.47, 1, run) : run;
    const bend = flank ? (i === 4 ? -4.46 : 4.1) : 0;
    const leave = smooth(0, 0.52, run);
    const startX = -46.8 + leave * (flank ? 0.96 : 0.61);
    s.x = startX + (destX - startX) * turn;
    s.z = 15 + leave * bend * (1 - turn) + (destZ - 15) * turn;
    if (run === 0) continue;
    const enemy = enemies.find(
      (m) =>
        m.mode !== "sleep" && distance(m, s) < 11 && r.sim.world.clear(s, m),
    );
    const threat = enemy ?? k;
    s.yaw = angle(
      s,
      run < 0.7
        ? {
            x: flank && run < 0.46 ? -45.84 : destX,
            z: flank && run < 0.46 ? 15 + bend : destZ,
          }
        : threat,
    );
    if (run < 0.7) continue;
    if (
      distance(threat, s) < 14 &&
      threat.level === 0 &&
      t - s.shot > 2.65 + i * 0.23 &&
      r.sim.world.clear(s, threat)
    ) {
      s.shot = t;
      r.noise(s, "shot", 0);
      if (enemy) {
        enemy.mode = "sleep";
        enemy.speed = 0;
        enemy.intent = "fall";
        enemy.attack = t + 1;
        enemy.until = t + 14;
      }
      // The Keeper shrugs off fire. Only the initial cordon slows him.
      else if (elapsed < 62 && !busy) k.pause = Math.max(k.pause, 0.17);
    }
  }
  const standing = n.squad
    .filter((s) => !s.fall)
    .sort((a, b) => distance(a, k) - distance(b, k));
  const nearest = standing[0];
  if (nearest && !busy && elapsed >= 55 && t >= n.nextLoss) {
    if (
      distance(nearest, k) < 1.9 &&
      k.level === 0 &&
      r.sim.world.clear(nearest, k)
    ) {
      nearest.fall = t;
      n.nextLoss = t + 11;
      r.noise(nearest, "thud", 0);
    } else if (k.mode !== "chase" && distance(nearest, k) < 26)
      k.seek({ ...nearest, level: 0 }, "inspect");
  }
  for (const m of enemies) {
    if (watcher(m.id) || m.cooldown > t || m.mode === "sleep") continue;
    const p = r.people.find(
      (p) =>
        active(p) &&
        p.level === 0 &&
        distance(m, p) < 1.55 &&
        r.sim.world.clear(m, p, true),
    );
    if (p && p.immune <= t) {
      p.health = Math.max(1, p.health - 12);
      p.stagger = t + 0.38;
      p.immune = t + 0.9;
      m.cooldown = t + 1.6;
      r.noise(m, "thud", 10);
    }
  }
}

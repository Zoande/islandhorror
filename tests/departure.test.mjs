import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Round } from "../src/round.ts";
import { distance } from "../src/world.ts";
import { angle, wrap } from "../src/simulation.ts";
import { memberVerb, watcher } from "../src/household.ts";
import {
  evacuate,
  nightTick,
  nextScene,
  qualify,
  waypoints,
  marks,
  actors,
} from "../src/departure.ts";
import { focus } from "../src/interaction.ts";

const estate = JSON.parse(readFileSync("public/estate.json"));
const game = (count = 1) =>
  new Round(
    estate,
    Array.from({ length: count }, (_, id) => ({
      id,
      character: id,
      online: true,
    })),
    count === 1,
  );
const ticks = (r, n) => {
  while (n-- > 0) r.tick();
};
function use(r, key, p = r.people[0], kind = "hold") {
  const [x, , z, level = 0] = waypoints[key];
  Object.assign(p, { x, z: z + 1, level });
  r.act(p.id, { id: "@" + key, kind });
}
test("every mission control can actually be aimed at from a walkable surface", () => {
  const r = game(),
    w = r.sim.world,
    p = r.people[0];
  for (const [key, [x, h, z, l = 0]] of Object.entries(waypoints)) {
    let found = 0;
    if (key.startsWith("v")) r.night.engine = "bench";
    for (let a = 0; a < 6.28; a += 0.25)
      for (let k of [1.12, 1.81, 2.14]) {
        Object.assign(p, {
          x: x - k * Math.sin(a),
          z: z + k * Math.cos(a),
          level: l,
          yaw: a,
        });
        p.pitch = Math.atan2(h - w.height(p) - 1.64, k);
        if (!w.free(p.x, p.z, 0.3, l)) continue;
        const c = focus(
          p,
          w,
          r.fit,
          r.drops,
          r.people,
          1,
          r.household.snapshot(),
          true,
          true,
          r.night,
        );
        if (c?.id === "@" + key) found++;
      }
    assert(found > 2, key);
  }
});
test("boatworks porter rushes immediately, lands a light hit and yields his coat after three strikes", () => {
  const r = game(),
    p = r.people[0],
    m = r.household.list[0];
  Object.assign(p, { x: 28, z: 140, yaw: 1.04 });
  const d = distance(m, p);
  ticks(r, 6);
  assert(distance(m, p) < d);
  ticks(r, 126);
  assert.equal(p.health, 95);
  p.yaw = angle(p, m);
  r.act(0, { kind: "hit" });
  r.act(0, { kind: "hit" });
  assert.equal(m.hits, 0);
  ticks(r, 20);
  assert.equal(m.hits, 1);
  for (let i = 0; i < 2; i++) {
    ticks(r, 22);
    r.act(0, { kind: "hit" });
    ticks(r, 20);
  }
  assert.equal(m.mode, "sleep");
  r.act(0, { kind: "hold", id: "n0", verb: "Take robe and mask" });
  assert.equal(p.robe, 0);
  assert.equal(r.night.sail, 0);
});
test("all five Watchers study a distant person, flee the gaze and retreat from close approaches even from behind", () => {
  const r = game(),
    h = r.household,
    p = r.people[0];
  const scouts = h.list.filter((m) => watcher(m.id));
  assert.equal(scouts.length, 5);
  for (const m of scouts) {
    Object.assign(m, { x: 178, z: 20, level: 0 });
    Object.assign(p, { x: 168, z: 20, level: 0, yaw: -Math.PI / 2 });
    h.step(r, m);
    assert.equal(m.mode, "look");
    assert(Math.abs(wrap(angle(m, p) - m.yaw)) < 0.01);
    p.yaw = Math.PI / 2;
    for (let i = 0; i < 10; i++) h.step(r, m);
    assert(distance(m, p) > 12);
    m.escape = 0;
    p.x = m.x - 3;
    p.yaw = -Math.PI / 2;
    h.step(r, m);
    assert(distance(m, p) > 3.15);
    assert.equal(memberVerb(p, m), undefined);
  }
});
test("guard behind the gate can be subdued from the back and his uniform only taken once", () => {
  const r = game(2),
    [p, q] = r.people,
    m = r.household.list[15];
  Object.assign(m, { x: 174, z: 20, level: 0, yaw: Math.PI / 2 });
  for (const a of [p, q])
    Object.assign(a, { x: 172.3, z: 20, yaw: Math.PI / 2 });
  assert.equal(memberVerb(p, m), "Knock out");
  r.act(0, { kind: "hold", id: "n15", verb: "Knock out" });
  for (const a of [p, q])
    r.act(a.id, { kind: "hold", id: "n15", verb: "Take robe and mask" });
  assert.equal(p.robe, 15);
  assert.equal(q.robe, -1);
});
test("only the first forced vault cuts a player and punching a separate pane is safe", () => {
  const r = game(),
    p = r.people[0];
  for (const [j, f] of r.fit.list
    .filter((f) => f.kind === "window")
    .slice(0, 2)
    .entries()) {
    Object.assign(p, { x: f.x, z: f.z + 1, level: f.level });
    const id = String(r.fit.list.indexOf(f));
    for (let i = 0; i < 2; i++)
      r.act(0, { kind: "tap", id, verb: j ? "Break glass" : "vault" });
    assert(r.fit.changes[id].forced);
  }
  assert.equal(p.health, 92);
});
test("evidence needs the actual subject, timing and composition, with a second view from the gallery", () => {
  const r = game(2),
    n = r.night,
    h = r.household.list,
    w = r.sim.world;
  for (const [i, t, x, z, level, yaw, pitch] of [
    [0, 37, 64.53, -4.11, 0, 1.31, -0.071],
    [1, 304, 0.1, -21.94, 2, 0, -0.076],
    [2, 517, 94.1, -14.5, 0, -0.05, 0.05],
    [2, 517, 95.6, -12.47, 1, -0.15, -0.28],
  ]) {
    const m = h[actors[i]],
      p = r.people[i % 2];
    Object.assign(m, marks[i]);
    Object.assign(p, { x, z, level, pitch, yaw });
    r.sim.time = t;
    const shot = () => qualify(p, w, h, t, n, 1, 1.77);
    assert.equal(shot(), i);
    m.mode = "sleep";
    assert.equal(shot(), -1);
    m.mode = "work";
    p.yaw += Math.PI;
    assert.equal(shot(), -1);
    p.selected = 2;
    r.act(p.id, { kind: "photo", yaw, pitch, at: t - 0.1 });
    assert(n.photos & (1 << i));
  }
  assert.equal(n.photos, 7);
  assert.equal(n.engine, "idle");
  evacuate(r, "call");
  assert.equal(qualify(r.people[0], w, h, r.time, n, 1, 1.77), -1);
});
for (const start of ["signal", "power", "trip"])
  test(
    "quiet yacht boarding via " +
      start +
      " works alone while guest silk and a running bell are both necessary",
    () => {
      const r = game(),
        p = r.people[0],
        n = r.night;
      use(r, start);
      assert.equal(n.dark, start !== "signal");
      assert.equal(n.exposed, false);
      use(r, "signal");
      use(r, "ramp");
      assert.equal(p.status, "free");
      use(r, "silk");
      r.sim.time = 27;
      use(r, "ramp");
      assert.equal(p.status, "free");
      use(r, "signal");
      use(r, "ramp");
      assert.equal(p.status, "yacht");
      r.tick();
      assert(n.ending);
    },
  );
test("exposure adds three inspectors, preserves sailing time and requires another player actively ringing the bell", () => {
  const r = game(2),
    [p, q] = r.people,
    n = r.night;
  use(r, "silk");
  use(r, "power");
  use(r, "signal");
  const deadline = n.sail;
  r.sim.time += 12;
  evacuate(r, "alarm");
  assert.equal(n.sail, deadline);
  const guards = r.household.list.filter((m) => watcher(m.id));
  assert(guards.every((m) => r.household.appointment(r, m)[0] > 180));
  use(r, "ramp");
  assert.equal(p.status, "free");
  use(r, "signal", q);
  assert(guards.every((m) => r.household.appointment(r, m)[0] < 175));
  q.x = 180;
  nightTick(r);
  use(r, "ramp");
  assert.equal(p.status, "free");
  use(r, "signal", q);
  use(r, "ramp");
  assert.equal(p.status, "yacht");
  assert.equal(q.status, "free");
  r.tick();
  assert(!n.ending);
  r.sim.time = n.sail;
  r.tick();
  assert.equal(r.household.snapshot().length, 0);
  q.robe = 36;
  use(r, "ramp", q);
  assert.equal(q.status, "free");
  use(r, "helm", q);
  assert.equal(n.engine, "broken");
});
test("repair after a clean story requires ignition, the spare, correct flow, physical handoff and a loud wait", () => {
  const r = game(2),
    [p, q] = r.people,
    n = r.night;
  use(r, "helm");
  assert.equal(n.engine, "idle");
  n.photos = 7;
  use(r, "helm");
  assert.equal(n.engine, "broken");
  const [id, pump] = Object.entries(r.drops).find(
    ([, v]) => v?.kind === "pump",
  );
  Object.assign(p, { x: pump.x, z: pump.z + 1 });
  r.act(0, { kind: "tap", id });
  use(r, "jig");
  assert.equal(n.engine, "bench");
  use(r, "v0");
  assert.equal(n.engine, "bench");
  for (const i of [1, 2, 1, 0, 2, 1]) use(r, "v" + i, p, "tap");
  use(r, "v1");
  assert(p.slots.includes("pump"));
  use(r, "helm", q);
  assert.equal(n.engine, "tested");
  r.act(0, { kind: "drop" });
  const [d, b] = Object.entries(r.moved).find(([, v]) => v?.kind === "pump");
  Object.assign(q, { x: b.x, z: b.z });
  r.act(1, { kind: "tap", id: d });
  use(r, "helm", q);
  assert.equal(n.engine, "starting");
  assert(!q.slots.includes("pump"));
  use(r, "helm");
  assert.equal(p.status, "free");
  r.sim.time = n.primed;
  use(r, "helm");
  assert.equal(p.status, "launch");
  r.tick();
  assert(!n.ending);
  use(r, "helm", q);
  r.tick();
  assert(n.ending);
  r.sim.time = n.ending;
  r.tick();
  assert(r.ended);
});

test("guide goes to the next available event after a missed intake, then wraps", () => {
  assert.deepEqual(nextScene(0, 37), { i: 0, wait: 0 });
  assert.deepEqual(nextScene(0, 170), { i: 1, wait: 130 });
  assert.deepEqual(nextScene(1, 355), { i: 2, wait: 125 });
  assert.deepEqual(nextScene(6, 719), { i: 0, wait: 13 });
});
test("a second journalist can scare off a Watcher, who keeps moving when sight breaks", () => {
  const r = game(2),
    [a, b] = r.people,
    h = r.household,
    m = h.list[32];
  Object.assign(m, { x: 179, z: 20, level: 0 });
  Object.assign(a, { x: 171, z: 20, yaw: -Math.PI / 2 });
  Object.assign(b, { x: 166, z: 20, yaw: Math.PI / 2 });
  h.step(r, m);
  assert(m.x > 179.2);
  a.hidden = b.hidden = "1";
  h.step(r, m);
  assert(m.x > 179.4);
});
test("a solo report cannot be undone by darkness or by switching places with a timed bell", () => {
  const r = game(),
    p = r.people[0];
  use(r, "silk");
  use(r, "signal");
  use(r, "signal");
  evacuate(r, "alarm");
  use(r, "power");
  use(r, "signal");
  use(r, "ramp");
  assert.equal(p.status, "free");
  assert(r.night.exposed && r.night.dark);
});
test("a full inventory leaves one tested pump at the rig for a teammate", () => {
  const r = game(2),
    [p, q] = r.people;
  Object.assign(r.night, { engine: "bench", valves: [1, 3, 2] });
  p.slots.fill("battery");
  use(r, "v0");
  assert.equal(r.night.engine, "ready");
  use(r, "jig", q, "tap");
  assert.equal(r.night.engine, "tested");
  assert(q.slots.includes("pump"));
});
test("piano seat has a single occupant, playable keys and a reliable exit", () => {
  const r = game(2),
    [p, q] = r.people;
  for (const a of [p, q]) use(r, "music", a, "tap");
  assert(p.seated && !q.seated);
  r.act(0, { kind: "piano", slot: 5 });
  assert.equal(r.effects.at(-1).sound, "key5");
  use(r, "music", p, "tap");
  assert(!p.seated);
});
test("the Keeper calls the alarm during a grab and cannot be punched out", () => {
  const r = game(2),
    p = r.people[0];
  r.capture(p);
  assert.equal(r.night.exposed, true);
  r.act(0, { kind: "hit" });
  assert.equal(p.status, "grab");
});

test("a real manor window stops a slow vault until sprinting shatters it", () => {
  const r = game(),
    s = r.sim;
  s.player = { x: -12, z: -9, level: 0 };
  const pane = s.world.windows.find(
    (f) => f.x === -12 && f.z === -10 && f.level === 0,
  );
  assert(s.world.panes.has(pane));
  s.jump(0);
  assert(!s.vault);
  s.speed = 4;
  s.jump(0, true);
  assert(s.vault);
  assert.equal(s.shattered, pane);
  Object.assign(r.people[0], s.player);
  r.act(0, {
    kind: "tap",
    id: String(r.fit.list.indexOf(pane)),
    verb: "vault",
  });
  r.tick();
  assert(!s.world.panes.has(pane));
  s.vault = s.shattered = undefined;
  s.speed = 0;
  s.jump(0);
  assert(s.vault && !s.shattered);
});

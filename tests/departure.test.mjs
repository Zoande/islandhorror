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
    if (key === "rescue") r.night.rescue = 0.5;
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
test("a real group in the aula must be in frame with the camera equipped", () => {
  const r = game(),
    p = r.people[0],
    n = r.night,
    h = r.household.list;
  for (const [x, z, level, yaw, pitch] of [
    [94.1, -14.5, 0, -0.05, 0.05],
    [95.6, -12.47, 1, -0.15, -0.28],
  ]) {
    Object.assign(p, { x, z, level, yaw, pitch });
    const shot = () => qualify(p, r.sim.world, h, 12, n, 1, 1.77);
    assert.equal(shot(), 2);
    p.yaw += Math.PI;
    assert.equal(shot(), -1);
    p.yaw = yaw;
  }
  r.act(0, { kind: "photo" });
  assert(!n.ritual);
  p.selected = 2;
  r.act(0, { kind: "photo" });
  assert(n.ritual);
  evacuate(r, "call");
  assert.equal(qualify(p, r.sim.world, h, 12, n, 1, 1.77), -1);
});
test("quiet early boarding requires a clean guest disguise", () => {
  const r = game(),
    p = r.people[0];
  use(r, "ramp");
  assert.equal(p.status, "free");
  use(r, "silk");
  use(r, "ramp");
  assert.equal(p.status, "yacht");
});
test("a blackout gives six minutes, the lighthouse waits for halfway and inspectors must physically leave", () => {
  const r = game(),
    p = r.people[0],
    n = r.night;
  p.slots[0] = "diversion";
  use(r, "beacon");
  assert(n.planted && !n.blast);
  use(r, "silk");
  use(r, "power");
  assert.equal(n.sail, 360);
  use(r, "ramp");
  assert.equal(p.status, "free");
  r.sim.time = 179;
  nightTick(r);
  assert(!n.blast);
  r.sim.time = 180;
  nightTick(r);
  assert(n.blast);
  Object.assign(p, { x: 168, z: 20, level: 0 });
  for (const id of [32, 33])
    Object.assign(r.household.list[id], { x: 185, z: 20, level: 0 });
  ticks(r, 650);
  assert(n.clear[0] && n.clear[1]);
  use(r, "ramp");
  assert.equal(p.status, "yacht");
});
test("third inspector needs a separate live decoy, and sailing leaves the launch available", () => {
  const r = game(2),
    [p, q] = r.people,
    n = r.night;
  use(r, "silk");
  evacuate(r, "alarm");
  assert.equal(n.guards.length, 3);
  n.blast = 1;
  Object.assign(q, { x: 170, z: 20, level: 0 });
  for (const id of n.guards)
    Object.assign(r.household.list[id], { x: 185, z: 20, level: 0 });
  ticks(r, 650);
  assert(n.clear.every(Boolean));
  q.robe = 35;
  use(r, "ramp", q);
  assert.equal(q.status, "free");
  Object.assign(q, { x: 170, z: 20 });
  use(r, "ramp", p);
  assert.equal(p.status, "yacht");
  r.sim.time = n.sail;
  r.tick();
  use(r, "helm", q, "tap");
  assert.equal(n.engine, "broken");
});
test("repair after a clean story requires ignition, the spare, correct flow, physical handoff and a loud wait", () => {
  const r = game(2),
    [p, q] = r.people,
    n = r.night;
  use(r, "helm");
  assert.equal(n.engine, "idle");
  Object.assign(n, { ritual: true, bug: true, mounted: 1023 });
  use(r, "helm", p, "tap");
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

test("ten distinct shared mounts, planted bug and ritual unlock the wheel across the boarding plate", () => {
  const r = game(2),
    [a, b] = r.people,
    w = r.sim.world;
  r.night.ritual = true;
  use(r, "bug", b, "tap");
  assert(!r.night.bug);
  use(r, "bug", b);
  for (let i = 0; i < 9; i++) use(r, "lens" + i, i % 2 ? a : b);
  use(r, "lens4", a);
  assert.equal(r.night.mounted, 511);
  use(r, "helm", a, "tap");
  assert.equal(r.night.engine, "idle");
  use(r, "lens9", b);
  Object.assign(a, { x: 9, z: 163.4, level: 0 });
  w.move(a, -3.5, 0);
  assert(Math.abs(a.x - 5.5) < 0.01);
  r.act(0, { id: "@helm", kind: "tap" });
  assert.equal(r.night.engine, "broken");
  assert(!r.night.sail);
});
test("discovery cancels remaining mounts and bug placement and exposes the ignition", () => {
  const r = game();
  use(r, "lens3");
  evacuate(r, "alarm");
  use(r, "lens2");
  use(r, "bug");
  assert.equal(r.night.mounted, 8);
  assert(!r.night.bug);
  use(r, "helm", r.people[0], "tap");
  assert.equal(r.night.engine, "broken");
});
function call(r, verb = "911") {
  use(r, "phone", r.people[0], "tap");
  r.act(0, { kind: "dial", verb });
}
test("wrong numbers, accidental calls, crew distress and shared helicopter departure", () => {
  const r = game(2),
    [a, b] = r.people,
    n = r.night;
  call(r, "192837");
  assert.equal(a.reply, "busy");
  r.sim.time = 10;
  call(r);
  assert.equal(a.reply, "mistake");
  assert(!n.rescue);
  evacuate(r, "power");
  r.sim.time = 20;
  call(r);
  assert.equal(a.reply, "crew");
  assert.equal(n.rescue, 500);
  r.sim.time = 300;
  call(r);
  assert.equal(n.rescue, 500);
  use(r, "rescue", a, "tap");
  assert.equal(a.status, "free");
  r.sim.time = 500;
  r.tick();
  assert.equal(n.squad.length, 5);
  assert(!r.sim.world.free(-48, 15));
  use(r, "rescue", a, "tap");
  assert.equal(a.status, "airlift");
  r.tick();
  assert(!n.departed);
  use(r, "rescue", b, "tap");
  r.tick();
  assert(n.departed && n.ending);
});
test("rescue teams deploy under pressure, then the pilot times out and leaves the launch available", () => {
  const r = game(),
    a = r.people[0],
    n = r.night;
  evacuate(r, "alarm");
  r.act(0, { kind: "dial", verb: "911" });
  assert(!n.rescue);
  call(r);
  assert.equal(a.reply, "alone");
  r.sim.time = n.rescue - 55;
  Object.assign(a, { x: 9, z: 163, level: 0, hidden: "1" });
  ticks(r, 60 * 107);
  assert(n.squad.every((s) => !s.fall));
  assert(n.squad.some((s) => s.shot > 0));
  ticks(r, 60 * 68);
  assert(n.squad.every((s) => s.fall));
  assert(!n.departed);
  r.sim.time = n.rescue + 180;
  r.tick();
  assert(n.departed);
  a.hidden = "";
  use(r, "rescue", a, "tap");
  assert.equal(a.status, "free");
  use(r, "helm", a, "tap");
  assert.equal(n.engine, "broken");
});

test("a dropped press camera can be retrieved into a different slot", () => {
  const r = game(),
    a = r.people[0];
  assert.equal(a.slots[a.selected], "");
  r.act(0, { kind: "select", slot: 2 });
  r.act(0, { kind: "drop" });
  assert(!a.slots.includes("camera"));
  const [id, d] = Object.entries(r.moved).find(([, v]) => v?.kind === "camera");
  assert(d);
  ticks(r, 30);
  r.act(0, { kind: "select", slot: 0 });
  r.act(0, { kind: "tap", id });
  assert.equal(a.slots[0], "camera");
  assert.equal(r.drops[id], undefined);
});
test("a late lighthouse diversion only goes off once and only before sailing", () => {
  const r = game(),
    p = r.people[0],
    n = r.night;
  evacuate(r, "power");
  r.sim.time = 203;
  p.slots[1] = "diversion";
  use(r, "beacon");
  nightTick(r);
  assert.equal(n.blast, 203);
  r.sim.time = 225;
  nightTick(r);
  assert.equal(n.blast, 203);
  const late = game();
  evacuate(late, "alarm");
  late.sim.time = 362;
  late.people[0].slots[0] = "diversion";
  use(late, "beacon");
  nightTick(late);
  assert(!late.night.planted);
});
test("a split crew can still reach the wheel after the flight leaves", () => {
  const r = game(2),
    [a, b] = r.people;
  evacuate(r, "alarm");
  call(r);
  r.sim.time = 480;
  Object.assign(b, { x: -48, z: 15 });
  r.tick();
  assert(r.sim.world.free(b.x, b.z));
  use(r, "rescue", a, "tap");
  r.tick();
  r.sim.time = 660;
  r.tick();
  assert.equal(a.status, "airlift");
  assert(r.night.departed && !r.night.ending);
  use(r, "helm", b, "tap");
  assert.equal(r.night.engine, "broken");
});

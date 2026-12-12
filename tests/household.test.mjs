import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Round } from "../src/round.ts";
import {
  rail,
  fitted,
  packHouse,
  unpackHouse,
  hook,
  spare,
  memberVerb,
} from "../src/household.ts";
import { focus } from "../src/interaction.ts";
import { distance } from "../src/world.ts";

const estate = JSON.parse(readFileSync("public/estate.json"));
const game = () =>
  new Round(
    estate,
    Array.from({ length: 6 }, (_, id) => ({ id, character: id, online: true })),
  );
const hold = (r, p, id, verb) => r.act(p.id, { kind: "hold", id, verb });
const aim = (r, p) =>
  focus(
    p,
    r.sim.world,
    r.fit,
    r.drops,
    r.people,
    r.time,
    r.household.snapshot(),
    r.household.spareAvailable,
    r.household.fittedAvailable,
  );
const ticks = (r, n) => {
  for (let i = 0; i < n; i++) r.tick();
};

test("a single tune and a second hold, one shared garment, then a waking report", () => {
  const r = game(),
    [a, b] = r.people,
    h = r.household,
    n = h.list[9];
  for (const p of [a, b])
    Object.assign(p, {
      x: n.x,
      z: n.z + 1.6,
      yaw: 0,
      pitch: -0.27,
      slots: ["hush", "", ""],
    });
  assert.equal(aim(r, a)?.hold, "Play the Hush");
  hold(r, a, "n9", "Play the Hush");
  hold(r, b, "n9", "Play the Hush");
  assert.equal(n.mode, "sleep");
  assert.equal(a.slots[0], "");
  assert.equal(b.slots[0], "hush");
  assert.equal(b.robe, -1);
  a.pitch = -0.69;
  assert.equal(aim(r, a)?.hold, "Take robe and mask");
  for (const p of [a, b]) hold(r, p, "n9", "Take robe and mask");
  assert.equal(a.robe, 9);
  assert.equal(b.robe, -1);
  assert.equal(r.snapshot().members[9].bare, true);
  for (const p of [a, b]) Object.assign(p, { x: 9, z: 162 });
  ticks(r, 44 * 60);
  assert.equal(n.mode, "sleep");
  ticks(r, 65);
  assert.equal(n.mode, "call");
  r.remove(a);
  assert(!n.bare);
});
test("a Watcher or a second set of eyes foils the Hush without spending it", () => {
  const r = game(),
    p = r.people[0],
    h = r.household,
    n = h.list[9],
    w = h.list[12];
  Object.assign(p, { x: n.x, z: n.z + 1.6, slots: ["hush", "", ""] });
  Object.assign(w, { x: n.x + 0.86, z: n.z });
  assert.equal(memberVerb(p, w), undefined);
  hold(r, p, "n12");
  hold(r, p, "n9");
  assert.equal(p.slots[0], "hush");
  assert.notEqual(n.mode, "sleep");
  assert(n.investigate > 0);
});
test("spare hook is usable in the laundry, depleted once and replenished on return or departure", () => {
  const r = game(),
    [a, b] = r.people;
  for (const p of [a, b]) {
    Object.assign(p, { x: hook.x, z: hook.z + 1.45, yaw: 0, pitch: -0.17 });
    assert(r.sim.world.free(p.x, p.z));
    assert.equal(aim(r, p)?.hold, "Wear patched robe");
  }
  hold(r, a, "hanger");
  hold(r, b, "hanger");
  assert.equal(a.robe, spare);
  assert.equal(b.robe, -1);
  assert(!r.snapshot().spare);
  assert.equal(aim(r, a)?.hold, "Return robe");
  hold(r, a, "hanger");
  hold(r, b, "hanger");
  assert.equal(b.robe, spare);
  r.remove(b);
  assert(r.snapshot().spare);
});
test("inspection belongs to its witness and subsides outside sight, a distraction has a fixed location", () => {
  const r = game(),
    p = r.people[0],
    h = r.household,
    n = h.list[11],
    w = h.list[12];
  r.sim.time = 12;
  Object.assign(w, { x: n.x, z: n.z, yaw: 0 });
  Object.assign(p, { x: n.x, z: n.z - 3, robe: 9, immune: 0 });
  for (let i = 0; i < 10; i++) {
    h.perceive(r, n);
    h.perceive(r, w);
  }
  assert.equal(n.doubt, 0);
  assert(w.doubt > 0 && w.doubt < 1);
  p.hidden = "1";
  for (let i = 0; i < 9; i++) h.perceive(r, w);
  assert.equal(w.doubt, 0);
  p.hidden = "";
  for (let i = 0; i < 17; i++) h.perceive(r, w);
  assert.equal(w.intent, "signal");
  assert(w.known.has(9));
  assert(!h.list[14].known.has(9));
  const position = { x: p.x, z: p.z, level: 0 };
  p.z += 4;
  assert.deepEqual(w.incident.at, position);
  r.noise(position, "ring", 56);
  assert.deepEqual(n.goal, position);
});
test("all household members walk a continuous bell cycle through doors, stairs and service routes", () => {
  const r = game(),
    h = r.household;
  assert.equal(h.list.length, 34);
  const jobs = new Set();
  assert.deepEqual(
    unpackHouse(JSON.parse(JSON.stringify(packHouse(h.snapshot())))),
    h.snapshot(),
  );
  const last = h.snapshot(),
    moves = h.list.map(() => 0);
  let laundry = false,
    ward = false,
    choir = false,
    cellar = false;
  for (const m of h.list)
    assert(r.sim.world.free(m.x, m.z, 0.28, m.level), String(m.id));
  for (let i = 0; i < 720 * 60; i++) {
    r.tick();
    if (i % 30 === 0)
      for (const m of h.snapshot()) if (m.task !== undefined) jobs.add(m.task);
    for (const m of h.list) {
      const from = last[m.id],
        d = distance(from, m);
      assert(d < 0.13, "skipped walk for " + m.id);
      if (d) {
        moves[m.id] += d;
        from.x = m.x;
        from.z = m.z;
      }
      if (m.id === 3 && m.x > -49) laundry = true;
      if (m.id === 5 && m.level === 1) ward = true;
      if (m.id === 6 && m.level === -1) cellar = true;
      if (m.id === 14 && m.z < -90) choir = true;
    }
  }
  assert(
    jobs.size === estate.stations.length,
    "unvisited work station " + [...jobs],
  );
  assert(moves[0] === 0 && moves.slice(1).every((d) => d > 7), moves.join(","));
  assert(
    laundry && ward && choir && cellar,
    JSON.stringify({ laundry, ward, choir, cellar }),
  );
  assert.equal(
    r.effects.filter((e) => e.sound === "assembly").length,
    5 + Number(r.time >= 720),
  );
});
test("a senior witness starts a trace and the Keeper only gets the old location when time runs out", () => {
  const r = game(),
    [p] = r.people,
    h = r.household,
    n = h.list[9],
    k = r.sim.enemy;
  for (const m of h.list) if (m !== n) m.gone = true;
  Object.assign(p, { x: n.x, z: n.z - 2.5, immune: 0 });
  const spot = { x: p.x, z: p.z, level: p.level };
  h.witness(r, p);
  assert.equal(n.intent, "signal");
  assert.equal(r.night.sail, 0);
  p.z = 162;
  p.x = 9;
  ticks(r, 180);
  assert(p.alarm > r.time);
  assert(!r.night.sail);
  assert.equal(k.mode, "patrol");
  r.sim.time = p.alarm;
  r.tick();
  assert(r.night.exposed);
  assert.deepEqual(k.target, spot);
});
test("the dresser notices the guest silk missing on return to the fitting rail", () => {
  const r = game(),
    [p] = r.people,
    h = r.household,
    n = h.list[4];
  Object.assign(p, { ...rail, z: rail.z + 1.55, yaw: 0, pitch: -0.17 });
  assert(r.sim.world.free(p.x, p.z, 0.28, 1));
  assert.equal(aim(r, p)?.hold, "Wear guest silk");
  hold(r, p, "rail");
  assert.equal(p.robe, fitted);
  assert(!h.fittedAvailable && h.spareAvailable);
  Object.assign(n, { x: -15, z: -8, level: 1 });
  h.perceive(r, n);
  assert(n.missing && n.investigate > r.time && !n.known.has(fitted));
  hold(r, p, "rail");
  assert(h.fittedAvailable);
});

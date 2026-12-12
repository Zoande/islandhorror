import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Round, berth } from "../src/round.ts";
import { items, displayed } from "../src/items.ts";
import { focus } from "../src/interaction.ts";
import { evacuate } from "../src/departure.ts";
import { Session } from "../src/simulation.ts";
import { World } from "../src/world.ts";
const data = JSON.parse(readFileSync("public/estate.json"));
const game = (count = 2) =>
  new Round(
    data,
    Array.from({ length: count }, (_, id) => ({
      id,
      online: true,
      character: id,
    })),
    count === 1,
  );
function ticks(r, n) {
  for (let i = 0; i < n; i++) r.tick();
}
function near(p, q, d = 1) {
  Object.assign(p, { x: q.x, z: q.z + d, level: q.level, yaw: 0 });
}
test("every fixed item has a walkable approach, including open compartments", () => {
  const r = game(6),
    p = r.people[0],
    w = r.sim.world;
  for (let i = 0; i < 6; i++) assert.ok(w.free(berth(i).x, berth(i).z));
  assert.deepEqual(
    new Set(Object.values(r.drops).map((d) => d.kind)),
    new Set(Object.keys(items)),
  );
  for (const [id, d] of Object.entries(r.drops)) {
    if (d.inside) {
      assert.ok(!displayed(d, r.fit, 1));
      r.change(d.inside, true);
    }
    const q = displayed(d, r.fit, 1);
    let reachable = false;
    for (let j = 0; j < 20 && !reachable; j++) {
      const yaw = (Math.PI * j) / 10;
      for (const dist of [1.1, 1.4, 1.9]) {
        p.x = q.x - Math.sin(yaw) * dist;
        p.z = q.z + Math.cos(yaw) * dist;
        p.level = q.level;
        p.yaw = yaw;
        if (!w.free(p.x, p.z, 0.28, p.level)) continue;
        p.pitch = Math.atan2(q.y + 0.075 - w.height(p) - 1.64, dist);
        if (focus(p, w, r.fit, r.drops, r.people, 1)?.id === id)
          reachable = true;
      }
    }
    assert.ok(reachable, id + " " + d.kind);
  }
});
test("pickup race has one winner, three slots, drop and battery replacement", () => {
  const r = game(),
    [a, b] = r.people;
  const battery = r.drops.i0;
  for (const p of [a, b]) {
    near(p, battery);
    r.act(p.id, { kind: "tap", id: "i0" });
  }
  assert.equal(a.slots[0], "battery");
  assert.deepEqual(b.slots, ["", "", "camera"]);
  r.act(0, { kind: "drop" });
  assert.ok(!a.slots[0]);
  ticks(r, 30);
  r.act(1, { kind: "tap", id: "id0" });
  assert.equal(b.slots[0], "battery");
  b.battery = 0.3;
  r.act(1, { kind: "reload" });
  assert.equal(b.battery, 1);
  assert.ok(!b.slots[0]);
  b.slots.fill("bandage");
  near(b, r.drops.i1);
  r.act(1, { kind: "tap", id: "i1" });
  assert.ok(r.drops.i1);
});
test("doors interrupt sight and movement, cutting opens only the chosen wire span", () => {
  const r = game(),
    p = r.people[0],
    w = r.sim.world;
  const door = r.fit.list.findIndex((f) => f.x === 20 && f.z === 90.5);
  near(p, r.fit.list[door]);
  const other = { x: 20, z: 89.5, level: 0 };
  assert.equal(w.clear(p, other), false);
  r.act(0, { kind: "tap", id: String(door) });
  ticks(r, 42);
  assert.equal(w.clear(p, other, true), true);
  const i = r.fit.list.findIndex((f) => f.kind === "wire");
  const f = r.fit.list[i],
    g = r.fit.list[i + 1];
  near(p, f);
  assert.ok(!w.free(f.x, f.z));
  r.act(0, { kind: "hold", id: String(i) });
  ticks(r, 44);
  assert.ok(!w.free(f.x, f.z));
  p.slots[0] = "cutters";
  r.act(0, { kind: "hold", id: String(i) });
  ticks(r, 44);
  assert.ok(w.free(f.x, f.z));
  assert.ok(!w.free(g.x, g.z));
});
test("solo struggles consume health and an unanswered grab ends the run", () => {
  const r = game(1),
    p = r.people[0];
  r.capture(p);
  for (let i = 0; i < 9; i++) {
    r.act(0, { kind: "struggle" });
    ticks(r, 6);
  }
  assert.equal(p.status, "free");
  assert.equal(p.health, 68);
  r.capture(p);
  ticks(r, 380);
  assert.equal(r.ended, true);
});
test("a teammate can intervene, unlock the cell, drag and resuscitate", () => {
  const r = game(),
    [a, b] = r.people;
  r.capture(a);
  r.act(1, { kind: "hold", id: "p0" });
  assert.equal(a.status, "free");
  r.capture(a);
  for (let i = 0; i < 11000 && a.status !== "caged"; i++) r.tick();
  assert.equal(a.status, "caged");
  const id = a.cell;
  ticks(r, 220);
  near(b, r.fit.list[id], -1);
  b.slots[0] = "ward";
  ticks(r, 40);
  r.act(1, { kind: "hold", id });
  assert.equal(a.status, "free");
  r.capture(a);
  ticks(r, 142);
  assert.equal(a.status, "down");
  const bed = r.fit.list.findIndex((f) => f.kind === "clinic");
  near(a, r.fit.list[bed], 1.9);
  near(b, r.fit.list[bed], 2.2);
  r.act(1, { kind: "tap", id: "p0" });
  assert.equal(b.drag, 0);
  r.act(1, { kind: "hold", id: String(bed) });
  assert.equal(a.status, "free");
  assert.equal(a.health, 55);
  assert.equal(b.drag, -1);
});
test("hiding is exclusive and movement packets cannot displace a hidden player", () => {
  const r = game(),
    [a, b] = r.people;
  const i = r.fit.list.findIndex((f) => f.kind === "locker");
  for (const p of [a, b]) {
    near(p, r.fit.list[i]);
    r.act(p.id, { kind: "hold", id: String(i) });
  }
  assert.equal(a.hidden, String(i));
  assert.equal(b.hidden, "");
  const x = a.x;
  r.update(0, { ...a, x: 2 });
  assert.equal(a.x, x);
  r.act(0, { kind: "tap", id: a.hidden });
  assert.equal(a.hidden, "");
});
test("space spends stamina, traverses an open sill and cannot jump a solid wall", () => {
  const s = new Session(
    new World({
      blocks: [[0, 0, 9, 0.32, 0]],
      fixtures: [
        { x: 0, z: 0, level: 0, y: 5, w: 2, side: false, s: 1, kind: "window" },
      ],
      lights: [],
    }),
  );
  const stationary = {
    yaw: 0,
    right: 0,
    forward: 0,
    sprint: false,
    quiet: false,
    light: false,
  };
  s.player = { x: 0, z: 0.6, level: 0 };
  s.tick({ ...stationary, jump: true }, true);
  assert.ok(s.vault);
  assert.ok(s.stamina < 1);
  for (let i = 0; i < 48; i++) s.tick(stationary, true);
  assert.ok(s.player.z < -0.5);
  s.player = { x: 2, z: 0.6, level: 0 };
  s.tick({ ...stationary, jump: true }, true);
  assert.ok(!s.vault);
  for (let i = 0; i < 48; i++) s.tick({ ...stationary, forward: 1 }, true);
  assert.ok(s.player.z > 0);
});
test("continuous escort from the dock, detached tower, upper house and sea tunnel", () => {
  for (const [x, z, level] of [
    [9, 164, 0],
    [-98, -119, 3],
    [0, -24, 3],
    [-138, 32, -1],
  ]) {
    const r = game(),
      k = r.sim.enemy,
      p = r.people[0],
      w = r.sim.world;
    Object.assign(k, { x, z, level });
    Object.assign(p, { x, z, level });
    r.capture(p);
    const sequence = new Set();
    for (let i = 0; i < 14000 && p.status !== "caged"; i++) {
      const sx = p.x,
        sz = p.z,
        sy = w.height(p);
      r.tick();
      sequence.add(r.phase);
      assert.ok(Math.hypot(p.x - sx, p.z - sz) < 0.08, "drag displacement");
      assert.ok(Math.abs(w.height(p) - sy) < 0.62, "floor transition");
      if (r.phase === "enter") assert.ok(r.fit.changes[p.cell].open);
    }
    assert.deepEqual(
      [...sequence],
      ["walk", "unlock", "enter", "withdraw", "lock"],
    );
    assert.equal(p.status, "caged");
    const f = r.fit.list[p.cell];
    assert.equal(p.level, -1);
    assert.ok(p.z > f.z + 0.5 && k.z < f.z - 0.5);
    assert.equal(r.fit.changes[p.cell].open, false);
    assert.ok(!w.free(f.x, f.z, 0.28, -1));
  }
});
test("a teammate can pull someone free well into the journey", () => {
  const r = game(),
    [a, b] = r.people,
    k = r.sim.enemy;
  Object.assign(k, berth(0));
  r.capture(a);
  ticks(r, 1800);
  assert.equal(a.status, "taken");
  near(b, a, 0.2);
  r.act(1, { kind: "hold", id: "p0" });
  assert.equal(a.status, "free");
  assert.equal(a.cell, "");
  assert.ok(a.z > 50);
});
test("an alarm delays investigation, glow sticks expire, doorstops are recoverable", () => {
  const r = game(1),
    p = r.people[0],
    k = r.sim.enemy;
  evacuate(r, "call");
  p.slots = ["clock", "glow", "wedge"];
  near(p, { x: 20, z: 90.5, level: 0 });
  Object.assign(k, { x: 0, z: 68, level: 0, yaw: 0 });
  k.pause = 12;
  r.act(0, { kind: "use" });
  ticks(r, 450);
  assert.ok(!r.effects.some((e) => e.sound === "ring"));
  ticks(r, 36);
  assert.ok(r.effects.some((e) => e.sound === "ring"));
  assert.equal(k.mode, "inspect");
  r.act(0, { kind: "use", slot: 1 });
  assert.equal(r.drops.id1.kind, "lit");
  r.drops.id1.expires = r.time + 0.03;
  ticks(r, 3);
  assert.ok(!r.drops.id1);
  const id = String(r.fit.list.findIndex((f) => f.x === 20 && f.z === 90.5));
  r.act(0, { kind: "hold", slot: 2, id });
  assert.ok(r.fit.changes[id].wedge);
  ticks(r, 40);
  r.act(0, { kind: "tap", id });
  assert.ok(p.slots.includes("wedge"));
});
test("a witnessed hiding place is checked while an unseen occupant stays safe", () => {
  for (const watched of [true, false]) {
    const r = game(1),
      p = r.people[0],
      k = r.sim.enemy;
    const id = String(
      r.fit.list.findIndex((f) => f.kind === "locker" && f.x > 15 && f.z > 80),
    );
    near(p, r.fit.list[id]);
    Object.assign(k, { x: p.x, z: p.z + 1.4, level: 0, yaw: 0 });
    evacuate(r, "call");
    if (!watched) k.z += 14;
    r.act(0, { kind: "hold", id });
    assert.equal(p.hidden, id);
    ticks(r, 80);
    assert.equal(p.status, watched ? "grab" : "free");
  }
});

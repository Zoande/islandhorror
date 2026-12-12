import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Round } from "../src/round.ts";
import { evacuate } from "../src/departure.ts";
import { changeCover, discover } from "../src/incidents.ts";
import { enforcer, identity, suspicion, fits } from "../src/etiquette.ts";
import { packHouse, unpackHouse } from "../src/household.ts";
const data = JSON.parse(readFileSync("public/estate.json"));
const ticks = (r, k) => {
  while (k-- > 0) r.tick();
};
function scene(...ids) {
  const r = new Round(
    data,
    [0, 1].map((id) => ({ id, online: true, character: id })),
  );
  const h = r.household;
  for (const m of h.list) m.gone = !ids.includes(m.id);
  const [p, q] = r.people;
  Object.assign(p, { x: 172, z: 20, level: 0, yaw: Math.PI / 2, robe: 36 });
  const actors = ids.map((i, j) =>
    Object.assign(h.list[i], {
      x: 174 + j * 7,
      z: 20,
      yaw: -Math.PI / 2,
      level: 0,
      until: 1000,
      mode: "work",
    }),
  );
  changeCover(r, p);
  return { p, q, h, r, actors };
}
test("a courier has to reach a superior, who does not personally learn the costume", () => {
  const {
    p,
    q,
    h,
    r,
    actors: [runner, boss],
  } = scene(7, 22);
  discover(r, runner, p);
  ticks(r, 20);
  assert.equal(runner.intent, "run");
  assert(runner.x > 174 && runner.x < 179);
  assert(!p.alarm);
  const frame = h.snapshot();
  assert.deepEqual(
    unpackHouse(JSON.parse(JSON.stringify(packHouse(frame)))),
    frame,
  );
  ticks(r, 170);
  assert(p.alarm > r.time);
  assert(!boss.known.has(identity(p)));
  const old = identity(p);
  assert(h.list[13].known.has(old) && runner.known.has(old));
  p.robe = 15;
  changeCover(r, p);
  assert(!p.alarm && !p.compromised);
  q.robe = 36;
  changeCover(r, q);
  assert(!q.compromised);
  r.sim.time += 90;
  p.robe = 36;
  changeCover(r, p);
  assert(
    p.compromised && p.recognized.includes(7) && !p.recognized.includes(22),
  );
  assert(!r.night.sail);
});
test("a delayed report contains the previous clothes only", () => {
  const {
    p,
    r,
    actors: [runner],
  } = scene(7, 22);
  discover(r, runner, p);
  const old = identity(p);
  p.robe = 15;
  changeCover(r, p);
  ticks(r, 180);
  assert(!p.alarm && !p.compromised);
  assert(r.household.list[12].known.has(old));
});
test("knocking out a runner stops a report before delivery", () => {
  const {
    p,
    r,
    actors: [runner, superior],
  } = scene(7, 22);
  // Keep the superior outside hearing distance so the fight has no other witness.
  superior.x = 187;
  runner.x = 166;
  superior.yaw = Math.PI / 2;
  discover(r, runner, p);
  p.crouch = 1;
  p.slots[0] = "bar";
  for (let i = 0; i < 2; i++) {
    p.x = runner.x - 1;
    r.act(0, { kind: "hit" });
    ticks(r, 36);
  }
  assert.equal(runner.mode, "sleep");
  ticks(r, 240);
  assert(!p.alarm && !r.night.sail);
});
test("ordinary clothing rules change at room thresholds and shift leads have different dots", () => {
  const { p, h } = scene(5, 15, 18);
  Object.assign(p, { x: 0, z: 4, robe: 15 });
  assert(!fits(p));
  p.robe = 36;
  assert(fits(p));
  p.x = 10;
  assert(!fits(p));
  p.robe = 35;
  assert(fits(p));
  assert(!enforcer(h.list[15], p));
  p.x = 59;
  p.z = -5;
  p.robe = 5;
  assert(enforcer(h.list[18], p) && !enforcer(h.list[15], p));
  p.x = 0;
  p.z = 54;
  p.robe = 15;
  assert(enforcer(h.list[15], p) && !enforcer(h.list[18], p));
  const m = h.list[1];
  assert.equal(suspicion(m, p, 3, false), 0);
  p.slots[0] = "bar";
  assert(suspicion(m, p, 3, false) > 0);
});
test("suspicion is individual, subsides in cover, and a switched uniform resets the meter", () => {
  const {
    p,
    q,
    h,
    r,
    actors: [m],
  } = scene(22);
  Object.assign(q, { x: 171, z: 20, robe: 36 });
  changeCover(r, q);
  for (let i = 0; i < 5; i++) h.perceive(r, m);
  assert(p.scrutiny[m.id] > 0 && q.scrutiny[m.id] > 0);
  p.hidden = "1";
  for (let i = 0; i < 4; i++) h.perceive(r, m);
  assert(!p.scrutiny[m.id] && q.scrutiny[m.id] > 0.3);
  q.robe = 22;
  changeCover(r, q);
  assert(!q.scrutiny[m.id]);
});
test("no basement Keeper, hidden target or noise tracking before horror", () => {
  const { p, r } = scene();
  const k = r.sim.enemy;
  Object.assign(p, { x: k.x, z: k.z, level: -1 });
  r.noise(p, "glass", 60);
  ticks(r, 240);
  assert.equal(p.status, "free");
  assert.equal(k.mode, "patrol");
  assert.equal(k.speed, 0);
  evacuate(r, "call");
  ticks(r, 3);
  assert.equal(p.status, "grab");
});
test("guard telegraphs a shot, breaks off on loss of contact and can down a player", () => {
  const {
    p,
    r,
    actors: [m],
  } = scene(15);
  m.x = 180;
  discover(r, m, p);
  ticks(r, 32);
  assert.equal(m.intent, "aim");
  assert.equal(p.health, 100);
  p.hidden = "1";
  ticks(r, 80);
  assert.equal(p.health, 100);
  p.hidden = "";
  ticks(r, 88);
  assert.equal(p.health, 77);
  p.health = 5;
  ticks(r, 215);
  assert.equal(p.status, "down");
  assert.equal(p.health, 0);
});
test("timed guard parries a melee attack and a tool interrupts a counter", () => {
  const {
    p,
    r,
    actors: [m],
  } = scene(15);
  p.x = 172.8;
  discover(r, m, p);
  ticks(r, 30);
  r.act(0, { kind: "guard", verb: "up" });
  ticks(r, 16);
  assert.equal(p.health, 100);
  assert(r.effects.some((e) => e.sound === "parry"));
  p.slots[0] = "bar";
  r.act(0, { kind: "hit" });
  assert.equal(p.gesture, "swing");
  assert.equal(m.attack, 0);
  for (let i = 0; i < 2; i++) {
    ticks(r, 35);
    r.act(0, { kind: "hit" });
  }
  ticks(r, 15);
  assert.equal(m.mode, "sleep");
  assert(!p.alarm);
});

test("two reports send the Keeper to the expired player's sighting, never their teammate or their live location", () => {
  const {
    r,
    p,
    q,
    actors: [a, b],
  } = scene(9, 22);
  Object.assign(q, { x: 91, z: -21, level: 0 });
  discover(r, a, p);
  ticks(r, 60);
  discover(r, b, q);
  const first = { x: p.x, z: p.z, level: p.level };
  p.x = 140;
  q.x = 110;
  ticks(r, 155);
  assert(p.alarm > 0 && q.alarm > p.alarm);
  r.sim.time = p.alarm;
  ticks(r, 1);
  assert(r.night.sail && r.night.exposed);
  assert.deepEqual(r.sim.enemy.target, first);
  assert(!p.alarm && !q.alarm);
});
test("blocking can be buffered during a swing and ends on key release", () => {
  const { r, p } = scene();
  r.act(0, { kind: "hit" });
  r.act(0, { kind: "guard", verb: "up" });
  assert(!p.guarding);
  ticks(r, 45);
  assert(p.guarding);
  r.act(0, { kind: "guard", verb: "down" });
  assert(!p.guarding);
});
test("an eyewitness can carry the news from the actual kitchen through the furnished house", () => {
  const r = new Round(data, [{ id: 0, character: 0, online: true }], true);
  const p = r.people[0],
    m = r.household.list[1];
  discover(r, m, p);
  ticks(r, 60);
  assert(m.incident && !p.alarm);
  for (let i = 0; i < 60 * 30 && !p.alarm; i++) r.tick();
  assert(p.alarm && p.recognized.includes(12));
  assert(m.x > -10);
});
test("only one journalist can take the vacant seat and the late guest passes as a diner", () => {
  const { p, q, r } = scene();
  for (const person of [p, q]) {
    Object.assign(person, { x: 9.77, z: 2.4, robe: 35, level: 0 });
    r.act(person.id, { kind: "tap", id: "@supper" });
  }
  assert(p.seated && p.dining && !q.seated);
  assert(fits(p));
  p.robe = 1;
  assert(!fits(p));
  r.act(p.id, { kind: "tap", id: "@supper" });
  assert(!p.seated && !p.dining && fits(p));
});

test("a nearby superior can hear a fight but must see a journalist to identify them", () => {
  const {
    p,
    q,
    r,
    actors: [m],
  } = scene(22);
  m.yaw = Math.PI / 2;
  r.noise(p, "impact", 19);
  assert(m.investigate && !p.compromised && !q.compromised);
  assert.equal(m.goal.x, p.x);
  p.x = 166;
  assert.notEqual(m.goal.x, p.x);
});
test("after losing sight the Keeper checks the last visible direction, even if the player doubles back", () => {
  const { r } = scene();
  const s = r.sim,
    k = s.enemy;
  Object.assign(k, { x: 170, z: 20, level: 0, yaw: Math.PI / 2 });
  s.player = { x: 174, z: 20, level: 0 };
  k.perceive(s, 0);
  s.player.x += 0.45;
  k.perceive(s, 0);
  assert(k.lead.x > 175);
  const projected = k.lead.x;
  s.player.x = 160;
  k.perceive(s, 0);
  assert.equal(k.mode, "inspect");
  k.x = 174.45;
  k.advance(s, 0);
  assert.equal(k.mode, "search");
  assert.equal(k.target.x, projected);
});

test("a guard searches the last contact, resumes on recognition and loses the trail on a clean change", () => {
  const {
    p,
    r,
    actors: [m],
  } = scene(15);
  m.x = 180;
  discover(r, m, p);
  ticks(r, 225);
  const deadline = p.alarm;
  assert(deadline > r.time && m.rival === p.id);
  const last = p.x;
  p.hidden = "1";
  p.x = 171;
  ticks(r, 19);
  assert.equal(m.rival, -1);
  assert.equal(m.goal.x, last);
  p.hidden = "";
  m.yaw = -Math.PI / 2;
  ticks(r, 47);
  assert.equal(m.rival, p.id);
  assert.equal(p.alarm, deadline);
  p.robe = 35;
  changeCover(r, p);
  assert(!p.compromised && !p.alarm && m.rival === -1 && !m.attack);
  p.robe = 36;
  changeCover(r, p);
  assert(p.recognized.includes(15) && p.recognized.includes(33));
});
test("a second confirmed report for the same outfit has a shorter deadline", () => {
  const {
    p,
    r,
    actors: [m],
  } = scene(9);
  discover(r, m, p);
  ticks(r, 155);
  assert(p.alarm - r.time > 41);
  p.robe = 15;
  changeCover(r, p);
  p.robe = 36;
  changeCover(r, p);
  discover(r, m, p);
  ticks(r, 155);
  assert(p.alarm - r.time > 21 && p.alarm - r.time <= 22);
});

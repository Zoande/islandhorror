import test from "node:test";
import assert from "node:assert/strict";
import { gunzipSync } from "node:zlib";
import fs from "node:fs";
import { World, distance } from "../src/world.ts";
import { landscape } from "../src/mesh.ts";
import { Session } from "../src/simulation.ts";
const e = JSON.parse(fs.readFileSync("public/estate.json"));
const m = landscape(
  e,
  Uint8Array.from(gunzipSync(fs.readFileSync("public/estate.bin"))).buffer,
);
const w = new World(e);
const idle = {
  forward: 0,
  right: 0,
  yaw: 0,
  sprint: false,
  quiet: false,
  light: false,
};
test("dock connects to each wing, outbuilding and the north shore", () => {
  const s = new Session(w);
  for (const [x, z] of [
    [0, 0],
    [10, 2],
    [-10, 2],
    [16, -6],
    [-16, 3],
    [79, 22],
    [-58, 0],
    [20, -59],
    [-20, -59],
    [-46, -53],
    [0, -70],
  ]) {
    const path = w.route(s.player, { x, z });
    assert.ok(
      distance(path.at(-1), { x, z }) < 0.4,
      JSON.stringify([x, z, path.at(-1)]),
    );
  }
  assert.ok(m.size % 21 === 0);
});
test("unseen movement leaves the remembered position intact", () => {
  const sim = new Session(new World([[0, 1, 6, 0.22, 1]]));
  const k = sim.enemy;
  Object.assign(k, { x: 0, z: 5, yaw: 0 });
  sim.player = { x: 0, z: 2 };
  k.perceive(sim, 0);
  assert.equal(k.mode, "chase");
  sim.player.z = -2;
  k.perceive(sim, 0);
  assert.equal(k.mode, "inspect");
  assert.equal(k.target.z, 2);
  k.perceive(sim, 20);
  assert.ok(k.target.z < 0);
});
test("nearby visible tracks attract inspection and expire", () => {
  const sim = new Session(w);
  sim.enemy.x = 0;
  sim.enemy.z = 3;
  sim.enemy.yaw = 0;
  sim.trail.push({ x: 0, z: 1, yaw: 0, time: 0, side: 1 });
  sim.enemy.perceive(sim, 0);
  assert.equal(sim.enemy.mode, "inspect");
  for (let i = 0; i < 750; i++) sim.tick(idle);
  assert.equal(sim.trail.length, 0);
});
test("patrol reaches driveway and returns inside without sensing spawn", () => {
  const s = new Session(w);
  let drive = false,
    returned = false;
  for (let i = 0; i < 60 * 155; i++) {
    s.tick(idle);
    const k = s.enemy;
    if (k.z > 30) drive = true;
    if (drive && k.z < 1) returned = true;
    assert.equal(k.mode, "patrol");
    assert.ok(w.free(k.x, k.z, 0.28, k.level));
  }
  assert.ok(drive && returned);
});
test("a chase can cross the entrance, catch, black out and reset on the dock", () => {
  const sim = new Session(w);
  sim.player = { x: 0, z: 16 };
  Object.assign(sim.enemy, { x: 0, z: 3, yaw: Math.PI });
  let caught = false;
  for (let i = 0; i < 600; i++) {
    sim.tick(idle);
    if (sim.cues.includes("catch")) caught = true;
    if (sim.cycle) break;
  }
  assert.ok(caught);
  assert.equal(sim.cycle, 1);
  assert.equal(sim.player.z, 164.65);
  assert.equal(sim.fade, 1);
});
test("walking forward at spawn clears cargo and reaches land", () => {
  const s = new Session(w);
  for (let i = 0; i < 460; i++) s.tick({ ...idle, yaw: -0.058, forward: 1 });
  assert.ok(s.player.z < 143, JSON.stringify(s.player));
  assert.ok(s.trail.length > 0);
});
test("quiet movement leaves no track and sprinting is limited", () => {
  const s = new Session(w);
  for (let i = 0; i < 180; i++) s.tick({ ...idle, forward: 1, quiet: true });
  assert.equal(s.trail.length, 0);
  for (let i = 0; i < 404; i++) s.tick({ ...idle, forward: 1, sprint: true });
  assert.ok(s.exhausted);
});
test("the Keeper cannot catch through windows or lose contact along an open wall", () => {
  const s = new Session(new World([[0, 0, 6, 0.25, 0]]));
  s.player = { x: 0, z: 0.41 };
  Object.assign(s.enemy, { x: 0, z: -0.41 });
  s.tick(idle);
  assert.equal(s.death, 0);
  s.enemy.z = 1.16;
  s.tick(idle);
  assert.ok(s.death > 0);
});
test("all built flights can be ascended and descended without a jump or blocked landing", () => {
  assert.equal(e.stairs.length, 17);
  for (const { x, z, run, low } of e.stairs) {
    const p = { x, z: z + 1, level: low };
    const id = JSON.stringify(p);
    for (const dir of [-1, 1]) {
      const n = 20 * (run + 2);
      for (let i = 0; i < n; i++) {
        const h = w.height(p);
        w.move(p, 0, 0.05 * dir);
        assert.ok(Math.abs(w.height(p) - h) < 0.11, id);
      }
      assert.equal(p.level, dir < 0 ? low + 1 : low, id);
      assert.ok(Math.abs(p.z - (dir < 0 ? z - run - 1 : z + 1)) < 0.01, id);
    }
  }
});
test("keeper completes a circuit of the manor via the galleries and the labyrinth", () => {
  const s = new Session(w);
  let up = false,
    cellar = false;
  for (let i = 0; i < 60 * 355; i++) {
    s.tick(idle);
    if (s.enemy.level === 1) up = true;
    if (s.enemy.level === -1 && s.enemy.z > -10) cellar = true;
    if (up && cellar && s.enemy.level === 0 && s.enemy.z > 5) return;
  }
  assert.fail(JSON.stringify(s.enemy.target));
});
test("routes reach the correct island building and level, including both ends of the tunnels", () => {
  const from = { x: 0, z: 0, level: 0 };
  for (const [x, z, level = 0] of [
    [0, 21, -1],
    [-138, 32, -1],
    [58, -42, -1],
    [-138, 20],
    [58, -54],
    [0, -24, 3],
    [27, -21, 2],
    [-27, -21, 2],
    [60, -7, 1],
    [-64, 41, 1],
    [-98, -119, 3],
    [108, -99, 1],
    [28, -108],
    [-154, -54],
    [20, 86],
    [32, 132], // clear aisle alongside the restored hull
    [94, -17],
    [186, 20],
    [102, -14, 1],
    [52, 40],
    [48, -48],
    [-126, -36],
    [-125, 0],
  ]) {
    const goal = { x, z, level };
    const path = w.route(from, goal);
    assert.deepEqual(path.at(-1), goal);
    const p = { ...from };
    for (const node of path) {
      w.move(p, node.x - p.x, node.z - p.z);
      assert.ok(
        distance(p, node) < 0.01 && p.level === node.level,
        JSON.stringify({ goal, p, node }),
      );
    }
  }
});
test("furniture leaves a route into every room along both sides of the main corridors", () => {
  for (const [level, columns, rows] of [
    [0, [9.7, 16.3, 24], [-6.3, 4.2]],
    [1, [9.3, 17, 25], [-6.5, 4.5]],
    [2, [5, 15], [-6.5, 4.5]],
    [-1, [7, 21, 35], [-30]],
  ]) {
    for (const column of columns)
      for (const z of rows)
        for (const sign of [-1, 1]) {
          const x = sign * column;
          let target;
          // Find floor by the centre of each room, avoiding tables and beds.
          for (let radius = 0; radius < 3 && !target; radius += 0.5) {
            for (let i = -radius; i <= radius; i += 0.5)
              for (let j = -radius; j <= radius; j += 0.5)
                if (w.free(x + i, z + j, 0.365, level))
                  target = { x: x + i, z: z + j, level };
          }
          assert.ok(target, JSON.stringify({ x, z, level }));
          const end = w.route({ x: 0, z: 0 }, target).at(-1);
          assert.ok(
            end && end.level === level && distance(target, end) < 0.4,
            JSON.stringify({ target, end }),
          );
        }
  }
});
test("water splashes and vertical separation affect detection", () => {
  const s = new Session(w);
  s.player = { x: -77, z: 20, level: -1 };
  let splashed = false;
  for (let i = 0; i < 45; i++) {
    s.tick({ ...idle, right: 1 });
    if (s.cues.includes("water")) splashed = true;
  }
  assert.equal(splashed, true);
  Object.assign(s.enemy, { x: 0, z: -25, level: 0 });
  s.player = { x: 0, z: -25, level: 3 };
  s.enemy.perceive(s, 24);
  assert.equal(s.enemy.mode, "patrol");
});

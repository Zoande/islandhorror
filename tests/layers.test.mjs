import test from "node:test";
import assert from "node:assert/strict";
import { World } from "../src/world.ts";
import { PoseBuffer } from "../src/motion.ts";
test("walk and route up and down the same stair without seeing through a slab", () => {
  const w = new World({
    blocks: [],
    lights: [],
    stairs: [{ x: 0, z: 4, w: 3, run: 8, rise: 4, y: 5.54, low: 0 }],
    floors: [{ level: 1, x: 0, z: 0, w: 14, d: 14, y: 9.54 }],
  });
  const a = { x: 0, z: 5, level: 0 },
    b = { x: 0, z: -5, level: 1 };
  assert.ok(!w.clear(a, { ...a, level: 1 }));
  assert.equal(w.route(a, b).at(-1).level, 1);
  assert.equal(w.route(b, a).at(-1).level, 0);
  w.move(a, 0, -10);
  assert.ok(Math.abs(w.height(a) - 9.54) < 0.01);
  w.move(a, 0, 10);
  assert.equal(a.level, 0);
});
test("remote poses take short arc, reorder packets, tolerate loss, reset on new life", () => {
  const b = new PoseBuffer();
  const push = (time, x, yaw, epoch = 0) =>
    b.push({ time, x, y: 5, z: 0, yaw, speed: 3, epoch }, time + 0.12);
  push(1, 1, 3);
  push(1.2, 3, -3);
  push(1.1, 2, -3.1);
  const p = b.sample(1.15);
  assert.ok(Math.abs(p.x - 1.5) < 0.001 && p.yaw > 3);
  assert.ok(b.sample(2).x <= 3.81);
  assert.equal(b.sample(2).speed, 0);
  push(0, 40, 0, 1);
  push(1.3, 4, 0);
  assert.equal(b.sample(0.1).x, 40);
});

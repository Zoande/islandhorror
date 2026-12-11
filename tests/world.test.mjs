import test from "node:test";
import assert from "node:assert/strict";
import { World, ground, drive, distance } from "../src/world.ts";
const w = new World([
  [0, 0, 6, 0.25, 1],
  [9, 0, 1, 1, 0],
]);
test("dock joins the driveway without a step or gap", () => {
  for (let z = 164; z >= 16; z -= 0.1) {
    assert.ok(w.free(drive(z), z));
    assert.ok(
      Math.abs(ground(drive(z), z) - ground(drive(z - 0.1), z - 0.1)) < 0.05,
    );
  }
  assert.equal(w.free(9, 167), false);
});
test("opaque walls interrupt sight, low barriers only stop movement", () => {
  for (const x of [0, 9]) {
    const a = { x, z: 2 },
      b = { x, z: -2 };
    assert.equal(w.clear(a, b), x === 9);
    assert.equal(w.clear(a, b, true), false);
    const path = w.route(a, b);
    assert.ok(distance(path.at(-1), b) < 0.4);
    for (const p of path) assert.ok(w.free(p.x, p.z));
  }
});

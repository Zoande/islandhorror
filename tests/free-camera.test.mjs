import test from "node:test";
import assert from "node:assert/strict";
import { FreeCamera } from "../src/free-camera.ts";
import { World } from "../src/world.ts";

const dock = { eye: [9, 2.94, 164], yaw: 0, pitch: 0, time: 10, flash: 0 };

test("flight crosses a solid wall and never changes the source camera", () => {
  const camera = new FreeCamera(dock);
  const wall = new World([[9, 160, 20, 0.7, 1]]);
  const player = { x: 9, z: 164 };
  wall.move(player, 0, -11);
  assert.ok(player.z > 160);
  camera.move(1, new Set(["KeyW"]));
  assert.deepEqual(camera.eye, [9, 2.94, 153]);
  camera.move(1, new Set(["ShiftLeft", "KeyE"]));
  assert.equal(camera.eye[1], 70.94);
  camera.move(0.5, new Set(["KeyQ"]));
  assert.equal(camera.eye[1], 65.44);
  assert.deepEqual(dock.eye, [9, 2.94, 164]);
  assert.equal(dock.time, 10);
});
test("overview snaps north and flying forward dives toward the manor", () => {
  const camera = new FreeCamera(dock);
  camera.look(2, 1);
  camera.overview();
  assert.deepEqual(camera.eye, [0, 230, 4]);
  assert.equal(camera.yaw, 0);
  camera.move(1, new Set(["KeyW", "ShiftRight"]));
  assert.ok(Math.abs(camera.eye[1] - 162) < 0.01);
  assert.ok(Math.abs(camera.eye[2] - 4) < 0.1);
  camera.move(1, new Set(["KeyD"]));
  assert.equal(camera.eye[0], 11);
});

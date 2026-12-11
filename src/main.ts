import { landscape, Mesh } from "./mesh.ts";
import { createRenderer } from "./render.ts";
import { World, clamp, type Estate } from "./world.ts";
import { step, Session } from "./simulation.ts";
import { shot } from "./keeper.ts";
import { Sound } from "./sound.ts";

const canvas = document.querySelector("canvas")!;
const [estate, asset]: [Estate, ArrayBuffer] = await Promise.all([
  fetch("./estate.json").then((r) => r.json()),
  fetch("./estate.bin").then((r) => r.arrayBuffer()),
]);
const mesh = landscape(estate, asset);
const sim = new Session(new World(estate.blocks));
const renderer = await createRenderer(canvas, mesh, estate.lights);
const dynamic = new Mesh();
let yaw = -0.095,
  pitch = -0.038,
  light = false,
  audio: Sound | undefined;
const keys = new Set<string>();
function unlock() {
  audio ??= new Sound();
  if (audio.ctx.state === "suspended") void audio.ctx.resume();
}
canvas.addEventListener("click", () => {
  unlock();
  canvas.requestPointerLock()?.catch(() => {});
});
window.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  unlock();
  if (e.code === "KeyF" && !e.repeat) light = !light;
  keys.add(e.code);
});
window.addEventListener("keyup", (e) => keys.delete(e.code));
window.addEventListener("mousemove", (e) => {
  if (document.pointerLockElement !== canvas || sim.death) return;
  yaw += e.movementX * 0.00224;
  pitch = clamp(pitch - e.movementY * 0.00224, -1.47, 1.47);
});
window.addEventListener("blur", () => keys.clear());
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    keys.clear();
    void audio?.ctx.suspend();
  } else void audio?.ctx.resume();
});
const axis = (a: string, b: string) => +keys.has(a) - +keys.has(b);
let prev = performance.now(),
  sum = 0,
  queued = 0;
function frame(now: number) {
  requestAnimationFrame(frame);
  sum += clamp((now - prev) / 1000, 0, 0.15);
  prev = now;
  while (sum >= step) {
    const cycle = sim.cycle;
    yaw += axis("ArrowRight", "ArrowLeft") * step * 1.99;
    pitch = clamp(
      pitch + axis("ArrowUp", "ArrowDown") * step * 1.5,
      -1.47,
      1.47,
    );
    sim.tick({
      forward: axis("KeyW", "KeyS"),
      right: axis("KeyD", "KeyA"),
      yaw,
      sprint: keys.has("ShiftLeft") || keys.has("ShiftRight"),
      quiet: keys.has("KeyC"),
      light,
    });
    if (sim.cycle !== cycle) {
      yaw = -0.095;
      pitch = -0.038;
      light = false;
      keys.clear();
    }
    audio?.update(sim, yaw);
    sum -= step;
  }
  if (queued >= 2) return;
  renderer.draw(shot(sim, dynamic, yaw, pitch), dynamic);
  queued++;
  void renderer.gpu.queue.onSubmittedWorkDone().then(() => queued--);
}
requestAnimationFrame(frame);

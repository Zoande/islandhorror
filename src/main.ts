import { FreeCamera } from "./free-camera.ts";
import { blend } from "./motion.ts";
import { landscape } from "./mesh.ts";
import { Mesh } from "./geometry.ts";
import { createRenderer } from "./render.ts";
import { loadEstate } from "./load.ts";
import { World, clamp } from "./world.ts";
import { step, Session } from "./simulation.ts";
import { shot } from "./keeper.ts";
import { Sound } from "./sound.ts";

const canvas = document.querySelector("canvas")!;
const [estate, asset] = await loadEstate();
const mesh = landscape(estate, asset);
const sim = new Session(new World(estate));
const renderer = await createRenderer(canvas, mesh, estate.lights);
const dynamic = new Mesh();
let yaw = -0.058,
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
  if (e.code === "F6" || e.code === "KeyV") {
    e.preventDefault();
    if (!e.repeat && !sim.death) {
      free = free ? undefined : new FreeCamera(view);
      keys.clear();
    }
    return;
  }
  if (free && e.code === "Space") e.preventDefault();
  if (e.repeat) return;
  if (e.code === "KeyO") free?.overview();
  if (e.code === "KeyF") {
    if (free) free.flash = 1 - free.flash;
    else light = !light;
  }
  keys.add(e.code);
});
window.addEventListener("keyup", (e) => keys.delete(e.code));
window.addEventListener("mousemove", (e) => {
  if (document.pointerLockElement !== canvas || sim.death) return;
  if (free) return free.look(e.movementX * 0.00224, -e.movementY * 0.00224);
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
let previous = sim.snapshot(yaw);
let view = shot(sim, dynamic, yaw, pitch, previous.player, previous.keeper);
let free: FreeCamera | undefined;
let prev = performance.now(),
  sum = 0,
  queued = 0;
function frame(now: number) {
  requestAnimationFrame(frame);
  const dt = clamp((now - prev) / 1000, 0, 0.15);
  prev = now;
  if (free) free.move(dt, keys);
  else sum += dt;
  while (sum >= step) {
    const cycle = sim.cycle;
    yaw += axis("ArrowRight", "ArrowLeft") * step * 1.99;
    pitch = clamp(
      pitch + axis("ArrowUp", "ArrowDown") * step * 1.5,
      -1.47,
      1.47,
    );
    previous = sim.snapshot(yaw);
    sim.tick({
      forward: axis("KeyW", "KeyS"),
      right: axis("KeyD", "KeyA"),
      yaw,
      sprint: keys.has("ShiftLeft") || keys.has("ShiftRight"),
      quiet: keys.has("KeyC"),
      light,
    });
    if (sim.cycle !== cycle) {
      yaw = -0.058;
      pitch = -0.038;
      light = false;
      keys.clear();
    }
    audio?.update(sim, yaw);
    sum -= step;
  }
  if (queued >= 2) return;
  if (!free) {
    const nowPose = sim.snapshot(yaw);
    view = shot(
      sim,
      dynamic,
      yaw,
      pitch,
      blend(previous.player, nowPose.player, sum / step),
      blend(previous.keeper, nowPose.keeper, sum / step),
    );
  }
  renderer.draw(free?.view() ?? view, dynamic);
  queued++;
  void renderer.gpu.queue.onSubmittedWorkDone().then(() => queued--);
}
requestAnimationFrame(frame);

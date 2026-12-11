import { Fittings } from "./fittings.ts";
import { panels } from "./panels.ts";
import { stock } from "./items.ts";
import { equipment, hands, type Beam } from "./equipment.ts";
import { FreeCamera } from "./free-camera.ts";
import { blend } from "./motion.ts";
import { landscape } from "./mesh.ts";
import { Mesh } from "./geometry.ts";
import { createRenderer } from "./render.ts";
import { loadEstate } from "./load.ts";
import { World, clamp, smooth, distance } from "./world.ts";
import { step, Session } from "./simulation.ts";
import { shot } from "./keeper.ts";
import { Sound } from "./sound.ts";
import { Lobby } from "./lobby.ts";
import { berth, type Survivor } from "./round.ts";

const canvas = document.querySelector("canvas")!;
const [estate, asset] = await loadEstate();
const mesh = landscape(estate, asset);
const world = new World(estate);
let sim = new Session(world);
const fit = new Fittings(estate.fixtures);
const original = stock(fit);
let drops = { ...original };
const renderer = await createRenderer(canvas, mesh, [
  ...estate.lights,
  [10.78, 2.45, 165.74, 4, 0.93, 0.57, 0.29],
]);
const dynamic = new Mesh();
const lobby = new Lobby(estate);
let yaw = -0.058,
  pitch = -0.038,
  light = false,
  audio: Sound | undefined;
let previous = sim.snapshot(yaw);
let view = lobby.camera();
let free: FreeCamera | undefined;
let self: Survivor = lobby.people[0];
const keys = new Set<string>();
const axis = (a: string, b: string) => +keys.has(a) - +keys.has(b);
function unlock() {
  audio ??= new Sound();
  if (audio.ctx.state === "suspended") void audio.ctx.resume();
}
lobby.onStart = () => {
  self = lobby.people.find((p) => p.id === lobby.id)!;
  sim = new Session(world);
  fit.sync(world, 0, {});
  drops = { ...original };
  sim.player = berth(self.id);
  yaw = -0.058;
  pitch = -0.038;
  light = false;
  previous = sim.snapshot(yaw);
  keys.clear();
};
lobby.onLeave = () => {
  document.exitPointerLock();
  keys.clear();
  free = undefined;
};
lobby.onFrame = (f) => {
  const p = f.people.find((p) => p.id === lobby.id)!;
  if (!p) return;
  if (p.epoch !== self.epoch || p.status !== "free" || p.hidden)
    sim.player = { x: p.x, z: p.z, level: p.level };
  self = { ...p };
  const k = lobby.buffers.get(-1)?.sample(lobby.time) ?? f.keeper;
  Object.assign(sim.enemy, {
    x: k.x,
    z: k.z,
    level: k.level,
    speed: k.speed,
    yaw: k.yaw,
    mode: f.keeper.mode,
    stride: f.keeper.stride,
  });
  for (const effect of f.effects)
    if (effect.sound === "alert" || effect.sound === "boot")
      audio?.play(effect.sound, sim, yaw);
};
window.addEventListener("click", (e) => {
  unlock();
  if (
    (lobby.ready && e.target === canvas) ||
    (e.target as HTMLElement).id === "start"
  )
    canvas.requestPointerLock()?.catch(() => {});
});
window.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || !lobby.running) return;
  unlock();
  if (e.code === "F6" || e.code === "KeyV") {
    e.preventDefault();
    if (!e.repeat && !lobby.multi && self.status === "free") {
      free = free ? undefined : new FreeCamera(view);
      keys.clear();
    }
    return;
  }
  if (e.code === "Space") e.preventDefault();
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
  if (document.pointerLockElement !== canvas || !lobby.running) return;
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
let prev = performance.now(),
  sum = 0,
  queued = 0,
  lastDraw = prev;
function tick() {
  yaw += axis("ArrowRight", "ArrowLeft") * step * 1.99;
  pitch = clamp(pitch + axis("ArrowUp", "ArrowDown") * step * 1.5, -1.47, 1.47);
  previous = sim.snapshot(yaw);
  const enabled = self.status === "free" && !self.hidden;
  sim.tick(
    {
      forward: enabled ? axis("KeyW", "KeyS") : 0,
      right: enabled ? axis("KeyD", "KeyA") : 0,
      yaw,
      sprint: keys.has("ShiftLeft") || keys.has("ShiftRight"),
      quiet: keys.has("KeyC") || keys.has("ControlLeft"),
      light,
    },
    true,
  );
  lobby.advance({
    ...sim.player,
    yaw,
    pitch,
    speed: sim.speed,
    light,
    crouch: +sim.quiet,
    lift: 0,
    epoch: self.epoch,
  });
  audio?.update(sim, yaw);
}
function frame(now: number) {
  requestAnimationFrame(frame);
  const dt = clamp((now - prev) / 1000, 0, 0.15);
  prev = now;
  if (free) free.move(dt, keys);
  else if (lobby.running) {
    sum += dt;
    while (sum >= step && lobby.running) {
      tick();
      sum -= step;
    }
  }
  if (queued >= 2) return;
  const delta = clamp((now - lastDraw) / 1000, 0, 0.18);
  lastDraw = now;
  const beams: Beam[] = [];
  let foreground: number | undefined;
  const cast = renderer.cast;
  cast.reset();
  if (!lobby.running) {
    dynamic.size = 0;
    view = lobby.camera();
    const u = smooth(-2.95, -0.22, lobby.elapsed);
    for (const p of lobby.people)
      if (p.online) {
        const mine = p.id === lobby.id;
        if (mine && lobby.elapsed > -0.44) continue;
        const turn = mine ? 2.26 : p.id % 2 ? 1.43 : -2.13;
        cast.animate(
          { ...p, yaw: -0.058 + turn * (1 - u) },
          1.3,
          delta,
          view.time,
          undefined,
          true,
        );
      }
  } else {
    const next = sim.snapshot(yaw);
    const player = blend(previous.player, next.player, sum / step);
    view = shot(
      sim,
      dynamic,
      yaw,
      pitch,
      player,
      blend(previous.keeper, next.keeper, sum / step),
    );
    const eye = free?.eye ?? view.eye;
    panels(dynamic, fit, lobby.time, eye);
    equipment(dynamic, drops, fit, lobby.time, eye, beams);
    const crew = [...(lobby.state?.people ?? lobby.people)].sort(
      (a, b) => +(a.id === lobby.id) - +(b.id === lobby.id),
    );
    for (const p of crew) {
      if (!p.online) continue;
      const mine = p.id === lobby.id;
      const interpolated = mine
        ? player
        : lobby.buffers.get(p.id)?.sample(lobby.time);
      const person = interpolated
        ? {
            ...p,
            x: interpolated.x,
            z: interpolated.z,
            yaw: mine ? yaw : interpolated.yaw,
            level: interpolated.level ?? 0,
            speed: interpolated.speed,
          }
        : p;
      if (
        distance(person, {
          x: (free ?? view).eye[0],
          z: (free ?? view).eye[2],
        }) > 100
      )
        continue;
      if (person.hidden) continue;
      if (mine) {
        person.light = light;
        person.pitch = pitch;
      }
      const h = cast.animate(
        person,
        mine ? player.y : world.height(person),
        delta,
        lobby.time,
        mine && !free ? view : undefined,
      );
      if (mine && !free) foreground = dynamic.size;
      if (person.status === "free")
        hands(dynamic, person, h, beams, mine && !free ? view : undefined);
    }
  }
  renderer.draw(free?.view() ?? view, dynamic, beams, foreground);
  queued++;
  void renderer.gpu.queue.onSubmittedWorkDone().then(() => queued--);
}
requestAnimationFrame(frame);

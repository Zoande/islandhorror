import { airlift, aircraft } from "./airlift.ts";
import { clearAttention, markActor, finishAttention } from "./attention.ts";
import { tool } from "./etiquette.ts";
import { stage } from "./staging.ts";
import { qualify, safe, evidence } from "./departure.ts";
import { notes, hideNotes, telephone, calling } from "./journal.ts";
import { toggleJournal, reading, keep, startAlbum } from "./album.ts";
import { regalia, hanging, sleeves } from "./regalia.ts";
import { hook, rail, spare, roles } from "./household.ts";
import { focus, type Choice } from "./interaction.ts";
import { report, clearHud, updateHud } from "./hud.ts";
import { Fittings, locker } from "./fittings.ts";
import { panels } from "./panels.ts";
import { stock, items } from "./items.ts";
import { equipment, hands, prop, type Beam } from "./equipment.ts";
import { FreeCamera } from "./free-camera.ts";
import { blend } from "./motion.ts";
import { landscape } from "./mesh.ts";
import { Mesh } from "./geometry.ts";
import { createRenderer } from "./render.ts";
import { loadEstate } from "./load.ts";
import { World, clamp, smooth, distance } from "./world.ts";
import { step, Session, angle, wrap } from "./simulation.ts";
import { shot } from "./keeper.ts";
import { Sound } from "./sound.ts";
import { Lobby } from "./lobby.ts";
import { berth, type Survivor } from "./round.ts";

const canvas = document.querySelector("canvas")!;
function bootError(error: unknown): never {
  document.getElementById("message")!.textContent =
    error instanceof Error && error.message.includes("WebGPU")
      ? "WebGPU unavailable. Use a supported desktop browser on HTTPS or localhost."
      : "Could not load the island. Refresh to retry.";
  throw error;
}
if (!navigator.gpu) bootError(new Error("WebGPU"));
const [estate, asset] = await loadEstate().catch(bootError);
const mesh = landscape(estate, asset);
const world = new World(estate);
let sim = new Session(world);
const fit = new Fittings(estate.fixtures);
const original = stock(fit);
let drops = { ...original };
const renderer = await createRenderer(canvas, mesh, [
  ...estate.lights,
  [10.78, 2.45, 165.74, 4, 0.93, 0.57, 0.29],
]).catch(bootError);
const dynamic = new Mesh();
const tasks = new Map<
  number,
  { mark: import("./world.ts").Station; weight: number }
>();
const nearbyPanels = new Mesh();
let panelKey = "";
// Cache the whole batch between interactions. A door in motion still
// gets a fresh transform on every rendered frame.
function refreshPanels(eye: typeof view.eye) {
  const cell = eye.map((n) => Math.floor(n / 3)).join(",");
  const key = cell + fit.last;
  if (panelKey === key) return;
  nearbyPanels.size = 0;
  panels(nearbyPanels, fit, lobby.time, eye);
  renderer.setPanels(nearbyPanels);
  panelKey = Object.values(fit.changes).some((c) => lobby.time - c.at < 0.61)
    ? ""
    : key;
}
const lobby = new Lobby(estate);
let yaw = -0.058,
  pitch = -0.038,
  light = false,
  audio: Sound | undefined;
let previous = sim.snapshot(yaw);
let weatherOffset = 0;
let view = lobby.camera();
let free: FreeCamera | undefined;
let self: Survivor = lobby.people[0];
const keys = new Set<string>();
let shutter = 0;
let aiming = false,
  pending = false,
  zoom = 1,
  lastShot = -1000;
function aim(on: boolean) {
  if (aiming === on) return;
  aiming = on;
  if (lobby.running) lobby.action({ kind: "aim", verb: on ? "up" : "down" });
}
window.addEventListener("contextmenu", (e) => {
  if (lobby.running) e.preventDefault();
});
window.addEventListener("mouseup", (e) => {
  if (e.button === 0 && aiming) {
    if (
      document.pointerLockElement === canvas &&
      performance.now() - lastShot > 400
    ) {
      pending = true;
      lastShot = performance.now();
    }
    aim(false);
  }
});
document.addEventListener("pointerlockchange", () => {
  if (!document.pointerLockElement) {
    aim(false);
    if (lobby.running) lobby.action({ kind: "guard", verb: "down" });
  }
});
const axis = (a: string, b: string) => +keys.has(a) - +keys.has(b);
function unlock() {
  audio ??= new Sound();
  if (audio.ctx.state === "suspended") void audio.ctx.resume();
}
lobby.onPrint = keep;
lobby.onStart = () => {
  startAlbum(!lobby.multi);
  self = lobby.people.find((p) => p.id === lobby.id)!;
  sim = new Session(world);
  weatherOffset = lobby.start;
  fit.sync(world, 0, {});
  drops = { ...original };
  sim.player = berth(self.id);
  yaw = -0.058;
  pitch = -0.038;
  light = false;
  previous = sim.snapshot(yaw);
  jump = false;
  holding = undefined;
  inspection = "";
  keys.clear();
};
lobby.onLeave = () => {
  tasks.clear();
  hideNotes();
  aiming = pending = false;
  zoom = 1;

  clearHud();
  panelKey = "";
  nearbyPanels.size = 0;
  renderer.setPanels(nearbyPanels);
  document.exitPointerLock();
  keys.clear();
  free = undefined;
};
lobby.onFrame = (f) => {
  world.traffic(f.night, f.time);
  const p = f.people.find((p) => p.id === lobby.id)!;
  if (!p) return;
  if (p.epoch !== self.epoch || p.status !== "free" || p.hidden)
    sim.player = { x: p.x, z: p.z, level: p.level };
  if (p.hidden !== self.hidden && p.hidden) {
    pitch = 0;
    if (!["bed", "clinic"].includes(fit.list[+p.hidden].kind)) yaw = Math.PI;
  }
  if (p.epoch !== self.epoch) {
    sim.vault = undefined;
    sim.lift = sim.vertical = 0;
    previous = sim.snapshot(yaw);
  }
  if (p.status !== "free" || p.hidden || !p.battery) light = false;
  if (p.status === "taken" && self.status !== "taken") {
    yaw = angle(p, f.keeper);
    pitch = 0.42;
  }
  if (p.status === "caged" && self.status !== "caged") {
    yaw = 0;
    pitch = 0;
  }
  if (
    p.status === "free" &&
    p.gesture === "take" &&
    p.gestureEnd !== self.gestureEnd &&
    p.slots[p.selected]
  )
    report(items[p.slots[p.selected]][0], 1.2);
  if (p.robe !== self.robe && p.status === "free")
    report(
      p.robe < 0
        ? "Robe returned"
        : p.robe === spare
          ? "Patched linen"
          : "The " + roles[p.robe] + "’s mask",
      1.4,
    );
  if (p.seated && !self.seated) {
    light = false;
    yaw = p.dining ? Math.PI : 0;
    pitch = p.dining ? -0.12 : -0.49;
  }
  if (p.status !== "free" || p.hidden || p.seated) aim(false);
  if (p.robe !== self.robe && p.compromised && !f.night.sail)
    report("They recognize you.", 2);
  if (self.alarm && !p.alarm && !p.compromised && !f.night.sail)
    report("They lost you. Keep moving.", 2);
  if (p.health < self.health && p.status === "free") {
    canvas.animate(
      [{ filter: "brightness(1.34) saturate(.35)" }, { filter: "none" }],
      { duration: 225 },
    );
  }
  self = { ...p };
  fit.sync(world, f.time, f.changes);
  drops = { ...original, ...f.moved };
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
  for (const { sound, at, owner } of f.effects) {
    if (sound === "step" && owner !== self.id) {
      const other = f.people.find((n) => n.id === owner);
      if (other && other.crouch < 0.5)
        sim.trail.push({
          ...at,
          yaw: other.yaw,
          side: sim.trail.length % 2 ? 1 : -1,
          time: sim.time,
        });
    }
    if (!audio) continue;
    if (
      sound === "alert" ||
      sound === "boot" ||
      (sound === "catch" && owner === self.id)
    ) {
      audio.play(sound, sim, yaw);
      continue;
    }
    const d = distance(sim.player, at);
    if (sound === "shot" && d < 95) {
      const pan = Math.sin(angle(sim.player, at) - yaw);
      const level = 0.44 / (1 + d / 18);
      audio.hit(2700, 80, level, 0.165, true, pan);
      audio.hit(150, 39, level, 0.38, false, pan);
      audio.hit(710, 78, 0.32 * level, 0.79, true, -pan, 0.165);
      continue;
    }
    if (sound === "blast") {
      audio.hit(145, 22, 0.58, 4, true);
      audio.hit(700, 52, 0.43, 2.4, true);
      canvas.animate([{ filter: "brightness(2)" }, { filter: "none" }], {
        duration: 500,
      });
      continue;
    }
    if (sound === "horn") {
      for (const f of [73, 98, 148, 220])
        audio.hit(f, f * 0.965, 0.097 / (1 + d / 202), 3.7, false, 0);
      continue;
    }
    if (sound === "assembly") {
      for (let j = 0; j < 3; j++)
        for (const f of [172, 345, 508, 919])
          audio.hit(
            f,
            f * 0.989,
            0.032 / (1 + d / 115),
            2.65,
            false,
            0,
            j * 0.9,
          );
      continue;
    }
    if (d > 56 || (sound === "step" && owner === self.id)) continue;
    const gain =
      (at.level === sim.player.level ? 1 : 0.24) * Math.min(1, 5 / (1 + d));
    const pan = Math.sin(angle(sim.player, at) - yaw);
    if (sound === "warning") {
      audio.hit(612, 435, gain * 0.13, 0.43, false, pan);
      audio.hit(669, 432, gain * 0.09, 0.36, false, pan, 0.17);
    } else if (
      sound === "parry" ||
      sound === "block" ||
      sound === "impact" ||
      sound === "breath"
    ) {
      const tone = sound === "parry" ? 1530 : sound === "impact" ? 680 : 217;
      audio.hit(tone, 104, gain * 0.2, 0.2, true, pan);
      audio.hit(tone * 0.55, 56, gain * 0.19, 0.28, false, pan, 0.04);
    } else if (sound.startsWith("key")) {
      const f = [261.6, 293.7, 329.6, 349.2, 392, 440, 493.88, 523.3][
        +sound.slice(3)
      ];
      for (let j = 1; j <= 4; j++)
        audio.hit(f * j, f * j * 0.998, (gain * 0.16) / j, 1.9 / j, false, pan);
    } else if (sound === "shutter" || sound === "thud") {
      audio.hit(
        sound === "shutter" ? 3300 : 154,
        81,
        gain * 0.28,
        0.14,
        true,
        pan,
      );
      audio.hit(311, 81, gain * 0.17, 0.19, false, pan, 0.063);
    } else if (sound === "stall" || sound === "motor") {
      for (let j = 0; j < (sound === "stall" ? 6 : 28); j++)
        audio.hit(
          82 + (j % 3) * 12,
          32,
          gain * 0.17,
          0.28,
          false,
          pan,
          0.106 * j,
        );
    } else if (sound === "bell" || sound === "music") {
      const tune =
        sound === "bell" ? [753, 757, 744] : [880, 1046, 831, 659, 622];
      tune.forEach((f, j) => {
        audio!.hit(f, f * 0.978, gain * 0.092, 1.08, false, pan, j * 0.265);
        audio!.hit(f * 2.013, f * 2, gain * 0.042, 0.54, false, pan, j * 0.265);
      });
    } else if (sound === "murmur" || sound === "cry") {
      const cry = sound === "cry";
      audio.hit(311, 1570, gain * 0.18, 0.52, true, pan);
      for (const f of [129, 133, 259])
        audio.hit(
          f * (cry ? 2 : 1),
          f * (cry ? 3.14 : 0.79),
          gain * (cry ? 0.127 : 0.052),
          cry ? 1.13 : 0.66,
          false,
          pan,
          0.154,
        );
    } else if (sound === "cloth")
      audio.hit(810, 123, gain * 0.071, 0.34, true, pan);
    else if (sound === "ring" || sound === "glass" || sound === "metal") {
      for (let j = 0; j < 9; j++)
        audio.hit(
          sound === "ring" ? 1480 + (j % 2) * 180 : 2750 - j * 206,
          630 + j * 92,
          gain * 0.19,
          0.36,
          false,
          pan,
          j * (sound === "ring" ? 0.2 : 0.039),
        );
    } else if (sound === "wood" || sound === "slam") {
      audio.hit(426, 112, gain * 0.14, 0.55, false, pan);
      audio.hit(
        1320,
        66,
        gain * (sound === "wood" ? 0.16 : 0.68),
        0.34,
        true,
        pan,
        0.13,
      );
    } else
      audio.hit(
        sound === "click" ? 3400 : 725,
        162,
        gain * 0.21,
        0.18,
        true,
        pan,
      );
  }
};
let jump = false,
  holding: Choice | undefined,
  held = 0,
  inspection = "",
  inspectUntil = 0;
function target() {
  return focus(
    { ...self, ...sim.player, pitch, yaw, crouch: sim.crouch, lift: sim.lift },
    world,
    fit,
    drops,
    lobby.state?.people ?? lobby.people,
    lobby.time,
    lobby.state?.members,
    lobby.state?.spare,
    lobby.state?.fitted,
    lobby.state?.night,
  );
}
function select(slot: number) {
  aim(false);
  self.selected = slot;
  lobby.action({ kind: "select", slot });
  const key = self.slots[slot];
  if (key) report(items[key][0], 1);
}
function finishHold() {
  if (!holding) return;
  const { id, description, hold } = holding;
  if (hold === "Inspect" && description) {
    report(description, 4);
    inspection = drops[id]?.kind ?? "";
    inspectUntil = lobby.time + 3.8;
  } else lobby.action({ kind: "hold", id, verb: hold });
  holding = undefined;
}
window.addEventListener("mousedown", (e) => {
  if (reading() || calling()) return;
  if (
    e.button === 0 &&
    self.slots[self.selected] === "camera" &&
    lobby.running &&
    !free &&
    self.status === "free" &&
    !self.hidden &&
    !self.seated &&
    document.pointerLockElement === canvas
  ) {
    inspection = "";
    holding = undefined;
    zoom = 1;
    shutter = performance.now();
    aim(true);
    return;
  }
  if (
    !lobby.running ||
    free ||
    e.button !== 0 ||
    document.pointerLockElement !== canvas
  )
    return;
  if (self.status === "grab") {
    lobby.action({ kind: "struggle" });
    return;
  }
  if (inspection && lobby.time < inspectUntil) {
    inspection = "";
    report("", 0);
    return;
  }
  if (self.seated) {
    if (self.dining) return;
    lobby.action({ kind: "piano", slot: Math.floor(Math.random() * 8) });
    return;
  }
  const aimed = target();
  if (aimed?.tap === "Break glass") {
    lobby.action({ kind: "tap", id: aimed.id });
    return;
  }
  if (
    lobby.state?.members.some(
      (m) =>
        m.mode !== "sleep" &&
        m.level === self.level &&
        distance(m, sim.player) < 2.4 &&
        Math.abs(wrap(angle(sim.player, m) - yaw)) < 1,
    )
  ) {
    lobby.action({ kind: "hit", yaw });
    return;
  }
  const k = self.slots[self.selected];
  if (k && ["ward", "staff", "hush", "wedge", "diversion"].includes(k)) {
    report(items[k][1]);
    return;
  }
  lobby.action({ kind: k && !tool(k) ? "use" : "hit", yaw });
});
window.addEventListener("wheel", (e) => {
  if (reading() || calling()) return;
  if (aiming) return;
  if (lobby.running && !free && self.status === "free" && e.deltaY)
    select((self.selected + 3 + Math.sign(e.deltaY)) % 3);
});
window.addEventListener("click", (e) => {
  unlock();
  if (
    (lobby.ready && e.target === canvas) ||
    (e.target as HTMLElement).id === "start"
  )
    canvas.requestPointerLock()?.catch(() => {});
});
window.addEventListener("keydown", (e) => {
  if (e.metaKey || e.altKey || !lobby.running) return;
  if (
    e.ctrlKey &&
    ["KeyW", "KeyS", "KeyD", "KeyA", "KeyF", "KeyE", "KeyQ", "KeyR"].includes(
      e.code,
    )
  )
    e.preventDefault();
  unlock();
  if (calling()) return;
  if (e.code === "KeyP" && !e.repeat) {
    aim(false);
    holding = undefined;
    keys.clear();
    toggleJournal();
    return;
  }
  if (reading() || calling()) return;
  if (e.code === "KeyG" && !free && !e.repeat && !aiming) {
    holding = undefined;
    lobby.action({ kind: "guard", verb: "up" });
    return;
  }
  if (self.seated && !self.dining && /^Digit[1-8]$/.test(e.code)) {
    if (!e.repeat) lobby.action({ kind: "piano", slot: +e.code.slice(-1) - 1 });
    return;
  }
  if (e.code === "F6" || e.code === "KeyV") {
    e.preventDefault();
    if (!e.repeat && !lobby.multi && self.status === "free") {
      holding = undefined;
      inspection = "";
      aim(false);
      pending = false;
      lobby.action({ kind: "guard", verb: "down" });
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
    else if (self.status === "free" && !self.hidden && self.battery > 0)
      light = !light;
    else if (!self.battery) report("Cell depleted");
  }
  if (!free) {
    if (e.code === "KeyE") {
      holding = target();
      held = 0;
    }
    if (e.code === "Space") jump = true;
    if (e.code === "KeyQ") {
      aim(false);
      inspection = "";
      report("", 0);
      lobby.action({ kind: "drop" });
    }
    if (e.code === "KeyR") lobby.action({ kind: "reload" });
    if (/^Digit[123]$/.test(e.code)) select(+e.code.slice(-1) - 1);
    if (e.code === "KeyI" && self.slots[self.selected]) {
      inspection = self.slots[self.selected];
      inspectUntil = lobby.time + 4;
      report(items[inspection][1], 4);
    }
    if (e.code === "Escape" && !document.pointerLockElement) {
      lobby.onLeave();
      lobby.click("leave");
      return;
    }
  }
  keys.add(e.code);
});
window.addEventListener("keyup", (e) => {
  keys.delete(e.code);
  if (e.code === "KeyG" && lobby.running)
    lobby.action({ kind: "guard", verb: "down" });
  if (e.code === "KeyE" && holding?.id === "@phone" && !free) {
    holding = undefined;
    keys.clear();
    aim(false);
    telephone(
      (verb) => lobby.action({ kind: "dial", verb }),
      (v) => audio?.hit(480 + v * 50, 475 + v * 50, 0.07, 0.13),
    );
    return;
  }
  if (e.code === "KeyE" && holding && !free) {
    if (holding.tap)
      lobby.action({ kind: "tap", id: holding.id, verb: holding.tap });
    holding = undefined;
  }
});
window.addEventListener("mousemove", (e) => {
  if (document.pointerLockElement !== canvas || !lobby.running) return;
  if (free) return free.look(e.movementX * 0.00224, -e.movementY * 0.00224);
  yaw += (e.movementX * 0.00224) / (aiming ? zoom : 1);
  pitch = clamp(
    pitch - (e.movementY * 0.00224) / (aiming ? zoom : 1),
    -1.05,
    1.22,
  );
});
window.addEventListener("blur", () => {
  if (lobby.running) lobby.action({ kind: "guard", verb: "down" });
  keys.clear();
  holding = undefined;
});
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
  pitch = clamp(pitch + axis("ArrowUp", "ArrowDown") * step * 1.5, -1.05, 1.22);
  previous = sim.snapshot(yaw);
  if (holding) {
    const current = target();
    if (current?.id !== holding.id || current.hold !== holding.hold)
      holding = undefined;
    else if (holding.hold && (held += step) >= (holding.seconds ?? 0.53))
      finishHold();
  }
  const enabled =
    self.status === "free" &&
    !self.hidden &&
    !self.seated &&
    !reading() &&
    !calling();
  const wasAirborne = sim.lift > 0;
  sim.tick(
    {
      forward: enabled ? axis("KeyW", "KeyS") : 0,
      right: enabled ? axis("KeyD", "KeyA") : 0,
      yaw,
      jump: enabled && jump,
      towing: self.drag >= 0 || self.guarding || self.stagger > lobby.time,
      sprint:
        !self.guarding && (keys.has("ShiftLeft") || keys.has("ShiftRight")),
      quiet: keys.has("KeyC") || keys.has("ControlLeft"),
      light,
    },
    true,
  );
  if (
    enabled &&
    sim.lift === 0 &&
    sim.cues.some((v) => v === "wood" || v === "gravel") &&
    wasAirborne
  )
    lobby.action({ kind: "land" });
  if (sim.shattered) {
    lobby.action({
      kind: "tap",
      id: String(fit.list.indexOf(sim.shattered)),
      verb: "vault",
    });
    sim.shattered = undefined;
  }
  jump = false;
  lobby.advance({
    ...sim.player,
    yaw,
    pitch,
    speed: sim.speed,
    light,
    crouch: sim.crouch,
    lift: sim.lift,
    epoch: self.epoch,
  });
  audio?.update(sim, yaw, !!lobby.state?.night.sail);
}
let bladeAt = 0;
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
  let print: number | undefined;
  const beams: Beam[] = [];
  let foreground: number | undefined;
  const cast = renderer.cast;
  cast.reset();
  clearAttention();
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
    if (self.status === "taken" || self.status === "down") {
      const buffered = lobby.buffers.get(self.id)?.sample(lobby.time);
      if (buffered && buffered.epoch === self.epoch) {
        player.x = buffered.x;
        player.z = buffered.z;
        player.y = world.height(buffered);
      }
    }
    const keeper =
      lobby.buffers.get(-1)?.sample(lobby.time) ??
      blend(previous.keeper, next.keeper, sum / step);
    const pulling = lobby.state?.pulling ?? false;
    // Use the close-up camera without starting the old autonomous reset timer.
    sim.death =
      self.status === "grab"
        ? Math.max(0.01, lobby.time - self.until + (lobby.multi ? 2.25 : 3))
        : 0;
    view = shot(
      sim,
      dynamic,
      yaw,
      pitch,
      player,
      keeper,
      pulling,
      !!lobby.state?.night.sail,
    );
    view.time += weatherOffset;
    sim.death = 0;
    if (self.hidden) {
      const f = fit.list[+self.hidden];
      if (locker(f)) {
        view.eye = [f.x, f.y + 1.754, f.z - 0.285];
        view.yaw = Math.PI + clamp(wrap(yaw - Math.PI), -1.08, 1.08);
        view.pitch = clamp(pitch, -0.62, 0.62);
      } else if (f.kind === "booth" || f.kind === "linen") {
        view.eye = [f.x, f.y + (f.kind === "booth" ? 1.43 : 0.58), f.z - 0.63];
        view.yaw = Math.PI + clamp(wrap(yaw - Math.PI), -1.28, 1.28);
      } else view.eye = [f.x, f.y + 0.183, f.z];
      view.black = 0.16;
    }
    if (self.status === "down" || self.status === "taken") {
      view.eye[1] = player.y + 0.39;
      view.fear = 0.86;
      if (self.status === "taken")
        view.eye[1] += 0.024 * Math.sin(sim.enemy.stride * 2);
    }
    if (self.status === "grab")
      view.black = 0.25 * smooth(0.28, 0, self.until - lobby.time);
    if (self.status === "dead" || safe(self)) {
      const other = lobby.state?.people.find(
        (n) => n.online && n.status === "free" && !n.hidden,
      );
      if (!other) view.black = 1;
      else {
        const watched =
          lobby.buffers.get(other.id)?.sample(lobby.time) ?? other;
        view.eye = [
          watched.x,
          world.height(watched) + 1.64 - other.crouch * 0.6 + other.lift,
          watched.z,
        ];
        view.yaw = watched.yaw;
        view.pitch = watched.pitch ?? other.pitch;
        view.flash = +other.light;
        view.underground = watched.level === -1;
        view.black = 0.18;
      }
    }
    if (self.status === "dead" && !lobby.multi)
      view.black =
        0.25 + 0.75 * smooth(0, 0.62, lobby.time - self.until + 2.35);
    if (lobby.state?.lostAt)
      view.black = Math.max(
        view.black,
        smooth(1.7, 0.5, lobby.state.lostAt - lobby.time),
      );
    if (self.seated) {
      view.eye = self.dining ? [9.77, 6.83, 3.15] : [-26.84, 6.79, 3.19];
      const facing = self.dining ? Math.PI : 0;
      view.yaw = facing + clamp(wrap(yaw - facing), -1.37, 1.37);
    }
    if (free) {
      clearHud();
      hideNotes();
    } else
      updateHud(
        self,
        sim.stamina,
        target(),
        holding ? held / (holding.seconds ?? 0.53) : 0,
        !lobby.multi,
      );
    const eye = free?.eye ?? view.eye;
    const night = lobby.state?.night;
    if (lobby.state && night) {
      stage(dynamic, lobby.state, lobby.time, eye);
      airlift(dynamic, night, lobby.time, eye, beams);
      if (
        night.rescue &&
        lobby.time > night.rescue - 34 &&
        (!night.departed || lobby.time < night.departed + 13) &&
        now > bladeAt
      ) {
        const [x, y, z] = aircraft(night, lobby.time);
        const gain =
          0.22 / (1 + Math.hypot(x - eye[0], y - eye[1], z - eye[2]) / 19);
        const pan = Math.sin(angle({ x: eye[0], z: eye[2] }, { x, z }) - yaw);
        audio?.hit(82, 34, gain, 0.25, false, pan);
        audio?.hit(310, 91, gain * 0.73, 0.19, true, pan);
        bladeAt = now + 118;
      }
      if (aiming) zoom = 1 + 2 * smooth(180, 1750, performance.now() - shutter);
      const sight = aiming || pending;
      if (!free) {
        if (sight) view.zoom = zoom;
        const score = sight
          ? qualify(
              { ...self, ...sim.player, pitch, yaw },
              world,
              lobby.state.members,
              lobby.time,
              night,
              zoom,
              canvas.width / canvas.height,
            )
          : -1;
        notes(self, lobby.state, lobby.time, sight, zoom, score);
        if (pending && self.status === "free" && !self.hidden) {
          print = score;
          lobby.action({
            kind: "photo",
            yaw,
            pitch,
            at: lobby.time,
            aspect: canvas.width / canvas.height,
            zoom,
          });
          report(
            score < 0 ? "Exposure saved   ·   P" : evidence[score] + "   ·   P",
            1.3,
          );
        }
      }
      pending = false;
    }
    refreshPanels(eye);
    equipment(dynamic, drops, fit, lobby.time, eye, beams);
    for (const id in fit.changes) {
      const f = fit.list[+id],
        age = lobby.time - fit.changes[id].at;
      if (f?.kind !== "window" || age < 0 || age > 1.1) continue;
      for (let j = 0; j < 58; j++) {
        const a = j * 7.33,
          h =
            f.y +
            1.91 +
            Math.sin(j) * 0.93 +
            age * (1.9 * Math.sin(a) - 5 * age);
        if (h < f.y) continue;
        const u = f.w * 0.45 * Math.cos(j * 11),
          d = age * Math.sin(a) * 2.5;
        const x = f.x + (f.side ? d : u),
          z = f.z + (f.side ? u : d);
        dynamic.tri(
          [x, h, z],
          [x + 0.09 * Math.cos(a + age * 7), h + 0.057, z + 0.083],
          [x + 0.023, h + 0.129, z - 0.037],
          0x0cccb9a3,
        );
      }
    }
    if (lobby.state?.spare && Math.hypot(eye[0] - hook.x, eye[2] - hook.z) < 24)
      hanging(dynamic);
    if (
      lobby.state?.fitted &&
      Math.hypot(eye[0] - rail.x, eye[2] - rail.z) < 24
    )
      hanging(dynamic, true);
    for (const m of lobby.state?.members ?? []) {
      const d = Math.hypot(eye[0] - m.x, eye[2] - m.z);
      if (d > 57) continue;
      const q = lobby.buffers.get(10 + m.id)?.sample(lobby.time);
      const pos = q
        ? {
            ...m,
            x: q.x,
            z: q.z,
            level: q.level ?? m.level,
            yaw: q.yaw,
            speed: q.speed,
          }
        : m;
      const mark = m.task === undefined ? undefined : estate.stations?.[m.task];
      if (mark && !tasks.has(m.id)) tasks.set(m.id, { mark, weight: 0 });
      const pose = tasks.get(m.id);
      if (pose) {
        pose.weight = clamp(
          pose.weight + delta * (pose.mark === mark ? 1.39 : -3.52),
        );
        if (!pose.weight || m.mode === "sleep") tasks.delete(m.id);
      }
      if (
        !free &&
        !night?.sail &&
        !reading() &&
        !calling() &&
        self.status === "free" &&
        !self.hidden
      ) {
        const weight = pose?.weight ?? 0;
        const point = pose
          ? {
              ...pos,
              x: pos.x + (pose.mark.x - pos.x) * weight,
              z: pos.z + (pose.mark.z - pos.z) * weight,
            }
          : pos;
        markActor(
          self,
          point,
          world,
          view,
          lobby.time,
          mark?.kind === "supper" || mark?.kind === "keys" ? 0.33 * weight : 0,
        );
      }
      regalia(
        dynamic,
        pos,
        world.height(pos),
        lobby.time,
        d,
        undefined,
        0,
        tasks.get(m.id),
        beams,
      );
    }
    finishAttention();
    const crew = [...(lobby.state?.people ?? lobby.people)].sort(
      (a, b) => +(a.id === lobby.id) - +(b.id === lobby.id),
    );
    for (const p of crew) {
      if (!p.online || safe(p)) continue;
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
            crouch: interpolated.crouch ?? p.crouch,
            lift: interpolated.lift ?? p.lift,
            pitch: interpolated.pitch ?? p.pitch,
          }
        : p;
      if (
        distance(person, {
          x: (free ?? view).eye[0],
          z: (free ?? view).eye[2],
        }) > 100
      )
        continue;
      if (
        person.hidden ||
        (mine && !free && (aiming || print !== undefined || self.seated))
      )
        continue;
      if (
        (self.status === "dead" || safe(self)) &&
        person.status === "free" &&
        Math.hypot(person.x - view.eye[0], person.z - view.eye[2]) < 0.3
      )
        continue;
      if (mine) {
        person.aim = aiming;
        person.lift = sim.lift;
        person.crouch = sim.crouch;
        if (holding?.hold && holding.hold !== "Inspect" && held > 0.12)
          person.gestureEnd = lobby.time + 0.27 + 0.1 * Math.sin(held * 14);
        person.light = light;
        person.pitch = pitch;
      }
      if (person.seated) {
        Object.assign(person, {
          x: person.dining ? 9.77 : -26.84,
          z: person.dining ? 3.15 : 3.19,
          yaw: person.dining ? Math.PI : 0,
          pitch: -0.42,
          speed: 0,
          crouch: 1,
        });
      }
      const pulled = person.status === "taken" && pulling;
      if (pulled) {
        person.yaw = angle(person, keeper);
        person.pitch = 0.18;
      }
      const h = cast.animate(
        person,
        mine ? player.y : world.height(person),
        delta,
        lobby.time,
        mine && !free ? view : undefined,
        false,
        pulled,
      );
      if (mine && !free) foreground = dynamic.size;
      if (person.robe >= 0 && person.status === "free") {
        if (mine && !free)
          sleeves(dynamic, cast.matrices, person.character, person.robe);
        else
          regalia(
            dynamic,
            { ...person, id: person.robe, mode: "walk", bare: false },
            world.height(person) + person.lift,
            lobby.time,
            Math.hypot(eye[0] - person.x, eye[2] - person.z),
            h,
            person.crouch,
          );
      }
      if (person.status === "free" && !person.seated)
        hands(
          dynamic,
          person,
          h,
          beams,
          lobby.time,
          mine && !free ? view : undefined,
        );
    }
  }
  if (!free && lobby.running && inspection && lobby.time < inspectUntil) {
    const d = 0.71 * Math.cos(pitch),
      [x, y, z] = view.eye;
    prop(
      dynamic,
      inspection,
      [
        x + d * Math.sin(yaw),
        y + 0.71 * Math.sin(pitch),
        z - d * Math.cos(yaw),
      ],
      yaw + lobby.time * 1.52,
      -0.1,
      true,
    );
  }
  const camera = free?.view() ?? view;
  const n = lobby.state?.night;
  if (n) {
    camera.dark = n.dark;
    camera.beaconOut = !!n.blast;
    camera.launch = n.launched
      ? Math.min(160, Math.max(0, lobby.time - n.castOff) ** 1.55)
      : 0;
    camera.depart = n.sail
      ? Math.min(180, Math.max(0, lobby.time - n.sail) ** 1.4)
      : 0;
  }
  if (n?.ending && lobby.running) {
    clearHud();
    const elapsed = clamp(9 + lobby.time - n.ending, 0, 9);
    const yacht =
      !!n.sail &&
      (!n.launched ||
        n.castOff < n.sail ||
        (n.castOff === n.sail && self.status === "yacht"));
    const shift = yacht ? (camera.depart ?? 0) : (camera.launch ?? 0);
    const x = yacht ? 197 + shift : 5.48 - 0.63 * shift,
      z = yacht ? 20 - shift * 1.6 : 162.5 + shift;
    // A wide shot from beyond the bow keeps the island in the background.
    camera.eye = yacht
      ? [x + 27, 10 + elapsed * 0.8, z + 22]
      : [x - 12, 5 + elapsed * 0.57, z + 10];
    camera.yaw = angle({ x: camera.eye[0], z: camera.eye[2] }, { x, z });
    camera.pitch = yacht ? -0.13 - elapsed * 0.02 : -0.16 - elapsed * 0.03;
    if (
      n.departed &&
      lobby.time - n.departed < 10 &&
      lobby.state?.people.some((p) => p.status === "airlift")
    ) {
      const [x, y, z] = aircraft(n, lobby.time);
      camera.eye = [-32, 9 + elapsed * 1.6, 29];
      camera.yaw = angle({ x: -32, z: 29 }, { x, z });
      camera.pitch = Math.atan2(
        y + 1.6 - camera.eye[1],
        Math.hypot(x + 32, z - 29),
      );
    }
    camera.underground = false;
    camera.fear = camera.flash = camera.shock = 0;
    camera.black = Math.max(smooth(0.7, 0, elapsed), smooth(7, 9, elapsed));
  }
  renderer.draw(camera, dynamic, beams, foreground);
  if (print !== undefined) {
    const start = lobby.start;
    canvas.toBlob(
      (b) => {
        if (b && lobby.running && start === lobby.start) lobby.publish(b);
      },
      "image/webp",
      0.84,
    );
    canvas.animate(
      [{ filter: "brightness(0.15)" }, { filter: "brightness(1)" }],
      { duration: 138 },
    );
  }
  queued++;
  void renderer.gpu.queue.onSubmittedWorkDone().then(() => queued--);
}
requestAnimationFrame(frame);

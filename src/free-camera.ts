import type { Camera } from "./render.ts";
import type { V } from "./geometry.ts";
import { clamp } from "./world.ts";

// Independent of player state, collision geometry and the simulation clock.
export class FreeCamera {
  eye: V;
  yaw: number;
  pitch: number;
  flash: number;
  time: number;

  constructor(view: Camera) {
    this.eye = [...view.eye];
    this.yaw = view.yaw;
    this.pitch = view.pitch;
    this.flash = view.flash;
    this.time = view.time;
  }

  overview() {
    this.eye = [0, 230, 4];
    this.yaw = 0;
    this.pitch = -1.57; // Keep lookAt's forward and up axes independent.
  }

  look(horizontal: number, vertical: number) {
    this.yaw += horizontal;
    this.pitch = clamp(this.pitch + vertical, -1.57, 1.57);
  }

  move(dt: number, keys: ReadonlySet<string>) {
    this.time += dt;
    const axis = (a: string, b: string) => +keys.has(a) - +keys.has(b);
    this.look(
      axis("ArrowRight", "ArrowLeft") * dt * 1.99,
      axis("ArrowUp", "ArrowDown") * dt * 1.5,
    );
    const forward = axis("KeyW", "KeyS"),
      right = axis("KeyD", "KeyA");
    const up =
      +(keys.has("KeyE") || keys.has("Space")) -
      +(keys.has("KeyQ") || keys.has("KeyC"));
    const speed = keys.has("ShiftLeft") || keys.has("ShiftRight") ? 68 : 11;
    const length = (dt * speed) / Math.max(1, Math.hypot(forward, right, up));
    const sin = Math.sin(this.yaw),
      cos = Math.cos(this.yaw);
    // Fly along the view ray. Vertical keys always follow the world axis.
    const flat = forward * Math.cos(this.pitch);
    this.eye[0] += (sin * flat + cos * right) * length;
    this.eye[1] += (forward * Math.sin(this.pitch) + up) * length;
    this.eye[2] += (sin * right - cos * flat) * length;
  }

  view(): Camera {
    const { eye, yaw, pitch, time, flash } = this;
    return {
      eye,
      yaw,
      pitch,
      time,
      flash,
      storm: 0,
      fear: 0,
      shock: 0,
      black: 0,
      underground:
        eye[1] < 5 && Math.abs(eye[0]) < 149 && eye[2] > -56 && eye[2] < 35,
    };
  }
}

import { type Cue, type Session, angle } from "./simulation.ts";
import { distance, sheltered, shore, clamp } from "./world.ts";

// All sources are synthesized locally. The audio context starts on a user gesture.
export class Sound {
  ctx = new AudioContext();
  mix = this.ctx.createGain();
  noise = this.ctx.createBuffer(
    1,
    this.ctx.sampleRate * 5,
    this.ctx.sampleRate,
  );
  surf = this.ctx.createGain();
  wind = this.ctx.createGain();
  unease = this.ctx.createGain();
  heart = 0;
  roomCue = 0;
  drip = 0;
  constructor() {
    const c = this.ctx;
    this.mix.gain.value = 0.45;
    const limiter = c.createDynamicsCompressor();
    this.mix.connect(limiter).connect(c.destination);
    const samples = this.noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    for (const [gain, freq] of [
      [this.surf, 830],
      [this.wind, 2900],
      [this.unease, 145],
    ] as const) {
      const node = c.createBufferSource(),
        filter = c.createBiquadFilter();
      node.buffer = this.noise;
      node.loop = true;
      filter.type = "lowpass";
      filter.frequency.value = freq;
      gain.gain.value = 0;
      node.connect(filter).connect(gain).connect(this.mix);
      node.start(0, Math.random() * 3);
    }
    for (const hz of [43.65, 65.41, 87.6, 130.3]) {
      const osc = c.createOscillator(),
        gain = c.createGain();
      osc.frequency.value = hz;
      gain.gain.value = 0.087;
      osc.connect(gain).connect(this.unease);
      osc.start();
    }
  }
  hit(
    freq: number,
    end: number,
    amp: number,
    seconds: number,
    noise = false,
    pan = 0,
    delay = 0,
  ) {
    const c = this.ctx,
      t = c.currentTime + delay,
      g = c.createGain(),
      p = c.createStereoPanner();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(
      Math.max(0.0002, amp),
      t + Math.min(0.025, seconds * 0.15),
    );
    g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    p.pan.value = clamp(pan, -1, 1);
    g.connect(p).connect(this.mix);
    if (noise) {
      const s = c.createBufferSource(),
        filter = c.createBiquadFilter();
      s.buffer = this.noise;
      s.loop = true;
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(freq, t);
      filter.frequency.exponentialRampToValueAtTime(end, t + seconds);
      s.connect(filter).connect(g);
      s.start(t, Math.random() * 4);
      s.stop(t + seconds);
    } else {
      const s = c.createOscillator();
      s.frequency.setValueAtTime(freq, t);
      s.frequency.exponentialRampToValueAtTime(end, t + seconds);
      s.connect(g);
      s.start(t);
      s.stop(t + seconds);
    }
  }
  play(cue: Cue, s: Session, yaw: number) {
    const p = s.player,
      k = s.enemy;
    switch (cue) {
      case "water": {
        const gain = s.quiet ? 0.07 : 0.23;
        this.hit(6300, 810, gain, 0.33, true);
        this.hit(214, 638, gain * 0.36, 0.16, false, 0.25, 0.074);
        this.hit(1050, 230, gain * 0.41, 0.59, true, -0.38, 0.19);
        break;
      }
      case "boot": {
        const d = Math.hypot(
          distance(p, k),
          s.world.height(p) - s.world.height(k),
        );
        if (d > 24) break;
        const gain = clamp(1 - d / 24) ** 2 * (s.world.clear(p, k) ? 1 : 0.46);
        const pan = Math.sin(angle(p, k) - yaw);
        this.hit(124, 42, gain * 0.42, 0.36, false, pan);
        this.hit(1650, 140, gain * 0.69, 0.28, true, pan);
        break;
      }
      case "catch":
        this.hit(3650, 112, 0.81, 1.16, true);
        for (const hz of [132, 141, 197, 412, 963])
          this.hit(hz, hz * 0.29, 0.195, 1.34);
        break;
      case "alert":
        this.hit(680, 171, 0.13, 1.8, true);
        this.hit(208, 93, 0.055, 2.4);
        break;
      case "thunder":
        this.hit(300, 54, 0.96, 4.7, true);
        this.hit(77, 32, 0.21, 4.8);
        this.hit(190, 57, 0.8, 4, true, 0.42, 0.39);
        break;
      case "switch":
        this.hit(4000, 600, 0.18, 0.096, true);
        break;
      case "gasp":
        this.hit(1450, 380, 0.24, 1.35, true);
        break;
      default: {
        const amp = s.quiet ? 0.065 : 0.22;
        this.hit(
          (cue === "wood" ? 155 : 112) + Math.random() * 21,
          48,
          amp,
          0.174,
        );
        this.hit(cue === "gravel" ? 5600 : 2200, 318, amp, 0.24, true);
        if (cue === "wood") this.hit(423, 279, 0.032, 0.24, false, -0.32, 0.08);
      }
    }
  }
  update(s: Session, yaw: number, active = true) {
    const t = this.ctx.currentTime,
      p = s.player;
    const inside = p.level === -1 || sheltered(p.x, p.z);
    const fear = !active
      ? 0
      : clamp(
          1 -
            Math.hypot(
              distance(p, s.enemy),
              s.world.height(p) - s.world.height(s.enemy),
            ) /
              19,
        );
    const pan = Math.sin(angle(p, s.enemy) - yaw);
    if (p.level === -1 && t > this.drip) {
      const side = Math.sin(t * 7),
        f = 510 + Math.random() * 370;
      for (let j = 0; j < 3; j++)
        this.hit(
          f,
          1.67 * f,
          0.057 / (j + 1),
          0.26,
          false,
          j % 2 ? -side : side,
          j * 0.19,
        );
      this.drip = t + 1.3 + Math.random() * 3;
    }
    if (t > this.roomCue) {
      this.roomCue = t + 4 + Math.random() * 7;
      const at = (x: number, z: number, r: number) =>
        Math.hypot(p.x - x, p.z - z) < r;
      if (p.level === -1) {
        // Pipe hammer, then a late metallic answer down the corridor
        this.hit(317, 68, 0.22, 0.85, true, -pan);
        for (const f of [171, 353, 692])
          this.hit(f, f * 0.96, 0.053, 2.4, false, pan, 0.41);
      } else if (at(108, -96, 21) || at(20, 86, 7)) {
        for (const off of [0, 0.16, 0.68, 1.56, 1.72]) {
          this.hit(3600, 450, 0.069, 0.27, true, -0.37, off);
          this.hit(892, 887, 0.024, 0.128, false, -0.37, off);
        }
      } else if (at(28, -108, 32) || at(-154, -57, 16)) {
        for (const f of [98, 146.8, 197, 293.2, 393.6])
          this.hit(f, f * 0.997, 0.042, 6, false, 0.31);
      } else if (at(-24, 4, 9) || (p.level === 3 && at(0, 5, 21))) {
        for (const f of [207.65, 208.3, 415.3])
          this.hit(
            f,
            f - 0.8,
            0.058,
            4,
            false,
            Math.sin(angle(p, { x: p.level === 3 ? 0 : -24, z: 4 }) - yaw),
          );
      } else if (inside) {
        this.hit(514, 275, 0.068, 1.5, true, pan);
        this.hit(127, 93, 0.054, 1.06, false, pan, 0.62);
      }
    }
    this.surf.gain.setTargetAtTime(
      (inside ? 0.03 : 0.12 + 0.19 * clamp(1 - shore(p.x, p.z) / 17)) *
        (0.82 + 0.28 * Math.sin(t * 0.93)),
      t,
      0.34,
    );
    this.wind.gain.setTargetAtTime(inside ? 0.009 : 0.053, t, 0.33);
    this.unease.gain.setTargetAtTime(
      0.17 + fear * 0.49 + (inside ? 0.22 : 0),
      t,
      0.3,
    );
    if (t > this.heart && fear > 0.2 && !s.death) {
      this.hit(82, 36, 0.19 * fear, 0.27);
      this.hit(71, 32, 0.11 * fear, 0.32, false, 0, 0.139);
      this.heart = t + 0.97 - fear * 0.54;
    }
    for (const cue of s.cues) this.play(cue, s, yaw);
  }
}

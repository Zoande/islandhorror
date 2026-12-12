import { type V, type Mesh, color, add, scale } from "./geometry.ts";
import type { Station } from "./world.ts";
import type { Beam } from "./equipment.ts";
import { joinery } from "./panels.ts";
import {
  security,
  type Member,
  watcher,
  guest,
  hook,
  rail,
  fitted,
  spare,
} from "./household.ts";
const { cos, sin, PI } = Math;
const black = color(0x121015, 7),
  ink = color(0x1d1921, 7),
  brass = color(0xd79c49, 4),
  silver = color(0xa6a692, 4),
  wax = color(0xebe0c2, 4),
  lip = color(0x682022, 4),
  flame = color(0xffab55, 6),
  thread = color(0xd9c298, 7),
  tear = color(0x95302a, 7);
const swatches = [
  0x495255, 0x646e61, 0x2e413e, 0x475757, 0x4c3b4e, 0x57736d, 0x4f4542,
  0x3e3a34, 0x393543, 0x73132a, 0x5e1132, 0x822321, 0x211e24, 0x221f28,
  0x151820, 0xede0c6, 0x24352e, 0x374039, 0xd5d7c6, 0x91bbb0, 0x5b4c42,
  0x55423b, 0x314453, 0x972d30, 0x183342, 0x6a172f, 0x3c2643, 0x734227,
  0x451423, 0x4c0c14, 0x273c36, 0x582339, 0x15151c, 0x20232b, 0x424e49,
  0x56172c, 0x622128,
].map((x) => color(x, 7));
const braid = (id: number) =>
  guest(id) || watcher(id) ? brass : id === spare ? tear : silver;
const mix = (a: V, b: V, t: number) => add(scale(a, 1 - t), scale(b, t));
export function sleeves(
  mesh: Mesh,
  bones: Float32Array,
  character: number,
  id: number,
) {
  for (let a = 0; a < 2; a++) {
    const pos = (i: number) =>
      Array.from(
        bones.subarray(
          (character * 14 + i + a) * 16 + 12,
          (character * 14 + i + a) * 16 + 15,
        ),
      ) as V;
    const elbow = pos(10),
      wrist = pos(12);
    mesh.rod(elbow, wrist, 0.106, 0.074, swatches[id], 12);
    for (const t of [0.72, 0.88])
      mesh.rod(
        mix(elbow, wrist, t),
        mix(elbow, wrist, t + 0.06),
        0.11 - t * 0.033,
        0.109 - t * 0.033,
        braid(id),
        12,
      );
  }
}
export function hanging(mesh: Mesh, upstairs = false) {
  const spot = upstairs ? rail : hook;
  const { point: p, box: b } = joinery(
    mesh,
    spot.x,
    upstairs ? 10.04 : 5.05,
    spot.z,
    PI,
  );
  for (let i = -3; i <= 3; i++)
    b(
      i === 0 ? (upstairs ? brass : tear) : swatches[upstairs ? fitted : spare],
      i * 0.055,
      1.119 + 0.036 * sin(i),
      -0.02 * cos(i * 3),
      0.065,
      1.31,
      0.066,
    );
  if (upstairs) {
    for (let i = -3; i <= 3; i++)
      mesh.rod(
        p(i * 0.03, 1.77, -0.155),
        p(i * 0.04, 1.86 - 0.014 * Math.abs(i), -0.13),
        0.017,
        0.001,
        brass,
      );
  } else {
    b(thread, 0.072, 1.02, -0.054, 0.155, 0.191, 0.021);
    for (let i = 0; i < 5; i++)
      b(tear, 0.013 + i * 0.03, 1.095, -0.068, 0.011, 0.036, 0.009);
  }
  for (const s of [-1, 1])
    mesh.rod(
      p(0, 1.94, 0.014),
      p(s * 0.161, 1.715, -0.012),
      0.016,
      0.031,
      black,
      5,
    );
  mesh.blob(p(0, 1.675, -0.092), [0.113, 0.158, 0.087], wax);
  for (const i of [-1, 1])
    mesh.blob(p(i * 0.048, 1.71, -0.166), [0.033, 0.013, 0.012], black, 6);
}

// Geometry in metres. Only the role, task and transform cross the wire.
// The same pattern is tailored onto a survivor using their own hand targets.
export function regalia(
  mesh: Mesh,
  m: Member,
  ground: number,
  time: number,
  range: number,
  hands?: V[],
  crouch = 0,
  pose?: { mark: Station; weight: number },
  beams?: Beam[],
) {
  const { id, mode } = m;
  const mark = pose?.mark,
    mixPose = pose?.weight ?? 0;
  const x = m.x + ((mark?.x ?? m.x) - m.x) * mixPose,
    z = m.z + ((mark?.z ?? m.z) - m.z) * mixPose;
  const turn = (mark?.yaw ?? m.yaw) - m.yaw;
  const yaw = m.yaw + Math.atan2(sin(turn), cos(turn)) * mixPose;
  const intent = !hands ? m.intent : undefined;
  const job = intent ? undefined : mark?.kind;
  const seated = job === "keys" || job === "supper" ? mixPose : 0;
  const drop = seated * (job === "keys" ? 0.386 : 0.295);
  const near = range < 13,
    mid = range < 27,
    sleep = mode === "sleep",
    alert = mode === "call",
    inspect = mode === "look",
    sentry = watcher(id),
    wine = guest(id),
    bare = m.bare;
  const t = time + id * 13.31,
    walk = Math.min(1, m.speed / 1.26),
    stride = sin(t * (m.speed > 3 ? 9.8 : 5.45)) * walk;
  const h = sentry ? 1.088 : 1 + 0.018 * ((id % 4) - 2);
  const dy = sleep ? 0 : 0.008 * sin(t * 2.7) + 0.032 * stride * stride;
  const f = sleep
    ? Math.max(0, Math.min(1, 1 - ((m.beat ?? 0) - time) / 1.06))
    : 0;
  const fall = f * f * (3 - 2 * f);
  const sag = 0.23 * sin(f * PI);
  const { point: local } = joinery(
    mesh,
    x,
    ground + 0.22 * fall + 0.92 * fall * (1 - fall),
    z,
    yaw,
    (fall * PI) / 2 + 0.038 * sin(PI * f * 4) * fall,
  );
  const p = (u: number, v: number, w: number): V =>
    local(
      u,
      h * v +
        (v > 0.45 ? dy : 0) -
        Math.min(1, v) * crouch * 0.59 -
        drop * Math.max(0, Math.min(1, (v - 0.44) / 0.49)) -
        (0.95 * fall + sag * Math.min(1, v)),
      w +
        (intent === "flinch" ? 0.14 : 0) * Math.max(0, v - 0.54) -
        seated * Math.max(0, Math.min(1, (0.95 - v) / 0.39)) * 0.354,
    );
  const staff = !wine && !sentry,
    guard = security(id),
    doctor = id === 5 || id === 18 || id === 19;
  const portrait =
    id === 9 &&
    !hands &&
    m.level === 2 &&
    m.z < -23 &&
    time % 720 >= 294 &&
    time % 720 < 360 &&
    time % 20 < 8;
  const col = bare ? ink : swatches[id],
    trim = bare ? black : braid(id);
  const line = (a: V, b: V, r: number, c: number, end = r, n = near ? 8 : 5) =>
    mesh.rod(a, b, r, end, c, n);
  const bead = (a: V, r: number, c: number) => mesh.blob(a, [r, r, r], c, 6);
  const shadow = wine && !bare ? color(0x350f20, 7) : black;
  for (const s of [-1, 1]) {
    const f = s * stride;
    const ankle = p(s * 0.105, 0.104 + Math.max(0, f) * 0.124, f * 0.211);
    const knee = p(s * 0.105, 0.51, 0);
    line(ankle, knee, 0.059, black, 0.075);
    line(knee, p(s * 0.102, 0.91, 0), 0.075, black, 0.098);
    line(
      ankle,
      p(s * 0.105, 0.062 + Math.max(0, f) * 0.124, f * 0.211 - 0.163),
      0.083,
      ink,
      0.055,
    );
  }
  // Bias-cut pleats, narrower at the waist. The hem drags behind each boot.
  const n = near ? 28 : mid ? 18 : 10;
  function ring(v: number, w: number, d: number, shift = 0) {
    return Array.from({ length: n }, (_, i) => {
      const a = (2 * PI * i) / n,
        k = i % 2 ? 0.94 : 1.04;
      return p(
        w * sin(a) * k,
        v + (v < 0.3 ? 0.023 * cos(4 * a + t * 3) * walk : 0),
        shift - d * cos(a) * k + (v < 0.4 ? 0.14 * stride * sin(a) : 0),
      );
    });
  }
  function join(a: V[], b: V[], c: number, edge = false) {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      mesh.quad(
        a[i],
        b[i],
        b[j],
        a[j],
        edge && (i === 0 || j === 0) ? shadow : c,
      );
    }
  }
  const hem = bare
    ? 0.72
    : staff
      ? doctor
        ? 0.54
        : 0.81
      : sentry
        ? 0.094
        : wine
          ? 0.146
          : 0.24;
  let low = ring(
    hem,
    bare || staff ? 0.202 : 0.36,
    bare || staff ? 0.17 : 0.317,
  );
  for (const [v, w, d, c] of [
    [
      hem + 0.024,
      bare || staff ? 0.206 : 0.36,
      bare || staff ? 0.167 : 0.314,
      trim,
    ],
    ...(seated > 0
      ? [
          [0.54, 0.21, 0.169, col],
          [0.81, 0.192, 0.151, col],
        ]
      : []),
    [0.94, 0.17, 0.142, col],
    [1, 0.175, 0.149, shadow],
    [1.365, 0.254, 0.169, col],
    [1.435, 0.12, 0.112, col],
  ]) {
    const next = ring(v, w, d);
    join(low, next, c, true);
    low = next;
  }
  if (!bare) {
    if (staff) {
      for (const s of [-1, 1]) {
        line(
          p(s * 0.11, 1.42, -0.117),
          p(0, 1.21, -0.19),
          0.02,
          doctor ? wax : trim,
        );
        if (near)
          for (let i = 0; i < 4; i++)
            bead(p(s * 0.042, 1.09 + 0.065 * i, -0.168), 0.009, brass);
      }
      join(
        ring(0.939, 0.193, 0.165),
        ring(1, 0.19, 0.162),
        guard ? black : col,
      );
      if (guard) {
        bead(p(0.126, 1.26, -0.161), 0.038, brass);
        line(p(0.209, 0.98, 0), p(0.208, 0.76, 0.032), 0.069, black, 0.046);
        line(p(0.21, 1, 0.065), p(0.21, 1.08, 0.129), 0.036, ink);
        line(p(-0.11, 1.41, 0), p(-0.228, 1.38, 0), 0.052, brass);
      }
      if (doctor) {
        for (const s of [-1, 1])
          line(
            p(s * 0.127, 1.39, -0.138),
            p(s * 0.046, 1.145, -0.186),
            0.012,
            ink,
          );
        bead(p(0.039, 1.136, -0.19), 0.032, silver);
      }
    }
    if ([1, 3, spare].includes(id)) {
      const apron =
        id === 5
          ? color(0xb7c5ad, 7)
          : id === 6
            ? color(0x76513a, 7)
            : color(0x968771, 7);
      for (const s of [-1, 1]) {
        mesh.quad(
          p(0, 0.387, -0.322),
          p(0, 1.012, -0.164),
          p(s * 0.132, 1.012, -0.142),
          p(s * 0.208, 0.387, -0.231),
          apron,
        );
        line(
          p(s * 0.128, 1, -0.143),
          p(s * 0.149, 1.392, -0.148),
          0.014,
          apron,
        );
      }
      if (id === spare)
        mesh.quad(
          p(-0.127, 0.62, -0.271),
          p(-0.127, 0.771, -0.241),
          p(0.025, 0.771, -0.248),
          p(0.025, 0.62, -0.293),
          tear,
        );
    }
    if (!staff) {
      for (const s of [-1, 1]) {
        line(
          p(s * 0.018, 1.015, -0.157),
          p(s * 0.121, 1.391, -0.161),
          0.011,
          trim,
        );
        line(
          p(s * 0.018, 0.959, -0.166),
          p(s * 0.041, hem, -0.342),
          0.009,
          trim,
        );
      }
      join(ring(1.235, 0.285, 0.215), ring(1.484, 0.132, 0.133), col);
      join(ring(1.225, 0.285, 0.215), ring(1.245, 0.284, 0.215), trim);
      if (near) {
        for (const s of [-1, 1])
          for (let i = 0; i < 6; i++)
            bead(
              p(s * i * 0.031, 1.253 + 0.0038 * i * i, -0.232 + 0.0017 * i * i),
              0.012,
              trim,
            );
        line(p(0, 1.265, -0.231), p(0, 1.191, -0.221), 0.025, trim, 0.038);
        bead(p(0, 1.222, -0.248), 0.02, wine ? lip : ink);
      }
    }
  }
  const head = 1.606 + (inspect ? 0.038 : 0.011 * sin(t * 1.14));
  const shift = inspect ? -0.091 : -0.021;
  // A working actor can turn their head without sliding out of a chair.
  const glance =
    inspect && mark
      ? Math.max(
          -0.84,
          Math.min(0.84, Math.atan2(sin(m.yaw - yaw), cos(m.yaw - yaw))),
        )
      : 0;
  const nod = Math.max(-0.59, Math.min(0.62, (m.pitch ?? 0) * 0.57));
  const mask = (u: number, v: number, w: number) =>
    p(
      u * cos(glance) - w * sin(glance),
      head + v * cos(nod) - w * sin(nod),
      w * cos(glance) * cos(nod) + v * sin(nod) + u * sin(glance) + shift,
    );
  // Tailored staff coats and porcelain half masks.
  if (staff || portrait) {
    const skin = color(id % 3 ? 0x89563d : 0x9b7660, 7);
    line(p(0, 1.39, 0), mask(0, 0.041, 0), 0.092, skin, 0.121);
    mesh.blob(mask(0, 0.003, 0), [0.134, 0.179, 0.147], skin, 9);
    mesh.blob(
      mask(0, 0.102, 0.018),
      [0.147, 0.109, 0.147],
      guard ? ink : black,
      8,
    );
    if (guard) line(mask(0, 0.096, 0), mask(0, 0.121, 0), 0.187, black, 0.144);
    if (near)
      for (const s of [-1, 1])
        bead(mask(s * 0.054, 0.019, -0.14), 0.021, black);
  } else {
    line(p(0, 1.39, 0.022), mask(0, 0.095, 0), 0.202, col, 0.143, 12);
    line(mask(0, 0.094, 0), mask(0, 0.195, 0.02), 0.146, col, 0.065, 12);
    line(mask(0, 0.194, 0.02), mask(0, 0.21, 0.023), 0.067, col, 0.001);
  }
  if (id === 9)
    line(p(0, 1.28, 0.074), p(0, 1.597, 0.142), 0.177, shadow, 0.269, 14);
  if (!bare && !portrait) {
    const enamel = sentry ? color(0xaca288, 4) : wax;
    let prev: V[] = [];
    for (const [v, w, d] of [
      [-0.17, 0.032, 0.141],
      [-0.111, 0.079, 0.164],
      [-0.013, 0.115, 0.184],
      [0.079, 0.121, 0.173],
      [0.136, 0.081, 0.15],
      [0.156, 0, 0.123],
    ]) {
      if (staff && v < -0.02) continue;
      const row: V[] = [];
      for (let i = -4; i <= 4; i++) {
        const a = i / 4;
        row.push(mask(a * w, v, -d + 0.069 * a * a));
        if (prev.length && i > -4)
          mesh.quad(
            prev[i + 3],
            row[i + 3],
            row[i + 4],
            prev[i + 4],
            wine && i >= 3 ? brass : enamel,
          );
      }
      prev = row;
    }
    if (mid) {
      for (const s of [-1, 1]) {
        const eye = mask(s * 0.051, 0.019, -0.181);
        if (!sleep) bead(eye, 0.019, black);
        line(
          mask(s * 0.018, 0.012, -0.186),
          eye,
          0.004,
          black,
          sleep ? 0.003 : 0.019,
        );
        line(
          eye,
          mask(s * 0.102, 0.039, -0.149),
          sleep ? 0.003 : 0.019,
          black,
          0.002,
        );
        if (!near || staff) continue;
        line(
          mask(s * 0.014, 0.041, -0.183),
          mask(s * 0.071, 0.068, -0.163),
          0.007,
          trim,
          0.004,
        );
        line(
          mask(s * 0.071, 0.068, -0.163),
          mask(s * 0.109, 0.062, -0.131),
          0.004,
          trim,
          0.002,
        );
        for (let j = 0; j < (wine ? 3 : 1); j++)
          line(
            mask(s * (0.048 + j * 0.013), -0.008, -0.179 + j * 0.007),
            mask(s * (0.052 + j * 0.012), -0.09 + j * 0.022, -0.151),
            0.005,
            wine ? lip : trim,
            0.001,
          );
        mesh.tri(
          mask(0, 0.04, -0.184),
          mask(s * 0.022, -0.055, -0.176),
          mask(0, -0.041, -0.221),
          enamel,
        );
        line(
          mask(0, -0.086, -0.175),
          mask(s * 0.035, -0.08, -0.166),
          0.007,
          lip,
          0.002,
        );
        line(
          mask(0, -0.093, -0.175),
          mask(s * 0.024, -0.092, -0.169),
          0.005,
          lip,
          0.002,
        );
      }
      bead(mask(0, 0.102, -0.175), 0.016, trim);
    }
    if (sentry || wine) {
      for (let i = -4; i <= 4; i++) {
        const d = Math.abs(i);
        line(
          mask(i * 0.032, 0.104, -0.172 + 0.006 * d * d),
          mask(
            i * 0.043,
            (sentry ? 0.381 : 0.191) - d * (sentry ? 0.032 : 0.009),
            -0.127 + 0.005 * d * d,
          ),
          0.019,
          brass,
          0.001,
        );
      }
    }
  } else if (!portrait) {
    if (!sleep) {
      // A reported sleeper comes back in an unmarked mourning shawl.
      join(ring(0.93, 0.22, 0.186), ring(1.33, 0.326, 0.208), black);
      join(ring(1.33, 0.326, 0.208), ring(1.44, 0.14, 0.12), black);
    }
    line(mask(0, -0.085, -0.077), mask(0, 0.087, -0.064), 0.078, shadow, 0.102);
  }
  if (!mid) return;
  const tray =
    [1, 2, 3, 5, 8].includes(id) &&
    !job &&
    !hands &&
    !bare &&
    !sleep &&
    !alert &&
    !intent;
  for (const s of [-1, 1]) {
    const bearing = sentry && s === 1,
      signal = alert && s < 0;
    const task = mode === "work" ? sin(t * 2.81) * 0.036 : 0;
    let hand =
      hands?.[s < 0 ? 0 : 1] ??
      (sleep
        ? p(s * 0.303, 0.78, 0)
        : signal
          ? p(-0.103, 1.539, -0.24)
          : bearing
            ? p(0.316, inspect ? 1.59 : 1.166, -0.38)
            : tray
              ? p(s * 0.218, 1.021, -0.384)
              : wine
                ? p(s * 0.061, 1.08 + task, -0.212)
                : p(s * 0.282, 0.801 + task, -0.087 - s * stride * 0.21));
    if (!hands && !sleep && (guard || id === 0) && inspect)
      hand = p(0.18 * s, 1.24 + 0.12 * s, -0.43 - 0.13 * sin(t * 7 * s));
    if (!hands && id === 18 && m.mode === "work" && time % 30 < 15)
      hand = p(0.145 * s, 1.17 + 0.083 * sin(t * 3), -0.61);
    if (portrait && s > 0) hand = p(0.32, 1.25, -0.35);
    if (job) {
      const cycle = sin(t * 3 + s * 2),
        reach = cos(t * 3.3 + s);
      const target =
        job === "keys"
          ? p(s * 0.196 + cycle * 0.125, 1.252 + 0.025 * reach, -0.619)
          : job === "supper"
            ? p(s * 0.161, 1.267 + 0.055 * cycle, -0.433)
            : job === "chart"
              ? p(s * 0.134 + 0.05 * cycle, 0.974 + 0.032 * reach, -0.61)
              : job === "cook"
                ? p(s * 0.19 + cycle * 0.068, 1.159 + 0.069 * reach, -0.61)
                : p(s * (0.161 + 0.091 * reach), 0.995 + 0.084 * cycle, -0.534);
      hand = mix(hand, target, mixPose);
      if (s > 0 && job === "chart")
        line(hand, add(hand, [0.04, -0.119, 0.05]), 0.008, black);
      if (s > 0 && job === "cook")
        line(hand, add(hand, [0, -0.116, -0.061]), 0.015, brass, 0.036);
    }
    if (intent === "run")
      hand = p(s * 0.245, 1.04 + 0.125 * s * stride, -0.17 - s * stride * 0.32);
    if (intent === "flinch") hand = p(s * 0.154, 1.43 + 0.06 * s, -0.22);
    if (intent === "signal" && s < 0) hand = p(-0.14, 1.58, -0.16);
    if (intent === "wind") {
      const extend = Math.max(0, 1 - Math.abs((m.beat ?? time) - time) / 0.24);
      hand =
        s > 0
          ? p(0.32 - 0.21 * extend, 1.41, -0.09 - 0.68 * extend)
          : p(-0.157, 1.33, -0.37);
    }
    if (intent === "aim" || intent === "fire") {
      const recoil = intent === "fire" ? 0.12 : 0;
      hand = p(0.065 * s, 1.405 + recoil, -0.55 + recoil);
      if (s > 0) {
        const tip = p(0.065, 1.493 + recoil, -0.785 + recoil);
        line(
          p(0.065, 1.493 + recoil, -0.47 + recoil),
          tip,
          0.057,
          black,
          0.046,
        );
        line(hand, p(0.065, 1.49 + recoil, -0.55 + recoil), 0.052, shadow);
        if (recoil) {
          bead(tip, 0.103, flame);
          beams?.push([...tip, 5, 1, 0.47, 0.18, 0]);
        }
      }
    }
    const shoulder = p(s * 0.211, 1.328, 0);
    const elbow = add(mix(shoulder, hand, 0.54), [
      cos(yaw) * s * 0.063,
      sleep ? 0 : -0.119,
      sin(yaw) * s * 0.063,
    ]);
    line(shoulder, elbow, 0.113, col, 0.088);
    line(elbow, hand, 0.098, col, 0.083);
    line(mix(elbow, hand, 0.8), mix(elbow, hand, 0.91), 0.092, trim, 0.088);
    bead(hand, 0.066, shadow);
    if (bearing) {
      if (beams)
        beams.push([
          hand[0],
          hand[1] - 0.239,
          hand[2],
          3.72,
          0.38 + 0.017 * sin(17 * t),
          0.161,
          0.043,
          0,
        ]);
      const at = (u: number, v: number, w = 0) => add(hand, [u, v, w]);
      for (const side of [-1, 1]) {
        line(hand, at(side * 0.088, -0.13), 0.008, brass);
        line(at(side * 0.088, -0.13), at(side * 0.088, -0.328), 0.009, black);
      }
      for (const u of [-0.05, 0.05])
        for (const w of [-0.05, 0.05])
          line(at(u, -0.327, w), at(u, -0.13, w), 0.01, brass);
      for (const v of [-0.294, -0.201])
        line(at(0, v), at(0, v + 0.012), 0.085, black);
      line(at(0, -0.33), at(0, -0.128), 0.076, flame, 0.062);
      line(at(0, -0.162), at(0, -0.098), 0.119, black, 0.032);
      line(at(0, -0.352), at(0, -0.311), 0.087, brass, 0.102);
    }
  }
  if (tray) {
    line(p(0, 1.043, -0.377), p(0, 1.072, -0.377), 0.239, trim, 0.25, 12);
    if (id === 3 || id === 0 || id === 8) {
      for (let j = 0; j < 3; j++)
        line(
          p(-0.159, 1.1 + j * 0.077, -0.37),
          p(0.159, 1.1 + j * 0.077, -0.37),
          0.066,
          id === 8 ? lip : thread,
        );
    } else if (id === 5) {
      for (const i of [-1, 0, 1]) {
        line(
          p(i * 0.092, 1.06, -0.37),
          p(i * 0.092, 1.217, -0.37),
          0.038,
          black,
          0.029,
        );
        line(
          p(i * 0.092, 1.203, -0.37),
          p(i * 0.092, 1.236, -0.37),
          0.022,
          wax,
        );
      }
    } else
      line(p(0, 1.07, -0.38), p(0, 1.204, -0.38), 0.192, silver, 0.033, 14);
  }
}

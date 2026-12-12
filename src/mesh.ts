import { litter, pathDistance } from "./paths.ts";
import { drive, sites, terrain, rng, shore, type Estate } from "./world.ts";
import { Mesh, color, radial, add, scale, type V } from "./geometry.ts";
const { sin, cos, PI } = Math;
const TAU = 2 * PI;
export function landscape(estate: Estate, asset: ArrayBuffer) {
  const m = new Mesh(),
    rand = rng(123457);
  m.grow(asset.byteLength / 4);
  m.bytes.set(new Uint32Array(asset));
  m.size = asset.byteLength / 4;
  const vertex = (x: number, z: number): V => [x, terrain(x, z), z];
  for (let x = -190; x < 190; x += 2)
    for (let z = -164; z < 164; z += 2) {
      if (
        estate.stairs?.some(
          (s) =>
            s.low === -1 &&
            Math.abs(x + 1 - s.x) < s.w / 2 &&
            z >= s.z - s.run &&
            z < s.z,
        )
      )
        continue;
      m.quad(
        vertex(x, z),
        vertex(x + 2, z),
        vertex(x + 2, z + 2),
        vertex(x, z + 2),
        color(0xffffff, 0),
      );
    }
  const trees: V[] = [];
  function palm(
    x: number,
    z: number,
    h: number,
    lean: number,
    az: number,
    compact = false,
  ) {
    const cuts = compact ? 5 : 13,
      segments = compact ? 6 : 13;
    let pos = vertex(x, z);
    trees.push(pos);
    estate.blocks.push([x, z, 0.5, 0.5, 1]);
    const trunk = (t: number) =>
      add(pos, radial(az, lean * t * (2 - t), t * h));
    for (let i = -1; i < cuts; i++) {
      const r = 0.31 - (0.13 * i) / cuts;
      m.rod(
        trunk(i / cuts),
        trunk((i + 1) / cuts),
        r,
        r - 0.037,
        color(i % 2 ? 0x846953 : 0x735844, 11),
      );
    }
    const crown = trunk(1);
    for (let i = 0; i < (compact ? 2 : 8); i++) {
      const a = (TAU * i) / 8;
      m.rod(
        add(crown, radial(a, 0.1, 0.2)),
        add(crown, radial(a, 0.61, -1 - rand())),
        0.15,
        0.016,
        color(0x513824, 11),
        4,
      );
    }
    for (let i = 0; i < (compact ? 11 : 17); i++) {
      const a = az + i * 2.4 + rand() * 0.32,
        l = (3.55 + rand() * 2.2) * Math.min(1, h / 8),
        rise = (i / (compact ? 10 : 16) - 0.67) * l;
      const mid = (t: number) =>
        add(
          crown,
          radial(
            a,
            l * t * (i > 13 ? 0.77 : 1),
            rise * t + l * 1.39 * t * (1 - t),
          ),
        );
      const green = color(
        [0x758542, 0x597441, 0x3c613d, 0x577448, 0x87924d][i % 5],
        8,
      );
      const wing = (s: number, t: number, w: number) =>
        add(mid(t), radial(a + (s * PI) / 2, w, -w * 0.49));
      for (let j = 0; j < segments; j++) {
        let t = j / segments,
          u = (j + 1) / segments;
        for (const s of [-1, 1]) {
          const w =
            (0.38 + 0.27 * rand()) * sin((0.048 + t * 0.94) * PI) ** 0.65;
          const tip = add(wing(s, u, w), radial(a, 0.11 + 0.39 * t, -0.25 * t));
          m.quad(
            mid(t),
            mid(u),
            tip,
            add(wing(s, t, w * 0.97), radial(a, 0.17 * t, -0.19 * t)),
            green,
          );
        }
      }
    }
  }
  // Preserve the silhouette of the old landing and lead the eye inland.
  for (const [x, z, h, lean, a] of [
    [2.3, 142, 11, 1, 2],
    [15.4, 144, 10, 2.4, 0],
    [17.6, 145, 13, 2.6, 0.6],
    [-4, 144, 8, 2, 2],
    [15, 135, 12, 2, -1],
    [-3, 134, 12, 2, 2],
    [9, 17, 12, 1, 1],
    [-9, 17, 10, 1, 3],
    [-24, 14, 9, 1, 3],
    [24, 14, 12, 1, 1],
    [-6, -49, 10, 1, 1],
    [9, -44, 11, 1, 2],
    [4, -52, 8, 1, 1],
    [73, -40, 9, 1, 2],
  ])
    palm(x, z, h, lean, a);
  for (let z = 32; z < 137; z += 11) {
    for (const s of [-1, 1])
      palm(
        drive(z) + s * (z === 87 && s > 0 ? 5.2 : 6 + rand() * 2),
        z,
        8 + rand() * 6,
        1.8,
        s < 0 ? 3 : 0,
      );
  }
  const inside = (x: number, z: number) => Math.abs(x) < 99 && Math.abs(z) < 79;
  function reserve(x: number, z: number) {
    return (
      pathDistance(x, z) < 1.53 ||
      (x > 156 && Math.abs(z - 20) < 10) ||
      sites.some(
        ([a, b, w, d]) =>
          Math.abs(x - a) < w / 2 + 2 && Math.abs(z - b) < d / 2 + 2,
      ) ||
      (z > 78 && Math.abs(x - drive(z)) < 5)
    );
  }
  for (let i = 0; i < 1100; i++) {
    const x = rand() * 358 - 179,
      z = rand() * 306 - 153;
    if (
      terrain(x, z) < 0.85 ||
      inside(x, z) ||
      reserve(x, z) ||
      trees.some((p) => Math.hypot(x - p[0], z - p[2]) < 4.2)
    )
      continue;
    palm(x, z, 6 + rand() * 9, rand() * 3.4, rand() * TAU, true);
  }
  for (const [x, z] of [
    [-85, -50],
    [-80, 53],
    [51, -26],
    [72, -19],
    [30, -65],
    [45, 3],
    [-64, -22],
    [-48, 34],
    [-42, 40],
    [26, 47],
    [-23, 38],
    [76, 54],
    [-34, -53],
    [21, -39],
    [34, -50],
    [9, 65],
    [-9, 65],
  ]) {
    for (let j = 0; j < 4; j++) {
      const u = x + rand() * 8 - 4,
        v = z + rand() * 9 - 4;
      if (pathDistance(u, v) > 1.3)
        palm(u, v, 6 + rand() * 8, rand() * 2, rand() * TAU, j > 0);
    }
  }
  // Layers of pandanus, beach grasses, and volcanic rubble
  function bush(x: number, z: number, r: number) {
    const p = vertex(x, z);
    for (let i = 0; i < 10; i++) {
      const a = rand() * TAU,
        h = r * (0.4 + rand() * 0.89),
        l = r * (0.32 + rand());
      const tip = add(p, radial(a, l, h * 0.72)),
        q = add(p, radial(a, l * 0.5, h * 0.84));
      const leaf = color([0x6a8246, 0x455b35, 0x324a34, 0x84864d][i % 4], 8);
      for (const s of [-1, 1])
        m.tri(p, add(q, radial(a + (s * PI) / 2, r * 0.137, -0.08)), tip, leaf);
    }
  }
  for (let i = 0; i < 9300; i++) {
    const x = rand() * 364 - 182,
      z = rand() * 316 - 158,
      s = shore(x, z),
      h = terrain(x, z);
    if (s < -4 || inside(x, z) || reserve(x, z)) continue;
    if (s < 5.2 || (s < 13 && rand() < 0.22)) {
      let r = 0.12 + rand() ** 3 * 1.47;
      m.blob(
        [x, h - 0.18 * r, z],
        [r, r * 0.83, r * 0.82],
        color(i % 2 ? 0x635c51 : 0x524f4a, 15),
        6,
        0.57,
        rand,
      );
      if (r > 0.74 && h > -0.4)
        estate.blocks.push([x, z, r * 1.4, r * 1.35, 0]);
    } else if (!inside(x, z)) {
      if (rand() < 0.57) bush(x, z, 0.37 + rand() * 1.64);
      const p = vertex(x, z);
      for (let j = 0; j < 7; j++) {
        const q = add(p, radial(rand() * TAU, 0.26, 0));
        m.tri(
          p,
          q,
          add(q, radial(j, 0.14, 0.12 + rand() * 0.55)),
          color(0x7d8048, 8),
        );
      }
    }
  }
  estate.cover = [];
  for (const [x, z, w, d] of [
    [-14, 15.9, 10, 1],
    [14, 15.9, 10, 1],
    [-7, 21.8, 5, 1],
    [7, 21.8, 5, 1],
    [-42, -7, 1, 15],
    [42, -6, 1, 14],
    [18, -46, 16, 1],
    [-18, -46, 16, 1],
    [-76, -14, 2, 15],
    [59, -35, 15, 2],
    [38, 30, 15, 1],
    [-41, 30, 19, 1],
    [32, 5, 1, 12],
    [-33, 8, 1, 9],
    [-51, -44, 4, 2],
    [-61, 29, 18, 1],
    [69, 4, 9, 2],
    [68, 23, 1, 10],
    [-87, 1, 14, 1],
    [27, 64, 17, 1],
    [-26, 62, 18, 2],
    [-7, 140, 12, 7],
    [18, 139, 2, 6],
  ]) {
    estate.cover.push([x, z, w, d]);
    for (let i = 0; i < Math.max(w, d) * 4; i++)
      bush(
        x + (rand() - 0.5) * w,
        z + (rand() - 0.5) * d,
        0.48 + rand() * 0.67,
      );
  }
  // Sagging power lines flank the east spur to the generator.
  const iron = color(0x372f29, 4);
  let last: V | undefined;
  for (const [x, z] of [
    [12, 143],
    ...[132, 120, 108, 96, 83, 70, 58].map((z) => [drive(z) + 5, z]),
    [19, 55],
    [32, 54],
    [46, 54],
    [59, 54],
    [72, 54],
    [83, 45],
    [84, 34],
    [84, 26],
  ]) {
    let p = vertex(x, z),
      q = add(p, [0, 6, 0]);
    m.rod(add(p, [0, -0.32, 0]), q, 0.139, 0.093, color(0x593e28, 5));
    estate.blocks.push([x, z, 0.32, 0.32, 1]);
    m.rod(add(q, [-1, -0.4, 0]), add(q, [1, -0.4, 0]), 0.084, 0.084, iron);
    for (let s of [-0.78, 0.78]) {
      m.rod(add(q, [s, -0.45, 0]), add(q, [s, -0.18, 0]), 0.076, 0.076, iron);
      if (last) {
        const start = last;
        const wire = (t: number) =>
          add(add(scale(start, 1 - t), scale(q, t)), [
            s,
            -0.19 - 0.96 * sin(t * PI),
            0,
          ]);
        for (let i = 0; i < 12; i++)
          m.rod(wire(i / 12), wire((i + 1) / 12), 0.018, 0.018, iron, 3);
      }
    }
    last = q;
    if (
      z === 143 ||
      z === 120 ||
      z === 96 ||
      z === 70 ||
      z === 58 ||
      x === 32 ||
      x === 72 ||
      z === 34
    ) {
      const bulb = add(p, [-1, 3.54, 0]);
      m.rod(add(p, [0, 3.97, 0]), add(bulb, [0, 0.23, 0]), 0.06, 0.06, iron);
      m.rod(bulb, add(bulb, [0, 0.3, 0]), 0.36, 0.055, iron);
      m.blob(add(bulb, [0, -0.075, 0]), [0.12, 0.15, 0.12], color(0xffb255, 6));
      estate.lights.push([...bulb, 10, 1.52, 0.62, 0.2]);
    }
  }
  litter(m);
  return m;
}

import type { Lamp } from "./world.ts";

// Five-metre clusters separate stacked rooms. The first and last layers extend
// to infinity to cover the waterline and beacon. Keep in sync with WGSL Bank.
export function lightGrid(lamps: Lamp[]) {
  const side = 80,
    layers = 6,
    capacity = 32,
    max = 512;
  if (lamps.length > max) throw Error("Increase static light bank capacity");
  const data = new Float32Array(max * 8 + side * side * layers * capacity);
  const indices = new Uint32Array(data.buffer, max * 8 * 4);
  const cell = (x: number) =>
    Math.max(0, Math.min(side - 1, Math.floor(x / 5) + 40));
  lamps.forEach((lamp, index) => {
    data.set(lamp, index * 8);
    const [x, y, z, r] = lamp;
    for (let k = 0; k < layers; k++) {
      const dy = Math.max(
        0,
        k === 0 ? 0 : k * 5 - y,
        k === layers - 1 ? 0 : y - (k + 1) * 5,
      );
      if (dy > r) continue;
      for (let j = cell(z - r); j <= cell(z + r); j++)
        for (let i = cell(x - r); i <= cell(x + r); i++) {
          const dx = Math.max(0, Math.abs((i - 39.5) * 5 - x) - 2.5);
          const dz = Math.max(0, Math.abs((j - 39.5) * 5 - z) - 2.5);
          if (dx * dx + dy * dy + dz * dz > r * r) continue;
          const slot = capacity * ((k * side + j) * side + i);
          if (indices[slot] >= capacity - 1) throw Error("Light grid overflow");
          indices[slot + ++indices[slot]] = index;
        }
    }
  });
  return data;
}

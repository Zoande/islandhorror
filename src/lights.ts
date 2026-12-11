import type { Lamp } from "./world.ts";

// Fixed lamps are looked up by surface position, so a change of viewpoint never
// switches off the lights on distant buildings. Each cell covers 5 x 5 metres.
export function lightGrid(lamps: Lamp[]) {
  const side = 80,
    capacity = 48;
  if (lamps.length > 512) throw Error("Increase static light bank capacity");
  const data = new Float32Array(512 * 8 + side * side * capacity);
  const indices = new Uint32Array(data.buffer, 512 * 8 * 4);
  lamps.forEach((lamp, index) => {
    data.set(lamp, index * 8);
    const [x, , z, r] = lamp;
    for (let j = 0; j < side; j++)
      for (let i = 0; i < side; i++) {
        const dx = Math.max(0, Math.abs((i - 39.5) * 5 - x) - 2.5),
          dz = Math.max(0, Math.abs((j - 39.5) * 5 - z) - 2.5);
        if (dx * dx + dz * dz > r * r) continue;
        const slot = capacity * (j * side + i);
        if (indices[slot] >= capacity - 1) throw Error("Light grid overflow");
        indices[slot + ++indices[slot]] = index;
      }
  });
  return data;
}

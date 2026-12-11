import { landscape, Mesh } from "./mesh.ts";
import { createRenderer } from "./render.ts";
const estate = await (await fetch("/estate.json")).json();
const mesh = landscape(
  estate,
  await (await fetch("/estate.bin")).arrayBuffer(),
);
const renderer = await createRenderer(
  document.querySelector("canvas")!,
  mesh,
  estate.lights,
);
renderer.draw(
  {
    eye: [9, 2.94, 68.65],
    pitch: -0.038,
    yaw: -0.095,
    time: 4,
    flash: 0,
    storm: 0,
    fear: 0,
    shock: 0,
    black: 0,
  },
  new Mesh(),
);

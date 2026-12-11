import { chromium } from "playwright-core";
import fs from "node:fs/promises";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? "/usr/bin/chromium",
  args: [
    "--enable-unsafe-webgpu",
    "--use-angle=swiftshader",
    "--enable-features=Vulkan",
    "--use-vulkan=swiftshader",
    "--disable-vulkan-surface",
    "--enable-unsafe-swiftshader",
  ],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
  });
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("404")) process.exitCode = 1;
    console.log(m.text());
  });
  page.on("pageerror", (m) => {
    process.exitCode = 1;
    console.log(m.message);
  });
  await page.goto("http://localhost:5173/estate.json");
  await page.setContent('<canvas style="width:1280px;height:720px"></canvas>');
  await page.evaluate(async () => {
    const { landscape, Mesh } = await import("/src/mesh.ts");
    const { createRenderer } = await import("/src/render.ts");
    const e = await (await fetch("/estate.json")).json();
    const m = landscape(e, await (await fetch("/estate.bin")).arrayBuffer());
    const canvas = document.querySelector("canvas");
    const r = await createRenderer(canvas, m, e.lights);
    window.render = async ([x, y, z, yaw, pitch, flash = 0, time = 4]) => {
      const actor = new Mesh();
      r.draw(
        {
          eye: [x, y, z],
          yaw,
          pitch,
          time,
          flash,
          storm: 0,
          fear: 0,
          shock: 0,
          black: 0,
        },
        actor,
      );
      const img = canvas.toDataURL();
      await r.gpu.queue.onSubmittedWorkDone();
      return img.split(",")[1];
    };
  });
  await fs.mkdir(".review", { recursive: true });
  const scenes = {
    dock: [9, 2.94, 68.65, -0.095, -0.038],
    house: [0, 6.65, 28, 0, 0.14],
    entrance: [0.8, 7.18, 10, -0.1, 0.07],
    aerial: [43, 67, 84, -0.46, -0.61],
    palm: [8, 3.55, 43, -0.31, 0.1],
    sea: [9, 2.94, 65, -1.23, 0],
    hall: [-10, 7.18, -1, 1.57, 0, 1],
    pool: [24, 6.6, -14, 2.45, -0.08],
  };
  for (const name of process.argv.length > 2
    ? process.argv.slice(2)
    : Object.keys(scenes)) {
    const data = await page.evaluate((cam) => window.render(cam), scenes[name]);
    await fs.writeFile(".review/" + name + ".png", Buffer.from(data, "base64"));
    console.log(name, data.length);
  }
} finally {
  await browser.close();
}

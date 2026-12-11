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
  await page.route("**/favicon.ico", (r) => r.fulfill({ status: 204 }));
  await page.goto("http://localhost:5173/estate.json");
  await page.setContent('<canvas style="width:1280px;height:720px"></canvas>');
  await page.evaluate(async () => {
    const { keeper } = await import("/src/keeper.ts");
    const { Mesh } = await import("/src/geometry.ts");
    const { landscape } = await import("/src/mesh.ts");
    const { createRenderer } = await import("/src/render.ts");
    const { loadEstate } = await import("/src/load.ts");
    const [e, asset] = await loadEstate();
    const m = landscape(e, asset);
    const canvas = document.querySelector("canvas");
    const r = await createRenderer(canvas, m, e.lights);
    window.render = async ([
      x,
      y,
      z,
      yaw,
      pitch,
      flash = 0,
      time = 4,
      monster = 0,
    ]) => {
      const actor = new Mesh();
      if (monster)
        keeper(
          actor,
          0,
          monster === 2 ? -0.7 : -4,
          Math.PI,
          1,
          1.8,
          time,
          monster === 2 ? 1 : 0,
        );
      r.draw(
        {
          eye: [x, y, z],
          underground: y < 4 && z < 50,
          yaw,
          pitch,
          time,
          flash,
          storm: 0,
          fear: 0,
          shock: monster === 2 ? 1 : 0,
          black: 0,
        },
        actor,
      );
      const img = canvas.toDataURL("image/webp", 0.95);
      await r.gpu.queue.onSubmittedWorkDone();
      return img.split(",")[1];
    };
  });
  await fs.mkdir(".review", { recursive: true });
  const scenes = {
    dock: [9.26, 2.94, 164.65, -0.058, -0.038],
    house: [0, 6.65, 40, 0, 0.225],
    stairs: [0.61, 7.18, -8, 0, 0.13],
    up: [4, 11.68, -12, -2.8, -0.16],
    loft: [3, 20.68, -24, -2.94, -0.02, 1],
    cellar: [-10, 2.68, -12, 0, 0.25, 1],
    supper:[7,7.18,1.57,2.38,-.16],books:[-7,7.18,6.83,-.64,-.07],piano:[-21,7.18,6.66,-.68,-.08],suite:[-11.82,11.68,6.91,.73,-.12],portrait:[6.5,11.68,-1,1.56,0],cells:[-30,2.68,21,1.56,.04,1],morgue:[21,2.68,-25,0,-.04,1],ritual:[31,2.68,18.42,2,-.12],
    maze: [-21, 2.68, -11, 3.14, 0, 1],
    entrance: [0.8, 7.18, 10, -0.1, 0.07],
    aerial: [43, 67, 84, -0.46, -0.61],
    gravel: [6.5, 4.27, 37, -0.31, -0.42, 1],
    shortcut: [27.9, 6.65, 13, 0.44, -0.26, 1],
    palm: [4.6, 3.24, 136, -0.31, 0.1],
    sea: [9, 2.94, 161, -1.23, 0],
    hall: [-10, 7.18, -1, 1.57, 0, 1],
    laundry: [-56, 6.65, -15, -2.75, 0.01],
    tower: [87, 6.65, 27, -0.4, 0.32],
    pool: [63, 6.65, -37, 0.34, -0.16],
    shed: [75, 6.65, 35, 0.39, 0.01],
    court: [0, 7.18, -29, 0, -0.02],
    bath: [-36, 6.65, -43, -0.82, 0.05],
    side: [18, 6.65, 23, -0.72, 0.1],
    lodge: [-13, 6.65, -49, -0.55, 0.09],
    stalk: [0, 7.18, 4, 0, -0.03, 1, 4, 1],
    catch: [0, 7.56, 0, 0, 0.035, 0.56, 4, 2],
  };
  for (const name of process.argv.length > 2
    ? process.argv.slice(2)
    : Object.keys(scenes)) {
    const data = await page.evaluate((cam) => window.render(cam), scenes[name]);
    await fs.writeFile(
      ".review/" + name + ".webp",
      Buffer.from(data, "base64"),
    );
    console.log(name, data.length);
  }
} finally {
  await browser.close();
}

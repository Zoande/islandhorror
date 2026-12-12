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
    const { regalia, hanging, sleeves } = await import("/src/regalia.ts");
    const { resident } = await import("/src/household.ts");
    const { stage } = await import("/src/staging.ts");
    const { keeper } = await import("/src/keeper.ts");
    const { Mesh } = await import("/src/geometry.ts");
    const { landscape } = await import("/src/mesh.ts");
    const { createRenderer } = await import("/src/render.ts");
    const { loadEstate } = await import("/src/load.ts");
    const [e, asset] = await loadEstate();
    const { Fittings } = await import("/src/fittings.ts");
    const { panels } = await import("/src/panels.ts");
    const { equipment, hands } = await import("/src/equipment.ts");
    const { stock } = await import("/src/items.ts");
    const { survivor, Round } = await import("/src/round.ts");
    const fit = new Fittings(e.fixtures);
    const m = landscape(e, asset);
    const canvas = document.querySelector("canvas");
    const r = await createRenderer(canvas, m, [
      ...e.lights,
      [10.78, 2.45, 165.74, 4, 0.93, 0.57, 0.29],
    ]);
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
      const beams = [];
      r.cast.reset();
      fit.changes = {};
      if (monster === 10)
        fit.changes[e.fixtures.findIndex((f) => f.socket === "admissions")] = {
          at: 0,
          open: true,
          sign: 1,
        };
      if (monster >= 6) {
        const person = (id, x, z, yaw, ground = 5.54, mode = "work") =>
          regalia(
            actor,
            { ...resident(id), x, z, yaw, mode },
            ground,
            time,
            3,
            undefined,
            0,
            undefined,
            beams,
          );
        for (const mark of e.stations) {
          if (
            (monster === 11 && mark.kind === "keys" && mark.z > 0) ||
            (monster === 12 && mark.kind === "supper") ||
            (monster === 13 && mark.kind === "chart") ||
            (monster === 14 && mark.kind === "cook")
          ) {
            const role = resident(mark.role);
            regalia(
              actor,
              { ...role, yaw: mark.yaw },
              mark.kind === "chart" ? 5.07 : 5.54,
              time,
              3,
              undefined,
              0,
              { mark, weight: 1 },
              beams,
            );
          }
        }
        if (monster === 6) {
          person(9, 0, 2.7, Math.PI);
          person(13, 1.7, 1.2, -2.87);
          person(10, -1.7, 1.35, 2.91);
        }
        if (monster === 7) person(13, 0, 3.55, Math.PI, 5.54, "look");
        if (monster === 8) person(5, 56, -1.63, 2.06, 5.07);
        if (monster === 9) hanging(actor);
      }
      if (monster === 16) {
        // Rehearsal views are actual shared state after deterministic ticks.
        const session = new Round(
          e,
          [{ id: 0, character: 0, online: true }],
          true,
        );
        for (let i = 0; i < time * 60; i++) session.tick();
        const frame = session.snapshot();
        stage(actor, frame, time, [x, y, z]);
        fit.changes = frame.changes;
        if (frame.fitted) hanging(actor, true);
        if (frame.spare) hanging(actor);
        for (const n of frame.members) {
          const d = Math.hypot(n.x - x, n.z - z);
          if (d > 57) continue;
          const job =
            n.task === undefined
              ? undefined
              : { mark: e.stations[n.task], weight: 1 };
          regalia(
            actor,
            n,
            session.sim.world.height(n),
            time,
            d,
            undefined,
            0,
            job,
            beams,
          );
        }
      }
      panels(actor, fit, time, [x, y, z]);
      equipment(actor, stock(fit), fit, time, [x, y, z], beams);
      if (monster === 3 || monster === 4) {
        for (let i = 0; i < 6; i++) {
          const person = survivor({ id: i, character: i, online: true });
          person.yaw = i === 0 ? 2.2 : i % 2 ? 1.27 : -2.19;
          r.cast.animate(person, 1.3, 1, time, undefined, true);
        }
      }
      const foreground = actor.size;
      if (monster === 5 || monster === 15 || monster === 17) {
        const person = survivor({ id: 0, character: 1, online: true });
        Object.assign(person, {
          x,
          z,
          yaw,
          pitch,
          light: true,
          battery: 0.72,
          slots: [
            monster === 15 ? "hush" : monster === 17 ? "" : "cutters",
            "",
            "",
          ],
        });
        const camera = { eye: [x, y, z], pitch, yaw };
        const h = r.cast.animate(person, y - 1.64, 1, time, camera);
        if (monster === 15) sleeves(actor, r.cast.matrices, 1, 9);
        hands(actor, person, h, beams, time, camera);
      }
      if (monster === 1 || monster === 2)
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
          underground: y < 4 && z < 50 && x < 100,
          depart: monster === 18 ? 10 : 0,
          launch: monster === 19 ? 11 : 0,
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
        beams,
        monster === 5 || monster === 15 || monster === 17
          ? foreground
          : actor.size,
      );
      const img = canvas.toDataURL("image/webp", 0.95);
      await r.gpu.queue.onSubmittedWorkDone();
      return img.split(",")[1];
    };
  });
  await fs.mkdir(".review", { recursive: true });
  const scenes = {
    rehearsal: [9.42, 7.15, 1.45, 3.03, -0.21, 0.09, 220, 16],
    fitting: [-15.91, 11.67, -6.91, 0.355, -0.133, 0.39, 4, 16],
    rounds: [59, 6.69, 0.13, -1.04, -0.11, 0.16, 4, 16],
    keyboard: [-24.65, 7, 3.98, -1.035, -0.221, 0.105, 4, 16],
    bell: [-0.91, 6.64, 68.12, 2.52, -0.088, 0.24, 4, 16],
    after: [28, 9.63, -111, 0.02, -0.097, 0.21, 378, 16],
    refuge: [-135.78, 7.59, 3.86, -0.384, -0.337, 0.66],
    witness: [32.1, 2.67, 24.7, 0.811, -0.129, 0.23],
    walkIn: [25.65, 9.69, -115.88, 0.55, -0.161, 0.24, 405, 16],
    record: [14.55, 11.38, 4.14, 2.18, -0.21, 0.36],
    case: [25.42, 11.6, -5.27, 0.655, -0.362, 0.33],
    billiards: [20.67, 7.17, -14.51, 0.73, -0.22, 0.15],
    library: [-8.64, 7.18, 3.52, -2.36, -0.17, 0.23],
    vanity: [17.79, 11.68, -7.12, -2.35, -0.19, 0.34],
    groundWard: [60.44, 6.71, 1.76, -1.135, -0.12, 0.51, 4, 13],
    chartsSide: [55.039, 6.57, -1.86, 1.96, -0.17, 0.24, 4, 13],
    keys: [-24.65, 7, 3.98, -1.035, -0.221, 0.105, 4, 11],
    feast: [9.42, 7.15, 1.45, 3.03, -0.21, 0.171, 4, 12],
    charts: [58.31, 6.69, 0.99, -0.804, -0.217, 0.27, 4, 13],
    service: [-21.42, 7.16, -5.61, -0.763, -0.129, 0.25, 4, 14],
    hush: [0.16, 7.18, 5, 0, -0.165, 0.78, 4, 15],
    admissions: [57.22, 6.67, -1.92, 3.04, -0.879, 0.15, 4, 10],
    assembly: [0, 7.16, 6.45, 0, -0.061, 0.45, 4, 6],
    inspection: [0, 7.18, 5, 0, -0.066, 0.36, 4, 7],
    orderly: [59, 6.69, 0.13, -1.04, -0.11, 0.75, 4, 8],
    casting: [-3.2, 16.18, 6.7, -0.67, -0.16, 1],
    exchange: [-55.62, 6.66, -1.94, 0.12, -0.19, 0.23, 4, 9],
    crew: [13.27, 7.79, 172.95, -0.621, -0.216, 0, 4, 3],
    coats: [10.95, 3.8, 166.4, -0.54, -0.27, 0, 4, 4],
    equipment: [54, 6.71, 35.65, 0.18, -0.21, 1, 4, 5],
    fittings: [19, 6.7, 85.63, -2.62, -0.25, 1],
    dock: [9.26, 2.94, 164.65, -0.058, -0.038],
    cave: [-137, 6.65, 13, -3.04, 0.15, 1],
    clinicupper: [59, 11.21, -6, -2.62, -0.13, 1],
    observation: [-15, 16.18, 1.62, -2.1, -0.12, 1],
    stream: [-109, 2.66, 19.5, 1.57, -0.15, 1],
    wash: [-46, 6.69, -50.5, -0.51, -0.14, 1],
    kitchen: [-21, 7.17, -4, -0.68, -0.08, 1],
    gate: [3, 6.65, 98, 0.59, 0.1],
    office: [20, 6.7, 89, 0.35, -0.07, 1],
    clinic: [61, 6.7, 19, -0.1, 0.19],
    ward: [62, 6.69, -4, 0.79, -0.08, 1],
    garage: [54, 6.7, 47, 0.55, 0.01, 1],
    dorm: [-64, 11.21, 41.2, -1.7, -0.12, 1],
    radio: [104, 11.67, -77, 0.22, 0.52],
    towerlight: [-80, 14, -88, -0.65, 0.42],
    chapel: [28, 9.71, -95, 0, 0.14],
    church: [24, 9.7, -78, 0.18, 0.43],
    altar: [-154, 9.71, -52, 0, -0.08],
    village: [-123, 7.63, 9, -0.85, 0.04],
    tunnel: [-120, 2.68, 20, 1.57, -0.06, 1],
    sump: [31, 2.68, -45, 1.26, 0.01, 1],
    drive: [1, 6.7, 62, 0, 0.13],
    boatyard: [18, 3, 146, 0.66, 0.23],
    house: [0, 6.65, 40, 0, 0.225],
    stairs: [0.61, 7.18, -8, 0, 0.13],
    up: [4, 11.68, -12, -2.8, -0.16],
    loft: [3, 20.68, -24, -2.94, -0.02, 1],
    cellar: [-10, 2.68, -12, 0, 0.25, 1],
    supper: [7, 7.18, 1.57, 2.38, -0.16],
    books: [-7, 7.18, 6.83, -0.64, -0.07],
    piano: [-22.3, 7.18, 5.79, -0.97, -0.08],
    suite: [-11.82, 11.68, 6.91, 0.73, -0.12],
    portrait: [6.5, 11.68, -1, 1.56, 0],
    cells: [-30, 2.68, 21, 1.56, 0.04, 1],
    morgue: [21, 2.68, -25, 0, -0.04, 1],
    ritual: [31, 2.68, 18.42, 2, -0.12],
    maze: [-21, 2.68, -11, 3.14, 0, 1],
    entrance: [0.8, 7.18, 10, -0.1, 0.07],
    overview: [0, 230, 4, 0, -1.57],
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
    outward: [234, 14, 26, -0.888, -0.23, 0, 4, 18],
    runabout: [-13.45, 7.85, 183.5, 0.876, -0.31, 0, 4, 19],
    camera: [9.25, 2.95, 164.4, -0.058, -0.038, 0.3, 4, 17],
    rig: [23.18, 3.05, 130.23, -0.04, -0.23, 0.5, 4, 16],
    slip: [11, 3.8, 166, -1.23, -0.33, 0.33],
    port: [26, 3.01, 139, 0.95, -0.13, 0.14, 4, 16],
    sports: [49, 6.6, 45, -0.57, -0.19, 0.47, 4, 16],
    inspection4: [1.1, 6.64, 83, -0.06, 0.14, 0.21, 4, 16],
    exchange: [64.53, 6.71, -4.11, 1.31, -0.071, 0.35, 37, 16],
    patron: [0.1, 16.18, -21.94, 0, -0.076, 0.35, 304, 16],
    sitting: [94.1, 6.7, -14.5, -0.05, 0.05, 0.15, 517, 16],
    upper: [95.6, 11.21, -12.47, -0.15, -0.28, 0.15, 517, 16],
    argosy: [175, 3.1, 21, 1.51, 0.19, 0, 4, 16],
    yacht: [172, 9, 38, 0.85, -0.22, 0.13, 4, 16],
    avenue: [89, 6.74, -2, 0.26, 0.26, 0.11, 4, 16],
    blades: [35.24, 2.95, 129.87, 0.28, -0.43, 0.31],
    ramp: [184.6, 2.94, 20, 1.57, 0.05, 0.35],
    catch: [0, 7.56, 0, 0, 0.035, 0.56, 4, 2],
  };
  const args = process.argv.slice(2);
  const departure = args[0] === "--departure";
  const atlas = args[0] === "--atlas" || departure;
  if (atlas) args.shift();
  const views = atlas
    ? JSON.parse(
        await fs.readFile(
          departure
            ? "docs/departure/cameras.json"
            : "docs/phase3/cameras.json",
          "utf8",
        ),
      )
    : scenes;
  for (const name of args.length ? args : Object.keys(views)) {
    if (!Object.hasOwn(views, name)) throw new Error("Unknown view " + name);
    const data = await page.evaluate((cam) => window.render(cam), views[name]);
    await fs.writeFile(
      ".review/" + name + ".webp",
      Buffer.from(data, "base64"),
    );
    console.log(name, data.length);
  }
} finally {
  await browser.close();
}

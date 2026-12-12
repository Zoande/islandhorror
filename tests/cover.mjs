import { chromium } from "playwright-core";
import fs from "node:fs/promises";
import assert from "node:assert/strict";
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
  const errors = [];
  page.setDefaultTimeout(90000);
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  // Insert the scene controls only in this test's local Vite response.
  await page.route("**/src/main.ts*", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body:
        (await response.text()) +
        `
      // A software adapter may present black in a headless compositor.
      // Capture the submitted swap-chain texture before it is released.
      const draw=renderer.draw.bind(renderer), still=new Image()
      still.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none"
      canvas.after(still)
      let capture=false
      renderer.draw=(...args)=>{
        if(!capture)return
        draw(...args)
        still.src=canvas.toDataURL()
        capture=false
      }
      window.paint=async()=>{
        for(let i=0;i<7;i++){
          lastDraw=performance.now()-175
          await new Promise(requestAnimationFrame)
        }
        capture=true
        while(capture)await new Promise(requestAnimationFrame)
        await still.decode()
        await renderer.gpu.queue.onSubmittedWorkDone()
      }
      window.cover=()=>lobby.local
      window.place=(x,z,turn,tilt,robe,torch,level=0)=>{
        const r=lobby.local
        const p=r.people[0]
        Object.assign(p,{x,z,level,robe,yaw:turn,pitch:tilt,light:torch})
        p.health=100;p.epoch++
        light=torch
        yaw=turn
        pitch=tilt
        sim.player={x,z,level}
        r.stepFor(1)
        lobby.onFrame(r.snapshot())
      }
    `,
    });
  });
  await page.goto(process.env.REVIEW_URL ?? "http://localhost:5173/");
  for (const id of ["host", "create", "start"]) await page.click("#" + id);
  await page.waitForFunction(() => window.cover?.()?.time > 0.15);
  await fs.mkdir(".review", { recursive: true });
  const snap = async (name) => {
    await page.evaluate(() => window.paint());
    console.log(
      name,
      await page.evaluate(() =>
        [...document.querySelectorAll("#attention span:not([hidden])")].map(
          (e) => [e.className, e.innerText],
        ),
      ),
    );
    await page.screenshot({ path: ".review/" + name + ".png" });
  };
  await page.evaluate(() => {
    const r = window.cover();
    r.stepFor = (ticks) => {
      while (ticks-- > 0) Object.getPrototypeOf(r).tick.call(r);
    };
    r.tick = () => {};
    window.place(-0.7, 81.4, -0.14, 0.005, 15, false);
    r.stepFor(1);
  });
  if (process.env.MOUNTS) {
    const scenes = await page.evaluate(async () => {
      const { mounts, stations } = await import("/src/assignment.ts");
      const { waypoints } = await import("/src/departure.ts");
      return [
        ...mounts,
        stations.beacon,
        waypoints.screen,
        [4.15, 2.13, -34.66, -1],
      ];
    });
    for (const [i, [x, h, z, l = 0]] of scenes.entries()) {
      await page.evaluate(
        ([i, x, h, z, l]) => {
          const w = window.cover().sim.world;
          const d = i === 1 || i === 6 ? -1 : 1;
          const a = z + d * 2.18;
          window.place(
            x,
            a,
            d === 1 ? 0 : Math.PI,
            Math.atan2(h - w.height({ x, z: a, level: l }) - 1.64, 2.18),
            35,
            false,
            l,
          );
        },
        [i, x, h, z, l],
      );
      await snap("spot" + i);
    }
  } else if (process.env.FIELD) {
    await page.evaluate(() =>
      window.place(9.12, 164.1, -1.23, -0.27, -1, true),
    );
    await snap("launch");
    await page.evaluate(() =>
      window.place(5.58, 163.62, 0.49, -0.48, -1, false),
    );
    await snap("helm");
    await page.evaluate(() =>
      window.place(9.96, 5.48, Math.PI, 0.28, 35, false),
    );
    await snap("diningMount");
    await page.evaluate(() => window.place(7.3, -7.48, 0, 0.39, 35, false, 1));
    await snap("studyMount");
    await page.evaluate(() => window.place(-13.4, 3.35, 0, 0.24, -1, true));
    await snap("mount");
    await page.evaluate(() =>
      window.place(113, -100.25, 0, -0.12, -1, true, 1),
    );
    await snap("receiver");
    await page.keyboard.down("e");
    await page.waitForFunction(() => window.cover().night.bug);
    await page.keyboard.up("e");
    await page.evaluate(() =>
      window.place(112.6, -89.7, 0.16, -0.48, -1, true, 1),
    );
    await snap("phone");
    await page.keyboard.press("e");
    await page.waitForSelector("#telephone:visible", { timeout: 3500 });
    await page.keyboard.type("911");
    await snap("dial");
    await page.keyboard.press("Enter");
    await page.evaluate(() => window.cover().stepFor(2));
    await snap("call");
    assert.equal(
      await page.evaluate(() => window.cover().people[0].reply),
      "mistake",
    );
    await page.evaluate(() => {
      const r = window.cover();
      Object.assign(r.night, { sail: 10, rescue: 500 });
      r.sim.time = 506;
      window.place(-36, 7, -2.16, -0.02, -1, true);
      r.stepFor(2);
    });
    await snap("landing");
    await page.evaluate(() =>
      window.place(-45, 15.1, -Math.PI / 2, -0.12, -1, true),
    );
    await snap("airlift");
    await page.keyboard.press("e");
    await page.evaluate(() => window.cover().stepFor(2));
    assert.equal(
      await page.evaluate(() => window.cover().people[0].status),
      "airlift",
    );
    await page.evaluate(() => window.cover().stepFor(151));
    await snap("liftOff");
  } else {
    await snap("enforcers");
    assert((await page.locator("#attention span:not([hidden])").count()) >= 2);
    await page.evaluate(() => {
      window.place(-0.7, 81.4, -0.14, 0.005, 15, true);
      window.cover().stepFor(80);
    });
    await snap("scrutiny");
    assert(
      (await page.locator("#attention .doubt:not([hidden])").count()) >= 1,
    );
    await page.evaluate(() => window.cover().stepFor(68));
    await snap("response");
    assert.match(await page.locator("#attention").innerText(), /MOVE/);
    await page.evaluate(() => {
      const r = window.cover();
      window.place(27, 139, 1.35, -0.18, -1, true);
      r.stepFor(85);
    });
    await page.keyboard.down("g");
    await snap("guard");
    assert.match(await page.locator("#attention").innerText(), /GUARD/);
    assert(await page.evaluate(() => window.cover().people[0].guarding));
    await page.keyboard.up("g");
    await page.evaluate(() => {
      const r = window.cover();
      window.place(9.77, 2.4, Math.PI, -0.12, 35, false);
      const p = r.people[0];
      p.slots[0] = "bar";
      r.act(0, { kind: "hit" });
      r.stepFor(16);
    });
    await snap("swing");
    await page.evaluate(() => {
      const r = window.cover(),
        p = r.people[0];
      p.slots[0] = "";
      window.place(9.25, 164, 0, 0, 35, false);
      r.stepFor(Math.floor((217 - r.time) * 60));
      window.place(9.77, 2.4, Math.PI, -0.12, 35, false);
      r.act(0, { kind: "tap", id: "@supper" });
      r.stepFor(90);
    });
    await snap("supper");
    assert.equal(
      await page.locator("#attention span:not([hidden])").count(),
      0,
    );
    await page.evaluate(() => {
      const r = window.cover();
      r.people[0].robe = 15;
      r.stepFor(50);
    });
    await snap("intruder");
    assert(
      (await page.locator("#attention .doubt:not([hidden])").count()) >= 2,
    );
  }
  if (errors.length) throw Error(errors.join("\n"));
} finally {
  await browser.close();
}

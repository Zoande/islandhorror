import { client } from "../server/static.ts";
import { serve } from "../server/rooms.ts";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { once } from "node:events";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const origin = "http://127.0.0.1:4179";
const server = serve(
  JSON.parse(readFileSync("dist-server/island.json")),
  [origin],
  client(resolve("dist")),
);
server.listen(4179, "127.0.0.1");
await once(server, "listening");
const errors = [];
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
  const clients = await Promise.all(
    [0, 1].map(async (i) => {
      const p = await browser.newPage({
        viewport: { width: 720, height: 405 },
      });
      p.on("pageerror", (e) => errors.push(i, e.message));
      p.on("console", (m) => {
        if (m.type() === "error") errors.push(i, m.text().slice(0, 200));
      });
      p.setDefaultTimeout(75000);
      await p.addInitScript(() => {
        const orig = WebSocket.prototype.send;
        WebSocket.prototype.send = function (data) {
          if (!window.hooked) {
            window.hooked = true;
            this.addEventListener("message", (e) => {
              if (typeof e.data !== "string") {
                window.prints = (window.prints ?? 0) + 1;
                return;
              }
              const m = JSON.parse(e.data);
              if (m.state) window.state = m.state;
            });
          }
          orig.call(this, data);
        };
      });
      await p.goto(origin);
      await p.waitForSelector("#host");
      return p;
    }),
  );
  const [a, b] = clients;
  await a.click("#host");
  await a.click("#more");
  await a.click("#create");
  const code = await a.locator(".code").innerText();
  await b.click("#digits input:first-child");
  await b.keyboard.type(code);
  await b.click("#join");
  await a.waitForFunction(() =>
    document.querySelector("#actions").innerText.includes("2 / 2"),
  );
  console.log("crew joined");
  await a.click("#start");
  await Promise.all(clients.map((p) => p.waitForSelector("#belt .active")));
  await b.keyboard.press("f");
  await b.keyboard.down("w");
  await a.waitForFunction(
    () => window.state?.people[1].light && window.state.people[1].z < 162.2,
  );
  await b.keyboard.up("w");
  console.log(
    "clients",
    await a.evaluate(() =>
      window.state.people.map((p) => [p.character, p.z, p.light]),
    ),
  );
  await a.evaluate(() => document.exitPointerLock());
  await a.bringToFront();
  await a.click("canvas");
  await a.keyboard.press("3");
  await a.waitForFunction(() => window.state.people[0].selected === 2);
  await a.mouse.click(360, 200);
  await b.keyboard.press("p");
  await b.waitForSelector("#journal img");
  await b
    .locator("#journal img")
    .first()
    .evaluate((i) => i.decode());
  console.log("Guest received host photo");
  // Fill the current sheet while the guest is reading. Page controls must
  // become active without closing the journal or moving to a new page.
  for (let i = 2; i <= 7; i++) {
    await a.waitForTimeout(510);
    await a.mouse.click(360, 200);
    await b.waitForFunction((n) => window.prints >= n, i);
  }
  assert.equal(await b.locator("#journal img").count(), 6);
  await b.getByLabel("Next page").click();
  assert.equal(await b.locator("#journal img").count(), 1);
  await b.keyboard.press("ArrowLeft");
  assert.equal(await b.locator("#journal img").count(), 6);
  assert.equal(await b.locator("#journal").innerText(), "");
  console.log("Seven shared photographs across two pages");
  await b.close();
  await a.waitForFunction(() => !window.state.people[1].online);
  console.log("disconnect observed");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.close();
}

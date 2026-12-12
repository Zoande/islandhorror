import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({
  preview: { port: 4173, strictPort: true, host: "127.0.0.1" },
});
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
  const page = await browser.newPage({ viewport: { width: 720, height: 405 } });
  page.setDefaultTimeout(90000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  // Observe camera uniform writes without adding any debug hook to the game.
  await page.addInitScript(() => {
    const original = GPUQueue.prototype.writeBuffer;
    GPUQueue.prototype.writeBuffer = function (buffer, offset, data, ...rest) {
      if (buffer.usage & GPUBufferUsage.UNIFORM)
        window.frame = Array.from(data.slice(64, 80));
      return original.call(this, buffer, offset, data, ...rest);
    };
  });
  await page.goto("http://127.0.0.1:4173");
  await page.waitForFunction(() => window.frame?.[2] > 164);
  assert.ok(await page.evaluate(() => window.frame[1] > 3.5));
  await page.click("#host");
  await page.click("#create");
  await page.click("#start");
  await page.waitForFunction(() => window.frame[1] < 3);
  await page.waitForTimeout(600);
  assert.equal(await page.locator("canvas").count(), 1);

  await page.waitForFunction(
    () => document.pointerLockElement === document.querySelector("canvas"),
  );
  await page.keyboard.press("3");
  await page.waitForSelector("#belt > :nth-child(3).active");
  await page.mouse.down();
  await page.waitForSelector("#finder:visible");
  await page.waitForTimeout(600);
  await page.mouse.up();
  await page.keyboard.press("p");
  assert.equal(await page.locator("#journal").innerText(), "");
  const photo = page.locator("#journal img").first();
  await photo.waitFor();
  await photo.evaluate((i) => i.decode());
  assert(
    await photo.evaluate(
      (i) => Math.abs(i.clientWidth / i.clientHeight - 16 / 9) < 0.14,
    ),
  );
  assert.ok(
    await photo.evaluate((i) => {
      const canvas = document.createElement("canvas");
      canvas.width = 96;
      canvas.height = 54;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(i, 0, 0, 96, 54);
      const rgb = ctx
        .getImageData(0, 0, 96, 54)
        .data.filter((_, k) => k % 4 !== 3);
      return i.naturalWidth >= 700 && Math.max(...rgb) - Math.min(...rgb) > 45;
    }),
  );
  await page.waitForFunction(async () => {
    const db = await new Promise((resolve) => {
      const open = indexedDB.open("saltwake.contact-sheets");
      open.onsuccess = () => resolve(open.result);
    });
    const tx = db.transaction("prints").objectStore("prints").getAll();
    return new Promise((resolve) => {
      tx.onsuccess = () => {
        db.close();
        resolve(tx.result[0]?.image.size > 1000);
      };
    });
  });
  if (process.env.REVIEW) await page.screenshot({ path: ".review/paper.png" });
  await photo.click();
  await page.waitForSelector(".enlarged");
  assert(await photo.evaluate((i) => i.clientHeight > 200));
  if (process.env.REVIEW)
    await page.screenshot({ path: ".review/journal.png" });
  await page.keyboard.press("p");
  await page.waitForFunction(() => !!document.pointerLockElement);
  await page.keyboard.press("f");
  await page.keyboard.down("w");
  await page.waitForFunction(
    () => window.frame[2] < 163.5 && window.frame[7] === 1,
    null,
    { timeout: 60000 },
  );
  await page.keyboard.up("w");
  await page.keyboard.down("ArrowLeft");
  await page.waitForFunction(() => window.frame[4] < -0.2);
  await page.keyboard.up("ArrowLeft");
  await page.keyboard.press("f");
  await page.waitForFunction(() => window.frame[7] === 0);
  await page.keyboard.press("F6");
  await page.keyboard.down("Shift");
  await page.keyboard.down("e");
  await page.waitForFunction(() => window.frame[1] > 15);
  await page.keyboard.up("e");
  await page.keyboard.up("Shift");
  const origin = await page.evaluate(() => window.frame);
  await page.keyboard.press("f");
  await page.keyboard.press("o");
  await page.waitForFunction(
    () =>
      window.frame[1] === 230 &&
      window.frame[5] < -0.999 &&
      window.frame[7] === 1,
  );
  await page.keyboard.press("v");
  await page.waitForFunction(
    () => window.frame[1] < 4 && window.frame[2] > 140 && window.frame[7] === 0,
  );
  const resumed = await page.evaluate(() => window.frame);
  for (const i of [0, 2, 4, 6])
    assert.ok(Math.abs(origin[i] - resumed[i]) < 0.01);
  assert.equal(await page.evaluate(() => !!document.pointerLockElement), true);
  console.log(
    "Production input and free camera smoke passed",
    await page.evaluate(() => window.frame),
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}

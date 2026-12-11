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
  assert.equal(await page.locator("body > :not(script)").count(), 1);
  assert.equal(await page.locator("canvas").count(), 1);
  await page.mouse.click(360, 200);
  await page.waitForFunction(
    () => document.pointerLockElement === document.querySelector("canvas"),
  );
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
  console.log(
    "Production input smoke passed",
    await page.evaluate(() => window.frame),
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}

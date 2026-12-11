import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Fittings, leaves } from "../src/fittings.ts";
import { stock, displayed } from "../src/items.ts";

const estate = JSON.parse(readFileSync("public/estate.json"));
test("named working drawers contain every keepsake, including rotated banks", () => {
  const fit = new Fittings(estate.fixtures);
  const contents = Object.values(stock(fit)).filter((d) => d.inside);
  assert.equal(contents.length, 14);
  assert.equal(
    new Set(contents.map((d) => fit.list[d.inside].socket)).size,
    14,
  );
  assert(!fit.list.some((f) => f.kind === "chest"));
  for (const d of contents) {
    const f = fit.list[d.inside];
    assert.equal(f.kind, "drawer");
    assert(f.socket);
    fit.changes[d.inside] = { open: true, at: 0, sign: 1 };
    const shown = displayed(d, fit, 1);
    assert(
      Math.abs((f.side ? shown.x - f.x : shown.z - f.z) * f.s - 0.27) < 0.001,
      f.socket,
    );
  }
});
test("hinges swing clear of furnishings on both sides, including behind a shut door", () => {
  for (const f of estate.fixtures.filter((o) => o.kind === "door")) {
    const near = estate.blocks.filter(
      ([x, z, w, d, , l]) =>
        l === f.level &&
        Math.abs(x - f.x) < w / 2 + f.w &&
        Math.abs(z - f.z) < d / 2 + f.w,
    );
    for (const sign of [-1, 1])
      for (let i = 1; i <= 18; i++) {
        for (const l of leaves(
          f,
          { open: true, at: 0, sign },
          (0.58 * i) / 18,
        )) {
          for (let j = 0.1; j < l.w - 0.02; j += 0.04) {
            const x = l.x + Math.cos(l.angle) * (j - l.w / 2),
              z = l.z + Math.sin(l.angle) * (j - l.w / 2);
            if (Math.abs(f.side ? x - f.x : z - f.z) < 0.29) continue;
            for (const [a, b, w, d] of near)
              if (Math.abs(x - a) < w / 2 && Math.abs(z - b) < d / 2)
                assert.fail(
                  `Door at ${f.x}/${f.z} L${f.level} intersects ${a}/${b}`,
                );
          }
        }
      }
  }
});

import { readFileSync, writeFileSync } from "node:fs";
import { terrain } from "../src/world.ts";
import { pathSegments } from "../src/paths.ts";
const { blocks, floors, stairs } = JSON.parse(
  readFileSync("public/estate.json", "utf8"),
);
const plans = [
  [
    "floor-plan",
    0,
    "The manor · Ground floor",
    21,
    -8,
    [
      [-24, -24.8, "Service"],
      [0, -24.7, "Garden entrance"],
      [24, -18, "Billiards"],
      [-24, -6.5, "Kitchen"],
      [-16.4, -6.5, "Office"],
      [-9.7, -6.5, "Study"],
      [9.7, -6.5, "Parlor"],
      [16.4, -6.5, "Wash"],
      [24, -6.5, "Steward"],
      [-24, 4.7, "Music"],
      [-16.4, 4.3, "Lounge"],
      [-9.7, 4.3, "Library"],
      [0, -1, "Reception"],
      [9.7, 4.3, "Dining"],
      [16.4, 4.3, "Pantry"],
      [24, 4.3, "Garden"],
      [0, 11, "Arcade"],
    ],
  ],
  [
    "suites",
    1,
    "The manor · Private floor",
    22,
    -10,
    [
      [-24.5, -25, "Linen"],
      [24.5, -20, "Accounts"],
      [0, -24.5, "Landing"],
      [0, -1, "Open to below"],
      [-17, -1, "West portraits"],
      [17, -1, "East portraits"],
      ...[-1, 1].flatMap((s) => [
        [9.3 * s, -6.5, s < 0 ? "Nursery" : "Study"],
        [17 * s, -6.5, "Dressing"],
        [25 * s, -6.5, "Guest"],
        [9.3 * s, 4.6, "Suite"],
        [17 * s, 4.6, "Suite"],
        [25 * s, 4.6, "Bath"],
      ]),
    ],
  ],
  [
    "observation",
    2,
    "The manor · Observation floor",
    22,
    -10,
    [
      [0, -24, "Ritual hall"],
      [-25, -10, "Roof walk"],
      [25, -10, "Roof walk"],
      [-15, -6.4, "Infirmary"],
      [-5, -6.4, "Infirmary"],
      [5, -6.4, "Archive"],
      [15, -6.4, "Darkroom"],
      [-15, 4.5, "Surgery"],
      [-5, 4.5, "Surgery"],
      [5, 4.5, "Records"],
      [15, 4.5, "Surveillance"],
    ],
  ],
  [
    "attic",
    3,
    "The manor · Attic",
    25,
    -10,
    [
      [-10, -20, "Storage"],
      [10, -20, "Storage"],
      [0, -5, "Truss gallery"],
      [0, 4, "Piano"],
    ],
  ],
  [
    "basement",
    -1,
    "Below the manor · The lower works",
    12,
    -4,
    [
      [-35, -30, "Cellar"],
      [-21, -30, "Boilers"],
      [-7, -30, "Switches"],
      [7, -30, "Vault"],
      [21, -30, "Morgue"],
      [35, -30, "Chemistry"],
      [0, 2, "Labyrinth"],
      [-20, 21, "Detention ward"],
      [36, 21, "Ritual"],
      [-50, 20, "← Cave"],
      [30, -38, "Pool ↑"],
    ],
  ],
  [
    "island",
    null,
    "Saltwake · Island survey",
    3.17,
    4,
    [
      [9, 162, "Jetty"],
      [32, 134, "Boatworks"],
      [-19, 112, "Wreck"],
      [22, 87, "Gate office"],
      [0, -9, "Manor"],
      [-64, 41, "Staff"],
      [52, 40, "Garage"],
      [60, -7, "Clinic"],
      [80, 20, "Power"],
      [-58, 0, "Laundry"],
      [0, -41, "Fountain"],
      [-24, -59, "Lodges"],
      [57, -51, "Pool"],
      [28, -108, "Chapel"],
      [108, -96, "Radio"],
      [-98, -114, "Lighthouse"],
      [-154, -57, "Altar"],
      [-126, -36, "Graves"],
      [-125, 0, "Village"],
      [-138, 26, "Cave"],
    ],
  ],
];
for (const [file, level, title, k, cz, labels] of plans) {
  const overview = level === null;
  const w = 1400,
    h = overview ? 1260 : level === -1 ? 980 : 1100;
  const X = (x) => +(w / 2 + x * k).toFixed(2),
    Z = (z) => +(h / 2 + 20 + (z - cz) * k).toFixed(2);
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><title>${title}</title>
 <rect width="100%" height="100%" fill="#0c1a21"/>
 <g font-family="Arial,sans-serif" fill="#efe4cb" text-anchor="middle">
 <text x="700" y="52" font-family="Georgia,serif" font-size="35">${title}</text>
 <text x="700" y="82" font-size="15" letter-spacing="3" fill="#afc7c7">NORTH ↑</text>\n`;
  function rect(x, z, a, b, c) {
    svg += `<rect x="${X(x - a / 2)}" y="${Z(z - b / 2)}" width="${+(a * k).toFixed(2)}" height="${+(b * k).toFixed(2)}" fill="${c}"/>\n`;
  }
  if (overview) {
    for (const height of [0.25, 2.4]) {
      const edge = [];
      for (let i = 0; i < 560; i++) {
        const a = (i / 560) * Math.PI * 2;
        let r = 206;
        while (r > 0 && terrain(r * Math.cos(a), r * Math.sin(a)) < height)
          r -= 0.5;
        if (r > 0) edge.push([X(r * Math.cos(a)), Z(r * Math.sin(a))]);
      }
      svg += `<polygon points="${edge.join(" ")}" fill="${height < 1 ? "#656455" : "#233c37"}"/>\n`;
    }
    for (const [x, z, u, v, width, dirt] of pathSegments) {
      svg += `<path d="M${X(x)} ${Z(z)} L${X(u)} ${Z(v)}" stroke="${dirt ? "#756856" : "#968572"}" stroke-linecap="round" stroke-width="${width * k * 1.7}"/>\n`;
    }
    rect(9, 155, 4, 22, "#91724d");
    for (const [x, z, a, b] of [
      [-46, -53, 11, 8],
      [-20, -59, 9, 9],
      [20, -59, 11, 9],
      [79, 22, 8, 7],
      [-58, 0, 10, 9],
      [67, -49, 14, 20],
    ])
      rect(x, z, a, b, "#669391");
  }
  const bounds = level === -1 ? [56, 39] : [30, 22];
  const inPlan = (x, z) =>
    overview || (Math.abs(x) <= bounds[0] && Math.abs(z - cz) <= bounds[1]);
  for (const f of floors)
    if (f.level === (level ?? 0) && inPlan(f.x, f.z))
      rect(f.x, f.z, f.w, f.d, overview ? "#669391" : "#32494c");
  if (level === -1) rect(-49, 20, 14, 6, "#32494c");
  if (level === 1) rect(0, -1, 11.2, 18, "#121c23");
  for (const [x, z, a, b, tall, f = 0] of blocks) {
    if (f !== (level ?? 0) || !inPlan(x, z) || (level === -1 && z < -40))
      continue;
    if (overview) {
      if (a > 3 || b > 3)
        rect(x, z, Math.max(a, 0.55), Math.max(b, 0.55), "#d5c7a6");
    } else {
      const window = !tall && (a === 0.32 || b === 0.32);
      rect(x, z, a, b, window ? "#6acbd1" : tall ? "#ddcfb3" : "#7d9392");
    }
  }
  if (!overview)
    for (const { x, z, run, w, low } of stairs) {
      if (!inPlan(x, z) || (low !== level && low + 1 !== level)) continue;
      for (let i = 0; i < 16; i++)
        rect(
          x,
          z - (run * (i + 0.5)) / 16,
          w - 0.16,
          run / 23,
          low === level ? "#cf985e" : "#9d7162",
        );
      labels.push([x, z - run / 2, low === level ? "↑" : "↓"]);
    }
  for (const [x, z, name] of labels) {
    const size = name.length === 1 ? 27 : overview ? 21 : 18;
    svg += `<text x="${X(x)}" y="${Z(z) + 6}" font-size="${size}" font-weight="600" stroke="#101c23" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${name}</text>\n`;
  }
  const m = overview ? 50 : 5;
  svg += `<text x="700" y="${h - 25}" font-size="15" letter-spacing="2" fill="#afc7c7">${overview ? "GRAVEL ROADS   ·   FOOTPATHS   ·   ESTATE WALL" : "BLUE WINDOWS   ·   ↑ UP   ·   ↓ DOWN"}</text>
 <path stroke="#ebddbf" stroke-width="3" d="M70 ${h - 30}h${m * k}m-${m * k}-6v12m${m * k}-12v12"/>
 <text x="${70 + (m * k) / 2}" y="${h - 45}" font-size="16">${m} m</text>
 </g></svg>\n`;
  writeFileSync("docs/" + file + ".svg", svg);
}

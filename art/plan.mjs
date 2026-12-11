import { readFileSync, writeFileSync } from "node:fs";
const { blocks } = JSON.parse(readFileSync("public/estate.json", "utf8"));
const w = 1200,
  h = 884,
  scale = 26,
  X = (x) => 600 + x * scale,
  Y = (z) => 430 + z * scale;
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<title>Saltwake house plan</title>
<rect width="100%" height="100%" fill="#0c1a21"/>
<g font-family="Arial, sans-serif" fill="#efe4cb" text-anchor="middle">
<text x="600" y="46" font-family="Georgia, serif" font-size="35">Saltwake   /   Ground floor</text>
<text x="600" y="78" font-size="15" letter-spacing="3" fill="#afc7c7">NORTH   •   FOUNTAIN COURT</text>`;
function rect(x, z, a, b, c) {
  svg += `\n<rect x="${X(x - a / 2).toFixed(2)}" y="${Y(z - b / 2).toFixed(2)}" width="${(a * scale).toFixed(2)}" height="${(b * scale).toFixed(2)}" fill="${c}"/>`;
}
function label(x, z, name, size = 18) {
  svg += `\n<text x="${X(x)}" y="${Y(z) + 6}" font-size="${size}">${name}</text>`;
}
rect(0, 1, 40.4, 24.4, "#233941");
rect(0, -1, 38, 18, "#304950");
rect(0, -1, 38, 3.3, "#57453f");
rect(0, -1, 11.2, 18, "#57453f");
rect(0, 10.3, 20.2, 4.6, "#465055");
for (let j = 0; j < 3; j++)
  for (const s of [-1, 1]) {
    rect(0, 1 + s * (12.5 + j * 0.6), 40.4, 0.51, "#253c45");
    rect(s * (20.5 + j * 0.6), 1, 0.51, 24.4, "#253c45");
  }
for (const [x, z, a, b, opaque] of blocks) {
  if (Math.abs(x) > 19.2 || z < -10.2 || z > 12.6) continue;
  const window = !opaque && (a === 0.32 || b === 0.32);
  rect(x, z, a, b, window ? "#6acbd1" : opaque ? "#ebddbf" : "#81908b");
}
for (const [x, z, name] of [
  [-16.4, -6.3, "Pantry"],
  [-9.7, -6.3, "Kitchen"],
  [9.7, -6.3, "Library"],
  [16.4, -6.3, "Study"],
  [-16.4, 4.3, "Service"],
  [-9.7, 4.3, "Dining room"],
  [9.7, 4.3, "Salon"],
  [16.4, 4.3, "Music room"],
  [0, -1, "Reception gallery"],
  [-9.7, -1, "West hall"],
  [9.7, -1, "East hall"],
  [0, 10.3, "Veranda"],
])
  label(x, z, name);
svg += `
<text x="600" y="850" font-size="15" letter-spacing="3" fill="#afc7c7">SOUTH   •   DRIVE AND JETTY</text>
<path stroke="#ebddbf" stroke-width="4" d="M75 848h130m-130-7v14m130-14v14"/>
<text x="140" y="837" font-size="15">5 m</text>
<rect x="938" y="837" width="38" height="6" fill="#6acbd1"/>
<text x="1053" y="846" font-size="16">Open window</text>
</g></svg>\n`;
writeFileSync("docs/floor-plan.svg", svg);

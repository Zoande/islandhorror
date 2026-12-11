import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { landscape } from "../src/mesh.ts";
const data = JSON.parse(readFileSync("public/estate.json", "utf8"));
// Include planted collision proxies once, never generate a mesh per room.
landscape(data, new ArrayBuffer(0));
delete data.lights;
mkdirSync("dist-server", { recursive: true });
writeFileSync("dist-server/island.json", JSON.stringify(data));

import { resolve } from "node:path";
import { client } from "./static.ts";
import { readFileSync } from "node:fs";
import { serve } from "./rooms.ts";
const allowed = process.env.CLIENT_ORIGIN?.split(",")
  .map((s) => s.trim())
  .filter(Boolean);
if (process.env.NODE_ENV === "production" && !allowed?.length)
  throw Error("Set CLIENT_ORIGIN");
const port = Number(process.env.PORT ?? 3016);
serve(
  JSON.parse(readFileSync("dist-server/island.json", "utf8")),
  allowed,
  process.env.SERVE_CLIENT === "1" ? client(resolve("dist")) : undefined,
).listen(port, "127.0.0.1", () => console.log("Saltwake listening on", port));

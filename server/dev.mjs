import { spawn } from "node:child_process";
import "./bake.ts";
const children = ["start:server", "dev"].map((script) =>
  spawn("npm", ["run", script], { stdio: "inherit" }),
);
for (const child of children)
  child.once("exit", () => children.forEach((c) => c.kill()));

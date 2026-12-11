import type { Estate } from "./world.ts";
export async function loadEstate(): Promise<[Estate, ArrayBuffer]> {
  const [plan, file] = await Promise.all([
    fetch("./estate.json"),
    fetch("./estate.bin"),
  ]);
  if (!plan.ok || !file.ok || !file.body) throw Error("Missing estate export");
  const raw = file.body.pipeThrough(new DecompressionStream("gzip"));
  return [await plan.json(), await new Response(raw).arrayBuffer()];
}

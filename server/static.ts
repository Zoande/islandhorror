import { createReadStream, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";
import type { RequestListener } from "node:http";

const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".bin": "application/octet-stream",
};
// Only files from the build are addressable. The two compressed meshes
// are decoded in the game and must be served as ordinary binary bytes.
export function client(directory: string): RequestListener {
  const files = new Map<string, string>();
  for (const entry of readdirSync(directory, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!entry.isFile() || !mime[extname(entry.name)]) continue;
    const path = join(entry.parentPath, entry.name);
    files.set(path.slice(directory.length), path);
  }
  return (req, res) => {
    const key = req.url?.split("?")[0];
    const file = files.get(key === "/" ? "/index.html" : (key ?? ""));
    if (!file || !(req.method === "GET" || req.method === "HEAD")) {
      res.writeHead(404).end();
      return;
    }
    const size = statSync(file, { throwIfNoEntry: false })?.size;
    if (size === undefined) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, {
      "Content-Type": mime[extname(file)],
      "Content-Length": size,
      "Cache-Control": key?.startsWith("/assets/")
        ? "public, max-age=31536000, immutable"
        : "no-cache",
      "X-Content-Type-Options": "nosniff",
    });
    if (req.method === "HEAD") res.end();
    else
      createReadStream(file)
        .on("error", () => res.destroy())
        .pipe(res);
  };
}

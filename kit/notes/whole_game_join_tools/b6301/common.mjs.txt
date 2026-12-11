import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, normalize, resolve } from "node:path";
export const ROOT = "/home/user/workspace/VR-Poker";
const distDir = resolve(ROOT, "dist");
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".glb": "model/gltf-binary", ".bin": "application/octet-stream", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wav": "audio/wav", ".ktx2": "image/ktx2" };
export const asks = [];
export const serve = async () => {
  const server = createServer((req, res) => {
    const p = decodeURIComponent((req.url || "/").split("?")[0]);
    asks.push({ t: Date.now(), p });
    const file = resolve(distDir, `.${normalize(p.endsWith("/") ? `${p}index.html` : p)}`);
    if (!file.startsWith(distDir) || !existsSync(file) || !statSync(file).isFile()) { res.writeHead(404, { "cache-control": "no-store" }); res.end("not found"); return; }
    const body = readFileSync(file);
    res.writeHead(200, { "content-type": MIME[extname(file).toLowerCase()] || "application/octet-stream", "content-length": body.length, "cache-control": "no-store" });
    res.end(body);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", () => r()));
  return { server, baseUrl: `http://127.0.0.1:${server.address().port}` };
};
export const stampLine = () => { try { const s = JSON.parse(readFileSync(resolve(ROOT, "dist.stamp.json"), "utf8")); return `dist stamp: commit ${s.commit}, changes "${s.changes}", lobbyStill ${s.lobbyStill}`; } catch (e) { return "dist stamp: not read"; } };

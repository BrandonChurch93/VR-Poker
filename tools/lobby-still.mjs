#!/usr/bin/env node
// B2821 (1): Captures the lobby's first picture (dist/lobby-still.png + dist/lobby-still.json)
// directly from the built folder at the exact commit of that folder: the three men from the seat,
// with the heads made from Brandon's Tripo files — never the old stand-in drawing.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";
import { launch } from "./lib/browser.mjs";
import { commit, at } from "./lib/paths.mjs";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json",
  ".opus": "audio/ogg; codecs=opus",
  ".ogg": "audio/ogg",
  ".mp3": "audio/mpeg",
  ".wasm": "application/wasm",
  ".bin": "application/octet-stream",
};

const serveDir = (dir) =>
  new Promise((resolveServer, rejectServer) => {
    const root = resolve(dir);
    const server = createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
      const full = resolve(root, normalize(rel));
      if (!full.startsWith(root) || !existsSync(full) || statSync(full).isDirectory()) {
        res.writeHead(404);
        res.end("not found");
        return;
      }
      const ext = extname(full).toLowerCase();
      res.writeHead(200, { "content-type": MIME[ext] || "application/octet-stream" });
      res.end(readFileSync(full));
    });
    server.on("error", rejectServer);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolveServer({
        url: `http://127.0.0.1:${addr.port}`,
        close: () => new Promise((r) => server.close(() => r())),
      });
    });
  });

export const captureLobbyStill = async ({
  distDir = at("dist"),
  commitSha = commit(),
  tier = "rough",
  seed = 2,
  preset = "night.first",
  view = "eyes",
  width = 1280,
  height = 720,
} = {}) => {
  const srv = await serveDir(distDir);
  const { browser, page } = await launch({ width, height, frameLimit: false });
  try {
    const errors = [];
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
    });
    const q = new URLSearchParams({
      mode: "capture",
      tier,
      seed: String(seed),
      preset,
      view,
      w: String(width),
      h: String(height),
    });
    await page.goto(`${srv.url}/?${q.toString()}`, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => Boolean(window.vrPoker?.ready), { timeout: 180_000 });
    await page.evaluate(async () => {
      await window.vrPoker.ready;
    });
    const dataUrl = await page.evaluate(() => window.vrPoker.still());
    const png = Buffer.from(dataUrl.split(",")[1], "base64");
    const sha256 = createHash("sha256").update(png).digest("hex");
    const pngPath = join(distDir, "lobby-still.png");
    const metaPath = join(distDir, "lobby-still.json");
    writeFileSync(pngPath, png);
    const meta = { commit: commitSha, file: "lobby-still.png", tier, seed, preset, view, width, height, sha256 };
    writeFileSync(metaPath, JSON.stringify(meta, null, 2) + "\n");
    if (errors.length) throw new Error(`Lobby still capture logged errors: ${errors.join("; ")}`);
    return { pngPath, metaPath, bytes: png.length, meta };
  } finally {
    await browser.close();
    await srv.close();
  }
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const outIdx = process.argv.indexOf("--out");
  const distDir = outIdx >= 0 && process.argv[outIdx + 1] ? resolve(process.argv[outIdx + 1]) : at("dist");
  const res = await captureLobbyStill({ distDir });
  console.log(`Lobby still: ${res.pngPath} (${(res.bytes / 1024).toFixed(1)} KB, commit ${res.meta.commit}, sha256 ${res.meta.sha256.slice(0, 12)})`);
}

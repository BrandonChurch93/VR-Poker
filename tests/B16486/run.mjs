// Run from repository root. Bundle in memory only; the server can return only
// the rig, stock manifest, probe and audio files under the loopback origin.
import { build } from "vite";
import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFileSync, statfsSync } from "node:fs";
import { createHash } from "node:crypto";
import { once } from "node:events";
import { findBrowser } from "../../tools/lib/paths.mjs";

const reserve = stage => {
  const { bavail, bsize } = statfsSync(".");
  const available = bavail * bsize;
  console.log({ stage, available, projected: 2 ** 31, reserve: 5 * 2 ** 30 });
  if (available < 7 * 2 ** 30) throw Error("reserve");
};
const sha = path => createHash("sha256").update(readFileSync("public" + path)).digest("hex");
const proof = { files: [1,2].map(i => sha(`/audio/opus/sfx/crackers.string.${i}.ogg`)), manifest: sha("/audio/manifest.json") };
reserve("in-memory bundle");
const bundle = await build({ configFile: false, publicDir: false, build: {
  write: false, minify: false, target: "es2022",
  lib: { entry: "tests/B16486/driver.ts", formats: ["iife"], name: "NativeProbe" },
} });
const entry = (Array.isArray(bundle) ? bundle[0] : bundle).output.find(o => o.type === "chunk" && o.isEntry);
if (!entry) throw Error("no driver");
let mode;
const server = createServer((request, response) => {
  const path = new URL(request.url, "http://127.0.0.1").pathname;
  const send = (status, body, mime) => {
    response.writeHead(status, { "Content-Type": mime, "Cache-Control": "no-store" });
    response.end(body);
  };
  if (path === "/") return send(200, '<!doctype html><button>Start</button><script src="/driver.js"></script>', "text/html");
  if (path === "/driver.js") return send(200, entry.code, "text/javascript");
  if (path === "/tap.js") return send(200, readFileSync("tests/B16486/tap.js"), "text/javascript");
  if (path === "/audio/manifest.json") return send(200, readFileSync("public" + path), "application/json");
  if (/^\/audio\/(opus|mp3)\/(?:[\w-]+\/)*[\w.-]+\.(ogg|mp3)$/.test(path)) {
    try { return send(200, readFileSync("public" + path), path.endsWith("ogg") ? "audio/ogg" : "audio/mpeg"); }
    catch { /* missing */ }
  }
  send(404, "missing", "text/plain");
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const origin = "http://127.0.0.1:" + server.address().port;
let browser;
try {
  reserve("native Web Audio");
  browser = await chromium.launch({ executablePath: findBrowser(), headless: true,
    args: ["--disable-background-networking", "--disable-gpu"] });
  console.log(browser.version(), proof);
  for (mode of ["early", "late", "pending", "owned"]) {
    reserve(mode + " page");
    const page = await browser.newPage();
    await page.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
    page.on("pageerror", error => console.error(mode, error));
    page.on("console", msg => console.log(mode, msg.text()));
    await page.goto(origin);
    await page.evaluate(params => { window.params = params; }, { ...proof, mode });
    reserve(mode);
    await page.click("button");
    if (mode === "early" || mode === "late") {
      await page.waitForFunction(() => window.ready || window.failed, undefined, {timeout:60000});
      if (await page.evaluate(() => window.ready)) await page.click("button");
    }
    const result = await page.evaluate(() => window.proof);
    console.log("NATIVE", mode, JSON.stringify(result));
    await page.close();
    if (!result?.ok) process.exitCode = 1;
  }
} finally {
  await browser?.close();
  server.close();
}

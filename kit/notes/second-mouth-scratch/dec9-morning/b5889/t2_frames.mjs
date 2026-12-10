#!/usr/bin/env node
// SCRATCH t2_frames.mjs (B5889 (3), no bar): the frame time by the page's own measure, the same 300 drawn frames, one head file against another.
//   xvfb-run -a node t2_frames.mjs --root CHECKOUT --head FILE.glb --out OUT.json [--tier rough] [--port 4671]
// The page: the live page as a player opens it, with its own frame-time readout on (?stats=1), not seated: the room from the seat, the three men, drawn frame after frame.
// The page's own measure: src/ui/page/page.ts counts each drawn frame the engine hands it (noteFrame, the frame's own stamp) and writes its readout once every 30 drawn frames
// (the mean and the worst over its last 120). This tool changes no file of the page: it notes the frame stamp the browser hands to every frame callback, and reads the readout each time the page
// writes it. The page's 1st write is drawn frame 30 and its 11th is drawn frame 330: the 300 frames between are frames 31 to 330, the same by the page's own count in both runs.
// Donnie's head file of the tier is served from --head (as ring_still_j.mjs serves it); nothing else differs between two runs.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
const flag = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const root = flag("root"), head = flag("head"), out = flag("out"), tier = flag("tier", "rough"), VITE = Number(flag("port", "4671"));
const { chromium } = createRequire(path.join(root, "package.json"))("playwright");
const srv = spawn("npx", ["vite", "--port", String(VITE), "--strictPort", "--bypass-lock"], { cwd: root, stdio: "ignore", detached: true });
const stop = () => { try { process.kill(-srv.pid); } catch { /* gone */ } };
for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${VITE}/`); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
const browser = await chromium.launch({ headless: false, args: ["--use-gl=angle", "--use-angle=gl", "--enable-webgl", "--ignore-gpu-blocklist", "--disable-gpu-sandbox", "--no-sandbox"] });
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); const page = await ctx.newPage();
  const errors = []; page.on("pageerror", (e) => errors.push(String(e).slice(0, 300))); let served = 0;
  await page.route(`**/assets/men/donnie-head.${tier}.glb*`, (route) => { served++; return route.fulfill({ status: 200, contentType: "model/gltf-binary", body: fs.readFileSync(head) }); });
  await page.addInitScript(() => {
    const T = (window.__T2 = { stamps: [], writes: [] }); const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => raf((ms) => { if (T.stamps[T.stamps.length - 1] !== ms) T.stamps.push(ms); return cb(ms); });
    const watch = () => { const s = document.getElementById("stats"); if (!s) return setTimeout(watch, 50);
      new MutationObserver(() => T.writes.push({ text: s.textContent, stamp: T.stamps[T.stamps.length - 1], frames: T.stamps.length })).observe(s, { childList: true, characterData: true, subtree: true }); };
    watch();
  });
  const url = `?stats=1&tier=${tier}&seed=2`;
  await page.goto(`http://127.0.0.1:${VITE}/${url}`, { waitUntil: "domcontentloaded", timeout: 300000 });
  const t0 = Date.now();
  await page.waitForFunction(() => window.__T2 && window.__T2.writes.length >= 11, null, { timeout: 900000, polling: 1000 });
  const T = await page.evaluate(() => window.__T2); const wallS = (Date.now() - t0) / 1000;
  const info = await page.evaluate(() => { try { const i = window.vrPoker.info(); return { tier: i.tier, format: i.format, commit: i.hashes && i.hashes.commit }; } catch (e) { return { error: String(e) }; } });
  const drawer = await page.evaluate(() => { const g = document.createElement("canvas").getContext("webgl2"); const d = g && g.getExtension("WEBGL_debug_renderer_info"); return d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : null; });
  const under = await page.evaluate(() => Array.from(document.querySelectorAll("output, [id=note]")).map((e) => (e.id || e.tagName) + ": " + (e.textContent || "").slice(0, 400)));
  const w1 = T.writes[0], w11 = T.writes[10]; const i1 = T.stamps.indexOf(w1.stamp), i11 = T.stamps.indexOf(w11.stamp);
  const steps = []; for (let i = i1 + 1; i <= i11; i++) steps.push(T.stamps[i] - T.stamps[i - 1]); const s = [...steps].sort((a, b) => a - b);
  const rec = { what: "t2_frames", url, tier, head, headSha256: createHash("sha256").update(fs.readFileSync(head)).digest("hex"), served, tree: fs.existsSync(path.join(root, ".git")) ? null : null, info, drawer, errors,
    pageWrites: T.writes.slice(0, 11).map((w, k) => ({ write: k + 1, drawnFrameByThePagesCount: 30 * (k + 1), stampMs: w.stamp, frameCallbacksSoFar: w.frames, text: w.text })),
    frames31to330: { byThePagesCount: 300, meanMsByThePagesStamps: (w11.stamp - w1.stamp) / 300, frameCallbacksBetween: i11 - i1, medianMs: s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null, worstMs: s.length ? s[s.length - 1] : null, leastMs: s.length ? s[0] : null },
    wallSecondsToThe11thWrite: wallS, under };
  fs.writeFileSync(out, JSON.stringify(rec, null, 1));
  console.log(`frames 31 to 330 by the page's count: mean ${rec.frames31to330.meanMsByThePagesStamps.toFixed(2)} ms, median ${rec.frames31to330.medianMs?.toFixed(2)} ms, worst ${rec.frames31to330.worstMs?.toFixed(2)} ms; frame callbacks between ${i11 - i1}; served ${served}; page errors ${errors.length}; ${wallS.toFixed(0)} s`);
} finally { await browser.close(); stop(); }

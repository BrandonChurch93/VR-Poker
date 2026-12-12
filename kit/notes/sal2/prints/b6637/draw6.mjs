import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { launch } from "/home/user/workspace/vr/tools/lib/browser.mjs";
const ROOT = "/home/user/workspace/vr";
const out = process.argv[2];
const tier = process.argv[3] ?? "film";
const SEED = +(process.env.SEED ?? 14), FIRST = +(process.env.FIRST ?? 29472), BACK = +(process.env.BACK ?? 13);
const W = 1280, H = 960, port = 4196;
const vite = spawn("./node_modules/.bin/vite", ["--port", String(port), "--strictPort", "--host", "127.0.0.1"], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], detached: true });
const stop = () => { try { process.kill(-vite.pid); } catch { /* gone */ } };
process.on("exit", stop);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const base = `http://127.0.0.1:${port}/`;
let up = false;
for (let i = 0; i < 240 && !up; i++) { try { up = (await fetch(base)).ok; } catch { /* not yet */ } if (!up) await wait(250); }
if (!up) { console.error("vite did not come up"); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const { browser, page, consoleLines } = await launch({ width: W, height: H });
let patched = 0;
await page.route("**/src/capture/api.ts*", async (route) => {
  const got = await route.fetch(); let text = await got.text();
  const a = "gameScene = now.scene;";
  if (text.includes(a)) { text = text.replace(a, a + " window.__gs = now.scene; window.__THREE = THREE; window.__rr = renderer;"); patched++; }
  await route.fulfill({ response: got, body: text });
});
const t0 = Date.now();
await page.goto(`${base}?mode=capture&tier=${tier}&w=${W}&h=${H}&seed=${SEED}&preset=night.first&captions=0`);
await page.waitForFunction(() => window.vrPoker, null, { timeout: 300000 });
await page.evaluate(async () => { await window.vrPoker.ready; });
console.log(`${tier} ready ${((Date.now() - t0) / 1000).toFixed(1)} s; patched ${patched}`);
// SCRATCH B6637 (6): ONE page, night.first, env SEED, env FIRST: stepped to FIRST+8 and drawn TWICE from the seat ("eyes") at that one tick:
// A with the head's normal map off (every material under sal_head_mount that has one; put back after); B with the spot "world.light.lamp"
// alone held at 0 (the hemisphere "world.light.lamp-bounce" left on; put back after). The page's error lines are counted after the page is
// ready, after the step (no draw), after A and after B, so the log tells where an error falls. No pose is changed; no file of the tree is written.
const sec = () => ((Date.now() - t0) / 1000).toFixed(1);
const errs = () => consoleLines.filter((l) => /error/i.test(l)).length;
const save = (name, url) => fs.writeFileSync(path.join(out, `S6.${tier}.n${SEED}.${name}.png`), Buffer.from(url.split(",")[1], "base64"));
console.log(`E error lines after the page is ready: ${errs()}`);
const s0 = await page.evaluate(({ FIRST }) => { const v = window.vrPoker; const auto = v.setAutoplay(true); v.step(FIRST + 8 - v.state().tick); return { auto, at: v.state().tick }; }, { FIRST });
console.log(`T stepped to ${s0.at} at ${sec()} s; autoplay ${s0.auto}`); console.log(`E error lines after the step, before any draw: ${errs()}`);
const a = await page.evaluate(() => {
  const v = window.vrPoker, T = window.__THREE, s = window.__gs, renderer = window.__rr, W = renderer.domElement.width, H = renderer.domElement.height;
  const mount = s.scene.getObjectByName("sal_head_mount"); const held = [];
  mount.traverse((o) => { if (!o.isMesh) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m && m.normalMap && !held.some((h) => h.m === m)) { held.push({ m, was: m.normalMap, on: `${o.name}|${m.name}` }); m.normalMap = null; m.needsUpdate = true; } });
  let url = null, err = null; try { url = v.still("eyes"); } catch (e) { err = String(e); }
  for (const h of held) { h.m.normalMap = h.was; h.m.needsUpdate = true; }
  s.scene.updateMatrixWorld(true); s.camera.updateMatrixWorld(true);
  const hp = s.scene.getObjectByName("sal_hold_R").getWorldPosition(new T.Vector3()).project(s.camera);
  return { url, err, off: held.map((h) => h.on), holdPx: [((hp.x + 1) / 2) * W, ((1 - hp.y) / 2) * H], at: v.state().tick };
});
if (a.url) save("nonormal", a.url); console.log(`T A, the head's normal map off, drawn at ${sec()} s: off on ${a.off.join("; ") || "NONE"}; page at ${a.at}; the hold's px ${a.holdPx.map((n) => n.toFixed(1)).join(",")}${a.err ? " | ERROR " + a.err.slice(0, 200) : ""}`);
await new Promise((r) => setTimeout(r, 300)); console.log(`E error lines after draw A: ${errs()}`);
const b = await page.evaluate(() => {
  const v = window.vrPoker, s = window.__gs; const o = s.scene.getObjectByName("world.light.lamp"); const bounce = s.scene.getObjectByName("world.light.lamp-bounce");
  if (!o) return { url: null, err: "world.light.lamp not found", was: null };
  const was = o.intensity; Object.defineProperty(o, "intensity", { get: () => 0, set: () => {}, configurable: true });
  let url = null, err = null; try { url = v.still("eyes"); } catch (e) { err = String(e); }
  Object.defineProperty(o, "intensity", { value: was, writable: true, configurable: true, enumerable: true });
  return { url, err, was, type: o.type, bounce: bounce ? bounce.intensity : null };
});
if (b.url) save("spotout", b.url); console.log(`T B, the spot alone out, drawn at ${sec()} s: ${b.type} "world.light.lamp" was ${b.was}, held at 0; "world.light.lamp-bounce" left at ${b.bounce}${b.err ? " | ERROR " + b.err.slice(0, 200) : ""}`);
await new Promise((r) => setTimeout(r, 300)); console.log(`E error lines after draw B: ${errs()}`);
consoleLines.forEach((l, i) => { if (/error/i.test(l)) console.log(`page line ${i} of ${consoleLines.length}: ` + l.slice(0, 400)); });
await browser.close();
stop();
process.exit(0);

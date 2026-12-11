// SCRATCH B6314 (5), draw3: ONE page, ONE tick: ONE plain still from the seat (below). Head as draw2 of B6245 (2): two PLAIN stills of night.first, env SEED, at env AGE of Sal's "take the keys": the seat's eye,
// then the free camera 200 mm toward Sal and 150 mm up with the same direction of look. No pose is changed, no file of the tree is written.
// Counted in the page per still: the sleeve's pixels painted alone over all (M), where it is first as drawn (V), and what is first elsewhere.
//   node draw2.mjs <out dir> <tier>
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { launch } from "/home/user/workspace/vr/tools/lib/browser.mjs";
const ROOT = "/home/user/workspace/vr";
const out = process.argv[2];
const tier = process.argv[3] ?? "film";
const SEED = +(process.env.SEED ?? 7), AGE = +(process.env.AGE ?? 8);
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
const found = await page.evaluate(() => {
  const v = window.vrPoker; const auto = v.setAutoplay(true);
  const shown = (k) => v.state().game.happenings.some((h) => h.kind === k);
  let lost = -1; const t = performance.now();
  for (let i = 0; i < 400000 && !v.state().game.over; i++) { v.step(1); if (shown("keys_lost")) { lost = v.state().tick; break; } }
  let since = -1, act = "";
  for (let i = 0; i < 40 && since < 0; i++) { const sal = v.state().men && v.state().men.Sal; act = sal ? sal.action : "no men in state"; if (sal && sal.action === "take the keys") since = sal.actionSince; else v.step(1); }
  return { auto, lost, since, act, ms: performance.now() - t, tick: v.state().tick };
});
console.log(`autoplay ${found.auto}; keys_lost shown at tick ${found.lost}; "take the keys" since tick ${found.since} (action "${found.act}"); the page stands at tick ${found.tick}; stepped in ${(found.ms / 1000).toFixed(1)} s`);
if (found.since < 0) { console.log("THE ACTION WAS NOT FOUND: stopped"); await browser.close(); stop(); process.exit(2); }
const got = await page.evaluate(({ n }) => {
  const v = window.vrPoker; if (n > 0) v.step(n);
  const T = window.__THREE, renderer = window.__rr, s = window.__gs, W = renderer.domElement.width, H = renderer.domElement.height;
  const out = {};
  const E1 = v.still("eyes");
  s.scene.updateMatrixWorld(true); s.camera.updateMatrixWorld(true);
  const px = (p) => { const a = p.clone().project(s.camera); return [Math.round(((a.x + 1) / 2) * W - 0.5), Math.round(((1 - a.y) / 2) * H - 0.5)]; };
  const bones = {};
  s.scene.traverse((o) => { if (o.isSkinnedMesh && o.name === "sal_body" && !bones.done) { for (const nm of ["upper_arm_R", "forearm_R", "hand_R"]) { const b = o.skeleton.bones.find((q) => q.name === nm); if (b) { const p = b.getWorldPosition(new T.Vector3()); bones[nm] = { at: p.toArray(), px: px(p) }; } } bones.done = true; } });
  const w = v.state();
  return { plain: E1, bones, tick: w.tick, action: w.men.Sal.action, since: w.men.Sal.actionSince, W, H, seat: { at: s.camera.getWorldPosition(new T.Vector3()).toArray(), fov: s.camera.fov } };
}, { n: found.since + AGE - found.tick });
fs.writeFileSync(path.join(out, "E1.png"), Buffer.from(got.plain.split(",")[1], "base64")); delete got.plain;
fs.writeFileSync(path.join(out, "draw3.json"), JSON.stringify({ tier, SEED, AGE, lost: found.lost, ...got }));
const mm = (a) => a.map((x) => (x * 1000).toFixed(1)).join(",");
console.log(`DRAW3 ${tier} seed ${SEED} age ${AGE}: tick ${got.tick} (since ${got.since}, action "${got.action}"); ${got.W}x${got.H}; seat ${mm(got.seat.at)} fov ${got.seat.fov}; joint forearm_R at ${got.bones.forearm_R ? mm(got.bones.forearm_R.at) + " px " + got.bones.forearm_R.px : "none"}; wrist hand_R at ${got.bones.hand_R ? mm(got.bones.hand_R.at) + " px " + got.bones.hand_R.px : "none"}`);
for (const l of consoleLines.filter((l) => /error/i.test(l)).slice(0, 6)) console.log("page: " + l.slice(0, 300));
await browser.close();
stop();
process.exit(0);

// What the page lays on Vince's head at a still: every shape's weight that is not 0, the head's place in the room and the
// toothpick's, read from the page's own scene as it is drawn (by the hook three.js gives its tools). Nothing in the tree is
// touched and nothing is drawn to a file: a read, not a proof picture. The two stills are the ones the rows are read on:
//   --mode laugh : the laugh's still as the mouth's builder's proofb29.mjs lays it (line C6.21, the laugh starts at tick
//                  1,200, the still 60 ticks on; preset hand.before-draw, seed 1987, the peak sound in every voice file)
//   --mode far   : the far frame (lead's B2969): preset night.open, --seed 2, stepped by the engine's own step to --tick 3998
// Run from a scratch worktree of the game, copied into its pipeline/mouth (it reads ../../tools/lib/page.mjs):
//   node pipeline/mouth/page_weights.mjs --mode laugh|far --tier film|rough --head <glb> --out <json> [--seed 2 --tick 3998]
//        [--cam fromX,fromY,fromZ,aimX,aimY,aimZ,fov] [--w 1280 --h 720]
import { writeFileSync, appendFileSync } from "node:fs"; const T00 = Date.now();
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage } from "../../tools/lib/page.mjs";

const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const mode = flag("mode", "laugh"); const tier = flag("tier", "film"); const HEAD = flag("head"); const OUT = resolve(flag("out"));
const W = Number(flag("w", "1280")); const H = Number(flag("h", "720")); const cam = flag("cam", "0,1.25,0.898,-0.827,1.26,0,13.3").split(",").map(Number);
const SEAT_EYE = [0, 1.25, 0.898]; const LINE = "C6.21"; const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };
if (!["laugh", "far"].includes(mode)) throw new Error("--mode is laugh or far");
const seed = mode === "laugh" ? 1987 : Number(flag("seed", "2")); const tick = Number(flag("tick", "3998"));
const { page, close } = await openPage({ width: W, height: H, tier, seed, query: { preset: mode === "laugh" ? "hand.before-draw" : "night.open" } });
try {
  await page.addInitScript(() => {
    window.__pageWeightsLast = null; const t = new EventTarget(); window.__THREE_DEVTOOLS__ = t;
    t.addEventListener("observe", (e) => { const o = e.detail; if (!o || !o.isWebGLRenderer) return; const draw = o.render;
      o.render = function (s, c) { if (s && s.isScene && s.getObjectByName("vince_head")) window.__pageWeightsLast = s; return draw.call(this, s, c); }; });
  });
  if (mode === "laugh") await page.route("**/audio/*/voice/*.json", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) }));
  const body = readFileSync(resolve(HEAD));
  await page.route(`**/vince-head.${tier === "rough" ? "rough" : "film"}.glb*`, (route) => route.fulfill({ status: 200, contentType: "model/gltf-binary", body }));
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  const from = Number(flag("from", "3960")); const to = Number(flag("to", "4130")); const rows = [];
  await page.evaluate(({ from, cam }) => { const start = window.vrPoker.state().tick; window.vrPoker.step(from - start); window.vrPoker.setCamera(cam.slice(0, 3), cam.slice(3, 6), cam[6]); }, { from, cam });
  const every = Number(flag("every", "4")); const t0 = Date.now(); appendFileSync(OUT + ".rows", JSON.stringify({ steppedTo: from, ms: Date.now() - T00 }) + "\n");
  for (let t = from; t <= to; t += every) {
    rows.push(await page.evaluate((every) => {
      window.vrPoker.still("eyes"); const w = window.vrPoker.state(); const m = w.men.Vince; const scene = window.__pageWeightsLast; const top = scene.getObjectByName("vince_head"); const hn = top.getObjectByName("head"); let me = null;
      hn.traverse((o) => { if (!me && o.isMesh && o.morphTargetDictionary && !/^(eyeball_|toothpick)/.test(o.name)) me = o; }); me.updateWorldMatrix(true, false); const e = me.matrixWorld.elements; const d = me.morphTargetDictionary; const inf = me.morphTargetInfluences;
      const row = { tick: w.tick, lineId: m.lineId, action: m.action, lookAt: m.lookAt, lookSince: m.lookSince, z: [e[8], e[9], e[10]].map((v) => Math.round(v * 1e5) / 1e5), jawOpen: inf[d.jawOpen], smile: inf[d.mouthSmileLeft], bite: inf[d.vince_toothpickBite], blink: inf[d.eyeBlinkLeft] };
      window.vrPoker.step(every); return row; }, every));
    appendFileSync(OUT + ".rows", JSON.stringify({ ...rows[rows.length - 1], ms: Date.now() - t0 }) + "\n");
  }
  writeFileSync(OUT, JSON.stringify({ seed, rows }));
} finally {
  await close();
}

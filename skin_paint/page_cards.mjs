// page_cards.mjs: vince_head_second's scratch copy of pipeline/heads/vince/tripo/page_weights.mjs (b79ccfcb) with: --preset for the far mode, the two eyeballs' places in the room,
// and, in the far mode, a step on tick by tick until his look is at his cards (then 20 ticks more). A read of the page's own scene; no picture.
// What the page lays on Vince's head at a still: every shape's weight that is not 0, the head's place in the room and the
// toothpick's, read from the page's own scene as it is drawn (by the hook three.js gives its tools). Nothing in the tree is
// touched and nothing is drawn to a file: a read, not a proof picture. The two stills are the ones the rows are read on:
//   --mode laugh : the laugh's still as the mouth's builder's proofb29.mjs lays it (line C6.21, the laugh starts at tick
//                  1,200, the still 60 ticks on; preset hand.before-draw, seed 1987, the peak sound in every voice file)
//   --mode rest  : the rest's still as the same drawer lays it (the laugh's still with no line and no laugh: tick 1,260,
//                  idle, the same look; preset hand.before-draw, seed 1987)
//   --mode far   : the far frame (lead's B2969): preset night.open, --seed 2, stepped by the engine's own step to --tick 3998
// Run from a scratch worktree of the game, copied into its pipeline/mouth (it reads ../../tools/lib/page.mjs):
//   node pipeline/mouth/page_weights.mjs --mode laugh|rest|far --tier film|rough --head <glb> --out <json> [--seed 2 --tick 3998]
//        [--cam fromX,fromY,fromZ,aimX,aimY,aimZ,fov] [--w 1280 --h 720]
import { writeFileSync } from "node:fs";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage } from "../../tools/lib/page.mjs";

const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const mode = flag("mode", "laugh"); const tier = flag("tier", "film"); const HEAD = flag("head"); const OUT = resolve(flag("out"));
const W = Number(flag("w", "1280")); const H = Number(flag("h", "720")); const cam = flag("cam", "0,1.25,0.898,-0.827,1.26,0,13.3").split(",").map(Number);
const SEAT_EYE = [0, 1.25, 0.898]; const LINE = flag("line", "C6.21"); const OFFSET = Number(flag("offset", "60")); const LOOK = flag("look") ? flag("look").split(",").map(Number) : SEAT_EYE; const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };
if (!["laugh", "rest", "far", "line"].includes(mode)) throw new Error("--mode is laugh, rest, far or line"); const CLOSE = mode !== "far";
const seed = mode === "line" ? Number(flag("seed", "1987")) : CLOSE ? 1987 : Number(flag("seed", "2")); const tick = Number(flag("tick", "3998"));
const { page, close } = await openPage({ width: W, height: H, tier, seed, query: { preset: mode === "line" ? flag("preset", "hand.before-draw") : CLOSE ? "hand.before-draw" : flag("preset", "night.open") } });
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
  let state;
  if (CLOSE) {
    await page.evaluate(() => window.vrPoker.step(60));
    state = await page.evaluate(({ lineId, cam, look, laugh, speak, offset }) => {
      const w = window.vrPoker.state(); const baseTick = 1200; w.tick = baseTick + offset; w.talk.speaking.length = 0; const m = w.men.Vince;
      m.lineId = null; m.lastLineId = null; m.lineSince = 0; m.lineUntil = 0; m.action = "idle"; m.actionSince = 0; m.actionUntil = 0; m.temper = 0; m.tells = [];
      const endTick = baseTick + 240;
      if (laugh) { w.talk.speaking.push({ lineId, speaker: "Vince", what: "cue", startTick: baseTick, endTick, cutTick: null, momentId: null });
        m.lineId = lineId; m.lastLineId = lineId; m.lineSince = baseTick; m.lineUntil = endTick; m.action = "laugh"; m.variant = 0; m.actionSince = baseTick; m.actionUntil = endTick; }
      if (speak) { w.talk.speaking.push({ lineId, speaker: "Vince", what: "cue", startTick: baseTick, endTick, cutTick: null, momentId: null }); m.lineId = lineId; m.lastLineId = lineId; m.lineSince = baseTick; m.lineUntil = endTick; }
      m.lookPoint = look; m.lookFromPoint = look; m.lookFromEyes = look; m.lookFromShoulders = look; m.lookFromStand = look; m.lookSince = baseTick - 120;
      window.vrPoker.setCamera(cam.slice(0, 3), cam.slice(3, 6), cam[6]); window.vrPoker.still("eyes");
      return { tick: w.tick, seed: w.seed, lineId: m.lineId, action: m.action, actionSince: m.actionSince, mouth: m.mouth, head: m.head };
    }, { lineId: LINE, cam, look: mode === "line" ? LOOK : SEAT_EYE, laugh: mode === "laugh", speak: mode === "line", offset: mode === "line" ? OFFSET : 60 });
  } else {
    state = await page.evaluate(({ tick, cam }) => {
      const start = window.vrPoker.state().tick; window.vrPoker.step(tick - start); let scanned = 0; while (window.vrPoker.state().men.Vince.lookAt !== "cards" && scanned < 6000) { window.vrPoker.step(1); scanned++; } if (scanned) window.vrPoker.step(20); const w = window.vrPoker.state(); const m = w.men.Vince;
      window.vrPoker.setCamera(cam.slice(0, 3), cam.slice(3, 6), cam[6]); window.vrPoker.still("eyes");
      return { startedAtTick: start, scannedOnForTheLookAtHisCards: scanned, cards: m.cards, tick: w.tick, seed: w.seed, lineId: m.lineId, lineSince: m.lineSince, lineUntil: m.lineUntil, action: m.action, actionSince: m.actionSince, lookAt: m.lookAt, lookSince: m.lookSince, mouth: m.mouth, head: m.head };
    }, { tick, cam });
  }
  const read = await page.evaluate(() => {
    const scene = window.__pageWeightsLast; if (!scene) throw new Error("no draw held the node vince_head");
    const top = scene.getObjectByName("vince_head"); const hn = top.getObjectByName("head"); const notIts = new Set(); const meshes = [];
    hn.traverse((o) => { if (/^(eyeball_|toothpick)/.test(o.name)) o.traverse((q) => notIts.add(q)); }); hn.traverse((o) => { if (o.isMesh && !notIts.has(o) && o.morphTargetDictionary) meshes.push(o); });
    if (!meshes.length) throw new Error("the node head holds no mesh with shapes");
    const r5 = (v) => Math.round(v * 1e5) / 1e5; const r6 = (v) => Math.round(v * 1e6) / 1e6; const rows = [];
    for (const me of meshes) { me.updateWorldMatrix(true, false); const shapes = {}; for (const n in me.morphTargetDictionary) { const v = me.morphTargetInfluences[me.morphTargetDictionary[n]]; if (v) shapes[n] = r5(v); }
      rows.push({ mesh: me.name, points: me.geometry.attributes.position.count, skinned: Boolean(me.isSkinnedMesh), shapes, world: Array.from(me.matrixWorld.elements).map(r6) }); }
    const balls = {}; for (const n of ["eyeball_L", "eyeball_R"]) { const o = top.getObjectByName(n); o.updateWorldMatrix(true, false); balls[n] = Array.from(o.matrixWorld.elements).map(r6); } window.__balls = balls; const pick = top.getObjectByName("toothpick"); if (pick) pick.updateWorldMatrix(true, false);
    return { balls, meshes: rows, toothpick: pick ? { world: Array.from(pick.matrixWorld.elements).map(r6), local: Array.from(pick.matrix.elements).map(r6), parent: pick.parent ? pick.parent.name : null } : null };
  });
  for (const m of read.meshes.slice(1)) if (JSON.stringify(m.shapes) !== JSON.stringify(read.meshes[0].shapes)) throw new Error("the head's meshes do not hold the same weights");
  const out = { what: `what the page lays on Vince's head at ${mode === "laugh" ? "the laugh's still (line C6.21, 60 ticks into the laugh that starts at tick 1,200)" : mode === "rest" ? "the rest's still (tick 1,260, idle, no line)" : mode === "line" ? `the line ${LINE} laid as a cue from tick 1,200, read ${OFFSET} ticks on, the voice's own sound file, the look at ${LOOK.join(",")}, preset ${flag("preset", "hand.before-draw")}, seed ${seed}` : `the far frame (night.open, seed ${seed}, tick ${tick})`}: every shape's weight that is not 0 and the head's place in the room, read from the page's own scene by pipeline/heads/vince/tripo/page_weights.mjs`,
    mode, tier, set: tier, points: read.meshes[0].points, shapes: read.meshes[0].shapes, world: read.meshes[0].world, skinned: read.meshes[0].skinned, meshesOfTheHead: read.meshes.length, toothpick: read.toothpick, balls: read.balls, cam: cam.join(","), state };
  writeFileSync(OUT, JSON.stringify(out, null, 1)); console.log(JSON.stringify(out));
} finally {
  await close();
}

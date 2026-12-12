#!/usr/bin/env node
// most12_draw.mjs -- the drawer of the ONE start of the lead's B7006 (2); most12_words.txt (pushed before this file existed). It is most_draw.mjs
// (pushed, never run to a still) with new text in four places only: the stills' folder; the cells and the poses are chosen by the words
// MOST12_CELLS and MOST12_POSES that the wrapper gives; the last lines count what those words give and are named R1 to R4. What follows
// is most_draw.mjs's own head, as it stood:
// most_draw.mjs -- the drawer of the ONE start of stills of the lead's B6980 (2); most_draw_words.txt.
// A copy of the export's pipeline/mouth/proofb29f.mjs, kept outside the trees, cut down to what this start draws and with one thing added:
// a BENCH POSE. proofb29f.mjs lays only what the game's own face code lays; this drawer leaves the man idle as proofb29f.mjs leaves him for
// "rest" and, in the page's own draw call, just before the scene that holds the node vince_head is drawn, gives every mesh under vince_head
// that carries named shapes the pose's weight for each of its names (0 for every other name) and puts the node toothpick at
//   the given file's own place of that node + OWN_POSE.Vince.offsetM + sum over the pose of weight x rideM (rideM of the given file's node),
// which is the game's own sum (rideOf in src/faces/names.ts, called by applyFace in src/faces/head.ts). The eyeballs are not turned by it.
// Run with the export as the working folder:  cd /tmp/vh/tip && node /dev/shm/join1/most_draw.mjs
// Four cells in order (film placed, film scratch, rough placed, rough scratch); in each: two control stills at the seat (gameRest: no bench
// pose; benchOfGameRest: the bench lays the weights read from the head at gameRest), then 15 poses at close, then 15 poses at the seat.
// Stills and weights.jsonl go to /dev/shm/join1/most_stills. No file of any tree is written. A still that throws is logged and the drawer
// goes on; three in a row end the cell.
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { openPage, pngOf } from "/tmp/vh/tip/tools/lib/page.mjs";

const OUT = "/dev/shm/join1/most12_stills";
const CLONE = "/home/user/workspace/VR-Poker";
const ALL_CELLS = [
  { tier: "film", side: "placed", file: `${CLONE}/public/assets/men/vince-head.film.glb` },
  { tier: "film", side: "scratch", file: "/dev/shm/join1/most/vince-head.film.most.glb" },
  { tier: "rough", side: "placed", file: `${CLONE}/public/assets/men/vince-head.rough.glb` },
  { tier: "rough", side: "scratch", file: "/dev/shm/join1/most/vince-head.rough.most.glb" },
];
const wantCells = (process.env.MOST12_CELLS || "").split(",").filter(Boolean);
if (!wantCells.length) throw new Error("the word MOST12_CELLS is not given");
const CELLS = wantCells.map((t) => { const c = ALL_CELLS.find((x) => `${x.tier}_${x.side}` === t); if (!c) throw new Error(`MOST12_CELLS names no cell of mine: ${t}`); return c; });
const MAN = "Vince";
const SEAT_EYE = [0, 1.25, 0.898];
const CAMS = { close: { from: [0, 1.25, 0.898], aim: [-0.827, 1.26, 0], fov: 13.3 }, seat: { from: [0, 1.25, 0.898], aim: [-0.859, 1.23, 0], fov: 70 } };
const VIEWS = ["close", "seat"];
const OFFSET_M = [-0.007636, -0.000299, -0.004902]; // OWN_POSE.Vince.offsetM, src/faces/names.ts of the export
const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };

// The 15 poses, each named by its source: own00..own10 from the table OWN of rows_cut12.py (lines 25-26) times k/10; rest, scowl, sideEye
// from presets.json "faces"; smile from presets.json "more". Read from the files, not typed here.
const cutText = readFileSync("/dev/shm/join1/rows_cut12.py", "utf8");
const ownAt = /^OWN = (\{[^}]*\})/m.exec(cutText);
if (!ownAt) throw new Error("the table OWN is not found in /dev/shm/join1/rows_cut12.py");
const OWN = JSON.parse(ownAt[1]);
const presets = JSON.parse(readFileSync(`${CLONE}/pipeline/heads/vince/presets.json`, "utf8"));
const POSES = [];
for (let k = 0; k <= 10; k++) { const w = {}; for (const n in OWN) w[n] = (OWN[n] * k) / 10; POSES.push({ name: `own${String(k).padStart(2, "0")}`, source: `OWN of rows_cut12.py x ${k}/10`, w }); }
for (const n of ["rest", "scowl", "sideEye"]) { if (!presets.faces[n]) throw new Error(`presets.json faces holds no ${n}`); POSES.push({ name: n, source: `presets.json faces.${n}`, w: presets.faces[n] }); }
if (!presets.more || !presets.more.smile) throw new Error("presets.json more holds no smile");
POSES.push({ name: "smile", source: "presets.json more.smile", w: presets.more.smile });
if (POSES.length !== 15) throw new Error(`poses: ${POSES.length}, 15 are wanted`);
const wantPoses = (process.env.MOST12_POSES || "").split(",").filter(Boolean);
if (!wantPoses.length) throw new Error("the word MOST12_POSES is not given");
const ALL_POSES = POSES.splice(0, POSES.length);
for (const n of wantPoses) { const p = ALL_POSES.find((x) => x.name === n); if (!p) throw new Error(`MOST12_POSES names no pose of mine: ${n}`); if (POSES.includes(p)) throw new Error(`MOST12_POSES names ${n} twice`); POSES.push(p); }
const WANTED = CELLS.length * (2 + VIEWS.length * POSES.length);

// The given file's own toothpick node: its place and its rideM, from the file's JSON chunk.
const stickOf = (file) => {
  const b = readFileSync(file);
  if (b.readUInt32LE(0) !== 0x46546c67) throw new Error(`${file}: not a GLB`);
  const len = b.readUInt32LE(12);
  if (b.readUInt32LE(16) !== 0x4e4f534a) throw new Error(`${file}: its first chunk is not JSON`);
  const j = JSON.parse(b.subarray(20, 20 + len).toString("utf8"));
  const picks = j.nodes.filter((n) => n.name === "toothpick");
  if (picks.length !== 1) throw new Error(`${file}: nodes named toothpick: ${picks.length}`);
  const t = picks[0].translation || [0, 0, 0];
  const rideM = picks[0].extras && picks[0].extras.rideM;
  if (!rideM) throw new Error(`${file}: the node toothpick carries no extras.rideM`);
  return { body: b, bytes: b.length, place: t, rest: [t[0] + OFFSET_M[0], t[1] + OFFSET_M[1], t[2] + OFFSET_M[2]], rideM };
};
// rideOf of src/faces/names.ts, word for word in its sum.
const rideOf = (rest, rideM, shapes) => {
  let x = rest[0], y = rest[1], z = rest[2];
  for (const name in rideM) {
    const w = shapes[name] ?? 0;
    const m = rideM[name];
    if (w === 0 || !Array.isArray(m) || m.length < 3) continue;
    x += w * m[0]; y += w * m[1]; z += w * m[2];
  }
  return [x, y, z];
};
const mm = (a, b) => 1000 * Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

mkdirSync(OUT, { recursive: true });
const say = (s) => console.log(s);
const T0 = Date.now();
const sec = () => ((Date.now() - T0) / 1000).toFixed(0);
const sum = { written: 0, errors: 0, d2: [], d3: [], d4w: 0, d4s: 0, posed: 0, laidLow: null };
say(`most12_draw.mjs: stills wanted ${WANTED} | ${POSES.length} poses: ${POSES.map((p) => p.name).join(" ")} | views ${VIEWS.join(",")} | cells ${CELLS.map((c) => `${c.tier}/${c.side}`).join(" ")} | out ${OUT}`);

// One still. pose null: the game's own idle rest, nothing laid by the bench.
const drawOne = (page, cam, pose) => page.evaluate(({ man, cam, look, pose }) => {
  const w = window.vrPoker.state();
  const baseTick = 1200;
  w.tick = baseTick + 60;
  w.talk.speaking.length = 0;
  const m = w.men[man];
  m.lineId = null; m.lastLineId = null; m.lineSince = 0; m.lineUntil = 0;
  m.action = "idle"; m.actionSince = 0; m.actionUntil = 0; m.temper = 0; m.tells = [];
  m.lookPoint = look; m.lookFromPoint = look; m.lookFromEyes = look; m.lookFromShoulders = look; m.lookFromStand = look;
  m.lookSince = baseTick - 120;
  window.vrPoker.setCamera(cam.from, cam.aim, cam.fov);
  window.__benchPose = pose; window.__benchLaid = 0;
  try { return window.vrPoker.still("eyes"); } finally { window.__benchPose = null; }
}, { man: MAN, cam, look: SEAT_EYE, pose });

// What stands on the head after a still: every weight of every shape mesh under vince_head (by name; the largest mesh under the node head
// is named), the stick's place, how often the bench laid its pose during the still. A read; nothing is changed.
const readBack = (page) => page.evaluate((man) => {
  const scene = window.__pageWeightsLast; if (!scene) return { error: "no draw held the node vince_head" };
  const top = scene.getObjectByName("vince_head"); const hn = top.getObjectByName("head"); let me = null; const all = {}; let meshes = 0;
  top.traverse((o) => { if (o.isMesh && o.morphTargetDictionary && o.morphTargetInfluences) { meshes += 1; for (const n in o.morphTargetDictionary) { const v = o.morphTargetInfluences[o.morphTargetDictionary[n]]; if (v && !(n in all)) all[n] = v; } } });
  if (hn) hn.traverse((o) => { if (o.isMesh && o.morphTargetDictionary && !/^(eyeball_|toothpick)/.test(o.name) && (!me || o.geometry.attributes.position.count > me.geometry.attributes.position.count)) me = o; });
  const big = {}; if (me) for (const n in me.morphTargetDictionary) big[n] = me.morphTargetInfluences[me.morphTargetDictionary[n]];
  const pick = top.getObjectByName("toothpick"); const w = window.vrPoker.state(); const m = w.men[man];
  return { tick: w.tick, action: m.action, lineId: m.lineId, meshes, meshName: me ? me.name : null, meshPoints: me ? me.geometry.attributes.position.count : null, big, all,
    stick: pick ? pick.position.toArray() : null, stickPoints: pick && pick.geometry ? pick.geometry.attributes.position.count : null, laid: window.__benchLaid || 0 };
}, MAN);

for (const cell of CELLS) {
  const tag = `${cell.tier}_${cell.side}`;
  let page = null, close = null;
  try {
    const stick = stickOf(cell.file);
    say(`CELL ${tag} at ${sec()} s: ${cell.file} | ${stick.bytes} B | the file's toothpick at (${stick.place.map((v) => v.toFixed(6)).join(", ")}) | rideM names ${Object.keys(stick.rideM).length}`);
    ({ page, close } = await openPage({ width: 1280, height: 720, tier: cell.tier, seed: 1987, query: { preset: "hand.before-draw" } }));
    await page.addInitScript(() => {
      window.__pageWeightsLast = null; window.__benchPose = null; window.__benchLaid = 0; const t = new EventTarget(); window.__THREE_DEVTOOLS__ = t;
      t.addEventListener("observe", (e) => { const o = e.detail; if (!o || !o.isWebGLRenderer) return; const draw = o.render;
        o.render = function (s, c) {
          if (s && s.isScene) { const top = s.getObjectByName("vince_head");
            if (top) { window.__pageWeightsLast = s; window.__pageWeightsCam = c; const P = window.__benchPose;
              if (P) {
                top.traverse((m) => { if (m.isMesh && m.morphTargetDictionary && m.morphTargetInfluences) for (const n in m.morphTargetDictionary) m.morphTargetInfluences[m.morphTargetDictionary[n]] = P.w[n] ?? 0; });
                const pick = top.getObjectByName("toothpick");
                if (pick && P.stick) { pick.position.set(P.stick[0], P.stick[1], P.stick[2]); pick.updateMatrix(); pick.updateMatrixWorld(true); }
                window.__benchLaid = (window.__benchLaid || 0) + 1;
              } } }
          return draw.call(this, s, c); }; });
    });
    await page.route("**/audio/*/voice/*.json", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) }));
    let served = 0;
    await page.route(`**/vince-head.${cell.tier}.glb*`, (route) => { served += 1; return route.fulfill({ status: 200, contentType: "model/gltf-binary", body: stick.body }); });
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 });
    await page.evaluate(() => window.vrPoker.ready);
    await page.evaluate(() => window.vrPoker.step(60));
    say(`   ${tag}: the page is ready at ${sec()} s; the given file was served ${served} time(s)`);
    if (!served) throw new Error("the page never asked for the head file: the given file is not what is drawn");

    let inRow = 0;
    const one = async (view, name, pose, source) => {
      const file = `${OUT}/${tag}_${view}_${name}.png`; const t = Date.now();
      try {
        const url = await drawOne(page, CAMS[view], pose);
        const png = pngOf(url); writeFileSync(file, png);
        const back = await readBack(page);
        let dW = null, dS = null;
        if (pose && back.big) { dW = 0; for (const n in back.big) dW = Math.max(dW, Math.abs(back.big[n] - (pose.w[n] ?? 0))); }
        if (pose && back.stick) dS = mm(back.stick, pose.stick) / 1000;
        appendFileSync(`${OUT}/weights.jsonl`, JSON.stringify({ cell: file, tier: cell.tier, side: cell.side, view, pose: name, source, bytes: png.length, seconds: (Date.now() - t) / 1000, laid: back.laid, tick: back.tick, action: back.action,
          meshName: back.meshName, meshPoints: back.meshPoints, meshes: back.meshes, stickPoints: back.stickPoints, stickM: back.stick, askedStickM: pose ? pose.stick : null, weightOff: dW, stickOffM: dS, shapes: back.all, error: back.error ?? null }) + "\n");
        sum.written += 1; inRow = 0;
        if (pose) { sum.posed += 1; if (dW !== null) sum.d4w = Math.max(sum.d4w, dW); if (dS !== null) sum.d4s = Math.max(sum.d4s, dS); if (dW === null || dS === null) sum.d4w = Math.max(sum.d4w, 9); if (sum.laidLow === null || back.laid < sum.laidLow) sum.laidLow = back.laid; }
        say(`   ${tag}_${view}_${name}.png ${png.length} B in ${((Date.now() - t) / 1000).toFixed(1)} s (at ${sec()} s) | bench laid ${back.laid} time(s) | weight off ${dW === null ? "-" : dW.toExponential(1)} | stick off ${dS === null ? "-" : dS.toExponential(1)} m${back.error ? ` | READ ERROR ${back.error}` : ""}`);
        return { png, back };
      } catch (e) {
        sum.errors += 1; inRow += 1;
        say(`   STILL ERROR ${tag} ${view} ${name}: ${String(e && e.message ? e.message : e).slice(0, 400)}`);
        if (inRow >= 3) throw new Error(`three stills in a row threw in the cell ${tag}`);
        return null;
      }
    };

    // The two controls at the seat.
    const g = await one("seat", "gameRest", null, "the game's own idle rest, no bench pose");
    if (g && g.back && g.back.stick) {
      const bySum = rideOf(stick.rest, stick.rideM, g.back.all);
      const off = mm(bySum, g.back.stick);
      sum.d3.push({ tag, offMm: off });
      say(`   R3 ${tag}: at gameRest the game's stick stands at (${g.back.stick.map((v) => v.toFixed(6)).join(", ")}); by the sum with the weights read (${Object.keys(g.back.all).length} not 0) at (${bySum.map((v) => v.toFixed(6)).join(", ")}); apart ${off.toFixed(6)} mm | shape meshes ${g.back.meshes}, the largest ${g.back.meshName} ${g.back.meshPoints} points, the stick ${g.back.stickPoints} points`);
      const b = await one("seat", "benchOfGameRest", { w: g.back.all, stick: bySum }, "the bench laying the weights read at gameRest");
      if (b) { const same = Buffer.compare(g.png, b.png) === 0; sum.d2.push({ tag, same, a: g.png.length, b: b.png.length }); say(`   R2 ${tag}: benchOfGameRest ${b.png.length} B against gameRest ${g.png.length} B: the same bytes ${same ? "YES" : "NO"}`); }
      else sum.d2.push({ tag, same: false, a: g.png.length, b: -1 });
    } else { sum.d3.push({ tag, offMm: null }); sum.d2.push({ tag, same: false, a: -1, b: -1 }); say(`   R2, R3 ${tag}: NOT READ: gameRest gave no still or no stick`); }

    for (const view of VIEWS) for (const p of POSES) await one(view, p.name, { w: p.w, stick: rideOf(stick.rest, stick.rideM, p.w) }, p.source);
  } catch (e) {
    sum.errors += 1;
    say(`CELL ERROR ${tag}: ${String(e && e.stack ? e.stack : e).slice(0, 900)}`);
  } finally {
    if (close) { try { await close(); } catch (e) { say(`   ${tag}: close threw: ${String(e).slice(0, 200)}`); } }
  }
}

say(`END at ${sec()} s: stills written ${sum.written} of ${WANTED} | errors ${sum.errors} | posed stills ${sum.posed}`);
say(`R1 (${WANTED} stills, no error): ${sum.written === WANTED && sum.errors === 0 ? "HELD" : "NOT HELD"}`);
say(`R2 (benchOfGameRest the same bytes as gameRest, each cell): ${sum.d2.map((d) => `${d.tag} ${d.same ? "YES" : "NO"} (${d.b} B against ${d.a} B)`).join("; ")} : ${sum.d2.length === CELLS.length && sum.d2.every((d) => d.same) ? "HELD" : "NOT HELD"}`);
say(`R3 (the sum within 0.001 mm of the game's stick at gameRest, each cell): ${sum.d3.map((d) => `${d.tag} ${d.offMm === null ? "not read" : d.offMm.toFixed(6) + " mm"}`).join("; ")} : ${sum.d3.length === CELLS.length && sum.d3.every((d) => d.offMm !== null && d.offMm <= 0.001) ? "HELD" : "NOT HELD"}`);
say(`R4 (read back after every posed still: weights within 0.000001, the stick within 0.000001 m): the largest weight off ${sum.d4w.toExponential(2)}, the largest stick off ${sum.d4s.toExponential(2)} m over ${sum.posed} posed stills; the fewest times the bench laid a pose in one still: ${sum.laidLow} : ${sum.posed > 0 && sum.d4w <= 1e-6 && sum.d4s <= 1e-6 && sum.laidLow >= 1 ? "HELD" : "NOT HELD"}`);
process.exitCode = sum.errors ? 3 : 0;

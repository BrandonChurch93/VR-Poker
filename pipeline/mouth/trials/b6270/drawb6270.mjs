#!/usr/bin/env node
// drawb6270.mjs (B6270 (2)): ONE still of Sal's laugh's peak from the draws' eye, with a head file handed to the page on one tier, and the PAGE'S OWN
// preset written beside the picture. A cut of proofb29.mjs (the face is driven by the same lines, word for word; the head is handed by the same route).
//   node pipeline/mouth/drawb6270.mjs --head <file.glb> --preset <name> --out <dir> [--tier rough] [--size 1080] [--zoom 6]
// What it adds: after the page is ready and before the draw's own hand is laid on the world, it reads from the page (window.vrPoker.info() and
// window.vrPoker.state()) the preset's name and what the world holds from it, and the page's own console notes (the address says there when it repairs a
// name). If the page's preset is not the one asked, it says so, writes the print and draws NOTHING (exit 3). It counts how often the page asked for the
// head file and says the sha256 of the bytes it was given. Stills go outside the tree. One tier, one view, one face: one still.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf } from "../../tools/lib/page.mjs";

const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
if (!flag("head") || !flag("preset") || !flag("out")) { console.error("usage: --head <file.glb> --preset <name> --out <dir> [--tier rough] [--size 1080] [--zoom 6]"); process.exit(2); }
const HEAD = resolve(flag("head")), PRESET = flag("preset"), OUT = resolve(flag("out")), TIER = flag("tier", "rough"), SIZE = Number(flag("size", "1080")), TIMES = Number(flag("zoom", "6"));
mkdirSync(OUT, { recursive: true });
const MAN = "Sal", LINE = "F1.03", SEAT_EYE = [0, 1.25, 0.898], MOUTH = [0, 1.20, -0.859], seatFov = 70;
const fov = (2 * Math.atan(Math.tan((seatFov * Math.PI) / 360) / TIMES) * 180) / Math.PI;
const cam = { from: SEAT_EYE, aim: MOUTH, fov };
const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };
const body = readFileSync(HEAD), sha = createHash("sha256").update(body).digest("hex");
const name = `sal_${TIER}_seat${TIMES}_laugh`, file = `${OUT}/${name}.png`, printFile = `${OUT}/${name}.preset.json`;
const print = { asked: { preset: PRESET, tier: TIER, seed: 1987, width: SIZE, height: SIZE, head: { file: HEAD, bytes: body.length, sha256: sha }, eye: SEAT_EYE, aim: MOUTH, fovDegrees: Number(fov.toFixed(3)), zoomOfTheSeats70: TIMES, line: LINE, face: "laugh, the peak (tick 60 after its start)" } };
const notes = []; let soundAsks = 0, headAsks = 0; const headPaths = []; let code = 0;

const { page, close } = await openPage({ width: SIZE, height: SIZE, tier: TIER, seed: 1987, query: { preset: PRESET } });
try {
  page.on("console", (m) => { if (m.type() === "warning" || m.type() === "error") notes.push(`${m.type()}: ${m.text().slice(0, 300)}`); });
  await page.route("**/audio/*/voice/*.json", (route) => { soundAsks += 1; return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) }); });
  await page.route(`**/${MAN.toLowerCase()}-head.${TIER === "rough" ? "rough" : "film"}.glb*`, (route) => { headAsks += 1; headPaths.push(new URL(route.request().url()).pathname); return route.fulfill({ status: 200, contentType: "model/gltf-binary", body }); });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  await page.evaluate(() => window.vrPoker.step(60));
  // the page's own word, before the draw lays its hand on the world
  print.page = await page.evaluate(() => {
    const flat = (o) => { const out = {}; if (!o || typeof o !== "object") return out;
      for (const [k, v] of Object.entries(o)) {
        if (v === null || ["number", "string", "boolean"].includes(typeof v)) out[k] = v;
        else if (Array.isArray(v)) out[k] = v.length <= 8 && v.every((x) => x === null || typeof x !== "object") ? v : `[${v.length} items]`;
        else if (typeof v === "object") out[k] = `{${Object.keys(v).length} keys}`;
      } return out; };
    const i = window.vrPoker.info(), w = window.vrPoker.state();
    return { address: location.search,
      info: { preset: i.preset, seed: i.seed, mode: i.mode, page: i.page, stub: i.stub, tier: i.tier, sceneTier: i.sceneTier, assets: i.assets, game: i.game, take: i.take, format: i.format, captions: i.captions, presetsKnown: i.presets.length },
      world: { preset: w.preset, seed: w.seed, mode: w.mode, tick: w.tick, version: w.version },
      game: flat(w.game), room: flat(w.room), talk: flat(w.talk), things: flat(w.things),
      men: Object.fromEntries(Object.entries(w.men || {}).map(([k, m]) => [k, flat(m)])) };
  });
  print.pageNotes = [...notes];
  const same = print.page.info.preset === PRESET && print.page.world.preset === PRESET;
  print.presetIsThePages = same;
  if (!same) {
    code = 3; print.drawn = false;
    console.log(`THE DRAW'S PRESET IS NOT THE PAGE'S: asked ${PRESET}; the page's info says ${print.page.info.preset}; the world says ${print.page.world.preset}. Nothing drawn.`);
  } else {
    const url = await page.evaluate(({ man, lineId, cam, expr, look, T }) => {
      const w = window.vrPoker.state();
      const baseTick = 1200;
      w.tick = baseTick + (T ?? 60);
      w.talk.speaking.length = 0;
      const m = w.men[man];
      m.lineId = null; m.lastLineId = null; m.lineSince = 0; m.lineUntil = 0;
      m.action = "idle"; m.actionSince = 0; m.actionUntil = 0; m.temper = 0; m.tells = [];
      const endTick = baseTick + 240;
      if (expr === "laugh") {
        w.talk.speaking.push({ lineId, speaker: man, what: "cue", startTick: baseTick, endTick, cutTick: null, momentId: null });
        m.lineId = lineId; m.lastLineId = lineId; m.lineSince = baseTick; m.lineUntil = endTick;
        m.action = "laugh"; m.variant = 0; m.actionSince = baseTick; m.actionUntil = endTick;
      } else if (expr === "smile") {
        m.action = "laugh"; m.variant = 0; m.actionSince = baseTick; m.actionUntil = endTick;
      }
      m.lookPoint = look; m.lookFromPoint = look; m.lookFromEyes = look; m.lookFromShoulders = look; m.lookFromStand = look;
      m.lookSince = baseTick - 120;
      window.vrPoker.setCamera(cam.from, cam.aim, cam.fov);
      return window.vrPoker.still("eyes");
    }, { man: MAN, lineId: LINE, cam, expr: "laugh", look: SEAT_EYE, T: null });
    const png = pngOf(url); writeFileSync(file, png);
    print.drawn = true; print.still = { file, bytes: png.length, sha256: createHash("sha256").update(png).digest("hex"), scale: "as drawn, not scaled" };
    print.after = await page.evaluate((man) => { const i = window.vrPoker.info(), w = window.vrPoker.state(), m = w.men[man];
      return { infoPreset: i.preset, worldPreset: w.preset, tick: w.tick, action: m.action, actionSince: m.actionSince, ticksIntoTheLaugh: w.tick - m.actionSince, lineId: m.lineId, format: i.format, tier: i.tier, sceneTier: i.sceneTier, assets: i.assets }; }, MAN);
    print.theDrawsOwnHand = "not from the preset: the world's tick set to 1260, Sal's line F1.03 and action laugh from tick 1200, his look to the eye, the camera, the head file on the one tier, the answer to voice/*.json";
    if (print.after.infoPreset !== PRESET) { code = 3; console.log(`AFTER THE STILL the page's preset reads ${print.after.infoPreset}, asked ${PRESET}`); }
  }
  print.pageNotes = [...notes]; print.asks = { headFile: headAsks, headPaths, givenSha256: sha, voiceJson: soundAsks };
  if (!code && headAsks === 0) { code = 4; console.log("THE PAGE ASKED FOR NO HEAD FILE OF THAT TIER: the file handed was not drawn"); }
} finally {
  await close();
}
writeFileSync(printFile, JSON.stringify(print, null, 1) + "\n");
const p = print.page;
console.log(`asked: preset ${PRESET}, tier ${TIER}, seed 1987, ${SIZE} x ${SIZE}, eye ${SEAT_EYE}, aim ${MOUTH}, fov ${fov.toFixed(3)} degrees; head ${body.length} B sha256 ${sha}`);
if (p) {
  console.log(`the page: address ${p.address}`);
  console.log(`the page's info(): preset ${p.info.preset}, seed ${p.info.seed}, mode ${p.info.mode}, page ${p.info.page}, tier ${p.info.tier}, game ${JSON.stringify(p.info.game)}, take ${JSON.stringify(p.info.take)}, format ${JSON.stringify(p.info.format)}, captions ${p.info.captions}`);
  console.log(`the page's world: preset ${p.world.preset}, seed ${p.world.seed}, mode ${p.world.mode}, tick ${p.world.tick}`);
  console.log(`the world's game: ${JSON.stringify(p.game)}`);
  console.log(`the world's room: ${JSON.stringify(p.room)}`);
  console.log(`the men before the draw's hand: ${JSON.stringify(Object.fromEntries(Object.entries(p.men).map(([k, m]) => [k, { action: m.action, lineId: m.lineId, lookAt: m.lookAt, actionSince: m.actionSince }])))}`);
}
console.log(`the page's own notes (warnings and errors, ${print.pageNotes.length}): ${JSON.stringify(print.pageNotes.slice(0, 12))}`);
console.log(`asks: the head file ${headAsks} (${headPaths.join(", ")}), voice json ${soundAsks}`);
if (print.after) console.log(`after the still: ${JSON.stringify(print.after)}`);
if (print.still) console.log(`${print.still.file}: ${print.still.bytes} B, sha256 ${print.still.sha256}`);
console.log(`the print: ${printFile}`);
process.exit(code);

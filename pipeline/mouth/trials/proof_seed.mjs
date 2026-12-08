#!/usr/bin/env node
// Draws a man's mouth in the game's own page for the mouth's proof: rest, smile, the laugh's peak (the game's own
// face code drives all three) from the front, the seat and both three-quarter views, on the tiers named.
//   node pipeline/mouth/proof.mjs --man Sal --tiers film,rough --out /tmp/mouth-proof/sal [--size 1080]
// --views adds seat1 (the seat at its own size, no zoom), seat6 (the seat at 6x), frontNear, left34Near and right34Near
// to front, seat, left34, right34.
// --serve <file.glb> gives the page that file in place of the man's head on the one tier named (a head with a face
// baked in by bake.py, with or without its green probe); --as <name> is the face's name in the stills' file names.
// With --serve the game is left at rest, so that the baked face is the only face drawn.
// The stills go to a folder outside the tree (addendum 015). The heads are the ones in public/assets/men/.
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf } from "../../tools/lib/page.mjs";

const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const MAN = flag("man", "Sal");
const TIERS = flag("tiers", "film,rough").split(",");
const OUT = resolve(flag("out", `/tmp/mouth-proof/${MAN.toLowerCase()}`));
const SIZE = Number(flag("size", "1080"));
const VIEWS = flag("views", "front,seat").split(",");
const SERVE = flag("serve");
const AS = flag("as", "baked");
// --body <file.glb> gives the page that file in place of the man's body on the one tier named (body_probe.py: the
// body painted one unlit green, so that the green pixels inside the lips are the body drawn inside the mouth).
// The faces are driven as without it.
const BODY = flag("body");
// --head <file.glb> gives the page that file in place of the man's head on the one tier named, with the faces driven
// as without it (a head with some of its points painted, to say what a thing in a still is made of).
const HEAD = flag("head");
const FACES = SERVE ? ["rest"] : flag("faces", "rest,smile,laugh").split(",");
// --ticks 18,70 draws the laugh at those ticks after its start in place of the peak's 60 (the file's name then ends
// _t18, _t70). After each still the tick is read back from the page; a tick read back that is not the tick asked for
// ends the run (the guard of tests/faces.blind-sheet-tick.test.ts), and <out>/ticks.jsonl keeps one line a still.
const TICKS = flag("ticks") ? flag("ticks").split(",").map(Number) : [null];
// --line D2.10 names the line whose laugh is drawn in place of the man's own line below.
// --noshadow asks the page for no shadow maps (query noshadow=1). The game's page knows no such word: it is read only
// by a scratch tree whose src/capture/api.ts is changed by one line for the measure (renderer.shadowMap.enabled).
const LINE = flag("line");
// --take F1.03 --frames 124,35 [--preset night.later] (B2776): the stills come from the game's own take with the list read, and not from the laugh set on the
// page above: makeTake({ preset, line }), loadTake, frame(n), setCamera, still("eyes"), the five calls of B2744. No sound of the page's is replaced (the row's
// own sound file drives the faces). The file's name ends _<line>_f<frame>; <out>/frames.jsonl keeps one line a still with the frame and tick the page gave back.
const TAKE = flag("take");
const TAKE_FRAMES = flag("frames", "124").split(",").map(Number);
const TAKE_PRESET = flag("preset", "night.later");
const SEED = Number(flag("seed", "1987"));  // proof_seed.mjs (B3677 (3)): --seed <n> opens the page with it and names it to makeTake, as tests/scene.sal.lower-lip-step.browser.test.ts does (1988); without the flag this file does what proof.mjs does
const NOSHADOW = argv.includes("--noshadow");
// --noChain (B2237 (3)): the lamp's pull chain hangs between the eye and Vince's mouth in the view faceLeft34. With the flag the bench draws its face
// views (the views whose name begins with `face`) without it, and every other view of the same run with it, as the game does: the built site's own script
// is changed on its way to the page so that the mesh or group of `room.lamp-chain` is also kept in a list on the page, and the bench sets the list's
// members not visible before a face view and visible again before any other view. No file of the game is touched, and without the flag the page gets
// the site's bytes as built. The run says how many places it changed and stops at none; each view's line says whether the chain was drawn.
const NOCHAIN = argv.includes("--noChain");
const noChainText = (js) => {
  let n = 0;
  const keep = "(globalThis.__benchChain??=[])";
  const out = js
    .replace(/=([\w$]+)\(`room\.lamp-chain\.pull`,([\w$]+\[`room\.lamp-chain`\])\)/g, (m, f, g) => { n += 1; return `=(o=>(${keep}.push(o),o))(${f}(\`room.lamp-chain.pull\`,${g}))`; })
    .replace(/([\w$]+)\[`room\.lamp-chain`\]\.add\(([\w$]+)\)/g, (m, g, o) => { n += 1; return `${g}[\`room.lamp-chain\`].add(${o}),${keep}.push(${o})`; });
  return { out, n };
};
let noChainPlaces = 0;
mkdirSync(OUT, { recursive: true });

// Where each man's mouth is in the room (metres) and which way he faces; the seat's eye is the player's.
const SEAT_EYE = [0, 1.25, 0.898];
const MEN = {
  Sal: { lineId: "F1.03", mouth: [0, 1.20, -0.859], facing: [0, 0, 1] },
  Vince: { lineId: "D2.r04", mouth: [-0.859, 1.23, 0], facing: [1, 0, 0] },
  Donnie: { lineId: "F1.31", mouth: [0.859, 1.23, 0], facing: [-1, 0, 0] },
}[MAN];
if (LINE) MEN.lineId = LINE;
const seatFov = 70;
const zoom = (times) => (2 * Math.atan(Math.tan((seatFov * Math.PI) / 360) / times) * 180) / Math.PI;
const turned = ([x, y, z], deg) => { const a = (deg * Math.PI) / 180; return [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)]; };
const along = (dir, d) => [MEN.mouth[0] + dir[0] * d, MEN.mouth[1], MEN.mouth[2] + dir[2] * d];
const dSeat = Math.hypot(SEAT_EYE[0] - MEN.mouth[0], SEAT_EYE[2] - MEN.mouth[2]);
const CAMS = {
  front: { from: along(MEN.facing, dSeat), aim: MEN.mouth, fov: zoom(6) },
  // the front from 0.6 m, the same size in the picture, for a man with a thing of the room standing in the front
  // view's line (Vince: the lamp over the table)
  frontNear: { from: along(MEN.facing, 0.6), aim: MEN.mouth, fov: zoom((6 * 0.6) / dSeat) },
  seat: { from: SEAT_EYE, aim: MEN.mouth, fov: zoom(3) },
  seat1: { from: SEAT_EYE, aim: MEN.mouth, fov: zoom(1) },
  // the seat's eye moved 2 cm to each side, 2 cm higher and 2 cm lower (B1773 (3)): a wall of the hollow that lies on
  // edge to the seat's line shows or hides with so small a move of the head
  seatB: { from: [0.02, 1.25, 0.898], aim: MEN.mouth, fov: zoom(3) },
  seatD: { from: [-0.02, 1.25, 0.898], aim: MEN.mouth, fov: zoom(3) },
  seatC: { from: [0, 1.27, 0.898], aim: MEN.mouth, fov: zoom(3) },
  seatE: { from: [0, 1.23, 0.898], aim: MEN.mouth, fov: zoom(3) },
  seat6: { from: SEAT_EYE, aim: MEN.mouth, fov: zoom(6) },
  left34: { from: along(turned(MEN.facing, 40), dSeat), aim: MEN.mouth, fov: zoom(6) },
  right34: { from: along(turned(MEN.facing, -40), dSeat), aim: MEN.mouth, fov: zoom(6) },
  // both three-quarter views from 0.6 m, the same size in the picture, where a thing of the room stands in the far view's line
  left34Near: { from: along(turned(MEN.facing, 40), 0.6), aim: MEN.mouth, fov: zoom((6 * 0.6) / dSeat) },
  right34Near: { from: along(turned(MEN.facing, -40), 0.6), aim: MEN.mouth, fov: zoom((6 * 0.6) / dSeat) },
  // the same two at half the size in the picture, for a man whose mouth does not stand in the middle of the near
  // views (Vince: from 40 degrees to his left at 0.6 m his mouth is cut by the picture's edge, his ear in the middle)
  left34Wide: { from: along(turned(MEN.facing, 40), 0.6), aim: MEN.mouth, fov: zoom((3 * 0.6) / dSeat) },
  right34Wide: { from: along(turned(MEN.facing, -40), 0.6), aim: MEN.mouth, fov: zoom((3 * 0.6) / dSeat) },
};
// faceFront, faceLeft34, faceRight34 (B2139 (4)): the 13.3 degree views laid by the man's own face and not by his seat's facing, for a man whose head stands turned
// on his seat (Vince over merge 31: the view named front stands 35.8 degrees to his left, left34 78.5, right34 9.2 to his right; viewang.py). --faceTurn <deg> is how
// far his face stands turned from MEN.facing, --faceAim x,y,z the middle of his upper teeth in the room; the eye stands dSeat from the aim, level with it.
const FACE_TURN = Number(flag("faceTurn", "0")), FACE_AIM = flag("faceAim") ? flag("faceAim").split(",").map(Number) : MEN.mouth;
const fromFace = (deg) => { const d = turned(MEN.facing, FACE_TURN + deg); return [FACE_AIM[0] + d[0] * dSeat, FACE_AIM[1], FACE_AIM[2] + d[2] * dSeat]; };
Object.assign(CAMS, { faceFront: { from: fromFace(0), aim: FACE_AIM, fov: zoom(6) }, faceLeft34: { from: fromFace(40), aim: FACE_AIM, fov: zoom(6) }, faceRight34: { from: fromFace(-40), aim: FACE_AIM, fov: zoom(6) } });
// faceLeft34Near, faceRight34Near: the same two three-quarter views from 0.6 m, the same size in the picture, for a man with a neighbour's head in the far views' line
// whose mouth does not stand at MEN.mouth (Sal: his upper teeth's middle stands 0.214 m toward the table from it, so left34Near and right34Near cut his mouth at the
// picture's edge and stand 54 degrees to the side). Not 6x: the eye is 0.6 m from the aim.
const fromFaceNear = (deg) => { const d = turned(MEN.facing, FACE_TURN + deg); return [FACE_AIM[0] + d[0] * 0.6, FACE_AIM[1], FACE_AIM[2] + d[2] * 0.6]; };
Object.assign(CAMS, { faceLeft34Near: { from: fromFaceNear(40), aim: FACE_AIM, fov: zoom((6 * 0.6) / dSeat) }, faceRight34Near: { from: fromFaceNear(-40), aim: FACE_AIM, fov: zoom((6 * 0.6) / dSeat) } });
// faceFrontHigh (B2666 (4)): faceFront with the eye lifted --faceHigh <deg> (default 25) about the aim, the same distance from it: what a level eye sees of a
// head pitched that far down. The size in the picture is faceFront's.
const FACE_HIGH = (Number(flag("faceHigh", "25")) * Math.PI) / 180;
// faceFrontNear, faceFrontHighNear: the level view and the lifted one from 0.6 m, the same size in the picture (from the seat's distance the lifted eye stands
// 1.92 m up and things hung over the table stand in its line). Not 6x: the eye is 0.6 m from the aim.
{ const d = turned(MEN.facing, FACE_TURN); const at = (r, h) => [FACE_AIM[0] + d[0] * r * Math.cos(h), FACE_AIM[1] + r * Math.sin(h), FACE_AIM[2] + d[2] * r * Math.cos(h)];
  Object.assign(CAMS, { faceFrontHigh: { from: at(dSeat, FACE_HIGH), aim: FACE_AIM, fov: zoom(6) }, faceFrontNear: { from: at(0.6, 0), aim: FACE_AIM, fov: zoom((6 * 0.6) / dSeat) }, faceFrontHighNear: { from: at(0.6, FACE_HIGH), aim: FACE_AIM, fov: zoom((6 * 0.6) / dSeat) } }); }
const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };

for (const tier of TIERS) {
  const { page, close } = await openPage({ width: SIZE, height: SIZE, tier, seed: SEED, query: TAKE ? { preset: TAKE_PRESET } : NOSHADOW ? { preset: "night.open", noshadow: "1" } : { preset: "night.open" } });
  try {
    if (!TAKE) await page.route("**/audio/*/voice/*.json", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) }));
    if (NOCHAIN) {
      await page.route("**/assets/*.js*", async (route) => {
        const got = await route.fetch(); const { out, n } = noChainText(await got.text());
        if (n) { noChainPlaces += n; console.log(`noChain: ${n} place(s) changed in ${new URL(route.request().url()).pathname.split("/").pop()}`); }
        await route.fulfill({ response: got, body: out });
      });
    }
    if (SERVE) {
      const body = readFileSync(resolve(SERVE));
      await page.route(`**/${MAN.toLowerCase()}-head.${tier === "rough" ? "rough" : "film"}.glb*`, (route) => route.fulfill({ status: 200, contentType: "model/gltf-binary", body }));
    }
    if (HEAD) {
      const body = readFileSync(resolve(HEAD));
      await page.route(`**/${MAN.toLowerCase()}-head.${tier === "rough" ? "rough" : "film"}.glb*`, (route) => route.fulfill({ status: 200, contentType: "model/gltf-binary", body }));
    }
    if (BODY) {
      const body = readFileSync(resolve(BODY));
      await page.route(`**/${MAN.toLowerCase()}-body.${tier === "rough" ? "rough" : "film"}.glb*`, (route) => route.fulfill({ status: 200, contentType: "model/gltf-binary", body }));
    }
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 });
    await page.evaluate(() => window.vrPoker.ready);
    if (NOCHAIN && !noChainPlaces) throw new Error("--noChain changed no place of the built site: the chain is still drawn");
    if (TAKE) {
      const loaded = await page.evaluate(async ({ preset, line, seed }) => { const t = await window.vrPoker.makeTake(seed === null ? { preset, line } : { preset, line, seed, captions: false }); const l = await window.vrPoker.loadTake(t.text); return { sha256: t.sha256, ticks: t.ticks, frames: l.frames, preset: l.preset }; }, { preset: TAKE_PRESET, line: TAKE, seed: flag("seed") ? SEED : null });
      console.log(`take ${TAKE} on ${TAKE_PRESET}: ${JSON.stringify(loaded)}`);
      for (const f of TAKE_FRAMES) {
        const at = await page.evaluate((f) => window.vrPoker.frame(f), f);
        if (at.index !== f) throw new Error(`frame ${f} asked, the page drew ${at.index}`);
        for (const view of VIEWS) {
          let cam = CAMS[view];
          if (view === "rowcam") {  // the camera of tests/scene.sal.lower-lip-step.browser.test.ts: the seat's eye, aimed 65 mm under the middle of the man's eyeballs, 13.3 degrees
            const mid = await page.evaluate((mount) => { let root = window.vrPokerWorld?.lights?.group; while (root && root.parent) root = root.parent; const m = root.getObjectByName(mount); root.updateMatrixWorld(true); const l = m.getObjectByName("eyeball_L").matrixWorld.elements, r = m.getObjectByName("eyeball_R").matrixWorld.elements; return [(l[12] + r[12]) / 2, (l[13] + r[13]) / 2, (l[14] + r[14]) / 2]; }, `${MAN.toLowerCase()}_head_mount`);
            cam = { from: [0, 1.25, 0.898], aim: [mid[0], mid[1] - 0.065, mid[2]], fov: 13.3 }; console.log(`rowcam aim ${JSON.stringify(cam.aim)}`);
          }
          const url = await page.evaluate(async ({ cam, f, row }) => { window.vrPoker.setCamera(cam.from, cam.aim, cam.fov); if (row) { await window.vrPoker.frame(f); return window.vrPoker.png(); } return window.vrPoker.still("eyes"); }, { cam, f, row: view === "rowcam" });
          const file = `${OUT}/${MAN.toLowerCase()}_${tier}_${view}_${TAKE}_f${f}.png`;
          writeFileSync(file, pngOf(url));
          appendFileSync(`${OUT}/frames.jsonl`, JSON.stringify({ cell: file, line: TAKE, preset: TAKE_PRESET, takeSha256: loaded.sha256, askedFrame: f, frame: at.index, tick: at.tick }) + "\n");
          console.log(file);
        }
      }
      continue;
    }
    await page.evaluate(() => window.vrPoker.step(60));
    for (const view of VIEWS) {
      const cam = CAMS[view];
      if (NOCHAIN) {
        const hide = view.startsWith("face");
        const held = await page.evaluate((hide) => { const a = globalThis.__benchChain || []; for (const o of a) o.visible = !hide; return a.length; }, hide);
        if (!held) throw new Error("--noChain: the page holds no part of the chain to hide or to show");
        console.log(`noChain: view ${view}: the chain is ${hide ? "hidden (a face view of the bench)" : "drawn, as the game draws it"}; ${held} part(s) held`);
      }
      for (const expr of FACES) for (const T of expr === "laugh" || expr === "smile" ? TICKS : [null]) {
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
        }, { man: MAN, lineId: MEN.lineId, cam, expr, look: SEAT_EYE, T });
        const file = `${OUT}/${MAN.toLowerCase()}_${tier}_${view}_${SERVE ? AS : expr}${T === null ? "" : `_t${T}`}.png`;
        writeFileSync(file, pngOf(url));
        if (T !== null) {
          const back = await page.evaluate((man) => { const w = window.vrPoker.state(); return { tick: w.tick, since: w.men[man].actionSince, action: w.men[man].action }; }, MAN);
          const readBackTick = back.tick - back.since;
          appendFileSync(`${OUT}/ticks.jsonl`, JSON.stringify({ cell: file, askedTick: T, readBackTick, action: back.action }) + "\n");
          if (readBackTick !== T) throw new Error(`${file}: read-back tick ${readBackTick} differs from asked tick ${T}`);
        }
        console.log(file);
      }
    }
  } finally {
    await close();
  }
}

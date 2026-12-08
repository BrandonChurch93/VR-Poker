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
// proofb29.mjs (a copy of proof.mjs for one measure): --w, --h, --preset, and the view `cam` laid by --cam fromX,fromY,fromZ,aimX,aimY,aimZ,fov, so that a
// still of another builder's sheet can be drawn again on this tree (the light's sheet b29: hand.before-draw, 1280 x 720, the seat's eye on Vince's mouth).
if (flag("cam")) { const c = flag("cam").split(",").map(Number); CAMS.cam = { from: c.slice(0, 3), aim: c.slice(3, 6), fov: c[6] }; }
const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };

for (const tier of TIERS) {
  const { page, close } = await openPage({ width: Number(flag("w", String(SIZE))), height: Number(flag("h", String(SIZE))), tier, seed: 1987, query: { preset: flag("preset", "night.open"), reface: flag("reface", "none") } });
  try {
    await page.route("**/audio/*/voice/*.json", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) }));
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
        // TRIAL (facings at load): the cost. lay = the loop over the points alone, a 2,000 lays; draw = 6 stills at 6 ticks five apart
        // (the laugh's weights change tick by tick), each timed whole, less the canvas's own png (timed alone, 6 times). This machine draws in software.
        const weightsAtTheStill = await page.evaluate(() => (globalThis.vrPokerReface ? globalThis.vrPokerReface.weights() : null));   // what the page laid on the head for the still just drawn
        const cost = await page.evaluate((n) => {
          const r = globalThis.vrPokerReface; const w = window.vrPoker.state(); const t0 = w.tick; const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
          const still = [], png = [];
          for (let i = 0; i < n; i++) { w.tick = t0 - 15 + 5 * i; const t = performance.now(); window.vrPoker.still("eyes"); still.push(performance.now() - t); }
          for (let i = 0; i < n; i++) { const t = performance.now(); window.vrPoker.png(); png.push(performance.now() - t); }
          w.tick = t0;
          const lays = r ? r.lays : null;
          return { word: r ? r.word : null, points: r ? r.points : null, madeMs: r ? r.madeMs : null, laysOver6Stills: lays, meshes: r ? r.meshes : null, layMs: r && r.points ? r.bench(2000) : 0, stillMsMedian: med(still), pngMsMedian: med(png), stillMs: still.map((x) => Math.round(x * 10) / 10) };
        }, process.argv.includes("--nocost") ? 0 : 6);
        appendFileSync(`${OUT}/reface.jsonl`, JSON.stringify({ cell: file, tier, weightsAtTheStill, ...cost }) + "\n");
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

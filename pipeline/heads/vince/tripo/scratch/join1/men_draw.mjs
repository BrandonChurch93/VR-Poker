#!/usr/bin/env node
// men_draw.mjs -- the drawer of the ONE film start of the lead's B7351 (3); gt9_words.txt (3c4ba226, pushed before this file existed). It is strength_draw.mjs (46eed248)
// letter for letter but for TWO MORE FLAGS, marked "men": --topShade <sal|vince|donnie>=<number> (BLOCK C sets the shadow strength of that ONE man's top light to the
// number where it is not that number already; after each still the run ends in an error unless that light reads the number) and --headNode <word> (the geometry read
// beside each still takes the meshes under that node in the place of vince_head: a name, or name/child = the object of that name that has a child of that name; unless
// the scene holds EXACTLY ONE such object the run ends in an error; with the flag every mesh's triangle list is written). After each still the action and line of all
// three men are written to <out>/men.jsonl. What follows is strength_draw.mjs from its second line on:
// strength_draw.mjs -- the drawer of the ONE film start of the lead's B7321 (2); gt7_words.txt (89984e74, pushed before this file existed). It is one_draw.mjs (4f73246a)
// letter for letter but for ONE MORE FLAG, --vinceShade <number>, marked "strength": with it BLOCK C sets the shadow strength of Vince's own top light
// (world.light.man-top-vince) to that number, where it is not that number already, and of no other light, and BLOCK D ends the run in an error unless that one light
// reads that number after each still. Four lines are added for it: the flag's line, one in BLOCK C, the switch's line, one in BLOCK D. What follows is one_draw.mjs from its second line on:
// one_draw.mjs -- the drawer of the ONE film start of the lead's B7287 (2); gt5_words.txt (e05b0f71, pushed before this file existed). It is shade_draw.mjs (014fa63b)
// letter for letter but for THREE MORE FLAGS, --salShadeOff, --vinceShadeOff and --donnieShadeOff (valueless, passed last), marked "one": with one of them BLOCK C sets the
// shadow strength of that ONE man's top light (world.light.man-top-<sal|vince|donnie>) to 0 and of no other light, and BLOCK D ends the run in an error unless that one
// light reads 0 after each still. Three lines are changed for it: the flags' line, BLOCK C's test and BLOCK D's test. What follows is shade_draw.mjs from its second line on:
// shade_draw.mjs -- the drawer of the ONE film start of the lead's B7270; gt4_words.txt (9325eaf1, pushed before this file existed). It is nocast_draw.mjs (eae5208a)
// letter for letter but for the flags --topShadeOff and --lampShadeOff and TWO MORE BLOCKS, marked "shade": (C) with a flag, once the drawer has set its switch in the page
// (after the page is ready and stepped, before any still): before every draw of the scene that holds vince_head, the named lights' own shadow strength
// (light.shadow.intensity) is set to 0: the three men's top lights (world.light.man-top-*) for --topShadeOff, world.light.lamp for --lampShadeOff (in the page's scene
// alone; no file, no mesh, no material, no cast flag); (D) after each still, with or without a flag, a read that changes nothing: every light of the scene that casts,
// with its strength, its shadow's strength and its shadow picture's px, to <out>/shade.jsonl. What follows is nocast_draw.mjs from its second line on:
// nocast_draw.mjs -- the drawer of the ONE film start of the lead's B7242; gt3_words.txt (b3a2305a, pushed before this file existed). It is lining_draw.mjs (9d8fecf1)
// letter for letter but for the flag --headNoCast and TWO BLOCKS, marked "nocast": (A) with the flag, once the drawer has set its switch in the page (after the page is ready and stepped, before any still): before every draw of a scene that holds
// vince_head, every mesh under it named "head" or an eyeball's is given castShadow = false (in the page's scene alone; no file, no light, no material); (B) after each
// still, with or without the flag, a read that changes nothing: castShadow of every mesh under vince_head and every light of the scene that casts, to <out>/cast.jsonl.
// What follows is lining_draw.mjs from its second line on:
// lining_draw.mjs -- the drawer of the two starts of the lead's B7163 (3); lining_draw_words.txt (pushed before this file existed). It is the export's
// pipeline/mouth/proofb29f.mjs letter for letter but for (1) its one import of tools/lib/page.mjs, given by its whole path, and (2) ONE NEW BLOCK,
// marked, after each still is written: a read of the page that changes nothing, written beside the still as <still>.geo.json.
// Run with the export as the working folder:  cd /tmp/vh/tip && node /dev/shm/join1/lining_draw.mjs <the words of proofb29f.mjs>
// What follows is proofb29f.mjs from its second line on:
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
import { openPage, pngOf } from "/tmp/vh/tip/tools/lib/page.mjs";

// proofb29s.mjs: proofb29.mjs for the toothpick's sheet (B5540 (1)), with three added words and one read; nothing else differs:
//   --cams close=fx,fy,fz,ax,ay,az,fov;seat=...   named cameras of the run (then --views close,seat)
//   --faces rest,laugh,speak with --speak <line id> --speakTick <ticks after the line's first tick>: the man says that line (what "line", idle), the
//     still is drawn at that tick; the face is the game's own (src/faces/line.ts reads world.men[man].lineId, lineSince, lineUntil and the row's file)
//   after every still the shapes the page laid on the head that are not 0 and the toothpick's own place are read from the page's scene (the hook
//     three.js gives its tools, as page_weights.mjs reads them) and written to <out>/weights.jsonl: a read, nothing is changed.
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
const HEADNOCAST = argv.includes("--headNoCast"); // nocast: the one flag of nocast_draw.mjs
const SHADEOFF = argv.includes("--topShadeOff") ? "top" : argv.includes("--lampShadeOff") ? "lamp" : argv.includes("--salShadeOff") ? "sal" : argv.includes("--vinceShadeOff") ? "vince" : argv.includes("--donnieShadeOff") ? "donnie" : ""; // one: three more flags; // shade: the two flags of shade_draw.mjs
const VSHADE = flag("vinceShade") !== null ? Number(flag("vinceShade")) : null; if (VSHADE !== null && !(VSHADE >= 0 && VSHADE <= 1)) throw new Error("--vinceShade needs a number from 0 to 1"); // strength: the ONE more flag of strength_draw.mjs
const TOPSHADE = flag("topShade"); const TS_MAN = TOPSHADE ? TOPSHADE.split("=")[0] : null; const TS_NUM = TOPSHADE ? Number(TOPSHADE.split("=")[1]) : null; if (TOPSHADE && (!["sal", "vince", "donnie"].includes(TS_MAN) || !(TS_NUM >= 0 && TS_NUM <= 1))) throw new Error("--topShade needs <sal|vince|donnie>=<a number from 0 to 1>"); // men: the first flag
const HEADNODE = flag("headNode"); // men: the second flag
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
if (flag("cams")) for (const part of flag("cams").split(";")) { const [n, v] = part.split("="); const c = v.split(",").map(Number); CAMS[n] = { from: c.slice(0, 3), aim: c.slice(3, 6), fov: c[6] }; }
const SPEAK = flag("speak"), SPEAK_TICK = Number(flag("speakTick", "0"));
if (flag("cam")) { const c = flag("cam").split(",").map(Number); CAMS.cam = { from: c.slice(0, 3), aim: c.slice(3, 6), fov: c[6] }; }
const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };

for (const tier of TIERS) {
  const { page, close } = await openPage({ width: Number(flag("w", String(SIZE))), height: Number(flag("h", String(SIZE))), tier, seed: 1987, query: NOSHADOW ? { preset: flag("preset", "night.open"), noshadow: "1" } : { preset: flag("preset", "night.open") } });
  try {
    await page.addInitScript(() => {
      window.__pageWeightsLast = null; const t = new EventTarget(); window.__THREE_DEVTOOLS__ = t;
      t.addEventListener("observe", (e) => { const o = e.detail; if (!o || !o.isWebGLRenderer) return; const draw = o.render;
        o.render = function (s, c) { if (s && s.isScene && s.getObjectByName("vince_head")) { window.__pageWeightsLast = s; window.__pageWeightsCam = c;
          // ---- nocast BLOCK A: only once the drawer has set window.__headNoCastOn (after the page is ready, before any still); else nothing is done here.
          if (window.__headNoCastOn) s.getObjectByName("vince_head").traverse((x) => { if (x.isMesh && (x.name === "head" || /^eyeball_[LR](_\d+)?$/.test(x.name)) && x.castShadow) { (window.__headNoCastLog = window.__headNoCastLog || []).push(x.name); x.castShadow = false; } });
          // ---- nocast BLOCK A ends here.
          // ---- shade BLOCK C: only once the drawer has set window.__shadeOff ("top" or "lamp", after the page is ready, before any still); else nothing is done here.
          if (window.__shadeOff) s.traverse((x) => { if (x.isLight && x.shadow && (window.__shadeOff === "top" ? /^world\.light\.man-top-/.test(x.name) : window.__shadeOff === "lamp" ? x.name === "world.light.lamp" : x.name === "world.light.man-top-" + window.__shadeOff) && x.shadow.intensity !== 0) { (window.__shadeOffLog = window.__shadeOffLog || []).push([x.name, x.shadow.intensity]); x.shadow.intensity = 0; } });
          if (typeof window.__vinceShade === "number") s.traverse((x) => { if (x.isLight && x.shadow && x.name === "world.light.man-top-vince" && x.shadow.intensity !== window.__vinceShade) { (window.__vinceShadeLog = window.__vinceShadeLog || []).push([x.name, x.shadow.intensity, window.__vinceShade]); x.shadow.intensity = window.__vinceShade; } }); // strength: the ONE light, the flag's number
          if (window.__topShade) s.traverse((x) => { if (x.isLight && x.shadow && x.name === window.__topShade.name && x.shadow.intensity !== window.__topShade.v) { (window.__topShadeLog = window.__topShadeLog || []).push([x.name, x.shadow.intensity, window.__topShade.v]); x.shadow.intensity = window.__topShade.v; } }); // men: the ONE named light, the flag's number
          // ---- shade BLOCK C ends here.
        } return draw.call(this, s, c); }; });
    });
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
    if (HEADNOCAST) { await page.evaluate(() => { window.__headNoCastOn = true; }); console.log("headNoCast: the switch is set in the page after it was ready and stepped; no still is drawn yet"); } // nocast: the switch of BLOCK A
    if (SHADEOFF) { await page.evaluate((w) => { window.__shadeOff = w; }, SHADEOFF); console.log(`shadeOff ${SHADEOFF}: the switch is set in the page after it was ready and stepped; no still is drawn yet`); } // shade: the switch of BLOCK C
    if (VSHADE !== null) { await page.evaluate((v) => { window.__vinceShade = v; }, VSHADE); console.log(`vinceShade ${VSHADE}: the number is set in the page after it was ready and stepped; no still is drawn yet`); } // strength: the switch of the ONE more flag
    if (TOPSHADE) { await page.evaluate((t) => { window.__topShade = t; }, { name: "world.light.man-top-" + TS_MAN, v: TS_NUM }); console.log(`topShade ${TS_MAN}=${TS_NUM}: the number is set in the page after it was ready and stepped; no still is drawn yet`); } // men: the switch of the first flag
    for (const view of VIEWS) {
      const cam = CAMS[view];
      if (NOCHAIN) {
        const hide = view.startsWith("face");
        const held = await page.evaluate((hide) => { const a = globalThis.__benchChain || []; for (const o of a) o.visible = !hide; return a.length; }, hide);
        if (!held) throw new Error("--noChain: the page holds no part of the chain to hide or to show");
        console.log(`noChain: view ${view}: the chain is ${hide ? "hidden (a face view of the bench)" : "drawn, as the game draws it"}; ${held} part(s) held`);
      }
      for (const expr of FACES) for (const T of expr === "laugh" || expr === "smile" ? TICKS : expr === "speak" ? [SPEAK_TICK] : [null]) {
        const url = await page.evaluate(({ man, lineId, cam, expr, look, T, speak }) => {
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
          } else if (expr === "speak") {
            w.talk.speaking.push({ lineId: speak, speaker: man, what: "line", startTick: baseTick, endTick, cutTick: null, momentId: null });
            m.lineId = speak; m.lastLineId = speak; m.lineSince = baseTick; m.lineUntil = endTick;
          } else if (expr === "smile") {
            m.action = "laugh"; m.variant = 0; m.actionSince = baseTick; m.actionUntil = endTick;
          }
          m.lookPoint = look; m.lookFromPoint = look; m.lookFromEyes = look; m.lookFromShoulders = look; m.lookFromStand = look;
          m.lookSince = baseTick - 120;
          window.vrPoker.setCamera(cam.from, cam.aim, cam.fov);
          return window.vrPoker.still("eyes");
        }, { man: MAN, lineId: MEN.lineId, cam, expr, look: SEAT_EYE, T, speak: SPEAK });
        const file = `${OUT}/${MAN.toLowerCase()}_${tier}_${view}_${SERVE ? AS : expr}${T === null ? "" : `_t${T}`}.png`;
        writeFileSync(file, pngOf(url));
        const laid = await page.evaluate((man) => {
          const scene = window.__pageWeightsLast; if (!scene) return { error: "no draw held the node vince_head" };
          const top = scene.getObjectByName("vince_head"); const hn = top.getObjectByName("head"); let me = null;
          hn.traverse((o) => { if (o.isMesh && o.morphTargetDictionary && !/^(eyeball_|toothpick)/.test(o.name) && (!me || o.geometry.attributes.position.count > me.geometry.attributes.position.count)) me = o; });
          const shapes = {}; for (const n in me.morphTargetDictionary) { const v = me.morphTargetInfluences[me.morphTargetDictionary[n]]; if (v) shapes[n] = Math.round(v * 1e4) / 1e4; }
          const pick = top.getObjectByName("toothpick"); const w = window.vrPoker.state(); const m = w.men[man];
          // proofb29f (the rough fold swap's F7): where the skin's four points 1689, 1767, 1776, 1870 stand on the still just drawn, in px of a 1280 x 720 still:
          // the mesh's own getVertexPosition (shapes and bones as three.js lays them), its matrixWorld, and the camera the last draw of this scene was given.
          // A read; nothing is changed. tri4022 and tri4023 are read from the mesh's own triangle list so that the mesh read is seen to be the one meant.
          const camF = window.__pageWeightsCam; const fourPx = {}; const ixF = me.geometry.index ? me.geometry.index.array : null;
          if (camF && me.getVertexPosition) for (const i of [1689, 1767, 1776, 1870]) { const v = me.position.clone(); me.getVertexPosition(i, v); v.applyMatrix4(me.matrixWorld).project(camF); fourPx[i] = [Math.round((v.x + 1) * 640 * 100) / 100, Math.round((1 - v.y) * 360 * 100) / 100]; }
          const foldRead = { fourPx, meshPoints: me.geometry.attributes.position.count, meshName: me.name, skinned: !!me.isSkinnedMesh, tri4022: ixF ? Array.from(ixF.slice(12066, 12069)) : null, tri4023: ixF ? Array.from(ixF.slice(12069, 12072)) : null, camFov: camF ? camF.fov : null, camAt: camF ? camF.position.toArray().map((x) => Math.round(x * 1e4) / 1e4) : null };
          return { tick: w.tick, lineId: m.lineId, lineSince: m.lineSince, action: m.action, shapes, toothpickMm: pick ? pick.position.toArray().map((v) => Math.round(v * 1e5) / 100) : null, foldRead };
        }, MAN);
        appendFileSync(`${OUT}/weights.jsonl`, JSON.stringify({ cell: file, ...laid }) + "\n");
        // ---- NEW BLOCK of lining_draw.mjs (lining_draw_words.txt; the lead's B7163 (3)): a read of the page after the still is written; nothing is changed.
        // For every mesh under vince_head: its name, its material's side, the sign of its matrixWorld, each point's place as the camera of the last draw lays it
        // (x, y, depth; the mesh's own getVertexPosition and matrixWorld), and the length and the sum of its triangle list. Written beside the still.
        {
          const geo = await page.evaluate((node) => {
            const scene = window.__pageWeightsLast; const cam = window.__pageWeightsCam; if (!scene || !cam) return { error: "no draw held the node vince_head" };
            const found = []; if (node && node.includes("/")) { const [a, c] = node.split("/"); scene.traverse((o) => { if (o.name === a && o.children.some((k) => k.name === c)) found.push(o); }); } else scene.traverse((o) => { if (o.name === (node || "vince_head")) found.push(o); }); // men: the head's node
            if (found.length !== 1) return { error: "the scene holds " + found.length + " object(s) for the head node " + (node || "vince_head") };
            const top = found[0]; const out = []; let v = null;
            top.traverse((o) => {
              if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || !o.getVertexPosition) return;
              let vis = true; for (let p = o; p; p = p.parent) if (!p.visible) vis = false;
              const n = o.geometry.attributes.position.count; const ndc = new Array(n * 3); if (!v) v = o.position.clone();
              for (let i = 0; i < n; i++) { o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld).project(cam); ndc[3 * i] = Math.round(v.x * 1e6) / 1e6; ndc[3 * i + 1] = Math.round(v.y * 1e6) / 1e6; ndc[3 * i + 2] = Math.round(v.z * 1e7) / 1e7; }
              const ix = o.geometry.index ? o.geometry.index.array : null; let sum = 0; if (ix) for (let i = 0; i < ix.length; i++) sum += ix[i];
              const mat = Array.isArray(o.material) ? o.material[0] : o.material;
              out.push({ name: o.name, points: n, indexCount: ix ? ix.length : 0, indexSum: sum, index: (!node && o.name === "head") ? null : (ix ? Array.from(ix) : null), side: mat ? mat.side : null, det: o.matrixWorld.determinant() > 0 ? 1 : -1, visible: vis, ndc });
            });
            return { node: node || "vince_head", nodeName: top.name, nodeChildren: top.children.map((k) => k.name), meshes: out, camFov: cam.fov, camAt: cam.position.toArray(), width: 1280, height: 720 };
          }, HEADNODE);
          writeFileSync(`${file}.geo.json`, JSON.stringify(geo));
          if (HEADNODE && geo.error) throw new Error(`${file}: --headNode ${HEADNODE}: ${geo.error}`); // men: the node is not guessed
          { const men3 = await page.evaluate(() => { const w = window.vrPoker.state(); const o = {}; for (const k of Object.keys(w.men)) o[k] = { action: w.men[k].action, lineId: w.men[k].lineId, lineSince: w.men[k].lineSince }; return { tick: w.tick, men: o, topShade: window.__topShade || null, set: window.__topShadeLog || [], reads: (() => { const s = window.__pageWeightsLast; const l = s && window.__topShade ? s.getObjectByName(window.__topShade.name) : null; return l && l.shadow ? l.shadow.intensity : null; })() }; }); appendFileSync(`${OUT}/men.jsonl`, JSON.stringify({ cell: file, flag: TOPSHADE, ...men3 }) + "\n"); if (TOPSHADE && men3.reads !== TS_NUM) throw new Error(`${file}: --topShade ${TOPSHADE}: the light reads ${men3.reads} at this still`); } // men: the read back
        }
        // ---- the NEW BLOCK ends here.
        // ---- nocast BLOCK B: a read of the page after the still is written; nothing is changed. castShadow and receiveShadow of every mesh under vince_head, every
        // light of the scene that casts (name, visible, intensity, its shadow picture's px), and the names BLOCK A has marked so far.
        {
          const cast = await page.evaluate(() => {
            const scene = window.__pageWeightsLast; if (!scene) return { error: "no draw held the node vince_head" };
            const meshes = []; scene.getObjectByName("vince_head").traverse((o) => { if (o.isMesh) meshes.push([o.name, o.castShadow, o.receiveShadow]); });
            const lights = []; scene.traverse((o) => { if (o.isLight && o.castShadow) lights.push([o.name, o.visible, Math.round(o.intensity * 1e4) / 1e4, o.shadow && o.shadow.mapSize ? o.shadow.mapSize.x : null]); });
            return { switchOn: !!window.__headNoCastOn, marked: window.__headNoCastLog || [], meshes, lights };
          });
          appendFileSync(`${OUT}/cast.jsonl`, JSON.stringify({ cell: file, ...cast }) + "\n");
          if (HEADNOCAST && (cast.error || !cast.meshes.some((m) => m[0] === "head" && m[1] === false))) throw new Error(`${file}: --headNoCast: the mesh head still casts at this still`);
        }
        // ---- nocast BLOCK B ends here.
        // ---- shade BLOCK D: a read of the page after the still is written; nothing is changed. Every light of the scene that casts: its name, its strength, its
        // shadow's strength (light.shadow.intensity), its shadow picture's px; the switch and what BLOCK C has set so far (name, the strength it found).
        {
          const shade = await page.evaluate(() => {
            const scene = window.__pageWeightsLast; if (!scene) return { error: "no draw held the node vince_head" };
            const lights = []; scene.traverse((o) => { if (o.isLight && o.castShadow) lights.push([o.name, Math.round(o.intensity * 1e4) / 1e4, o.shadow ? o.shadow.intensity : null, o.shadow && o.shadow.mapSize ? o.shadow.mapSize.x : null]); });
            return { switch: window.__shadeOff || "", set: window.__shadeOffLog || [], lights };
          });
          appendFileSync(`${OUT}/shade.jsonl`, JSON.stringify({ cell: file, ...shade }) + "\n");
          if (SHADEOFF) {
            const named = (shade.lights || []).filter((l) => (SHADEOFF === "top" ? /^world\.light\.man-top-/.test(l[0]) : SHADEOFF === "lamp" ? l[0] === "world.light.lamp" : l[0] === "world.light.man-top-" + SHADEOFF)); // one: the ONE named top light
            if (shade.error || named.length !== (SHADEOFF === "top" ? 3 : 1) || named.some((l) => l[2] !== 0)) throw new Error(`${file}: --${SHADEOFF}ShadeOff: the named lights' shadow strength does not read 0 at this still`);
          }
        }
        { const back = await page.evaluate(() => { const scene = window.__pageWeightsLast; const o = scene ? scene.getObjectByName("world.light.man-top-vince") : null; return { asked: typeof window.__vinceShade === "number" ? window.__vinceShade : null, reads: o && o.shadow ? o.shadow.intensity : null, set: window.__vinceShadeLog || [] }; }); appendFileSync(`${OUT}/strength.jsonl`, JSON.stringify({ cell: file, flag: VSHADE, ...back }) + "\n"); if (VSHADE !== null && back.reads !== VSHADE) throw new Error(`${file}: --vinceShade ${VSHADE}: the light reads ${back.reads} at this still`); } // strength: the read back of the ONE more flag
        // ---- shade BLOCK D ends here.
        if (T !== null) {
          const back = await page.evaluate((man) => { const w = window.vrPoker.state(); return { tick: w.tick, since: w.men[man].action === "idle" ? w.men[man].lineSince : w.men[man].actionSince, action: w.men[man].action }; }, MAN);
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

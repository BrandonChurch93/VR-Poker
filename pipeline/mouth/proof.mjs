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
mkdirSync(OUT, { recursive: true });

// Where each man's mouth is in the room (metres) and which way he faces; the seat's eye is the player's.
const SEAT_EYE = [0, 1.25, 0.898];
const MEN = {
  Sal: { lineId: "F1.03", mouth: [0, 1.20, -0.859], facing: [0, 0, 1] },
  Vince: { lineId: "D2.r04", mouth: [-0.859, 1.23, 0], facing: [1, 0, 0] },
  Donnie: { lineId: "F1.31", mouth: [0.859, 1.23, 0], facing: [-1, 0, 0] },
}[MAN];
if (LINE) MEN.lineId = LINE;
// --looks vince=-0.859,1.23,0;sal=0,1.2,-0.859 draws each still once for each named place his look rests on, in place
// of the seat's eye (the file's name then carries _look-<name>). --lamp 0 draws with the room's lamp at that level
// (world.room.lamp.level, 0 dark to 1 full; 0 also sets it off), the file's name carrying _lamp<level>. Without
// either word the stills and their names are as they were (B2360 (3) two: the teeth's tone with his head turned to
// each neighbour, thrown back, and with the lamp out).
// A look may carry a lamp level of its own after an @ (dark=0,1.25,0.898@0); the looks without one are then drawn at 1.
const LAMP = flag("lamp") === null ? null : Number(flag("lamp"));
const LOOKS = flag("looks") ? flag("looks").split(";").map((s) => { const [name, rest] = s.split("="); const [at, lamp] = rest.split("@"); return { name, at: at.split(",").map(Number), lamp: lamp === undefined ? null : Number(lamp) }; }) : [{ name: null, at: SEAT_EYE, lamp: null }];
const OWN_LAMPS = LOOKS.some((l) => l.lamp !== null);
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
const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };

for (const tier of TIERS) {
  const { page, close } = await openPage({ width: SIZE, height: SIZE, tier, seed: 1987, query: NOSHADOW ? { preset: "night.open", noshadow: "1" } : { preset: "night.open" } });
  try {
    await page.route("**/audio/*/voice/*.json", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) }));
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
    await page.evaluate(() => window.vrPoker.step(60));
    for (const view of VIEWS) {
      const cam = CAMS[view];
      for (const expr of FACES) for (const T of expr === "laugh" || expr === "smile" ? TICKS : [null]) for (const lk of LOOKS) {
        const url = await page.evaluate(({ man, lineId, cam, expr, look, T, lamp }) => {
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
          if (lamp !== null) { w.room.lamp.on = lamp > 0; w.room.lamp.level = lamp; }
          window.vrPoker.setCamera(cam.from, cam.aim, cam.fov);
          return window.vrPoker.still("eyes");
        }, { man: MAN, lineId: MEN.lineId, cam, expr, look: lk.at, T, lamp: lk.lamp !== null ? lk.lamp : OWN_LAMPS ? 1 : LAMP });
        const file = `${OUT}/${MAN.toLowerCase()}_${tier}_${view}_${SERVE ? AS : expr}${T === null ? "" : `_t${T}`}${lk.name ? `_look-${lk.name}` : ""}${lk.lamp !== null ? `_lamp${lk.lamp}` : LAMP === null ? "" : `_lamp${LAMP}`}.png`;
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

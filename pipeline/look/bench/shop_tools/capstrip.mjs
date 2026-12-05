#!/usr/bin/env node
// VRPOKER_AGENT=<name> node pipeline/look/bench/shop_tools/capstrip.mjs --out <folder outside the repo> [--tier rough]
//     [--things a,b,c,...] [--ninth <thing>] [--gap 330] [--look 240] [--away 400] [--back 300] [--yaw 170] [--pitch -35] [--jpeg] [--card]
// THE CAP ON BOUGHT THINGS, AS PICTURES FROM THE SEAT (the lead's B813; src/shop/cap.ts).
// One take: the things of --things are bought one after another until eight stand in the room, the head looking at
// the table as it does with no hands on (the take's own still head). Then --ninth is bought; it waits under the
// table while the head's view holds every thing. --look ticks later the head turns --yaw degrees to the player's
// left (a number below 0: to his right; 8 degrees a tick) and comes level, stays turned --away ticks and turns back. The take's rows of things say on which tick
// an order went: the first tick a bought thing is "away".
// Written, each with its record:
//   <name>_1  the drawn frame before the head starts to turn: the player's eyes
//   <name>_2  the last drawn frame on which the thing still stands: the player's eyes (turned away)
//   <name>_3  the first drawn frame on which it is gone: the player's eyes (turned away)
//   <name>_4  --back ticks after the head has turned back: the player's eyes
//   <name>_2p, <name>_3p  the same two frames by the free camera at the seat's eye place, aimed at the place the
//             thing stood on (what the player does not see on those frames)
//   <name>_1p, <name>_4p  frames 1 and 4 by that same camera
//   <name>_1c, <name>_4c  with --card (the lead's B877, 3): frames 1 and 4 by the free camera at the seat's eye
//             place, aimed at the middle of the house card, at 3x (the field of view of 70 degrees narrowed three
//             times): the card while the ninth order waits, and the card after it is served. The take's own rows
//             of the shop on those ticks (the orders not yet served, the card's dollars, what is bought) are written
//   <name>.json  the ticks, the order named, the head's turn on each frame and how far the thing was from straight
//             ahead, the things standing before and after
//   --plates 418,1830,2100 [--again 500]  (the lead's B907, 3 and B930, 3) instead of all the above: the head
//             never turns, so the ninth order waits to the guard's limit. For each number, <name>_c<number>: the
//             house card at 3x on that many ticks after the ninth's press, with the take's own row of the shop on
//             that tick (orders, serve, full). --again presses the ninth thing once more that many ticks after.
//   --lamp off  (with --plates; the lead's B980, 2b) the lamp out on every tick: after the take is made, the tool
//             sets lamp.on false and lamp.level 0 in every row of the take's room, and loads that. No chain is
//             pulled; the take's hash in the records is the take's before that.
//   --ground  (with --plates) beside each still, <name>_c<number>_plate.png: the plate's part of the drawn frame,
//             pixel for pixel, and in its record the mean, least and most RGB of a patch of the plate's ground
//             left of its word (the patch's place in the frame and in that file is written).
//   --times 1,3  (with --plates; the lead's B993, 6) each still at each of these: 3 is the field of view of 70
//             degrees narrowed three times (the default, <name>_c<number>), 1 is 70 degrees itself
//             (<name>_c<number>_x1); both by the free camera at the seat's eye place aimed at the card's middle.
//             A thing named twice in --things is bought twice (the page of a thing owned twice says OWNED x2).
// A drawn frame is 2 ticks. Nothing is said of how a picture looks.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { args, openPage, pngOf, writeRecord } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const outFlag = a.flag("out", "");
if (!outFlag) { console.error("capstrip.mjs: give --out <folder>"); process.exit(2); }
const outDir = resolve(outFlag);
mkdirSync(outDir, { recursive: true });
const things = a.flag("things", "lighter,glass,whiskey_bottle,peanuts,hairspray,beer,ball,quarters").split(",").map((s) => s.trim()).filter(Boolean);
const NINTH = a.flag("ninth", "camera");
const NAME = a.flag("name", "s");
const START = 300;
const GAP = Number(a.flag("gap", "330"));
const LOOK = Number(a.flag("look", "240"));
const AWAY = Number(a.flag("away", "400"));
const BACK = Number(a.flag("back", "300"));
const YAW = Number(a.flag("yaw", "170"));
const PITCH = Number(a.flag("pitch", "-35"));
const JPEG = a.has("jpeg");
const PLATES = a.flag("plates", "").split(",").map((n) => Number(n)).filter((n) => Number.isFinite(n) && n > 0);
const AGAIN = Number(a.flag("again", "0"));
const LAMP = a.flag("lamp", "on");
if (LAMP !== "on" && LAMP !== "off") { console.error(`capstrip.mjs: --lamp on | off, not ${LAMP}`); process.exit(2); }
if (LAMP === "off" && a.flag("plates", "") === "") { console.error("capstrip.mjs: --lamp off goes with --plates alone"); process.exit(2); }
const GROUND = a.has("ground");
const TIMES = a.flag("times", "3").split(",").map((n) => Number(n)).filter((n) => Number.isFinite(n) && n >= 1);
if (TIMES.length === 0) { console.error("capstrip.mjs: --times 1,3"); process.exit(2); }
// The plate's part of the frame and the patch of its ground, in parts of the frame's width and height (the camera
// is aimed at the card's middle from the seat's eye, so the card lies on the same part of every frame of 16 by 9).
const PLATE_PART = { x0: 0.4750, y0: 0.4861, x1: 0.6250, y1: 0.5556 };
const GROUND_PART = { x0: 0.4953, y0: 0.5097, x1: 0.5078, y1: 0.5306 };
const STEP = 8;
const format = tier === "film" ? { width: 2720, height: 1530 } : { width: 1280, height: 720 };
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");

const EYE = [0, cfg.seat.eyeHeightM, cfg.seat.tableDiameterM / 2 + 0.3];
const headQ = (yawDeg, pitchDeg) => {
  const y = (yawDeg * Math.PI) / 360;
  const p = (pitchDeg * Math.PI) / 360;
  return [Math.cos(y) * Math.sin(p), Math.sin(y) * Math.cos(p), -Math.sin(y) * Math.sin(p), Math.cos(y) * Math.cos(p)];
};
const headAt = (yawDeg) => ({ p: EYE, q: headQ(yawDeg, PITCH * (1 - Math.abs(yawDeg) / Math.abs(YAW))) });
const buyNinth = START + (things.length - 1) * GAP;
const turnAt = buyNinth + LOOK + Math.round((cfg.shop.reachUnderSeconds + 0.5) * cfg.clock.tickHz);
const turnTicks = Math.ceil(Math.abs(YAW) / STEP);
const backAt = turnAt + turnTicks + AWAY;
const lastTick = PLATES.length > 0 ? buyNinth + Math.max(...PLATES) + 8 : backAt + turnTicks + BACK;
const yawOn = (tick) => Math.sign(YAW) * (tick < turnAt ? 0 : tick < backAt ? Math.min(Math.abs(YAW), (tick - turnAt + 1) * STEP) : Math.max(0, Math.abs(YAW) - (tick - backAt + 1) * STEP));
const script = [
  ...things.slice(1).map((t, i) => ({ tick: START + i * GAP, presses: [`shop.buy:${t}`] })),
  { tick: buyNinth, presses: [`shop.buy:${NINTH}`] },
];
if (PLATES.length > 0 && AGAIN > 0) script.push({ tick: buyNinth + AGAIN, presses: [`shop.buy:${NINTH}`] });
script.push({ tick: 0, head: headAt(0) });
if (PLATES.length === 0) for (let t = turnAt; t <= backAt + turnTicks; t++) script.push({ tick: t, head: headAt(yawOn(t)) });
script.sort((x, y) => x.tick - y.tick);
const preset = `shop.${things[0]}`;

// How long each part of a run takes, on stderr (a film take's time was not known: B1029, 4).
const T0 = Date.now();
const stage = (said) => console.error(`[${((Date.now() - T0) / 1000).toFixed(1)} s] ${said}`);
stage(`opening the page, tier ${tier}, ${format.width} by ${format.height}`);
const { page, close } = await openPage({ width: format.width, height: format.height, tier, seed: cfg.seed, query: { preset } });
stage("the page is open; making the take (the world stepped, nothing asked to be drawn by this tool)");
let code = 0;
try {
  const made = await page.evaluate(async ({ preset, seed, script, ticks, lampOff }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset, seed, script, ticks });
    const take = JSON.parse(t.text);
    let lampRows = 0;
    if (lampOff) {
      for (const [, part] of take.slices.room) if (part && part.lamp) { part.lamp.on = false; part.lamp.level = 0; lampRows += 1; }
      await v.loadTake(JSON.stringify(take));
    } else await v.loadTake(t.text);
    const info = v.info();
    const standing = (list) => list.filter((x) => x && x.where !== "away" && x.data && typeof x.data.bought === "string").map((x) => ({ thing: x.id, item: x.data.item, order: x.data.bought, where: x.where, p: x.p.map((n) => Math.round(n * 1000) / 1000) }));
    let before = null;
    let went = null;
    let last = [];
    for (const [at, part] of take.slices.things) {
      const now = standing(part.list);
      const lost = last.filter((x) => !now.some((y) => y.thing === x.thing));
      if (!went && lost.length > 0) { went = { tick: at, things: lost, after: now }; before = last; }
      last = now;
    }
    const most = Math.max(...take.slices.things.map(([, part]) => standing(part.list).length));
    const shopRows = (take.slices.shop ?? []).map(([at, part]) => ({ tick: at, orders: part?.orders ?? null, full: part?.full ?? null, cardDollars: part?.card?.dollars ?? null, bought: (part?.bought ?? []).map((b) => `${b.uid}:${b.item ?? b.itemId ?? ""}`), serve: part?.serve ? { uid: part.serve.uid ?? null, phase: part.serve.phase ?? null } : null }));
    return { sha256: t.sha256, ticksPerFrame: info.tickHz / info.captureFps, went, before, most, end: last, rowsOfThings: take.slices.things.length, shopRows, lampRows };
  }, { preset, seed: cfg.seed, script, ticks: lastTick + 4, lampOff: LAMP === "off" });
  stage(`the take is made and loaded: ${lastTick + 4} ticks`);
  if (LAMP === "off" && !(made.lampRows > 0)) { console.error("capstrip.mjs: --lamp off found no row of the room with a lamp in the take"); process.exit(1); }
  const lampSaid = LAMP === "off" ? `off: lamp.on false and lamp.level 0 set by this tool in ${made.lampRows} rows of the take's room after the take was made (no chain pulled; takeSha256 is the take's before that)` : "on, as the take has it";
  if (PLATES.length > 0) {
    // The plates alone: the card at 3x on each asked tick, the head still.
    const per = made.ticksPerFrame;
    const ext = JPEG ? "jpg" : "png";
    const frameOf = (n) => Math.floor((buyNinth + n) / per);
    await page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: frameOf(PLATES[0]) });
    stage("the first still is drawn");
    const cardAt = await page.evaluate((cardName) => {
      let scene = window.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      const shop = scene.getObjectByName("shop.scene");
      const c = shop ? shop.getObjectByName(cardName) : null;
      if (!c) return null;
      c.updateWorldMatrix(true, false);
      c.geometry.computeBoundingBox();
      const b = c.geometry.boundingBox;
      const e = c.matrixWorld.elements;
      const cx = (b.min.x + b.max.x) / 2, cy = (b.min.y + b.max.y) / 2, cz = (b.min.z + b.max.z) / 2;
      return { at: [e[0] * cx + e[4] * cy + e[8] * cz + e[12], e[1] * cx + e[5] * cy + e[9] * cz + e[13], e[2] * cx + e[6] * cy + e[10] * cz + e[14]] };
    }, "shop.house-card.lit");
    if (!cardAt) { console.error("capstrip.mjs: no shop.house-card.lit under shop.scene"); process.exit(1); }
    const fovOf = (times) => (2 * Math.atan(Math.tan((70 * Math.PI) / 360) / times) * 180) / Math.PI;
    const shopOn = (tick) => { let row = null; for (const r of made.shopRows) if (r.tick <= tick) row = r; return row; };
    const cameraOf = (times) => ({ place: EYE, aim: cardAt.at, fov: fovOf(times) });
    const said = `${script.length} rows: buys ${things.slice(1).join(", ")} every ${GAP} ticks from ${START}, ${NINTH} at ${buyNinth}${AGAIN > 0 ? ` and again at ${buyNinth + AGAIN}` : ""}, the head ${PITCH} degrees down and still`;
    const pictures = [];
    for (const n of PLATES) for (const times of TIMES) {
      const frame = frameOf(n);
      const camera = cameraOf(times);
      const tail = times === 3 ? "" : `_x${times}`;
      await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), camera);
      const got = await page.evaluate(({ frame, jpeg, ground, platePart, groundPart }) => {
        const png = window.vrPoker.still("room.v1", frame);
        const gl = document.querySelector("canvas");
        const url = jpeg ? gl.toDataURL("image/jpeg", 0.9) : png;
        if (!ground) return { url, plate: null };
        // the plate's part of the drawn frame, pixel for pixel, and the patch of its ground read from those pixels
        const W = gl.width, H = gl.height;
        const px = (part) => ({ x: Math.round(part.x0 * W), y: Math.round(part.y0 * H), w: Math.round(part.x1 * W) - Math.round(part.x0 * W), h: Math.round(part.y1 * H) - Math.round(part.y0 * H) });
        const pr = px(platePart), gr = px(groundPart);
        const c = document.createElement("canvas");
        c.width = pr.w; c.height = pr.h;
        const g = c.getContext("2d", { willReadFrequently: true });
        g.drawImage(gl, pr.x, pr.y, pr.w, pr.h, 0, 0, pr.w, pr.h);
        const d = g.getImageData(gr.x - pr.x, gr.y - pr.y, gr.w, gr.h).data;
        const sum = [0, 0, 0], least = [255, 255, 255], most = [0, 0, 0];
        for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) { sum[k] += d[i + k]; least[k] = Math.min(least[k], d[i + k]); most[k] = Math.max(most[k], d[i + k]); }
        const n = d.length / 4;
        return { url, plate: { png: c.toDataURL("image/png"), frame: { width: W, height: H }, partOfFrame: pr, patchOfFrame: gr, patchInThisFile: { x: gr.x - pr.x, y: gr.y - pr.y, w: gr.w, h: gr.h }, pixels: n, rgbMean: sum.map((v) => Math.round((v / n) * 10) / 10), rgbLeast: least, rgbMost: most } };
      }, { frame, jpeg: JPEG, ground: GROUND && times === 3, platePart: PLATE_PART, groundPart: GROUND_PART });
      const url = got.url;
      await page.evaluate(() => window.vrPoker.setCamera(null));
      const name = `${NAME}_c${n}${tail}.${ext}`;
      const file = join(outDir, name);
      writeFileSync(file, JPEG ? Buffer.from(url.split(",")[1], "base64") : pngOf(url));
      const row = { file: name, frame, tick: frame * per, ticksAfterTheNinthsPress: frame * per - buyNinth, shop: shopOn(frame * per), view: "free camera", times, camera, lamp: lampSaid };
      if (got.plate) {
        const { png, ...ground } = got.plate;
        const plateName = `${NAME}_c${n}_plate.png`;
        const plateFile = join(outDir, plateName);
        writeFileSync(plateFile, pngOf(png));
        row.plateFile = plateName;
        row.ground = ground;
        writeRecord(plateFile, { commit: fullCommit(), what: "the plate's part of the drawn frame of the house card at 3x from the seat, pixel for pixel; the ground's RGB is read from the patch named, in this file's pixels", tier, format, seed: cfg.seed, preset, takeSha256: made.sha256, script: said, file: plateName, of: name, frameIndex: frame, tick: frame * per, ticksAfterTheNinthsPress: frame * per - buyNinth, lamp: lampSaid, shop: shopOn(frame * per), camera, ground });
      }
      pictures.push(row);
      stage(`${name} is drawn and read`);
      writeRecord(file, { commit: fullCommit(), what: `the house card at ${times}x, from the seat`, tier, format, seed: cfg.seed, preset, takeSha256: made.sha256, script: said, ...row });
    }
    const out = { commit: fullCommit(), what: "the house card at 3x, from the seat", tier, preset, seed: cfg.seed, takeSha256: made.sha256, lamp: lampSaid, bought: [...things, NINTH], ninthBoughtAtTick: buyNinth, againAtTick: AGAIN > 0 ? buyNinth + AGAIN : null, lastTick, mostStandingOnAnyTick: made.most, ticksPerFrame: per, times: TIMES, fovDegrees: TIMES.map(fovOf), pictures };
    const json = join(outDir, `${NAME}.json`);
    writeFileSync(json, `${JSON.stringify(out, null, 1)}\n`);
    writeRecord(json, { commit: out.commit, what: out.what, tier, preset, takeSha256: made.sha256 });
    for (const p of pictures) console.log(`${p.file}: tick ${p.tick} (${p.ticksAfterTheNinthsPress} after the ninth's press), the take's shop row ${JSON.stringify(p.shop)}`);
    console.log(`commit ${out.commit}`);
    await close();
    process.exit(0);
  }
  if (!made.went) { console.error(`capstrip.mjs: no bought thing went in ${lastTick} ticks (most standing ${made.most})`); process.exit(1); }
  const per = made.ticksPerFrame;
  const goneTick = made.went.tick;
  const place = made.went.things[0].p;
  const frames = {
    1: Math.floor((turnAt - 1) / per),
    2: Math.floor((goneTick - 1) / per),
    3: Math.ceil(goneTick / per),
    4: Math.ceil(lastTick / per),
  };
  const degreesOff = (yawDeg, at) => {
    const [x, y, z, w] = headAt(yawDeg).q;
    const f = [-(2 * (x * z + w * y)), -(2 * (y * z - w * x)), -(1 - 2 * (x * x + y * y))];
    const d = [at[0] - EYE[0], at[1] - EYE[1], at[2] - EYE[2]];
    return (Math.acos((f[0] * d[0] + f[1] * d[1] + f[2] * d[2]) / Math.hypot(...d)) * 180) / Math.PI;
  };
  const ext = JPEG ? "jpg" : "png";
  const pictures = [];
  const save = async (label, frame, camera) => {
    if (camera) await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), camera);
    const url = await page.evaluate(({ frame, view, jpeg }) => {
      const png = window.vrPoker.still(view, frame);
      if (!jpeg) return png;
      return document.querySelector("canvas").toDataURL("image/jpeg", 0.9);
    }, { frame, view: camera ? "room.v1" : "eyes", jpeg: JPEG });
    if (camera) await page.evaluate(() => window.vrPoker.setCamera(null));
    const file = join(outDir, `${NAME}_${label}.${ext}`);
    writeFileSync(file, JPEG ? Buffer.from(url.split(",")[1], "base64") : pngOf(url));
    const tick = frame * per;
    const row = { file: `${NAME}_${label}.${ext}`, frame, tick, headYawDegrees: yawOn(tick), thingFromStraightAheadDegrees: Math.round(degreesOff(yawOn(tick), place) * 10) / 10, view: camera ? "free camera" : "the player's eyes", camera: camera ?? null };
    pictures.push(row);
    writeRecord(file, { commit: fullCommit(), what: "the cap on bought things, from the seat", tier, format, seed: cfg.seed, preset, takeSha256: made.sha256, script: `${script.length} rows: buys ${things.slice(1).join(", ")} every ${GAP} ticks from ${START}, ${NINTH} at ${buyNinth}, the head ${PITCH} degrees down, turned ${YAW} degrees and level from tick ${turnAt} to ${backAt}`, ...row });
  };
  const at = { place: EYE, aim: place, fov: 50 };
  for (const n of [1, 2, 3, 4]) {
    await save(String(n), frames[n], null);
    await save(`${n}p`, frames[n], at);
  }
  let card = null;
  if (a.has("card")) {
    await page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: frames[1] });
    const cardAt = await page.evaluate((cardName) => {
      let scene = window.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      const shop = scene.getObjectByName("shop.scene");
      const c = shop ? shop.getObjectByName(cardName) : null;
      if (!c) return null;
      c.updateWorldMatrix(true, false);
      c.geometry.computeBoundingBox();
      const b = c.geometry.boundingBox;
      const e = c.matrixWorld.elements;
      const cx = (b.min.x + b.max.x) / 2, cy = (b.min.y + b.max.y) / 2, cz = (b.min.z + b.max.z) / 2;
      let seen = true;
      for (let o = c; o; o = o.parent) if (!o.visible) seen = false;
      return { at: [e[0] * cx + e[4] * cy + e[8] * cz + e[12], e[1] * cx + e[5] * cy + e[9] * cz + e[13], e[2] * cx + e[6] * cy + e[10] * cz + e[14]], size: [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z], seen };
    }, "shop.house-card.lit");
    if (!cardAt) { console.error("capstrip.mjs: no shop.house-card.lit under shop.scene on frame 1"); process.exit(1); }
    const fov3 = (2 * Math.atan(Math.tan((70 * Math.PI) / 360) / 3) * 180) / Math.PI;
    // the take's last row of the shop at or before a tick
    const shopOn = (tick) => { let row = null; for (const r of made.shopRows) if (r.tick <= tick) row = r; return row; };
    card = { middle: cardAt.at, size: cardAt.size, seenOnFrame1: cardAt.seen, times: 3, fovDegrees: fov3, pictures: [] };
    for (const n of [1, 4]) {
      await save(`${n}c`, frames[n], { place: EYE, aim: cardAt.at, fov: fov3 });
      card.pictures.push({ file: `${NAME}_${n}c.${ext}`, frame: frames[n], tick: frames[n] * per, shop: shopOn(frames[n] * per) });
    }
  }
  const out = {
    card,
    commit: fullCommit(), what: "the cap on bought things, from the seat", tier, preset, seed: cfg.seed, takeSha256: made.sha256,
    bought: [...things, NINTH], ninthBoughtAtTick: buyNinth, headTurnsAtTick: turnAt, headTurnsBackAtTick: backAt, headYawDegrees: YAW, headPitchDegrees: PITCH, lastTick,
    firstTickAThingIsAway: goneTick, went: made.went.things, standingBefore: made.before, standingAfter: made.went.after, standingAtTheEnd: made.end, mostStandingOnAnyTick: made.most, ticksPerFrame: per, pictures,
  };
  const json = join(outDir, `${NAME}.json`);
  writeFileSync(json, `${JSON.stringify(out, null, 1)}\n`);
  writeRecord(json, { commit: out.commit, what: out.what, tier, preset, takeSha256: made.sha256 });
  console.log(`ninth bought at tick ${buyNinth}; head turns at ${turnAt}, back at ${backAt}; first tick a thing is away ${goneTick}: ${made.went.things.map((t) => `${t.item} (${t.thing})`).join(", ")}; standing before ${made.before.length}, after ${made.went.after.length}, at the end ${made.end.length}; most on any tick ${made.most}`);
  for (const p of pictures) console.log(`${p.file}: frame ${p.frame}, tick ${p.tick}, head ${p.headYawDegrees} degrees, the place ${p.thingFromStraightAheadDegrees} degrees from straight ahead, ${p.view}`);
  if (card) for (const p of card.pictures) console.log(`${p.file}: tick ${p.tick}, the take's shop row ${JSON.stringify(p.shop)}`);
  console.log(`commit ${out.commit}`);
} catch (e) {
  console.error(String(e && e.stack ? e.stack : e).split("\n").slice(0, 6).join("\n"));
  code = 1;
} finally {
  await close();
}
process.exit(code);

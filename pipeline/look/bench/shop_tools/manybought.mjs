#!/usr/bin/env node
// SEVERAL BOUGHT THINGS IN THE ROOM AT ONCE: what the shop draws then (the lead's B656, point 5). A bench tool; no
// part of `npm test`.
//   VRPOKER_AGENT=<name> node pipeline/look/bench/shop_tools/manybought.mjs --tier rough|film --things camera,darts,lighter,glass
//     --out <folder outside the repo> [--name <first word of the file names>] [--start <tick of the second buy, 300>] [--gap <ticks between buys, 330>] [--rest <ticks after the last buy, 420>]
// No take of the page has more than one or two bought things, so this one makes its own: the take of the first
// thing named (`shop.<thing>`, the gag that buys it), and for each further thing a row of the take's script that
// presses `shop.buy:<thing>`, `--gap` ticks apart (a buy is served one at a time: config shop.reachUnderSeconds +
// shop.slideAcrossSeconds, and Sal starts a serve only in a gap of the talk and never while he deals, so a buy can
// wait far longer than that). The take is made as long as it needs (the take's `ticks`), and the frame drawn is
// `--rest` ticks after the last buy, from the seat (view room.v1). The things that have come by then are named in
// the output: fewer than asked means the rest were still waiting on that frame.
// Counted the joiner's way (pipeline/look/bench/whole_game_join1/drawlines.mjs): the renderer's own count for one
// sample (vrPoker.stats().perSample) of the whole frame; then of the shop's shapes ALONE, by layers (layers.mask
// = 0 on every other shape, never by hiding), twice: as they stand, and with castShadow off on them. "draws" is
// the first, "inShadowPass" the first minus the second. Writes `<name>_seat_<tier>.png` (no text drawn in it) and
// `<name>_<tier>.json`, each with a .record.json naming the full commit ("+changes" if the tree is not clean).
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { args, openPage, pngOf, writeRecord } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const outFlag = a.flag("out", "");
const things = a.flag("things", "").split(",").map((s) => s.trim()).filter(Boolean);
if (!outFlag || things.length < 1) { console.error("manybought.mjs: give --out <folder> and --things a,b,c"); process.exit(2); }
const outDir = resolve(outFlag);
mkdirSync(outDir, { recursive: true });
const NAME = a.flag("name", `bought${things.length}`);
const GAP = Number(a.flag("gap", "330"));
const REST = Number(a.flag("rest", "420"));
const START = Number(a.flag("start", "300")); // the tick of the second thing's press; the first is the take's own gag
// --aim-at x,y,z [--fov <upright degrees, 50>] [--from x,y,z]: a second picture, `<name>_aimed_<tier>.png`, on the same
// frame by the free camera of capture at the seat's own eye place (or --from), aimed at that place: for things the
// seat's view straight ahead does not see (those that come by the floor, beside the chair).
const aimFlag = a.flag("aim-at", "");
const AIM_AT = aimFlag ? aimFlag.split(",").map(Number) : null;
const fromFlag = a.flag("from", "");
const EYE = fromFlag ? fromFlag.split(",").map(Number) : [0, 1.2, 0.9];
const AIM_FOV = Number(a.flag("fov", "50"));
if ((AIM_AT && (AIM_AT.length !== 3 || AIM_AT.some((n) => !Number.isFinite(n)))) || EYE.length !== 3 || EYE.some((n) => !Number.isFinite(n))) { console.error("manybought.mjs: --aim-at and --from are x,y,z in metres"); process.exit(2); }
const lastBuy = things.length > 1 ? START + (things.length - 2) * GAP : 140;
const FRAME = lastBuy + REST;
const format = tier === "film" ? { width: 2720, height: 1530 } : { width: 1280, height: 720 };
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");
const preset = `shop.${things[0]}`;
const script = things.slice(1).map((t, i) => ({ tick: START + i * GAP, presses: [`shop.buy:${t}`] }));

const { page, close } = await openPage({ width: format.width, height: format.height, tier, seed: cfg.seed, query: { preset } });
let code = 0;
try {
  const takeSha256 = await page.evaluate(async ({ preset, seed, script, ticks }) => {
    const t = await window.vrPoker.makeTake({ preset, seed, script, ticks });
    await window.vrPoker.loadTake(t.text);
    return t.sha256;
  }, { preset, seed: cfg.seed, script, ticks: FRAME + 60 });
  const dataUrl = await page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: FRAME });
  const counted = await page.evaluate(({ FRAME }) => {
    const v = window.vrPoker;
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const game = scene.getObjectByName("the game");
    const shapes = [];
    const walk = (o, path, seen) => {
      const here = seen && o.visible;
      const p = [...path, o.name || `(${o.type})`];
      if (here && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) {
        const g = o.geometry;
        const tris = g ? Math.round((g.index ? g.index.count : (g.attributes.position?.count ?? 0)) / 3) : 0;
        let thing = "";
        let item = "";
        for (let q = o; q; q = q.parent) {
          if (!thing && q.userData && typeof q.userData.thing === "string") thing = q.userData.thing;
          if (!item && q.userData && typeof q.userData.item === "string") item = q.userData.item;
        }
        shapes.push({ o, mask: o.layers.mask, shop: p[0].startsWith("shop."), underThings: p.includes("shop.active.props"), name: o.name, thing, item, tris, casts: !!o.castShadow, seeThrough: [o.material].flat().some((x) => x && x.transparent) });
      }
      for (const c of o.children) walk(c, p, here);
    };
    for (const c of game.children) walk(c, [], game.visible);
    const count = (keep) => {
      for (const s of shapes) s.o.layers.mask = keep(s) ? s.mask : 0;
      v.still("room.v1", FRAME);
      const st = v.stats();
      return { draws: Math.round(st.perSample.calls), triangles: Math.round(st.perSample.triangles) };
    };
    count(() => true);
    const whole = count(() => true);
    const shopAlone = count((s) => s.shop);
    const mine = shapes.filter((s) => s.shop);
    for (const s of mine) s.o.castShadow = false;
    const shopNoShadow = count((s) => s.shop);
    for (const s of mine) s.o.castShadow = s.casts;
    const thingsAlone = count((s) => s.underThings);
    // Each bought thing alone, the same two ways, and where it is (a thing the seat's view does not see is drawn in
    // the lamp's shadow pass and not in the main pass).
    const ids = [...new Set(mine.filter((s) => s.underThings).map((s) => s.thing))];
    const each = {};
    for (const id of ids) {
      const its = mine.filter((s) => s.thing === id);
      const both = count((s) => s.thing === id && s.underThings);
      for (const s of its) s.o.castShadow = false;
      const main = count((s) => s.thing === id && s.underThings);
      for (const s of its) s.o.castShadow = s.casts;
      const e = its[0].o.matrixWorld.elements;
      each[id] = { draws: both.draws, mainPass: main.draws, inShadowPass: both.draws - main.draws, at: [e[12], e[13], e[14]].map((n) => Math.round(n * 1000) / 1000) };
    }
    for (const s of shapes) s.o.layers.mask = s.mask;
    v.still("room.v1", FRAME);
    const models = [...new Set(mine.filter((s) => s.underThings).map((s) => s.thing))];
    return {
      wholeFrame: whole,
      shop: { draws: shopAlone.draws, triangles: shopAlone.triangles, inShadowPass: shopAlone.draws - shopNoShadow.draws, withoutShadow: shopNoShadow.draws },
      boughtThingsAlone: thingsAlone,
      shapesOfTheShop: mine.length,
      shapesOfBoughtThings: mine.filter((s) => s.underThings).length,
      thingsSeen: models.length,
      things: models.map((id) => ({ thing: id, item: mine.find((s) => s.thing === id)?.item ?? "", shapes: mine.filter((s) => s.thing === id).length, casting: mine.filter((s) => s.thing === id && s.casts).length, seeThrough: mine.filter((s) => s.thing === id && s.seeThrough).length, triangles: mine.filter((s) => s.thing === id).reduce((n, s) => n + s.tris, 0), ...each[id] })),
    };
  }, { FRAME });
  const refused = await page.evaluate(() => (window.vrPokerWorld?.shop?.refusedPresses ? window.vrPokerWorld.shop.refusedPresses() : null)).catch(() => null);
  const png = join(outDir, `${NAME}_seat_${tier}.png`);
  writeFileSync(png, pngOf(dataUrl));
  const record = { commit: fullCommit(), what: "several bought things in the room at once, from the seat", tier, format, seed: cfg.seed, preset, script, frame: FRAME, takeSha256, asked: things, refused, ...counted };
  writeRecord(png, record);
  if (AIM_AT) {
    const camera = { place: EYE, aim: AIM_AT, fov: AIM_FOV };
    await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), camera);
    const aimed = await page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: FRAME });
    await page.evaluate(() => window.vrPoker.setCamera(null));
    const aimedPng = join(outDir, `${NAME}_aimed_${tier}.png`);
    writeFileSync(aimedPng, pngOf(aimed));
    writeRecord(aimedPng, { commit: fullCommit(), what: "several bought things in the room at once, by the free camera", tier, format, seed: cfg.seed, preset, script, frame: FRAME, takeSha256, asked: things, camera, things: counted.things.map((t) => ({ item: t.item, thing: t.thing, at: t.at })) });
    console.log(`${aimedPng}`);
  }
  const json = join(outDir, `${NAME}_${tier}.json`);
  writeFileSync(json, JSON.stringify(record, null, 1) + "\n");
  writeRecord(json, { commit: record.commit, what: record.what, tier, preset, frame: FRAME, takeSha256 });
  console.log(`${png}  commit ${record.commit}`);
  console.log(`asked ${things.length} buys (${things.join(", ")}); frame ${FRAME}; things of the shop seen: ${counted.thingsSeen} (${counted.things.map((t) => t.item).join(", ")})`);
  console.log(`whole frame ${counted.wholeFrame.draws} draws, ${counted.wholeFrame.triangles} triangles`);
  console.log(`the shop alone ${counted.shop.draws} draws (${counted.shop.inShadowPass} of them in the lamp's shadow pass; ${counted.shop.withoutShadow} without), ${counted.shop.triangles} triangles; its bought things alone ${counted.boughtThingsAlone.draws} draws`);
  for (const t of counted.things) console.log(`  ${t.item} (${t.thing}): shapes ${t.shapes}, casting ${t.casting}, see-through ${t.seeThrough}, triangles ${t.triangles}; alone ${t.draws} draws (main pass ${t.mainPass}, shadow pass ${t.inShadowPass}); at ${t.at.join(", ")}`);
} catch (e) {
  console.error(e);
  code = 1;
} finally {
  await close();
}
process.exit(code);

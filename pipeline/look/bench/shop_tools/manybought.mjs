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
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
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
// --one-shadow off|shape|range: the page is opened with `?shopOneShadow=<word>`, the one shadow-only shape
// for the resting bought things (src/shop/roughthing.ts, B719). Without it the page reads the setting of that file ("range", B803).
// --lamp-out: the lamp's chain is pulled once at tick 30 (the room's own press); the lamp's state on the frame is written.
// --one-of-each: after the take is made, the tool STANDS one buy of each of the eighteen that the take has not served
// (two dice, three darts: 21 things with the take's own) on the felt, at places of the tool's own, by writing them
// into the take's rows of things. They are not placed by the table: for the draws' count of 21 things, all of them
// in the seat's view. The count is then taken a third way too: by a camera that looks at the ceiling (no thing in view).
// --one-still off|on|own: the page is opened with `?shopOneStill=<word>`, the one shape in the frame for the resting plain
// bought things (src/shop/roughthing.ts, B930 point 7). Without it the page reads the setting of that file. The one
// shape is counted with the bought things (it is theirs), and written as `oneStillShape`. A thing whose joined shape
// stands in it has no seen shape of its own: `thingsSeen` and `things` are the things drawn by a shape of their own.
const ONE_STILL = a.flag("one-still", "");
if (ONE_STILL && !["off", "on", "own"].includes(ONE_STILL)) { console.error("manybought.mjs: --one-still is off, on or own"); process.exit(2); }
const ONE_SHADOW = a.flag("one-shadow", "");
if (ONE_SHADOW && !["off", "shape", "range"].includes(ONE_SHADOW)) { console.error("manybought.mjs: --one-shadow is off, shape or range"); process.exit(2); }
const LAMP_OUT = a.has("lamp-out");
const ONE_OF_EACH = a.has("one-of-each");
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
const script = [...(LAMP_OUT ? [{ tick: 30, presses: ["lamp.chain"] }] : []), ...things.slice(1).map((t, i) => ({ tick: START + i * GAP, presses: [`shop.buy:${t}`] }))];
// What the table makes for a buy and how big it is, read from the table's own list (src/scenes/table/kinds.ts).
const kindsText = readFileSync(join(root, "src/scenes/table/kinds.ts"), "utf8");
const BOUGHT = Object.fromEntries([...kindsText.matchAll(/^  (\w+): \{ kind: "(\w+)", count: (\d+) \},$/gm)].map((m) => [m[1], { kind: m[2], count: Number(m[3]) }]));
const SIZE = Object.fromEntries([...kindsText.matchAll(/^  (\w+): k\("[^"]*", "[^"]*", \[([^\]]+)\]/gm)].map((m) => [m[1], m[2].split(",").map(Number)]));
const FELT_Y = cfg.seat.tableHeightM;
if (ONE_OF_EACH && (Object.keys(BOUGHT).length !== 18 || Object.values(BOUGHT).some((b) => !SIZE[b.kind]))) { console.error("manybought.mjs: could not read the eighteen and their sizes from src/scenes/table/kinds.ts"); process.exit(2); }

const { page, close } = await openPage({ width: format.width, height: format.height, tier, seed: cfg.seed, query: { preset, ...(ONE_SHADOW ? { shopOneShadow: ONE_SHADOW } : {}), ...(ONE_STILL ? { shopOneStill: ONE_STILL } : {}) } });
let code = 0;
try {
  const made = await page.evaluate(async ({ preset, seed, script, ticks, FRAME, stand }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset, seed, script, ticks });
    const take = JSON.parse(t.text);
    const info = v.info();
    const tick = Math.round(FRAME * (info.tickHz / info.captureFps));
    const latest = (rows) => {
      let last = rows[0][1];
      for (const [at, part] of rows) {
        if (at > tick) break;
        last = part;
      }
      return last;
    };
    const lamp = latest(take.slices.room).lamp;
    const stood = [];
    if (stand) {
      // The things the take has not served, stood on the felt by the tool: every row of things of the take gets them.
      const have = new Set(latest(take.slices.things).list.filter((x) => x.where !== "away" && x.data && x.data.bought).map((x) => x.kind));
      const taken = latest(take.slices.things).list.filter((x) => x.where !== "away" && x.data && x.data.bought).map((x) => [x.p[0], x.p[2]]);
      const places = [];
      for (const z of [-0.3, -0.16, -0.02, 0.12]) for (const x of [-0.42, -0.28, -0.14, 0, 0.14, 0.28, 0.42]) if (!taken.some((p) => Math.hypot(p[0] - x, p[1] - z) < 0.2)) places.push([x, z]);
      let n = 0;
      let uid = 900;
      for (const [item, b] of Object.entries(stand.BOUGHT)) {
        if (have.has(b.kind)) continue;
        uid += 1;
        for (let k = 0; k < b.count; k++) {
          const at = places[n++ % places.length];
          const size = stand.SIZE[b.kind];
          stood.push({ item, row: { id: b.count > 1 ? `bought.${uid}.${k + 1}` : `bought.${uid}`, kind: b.kind, p: [at[0], stand.FELT_Y + size[1] / 2, at[1]], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "table", owner: "You", data: { bought: `bought.${uid}` } } });
        }
      }
      for (const row of take.slices.things) row[1].list.push(...stood.map((s) => JSON.parse(JSON.stringify(s.row))));
      await v.loadTake(JSON.stringify(take));
    } else {
      await v.loadTake(t.text);
    }
    return { sha256: t.sha256, lamp: lamp ? { on: lamp.on, level: lamp.level, pulls: lamp.pulls } : null, tick, stood: stood.map((s) => ({ item: s.item, thing: s.row.id, kind: s.row.kind, p: s.row.p })) };
  }, { preset, seed: cfg.seed, script, ticks: FRAME + 60, FRAME, stand: ONE_OF_EACH ? { BOUGHT, SIZE, FELT_Y } : null });
  const takeSha256 = made.sha256;
  const dataUrl = await page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: FRAME });
  // The picture by the free camera is drawn here, before the counting: the counting switches shapes' layers and
  // shadows off and on, and no picture of this tool is drawn after it.
  const camera = AIM_AT ? { place: EYE, aim: AIM_AT, fov: AIM_FOV } : null;
  let aimed = null;
  if (camera) {
    await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), camera);
    aimed = await page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: FRAME });
    await page.evaluate(() => window.vrPoker.setCamera(null));
  }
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
        shapes.push({ o, mask: o.layers.mask, shop: p[0].startsWith("shop."), underThings: p.includes("shop.active.props") || o.name === "shop.things.still", name: o.name, thing, item, tris, casts: !!o.castShadow, seeThrough: [o.material].flat().some((x) => x && x.transparent) });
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
    // (a shape with no thing of its own, as the one still shape, is no thing: it is counted with the bought things above, not alone)
    const ids = [...new Set(mine.filter((s) => s.underThings && s.thing).map((s) => s.thing))];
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
    // The shop alone by a camera that looks at the ceiling from the seat: no bought thing in view, the lamp's pass as it is.
    v.setCamera([0, 1.2, 0.9], [0, 3, 0.9], 50);
    const shopUp = count((s) => s.shop);
    v.setCamera(null);
    for (const s of shapes) s.o.layers.mask = s.mask;
    v.still("room.v1", FRAME);
    const one = mine.find((s) => s.name === "shop.things.shadow");
    const oneShadowShape = one ? { things: one.o.userData.things, triangles: one.o.userData.triangles, made: one.o.userData.made, layersMask: one.mask, visible: one.o.visible } : null;
    const still = mine.find((s) => s.name === "shop.things.still");
    const oneStillShape = still ? { things: still.o.userData.things, corners: still.o.geometry.attributes.position?.count ?? 0, triangles: still.o.userData.triangles, made: still.o.userData.made, casts: still.casts, visible: still.o.visible } : null;
    const castingByThemselves = mine.filter((s) => s.underThings && s.casts).length;
    const models = [...new Set(mine.filter((s) => s.underThings && s.thing).map((s) => s.thing))];
    return {
      wholeFrame: whole,
      shopWithNoThingInView: shopUp,
      oneShadowShape,
      oneStillShape,
      shapesOfBoughtThingsCastingByThemselves: castingByThemselves,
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
  const record = { commit: fullCommit(), what: "several bought things in the room at once, from the seat", tier, format, seed: cfg.seed, preset, script, frame: FRAME, tick: made.tick, takeSha256, asked: things, refused, oneShadowAsked: ONE_SHADOW || "(the flag of src/shop/roughthing.ts)", oneStillAsked: ONE_STILL || "(the flag of src/shop/roughthing.ts)", lamp: made.lamp, stoodByTheTool: made.stood, ...counted };
  writeRecord(png, record);
  if (AIM_AT) {
    const aimedPng = join(outDir, `${NAME}_aimed_${tier}.png`);
    writeFileSync(aimedPng, pngOf(aimed));
    writeRecord(aimedPng, { commit: fullCommit(), what: "several bought things in the room at once, by the free camera", tier, format, seed: cfg.seed, preset, script, frame: FRAME, takeSha256, asked: things, camera, things: counted.things.map((t) => ({ item: t.item, thing: t.thing, at: t.at })) });
    console.log(`${aimedPng}`);
  }
  const json = join(outDir, `${NAME}_${tier}.json`);
  writeFileSync(json, JSON.stringify(record, null, 1) + "\n");
  writeRecord(json, { commit: record.commit, what: record.what, tier, preset, frame: FRAME, takeSha256 });
  console.log(`${png}  commit ${record.commit}`);
  console.log(`asked ${things.length} buys (${things.join(", ")}); frame ${FRAME}; things of the shop drawn by a shape of their own: ${counted.thingsSeen} (${counted.things.map((t) => t.item).join(", ")})`);
  console.log(`whole frame ${counted.wholeFrame.draws} draws, ${counted.wholeFrame.triangles} triangles; lamp ${JSON.stringify(made.lamp)}; stood by the tool ${made.stood.length}; one shadow shape ${JSON.stringify(counted.oneShadowShape)}; one still shape ${JSON.stringify(counted.oneStillShape)}; shapes of bought things casting by themselves ${counted.shapesOfBoughtThingsCastingByThemselves}; the shop with no thing in view ${counted.shopWithNoThingInView.draws} draws`);
  console.log(`the shop alone ${counted.shop.draws} draws (${counted.shop.inShadowPass} of them in the lamp's shadow pass; ${counted.shop.withoutShadow} without), ${counted.shop.triangles} triangles; its bought things alone ${counted.boughtThingsAlone.draws} draws`);
  for (const t of counted.things) console.log(`  ${t.item} (${t.thing}): shapes ${t.shapes}, casting ${t.casting}, see-through ${t.seeThrough}, triangles ${t.triangles}; alone ${t.draws} draws (main pass ${t.mainPass}, shadow pass ${t.inShadowPass}); at ${t.at.join(", ")}`);
} catch (e) {
  console.error(e);
  code = 1;
} finally {
  await close();
}
process.exit(code);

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
// --one-still off|own: the page is opened with `?shopOneStill=<word>`, the one shape in the frame for the resting plain
// bought things (src/shop/roughthing.ts, B930 point 7). Without it the page reads the setting of that file. The one
// shape is counted with the bought things (it is theirs), and written as `oneStillShape`. A thing whose joined shape
// stands in it has no seen shape of its own: `thingsSeen` and `things` are the things drawn by a shape of their own.
const ONE_STILL = a.flag("one-still", "");
if (ONE_STILL && !["off", "own"].includes(ONE_STILL)) { console.error("manybought.mjs: --one-still is off or own"); process.exit(2); }
// --two-eyes: a third picture, `<name>_twoeyes_<tier>.png`, of the same frame drawn through a pair of cameras as a
// headset's session hands them to three.js: an ArrayCamera with two cameras, each with its own place (the seat's
// camera moved 32 mm to its left and to its right), its own projection and its own half of the picture. The page's
// own draw of the still is used (its samples, its grade); only the camera three.js is handed is the pair. For each
// draw of the one still shape it is written which eye's camera it was drawn for, whether its table of matrices was
// written anew for that draw, and how far the table is from the sums done here for that eye (0 is the same number).
// This is not a headset's session: the pair is made by this tool. Drawn before the counting.
// --stale-right-eye (with --two-eyes): the tool holds back the table's write for the right eye, so the right eye
// is drawn with the left eye's table: what the picture would be if the table were written once for both eyes. A
// check that the measure sees it; the picture is named `<name>_twoeyes_stale_<tier>.png`.
// --time <draws>: the page's time for three.js's draw of the frame (`renderer.render` of the scene into the still's
// own target; no picture read back), a mean of that many draws, taken three ways by layers as the counting does:
// every shape, the shop's shapes alone, no shape. In rounds, the three ways in turn; the middle round is given.
// For these draws the picture and the lamp's shadow picture are cut to ONE pixel (the targets' scissor), so that
// what the card does to fill pixels is not waited for: on a machine with no graphics card (this bench's browser
// draws in software) a whole picture is a second of the card's work and the page's own work could not be read
// beside it. What is timed is then the page's script and the sending of the draws, not the filling. `--time-whole`
// leaves the picture whole. And the time of the one still shape's write of its table alone. Written into the JSON
// as `time`, with the card's name as the browser gives it. Before the counting.
const TWO_EYES = a.has("two-eyes");
const STALE_RIGHT = a.has("stale-right-eye");
const TIME_DRAWS = Number(a.flag("time", "0"));
const TIME_WHOLE = a.has("time-whole");
const EYE_HALF_GAP_M = 0.032;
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
  const twoEyes = TWO_EYES ? await page.evaluate(({ FRAME, HALF, STALE }) => {
    const v = window.vrPoker;
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    // The page's renderer, read from one draw of the scene.
    let renderer = null;
    const keep = scene.onBeforeRender;
    scene.onBeforeRender = function (r, ...rest) {
      renderer = r;
      return keep.call(this, r, ...rest);
    };
    v.still("room.v1", FRAME);
    scene.onBeforeRender = keep;
    if (!renderer) throw new Error("the page's renderer was not read");
    const size = { width: renderer.domElement.width, height: renderer.domElement.height };
    const eyeOf = (c, dx, x0, w, h) => {
      const e = c.clone(false);
      c.matrixWorld.decompose(e.position, e.quaternion, e.scale);
      e.aspect = w / h;
      e.updateProjectionMatrix();
      e.translateX(dx);
      e.updateMatrixWorld(true);
      e.viewport = { x: x0, y: 0, z: w, w: h };
      return e;
    };
    let pair = null;
    let draws = 0;
    const draw = renderer.render;
    renderer.render = function (s, c) {
      if (s !== scene) return draw.call(this, s, c);
      const t = this.getRenderTarget();
      const w = (t ? t.width : size.width) / 2;
      const h = t ? t.height : size.height;
      const both = c.clone(false);
      c.matrixWorld.decompose(both.position, both.quaternion, both.scale);
      both.fov = Math.min(c.fov + 12, 150); // wide enough to hold both eyes' views: what it sees is what is sent to both
      both.updateProjectionMatrix();
      both.updateMatrixWorld(true);
      both.isArrayCamera = true;
      pair = { left: eyeOf(c, -HALF, 0, w, h), right: eyeOf(c, HALF, w, w, h), half: [w, h] };
      both.cameras = [pair.left, pair.right];
      draws += 1;
      return draw.call(this, s, both);
    };
    // The one still shape's own write, watched: which eye, written anew or not, and the table against sums done here.
    const still = scene.getObjectByName("shop.things.still");
    const eyes = [];
    const mul = (a, b) => {
      const o = new Array(16);
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      return o;
    };
    const own = still ? still.onBeforeRender : null;
    if (still) {
      still.onBeforeRender = function (r, s, c, ...rest) {
        const tex = this.userData.matrices;
        const held = this.userData.held;
        const eye = pair && c === pair.left ? "left" : pair && c === pair.right ? "right" : "another camera";
        const before = tex ? tex.version : null;
        const held0 = STALE && eye === "right";
        if (!held0) own.call(this, r, s, c, ...rest);
        let worst = null;
        if (tex && held) {
          worst = 0;
          const d = tex.image.data;
          const per = tex.image.width * 4;
          for (let row = 0; row < held.length; row++) {
            const m = held[row].matrixWorld.elements;
            const mv = mul(c.matrixWorldInverse.elements, m);
            for (let i = 0; i < 16; i++) {
              worst = Math.max(worst, Math.abs(Math.fround(mv[i]) - d[row * per + i]));
              worst = Math.max(worst, Math.abs(Math.fround(m[i]) - d[row * per + 28 + i]));
            }
          }
        }
        eyes.push({ eye, writtenAnew: tex ? tex.version - before : null, rows: held ? held.length : null, texels: tex ? [tex.image.width, tex.image.height] : null, farthestFromThisEyesSums: worst, cameraAtX: Math.round(c.matrixWorld.elements[12] * 1e6) / 1e6 });
      };
    }
    let dataUrl;
    try {
      dataUrl = v.still("room.v1", FRAME);
    } finally {
      renderer.render = draw;
      if (still) still.onBeforeRender = own;
    }
    v.still("room.v1", FRAME);
    return { dataUrl, eyes, drawsOfTheSceneInTheStill: draws, halfPicture: pair ? pair.half : null, oneStillShapeThere: !!still, visible: still ? still.visible : null };
  }, { FRAME, HALF: EYE_HALF_GAP_M, STALE: STALE_RIGHT }) : null;
  const timed = TIME_DRAWS > 0 ? await page.evaluate(({ FRAME, N, WHOLE }) => {
    const v = window.vrPoker;
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    let renderer = null;
    let camera = null;
    let target = null;
    const keep = scene.onBeforeRender;
    scene.onBeforeRender = function (r, s, c, t, ...rest) {
      renderer = r;
      camera = c;
      target = t;
      return keep.call(this, r, s, c, t, ...rest);
    };
    v.still("room.v1", FRAME);
    scene.onBeforeRender = keep;
    const game = scene.getObjectByName("the game");
    const shapes = [];
    const walk = (o, top) => {
      if (o.isMesh || o.isPoints || o.isLine || o.isSprite) shapes.push({ o, mask: o.layers.mask, shop: top.startsWith("shop.") });
      for (const c of o.children) walk(c, top);
    };
    for (const c of game.children) walk(c, c.name || "");
    const gl = renderer.getContext();
    const named = gl.getExtension("WEBGL_debug_renderer_info");
    const card = named ? gl.getParameter(named.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    const was = renderer.getRenderTarget();
    // The pictures cut to one pixel: the still's own target and every lamp's shadow picture.
    const cut = [];
    if (!WHOLE) {
      const targets = target ? [target] : [];
      scene.traverse((o) => {
        if (o.isLight && o.shadow && o.shadow.map) targets.push(o.shadow.map);
      });
      for (const t of targets) {
        cut.push({ t, test: t.scissorTest, scissor: t.scissor.clone() });
        t.scissorTest = true;
        t.scissor.set(0, 0, 1, 1);
      }
    }
    renderer.setRenderTarget(target);
    const run = (keepShape, n) => {
      for (const s of shapes) s.o.layers.mask = keepShape(s) ? s.mask : 0;
      renderer.render(scene, camera);
      gl.finish();
      const t0 = performance.now();
      for (let i = 0; i < n; i++) renderer.render(scene, camera);
      const ms = (performance.now() - t0) / n;
      gl.finish();
      return ms;
    };
    const ways = { everyShape: () => true, shopAlone: (s) => s.shop, noShape: () => false };
    for (const k of Object.keys(ways)) run(ways[k], WHOLE ? 2 : 30);
    const rounds = 9;
    const per = Math.max(1, Math.round(N / rounds));
    const got = { everyShape: [], shopAlone: [], noShape: [] };
    for (let r = 0; r < rounds; r++) for (const k of Object.keys(ways)) got[k].push(run(ways[k], per));
    for (const s of shapes) s.o.layers.mask = s.mask;
    for (const c of cut) {
      c.t.scissorTest = c.test;
      c.t.scissor.copy(c.scissor);
    }
    renderer.setRenderTarget(was);
    const mid = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
    const r3 = (x) => Math.round(x * 1000) / 1000;
    const still = scene.getObjectByName("shop.things.still");
    let tableWrite = null;
    if (still && still.visible && still.userData.matrices) {
      const n = 20000;
      for (let i = 0; i < 2000; i++) still.onBeforeRender(renderer, scene, camera);
      const t0 = performance.now();
      for (let i = 0; i < n; i++) still.onBeforeRender(renderer, scene, camera);
      tableWrite = { calls: n, msACall: Math.round(((performance.now() - t0) / n) * 1e5) / 1e5, rows: still.userData.matrices.image.height };
    }
    v.still("room.v1", FRAME);
    const out = { what: "ms of the page's main thread for one renderer.render of the scene, a mean of a round's draws; the middle round of the rounds, and the least", card, picturesCutToOnePixel: WHOLE ? 0 : cut.length, drawsARound: per, rounds, shapes: shapes.length, shapesOfTheShop: shapes.filter((s) => s.shop).length, tableWrite };
    for (const k of Object.keys(got)) out[k] = { middle: r3(mid(got[k])), least: r3(Math.min(...got[k])), most: r3(Math.max(...got[k])) };
    out.shopsPart = { middle: r3(mid(got.shopAlone) - mid(got.noShape)), least: r3(Math.min(...got.shopAlone) - Math.min(...got.noShape)) };
    return out;
  }, { FRAME, N: TIME_DRAWS, WHOLE: TIME_WHOLE }) : null;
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
  if (timed) record.time = timed;
  writeRecord(png, record);
  if (twoEyes) {
    const eyesPng = join(outDir, `${NAME}_twoeyes_${STALE_RIGHT ? "stale_" : ""}${tier}.png`);
    writeFileSync(eyesPng, pngOf(twoEyes.dataUrl));
    const { dataUrl: _, ...read } = twoEyes;
    writeRecord(eyesPng, { commit: fullCommit(), what: "several bought things in the room at once, the seat's frame drawn through a pair of cameras (an ArrayCamera of two, made by the tool; not a headset's session): the left eye's picture is the left half", tier, format, seed: cfg.seed, preset, script, frame: FRAME, takeSha256, asked: things, oneStillAsked: ONE_STILL || "(the flag of src/shop/roughthing.ts)", eyeFromTheSeatsCameraM: EYE_HALF_GAP_M, rightEyesTableHeldBackByTheTool: STALE_RIGHT, ...read });
    console.log(`${eyesPng}  draws of the one still shape: ${JSON.stringify(read.eyes)}`);
  }
  if (timed) console.log(`time ${JSON.stringify(timed)}`);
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

#!/usr/bin/env node
// The shop from the seat, and at 3 times that view's size (the lead's B586).
//   VRPOKER_AGENT=<name> node pipeline/look/bench/shop_tools/seat3x.mjs --tier rough|film --out <folder outside the repo>
//     [--preset <take> --frame <n>] [--aim card|things] [--aim-at <x>,<y>,<z>] [--name <first word of the file names>] [--only seat|3x] [--size <w>x<h>] [--jpeg]
// --jpeg writes each picture as a JPEG at quality 90 (<name>_..._<tier>.jpg), the page's own canvas after the
// still is drawn, for a picture no pixel count is read from (the lead's B831, 3). --aim-from finds either kind.
// --things a,b,c draws the takes shop.a, shop.b, shop.c one after another on ONE page (file names a_..., b_...),
// instead of --preset and --name: the film tier's page takes minutes to open, and it opens once.
// --aim-at gives the place the second picture is aimed at, in metres, instead of the middle this tool reads: for a
// pair of two commits whose shapes are cut differently, where the middle of the shapes' boxes is not the same
// place to the last decimal (give the `camera.aim` of the first picture's record, so both look at one place).
// --aim-from <folder> (with --only 3x) reads that place for each thing from the record of a picture already
// taken, <folder>/<name>_3x_rough.png.record.json (or _film), and draws the one picture alone: without it the
// tool draws a still first to read where the things are, which on the film tier is minutes a thing.
// --see-through-no-shadow draws a still first (so the bought things' models are built), then sets every
// see-through shape under shop.active.props not to cast a shadow, and takes the pictures so: a measure of what
// the glass's wall not casting would change (the lead's B680, 3b), nothing the game does. The record of each
// picture says so (`seeThroughSetNotToCast`) and lists each shape's castShadow as the page then holds it.
// With --aim things the second picture is aimed at the middle of the bought things the shop draws (the seen shapes
// under shop.active.props) on that frame, e.g. --preset shop.camera --frame 560 --aim things --name camera.
// The frame is the one the join's draw count stands on (pipeline/look/bench/whole_game_join1/drawlines.mjs):
// the take hand.before-draw, frame 33, the view room.v1. Two pictures: the seat's own still, and the free
// camera of capture at the seat's own eye place, aimed at the middle of the house card as the page holds it on
// that frame, with the field of view that makes everything 3 times as large (the way of
// pipeline/look/bench/whole_game_join1/men.mjs). No text is drawn in either picture. Each has a .record.json
// with the full commit, the camera, and every mesh under shop.scene as the page holds it (how many materials,
// whether it is seen, whether it casts a shadow).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { args, openPage, pngOf, now, seconds, writeRecord } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const outFlag = a.flag("out", "");
if (!outFlag) { console.error("seat3x.mjs: give --out <folder>"); process.exit(2); }
const outDir = resolve(outFlag);
mkdirSync(outDir, { recursive: true });
const sizeFlag = a.flag("size", "");
const sizeOf = /^(\d+)x(\d+)$/.exec(sizeFlag);
if (sizeFlag && !sizeOf) { console.error("seat3x.mjs: --size is <width>x<height>"); process.exit(2); }
const format = sizeOf ? { width: Number(sizeOf[1]), height: Number(sizeOf[2]), name: sizeFlag } : tier === "film" ? { width: 2720, height: 1530, name: "2720x1530" } : { width: 1280, height: 720, name: "1280x720" };
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");
let HAND = a.flag("preset", "hand.before-draw");
const FRAME = Number(a.flag("frame", "33"));
const AIM = a.flag("aim", "card");
const ONLY = a.flag("only", "");
let NAME = a.flag("name", "shop");
const THINGS = a.flag("things", "").split(",").map((t) => t.trim()).filter(Boolean);
const RUNS = THINGS.length > 0 ? THINGS.map((t) => ({ preset: `shop.${t}`, name: t })) : [{ preset: HAND, name: NAME }];
HAND = RUNS[0].preset;
const AIM_AT_FLAG = a.flag("aim-at", "");
const AIM_AT = AIM_AT_FLAG ? AIM_AT_FLAG.split(",").map(Number) : null;
if (AIM_AT && (AIM_AT.length !== 3 || AIM_AT.some((n) => !Number.isFinite(n)))) { console.error("seat3x.mjs: --aim-at is <x>,<y>,<z> in metres"); process.exit(2); }
const UNCAST = a.has("see-through-no-shadow");
// --one-shadow off|shape|range: the page is opened with `?shopOneShadow=<word>` (src/shop/roughthing.ts, B719; the game is set to "range", B803).
const ONE_SHADOW = a.flag("one-shadow", "");
if (ONE_SHADOW && !["off", "shape", "range"].includes(ONE_SHADOW)) { console.error("seat3x.mjs: --one-shadow is off, shape or range"); process.exit(2); }
const AIM_FROM = a.flag("aim-from", "");
const JPEG = a.has("jpeg");
if (AIM_FROM && (ONLY !== "3x" || AIM_AT)) { console.error("seat3x.mjs: --aim-from goes with --only 3x and without --aim-at"); process.exit(2); }
const aimFrom = (name) => {
  for (const t of ["rough", "film"]) {
    const kind = ["png", "jpg"].find((k) => existsSync(join(AIM_FROM, `${name}_3x_${t}.${k}.record.json`)));
    if (!kind) continue;
    const file = join(AIM_FROM, `${name}_3x_${t}.${kind}.record.json`);
    const r = JSON.parse(readFileSync(file, "utf8"));
    if (r && r.camera && Array.isArray(r.camera.aim) && r.camera.aim.length === 3 && r.camera.aim.every((n) => Number.isFinite(n)) && r.target) return { aim: r.camera.aim, target: r.target, record: `${name}_3x_${t}.${kind}.record.json`, commit: r.commit };
  }
  return null;
};
if (!Number.isInteger(FRAME) || FRAME < 0 || !["card", "things"].includes(AIM) || !["", "seat", "3x"].includes(ONLY)) { console.error("seat3x.mjs: --frame is a whole number, --aim is card or things, --only is seat or 3x"); process.exit(2); }
// room.v1 as src/scenes/room/views.ts gives it: the eye place and the upright field of view.
const EYE = [0, 1.2, 0.9];
const FOV = 70;
const TIMES = 3;
const fov3 = (2 * Math.atan(Math.tan((FOV * Math.PI) / 360) / TIMES) * 180) / Math.PI;
const CARD = "shop.house-card.lit";

const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed: cfg.seed, query: ONE_SHADOW ? { preset: HAND, shopOneShadow: ONE_SHADOW } : { preset: HAND } });
let code = 0;
try {
  const info = await page.evaluate(() => window.vrPoker.info());
  let takeSha256 = "";
  // Every mesh under shop.scene and the card's middle, read after a still of the frame has been drawn.
  const shopOf = () => page.evaluate((cardName) => {
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const shop = scene.getObjectByName("shop.scene");
    if (!shop) return null;
    const meshes = [];
    const lo = [Infinity, Infinity, Infinity];
    const hi = [-Infinity, -Infinity, -Infinity];
    let thingShapes = 0;
    shop.updateWorldMatrix(true, true);
    shop.traverse((x) => {
      if (!x.isMesh) return;
      let seen = true;
      let thing = "";
      let underThings = false;
      for (let p = x; p; p = p.parent) {
        if (!p.visible) seen = false;
        if (!thing && p.userData && typeof p.userData.thing === "string") thing = p.userData.thing;
        if (p.name === "shop.active.props") underThings = true;
      }
      const g = x.geometry;
      const triangles = g?.index ? g.index.count / 3 : (g?.attributes?.position?.count ?? 0) / 3;
      const one = (m) => ({ type: m.type, seeThrough: !!m.transparent, side: m.side, map: !!m.map, roughnessMap: !!m.roughnessMap, vertexColors: !!m.vertexColors });
      meshes.push({ mesh: x.name, thing, underThings, seen, castShadow: !!x.castShadow, receiveShadow: !!x.receiveShadow, materials: Array.isArray(x.material) ? x.material.length : 1, material: Array.isArray(x.material) ? x.material.map(one) : one(x.material), groups: g?.groups?.length ?? 0, triangles });
      if (underThings && seen && g?.attributes?.position) {
        g.computeBoundingBox();
        const b = g.boundingBox;
        const e = x.matrixWorld.elements;
        for (const cx of [b.min.x, b.max.x]) for (const cy of [b.min.y, b.max.y]) for (const cz of [b.min.z, b.max.z]) {
          const w = [e[0] * cx + e[4] * cy + e[8] * cz + e[12], e[1] * cx + e[5] * cy + e[9] * cz + e[13], e[2] * cx + e[6] * cy + e[10] * cz + e[14]];
          for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], w[i]); hi[i] = Math.max(hi[i], w[i]); }
        }
        thingShapes += 1;
      }
    });
    const things = thingShapes > 0 ? { shapes: thingShapes, at: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], size: [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]] } : null;
    const card = shop.getObjectByName(cardName);
    let at = null;
    let size = null;
    if (card) {
      card.updateWorldMatrix(true, false);
      card.geometry.computeBoundingBox();
      const b = card.geometry.boundingBox;
      const e = card.matrixWorld.elements;
      const cx = (b.min.x + b.max.x) / 2, cy = (b.min.y + b.max.y) / 2, cz = (b.min.z + b.max.z) / 2;
      at = [e[0] * cx + e[4] * cy + e[8] * cz + e[12], e[1] * cx + e[5] * cy + e[9] * cz + e[13], e[2] * cx + e[6] * cy + e[10] * cz + e[14]];
      size = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z];
    }
    return { meshes, card: card ? { at, size } : null, things };
  }, CARD);
  let uncastNow = null;
  const save = async (name, extra, draw) => {
    const started = now();
    const dataUrl = await draw();
    const drawSeconds = seconds(started);
    const stats = await page.evaluate(() => window.vrPoker.stats());
    const shop = await shopOf();
    const out = join(outDir, `${NAME}_${name}_${tier}.${JPEG ? "jpg" : "png"}`);
    if (JPEG) {
      const jpegUrl = await page.evaluate(() => document.querySelector("canvas").toDataURL("image/jpeg", 0.9));
      writeFileSync(out, Buffer.from(jpegUrl.split(",")[1], "base64"));
    } else {
      writeFileSync(out, pngOf(dataUrl));
    }
    writeRecord(out, { commit: fullCommit(), what: `the shop from the seat: ${name}`, tier, samples: info.samples, format, seed: cfg.seed, preset: HAND, frame: FRAME, takeSha256, ...(ONE_SHADOW ? { oneShadowAsked: ONE_SHADOW } : {}), ...extra, ...(uncastNow === null ? {} : { seeThroughSetNotToCast: uncastNow }), drawSeconds, stats, shop });
    console.log(`${out}  ${drawSeconds.toFixed(1)} s  commit ${fullCommit()}`);
    return shop;
  };
  for (const run of RUNS) {
  HAND = run.preset;
  NAME = run.name;
  takeSha256 = await page.evaluate(async ({ preset, seed }) => {
    const t = await window.vrPoker.makeTake({ preset, seed });
    await window.vrPoker.loadTake(t.text);
    return t.sha256;
  }, { preset: HAND, seed: cfg.seed });
  // The page's shop as it is on the frame: read after a still has been drawn (the seat's own, kept or not).
  let shop;
  let uncast = null;
  if (UNCAST) {
    await page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: FRAME });
    uncast = await page.evaluate(() => {
      let scene = window.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      const things = scene.getObjectByName("shop.active.props");
      let n = 0;
      if (things) things.traverse((x) => {
        if (!x.isMesh || !x.castShadow) return;
        const ms = Array.isArray(x.material) ? x.material : [x.material];
        if (ms.some((m) => m && m.transparent)) { x.castShadow = false; n++; }
      });
      return n;
    });
    console.log(`${NAME}: see-through shapes of bought things set not to cast: ${uncast}`);
  }
  uncastNow = uncast;
  const given = AIM_FROM ? aimFrom(NAME) : null;
  if (AIM_FROM && !given) { console.error(`seat3x.mjs: no record with a camera.aim for ${NAME} in ${AIM_FROM}`); code = 1; continue; }
  if (given) {
    shop = { meshes: [], card: given.target, things: given.target };
  } else if (ONLY === "3x") {
    await page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: FRAME });
    shop = await shopOf();
  } else {
    shop = await save("seat", { view: "room.v1" }, () => page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: FRAME }));
  }
  const target = !shop ? null : AIM === "things" ? shop.things : shop.card;
  if (!target) {
    console.error(AIM === "things" ? "seat3x.mjs: no seen shape under shop.active.props on this frame" : `seat3x.mjs: no ${CARD} under shop.scene on this frame`);
    code = 1;
  } else {
    if (ONLY !== "seat") {
      const camera = { place: EYE, aim: given ? given.aim : AIM_AT ?? target.at, fov: fov3, ...(AIM_AT || given ? { aimGiven: true } : {}), ...(given ? { aimFrom: { record: given.record, commit: given.commit } } : {}) };
      await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), camera);
      const drawn = await save(AIM === "things" ? "3x" : "card_3x", { view: "free camera", camera, times: TIMES, aim: AIM, target }, () => page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: FRAME }));
      if (given) shop = drawn;
      await page.evaluate(() => window.vrPoker.setCamera(null));
    }
    console.log(`${AIM === "things" ? "the bought things' middle" : "the card's middle"} at ${target.at.map((v) => v.toFixed(4)).join(", ")}; size ${target.size.map((v) => v.toFixed(4)).join(" x ")} m`);
    for (const m of shop.meshes.filter((m) => m.seen)) console.log(`  seen: ${m.mesh || "(no name)"}${m.thing ? " of " + m.thing : ""}  materials ${m.materials}  groups ${m.groups}  triangles ${m.triangles}  castShadow ${m.castShadow}`);
    console.log(`  meshes under shop.scene: ${shop.meshes.length}, seen ${shop.meshes.filter((m) => m.seen).length}`);
  }
  }
  for (const l of consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(-8)) { console.log("  page " + l); code = 1; }
} catch (e) {
  code = 1;
  console.error(`seat3x.mjs failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);

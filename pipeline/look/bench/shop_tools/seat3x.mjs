#!/usr/bin/env node
// The shop from the seat, and at 3 times that view's size (the lead's B586).
//   VRPOKER_AGENT=<name> node pipeline/look/bench/shop_tools/seat3x.mjs --tier rough|film --out <folder outside the repo>
// The frame is the one the join's draw count stands on (pipeline/look/bench/whole_game_join1/drawlines.mjs):
// the take hand.before-draw, frame 33, the view room.v1. Two pictures: the seat's own still, and the free
// camera of capture at the seat's own eye place, aimed at the middle of the house card as the page holds it on
// that frame, with the field of view that makes everything 3 times as large (the way of
// pipeline/look/bench/whole_game_join1/men.mjs). No text is drawn in either picture. Each has a .record.json
// with the full commit, the camera, and every mesh under shop.scene as the page holds it (how many materials,
// whether it is seen, whether it casts a shadow).
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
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
const format = tier === "film" ? { width: 2720, height: 1530, name: "2720x1530" } : { width: 1280, height: 720, name: "1280x720" };
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");
const HAND = "hand.before-draw";
const FRAME = 33;
// room.v1 as src/scenes/room/views.ts gives it: the eye place and the upright field of view.
const EYE = [0, 1.2, 0.9];
const FOV = 70;
const TIMES = 3;
const fov3 = (2 * Math.atan(Math.tan((FOV * Math.PI) / 360) / TIMES) * 180) / Math.PI;
const CARD = "shop.house-card.lit";

const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed: cfg.seed, query: { preset: HAND } });
let code = 0;
try {
  const info = await page.evaluate(() => window.vrPoker.info());
  const takeSha256 = await page.evaluate(async ({ preset, seed }) => {
    const t = await window.vrPoker.makeTake({ preset, seed });
    await window.vrPoker.loadTake(t.text);
    return t.sha256;
  }, { preset: HAND, seed: cfg.seed });
  // Every mesh under shop.scene and the card's middle, read after a still of the frame has been drawn.
  const shopOf = () => page.evaluate((cardName) => {
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const shop = scene.getObjectByName("shop.scene");
    if (!shop) return null;
    const meshes = [];
    shop.traverse((x) => {
      if (!x.isMesh) return;
      let seen = true;
      for (let p = x; p; p = p.parent) if (!p.visible) seen = false;
      const g = x.geometry;
      const triangles = g?.index ? g.index.count / 3 : (g?.attributes?.position?.count ?? 0) / 3;
      meshes.push({ mesh: x.name, seen, castShadow: !!x.castShadow, materials: Array.isArray(x.material) ? x.material.length : 1, groups: g?.groups?.length ?? 0, triangles });
    });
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
    return { meshes, card: card ? { at, size } : null };
  }, CARD);
  const save = async (name, extra, draw) => {
    const started = now();
    const dataUrl = await draw();
    const drawSeconds = seconds(started);
    const stats = await page.evaluate(() => window.vrPoker.stats());
    const shop = await shopOf();
    const out = join(outDir, `${name}_${tier}.png`);
    writeFileSync(out, pngOf(dataUrl));
    writeRecord(out, { commit: fullCommit(), what: `the shop from the seat: ${name}`, tier, samples: info.samples, format, seed: cfg.seed, preset: HAND, frame: FRAME, takeSha256, ...extra, drawSeconds, stats, shop });
    console.log(`${out}  ${drawSeconds.toFixed(1)} s  commit ${fullCommit()}`);
    return shop;
  };
  const shop = await save("shop_seat", { view: "room.v1" }, () => page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: FRAME }));
  if (!shop || !shop.card) {
    console.error(`seat3x.mjs: no ${CARD} under shop.scene on this frame`);
    code = 1;
  } else {
    const camera = { place: EYE, aim: shop.card.at, fov: fov3 };
    await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), camera);
    await save("shop_card_3x", { view: "free camera", camera, times: TIMES, card: shop.card }, () => page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: FRAME }));
    await page.evaluate(() => window.vrPoker.setCamera(null));
    console.log(`the card's middle at ${shop.card.at.map((v) => v.toFixed(4)).join(", ")}; size ${shop.card.size.map((v) => v.toFixed(4)).join(" x ")} m`);
    for (const m of shop.meshes.filter((m) => m.seen)) console.log(`  seen: ${m.mesh}  materials ${m.materials}  groups ${m.groups}  triangles ${m.triangles}  castShadow ${m.castShadow}`);
    console.log(`  meshes under shop.scene: ${shop.meshes.length}, seen ${shop.meshes.filter((m) => m.seen).length}`);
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

#!/usr/bin/env node
// B1294 / B1309 (2): Scan one whole hand on the rough tier (1280x720, preset hand.whole, seeds 1987 and 2)
// at every 10th frame, report the heaviest frame by draws and the heaviest frame by triangles with each
// unit's count beside its share (config/showcase.json budgets.rough.shares) and GPU card memory.
//
// Usage:
//   npm run rough:handscan
//   node pipeline/look/bench/whole_game_join1/rough_hand_scan.mjs [--seeds 1987,2] [--step 10] [--width 1280 --height 720]
//
// Method:
//   1. Scans every step-th frame at 160x90 (identical 16:9 camera frustum -> bit-exact renderer draws and
//      triangles) so both whole hands (686 sampled frames) finish in ~8 min on software GL.
//   2. Verifies the heaviest frame by draws and the heaviest frame by triangles for each seed at full
//      1280x720, isolating each unit by layers.mask (as drawlines.mjs does) and reading GPU card memory.
//   3. Writes out/work/whole_game_join1/rough_hand_scan.json and rough_hand_scan.record.json beside it.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage, writeRecord } = await lib("page.mjs");
const { config } = await lib("paths.mjs");

const a = args();
const cfg = config();
const seeds = String(a.flag("seeds", "1987,2"))
  .split(",")
  .map((s) => Number(s.trim()))
  .filter((n) => Number.isFinite(n));
const step = Math.max(1, Math.round(Number(a.flag("step", "10"))));
const width = Number(a.flag("width", "1280"));
const height = Number(a.flag("height", "720"));
const preset = a.flag("preset", "hand.whole");

const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");

const outDir = join(root, "out", "work", "whole_game_join1");
mkdirSync(outDir, { recursive: true });

const shares = cfg.budgets.rough.shares;
const frameBudgetDraws = cfg.budgets.rough.drawCalls;
const frameBudgetTris = cfg.budgets.rough.triangles;
const frameBudgetTexMb = cfg.budgets.rough.textureMb;

const startedMs = Date.now();

const scanSeed = async (seed) => {
  const t0 = Date.now();
  const scanW = 160;
  const scanH = Math.max(1, Math.round((scanW * height) / width));
  const { page, close } = await openPage({
    width: scanW,
    height: scanH,
    tier: "rough",
    seed,
    query: { preset, captions: "on" },
  });
  try {
    const res = await page.evaluate(
      async ({ SEED, PRESET, STEP, MAX_DRAWS, MAX_TRIS }) => {
        const v = window.vrPoker;
        await v.ready;
        const made = await v.makeTake({ preset: PRESET, seed: SEED, captions: true });
        const loaded = await v.loadTake(made.text);
        const totalFrames = loaded.frames;

        let sampledCount = 0;
        let maxDraws = { frame: 0, draws: -1, triangles: 0 };
        let maxTris = { frame: 0, draws: 0, triangles: -1 };
        let overDrawBudget = 0;
        let overTriBudget = 0;

        for (let f = 0; f < totalFrames; f += STEP) {
          await v.frame(f);
          const st = v.stats();
          const draws = st.calls;
          const triangles = st.triangles;
          sampledCount++;
          if (draws > MAX_DRAWS) overDrawBudget++;
          if (triangles > MAX_TRIS) overTriBudget++;
          if (draws > maxDraws.draws || (draws === maxDraws.draws && triangles > maxDraws.triangles)) {
            maxDraws = { frame: f, draws, triangles };
          }
          if (triangles > maxTris.triangles || (triangles === maxTris.triangles && draws > maxTris.draws)) {
            maxTris = { frame: f, draws, triangles };
          }
        }
        return { seed: SEED, totalFrames, sampledCount, overDrawBudget, overTriBudget, maxDraws, maxTris };
      },
      { SEED: seed, PRESET: preset, STEP: step, MAX_DRAWS: frameBudgetDraws, MAX_TRIS: frameBudgetTris },
    );
    return { ...res, scanSeconds: +((Date.now() - t0) / 1000).toFixed(1) };
  } finally {
    await close();
  }
};

const detailAt = async (seed, frames) => {
  const t0 = Date.now();
  const { page, close } = await openPage({
    width,
    height,
    tier: "rough",
    seed,
    query: { preset, captions: "on" },
  });
  try {
    const out = await page.evaluate(
      async ({ SEED, PRESET, FRAMES }) => {
        const v = window.vrPoker;
        await v.ready;
        const made = await v.makeTake({ preset: PRESET, seed: SEED, captions: true });
        await v.loadTake(made.text);

        const breakdownAt = async (frame) => {
          await v.frame(frame);
          const stWhole = v.stats();
          let scene = window.vrPokerWorld.lights.group;
          while (scene.parent) scene = scene.parent;
          const game = scene.getObjectByName("the game");

          const UNIT = (path, m) => {
            const [topName] = path;
            const whole = path.join("/");
            const man = /^(sal|vince|donnie)\.built$/.exec(topName)?.[1];
            if (man) {
              const Man = man[0].toUpperCase() + man.slice(1);
              if (/standin_head|head_mount/.test(whole)) return `${Man}.head`;
              if (/card/i.test(whole)) return `${Man}.heldCards`;
              if (/glass/i.test(whole)) return `${Man}.glass`;
              if (m.isSkinnedMesh) return `${Man}.body`;
              return `${Man}.other`;
            }
            if (topName === "table") return "table";
            if (topName === "room.smoke-in-the-room") return "smoke";
            if (topName.startsWith("room.")) return "room";
            if (topName.startsWith("hands.")) return "hands";
            if (topName.startsWith("shop.")) return "shop";
            if (topName.startsWith("ui.")) return "words";
            return "other";
          };

          const shapes = [];
          const walk = (o, path, seen) => {
            const here = seen && o.visible;
            const p = [...path, o.name || `(${o.type})`];
            if (here && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) {
              shapes.push({ o, mask: o.layers.mask, unit: UNIT(p, o), casts: !!o.castShadow });
            }
            for (const c of o.children) walk(c, p, here);
          };
          for (const c of game.children) walk(c, [], game.visible);

          const raw = async (keep) => {
            for (const s of shapes) s.o.layers.mask = keep(s) ? s.mask : 0;
            await v.frame(frame);
            const st = v.stats();
            return { draws: st.calls, triangles: st.triangles };
          };

          const own = await raw(() => false);
          const rawWhole = await raw(() => true);

          const unitNames = [...new Set(shapes.map((s) => s.unit))];
          const byUnit = {};
          for (const u of unitNames) {
            const mine = shapes.filter((s) => s.unit === u);
            const alone = await raw((s) => s.unit === u);
            for (const s of mine) s.o.castShadow = false;
            const noShadow = await raw((s) => s.unit === u);
            for (const s of mine) s.o.castShadow = s.casts;
            byUnit[u] = {
              draws: alone.draws - own.draws,
              mainDraws: noShadow.draws - own.draws,
              shadowDraws: alone.draws - noShadow.draws,
              triangles: alone.triangles - own.triangles,
              shapes: mine.length,
            };
          }
          for (const s of shapes) s.o.layers.mask = s.mask;
          await v.frame(frame);

          const texSet = new Set();
          const geoSet = new Set();
          const texKeys = [
            "map", "normalMap", "roughnessMap", "metalnessMap", "emissiveMap",
            "aoMap", "alphaMap", "envMap", "bumpMap", "specularMap", "lightMap",
          ];
          const visitAll = (o) => {
            if (o.geometry) geoSet.add(o.geometry);
            const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
            for (const m of mats) {
              if (!m) continue;
              for (const k of texKeys) {
                if (m[k] && m[k].isTexture) texSet.add(m[k]);
              }
            }
            for (const c of o.children) visitAll(c);
          };
          visitAll(scene);
          if (scene.environment?.isTexture) texSet.add(scene.environment);
          if (scene.background?.isTexture) texSet.add(scene.background);

          let texBytes = 0;
          for (const tx of texSet) {
            const img = tx.image;
            const w = img?.width ?? img?.videoWidth ?? tx.source?.data?.width ?? 0;
            const h = img?.height ?? img?.videoHeight ?? tx.source?.data?.height ?? 0;
            if (w > 0 && h > 0) {
              const bpp = tx.type === 1015 ? 16 : tx.type === 1016 ? 8 : 4;
              const mip = tx.generateMipmaps !== false ? 4 / 3 : 1;
              texBytes += Math.round(w * h * bpp * mip);
            }
          }
          let geoBytes = 0;
          for (const g of geoSet) {
            if (g.index?.array?.byteLength) geoBytes += g.index.array.byteLength;
            if (g.attributes) {
              for (const attr of Object.values(g.attributes)) {
                if (attr?.array?.byteLength) geoBytes += attr.array.byteLength;
              }
            }
          }

          const uiNow = v.state().ui;
          return {
            frame,
            rendererWhole: rawWhole,
            theFramesOwn: own,
            gameWhole: { draws: rawWhole.draws - own.draws, triangles: rawWhole.triangles - own.triangles },
            byUnit,
            ui: { captionsUp: uiNow?.captions?.length ?? 0, helpOpen: !!uiNow?.helpOpen },
            cardMemory: {
              sceneTexturesCount: texSet.size,
              sceneTexturesMb: +(texBytes / (1024 * 1024)).toFixed(2),
              sceneGeometriesCount: geoSet.size,
              sceneGeometriesMb: +(geoBytes / (1024 * 1024)).toFixed(2),
              sceneTotalMb: +((texBytes + geoBytes) / (1024 * 1024)).toFixed(2),
              rendererMemory: {
                geometries: stWhole.geometries,
                textures: stWhole.textures,
                programs: stWhole.programs,
              },
            },
          };
        };

        const details = {};
        for (const f of [...new Set(FRAMES)]) details[f] = await breakdownAt(f);
        return details;
      },
      { SEED: seed, PRESET: preset, FRAMES: frames },
    );
    return { details: out, detailSeconds: +((Date.now() - t0) / 1000).toFixed(1) };
  } finally {
    await close();
  }
};

const shareFor = (u) => {
  if (u === "room") return { draws: shares.room.draws, triangles: shares.room.triangles };
  if (u === "table") return { draws: shares.table.draws, triangles: shares.table.triangles };
  if (u === "hands") return { draws: shares.hands.draws, triangles: shares.hands.triangles };
  if (u === "shop") return { draws: shares.shop.draws, triangles: shares.shop.triangles };
  if (u === "smoke") return { draws: shares.smoke.draws, triangles: shares.smoke.triangles };
  if (u === "words") return { draws: shares.words.draws, triangles: null };
  if (u.endsWith(".head")) return { draws: shares.eachMan.head.draws, triangles: shares.eachMan.head.triangles };
  if (u.endsWith(".body")) return { draws: shares.eachMan.body.mainDraws + shares.eachMan.body.shadowDraws, triangles: shares.eachMan.body.triangles };
  if (u.endsWith(".heldCards")) return { draws: shares.eachMan.heldCards.mainDraws + shares.eachMan.heldCards.shadowDraws, triangles: shares.eachMan.heldCardsAndGlass.triangles };
  if (u.endsWith(".glass")) return { draws: shares.eachMan.glass.mainDraws + shares.eachMan.glass.shadowDraws, triangles: shares.eachMan.heldCardsAndGlass.triangles };
  return { draws: null, triangles: null };
};

const bySeed = {};
let totalSampled = 0;
let totalOverDraws = 0;
let totalOverTris = 0;
let heaviestDraws = null;
let heaviestTris = null;

for (const s of seeds) {
  const scan = await scanSeed(s);
  const { details, detailSeconds } = await detailAt(s, [scan.maxDraws.frame, scan.maxTris.frame]);
  bySeed[s] = { scan, details, detailSeconds };
  totalSampled += scan.sampledCount;
  totalOverDraws += scan.overDrawBudget;
  totalOverTris += scan.overTriBudget;
  const dDet = details[scan.maxDraws.frame];
  const tDet = details[scan.maxTris.frame];
  if (!heaviestDraws || dDet.rendererWhole.draws > heaviestDraws.detail.rendererWhole.draws) {
    heaviestDraws = { seed: s, frame: scan.maxDraws.frame, detail: dDet };
  }
  if (!heaviestTris || tDet.rendererWhole.triangles > heaviestTris.detail.rendererWhole.triangles) {
    heaviestTris = { seed: s, frame: scan.maxTris.frame, detail: tDet };
  }
}

const elapsedSeconds = +((Date.now() - startedMs) / 1000).toFixed(1);
const summary = {
  commit: fullCommit(),
  tier: "rough",
  preset,
  width,
  height,
  step,
  seeds,
  totalSampled,
  overDrawBudget: totalOverDraws,
  overTriBudget: totalOverTris,
  budgets: { draws: frameBudgetDraws, triangles: frameBudgetTris, textureMb: frameBudgetTexMb },
  heaviestDraws: { seed: heaviestDraws.seed, frame: heaviestDraws.frame, ...heaviestDraws.detail },
  heaviestTris: { seed: heaviestTris.seed, frame: heaviestTris.frame, ...heaviestTris.detail },
  bySeed,
  elapsedSeconds,
};

const recordPeak = (peak) => {
  const { seed, frame, detail } = peak;
  const units = {};
  for (const [u, c] of Object.entries(detail.byUnit)) {
    const sh = shareFor(u);
    units[u] = {
      draws: c.draws,
      mainDraws: c.mainDraws,
      shadowDraws: c.shadowDraws,
      shareDraws: sh.draws,
      triangles: c.triangles,
      shareTriangles: sh.triangles,
    };
  }
  return {
    seed,
    frame,
    draws: detail.rendererWhole.draws,
    budgetDraws: frameBudgetDraws,
    triangles: detail.rendererWhole.triangles,
    budgetTriangles: frameBudgetTris,
    theFramesOwn: detail.theFramesOwn,
    units,
    cardMemory: detail.cardMemory,
  };
};

const jsonPath = join(outDir, "rough_hand_scan.json");
const recPath = join(outDir, "rough_hand_scan.record.json");
writeFileSync(jsonPath, JSON.stringify(summary, null, 2) + "\n");
writeRecord(recPath, {
  what: "rough_hand_scan",
  preset,
  seeds,
  step,
  width,
  height,
  totalSampled,
  overDrawBudget: totalOverDraws,
  overTriBudget: totalOverTris,
  heaviestDraws: recordPeak(heaviestDraws),
  heaviestTris: recordPeak(heaviestTris),
  elapsedSeconds,
});

const printPeak = (label, peak) => {
  const { seed, frame, detail } = peak;
  console.log(`\n=== ${label}: seed ${seed}, frame ${frame} (${detail.rendererWhole.draws}/${frameBudgetDraws} draws, ${detail.rendererWhole.triangles.toLocaleString()}/${frameBudgetTris.toLocaleString()} tris) ===`);
  for (const [u, c] of Object.entries(detail.byUnit).sort((a, b) => b[1].draws - a[1].draws || b[1].triangles - a[1].triangles)) {
    const sh = shareFor(u);
    const dStr = sh.draws != null ? `${c.draws}/${sh.draws}${c.draws > sh.draws ? " OVER" : ""}` : `${c.draws}`;
    const tStr = sh.triangles != null ? `${c.triangles.toLocaleString()}/${sh.triangles.toLocaleString()}${c.triangles > sh.triangles ? " OVER" : ""}` : c.triangles.toLocaleString();
    console.log(`  ${u.padEnd(16)} draws=${dStr.padEnd(14)} (main=${c.mainDraws}, shadow=${c.shadowDraws})  tris=${tStr}`);
  }
  console.log(`  theFramesOwn     draws=${detail.theFramesOwn.draws}  tris=${detail.theFramesOwn.triangles}`);
  const cm = detail.cardMemory;
  console.log(`  cardMemory: textures=${cm.sceneTexturesMb} MB/${frameBudgetTexMb} MB (${cm.sceneTexturesCount} scene, ${cm.rendererMemory.textures} renderer), geometries=${cm.sceneGeometriesMb} MB (${cm.sceneGeometriesCount} scene, ${cm.rendererMemory.geometries} renderer), total=${cm.sceneTotalMb} MB, programs=${cm.rendererMemory.programs}`);
};

console.log(`rough_hand_scan (${summary.commit}) in ${elapsedSeconds}s: ${totalSampled} sampled frames across seeds [${seeds.join(", ")}], over ${frameBudgetDraws} draws: ${totalOverDraws}, over ${frameBudgetTris.toLocaleString()} tris: ${totalOverTris}`);
printPeak("HEAVIEST BY DRAWS", heaviestDraws);
printPeak("HEAVIEST BY TRIANGLES", heaviestTris);
console.log(`\nWrote ${jsonPath} and ${recPath}`);

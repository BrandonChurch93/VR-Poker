#!/usr/bin/env node
// Call 213 (M127) Sal body hand-skin & head-vs-shoulder seat capture runner.
// Renders built Sal (head b1867823 + body before/after) in the real Three.js game scene
// (origin/main L3 men's light, ZERO light overrides) on both `film` and `rough` from the player's seat.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { args, formatOf, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";
import { openSite } from "../../../../tools/lib/frozen.mjs";
import { config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tiers = a.flag("tiers", "rough,film").split(",");
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", cfg.seed));
const frame = Number(a.flag("frame", "0"));
const siteDir = resolve(a.flag("from", "/tmp/wt-site"));
const outDir = resolve(a.flag("out", "out/work/call213_body/before"));
const seatFmt = formatOf(a.flag("seat", "2720x1530"), cfg);

const EYE = [0, 1.2, 0.9];
const REST_FACE = {
  sal_cigarClench: 1.0,
  mouthFrownLeft: 0.4,
  mouthFrownRight: 0.4,
  mouthShrugLower: 0.6,
};

function patchSalLookAtPlayer(takeText) {
  const o = JSON.parse(takeText);
  for (const entry of o.slices.men ?? []) {
    const s = entry[1]?.Sal;
    if (!s) continue;
    s.lookAt = "player";
    s.lookPoint = [...EYE];
    s.lookFromPoint = [...EYE];
    s.lookFromEyes = [...EYE];
    s.lookFromShoulders = [...EYE];
  }
  return JSON.stringify(o);
}

mkdirSync(outDir, { recursive: true });
const started = now();
const meta = { siteDir, tiers: {} };

const openBuiltPage = (opts) =>
  openSite(resolve(siteDir, "dist"), { ...opts, beside: [resolve(siteDir, "public")] });

for (const tier of tiers) {
  console.log(`\n=== TIER: ${tier} ===`);
  const { page, close, consoleLines } = await openBuiltPage({
    width: seatFmt.width,
    height: seatFmt.height,
    tier,
    seed,
    from: siteDir,
    query: { preset, bench: "men", lamp: "1" },
  });
  try {
    const baseText = await page.evaluate(
      async ({ preset, seed }) => (await window.vrPoker.makeTake({ preset, seed })).text,
      { preset, seed },
    );
    await page.evaluate((text) => window.vrPoker.loadTake(text), patchSalLookAtPlayer(baseText));
    await page.evaluate((f) => window.vrPoker.still("room.v1", f), frame);

    const info = await page.evaluate((weights) => {
      let top = window.vrPokerWorld.bench.group;
      while (top.parent) top = top.parent;
      top.updateMatrixWorld(true);
      const sal = top.getObjectByName("sal.built");
      if (!sal) throw new Error("sal.built not found in scene");

      let headMesh = null;
      let headTris = 0;
      let bodyTris = 0;
      const matNames = new Set();
      sal.traverse((o) => {
        if (!o.isMesh) return;
        const g = o.geometry;
        const tris = (g.index ? g.index.count : g.getAttribute("position").count) / 3;
        if (o.morphTargetDictionary && o.morphTargetInfluences) {
          headMesh = o;
          headTris += tris;
        } else {
          bodyTris += tris;
        }
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) if (m) matNames.add(`${o.name}:${m.name || m.type}`);
      });
      if (headMesh) {
        const before = headMesh.onBeforeRender;
        headMesh.onBeforeRender = function (...given) {
          const dict = headMesh.morphTargetDictionary;
          const inf = headMesh.morphTargetInfluences;
          if (dict && inf) {
            inf.fill(0);
            for (const [k, v] of Object.entries(weights)) {
              if (k in dict) inf[dict[k]] = v;
            }
          }
          return before ? before.apply(this, given) : undefined;
        };
      }
      const lights = window.vrPokerWorld.lights;
      return {
        headTris,
        bodyTris,
        materials: [...matNames].sort(),
        wear: sal.userData.wear ?? null,
        lightCheck: {
          lightGroupChildren: lights.group.children.length,
          lampAngleDeg: Number(((lights.lamp.angle * 180) / Math.PI).toFixed(2)),
          lampPenumbra: Number(lights.lamp.penumbra.toFixed(3)),
          lampShadowFocus: Number(lights.lamp.shadow.focus.toFixed(3)),
          wideCastShadow: lights.wide.castShadow,
        },
      };
    }, REST_FACE);

    const t0 = now();
    const { dataUrl, stats } = await page.evaluate(async (f) => {
      window.vrPoker.setCamera(null);
      const dataUrl = await window.vrPoker.still("room.v1", f);
      return { dataUrl, stats: window.vrPoker.stats() };
    }, frame);
    const file = resolve(outDir, `v1_rest.${tier}.png`);
    writeFileSync(file, pngOf(dataUrl));
    meta.tiers[tier] = {
      file: `v1_rest.${tier}.png`,
      draws: stats.perSample.calls,
      sceneInfo: info,
    };
    console.log(
      `  v1_rest.${tier}.png: headTris=${info.headTris}, bodyTris=${info.bodyTris}, draws=${stats.perSample.calls}, L3=${info.lightCheck.lampAngleDeg}deg (${seconds(t0).toFixed(1)}s)`,
    );
    for (const l of consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(-4)) {
      console.log("  page " + l);
    }
  } finally {
    await close();
  }
}

meta.totalSeconds = Number(seconds(started).toFixed(1));
writeFileSync(resolve(outDir, "meta.json"), JSON.stringify(meta, null, 2) + "\n");
console.log(`\nDone in ${meta.totalSeconds}s -> ${outDir}`);

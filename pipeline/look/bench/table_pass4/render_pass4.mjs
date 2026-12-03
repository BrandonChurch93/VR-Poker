// Renders Table & Props Pass 4 (Call 238: M145 + M146) directly through the game's own
// src/scenes/table/index.ts -> src/scenes/table/draw.ts (buildTable) loading the built
// table.{film,rough}.glb and table_props.{film,rough}.glb files.
//
// ZERO material values live in this script (M145 pt 3): every surface & prop material comes
// strictly from the built GLBs and src/scenes/table/draw.ts. Diagnostic is OFF ("none").
// Uses carried table light from M144 pt 2 (spot 38 deg, softness 0.22, intensity x0.43,
// wide 0, bounce x0.35) without modifying config/look.json.
//
// Run from repo root:
//   node pipeline/look/bench/table_pass4/render_pass4.mjs

import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf } from "../../../../tools/lib/page.mjs";
import { at } from "../../../../tools/lib/paths.mjs";

const OUT_DIR = at("pipeline", "look", "bench", "table_pass4");
const RAW_DIR = resolve(OUT_DIR, "raw");
mkdirSync(RAW_DIR, { recursive: true });

/** Carried table light from M144 pt 2 (applied transiently to window.vrPokerWorld.lights). */
const CARRIED_LIGHT = {
  spotAngleDeg: 38,
  spotSoftness: 0.22,
  spotScale: 0.43,
  wideScale: 0,
  bounceScale: 0.35,
};

/** Applies M144 pt 2 carried table light and hides character meshes for unobstructed table/prop shots. */
const applyCarriedLight = async (page, { lampOut = false, lampCastShadow = true, hideMen = true } = {}) =>
  page.evaluate(
    ({ cfg, lampOut, lampCastShadow, hideMen }) => {
      const lights = window.vrPokerWorld?.lights;
      if (!lights) throw new Error("window.vrPokerWorld.lights missing on page");
      const group = lights.group;
      const named = (name) => group.children.find((o) => o.name === name);
      const lamp = lights.lamp;
      const wide = named("world.light.lamp-wide");
      const bounce = named("world.light.lamp-bounce");

      // Record original intensities once so repeated calls (lampOut / restore) are exact.
      if (!window.__pass4OrigLights) {
        window.__pass4OrigLights = {
          lampIntensity: lamp.intensity,
          lampAngle: lamp.angle,
          lampPenumbra: lamp.penumbra,
          wideIntensity: wide ? wide.intensity : 0,
          bounceIntensity: bounce ? bounce.intensity : 0,
        };
      }
      const orig = window.__pass4OrigLights;

      // Hook onBeforeRender once so per-frame light updates preserve carried settings.
      let rootScene = group;
      while (rootScene.parent) rootScene = rootScene.parent;

      window.__pass4LightState = { cfg, lampOut, lampCastShadow, orig };
      if (!window.__pass4Hooked) {
        const prevBefore = rootScene.onBeforeRender;
        rootScene.onBeforeRender = function (...args) {
          const r = prevBefore ? prevBefore.apply(this, args) : undefined;
          const st = window.__pass4LightState;
          if (st) {
            lamp.angle = (st.cfg.spotAngleDeg * Math.PI) / 180;
            lamp.penumbra = st.cfg.spotSoftness;
            lamp.castShadow = st.lampCastShadow;
            if (st.lampOut) {
              lamp.intensity = 0;
              if (wide) wide.intensity = 0;
              if (bounce) bounce.intensity = 0;
            } else {
              lamp.intensity = st.orig.lampIntensity * st.cfg.spotScale;
              if (wide) wide.intensity = st.orig.wideIntensity * st.cfg.wideScale;
              if (bounce) bounce.intensity = st.orig.bounceIntensity * st.cfg.bounceScale;
            }
          }
          return r;
        };
        window.__pass4Hooked = true;
      }

      // Apply immediately as well.
      lamp.angle = (cfg.spotAngleDeg * Math.PI) / 180;
      lamp.penumbra = cfg.spotSoftness;
      lamp.castShadow = lampCastShadow;
      if (lampOut) {
        lamp.intensity = 0;
        if (wide) wide.intensity = 0;
        if (bounce) bounce.intensity = 0;
      } else {
        lamp.intensity = orig.lampIntensity * cfg.spotScale;
        if (wide) wide.intensity = orig.wideIntensity * cfg.wideScale;
        if (bounce) bounce.intensity = orig.bounceIntensity * cfg.bounceScale;
      }

      if (hideMen) {
        const hidePrefixes = ["sal", "vince", "donnie", "hands", "player_hands", "left.", "right."];
        rootScene.traverse((o) => {
          if (o.name && hidePrefixes.some((p) => o.name.toLowerCase().startsWith(p))) {
            o.visible = false;
          }
        });
      }

      return {
        lampIntensity: lamp.intensity,
        lampAngleDeg: (lamp.angle * 180) / Math.PI,
        lampPenumbra: lamp.penumbra,
        lampCastShadow: lamp.castShadow,
        wideIntensity: wide ? wide.intensity : null,
        bounceIntensity: bounce ? bounce.intensity : null,
      };
    },
    { cfg: CARRIED_LIGHT, lampOut, lampCastShadow, hideMen },
  );

/** Saves a PNG from vrPoker.still(...) after setting free camera (or named view). */
const shoot = async (page, filename, camera = null) => {
  const dataUrl = await page.evaluate((cam) => {
    if (cam) {
      window.vrPoker.setCamera(cam.place, cam.aim, cam.fov);
      return window.vrPoker.still("eyes");
    }
    window.vrPoker.setCamera(null);
    return window.vrPoker.still("from_seat");
  }, camera);
  const outPath = resolve(RAW_DIR, filename);
  writeFileSync(outPath, pngOf(dataUrl));
  const stats = await page.evaluate(() => window.vrPoker.stats());
  console.log(`  [shot] ${filename}  calls=${stats.calls} tris=${stats.triangles}`);
  return stats;
};

const run = async () => {
  console.log("Opening game page (tier=film, preset=hand.showdown, diagnostic=none)...");
  const { page, close } = await openPage({
    width: 1280,
    height: 720,
    tier: "film",
    seed: 1,
    query: { preset: "hand.showdown", diagnostic: "none" },
  });

  try {
    await page.evaluate(async () => {
      await window.vrPoker.ready;
      window.vrPoker.setDiagnostic("none");
      // Step into showdown and trigger "show" so the HUD prompt clears and cards flip face-up alongside plum backs!
      window.vrPoker.step(5);
      window.vrPoker.press('move:{"do":"show"}');
      window.vrPoker.step(45);
      // Warm-up 1 draw so src/world/lights.ts sets live lamp/wide/bounce intensities.
      window.vrPoker.still("from_seat");
    });

    // Verify table GLBs loaded (NOT stand-ins!)
    const sceneAudit = await page.evaluate(() => {
      let top = window.vrPokerWorld.lights.group;
      while (top.parent) top = top.parent;
      let tableRootName = null;
      const meshNames = [];
      top.traverse((o) => {
        if (o.name === "table" || o.name === "table (stand-ins)") tableRootName = o.name;
        if (o.isMesh && o.name) meshNames.push(o.name);
      });
      return { tableRootName, meshCount: meshNames.length, sampleMeshes: meshNames.slice(0, 40) };
    });
    console.log("Scene audit:", JSON.stringify(sceneAudit));
    if (sceneAudit.tableRootName !== "table") {
      throw new Error(`Expected GLB table root "table", got "${sceneAudit.tableRootName}"!`);
    }

    const lightState = await applyCarriedLight(page, { lampOut: false, lampCastShadow: true, hideMen: true });
    console.log("Applied carried table light (M144 pt 2):", JSON.stringify(lightState));

    const meta = {
      renderer: {
        file: "src/scenes/table/draw.ts",
        function: "buildTable",
        sceneModule: "src/scenes/table/index.ts",
        diagnostic: "none",
      },
      carriedLight: lightState,
      shots: {},
    };

    // 1. V1 seated view (from_seat, film tier)
    meta.shots.raw_table_from_seat_film = await shoot(page, "raw_table_from_seat_film.png", {
      place: [0, 1.26, 0.90],
      aim: [0, 0.74, -0.08],
      fov: 48,
    });

    // 2. Overhead T view (from_above, film tier — just below lamp shade so tabletop is unobstructed)
    meta.shots.raw_table_from_above_film = await shoot(page, "raw_table_from_above_film.png", {
      place: [0, 1.52, 0.06],
      aim: [0, 0.74, 0],
      fov: 76,
    });

    // 3. Lamp-OUT shot (same seated view, proving whiskey is dark as glass & zero emissive, M145 pt 4)
    await applyCarriedLight(page, { lampOut: true, lampCastShadow: true, hideMen: true });
    meta.shots.raw_table_lamp_out_film = await shoot(page, "raw_table_lamp_out_film.png", {
      place: [0, 1.26, 0.90],
      aim: [0, 0.74, -0.08],
      fov: 48,
    });

    // Restore carried light
    await applyCarriedLight(page, { lampOut: false, lampCastShadow: true, hideMen: true });

    // Query actual prop positions from world.things so every close-up frames the real props cleanly!
    const propPositions = await page.evaluate(() => {
      // Inspect instanced meshes & named meshes to find exact world positions of props
      let top = window.vrPokerWorld.lights.group;
      while (top.parent) top = top.parent;
      const out = {};
      top.traverse((o) => {
        if (o.isInstancedMesh && o.userData?.rows && o.userData?.place) {
          for (let i = 0; i < o.count; i++) {
            const id = o.userData.rows[i];
            const mat = o.userData.place(i);
            if (id && mat) out[id] = [mat[12], mat[13], mat[14]];
          }
        } else if (o.name && (o.name.includes("beer_case") || o.name.includes("ranking"))) {
          out[o.name] = [o.position.x, o.position.y, o.position.z];
        }
      });
      return out;
    });
    meta.propPositionsSample = Object.fromEntries(Object.entries(propPositions).slice(0, 35));

    // Find specific prop coordinates for crisp framing
    const findPos = (prefix, fallback) => {
      const key = Object.keys(propPositions).find((k) => k.startsWith(prefix));
      return key ? propPositions[key] : fallback;
    };

    const pBottle = findPos("bottle.whiskey", [0.06, 0.88, -0.10]);
    const pLighter = findPos("lighter", [0.42, 0.81, 0.25]);
    const pAshtray = findPos("ashtray", [-0.14, 0.76, -0.12]);
    const pKeys = findPos("keys", [-0.34, 0.75, 0.24]);
    const pDice = findPos("dice", [0.22, 0.75, 0.26]);
    const pSideTable = findPos("cigar_box", [0.92, 0.70, -0.25]);
    const pCrate = findPos("beer_case", [-0.96, 0.56, -0.15]);

    console.log("Key prop positions:", JSON.stringify({ pBottle, pLighter, pAshtray, pKeys, pDice, pSideTable, pCrate }));

    // 4. Close-up: whiskey glasses, bottle (2/5 full, mop label, OLD PAIL), lighter on rail
    const pGlassNear = findPos("glass.You", [0.27, 0.78, 0.27]);
    meta.shots.raw_close_glasses_bottle_lighter = await shoot(page, "raw_close_glasses_bottle_lighter.png", {
      place: [pGlassNear[0] + 0.16, 0.96, pGlassNear[2] + 0.44],
      aim: [(pGlassNear[0] + pBottle[0]) * 0.5, 0.80, (pGlassNear[2] + pBottle[2]) * 0.5],
      fov: 36,
    });

    // 5. M146 pt 10 experimental verification: exact same shot with lighter / lamp castShadow OFF
    await applyCarriedLight(page, { lampOut: false, lampCastShadow: false, hideMen: true });
    meta.shots.raw_close_lighter_noshadow = await shoot(page, "raw_close_lighter_noshadow.png", {
      place: [pGlassNear[0] + 0.16, 0.96, pGlassNear[2] + 0.44],
      aim: [(pGlassNear[0] + pBottle[0]) * 0.5, 0.80, (pGlassNear[2] + pBottle[2]) * 0.5],
      fov: 36,
    });
    await applyCarriedLight(page, { lampOut: false, lampCastShadow: true, hideMen: true });

    // 6. Close-up: whiskey glass in front of darker rail/background (for transparency <=25L gate!)
    meta.shots.raw_close_glass_over_dark = await shoot(page, "raw_close_glass_over_dark.png", {
      place: [pGlassNear[0] - 0.18, 0.82, pGlassNear[2] + 0.22],
      aim: [pGlassNear[0], 0.785, pGlassNear[2]],
      fov: 28,
    });

    // 7. Close-up: cards (dealt face-up showdown cards + plum diagonal lattice backs)
    meta.shots.raw_close_cards_backs_and_faces = await shoot(page, "raw_close_cards_backs_and_faces.png", {
      place: [0.02, 1.06, 0.64],
      aim: [0.02, 0.745, 0.06],
      fov: 44,
    });

    // 8. Close-up: banded $20 bills & rolled $20s
    const pStack = findPos("stack", [0.16, 0.75, 0.34]);
    meta.shots.raw_close_bills_and_roll = await shoot(page, "raw_close_bills_and_roll.png", {
      place: [pStack[0] + 0.04, 0.98, pStack[2] + 0.24],
      aim: [pStack[0], 0.75, pStack[2]],
      fov: 30,
    });

    // 9. Close-up: plain 1980s metal keys, ivory dice, clear glass ashtray with ash & butts
    meta.shots.raw_close_keys_dice_ashtray = await shoot(page, "raw_close_keys_dice_ashtray.png", {
      place: [(pKeys[0] + pAshtray[0]) * 0.5 - 0.05, 1.04, (pKeys[2] + pAshtray[2]) * 0.5 + 0.36],
      aim: [(pKeys[0] + pAshtray[0]) * 0.5, 0.755, (pKeys[2] + pAshtray[2]) * 0.5],
      fov: 36,
    });

    // 10. Side table (V2 framing: open cigar box + cigars, plain tan matchbook, flat steel cutter, peanut bowl + peanuts)
    meta.shots.raw_side_table_V2 = await shoot(page, "raw_side_table_V2.png", {
      place: [pSideTable[0] - 0.58, 1.04, pSideTable[2] + 0.56],
      aim: [pSideTable[0] + 0.04, 0.68, pSideTable[2] + 0.04],
      fov: 38,
    });

    // 11. Side crate (V3 framing: kraft 6-pack with star-in-ring + 6 brown bottles, single beer bottle, steel opener, gold caps)
    meta.shots.raw_side_crate_V3 = await shoot(page, "raw_side_crate_V3.png", {
      place: [pCrate[0] + 0.56, 0.94, pCrate[2] + 0.48],
      aim: [pCrate[0] + 0.08, 0.50, pCrate[2] + 0.04],
      fov: 46,
    });

    // 12. Switch to ROUGH tier and measure rough-tier render + glass/whiskey cost (M145 pt 4)!
    console.log("Switching to tier=rough to capture rough render and measure glass/whiskey cost...");
    await page.evaluate(async () => {
      await window.vrPoker.setTier("rough");
      window.vrPoker.setDiagnostic("none");
    });
    await applyCarriedLight(page, { lampOut: false, lampCastShadow: true, hideMen: true });

    meta.shots.raw_table_from_seat_rough = await shoot(page, "raw_table_from_seat_rough.png", {
      place: [0, 1.26, 0.90],
      aim: [0, 0.74, -0.08],
      fov: 48,
    });

    // Measure rough-tier cost of glass & whiskey (toggle glass/whiskey_bottle/ashtray/liquid visibility)
    const roughCost = await page.evaluate(() => {
      let top = window.vrPokerWorld.lights.group;
      while (top.parent) top = top.parent;
      const glassMeshes = [];
      const liquidMeshes = [];
      top.traverse((o) => {
        if (!o.isMesh) return;
        if (o.name === "every glass" || o.name === "every whiskey_bottle" || o.name === "every ashtray") glassMeshes.push(o);
        if (o.name === "every liquid") liquidMeshes.push(o);
      });

      const timeRender = (n = 5) => {
        // Warm up 1 frame
        window.vrPoker.still("eyes");
        const t0 = performance.now();
        for (let i = 0; i < n; i++) window.vrPoker.still("eyes");
        const dt = (performance.now() - t0) / n;
        const s = window.vrPoker.stats();
        return { msPerFrame: Number(dt.toFixed(2)), calls: s.calls, triangles: s.triangles };
      };

      const withAll = timeRender(5);
      for (const m of [...glassMeshes, ...liquidMeshes]) m.visible = false;
      const withoutGlassAndWhiskey = timeRender(5);
      for (const m of [...glassMeshes, ...liquidMeshes]) m.visible = true;

      return {
        withAll,
        withoutGlassAndWhiskey,
        glassAndWhiskeyDelta: {
          calls: withAll.calls - withoutGlassAndWhiskey.calls,
          triangles: withAll.triangles - withoutGlassAndWhiskey.triangles,
          msPerFrame: Number((withAll.msPerFrame - withoutGlassAndWhiskey.msPerFrame).toFixed(2)),
        },
        extraRenderPasses: 0,
        note: "Single-pass alpha blending (no KHR_materials_transmission / no extra transmission pass).",
      };
    });
    meta.roughTierGlassWhiskeyCost = roughCost;
    console.log("Rough-tier glass & whiskey cost:", JSON.stringify(roughCost));

    writeFileSync(resolve(OUT_DIR, "run_meta.json"), JSON.stringify(meta, null, 2));
    console.log("Saved run_meta.json and all 12 raw PNGs to", RAW_DIR);
  } finally {
    await close();
  }
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

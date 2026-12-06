// Table & Props Pass 13 bench renderer — Clean-Commit Visual Proof of Pass 10
// `lighter` & `money.You` Rail-Clearance Nudges + Pass 12 Physics Verification.
//
// Renders directly through the game's src/scenes/table/draw.ts (buildTable) loading
// table.{film,rough}.glb and table_props.{film,rough}.glb with ZERO material overrides
// and ZERO light/grade overrides on normal shots: takes main's Join 37 light rig,
// table lock, and G3 working grade directly from config/look.json.
// Captions OFF (setCaptions(false)), diagnostic OFF ("none").
//
// Run from repo root:
//   node pipeline/look/bench/table_pass13_rail_clearance/render_pass13.mjs

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf } from "../../../../tools/lib/page.mjs";
import { at } from "../../../../tools/lib/paths.mjs";

const OUT_DIR = at("pipeline", "look", "bench", "table_pass13_rail_clearance");
const RAW_DIR = resolve(OUT_DIR, "raw");
mkdirSync(RAW_DIR, { recursive: true });

const lookCfg = JSON.parse(readFileSync(at("config", "look.json"), "utf8"));

/**
 * Controls diagnostic light toggles (lampOut) and hides men/hands for clean
 * table/prop framing. When lampOut=false, leaves ALL scene lights and grade
 * 100% untouched from main's config/look.json.
 */
const applyLightMode = async (
  page,
  { lampOut = false, hideMen = true } = {},
) =>
  page.evaluate(
    ({ lampOut, hideMen }) => {
      const lights = window.vrPokerWorld?.lights;
      if (!lights) throw new Error("window.vrPokerWorld.lights missing on page");
      const group = lights.group;
      const named = (name) => group.children.find((o) => o.name === name);
      const lamp = lights.lamp;
      const wide = named("world.light.lamp-wide");
      const bounce = named("world.light.lamp-bounce");
      const neon = lights.neon || named("world.light.neon");
      const fill = named("world.light.fill");
      const menSpots = group.children.filter((o) => o.name && o.name.startsWith("world.light.man-"));

      let rootScene = group;
      while (rootScene.parent) rootScene = rootScene.parent;

      const applyNow = (st) => {
        if (st.lampOut) {
          lamp.intensity = 0;
          lamp.castShadow = false;
          if (wide) wide.intensity = 0;
          if (bounce) bounce.intensity = 0;
          for (const s of menSpots) s.intensity = 0;
        }
      };

      rootScene.userData.__pass13LightState = { lampOut };
      if (!rootScene.userData.__pass13Hooked) {
        const prevBefore = rootScene.onBeforeRender;
        rootScene.onBeforeRender = function (...args) {
          const r = prevBefore ? prevBefore.apply(this, args) : undefined;
          const st = rootScene.userData.__pass13LightState;
          if (st) applyNow(st);
          return r;
        };
        rootScene.userData.__pass13Hooked = true;
      }
      applyNow(rootScene.userData.__pass13LightState);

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
        neonIntensity: neon ? neon.intensity : null,
        wideIntensity: wide ? wide.intensity : null,
        bounceIntensity: bounce ? bounce.intensity : null,
        fillIntensity: fill ? fill.intensity : null,
        menSpotsCount: menSpots.length,
        lampOut,
      };
    },
    { lampOut, hideMen },
  );

const shootView = async (page, filename, viewName) => {
  const dataUrl = await page.evaluate((vn) => {
    window.vrPoker.setCaptions(false);
    window.vrPoker.setCamera(null);
    return window.vrPoker.still(vn);
  }, viewName);
  const outPath = resolve(RAW_DIR, filename);
  writeFileSync(outPath, pngOf(dataUrl));
  const stats = await page.evaluate(() => window.vrPoker.stats());
  console.log(`  [view:${viewName}] ${filename}  calls=${stats.calls} tris=${stats.triangles}`);
  return stats;
};

const shootCam = async (page, filename, cam) => {
  const dataUrl = await page.evaluate((c) => {
    window.vrPoker.setCaptions(false);
    window.vrPoker.setCamera(c.place, c.aim, c.fov);
    return window.vrPoker.still("eyes");
  }, cam);
  const outPath = resolve(RAW_DIR, filename);
  writeFileSync(outPath, pngOf(dataUrl));
  const stats = await page.evaluate(() => window.vrPoker.stats());
  console.log(`  [cam] ${filename}  calls=${stats.calls} tris=${stats.triangles}`);
  return stats;
};

const run = async () => {
  const metaPath = resolve(OUT_DIR, "run_meta.json");
  const prevMeta = process.argv.includes("--part2-only") || process.argv.includes("--part1-only")
    ? JSON.parse(readFileSync(metaPath, "utf8"))
    : null;
  const meta = prevMeta || {
    pass: "Pass 13 — Clean-Commit Visual Proof of Pass 10 Rail-Clearance Nudges + Pass 12 Physics Verification",
    renderer: {
      file: "src/scenes/table/draw.ts",
      function: "buildTable",
      sceneModule: "src/scenes/table/index.ts",
      diagnostic: "none",
      captions: false,
      lightSource: "config/look.json (main Join 37 — zero light/grade overrides)",
    },
    mainConfigLook: {
      grade: lookCfg.grade,
      lampLiveAngleDegrees: lookCfg.lightGroups.lamp.liveAngleDegrees,
      lampLiveSoftness: lookCfg.lightGroups.lamp.liveSoftness,
      lampLiveScale: lookCfg.lightGroups.lamp.liveScale,
      lampBounceStrength: lookCfg.lightGroups.lamp.bounce.strength,
      lampWideStrength: lookCfg.lightGroups.lamp.wide.strength,
      neonBaked: lookCfg.lightGroups.neon.baked,
    },
    shots: {},
  };

  // =========================================================================
  // PART 1: 2720x1530 room.v1 film, lamp-out, table.top film, and room.v1 rough
  // =========================================================================
  if (!process.argv.includes("--part2-only")) {
    console.log("Part 1: Opening 2720x1530 (preset=hand.before-draw, seed=1987)...");
    const { page, close } = await openPage({
      width: 2720,
      height: 1530,
      tier: "film",
      seed: 1987,
      query: { preset: "hand.before-draw", diagnostic: "none" },
    });
    try {
      await page.evaluate(async () => {
        await window.vrPoker.ready;
        window.vrPoker.setDiagnostic("none");
        window.vrPoker.setCaptions(false);
        window.vrPoker.step(33);
        window.vrPoker.still("room.v1");
      });

      const audit = await page.evaluate(() => {
        let top = window.vrPokerWorld.lights.group;
        while (top.parent) top = top.parent;
        let tableRoot = null;
        top.traverse((o) => {
          if (o.name === "table" || o.name === "table (stand-ins)") tableRoot = o.name;
        });
        return { tableRoot };
      });
      if (audit.tableRoot !== "table") {
        throw new Error(`Expected GLB table root "table", got "${audit.tableRoot}"`);
      }

      meta.mainLightFilm = await applyLightMode(page, { lampOut: false, hideMen: true });
      meta.shots.room_v1_film = await shootView(page, "room_v1_film_2720x1530.png", "room.v1");
      meta.shots.table_top_film = await shootView(page, "table_top_film_2720x1530.png", "table.top");

      // Lamp-out gate (?lamp=0): zero-emissive whiskey dark
      meta.mainLightLampOut = await applyLightMode(page, { lampOut: true, hideMen: true });
      meta.shots.room_v1_film_lamp_out = await shootView(page, "room_v1_film_lamp_out_2720x1530.png", "room.v1");

      // Switch to rough tier (uses main config/look.json directly)
      await page.evaluate(async () => {
        await window.vrPoker.setTier("rough");
        window.vrPoker.setDiagnostic("none");
        window.vrPoker.setCaptions(false);
        window.vrPoker.still("room.v1");
      });
      meta.mainLightRough = await applyLightMode(page, { lampOut: false, hideMen: true });
      meta.shots.room_v1_rough = await shootView(page, "room_v1_rough_2720x1530.png", "room.v1");
    } finally {
      await close();
    }
  }

  // =========================================================================
  // PART 2: 1280x720 2x close-ups of `lighter` and `money.You` (rail clearance)
  // =========================================================================
  if (!process.argv.includes("--part1-only")) {
    console.log("Part 2: Opening 1280x720 film (preset=hand.showdown, seed=1) for 2x clearance close-ups...");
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
        window.vrPoker.setCaptions(false);
        window.vrPoker.step(5);
        window.vrPoker.press('move:{"do":"show"}');
        window.vrPoker.step(45);
        window.vrPoker.still("room.v1");
      });

      await applyLightMode(page, { lampOut: false, hideMen: true });

      // Gather exact live prop world positions
      const propPos = await page.evaluate(() => {
        let top = window.vrPokerWorld.lights.group;
        while (top.parent) top = top.parent;
        const out = {};
        top.traverse((o) => {
          if (o.isInstancedMesh && o.userData?.rows && o.userData?.place) {
            for (let i = 0; i < o.count; i++) {
              const id = o.userData.rows[i];
              const m = o.userData.place(i);
              if (id && m) out[id] = [m[12], m[13], m[14]];
            }
          } else if (o.name && (o.name.includes("ashtray") || o.name.includes("lighter"))) {
            const p = o.position;
            if (p && (p.x !== 0 || p.y !== 0 || p.z !== 0)) out[o.name] = [p.x, p.y, p.z];
          }
        });
        return out;
      });
      meta.propPositions = propPos;

      const findP = (prefix, fb) => {
        const k = Object.keys(propPos).find((x) => x.startsWith(prefix));
        return k ? propPos[k] : fb;
      };

      const pLighter = propPos["lighter"] || findP("lighter", [0.408, 0.775, 0.264]);
      const pStack0 = propPos["stack.You.0"] || [-0.32, 0.743, 0.298];
      const pStack1 = propPos["stack.You.1"] || [-0.27, 0.743, 0.344];
      const pRoll = propPos["roll.You.0"] || [-0.172, 0.767, 0.292];

      // 2x angled close-up of `lighter` showing open Zippo lid clear of `table.rail`
      meta.shots.close_lighter_rail = await shootCam(page, "close_lighter_rail.png", {
        place: [pLighter[0] - 0.14, 0.90, pLighter[2] + 0.14],
        aim: [pLighter[0] + 0.02, 0.755, pLighter[2] + 0.01],
        fov: 28,
      });

      // 2x high-angle overhead close-up of `lighter` + `table.rail` seam
      meta.shots.close_lighter_top = await shootCam(page, "close_lighter_top.png", {
        place: [pLighter[0] - 0.03, 1.02, pLighter[2] + 0.06],
        aim: [pLighter[0] + 0.02, 0.745, pLighter[2] + 0.01],
        fov: 26,
      });

      // 2x angled close-up of `money.You` (both stacks + roll + rail + ashtray + player cards)
      const moneyMidX = (pStack0[0] + pStack1[0] + pRoll[0]) / 3;
      const moneyMidZ = (pStack0[2] + pStack1[2] + pRoll[2]) / 3;
      meta.shots.close_money_you_rail = await shootCam(page, "close_money_you_rail.png", {
        place: [moneyMidX + 0.08, 1.06, moneyMidZ + 0.42],
        aim: [moneyMidX + 0.01, 0.745, moneyMidZ - 0.02],
        fov: 38,
      });

      // 2x high-angle overhead close-up of `money.You` showing clearance from rail, ashtray, and cards
      meta.shots.close_money_you_top = await shootCam(page, "close_money_you_top.png", {
        place: [moneyMidX + 0.03, 1.24, moneyMidZ + 0.12],
        aim: [moneyMidX + 0.02, 0.745, moneyMidZ - 0.02],
        fov: 38,
      });
    } finally {
      await close();
    }
  }

  writeFileSync(resolve(OUT_DIR, "run_meta.json"), JSON.stringify(meta, null, 2) + "\n");
  console.log("Saved run_meta.json and all Pass 13 raw PNGs to", RAW_DIR);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

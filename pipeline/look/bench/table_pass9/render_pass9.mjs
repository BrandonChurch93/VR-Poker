// Table & Props Pass 9 bench renderer.
// Renders directly through the game's src/scenes/table/draw.ts (buildTable) loading the
// built table.{film,rough}.glb and table_props.{film,rough}.glb files with ZERO material
// overrides and ZERO light/grade overrides on normal shots: takes main's Join 37 (e215785a)
// approved light rig, table lock, and G3 working grade [1.13, 0.93, 0.93] directly from
// config/look.json. Captions OFF (setCaptions(false)), diagnostic OFF ("none").
//
// Run from repo root:
//   node pipeline/look/bench/table_pass9/render_pass9.mjs

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf } from "../../../../tools/lib/page.mjs";
import { at } from "../../../../tools/lib/paths.mjs";

const OUT_DIR = at("pipeline", "look", "bench", "table_pass9");
const RAW_DIR = resolve(OUT_DIR, "raw");
mkdirSync(RAW_DIR, { recursive: true });

const lookCfg = JSON.parse(readFileSync(at("config", "look.json"), "utf8"));

/** Single plain bench light for side-prop form & print close-ups ONLY (M153 Section 5). */
const PLAIN_BENCH_LIGHT = {
  type: "SpotLight (decay=0) + HemisphereLight fill",
  dirColor: "#fff6e8",
  dirIntensity: 2.6,
  dirPosition: [1.2, 2.2, 1.8],
  hemiSky: "#ffffff",
  hemiGround: "#666666",
  hemiIntensity: 0.65,
};

/**
 * Controls diagnostic light toggles (lampOut, neonOff, plainBench) and hides men/hands for
 * clean table/prop framing. When lampOut=false, neonOff=false, plainBench=false, leaves ALL
 * scene lights and grade 100% untouched from main's config/look.json.
 */
const applyLightMode = async (
  page,
  { lampOut = false, neonOff = false, plainBench = false, hideMen = true } = {},
) =>
  page.evaluate(
    ({ benchCfg, lampOut, neonOff, plainBench, hideMen }) => {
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

      // Lazy-create the single plain bench light rig inside this rootScene if requested
      let benchRig = rootScene.getObjectByName("__pass6_plain_bench_rig");
      if (plainBench && !benchRig) {
        const DirCtor = lamp.constructor;
        const HemiCtor = fill ? fill.constructor : bounce.constructor;
        benchRig = new group.constructor();
        benchRig.name = "__pass6_plain_bench_rig";
        const key = new DirCtor(benchCfg.dirColor, benchCfg.dirIntensity, 0, Math.PI * 0.48, 0.25, 0);
        key.position.set(...benchCfg.dirPosition);
        key.target.position.set(0.0, 0.60, 0.55);
        key.castShadow = false;
        const hemi = new HemiCtor(benchCfg.hemiSky, benchCfg.hemiGround, benchCfg.hemiIntensity);
        benchRig.add(key, key.target, hemi);
        rootScene.add(benchRig);
      }

      const applyNow = (st) => {
        if (benchRig) benchRig.visible = !!st.plainBench;
        if (st.plainBench) {
          lamp.intensity = 0;
          if (wide) wide.intensity = 0;
          if (bounce) bounce.intensity = 0;
          if (neon) neon.intensity = 0;
          if (fill) fill.intensity = 0;
          for (const s of menSpots) s.intensity = 0;
          return;
        }
        if (st.lampOut) {
          lamp.intensity = 0;
          lamp.castShadow = false;
          if (wide) wide.intensity = 0;
          if (bounce) bounce.intensity = 0;
          for (const s of menSpots) s.intensity = 0;
        }
        if (st.neonOff && neon) {
          neon.intensity = 0;
        }
      };

      rootScene.userData.__pass6LightState = { lampOut, neonOff, plainBench };
      if (!rootScene.userData.__pass6Hooked) {
        const prevBefore = rootScene.onBeforeRender;
        rootScene.onBeforeRender = function (...args) {
          const r = prevBefore ? prevBefore.apply(this, args) : undefined;
          const st = rootScene.userData.__pass6LightState;
          if (st) applyNow(st);
          return r;
        };
        rootScene.userData.__pass6Hooked = true;
      }
      applyNow(rootScene.userData.__pass6LightState);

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
        neonOff,
        plainBench,
      };
    },
    { benchCfg: PLAIN_BENCH_LIGHT, lampOut, neonOff, plainBench, hideMen },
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
  const meta = {
    renderer: {
      file: "src/scenes/table/draw.ts",
      function: "buildTable",
      sceneModule: "src/scenes/table/index.ts",
      diagnostic: "none",
      captions: false,
      lightSource: "config/look.json (main Join 37 e215785a — zero light/grade overrides)",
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
    plainBenchLight: PLAIN_BENCH_LIGHT,
    shots: {},
  };

  // =========================================================================
  // PART 1: 2720x1530 room.v1 film, neon-off, lamp-out, and rough stills
  // =========================================================================
  if (!process.argv.includes("--part2-only")) {
    console.log("Part 1: Opening 2720x1530 room.v1 (preset=hand.before-draw, seed=1987)...");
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
      if (audit.tableRoot !== "table") throw new Error(`Expected GLB table root "table", got "${audit.tableRoot}"`);

      meta.mainLightFilm = await applyLightMode(page, { lampOut: false, neonOff: false, hideMen: true });
      meta.shots.room_v1_film = await shootView(page, "room_v1_film_2720x1530.png", "room.v1");

      // Neon-off diagnostic
      meta.mainLightNeonOff = await applyLightMode(page, { lampOut: false, neonOff: true, hideMen: true });
      meta.shots.room_v1_film_neon_off = await shootView(page, "room_v1_film_neon_off_2720x1530.png", "room.v1");

      // Lamp-out gate: zero-emissive whiskey <= 1.0 L* & no far-right pink ring
      meta.mainLightLampOut = await applyLightMode(page, { lampOut: true, neonOff: false, hideMen: true });
      meta.shots.room_v1_film_lamp_out = await shootView(page, "room_v1_film_lamp_out_2720x1530.png", "room.v1");

      // Switch to rough tier (uses main config/look.json directly)
      await page.evaluate(async () => {
        await window.vrPoker.setTier("rough");
        window.vrPoker.setDiagnostic("none");
        window.vrPoker.setCaptions(false);
        window.vrPoker.still("room.v1");
      });
      meta.mainLightRough = await applyLightMode(page, { lampOut: false, neonOff: false, hideMen: true });
      meta.shots.room_v1_rough = await shootView(page, "room_v1_rough_2720x1530.png", "room.v1");
    } finally {
      await close();
    }
  }

  // =========================================================================
  // PART 2: 1280x720 room.v2, room.v3, close-ups (main room light + plain bench light)
  // =========================================================================
  if (!process.argv.includes("--part1-only")) {
    console.log("Part 2: Opening 1280x720 film for room.v2/v3 & all prop/table close-ups...");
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

      await applyLightMode(page, { lampOut: false, neonOff: false, hideMen: true });

      // Side views V2 and V3
      meta.shots.room_v2_film = await shootView(page, "room_v2_film.png", "room.v2");
      meta.shots.room_v3_film = await shootView(page, "room_v3_film.png", "room.v3");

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
          } else if (o.name && (o.name.includes("ashtray") || o.name.includes("beer"))) {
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

      const pBottle = findP("whiskey_bottle", [0.328, 0.88, 0.199]);
      const pGlassYou = findP("glass.You", [0.27, 0.78, 0.27]);
      const pStack = findP("stack", [-0.30, 0.75, 0.28]);
      const pRoll = findP("roll", [-0.22, 0.77, 0.31]);
      const pLighter = findP("lighter", [0.18, 0.77, 0.29]);
      const pKeys = findP("keys", [-0.14, 0.745, 0.35]);
      const pDice = findP("die", [0.10, 0.75, 0.14]);
      const pAshtray = findP("ashtray", [-0.21, 0.755, 0.12]);
      const pCutter = findP("cigar_cutter", [0.64, 0.743, 0.74]);
      const pBowl = findP("peanut_bowl", [0.76, 0.765, 0.85]);
      const pCigarBox = findP("cigar_box", [0.58, 0.765, 0.88]);
      const pMatch = findP("matchbook", [0.55, 0.743, 0.68]);
      const pOpener = findP("bottle_opener", [-0.56, 0.453, 0.72]);
      const pCap = findP("cap", [-0.52, 0.453, 0.78]);

      // --- Side table, matchbook (lit + lamp-out), bowl & crate close-ups (main room light + G3) ---
      meta.shots.close_side_table = await shootCam(page, "close_side_table.png", {
        place: [0.40, 1.18, 1.24],
        aim: [0.70, 0.75, 0.80],
        fov: 42,
      });
      meta.shots.close_peanut_bowl = await shootCam(page, "close_peanut_bowl.png", {
        place: [pBowl[0] - 0.14, 0.94, pBowl[2] + 0.20],
        aim: [pBowl[0], 0.765, pBowl[2]],
        fov: 32,
      });
      meta.shots.close_matchbook = await shootCam(page, "close_matchbook.png", {
        place: [pMatch[0] - 0.032, 0.848, pMatch[2] + 0.098],
        aim: [pMatch[0], 0.744, pMatch[2]],
        fov: 24,
      });
      meta.shots.close_crate_top = await shootCam(page, "close_crate_top.png", {
        place: [-0.30, 0.88, 1.15],
        aim: [-0.66, 0.50, 0.80],
        fov: 42,
      });

      // Matchbook lamp-out zero-emissive verification (?lamp=0)
      await applyLightMode(page, { lampOut: true, neonOff: false, hideMen: true });
      meta.shots.close_matchbook_lamp_out = await shootCam(page, "close_matchbook_lamp_out.png", {
        place: [pMatch[0] - 0.032, 0.848, pMatch[2] + 0.098],
        aim: [pMatch[0], 0.744, pMatch[2]],
        fov: 24,
      });

      // --- Side things close under ONE plain bench light (for form & print ONLY, M153 Section 5) ---
      await applyLightMode(page, { plainBench: true, hideMen: true });
      meta.shots.bench_peanut_bowl = await shootCam(page, "bench_peanut_bowl.png", {
        place: [pBowl[0] - 0.14, 0.94, pBowl[2] + 0.20],
        aim: [pBowl[0], 0.765, pBowl[2]],
        fov: 32,
      });
      meta.shots.bench_cigar_box = await shootCam(page, "bench_cigar_box.png", {
        place: [pCigarBox[0] - 0.16, 1.02, pCigarBox[2] + 0.26],
        aim: [pCigarBox[0], 0.78, pCigarBox[2]],
        fov: 36,
      });
      meta.shots.bench_matchbook = await shootCam(page, "bench_matchbook.png", {
        place: [pMatch[0] - 0.032, 0.848, pMatch[2] + 0.098],
        aim: [pMatch[0], 0.744, pMatch[2]],
        fov: 24,
      });
      meta.shots.bench_side_table = await shootCam(page, "bench_side_table.png", {
        place: [0.40, 1.18, 1.24],
        aim: [0.70, 0.75, 0.80],
        fov: 42,
      });
      meta.shots.bench_beer_carrier = await shootCam(page, "bench_beer_carrier.png", {
        place: [-0.52, 0.74, 1.20],
        aim: [-0.74, 0.58, 0.84],
        fov: 36,
      });
      meta.shots.bench_crate_caps_opener = await shootCam(page, "bench_crate_caps_opener.png", {
        place: [-0.42, 0.66, 0.94],
        aim: [(pOpener[0] + pCap[0]) * 0.5, 0.455, (pOpener[2] + pCap[2]) * 0.5],
        fov: 32,
      });
    } finally {
      await close();
    }
  }

  writeFileSync(resolve(OUT_DIR, "run_meta.json"), JSON.stringify(meta, null, 2) + "\n");
  console.log("Saved run_meta.json and all Pass 9 raw PNGs to", RAW_DIR);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

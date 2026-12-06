// Table & Props Pass 5 (M153 / Call 244) bench renderer.
// Renders directly through the game's src/scenes/table/draw.ts (buildTable) loading the
// built table.{film,rough}.glb and table_props.{film,rough}.glb files with ZERO material
// overrides in this harness, captions OFF (setCaptions(false)), and diagnostic OFF ("none").
//
// Fixes M153 4(k) rough-tier brightness bug: hooks rootScene.onBeforeRender per rootScene
// instance (scene.userData.__pass5Hooked) instead of a global window flag, so when
// setTier("rough") swaps in a new rootScene via tierScenes.use("rough"), the carried table
// light (M144 pt 2) is properly applied to rough as well as film.
//
// Run from repo root:
//   node pipeline/look/bench/table_pass5/render_pass5.mjs

import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf } from "../../../../tools/lib/page.mjs";
import { at } from "../../../../tools/lib/paths.mjs";

const OUT_DIR = at("pipeline", "look", "bench", "table_pass5");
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

/** Single plain bench light for side-prop form & print close-ups ONLY (M153 Section 5). */
const PLAIN_BENCH_LIGHT = {
  type: "DirectionalLight + HemisphereLight fill",
  dirColor: "#fff6e8",
  dirIntensity: 2.6,
  dirPosition: [1.2, 2.2, 1.8],
  hemiSky: "#ffffff",
  hemiGround: "#666666",
  hemiIntensity: 0.65,
};

/**
 * Applies M144 pt 2 carried table light to the ACTIVE rootScene (per-scene hook so tier
 * switches to rough never lose carried light — fixes M153 4k).
 */
const applyLightMode = async (
  page,
  { lampOut = false, neonOff = false, plainBench = false, lampCastShadow = true, hideMen = true } = {},
) =>
  page.evaluate(
    ({ cfg, benchCfg, lampOut, neonOff, plainBench, lampCastShadow, hideMen }) => {
      const lights = window.vrPokerWorld?.lights;
      if (!lights) throw new Error("window.vrPokerWorld.lights missing on page");
      const group = lights.group;
      const named = (name) => group.children.find((o) => o.name === name);
      const lamp = lights.lamp;
      const wide = named("world.light.lamp-wide");
      const bounce = named("world.light.lamp-bounce");
      const neon = lights.neon || named("world.light.neon");
      const fill = named("world.light.fill");

      let rootScene = group;
      while (rootScene.parent) rootScene = rootScene.parent;

      if (!rootScene.userData.__pass5OrigLights) {
        rootScene.userData.__pass5OrigLights = {
          lampIntensity: lamp.intensity,
          lampAngle: lamp.angle,
          lampPenumbra: lamp.penumbra,
          wideIntensity: wide ? wide.intensity : 0,
          bounceIntensity: bounce ? bounce.intensity : 0,
          neonIntensity: neon ? neon.intensity : 0,
          fillIntensity: fill ? fill.intensity : 0,
        };
      }
      const orig = rootScene.userData.__pass5OrigLights;

      // Lazy-create the single plain bench light rig inside this rootScene if requested
      let benchRig = rootScene.getObjectByName("__pass5_plain_bench_rig");
      if (plainBench && !benchRig) {
        // Construct Three.js lights using the constructors of existing scene lights (no import needed)
        const DirCtor = lamp.constructor; // SpotLight works as clean key, or clone from hemi
        const HemiCtor = fill ? fill.constructor : bounce.constructor;
        benchRig = new group.constructor();
        benchRig.name = "__pass5_plain_bench_rig";
        // Wide soft key light from (1.2, 2.2, 1.8) aimed at table/side props (decay 0 = directional-like)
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
          return;
        }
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
        if (neon) neon.intensity = st.neonOff ? 0 : st.orig.neonIntensity;
        if (fill) fill.intensity = st.orig.fillIntensity;
      };

      rootScene.userData.__pass5LightState = { cfg, lampOut, neonOff, plainBench, lampCastShadow, orig };
      if (!rootScene.userData.__pass5Hooked) {
        const prevBefore = rootScene.onBeforeRender;
        rootScene.onBeforeRender = function (...args) {
          const r = prevBefore ? prevBefore.apply(this, args) : undefined;
          const st = rootScene.userData.__pass5LightState;
          if (st) applyNow(st);
          return r;
        };
        rootScene.userData.__pass5Hooked = true;
      }
      applyNow(rootScene.userData.__pass5LightState);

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
        plainBench,
      };
    },
    { cfg: CARRIED_LIGHT, benchCfg: PLAIN_BENCH_LIGHT, lampOut, neonOff, plainBench, lampCastShadow, hideMen },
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
    },
    carriedLight: CARRIED_LIGHT,
    plainBenchLight: PLAIN_BENCH_LIGHT,
    shots: {},
  };

  // =========================================================================
  // PART 1: 2720x1530 room.v1 film, neon-off, lamp-out, and rough stills
  // (matches call242_light/measure.py SEAT_BOXES on 2720x1530 room.v1!)
  // =========================================================================
  if (!process.argv.includes("--part2-only")) {
  console.log("Part 1: Opening 2720x1530 room.v1 (preset=hand.before-draw, seed=1987)...");
  {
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

      meta.carriedLightFilm = await applyLightMode(page, { lampOut: false, neonOff: false, hideMen: true });
      meta.shots.room_v1_film = await shootView(page, "room_v1_film_2720x1530.png", "room.v1");

      // 4(d) diagnostic: exact same room.v1 film frame with pink neon OFF
      meta.carriedLightNeonOff = await applyLightMode(page, { lampOut: false, neonOff: true, hideMen: true });
      meta.shots.room_v1_film_neon_off = await shootView(page, "room_v1_film_neon_off_2720x1530.png", "room.v1");

      // Lamp-out gate: zero-emissive whiskey <= 1.0 L* & no far-right pink ring
      await applyLightMode(page, { lampOut: true, neonOff: false, hideMen: true });
      meta.shots.room_v1_film_lamp_out = await shootView(page, "room_v1_film_lamp_out_2720x1530.png", "room.v1");

      // 4(k): Switch to rough tier, draw once to initialize default lights from config/look.json,
      // then re-hook carried light on the NEW rough rootScene!
      await page.evaluate(async () => {
        await window.vrPoker.setTier("rough");
        window.vrPoker.setDiagnostic("none");
        window.vrPoker.setCaptions(false);
        window.vrPoker.still("room.v1");
      });
      meta.carriedLightRough = await applyLightMode(page, { lampOut: false, neonOff: false, hideMen: true });
      meta.shots.room_v1_rough = await shootView(page, "room_v1_rough_2720x1530.png", "room.v1");
    } finally {
      await close();
    }
  }
  }

  // =========================================================================
  // PART 2: 1280x720 room.v2, room.v3, close-ups (carried room light + plain bench light)
  // =========================================================================
  console.log("Part 2: Opening 1280x720 film for room.v2/v3 & all prop/table close-ups...");
  {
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
      const pGlassFar = findP("glass.Sal", [-0.24, 0.78, -0.25]);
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

      // --- Table & prop close-ups under carried room light ---
      meta.shots.close_whiskey_glass = await shootCam(page, "close_whiskey_glass.png", {
        place: [pGlassYou[0] - 0.04, 0.90, pGlassYou[2] + 0.22],
        aim: [pGlassYou[0], 0.78, pGlassYou[2]],
        fov: 30,
      });
      meta.shots.close_glass_over_dark = await shootCam(page, "close_glass_over_dark.png", {
        place: [pGlassYou[0] - 0.18, 0.82, pGlassYou[2] + 0.22],
        aim: [pGlassYou[0], 0.785, pGlassYou[2]],
        fov: 28,
      });
      meta.shots.close_whiskey_bottle = await shootCam(page, "close_whiskey_bottle.png", {
        place: [pBottle[0] + 0.02, 0.95, pBottle[2] + 0.42],
        aim: [pBottle[0], 0.86, pBottle[2]],
        fov: 36,
      });
      meta.shots.close_ashtray = await shootCam(page, "close_ashtray.png", {
        place: [pAshtray[0] + 0.02, 0.93, pAshtray[2] + 0.22],
        aim: [pAshtray[0], 0.755, pAshtray[2]],
        fov: 32,
      });
      meta.shots.close_lighter = await shootCam(page, "close_lighter.png", {
        place: [pLighter[0] + 0.04, 0.87, pLighter[2] + 0.18],
        aim: [pLighter[0], 0.77, pLighter[2]],
        fov: 28,
      });
      meta.shots.close_keys = await shootCam(page, "close_keys.png", {
        place: [pKeys[0] + 0.01, 0.90, pKeys[2] + 0.12],
        aim: [pKeys[0], 0.745, pKeys[2]],
        fov: 30,
      });
      meta.shots.close_stack = await shootCam(page, "close_stack.png", {
        place: [pStack[0] + 0.02, 1.06, pStack[2] + 0.26],
        aim: [pStack[0], 0.748, pStack[2]],
        fov: 18,
      });
      meta.shots.close_roll = await shootCam(page, "close_roll.png", {
        place: [pRoll[0] + 0.04, 0.98, pRoll[2] + 0.30],
        aim: [pRoll[0], 0.765, pRoll[2]],
        fov: 16,
      });
      meta.shots.close_dice = await shootCam(page, "close_dice.png", {
        place: [pDice[0] + 0.02, 0.85, pDice[2] + 0.12],
        aim: [pDice[0], 0.748, pDice[2]],
        fov: 24,
      });
      // Felt weave (4x), cigarette burn, and stitched betting line
      meta.shots.close_felt_burns_line = await shootCam(page, "close_felt_burns_line.png", {
        place: [0.06, 0.96, 0.24],
        aim: [0.06, 0.74, 0.06],
        fov: 30,
      });
      // Leather rail grain + radial seam + stitches
      meta.shots.close_rail_seam = await shootCam(page, "close_rail_seam.png", {
        place: [0.42, 0.98, 0.56],
        aim: [0.39, 0.74, 0.39],
        fov: 32,
      });
      // Far rail facing pink neon
      meta.shots.close_rail_far = await shootCam(page, "close_rail_far.png", {
        place: [0.0, 1.06, 0.20],
        aim: [0.0, 0.74, -0.55],
        fov: 38,
      });
      // Duct tape patch on left rail
      meta.shots.close_tape = await shootCam(page, "close_tape.png", {
        place: [-0.26, 0.96, 0.42],
        aim: [-0.46, 0.74, 0.24],
        fov: 34,
      });
      // Side table & side props under room light
      meta.shots.close_side_table = await shootCam(page, "close_side_table.png", {
        place: [0.40, 1.18, 1.24],
        aim: [0.70, 0.75, 0.80],
        fov: 42,
      });
      meta.shots.close_cigar_cutter = await shootCam(page, "close_cigar_cutter.png", {
        place: [pCutter[0] - 0.06, 0.90, pCutter[2] + 0.14],
        aim: [pCutter[0], 0.745, pCutter[2]],
        fov: 28,
      });
      meta.shots.close_peanut_bowl = await shootCam(page, "close_peanut_bowl.png", {
        place: [pBowl[0] - 0.14, 0.94, pBowl[2] + 0.20],
        aim: [pBowl[0], 0.765, pBowl[2]],
        fov: 32,
      });
      meta.shots.close_cigar_box = await shootCam(page, "close_cigar_box.png", {
        place: [pCigarBox[0] - 0.16, 1.02, pCigarBox[2] + 0.26],
        aim: [pCigarBox[0], 0.78, pCigarBox[2]],
        fov: 36,
      });
      meta.shots.close_matchbook = await shootCam(page, "close_matchbook.png", {
        place: [pMatch[0] - 0.04, 0.87, pMatch[2] + 0.12],
        aim: [pMatch[0], 0.744, pMatch[2]],
        fov: 26,
      });
      meta.shots.close_crate_top = await shootCam(page, "close_crate_top.png", {
        place: [-0.30, 0.88, 1.15],
        aim: [-0.66, 0.50, 0.80],
        fov: 42,
      });
      meta.shots.close_beer_carrier = await shootCam(page, "close_beer_carrier.png", {
        place: [-0.52, 0.74, 1.20],
        aim: [-0.74, 0.58, 0.84],
        fov: 36,
      });

      // Card faces (H3 & H5: A♠, K♥, K♣, 7♦) & card backs close-up via live InstancedMesh
      await page.evaluate(() => {
        let top = window.vrPokerWorld.lights.group;
        while (top.parent) top = top.parent;
        let cardsMesh = null;
        top.traverse((o) => {
          if (o.isInstancedMesh && o.name === "every card") cardsMesh = o;
        });
        if (!cardsMesh) throw new Error("every card InstancedMesh not found");
        const picks = [
          { idx: 51, x: -0.115, z: -0.23, yaw: 0.06, flip: false },
          { idx: 37, x: -0.045, z: -0.235, yaw: 0.02, flip: false },
          { idx: 11, x:  0.025, z: -0.235, yaw: -0.02, flip: false },
          { idx: 18, x:  0.095, z: -0.23, yaw: -0.06, flip: false },
          { idx: 51, x: -0.045, z: -0.12, yaw: 0.08, flip: true },
          { idx: 37, x:  0.045, z: -0.12, yaw: -0.08, flip: true },
        ];
        window.__pass5CardClose = { cardsMesh, picks, active: true };
        const prevBefore = top.onBeforeRender;
        top.onBeforeRender = function (...args) {
          const r = prevBefore ? prevBefore.apply(this, args) : undefined;
          const st = window.__pass5CardClose;
          if (st && st.active) {
            const uvAttr = st.cardsMesh.geometry.getAttribute("cardUvOffset");
            for (let i = 0; i < st.picks.length; i++) {
              const p = st.picks[i];
              const c = Math.cos(p.yaw);
              const s = Math.sin(p.yaw);
              const f = p.flip ? -1 : 1;
              const m = new Float32Array([
                c * f, 0, -s * f, 0,
                0, f, 0, 0,
                s, 0, c, 0,
                p.x, 0.747, p.z, 1,
              ]);
              st.cardsMesh.instanceMatrix.set(m, i * 16);
              const col = p.idx % 13;
              const row = Math.floor(p.idx / 13);
              uvAttr.setXY(i, col / 13, row / 4);
            }
            st.cardsMesh.instanceMatrix.needsUpdate = true;
            uvAttr.needsUpdate = true;
          }
          return r;
        };
      });
      meta.shots.close_card_faces = await shootCam(page, "close_card_faces.png", {
        place: [-0.01, 0.99, -0.14],
        aim: [-0.01, 0.747, -0.233],
        fov: 38,
      });
      meta.shots.close_card_backs = await shootCam(page, "close_card_backs.png", {
        place: [0.0, 0.96, -0.02],
        aim: [0.0, 0.747, -0.12],
        fov: 34,
      });
      await page.evaluate(() => {
        if (window.__pass5CardClose) window.__pass5CardClose.active = false;
      });

      // --- Side things close under ONE plain bench light (for form & print ONLY, M153 Section 5) ---
      await applyLightMode(page, { plainBench: true, hideMen: true });
      meta.shots.bench_cigar_cutter = await shootCam(page, "bench_cigar_cutter.png", {
        place: [pCutter[0] - 0.06, 0.90, pCutter[2] + 0.14],
        aim: [pCutter[0], 0.745, pCutter[2]],
        fov: 28,
      });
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
        place: [pMatch[0] - 0.04, 0.87, pMatch[2] + 0.12],
        aim: [pMatch[0], 0.744, pMatch[2]],
        fov: 26,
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
      meta.shots.bench_keys = await shootCam(page, "bench_keys.png", {
        place: [pKeys[0] + 0.01, 0.90, pKeys[2] + 0.12],
        aim: [pKeys[0], 0.745, pKeys[2]],
        fov: 30,
      });
    } finally {
      await close();
    }
  }

  writeFileSync(resolve(OUT_DIR, "run_meta.json"), JSON.stringify(meta, null, 2));
  console.log("Saved run_meta.json and all Pass 5 raw PNGs to", RAW_DIR);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

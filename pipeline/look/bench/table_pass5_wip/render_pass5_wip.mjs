// Renders Table & Props Pass 5 WIP (on top of 5c7c287e) directly through the game's own
// src/scenes/table/index.ts -> src/scenes/table/draw.ts (buildTable) loading the built
// table.{film,rough}.glb and table_props.{film,rough}.glb files.
//
// ZERO material values live in this script (M145 pt 3): every surface & prop material comes
// strictly from the built GLBs and src/scenes/table/draw.ts. Diagnostic is OFF ("none").
// Uses carried table light from M144 pt 2 (spot 38 deg, softness 0.22, intensity x0.43,
// wide 0, bounce x0.35) without modifying config/look.json.
//
// Run from repo root:
//   node pipeline/look/bench/table_pass5_wip/render_pass5_wip.mjs

import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf } from "../../../../tools/lib/page.mjs";
import { at } from "../../../../tools/lib/paths.mjs";

const OUT_DIR = at("pipeline", "look", "bench", "table_pass5_wip");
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

      if (!window.__pass5OrigLights) {
        window.__pass5OrigLights = {
          lampIntensity: lamp.intensity,
          lampAngle: lamp.angle,
          lampPenumbra: lamp.penumbra,
          wideIntensity: wide ? wide.intensity : 0,
          bounceIntensity: bounce ? bounce.intensity : 0,
        };
      }
      const orig = window.__pass5OrigLights;

      let rootScene = group;
      while (rootScene.parent) rootScene = rootScene.parent;

      window.__pass5LightState = { cfg, lampOut, lampCastShadow, orig };
      if (!window.__pass5Hooked) {
        const prevBefore = rootScene.onBeforeRender;
        rootScene.onBeforeRender = function (...args) {
          const r = prevBefore ? prevBefore.apply(this, args) : undefined;
          const st = window.__pass5LightState;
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
        window.__pass5Hooked = true;
      }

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

  const meta = {
    renderer: {
      file: "src/scenes/table/draw.ts",
      function: "buildTable",
      sceneModule: "src/scenes/table/index.ts",
      diagnostic: "none",
    },
    carriedLight: null,
    shots: {},
  };

  try {
    await page.evaluate(async () => {
      await window.vrPoker.ready;
      window.vrPoker.setDiagnostic("none");
      window.vrPoker.step(5);
      window.vrPoker.press('move:{"do":"show"}');
      window.vrPoker.step(45);
      window.vrPoker.still("from_seat");
    });

    const sceneAudit = await page.evaluate(() => {
      let top = window.vrPokerWorld.lights.group;
      while (top.parent) top = top.parent;
      let tableRootName = null;
      const meshNames = [];
      top.traverse((o) => {
        if (o.name === "table" || o.name === "table (stand-ins)") tableRootName = o.name;
        if (o.isMesh && o.name) meshNames.push(o.name);
      });
      return { tableRootName, meshCount: meshNames.length };
    });
    if (sceneAudit.tableRootName !== "table") {
      throw new Error(`Expected GLB table root "table", got "${sceneAudit.tableRootName}"!`);
    }

    const lightState = await applyCarriedLight(page, { lampOut: false, lampCastShadow: true, hideMen: true });
    meta.carriedLight = lightState;

    // 1. V1 seated view (exact Pass 4 camera so [885,548,925,572] aligns 1:1)
    meta.shots.raw_table_from_seat_film = await shoot(page, "raw_table_from_seat_film.png", {
      place: [0, 1.26, 0.90],
      aim: [0, 0.74, -0.08],
      fov: 48,
    });

    // 2. Lamp-OUT shot (exact same seated view, zero-emissive proof <= 1 L*)
    await applyCarriedLight(page, { lampOut: true, lampCastShadow: true, hideMen: true });
    meta.shots.raw_table_lamp_out_film = await shoot(page, "raw_table_lamp_out_film.png", {
      place: [0, 1.26, 0.90],
      aim: [0, 0.74, -0.08],
      fov: 48,
    });
    await applyCarriedLight(page, { lampOut: false, lampCastShadow: true, hideMen: true });

    const propPositions = await page.evaluate(() => {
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
        }
      });
      return out;
    });
    const findPos = (prefix, fallback) => {
      const key = Object.keys(propPositions).find((k) => k.startsWith(prefix));
      return key ? propPositions[key] : fallback;
    };
    const pBottle = findPos("bottle.whiskey", [0.06, 0.88, -0.10]);
    const pGlassNear = findPos("glass.You", [0.27, 0.78, 0.27]);
    const pStack = findPos("stack", [0.16, 0.75, 0.34]);

    // 3. Close-up: whiskey glasses, bottle & lighter
    meta.shots.raw_close_glasses_bottle_lighter = await shoot(page, "raw_close_glasses_bottle_lighter.png", {
      place: [pGlassNear[0] + 0.16, 0.96, pGlassNear[2] + 0.44],
      aim: [(pGlassNear[0] + pBottle[0]) * 0.5, 0.80, (pGlassNear[2] + pBottle[2]) * 0.5],
      fov: 36,
    });

    // 4. Close-up: clear glass over dark background (<= +25 L gate)
    meta.shots.raw_close_glass_over_dark = await shoot(page, "raw_close_glass_over_dark.png", {
      place: [pGlassNear[0] - 0.18, 0.82, pGlassNear[2] + 0.22],
      aim: [pGlassNear[0], 0.785, pGlassNear[2]],
      fov: 28,
    });

    // 5. Close-up: banded $20 bills & roll
    meta.shots.raw_close_bills_and_roll = await shoot(page, "raw_close_bills_and_roll.png", {
      place: [pStack[0] + 0.04, 0.98, pStack[2] + 0.24],
      aim: [pStack[0], 0.75, pStack[2]],
      fov: 30,
    });

    // 6. Close-up: REAL 3D card faces rendered via src/scenes/table/draw.ts (`every card` InstancedMesh)
    // Shows the exact H3 & H5 cards (A♠=51, K♥=37, K♣=11, 7♦=18) face-up on open green felt under carried light!
    const cardCloseInfo = await page.evaluate(() => {
      let top = window.vrPokerWorld.lights.group;
      while (top.parent) top = top.parent;
      let cardsMesh = null;
      top.traverse((o) => {
        if (o.isInstancedMesh && o.name === "every card") cardsMesh = o;
      });
      if (!cardsMesh) throw new Error("every card InstancedMesh not found");
      const picks = [
        { idx: 51, name: "As", x: -0.115, z: -0.23, yaw: 0.06 },
        { idx: 37, name: "Kh", x: -0.045, z: -0.235, yaw: 0.02 },
        { idx: 11, name: "Kc", x: 0.025, z: -0.235, yaw: -0.02 },
        { idx: 18, name: "7d", x: 0.095, z: -0.23, yaw: -0.06 },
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
            const m = new Float32Array([
              c, 0, -s, 0,
              0, 1, 0, 0,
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
      return { count: cardsMesh.count, picks };
    });
    meta.cardFaceCloseUp = cardCloseInfo;
    meta.shots.raw_close_card_faces = await shoot(page, "raw_close_card_faces.png", {
      place: [-0.01, 0.99, -0.14],
      aim: [-0.01, 0.747, -0.233],
      fov: 38,
    });
    await page.evaluate(() => {
      if (window.__pass5CardClose) window.__pass5CardClose.active = false;
    });

    // 7. Rough tier seated view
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

    writeFileSync(resolve(OUT_DIR, "run_meta.json"), JSON.stringify(meta, null, 2));
    console.log("Saved run_meta.json and all raw PNGs to", RAW_DIR);
  } finally {
    await close();
  }
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

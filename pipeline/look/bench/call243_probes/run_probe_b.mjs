#!/usr/bin/env node
// Call 243 (M152 pt 2b) — Bench Probe (b): Things outside the 38 deg lamp cone
//
// Probes 6 lighting-group configurations (B0..B5) on the real 5c7c287e Pass 4 side table,
// side crate, poker table, and 8082d570 Sal built GLBs using 5a49c07f agent/world-light code
// (NOTHING carried or changed in src/ or config/look.json).
//
// For every candidate:
//   1. Side shots (1280x720, preset=hand.showdown, hideMen=true):
//      - side_table_V2  (raw + calibrated mid-wood swatch #8c6244 L*45)
//      - side_crate_V3  (raw + calibrated mid-wood swatch #8c6244 L*45)
//      - side_table_V2_lamp_out, side_crate_V3_lamp_out
//      - Warm frame timing, draw calls, shadow maps, active light count
//   2. Seat shots (2720x1530, preset=hand.before-draw, Sal built GLBs visible, FACES_REST):
//      - seat_rest      (all 12 M144 pt 4 rest gates + M144 pt 2 table lock 4 boxes)
//      - seat_lamp_out  (Sal dome ~ 6.95 L* gate)
//
// Usage:
//   node pipeline/look/bench/call243_probes/run_probe_b.mjs [--site /tmp/wt-call243-site/dist] [--tiers rough,film] [--cases ...]

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { args, pngOf } from "../../../../tools/lib/page.mjs";
import { openSite } from "../../../../tools/lib/frozen.mjs";
import { at } from "../../../../tools/lib/paths.mjs";

const a = args();
const siteDir = resolve(a.flag("site", "/tmp/wt-call243-site/dist"));
const tiers = a.flag("tiers", "rough").split(",").filter(Boolean);
const caseFilter = a.flag("cases", "").split(",").filter(Boolean);
const skipSeat = a.flag("skipSeat", "0") === "1";
const outDir = at("pipeline", "look", "bench", "call243_probes");
const rawDir = resolve(outDir, "raw_b");
mkdirSync(rawDir, { recursive: true });

// Carried 5a49c07f base values:
//   lamp.intensity = 2.4 * 3.98 * 0.43 = 4.10736 cd (38 deg, penumbra 0.22)
//   bounce.intensity = 2.4 * 0.49 = 1.176
//   fill.intensity = 1.5
//   wide.intensity = 0
const ALL_CASES = [
  {
    id: "B0_baseline",
    label: "Carried 5a49c07f baseline",
    lampScale: 1.0,
    bounceScale: 1.0,
    fillLive: 1.5,
    wide: null,
    sideSpots: null,
    film: true,
  },
  {
    id: "B1_fill_boost",
    label: "fill.live 1.5 -> 6.0 (4x global fill)",
    lampScale: 1.0,
    bounceScale: 1.0,
    fillLive: 6.0,
    wide: null,
    sideSpots: null,
    film: false,
  },
  {
    id: "B2_bounce_rebal",
    label: "lamp.bounce x3.27 (3.84) + lamp x0.60 rebalance",
    lampScale: 0.60,
    bounceScale: 3.27,
    fillLive: 1.5,
    wide: null,
    sideSpots: null,
    film: false,
  },
  {
    id: "B3_wide_rebal",
    label: "lamp.wide 72 deg (6.5 cd, decay=2) + lamp x0.56 rebalance",
    lampScale: 0.56,
    bounceScale: 1.0,
    fillLive: 1.5,
    wide: { angleDeg: 72, penumbra: 0.45, decay: 2, intensity: 6.5, distance: 7 },
    sideSpots: null,
    film: true,
  },
  {
    id: "B4_side_spots",
    label: "lamp-group side spots (2 non-shadow, 20 deg, 9.0/10.5 cd, decay=2)",
    lampScale: 1.0,
    bounceScale: 1.0,
    fillLive: 1.5,
    wide: null,
    sideSpots: { angleDeg: 20, penumbra: 0.55, decay: 2, intensityR: 9.0, intensityL: 10.5, distance: 5 },
    film: false,
  },
  {
    id: "B4b_side_spots_tuned",
    label: "lamp-group side spots high (26 deg, 8.5/6.5 cd — strong for dark Pass 4 albedo)",
    lampScale: 1.0,
    bounceScale: 1.0,
    fillLive: 1.5,
    wide: null,
    sideSpots: {
      angleDeg: 26,
      penumbra: 0.65,
      decay: 2,
      intensityR: 8.5,
      intensityL: 6.5,
      distance: 5,
      aimOffsetR: [0.08, -0.08, 0.10],
      posOffsetR: [0.16, 1.78, 0.10],
      aimOffsetL: [0.02, -0.07, 0.02],
      posOffsetL: [-0.10, 1.78, 0.04],
    },
    film: false,
  },
  {
    id: "B4c_side_spots_v2v3",
    label: "lamp-group side spots V2/V3-calibrated (26 deg, 3.5/4.8 cd — matches V2 43.3 & V3 52.5 on mid-wood)",
    lampScale: 1.0,
    bounceScale: 1.0,
    fillLive: 1.5,
    wide: null,
    sideSpots: {
      angleDeg: 26,
      penumbra: 0.65,
      decay: 2,
      intensityR: 3.5,
      intensityL: 4.8,
      distance: 5,
      aimOffsetR: [0.08, -0.08, 0.10],
      posOffsetR: [0.16, 1.78, 0.10],
      aimOffsetL: [0.02, -0.07, 0.02],
      posOffsetL: [-0.10, 1.78, 0.04],
    },
    film: true,
  },
  {
    id: "B5_hybrid_wide_side",
    label: "Hybrid: gentle lamp.wide (1.5 cd, 72 deg) + side spots (7.0/8.5 cd) + lamp x0.88",
    lampScale: 0.88,
    bounceScale: 1.0,
    fillLive: 1.5,
    wide: { angleDeg: 72, penumbra: 0.50, decay: 2, intensity: 1.5, distance: 7 },
    sideSpots: { angleDeg: 20, penumbra: 0.55, decay: 2, intensityR: 7.0, intensityL: 8.5, distance: 5 },
    film: true,
  },
];

const FACES_REST = {
  sal_cigarClench: 1.0,
  mouthFrownLeft: 0.4,
  mouthFrownRight: 0.4,
  mouthShrugLower: 0.6,
};

const installProbeBLightHook = async (page, sidePositions) => {
  await page.evaluate((pos) => {
    const lights = window.vrPokerWorld.lights;
    const group = lights.group;
    let top = group;
    while (top.parent) top = top.parent;

    const named = (n) => group.children.find((o) => o.name === n);
    const lamp = lights.lamp;
    const bounce = named("world.light.lamp-bounce");
    const fill = named("world.light.fill");
    const neon = lights.neon;

    // Create reusable probe-only non-shadow SpotLights (in lamp group colour #ffe6c2)
    // using the exact SpotLight constructor already on `lamp`.
    const SpotCtor = lamp.constructor;
    const makeSpot = (name) => {
      let s = named(name);
      if (!s) {
        s = new SpotCtor(lamp.color.clone(), 0, 7, (72 * Math.PI) / 180, 0.5, 2);
        s.name = name;
        s.castShadow = false;
        group.add(s, s.target);
      }
      return s;
    };
    const probeWide = makeSpot("world.light.probe-wide");
    const probeSideR = makeSpot("world.light.probe-side-right");
    const probeSideL = makeSpot("world.light.probe-side-left");

    // Place side spots overhead above the side table (right) and side crate (left),
    // shifted slightly outward so their 20 deg cone clears the poker table rail (r=0.65 m).
    const pR = pos.pSideTable;
    const pL = pos.pCrate;
    probeSideR.position.set(pR[0] + 0.14, 1.78, pR[2] + 0.04);
    probeSideR.target.position.set(pR[0] + 0.06, 0.62, pR[2] + 0.02);
    probeSideL.position.set(pL[0] - 0.14, 1.78, pL[2] + 0.04);
    probeSideL.target.position.set(pL[0] - 0.04, 0.52, pL[2] + 0.02);

    window.__probeBOrig = {
      lampIntensity: lamp.intensity,
      bounceIntensity: bounce ? bounce.intensity : 0,
      fillIntensity: fill ? fill.intensity : 0,
      neonIntensity: neon ? neon.intensity : 0,
    };
    window.__probeBState = { spec: null, lampOut: false };

    const applyNow = () => {
      const st = window.__probeBState;
      const sp = st.spec;
      if (!sp) return;
      const orig = window.__probeBOrig;
      const men = lights.men;

      if (fill) fill.intensity = sp.fillLive;

      if (st.lampOut) {
        lamp.intensity = 0;
        lamp.castShadow = false;
        if (bounce) bounce.intensity = 0;
        probeWide.intensity = 0;
        probeSideR.intensity = 0;
        probeSideL.intensity = 0;
        if (men) {
          for (const seat of ["sal", "vince", "donnie"]) {
            if (men[seat]) {
              men[seat].top.intensity = 0;
              men[seat].fill.intensity = 0;
            }
          }
        }
      } else {
        lamp.intensity = orig.lampIntensity * sp.lampScale;
        lamp.castShadow = true;
        if (bounce) bounce.intensity = orig.bounceIntensity * sp.bounceScale;

        if (sp.wide) {
          probeWide.position.copy(lamp.position);
          probeWide.target.position.copy(lamp.target.position);
          probeWide.angle = (sp.wide.angleDeg * Math.PI) / 180;
          probeWide.penumbra = sp.wide.penumbra;
          probeWide.decay = sp.wide.decay;
          probeWide.distance = sp.wide.distance;
          probeWide.intensity = sp.wide.intensity;
        } else {
          probeWide.intensity = 0;
        }

        if (sp.sideSpots) {
          const ss = sp.sideSpots;
          if (ss.posOffsetR) {
            probeSideR.position.set(pR[0] + ss.posOffsetR[0], ss.posOffsetR[1], pR[2] + ss.posOffsetR[2]);
            probeSideR.target.position.set(pR[0] + ss.aimOffsetR[0], pR[1] + ss.aimOffsetR[1], pR[2] + ss.aimOffsetR[2]);
          } else {
            probeSideR.position.set(pR[0] + 0.14, 1.78, pR[2] + 0.04);
            probeSideR.target.position.set(pR[0] + 0.06, 0.62, pR[2] + 0.02);
          }
          if (ss.posOffsetL) {
            probeSideL.position.set(pL[0] + ss.posOffsetL[0], ss.posOffsetL[1], pL[2] + ss.posOffsetL[2]);
            probeSideL.target.position.set(pL[0] + ss.aimOffsetL[0], pL[1] + ss.aimOffsetL[1], pL[2] + ss.aimOffsetL[2]);
          } else {
            probeSideL.position.set(pL[0] - 0.14, 1.78, pL[2] + 0.04);
            probeSideL.target.position.set(pL[0] - 0.04, 0.52, pL[2] + 0.02);
          }
          for (const [spot, inten] of [
            [probeSideR, ss.intensityR],
            [probeSideL, ss.intensityL],
          ]) {
            spot.angle = (ss.angleDeg * Math.PI) / 180;
            spot.penumbra = ss.penumbra;
            spot.decay = ss.decay;
            spot.distance = ss.distance;
            spot.intensity = inten;
          }
        } else {
          probeSideR.intensity = 0;
          probeSideL.intensity = 0;
        }
      }
    };

    if (!window.__probeBHooked) {
      const prev = top.onBeforeRender;
      top.onBeforeRender = function (...rest) {
        const r = prev ? prev.apply(this, rest) : undefined;
        applyNow();
        return r;
      };
      window.__probeBHooked = true;
    }
    window.__probeBApply = applyNow;
  }, sidePositions);
};

// Place/toggle small calibrated matte mid-wood swatches (#8c6244, L*~45 sRGB, roughness 0.80)
// directly on the side table top and side crate top to measure pure lighting irradiance
// independent of the dark Pass 4 wood albedo (L* 16.4 / 20.6).
const installWoodSwatches = async (page, pos) => {
  await page.evaluate((p) => {
    let top = window.vrPokerWorld.lights.group;
    while (top.parent) top = top.parent;
    // Find a PlaneGeometry/BoxGeometry or reuse an existing mesh's constructors via scene
    let anyMesh = null;
    top.traverse((o) => {
      if (!anyMesh && o.isMesh && o.geometry && o.material && o.material.isMeshStandardMaterial) {
        anyMesh = o;
      }
    });
    if (!anyMesh) return;
    const MeshCtor = anyMesh.constructor;
    const MatCtor = anyMesh.material.constructor;
    const GeoCtor = anyMesh.geometry.constructor;
    // Build a simple flat 14cm x 14cm horizontal quad using BufferGeometry
    const makeQuad = (cx, cy, cz, half) => {
      const geo = new GeoCtor();
      const verts = new Float32Array([
        cx - half, cy, cz - half,
        cx - half, cy, cz + half,
        cx + half, cy, cz + half,
        cx - half, cy, cz - half,
        cx + half, cy, cz + half,
        cx + half, cy, cz - half,
      ]);
      const norms = new Float32Array([
        0, 1, 0,  0, 1, 0,  0, 1, 0,
        0, 1, 0,  0, 1, 0,  0, 1, 0,
      ]);
      const AttrCtor = anyMesh.geometry.attributes.position.constructor;
      geo.setAttribute("position", new AttrCtor(verts, 3));
      geo.setAttribute("normal", new AttrCtor(norms, 3));
      const mat = new MatCtor({ color: 0x8c6244, roughness: 0.80, metalness: 0.0 });
      const m = new MeshCtor(geo, mat);
      m.receiveShadow = true;
      m.castShadow = false;
      m.visible = false;
      return m;
    };
    // Side table top sits just below the cigar box (p.pSideTable[1] = 0.765 -> top ~ 0.735);
    // side crate top sits just below the beer case (p.pCrate[1] = 0.570 -> top ~ 0.495).
    const sideTableTopY = p.pSideTable[1] - 0.025;
    const sideCrateTopY = p.pCrate[1] - 0.070;
    const swR = makeQuad(p.pSideTable[0] + 0.14, sideTableTopY, p.pSideTable[2] + 0.16, 0.10);
    swR.name = "probe.woodSwatch.sideTable";
    const swL = makeQuad(p.pCrate[0] + 0.16, sideCrateTopY, p.pCrate[2] + 0.10, 0.10);
    swL.name = "probe.woodSwatch.sideCrate";
    top.add(swR, swL);
    window.__probeBSwatches = [swR, swL];
  }, pos);
};

const runSidePass = async (tier, casesToRun) => {
  console.log(`\n=== Probe (b) SIDE PASS tier=${tier} ===`);
  const { page, close } = await openSite(siteDir, {
    width: 1280,
    height: 720,
    tier,
    seed: 1,
    query: { preset: "hand.showdown", diagnostic: "none" },
  });
  try {
    await page.evaluate(async () => {
      await window.vrPoker.ready;
      window.vrPoker.setDiagnostic("none");
      window.vrPoker.step(5);
      window.vrPoker.press('move:{"do":"show"}');
      window.vrPoker.step(45);
      window.vrPoker.still("from_seat");
    });

    // Hide men for unobstructed V2/V3 side shots (matching render_pass4.mjs)
    await page.evaluate(() => {
      let top = window.vrPokerWorld.lights.group;
      while (top.parent) top = top.parent;
      const hidePrefixes = ["sal", "vince", "donnie", "hands", "player_hands", "left.", "right."];
      top.traverse((o) => {
        if (o.name && hidePrefixes.some((p) => o.name.toLowerCase().startsWith(p))) o.visible = false;
      });
    });

    const props = await page.evaluate(() => {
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
        } else if (o.name && o.name.includes("beer_case")) {
          out[o.name] = [o.position.x, o.position.y, o.position.z];
        }
      });
      return out;
    });
    const findPos = (prefix, fallback) => {
      const k = Object.keys(props).find((x) => x.startsWith(prefix));
      return k ? props[k] : fallback;
    };
    const pSideTable = findPos("cigar_box", [0.92, 0.70, -0.25]);
    const pCrate = findPos("beer_case", [-0.96, 0.56, -0.15]);
    console.log("  Side props:", JSON.stringify({ pSideTable, pCrate }));

    await installProbeBLightHook(page, { pSideTable, pCrate });
    await installWoodSwatches(page, { pSideTable, pCrate });

    const CAMS = {
      side_table_V2: {
        place: [pSideTable[0] - 0.58, 1.04, pSideTable[2] + 0.56],
        aim: [pSideTable[0] + 0.04, 0.68, pSideTable[2] + 0.04],
        fov: 38,
      },
      side_crate_V3: {
        place: [pCrate[0] + 0.56, 0.94, pCrate[2] + 0.48],
        aim: [pCrate[0] + 0.08, 0.50, pCrate[2] + 0.04],
        fov: 46,
      },
    };

    const shoot = async (filename, cam, timeRuns = 1, showSwatches = false) => {
      const res = await page.evaluate(
        ({ cam, timeRuns, showSwatches }) => {
          if (window.__probeBSwatches) {
            for (const sw of window.__probeBSwatches) sw.visible = showSwatches;
          }
          window.__probeBApply();
          window.vrPoker.setCamera(cam.place, cam.aim, cam.fov);
          const t0 = performance.now();
          const dataUrl = window.vrPoker.still("eyes");
          const firstMs = performance.now() - t0;
          let warmMs = firstMs;
          if (timeRuns > 1) {
            const tw0 = performance.now();
            for (let i = 0; i < timeRuns; i++) window.vrPoker.still("eyes");
            warmMs = (performance.now() - tw0) / timeRuns;
          }
          const stats = window.vrPoker.stats();
          let top = window.vrPokerWorld.lights.group;
          while (top.parent) top = top.parent;
          let shadowMaps = 0;
          let activeSpots = 0;
          top.traverse((o) => {
            if (o.isLight && o.castShadow && o.intensity > 0) shadowMaps++;
            if (o.isSpotLight && o.intensity > 0) activeSpots++;
          });
          return {
            dataUrl,
            firstMs: Number(firstMs.toFixed(2)),
            warmMs: Number(warmMs.toFixed(2)),
            calls: stats.calls,
            triangles: stats.triangles,
            shadowMaps,
            activeSpots,
          };
        },
        { cam, timeRuns, showSwatches },
      );
      writeFileSync(resolve(rawDir, filename), pngOf(res.dataUrl));
      return {
        file: filename,
        firstMs: res.firstMs,
        warmMs: res.warmMs,
        calls: res.calls,
        triangles: res.triangles,
        shadowMaps: res.shadowMaps,
        activeSpots: res.activeSpots,
      };
    };

    const out = { pSideTable, pCrate, cams: CAMS, cases: {} };
    const timeRuns = tier === "rough" ? 3 : 1;

    for (const c of casesToRun) {
      await page.evaluate((spec) => {
        window.__probeBState = { spec, lampOut: false };
      }, c);
      const sV2 = await shoot(`${c.id}_${tier}_side_table_V2.png`, CAMS.side_table_V2, timeRuns, false);
      const sV3 = await shoot(`${c.id}_${tier}_side_crate_V3.png`, CAMS.side_crate_V3, 1, false);
      // Calibrated mid-wood swatch shots (#8c6244, L*~45 sRGB) on rough for irradiance comparison
      let sV2Sw = null;
      let sV3Sw = null;
      if (tier === "rough") {
        sV2Sw = await shoot(`${c.id}_${tier}_side_table_V2_swatch.png`, CAMS.side_table_V2, 1, true);
        sV3Sw = await shoot(`${c.id}_${tier}_side_crate_V3_swatch.png`, CAMS.side_crate_V3, 1, true);
      }
      // lamp_out check on side table
      await page.evaluate((spec) => {
        window.__probeBState = { spec, lampOut: true };
      }, c);
      const sV2Off = await shoot(`${c.id}_${tier}_side_table_V2_lamp_out.png`, CAMS.side_table_V2, 1, false);

      out.cases[c.id] = {
        spec: c,
        shots: { side_table_V2: sV2, side_crate_V3: sV3, side_table_V2_swatch: sV2Sw, side_crate_V3_swatch: sV3Sw, side_table_V2_lamp_out: sV2Off },
      };
      console.log(`  [${c.id}] calls=${sV2.calls} maps=${sV2.shadowMaps} spots=${sV2.activeSpots} warm=${sV2.warmMs}ms`);
    }
    return out;
  } finally {
    await close();
  }
};

const runSeatPass = async (tier, casesToRun, sidePositions) => {
  console.log(`\n=== Probe (b) SEAT PASS (2720x1530, Sal + Table) tier=${tier} ===`);
  const { page, close } = await openSite(siteDir, {
    width: 2720,
    height: 1530,
    tier,
    seed: 1,
    query: { preset: "hand.before-draw", diagnostic: "none" },
  });
  try {
    await page.evaluate(async (restFace) => {
      await window.vrPoker.ready;
      window.vrPoker.setDiagnostic("none");
      window.vrPoker.still("from_seat");
      // Lock Sal rest face expression matching call242_light
      let top = window.vrPokerWorld.lights.group;
      while (top.parent) top = top.parent;
      const sal = top.getObjectByName("sal.built");
      if (sal) {
        let headMesh = null;
        sal.traverse((o) => {
          if (o.isMesh && o.morphTargetDictionary && o.morphTargetInfluences) headMesh = o;
        });
        if (headMesh) {
          const prev = top.onBeforeRender;
          top.onBeforeRender = function (...rest) {
            const dict = headMesh.morphTargetDictionary;
            const inf = headMesh.morphTargetInfluences;
            for (let i = 0; i < inf.length; i++) inf[i] = 0;
            for (const [k, v] of Object.entries(restFace)) {
              const idx = dict[k];
              if (idx !== undefined) inf[idx] = v;
            }
            return prev ? prev.apply(this, rest) : undefined;
          };
        }
      }
    }, FACES_REST);

    await installProbeBLightHook(page, sidePositions);

    const out = { cases: {} };
    for (const c of casesToRun) {
      await page.evaluate((spec) => {
        window.__probeBState = { spec, lampOut: false };
      }, c);
      const rRest = await page.evaluate(() => {
        window.__probeBApply();
        window.vrPoker.setCamera(null);
        const t0 = performance.now();
        const dataUrl = window.vrPoker.still("from_seat");
        const ms = performance.now() - t0;
        const stats = window.vrPoker.stats();
        return { dataUrl, ms: Number(ms.toFixed(2)), calls: stats.calls, triangles: stats.triangles };
      });
      writeFileSync(resolve(rawDir, `${c.id}_${tier}_seat_rest.png`), pngOf(rRest.dataUrl));

      await page.evaluate((spec) => {
        window.__probeBState = { spec, lampOut: true };
      }, c);
      const rOff = await page.evaluate(() => {
        window.__probeBApply();
        window.vrPoker.setCamera(null);
        const t0 = performance.now();
        const dataUrl = window.vrPoker.still("from_seat");
        const ms = performance.now() - t0;
        const stats = window.vrPoker.stats();
        return { dataUrl, ms: Number(ms.toFixed(2)), calls: stats.calls, triangles: stats.triangles };
      });
      writeFileSync(resolve(rawDir, `${c.id}_${tier}_seat_lamp_out.png`), pngOf(rOff.dataUrl));

      out.cases[c.id] = {
        seat_rest: { file: `${c.id}_${tier}_seat_rest.png`, ms: rRest.ms, calls: rRest.calls, triangles: rRest.triangles },
        seat_lamp_out: { file: `${c.id}_${tier}_seat_lamp_out.png`, ms: rOff.ms, calls: rOff.calls, triangles: rOff.triangles },
      };
      console.log(`  [${c.id}] seat_rest=${rRest.ms}ms calls=${rRest.calls} | seat_lamp_out=${rOff.ms}ms calls=${rOff.calls}`);
    }
    return out;
  } finally {
    await close();
  }
};

const run = async () => {
  const metaPath = resolve(outDir, "probe_b_meta.json");
  const meta = existsSync(metaPath)
    ? JSON.parse(readFileSync(metaPath, "utf8"))
    : { probe: "b", siteDir, tiers: {} };

  for (const tier of tiers) {
    const casesToRun = ALL_CASES.filter((c) => {
      if (caseFilter.length > 0) return caseFilter.includes(c.id);
      return tier === "film" ? c.film : true;
    });
    const side = await runSidePass(tier, casesToRun);
    const seat = skipSeat ? null : await runSeatPass(tier, casesToRun, { pSideTable: side.pSideTable, pCrate: side.pCrate });
    const prev = meta.tiers[tier] ?? { tier, side: { cases: {} }, seat: { cases: {} } };
    meta.tiers[tier] = {
      tier,
      side: { ...side, cases: { ...(prev.side?.cases ?? {}), ...side.cases } },
      seat: seat ? { ...seat, cases: { ...(prev.seat?.cases ?? {}), ...seat.cases } } : prev.seat,
    };
    writeFileSync(metaPath, JSON.stringify(meta, null, 2));
  }
  console.log("\nSaved Probe (b) metadata to", metaPath);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

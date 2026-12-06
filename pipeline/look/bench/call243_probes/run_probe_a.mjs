#!/usr/bin/env node
// Call 243 (M152 pt 2a) — Bench Probe (a): Thin things (13.0 mm Zippo lighter) & lamp shadow
//
// Sweeps shadowNormalBias, shadowBias, shadow.camera.{near,far}, and shadowMapPx on BOTH
// rough and film tiers using the real 5c7c287e Pass 4 table/props GLBs and 5a49c07f
// agent/world-light game lighting code (NOTHING carried or changed in src/ or config/look.json).
//
// Captures for each configuration:
//   1. lighter_close : exact render_pass4.mjs `raw_close_glasses_bottle_lighter` camera (1280x720)
//   2. lighter_tight : tight close-up on the 13 mm lighter + rail shadow zone (1280x720)
//   3. seat_felt     : seated table overview for full-felt & rail acne check (1280x720)
//
// Usage:
//   node pipeline/look/bench/call243_probes/run_probe_a.mjs [--site /tmp/wt-call243-site/dist] [--tiers rough,film] [--cases ...]

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { args, pngOf } from "../../../../tools/lib/page.mjs";
import { openSite } from "../../../../tools/lib/frozen.mjs";
import { at } from "../../../../tools/lib/paths.mjs";

const a = args();
const siteDir = resolve(a.flag("site", "/tmp/wt-call243-site/dist"));
const tiers = a.flag("tiers", "rough,film").split(",").filter(Boolean);
const caseFilter = a.flag("cases", "").split(",").filter(Boolean);
const outDir = at("pipeline", "look", "bench", "call243_probes");
const rawDir = resolve(outDir, "raw_a");
mkdirSync(rawDir, { recursive: true });

// Rough sweep covers the full matrix; film sweep runs the key bracketing & candidate cases
// unless overridden by --cases.
const ALL_CASES = [
  { id: "A0_baseline",        castShadow: true,  normalBias: 0.012,  bias: -0.002,  near: 0.05, far: 7.0, mapPx: 2048, radius: 1.5, film: true,  note: "Carried 5a49c07f baseline (two detached patches on rail)" },
  { id: "A0_noshadow",        castShadow: false, normalBias: 0.012,  bias: -0.002,  near: 0.05, far: 7.0, mapPx: 2048, radius: 1.5, film: true,  note: "Lamp castShadow=false reference (zero shadow, zero acne)" },
  { id: "A1_nb006",           castShadow: true,  normalBias: 0.006,  bias: -0.001,  near: 0.05, far: 7.0, mapPx: 2048, radius: 1.5, film: false, note: "Config-only: half normalBias (6 mm)" },
  { id: "A2_nb003",           castShadow: true,  normalBias: 0.003,  bias: -0.0005, near: 0.05, far: 7.0, mapPx: 2048, radius: 1.5, film: true,  note: "Config-only: 3 mm normalBias, -0.0005 bias, near=0.05" },
  { id: "A3_nb002",           castShadow: true,  normalBias: 0.002,  bias: -0.0005, near: 0.05, far: 7.0, mapPx: 2048, radius: 1.5, film: true,  note: "Config-only: 2 mm normalBias, -0.0005 bias, near=0.05" },
  { id: "A4_nb001",           castShadow: true,  normalBias: 0.001,  bias: -0.0003, near: 0.05, far: 7.0, mapPx: 2048, radius: 1.5, film: false, note: "Config-only: 1 mm normalBias, -0.0003 bias, near=0.05" },
  { id: "A5_nb000_near005",   castShadow: true,  normalBias: 0.000,  bias: -0.0005, near: 0.05, far: 7.0, mapPx: 2048, radius: 1.5, film: false, note: "Config-only: 0 normalBias, -0.0005 bias, near=0.05 (acne check)" },
  { id: "A6_tight_nb002",     castShadow: true,  normalBias: 0.002,  bias: -0.0002, near: 0.35, far: 3.5, mapPx: 2048, radius: 1.5, film: true,  note: "Tight frustum (near=0.35, far=3.5), 2 mm normalBias, -0.0002 bias" },
  { id: "A7_tight_nb001",     castShadow: true,  normalBias: 0.001,  bias: -0.0001, near: 0.35, far: 3.5, mapPx: 2048, radius: 1.5, film: true,  note: "Tight frustum (near=0.35, far=3.5), 1 mm normalBias, -0.0001 bias" },
  { id: "A8_tight_nb0005",    castShadow: true,  normalBias: 0.0005, bias: -0.0001, near: 0.35, far: 3.5, mapPx: 2048, radius: 1.5, film: true,  note: "Tight frustum (near=0.35, far=3.5), 0.5 mm normalBias, -0.0001 bias" },
  { id: "A9_tight_nb000",     castShadow: true,  normalBias: 0.000,  bias: -0.0001, near: 0.35, far: 3.5, mapPx: 2048, radius: 1.5, film: false, note: "Tight frustum (near=0.35, far=3.5), 0 normalBias, -0.0001 bias (acne check)" },
  { id: "A10_tight_nb001_1k", castShadow: true,  normalBias: 0.001,  bias: -0.0002, near: 0.35, far: 3.5, mapPx: 1024, radius: 1.5, film: false, note: "Tight frustum, 1024 px shadow map (rough cost comparison)" },
  { id: "A11_tight_nb001_4k", castShadow: true,  normalBias: 0.001,  bias: -0.0001, near: 0.35, far: 3.5, mapPx: 4096, radius: 1.5, film: false, note: "Tight frustum, 4096 px shadow map (high-res cost comparison)" },
];

const hideMen = async (page) => {
  await page.evaluate(() => {
    let top = window.vrPokerWorld.lights.group;
    while (top.parent) top = top.parent;
    const hidePrefixes = ["sal", "vince", "donnie", "hands", "player_hands", "left.", "right."];
    top.traverse((o) => {
      if (o.name && hidePrefixes.some((p) => o.name.toLowerCase().startsWith(p))) {
        o.visible = false;
      }
    });
  });
};

const installShadowHook = async (page) => {
  await page.evaluate(() => {
    let top = window.vrPokerWorld.lights.group;
    while (top.parent) top = top.parent;
    window.__probeAState = null;
    if (!window.__probeAHooked) {
      const prev = top.onBeforeRender;
      top.onBeforeRender = function (...rest) {
        const r = prev ? prev.apply(this, rest) : undefined;
        const st = window.__probeAState;
        if (st) {
          const lamp = window.vrPokerWorld.lights.lamp;
          lamp.castShadow = st.castShadow;
          lamp.shadow.bias = st.bias;
          lamp.shadow.normalBias = st.normalBias;
          lamp.shadow.radius = st.radius;
          if (lamp.shadow.camera.near !== st.near || lamp.shadow.camera.far !== st.far) {
            lamp.shadow.camera.near = st.near;
            lamp.shadow.camera.far = st.far;
            lamp.shadow.camera.updateProjectionMatrix();
          }
          if (lamp.shadow.mapSize.x !== st.mapPx || lamp.shadow.mapSize.y !== st.mapPx) {
            lamp.shadow.mapSize.set(st.mapPx, st.mapPx);
            if (lamp.shadow.map) {
              lamp.shadow.map.dispose();
              lamp.shadow.map = null;
            }
          }
        }
        return r;
      };
      window.__probeAHooked = true;
    }
  });
};

const setShadowCase = async (page, c) =>
  page.evaluate((st) => {
    window.__probeAState = st;
    const lamp = window.vrPokerWorld.lights.lamp;
    lamp.castShadow = st.castShadow;
    lamp.shadow.bias = st.bias;
    lamp.shadow.normalBias = st.normalBias;
    lamp.shadow.radius = st.radius;
    if (lamp.shadow.camera.near !== st.near || lamp.shadow.camera.far !== st.far) {
      lamp.shadow.camera.near = st.near;
      lamp.shadow.camera.far = st.far;
      lamp.shadow.camera.updateProjectionMatrix();
    }
    if (lamp.shadow.mapSize.x !== st.mapPx || lamp.shadow.mapSize.y !== st.mapPx) {
      lamp.shadow.mapSize.set(st.mapPx, st.mapPx);
      if (lamp.shadow.map) {
        lamp.shadow.map.dispose();
        lamp.shadow.map = null;
      }
    }
    lamp.shadow.needsUpdate = true;
    return {
      castShadow: lamp.castShadow,
      bias: lamp.shadow.bias,
      normalBias: lamp.shadow.normalBias,
      near: lamp.shadow.camera.near,
      far: lamp.shadow.camera.far,
      mapPx: lamp.shadow.mapSize.x,
      radius: lamp.shadow.radius,
      lampPos: [lamp.position.x, lamp.position.y, lamp.position.z],
      lampAngleDeg: (lamp.angle * 180) / Math.PI,
      lampIntensity: lamp.intensity,
    };
  }, c);

const shootAndTime = async (page, filename, cam, timeRuns = 1) => {
  const res = await page.evaluate(
    ({ cam, timeRuns }) => {
      window.vrPoker.setCamera(cam.place, cam.aim, cam.fov);
      // 1 warm-up / capture frame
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
      // Count active shadow-casting lights in scene
      let top = window.vrPokerWorld.lights.group;
      while (top.parent) top = top.parent;
      let shadowMaps = 0;
      top.traverse((o) => {
        if (o.isLight && o.castShadow) shadowMaps++;
      });
      return {
        dataUrl,
        firstMs: Number(firstMs.toFixed(2)),
        warmMs: Number(warmMs.toFixed(2)),
        calls: stats.calls,
        triangles: stats.triangles,
        shadowMaps,
      };
    },
    { cam, timeRuns },
  );
  writeFileSync(resolve(rawDir, filename), pngOf(res.dataUrl));
  return {
    file: filename,
    firstMs: res.firstMs,
    warmMs: res.warmMs,
    calls: res.calls,
    triangles: res.triangles,
    shadowMaps: res.shadowMaps,
  };
};

const runTier = async (tier) => {
  console.log(`\n=== Probe (a) tier=${tier} ===`);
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

    await hideMen(page);
    await installShadowHook(page);

    // Query real prop positions from the 5c7c287e table scene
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
        }
      });
      return out;
    });

    const findPos = (prefix, fallback) => {
      const k = Object.keys(props).find((x) => x.startsWith(prefix));
      return k ? props[k] : fallback;
    };
    const pBottle = findPos("bottle.whiskey", [0.06, 0.88, -0.10]);
    const pGlassNear = findPos("glass.You", [0.27, 0.78, 0.27]);
    const pLighter = findPos("lighter", [0.42, 0.81, 0.25]);
    console.log("  Props:", JSON.stringify({ pBottle, pGlassNear, pLighter }));

    const CAMS = {
      lighter_close: {
        place: [pGlassNear[0] + 0.16, 0.96, pGlassNear[2] + 0.44],
        aim: [(pGlassNear[0] + pBottle[0]) * 0.5, 0.80, (pGlassNear[2] + pBottle[2]) * 0.5],
        fov: 36,
      },
      lighter_tight: {
        place: [pLighter[0] - 0.14, pLighter[1] + 0.16, pLighter[2] + 0.22],
        aim: [pLighter[0] + 0.03, pLighter[1] - 0.01, pLighter[2] + 0.01],
        fov: 28,
      },
      seat_felt: {
        place: [0, 1.26, 0.90],
        aim: [0, 0.74, -0.08],
        fov: 48,
      },
    };

    const casesToRun = ALL_CASES.filter((c) => {
      if (caseFilter.length > 0) return caseFilter.includes(c.id);
      return tier === "film" ? c.film : true;
    });

    const tierResults = { tier, props: { pBottle, pGlassNear, pLighter }, cams: CAMS, cases: {} };
    const timeRuns = tier === "rough" ? 5 : 1;

    for (const c of casesToRun) {
      const applied = await setShadowCase(page, c);
      const sClose = await shootAndTime(page, `${c.id}_${tier}_lighter_close.png`, CAMS.lighter_close, timeRuns);
      const sTight = await shootAndTime(page, `${c.id}_${tier}_lighter_tight.png`, CAMS.lighter_tight, 1);
      const sFelt = await shootAndTime(page, `${c.id}_${tier}_seat_felt.png`, CAMS.seat_felt, 1);
      tierResults.cases[c.id] = {
        spec: c,
        applied,
        shots: { lighter_close: sClose, lighter_tight: sTight, seat_felt: sFelt },
      };
      console.log(
        `  [${c.id}] nb=${c.normalBias} b=${c.bias} near=${c.near} map=${c.mapPx} | calls=${sClose.calls} maps=${sClose.shadowMaps} warm=${sClose.warmMs}ms`,
      );
    }
    return tierResults;
  } finally {
    await close();
  }
};

const run = async () => {
  const metaPath = resolve(outDir, "probe_a_meta.json");
  const meta = existsSync(metaPath)
    ? JSON.parse(readFileSync(metaPath, "utf8"))
    : { probe: "a", siteDir, tiers: {} };
  for (const tier of tiers) {
    meta.tiers[tier] = await runTier(tier);
  }
  writeFileSync(metaPath, JSON.stringify(meta, null, 2));
  console.log("\nSaved Probe (a) metadata to", metaPath);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

// Renders Phase 4 table unit Pass 2 (Pass 1 table + Pass 2 loose props) in the real Three.js
// scene under live L3 light (film and rough tiers), at rest and at exact lamp.knock far point
// (+0.153983 rad), plus 4 tabletop close-up prop contact strips, without modifying src/.
// Copies V1 and T into out/work/table_pass2/ (read-only refs).
//
// Run from repo root:
//   node pipeline/look/bench/table_pass2/render_pass2.mjs

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";
import { root, at } from "../../../../tools/lib/paths.mjs";

const OUT_WORK = at("out", "work", "table_pass2");
mkdirSync(OUT_WORK, { recursive: true });

// Read-only copies of approved V1, V2, V3, and T into out/work/table_pass2/
copyFileSync(
  at("references", "approved", "VR Poker - R4 V1 - 2720x1530.png"),
  resolve(OUT_WORK, "ref_V1.png"),
);
copyFileSync(
  at("references", "approved", "VR Poker - R4 V2 - 2720x1530.png"),
  resolve(OUT_WORK, "ref_V2.png"),
);
copyFileSync(
  at("references", "approved", "VR Poker - R4 V3 - 2720x1530.png"),
  resolve(OUT_WORK, "ref_V3.png"),
);
copyFileSync(
  at("references", "approved", "VR Poker - R4 T - 2720x1530.png"),
  resolve(OUT_WORK, "ref_T.png"),
);

// Exact discrete PRESS.knock peak swing from timing.lamp (call211_swing: +0.153983 rad, tick 29)
const KNOCK_PEAK_RAD = 0.153983;
const WIDTH = 1280;
const HEIGHT = 720;
const FRAME = 33;
const TABLE_STANDINS = new Set(["table.table", "table.felt", "table.rail", "table.the-line"]);

// Map from stand-in InstancedMesh name ("every <kind>") to Pass 2 GLB object name
const KIND_TO_GLB_NAME = {
  card: "table.thing.cards",
  stack: "table.thing.banded-stack",
  roll: "table.thing.roll",
  glass: "table.thing.whiskey-glass",
  liquid: "table.thing.liquid",
  whiskey_bottle: "table.thing.whiskey-bottle",
  beer_bottle: "table.thing.beer-bottle",
  beer_case: "table.thing.beer-case",
  ashtray: "table.thing.ashtray",
  lighter: "table.thing.lighter",
  die: "table.thing.dice",
  keys: "table.thing.car-keys",
  peanut_bowl: "table.thing.peanut-bowl",
  peanut: "table.thing.peanut",
  cigar: "table.thing.cigars",
  cigar_box: "table.thing.cigar-box",
  cigar_cutter: "table.thing.cigar-cutter",
  matchbook: "table.thing.matchbook",
  bottle_opener: "table.thing.bottle-opener",
  cap: "table.thing.bottle-caps",
};

async function captureTier(tier, tableGlbRel, propsGlbRel, shots) {
  const t0 = now();
  const tableB64 = readFileSync(resolve(root, tableGlbRel)).toString("base64");
  const propsB64 = readFileSync(resolve(root, propsGlbRel)).toString("base64");

  const opened = await openPage({
    width: WIDTH,
    height: HEIGHT,
    tier,
    seed: 1987,
    query: { preset: "hand.before-draw", bench: "men", lamp: "1" },
  });

  try {
    const { page } = opened;
    await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPokerWorld && window.vrPokerWorld.bench), {
      timeout: 120000,
    });

    // Build base take so we can cleanly set rest vs lamp.knock far point
    const baseTakeText = await page.evaluate(async () => {
      const t = await window.vrPoker.makeTake({ preset: "hand.before-draw", seed: 1987 });
      await window.vrPoker.loadTake(t.text);
      return t.text;
    });
    const baseTakeObj = JSON.parse(baseTakeText);

    // Draw initial frame so scene graph & stand-ins are populated
    await page.evaluate((frame) => window.vrPoker.still("room.v1", frame), FRAME);

    // 1. Hide Pass 1 table structure stand-ins & load Pass 1 table GLB
    await page.evaluate(async ({ names, encodedTable }) => {
      const target = new Set(names);
      let top = window.vrPokerWorld.bench.group;
      while (top.parent) top = top.parent;
      top.traverse((o) => {
        const sid = o.userData?.standIn;
        if (sid && target.has(sid)) o.visible = false;
      });

      const raw = atob(encodedTable);
      const bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      await window.vrPokerWorld.bench.addHead(bytes.buffer, [0, 0, 0], 0);
      const added = window.vrPokerWorld.bench.group.children.at(-1);
      if (added) {
        added.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
          }
        });
      }
    }, { names: [...TABLE_STANDINS], encodedTable: tableB64 });

    // 2. Load Pass 2 loose props GLB, extract per-kind meshes, and wire live single-draw InstancedMesh replacements
    const swapReport = await page.evaluate(async ({ encodedProps, kindMap }) => {
      const raw = atob(encodedProps);
      const bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      await window.vrPokerWorld.bench.addHead(bytes.buffer, [0, 0, 0], 0);
      const propsGroup = window.vrPokerWorld.bench.group.children.at(-1);
      // Detach template group so meshes do not appear at origin (0, 0, 0)
      if (propsGroup && propsGroup.parent) propsGroup.parent.remove(propsGroup);

      const templates = new Map();
      if (propsGroup) {
        propsGroup.traverse((o) => {
          if (o.isMesh) {
            templates.set(o.name, o);
            if (o.userData?.kind) templates.set(`kind:${o.userData.kind}`, o);
          }
        });
      }

      let scene = window.vrPokerWorld.bench.group;
      while (scene.parent) scene = scene.parent;

      const pairs = [];
      const standIns = [];
      scene.traverse((o) => {
        if (o.isInstancedMesh && typeof o.name === "string" && o.name.startsWith("every ")) {
          standIns.push(o);
        }
      });

      const swapped = [];
      for (const si of standIns) {
        const kind = si.name.slice("every ".length);
        const glbName = kindMap[kind];
        const tmpl = templates.get(`kind:${kind}`) || (glbName ? templates.get(glbName) : null);
        if (!tmpl) continue;

        const cap = Math.max(1, si.instanceMatrix.count);
        const mat = tmpl.material.clone();
        const isGlass = kind === "glass" || kind === "whiskey_bottle" || kind === "ashtray";
        // Preserve KHR_materials_transmission (transparent=false so Three.js runs the physical transmission pass!)
        if (isGlass && mat.transmission > 0) {
          mat.transparent = false;
          mat.depthWrite = true;
          mat.thickness = kind === "whiskey_bottle" ? 0.012 : kind === "ashtray" ? 0.018 : 0.014;
        }
        const inst = new si.constructor(tmpl.geometry, mat, cap);
        inst.name = `pass2 ${kind}`;
        inst.frustumCulled = false;
        inst.castShadow = kind !== "glass" && kind !== "whiskey_bottle";
        inst.receiveShadow = true;

        si.visible = false;
        if (si.parent) si.parent.add(inst);

        pairs.push({ si, inst, kind });
        swapped.push({
          kind,
          glbName: tmpl.name,
          count: si.count,
          trisPerInstance: tmpl.geometry.index ? tmpl.geometry.index.count / 3 : tmpl.geometry.attributes.position.count / 3,
        });
      }

      // Sync Pass 2 InstancedMesh transforms from the live solver's stand-in matrices on every render
      const syncAll = () => {
        for (const { si, inst, kind } of pairs) {
          si.visible = false;
          inst.count = si.count;
          const n = Math.min(si.count * 16, inst.instanceMatrix.array.length);
          for (let i = 0; i < n; i++) inst.instanceMatrix.array[i] = si.instanceMatrix.array[i];
          // Bench preview offset only: roll lies on its side (halfHeight=0.027 vs current kinds.ts 0.033)
          if (kind === "roll") {
            for (let k = 0; k < si.count; k++) inst.instanceMatrix.array[k * 16 + 13] -= 0.006;
          }
          // Bench preview only: show whiskey bottle liquid in lower third (~0.088m vs current glass.ts fill=0.70)
          if (kind === "liquid") {
            const arr = inst.instanceMatrix.array;
            for (let k = 0; k < si.count; k++) {
              const tall = arr[k * 16 + 5];
              if (tall > 0.12) {
                const newTall = 0.086;
                const oldY = arr[k * 16 + 13];
                const botY = oldY - tall * 0.5 + 0.008;
                arr[k * 16 + 5] = newTall;
                arr[k * 16 + 13] = botY + newTall * 0.5;
              }
            }
          }
          inst.instanceMatrix.needsUpdate = true;
        }
      };
      syncAll();
      const prevBefore = scene.onBeforeRender;
      scene.onBeforeRender = function (...args) {
        syncAll();
        if (typeof prevBefore === "function") prevBefore.apply(this, args);
      };

      return {
        templateCount: templates.size,
        swappedCount: swapped.length,
        swapped,
      };
    }, { encodedProps: propsB64, kindMap: KIND_TO_GLB_NAME });

    const results = [];
    for (const shot of shots) {
      const takeObj = structuredClone(baseTakeObj);
      if (takeObj.slices?.room) {
        for (const entry of takeObj.slices.room) {
          const r = entry[1];
          if (r?.lamp) {
            r.lamp.swing = shot.swing ?? 0;
            r.lamp.swingZ = 0;
            r.lamp.swingSpeed = 0;
            r.lamp.swingZSpeed = 0;
          }
        }
      }
      await page.evaluate(async (obj) => {
        await window.vrPoker.loadTake(obj);
      }, takeObj);

      const dataUrl = await page.evaluate(({ view, frame, camera, hideHands }) => {
        // Temporarily hide stand-in player hands ONLY during close-up prop contact inspection strips
        const hiddenHands = [];
        if (hideHands) {
          let scene = window.vrPokerWorld.bench.group;
          while (scene.parent) scene = scene.parent;
          scene.traverse((o) => {
            const sid = o.userData?.standIn;
            if (typeof sid === "string" && sid.startsWith("hands.") && o.visible) {
              o.visible = false;
              hiddenHands.push(o);
            }
          });
        }
        try {
          if (camera) {
            window.vrPoker.setCamera(camera.from, camera.aim, camera.fov);
            const out = window.vrPoker.still("eyes", frame);
            window.vrPoker.setCamera(null);
            return out;
          }
          window.vrPoker.setCamera(null);
          return window.vrPoker.still(view, frame);
        } finally {
          for (const h of hiddenHands) h.visible = true;
        }
      }, {
        view: shot.view ?? "room.v1",
        frame: FRAME,
        camera: shot.camera ?? null,
        hideHands: Boolean(shot.hideHands),
      });

      const outPath = resolve(OUT_WORK, shot.file);
      writeFileSync(outPath, pngOf(dataUrl));
      results.push({ ...shot, outPath });
      console.log(`[${tier}] wrote ${shot.file}`);
    }

    console.log(`[${tier}] done in ${seconds(t0).toFixed(1)}s | swapped=${swapReport.swappedCount} instanced props`);
    return { tier, swapReport, results };
  } finally {
    await opened.close();
  }
}

const SIDE_CAMERA = { from: [0.10, 1.12, 0.65], aim: [0.68, 0.78, 0.80], fov: 48 };
const CRATE_CAMERA = { from: [-0.10, 1.08, 0.65], aim: [-0.70, 0.56, 0.81], fov: 48 };

const filmReport = await captureTier(
  "film",
  "public/models/table/table.film.glb",
  "public/models/table/table_props.film.glb",
  [
    { file: "film_v1_rest.png", view: "room.v1", swing: 0 },
    { file: "film_v1_knock.png", view: "room.v1", swing: KNOCK_PEAK_RAD },
    { file: "film_top_rest.png", view: "table.top", swing: 0 },
    { file: "film_player_rest.png", view: "table.player", swing: 0 },
    { file: "film_side_rest.png", view: "table.side", swing: 0, camera: SIDE_CAMERA },
    { file: "film_crate_rest.png", view: "table.crate", swing: 0, camera: CRATE_CAMERA },
    // 4 full-size close-up prop contact strips under live L3 light (unobstructed tabletop contact views)
    {
      file: "close_glasses.png",
      swing: 0,
      hideHands: true,
      camera: { from: [-0.02, 1.02, 0.74], aim: [0.30, 0.83, 0.25], fov: 34 },
    },
    {
      file: "close_money.png",
      swing: 0,
      hideHands: true,
      camera: { from: [-0.02, 0.94, 0.66], aim: [-0.26, 0.765, 0.30], fov: 32 },
    },
    {
      file: "close_desk.png",
      swing: 0,
      hideHands: true,
      camera: { from: [-0.14, 0.98, 0.62], aim: [-0.16, 0.752, 0.18], fov: 38 },
    },
    {
      file: "close_cards.png",
      swing: 0,
      hideHands: true,
      camera: { from: [0.0, 0.94, 0.76], aim: [0.0, 0.742, 0.40], fov: 34 },
    },
  ],
);

const roughReport = await captureTier(
  "rough",
  "public/models/table/table.rough.glb",
  "public/models/table/table_props.rough.glb",
  [
    { file: "rough_v1_rest.png", view: "room.v1", swing: 0 },
    { file: "rough_player_rest.png", view: "table.player", swing: 0 },
  ],
);

writeFileSync(
  resolve(OUT_WORK, "capture_report.json"),
  JSON.stringify({ width: WIDTH, height: HEIGHT, frame: FRAME, knockPeakRad: KNOCK_PEAK_RAD, filmReport, roughReport }, null, 2) + "\n",
);
console.log("Pass 2 capture complete.");

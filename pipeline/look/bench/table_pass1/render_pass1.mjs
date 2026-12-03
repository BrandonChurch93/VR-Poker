// Renders Phase 4 table unit (Pass 1) in the real Three.js scene under live L3 light
// (film and rough tiers), at rest and at exact lamp.knock far point (+0.153983 rad),
// without modifying src/. Copies V1 and T into out/work/table_pass1/ (read-only refs).
//
// Run from repo root:
//   node pipeline/look/bench/table_pass1/render_pass1.mjs

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";
import { root, at } from "../../../../tools/lib/paths.mjs";

const OUT_WORK = at("out", "work", "table_pass1");
mkdirSync(OUT_WORK, { recursive: true });

// Read-only copies of approved V1 and T into out/work/table_pass1/
copyFileSync(
  at("references", "approved", "VR Poker - R4 V1 - 2720x1530.png"),
  resolve(OUT_WORK, "ref_V1.png"),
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

async function captureTier(tier, glbRelPath, shots) {
  const t0 = now();
  const glbPath = resolve(root, glbRelPath);
  const b64 = readFileSync(glbPath).toString("base64");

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

    // Draw initial frame so scene graph & stand-ins are populated
    await page.evaluate((frame) => window.vrPoker.still("room.v1", frame), FRAME);

    // Hide stand-in table structure meshes (keep all loose props, chairs, room, and men!)
    const hidden = await page.evaluate((names) => {
      const target = new Set(names);
      let top = window.vrPokerWorld.bench.group;
      while (top.parent) top = top.parent;
      const found = [];
      top.traverse((o) => {
        const sid = o.userData?.standIn;
        if (sid && target.has(sid)) {
          o.visible = false;
          found.push({ name: o.name, standIn: sid });
        }
      });
      return found;
    }, [...TABLE_STANDINS]);

    // Load our Pass 1 table GLB at room origin (0, 0, 0) with castShadow + receiveShadow
    const loaded = await page.evaluate(async (encoded) => {
      const raw = atob(encoded);
      const bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      await window.vrPokerWorld.bench.addHead(bytes.buffer, [0, 0, 0], 0);
      const added = window.vrPokerWorld.bench.group.children.at(-1);
      const meshes = [];
      if (added) {
        added.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
            meshes.push({
              name: o.name,
              material: o.material?.name || o.material?.type,
              castShadow: o.castShadow,
              receiveShadow: o.receiveShadow,
            });
          }
        });
      }
      return meshes;
    }, b64);

    // Build base take so we can cleanly set rest vs lamp.knock far point
    const baseTakeText = await page.evaluate(async () => {
      const t = await window.vrPoker.makeTake({ preset: "hand.before-draw", seed: 1987 });
      await window.vrPoker.loadTake(t.text);
      return t.text;
    });
    const baseTakeObj = JSON.parse(baseTakeText);

    const results = [];
    for (const shot of shots) {
      const takeObj = structuredClone(baseTakeObj);
      if (takeObj.slices?.room) {
        for (const entry of takeObj.slices.room) {
          const r = entry[1];
          if (r?.lamp) {
            r.lamp.swing = shot.swing;
            r.lamp.swingZ = 0;
            r.lamp.swingSpeed = 0;
            r.lamp.swingZSpeed = 0;
          }
        }
      }
      await page.evaluate(async (obj) => {
        await window.vrPoker.loadTake(obj);
      }, takeObj);

      const dataUrl = await page.evaluate(({ view, frame }) => window.vrPoker.still(view, frame), {
        view: shot.view,
        frame: FRAME,
      });
      const outPath = resolve(OUT_WORK, shot.file);
      writeFileSync(outPath, pngOf(dataUrl));
      results.push({ ...shot, outPath });
      console.log(`[${tier}] wrote ${shot.file} (${shot.view}, swing=${shot.swing})`);
    }

    console.log(`[${tier}] done in ${seconds(t0).toFixed(1)}s | hidden=${hidden.length} | loadedMeshes=${loaded.length}`);
    return { tier, hidden, loaded, results };
  } finally {
    await opened.close();
  }
}

const filmReport = await captureTier("film", "public/models/table/table.film.glb", [
  { file: "film_v1_rest.png", view: "room.v1", swing: 0 },
  { file: "film_v1_knock.png", view: "room.v1", swing: KNOCK_PEAK_RAD },
  { file: "film_top_rest.png", view: "table.top", swing: 0 },
]);

const roughReport = await captureTier("rough", "public/models/table/table.rough.glb", [
  { file: "rough_v1_rest.png", view: "room.v1", swing: 0 },
]);

writeFileSync(
  resolve(OUT_WORK, "capture_report.json"),
  JSON.stringify({ width: WIDTH, height: HEIGHT, frame: FRAME, knockPeakRad: KNOCK_PEAK_RAD, filmReport, roughReport }, null, 2) + "\n",
);
console.log("Capture complete.");

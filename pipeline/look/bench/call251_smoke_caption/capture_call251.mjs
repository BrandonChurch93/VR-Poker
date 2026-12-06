#!/usr/bin/env node
// Call 251 (M160) verification capture:
// Renders seat views (`eyes_rough`, `eyes_film`, `v1_film`) under Join 37's main light rig
// and G3 working grade [1.13, 0.93, 0.93] with captions ON while Sal is speaking a live line
// and his built cigar is in his mouth.
// Usage: node pipeline/look/bench/call251_smoke_caption/capture_call251.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";

const outDir = resolve("pipeline/look/bench/call251_smoke_caption");
mkdirSync(outDir, { recursive: true });

async function captureTier(tier, extraQuery = {}, label = tier) {
  const started = now();
  const opened = await openPage({
    width: 1280,
    height: 720,
    tier,
    seed: 2,
    query: { preset: "hand.whole", captions: "on", ...extraQuery },
  });

  try {
    const { page } = opened;
    await page.evaluate(async () => {
      window.vrPoker.reset(2, "hand.whole");
      window.vrPoker.setCaptions(true);
      await window.vrPoker.ready;
    });

    // Step forward until Sal has a live caption on screen AND is at rest / speaking (cigar in mouth).
    let hit = null;
    for (let i = 0; i < 600 && !hit; i++) {
      hit = await page.evaluate(() => {
        for (let k = 0; k < 10; k++) {
          window.vrPoker.step(2);
          const w = window.vrPoker.state();
          const salCap = w.ui.captions.find((c) => c.speaker === "Sal" && c.place && c.text.length >= 12);
          if (salCap && w.men.Sal.action === "idle") {
            return {
              tick: w.tick,
              lineId: salCap.lineId,
              text: salCap.text,
              place: salCap.place,
              salAction: w.men.Sal.action,
            };
          }
          if (w.game.over) return { gameOver: true };
        }
        return null;
      });
      if (hit?.gameOver) throw new Error("Reached game over without finding a Sal caption frame");
    }

    if (!hit) throw new Error("Did not find a live Sal caption frame within step budget");

    let eyesFile = null;
    if (extraQuery.lamp === undefined) {
      const eyesPng = pngOf(
        await page.evaluate(() => {
          window.vrPoker.setCamera(null);
          return window.vrPoker.still("eyes");
        }),
      );
      eyesFile = resolve(outDir, `eyes_${label}.png`);
      writeFileSync(eyesFile, eyesPng);
    }

    let v1File = null;
    if (tier === "film") {
      const v1Png = pngOf(
        await page.evaluate(() => {
          window.vrPoker.setCamera(null);
          return window.vrPoker.still("room.v1");
        }),
      );
      const name = extraQuery.lamp === "0" ? "lamp_out_film.png" : `v1_${label}.png`;
      v1File = resolve(outDir, name);
      writeFileSync(v1File, v1Png);
    }

    const stats = await page.evaluate(() => window.vrPoker.stats());
    console.log(
      `[${label}] Captured Call 251 frame at tick ${hit.tick} (${hit.lineId}: ${JSON.stringify(hit.text)}) draws=${stats.perSample.calls} in ${seconds(started).toFixed(1)} s`,
    );
    return {
      tier,
      lamp: extraQuery.lamp === undefined ? 1 : Number(extraQuery.lamp),
      tick: hit.tick,
      lineId: hit.lineId,
      captionText: hit.text,
      captionPlace: hit.place,
      salAction: hit.salAction,
      draws: stats.perSample.calls,
      triangles: stats.perSample.triangles,
      eyesFile: eyesFile ? `pipeline/look/bench/call251_smoke_caption/eyes_${label}.png` : null,
      v1File: v1File
        ? `pipeline/look/bench/call251_smoke_caption/${extraQuery.lamp === "0" ? "lamp_out_film.png" : `v1_${label}.png`}`
        : null,
    };
  } finally {
    await opened.close();
  }
}

const rough = await captureTier("rough");
const film = await captureTier("film");
const lampOut = await captureTier("film", { lamp: "0" }, "lamp_out_film");
const manifest = { rough, film, lampOut };
writeFileSync(resolve(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log("Wrote manifest.json");

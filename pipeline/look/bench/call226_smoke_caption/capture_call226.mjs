#!/usr/bin/env node
// Call 226 pt 4 verification capture:
// Renders a clear seat frame (`still("eyes")`) on `rough` and `film` with captions ON
// while Sal is speaking a live line and his cigar is in his mouth, showing:
//   1. The smoke thread visibly rising from Sal's glowing built cigar ember tip.
//   2. Sal's live caption cleanly placed above his built head with zero crown overlap.
// Usage: node pipeline/look/bench/call226_smoke_caption/capture_call226.mjs rough
//        node pipeline/look/bench/call226_smoke_caption/capture_call226.mjs film
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";

const tier = process.argv[2] === "film" ? "film" : "rough";
const outDir = resolve(`out/work/call226_smoke_caption/${tier}`);
mkdirSync(outDir, { recursive: true });

const started = now();
const opened = await openPage({ width: 1280, height: 720, tier, seed: 2, query: { preset: "hand.whole", captions: "on" } });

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

  // Capture both the player's live seat view (`still("eyes")`) and the canonical straight-ahead seat view (`still("room.v1")`).
  const eyesPng = pngOf(await page.evaluate(() => {
    window.vrPoker.setCamera(null);
    return window.vrPoker.still("eyes");
  }));
  const v1Png = pngOf(await page.evaluate(() => {
    window.vrPoker.setCamera(null);
    return window.vrPoker.still("room.v1");
  }));
  const stats = await page.evaluate(() => window.vrPoker.stats());
  const seatFile = resolve(outDir, `seat_${tier}.png`);
  const v1File = resolve(outDir, `room_v1_${tier}.png`);
  writeFileSync(seatFile, eyesPng);
  writeFileSync(v1File, v1Png);

  const manifest = {
    tier,
    tick: hit.tick,
    lineId: hit.lineId,
    captionText: hit.text,
    captionPlace: hit.place,
    salAction: hit.salAction,
    draws: stats.perSample.calls,
    triangles: stats.perSample.triangles,
    seatFile,
    v1File,
  };
  writeFileSync(resolve(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  console.log(
    `[${tier}] Captured Call 226 seat frame at tick ${hit.tick} (line ${hit.lineId}: ${JSON.stringify(hit.text)}) draws=${stats.perSample.calls} in ${seconds(started).toFixed(1)} s`,
  );
} finally {
  await opened.close();
}

#!/usr/bin/env node
// Call 224 (M132 Scene follow-up) —
// 1. Capture unobstructed view of Sal's `deal the draw` midpoint (clearing the player's card fan) showing
//    both of Sal's hands, his laid-down cards, and the deck on both `film` and `rough`.
// 2. Capture 3-frame `puff his cigar` strips (start / middle / far) on both `film` and `rough` from the
//    player's seat (`still("eyes")`) plus a closer face/cigar verification camera so the real body clip,
//    face puff shape (mouthPucker / cheekSquint), and glowing red ember are clearly visible.
// Usage: node pipeline/look/bench/call224_scene/capture_call224.mjs rough
//        node pipeline/look/bench/call224_scene/capture_call224.mjs film
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";

const tier = process.argv[2] === "film" ? "film" : "rough";
const outDir = resolve(`out/work/call224_scene/${tier}`);
mkdirSync(outDir, { recursive: true });

// Elevated, angled table camera positioned ahead of the player's card fan and clear of neighbors' arms,
// showing both of Sal's hands, his laid-down cards, and the deck.
const DRAW_CAM = { place: [0.16, 1.44, 0.12], aim: [-0.01, 0.85, -0.46], fov: 48 };
// Closer camera angled slightly from Sal's left (+x) aimed between his mouth and cigar tip so both
// the face puff shape (mouthPucker / cheekSquint) AND the glowing red ember tip are clearly framed.
const PUFF_CLOSE_CAM = { place: [0.18, 1.24, 0.02], aim: [0.02, 1.19, -0.58], fov: 36 };

const started = now();
const opened = await openPage({ width: 1280, height: 720, tier, seed: 2, query: { preset: "hand.whole" } });
const result = { tier, puff: null, draw: null };

try {
  const { page } = opened;
  await page.evaluate(async () => {
    window.vrPoker.reset(2, "hand.whole");
    await window.vrPoker.ready;
  });

  const want = new Set(["puff his cigar", "deal the draw"]);
  const MAX_STEPS = 12000;
  for (let i = 0; i < MAX_STEPS && want.size > 0; i++) {
    const hit = await page.evaluate((wanted) => {
      for (let k = 0; k < 20; k++) {
        window.vrPoker.step(4);
        const w = window.vrPoker.state();
        const s = w.men.Sal;
        if (wanted.includes(s.action)) {
          return {
            found: s.action,
            tick: w.tick,
            variant: s.variant,
            actionSince: s.actionSince,
            actionUntil: s.actionUntil,
            gameOver: w.game.over,
          };
        }
        if (w.game.over) return { gameOver: true };
      }
      return null;
    }, [...want]);

    if (!hit) continue;
    if (hit.gameOver && !hit.found) break;

    if (hit.found === "puff his cigar") {
      want.delete("puff his cigar");
      const span = Math.max(8, hit.actionUntil - hit.actionSince);
      // 3 frames: start (~10%), middle (50% — peak chest draw + puff + ember), far (~85% — return to home)
      const targets = [
        { slot: "start", tick: Math.max(hit.tick, hit.actionSince + Math.min(8, Math.floor(span * 0.1))) },
        { slot: "middle", tick: Math.floor((hit.actionSince + hit.actionUntil) / 2) },
        { slot: "far", tick: Math.max(Math.floor((hit.actionSince + hit.actionUntil) / 2) + 4, hit.actionSince + Math.floor(span * 0.85)) },
      ];
      const frames = [];
      for (const t of targets) {
        const cur = await page.evaluate((targetTick) => {
          const w0 = window.vrPoker.state();
          const delta = Math.max(0, targetTick - w0.tick);
          if (delta > 0) window.vrPoker.step(delta);
          const w1 = window.vrPoker.state();
          window.vrPoker.setCamera(null);
          return { tick: w1.tick, action: w1.men.Sal.action, variant: w1.men.Sal.variant };
        }, t.tick);
        const seatPng = pngOf(await page.evaluate(() => window.vrPoker.still("eyes")));
        const stats = await page.evaluate(() => window.vrPoker.stats());
        const seatFile = resolve(outDir, `puff_${t.slot}_seat.png`);
        writeFileSync(seatFile, seatPng);

        const closePng = pngOf(
          await page.evaluate((cam) => {
            window.vrPoker.setCamera(cam.place, cam.aim, cam.fov);
            const url = window.vrPoker.still("eyes");
            window.vrPoker.setCamera(null);
            return url;
          }, PUFF_CLOSE_CAM),
        );
        const closeFile = resolve(outDir, `puff_${t.slot}_close.png`);
        writeFileSync(closeFile, closePng);

        frames.push({
          slot: t.slot,
          tick: cur.tick,
          action: cur.action,
          variant: cur.variant,
          draws: stats.perSample.calls,
          triangles: stats.perSample.triangles,
          seatFile,
          closeFile,
        });
      }
      result.puff = {
        variant: hit.variant,
        actionSince: hit.actionSince,
        actionUntil: hit.actionUntil,
        frames,
      };
      console.log(
        `[${tier}] puff his cigar #${hit.variant} [${hit.actionSince}..${hit.actionUntil}] ticks=${frames.map((f) => f.tick).join(",")}`,
      );
    } else if (hit.found === "deal the draw") {
      want.delete("deal the draw");
      const midTick = Math.floor((hit.actionSince + hit.actionUntil) / 2);
      const cur = await page.evaluate((targetTick) => {
        const w0 = window.vrPoker.state();
        const delta = Math.max(0, targetTick - w0.tick);
        if (delta > 0) window.vrPoker.step(delta);
        const w1 = window.vrPoker.state();
        return { tick: w1.tick, action: w1.men.Sal.action, variant: w1.men.Sal.variant };
      }, midTick);

      const drawPng = pngOf(
        await page.evaluate((cam) => {
          window.vrPoker.setCamera(cam.place, cam.aim, cam.fov);
          const url = window.vrPoker.still("eyes");
          window.vrPoker.setCamera(null);
          return url;
        }, DRAW_CAM),
      );
      const stats = await page.evaluate(() => window.vrPoker.stats());
      const file = resolve(outDir, `draw_unobstructed.png`);
      writeFileSync(file, drawPng);
      result.draw = {
        variant: cur.variant,
        actionSince: hit.actionSince,
        actionUntil: hit.actionUntil,
        tick: cur.tick,
        draws: stats.perSample.calls,
        triangles: stats.perSample.triangles,
        camera: DRAW_CAM,
        file,
      };
      console.log(
        `[${tier}] deal the draw #${cur.variant} [${hit.actionSince}..${hit.actionUntil}] midTick=${cur.tick} draws=${stats.perSample.calls}`,
      );
    }
  }

  if (want.size > 0) {
    throw new Error(`Did not reach actions: ${[...want].join(", ")}`);
  }

  writeFileSync(resolve(outDir, "manifest.json"), JSON.stringify(result, null, 2) + "\n");
  console.log(`[${tier}] Captured Call 224 frames in ${seconds(started).toFixed(1)} s`);
} finally {
  await opened.close();
}

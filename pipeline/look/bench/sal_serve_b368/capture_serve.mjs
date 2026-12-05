#!/usr/bin/env node
// B368 Sal's serve still capture:
// Four moments from the player's seat on both `film` and `rough` tiers, plus Sal's right side:
//   1. taking_payment  (Sal reaches forward to take the money)
//   2. reaching_under  (hand under the table's edge on the start's side)
//   3. sliding_carry   (hand carrying the glass along the table's way)
//   4. sliding_push    (put-down & follow-through push toward the player)
// Usage: node pipeline/look/bench/sal_serve_b368/capture_serve.mjs rough
//        node pipeline/look/bench/sal_serve_b368/capture_serve.mjs film
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";

const tier = process.argv[2] === "film" ? "film" : "rough";
const outDir = resolve(`out/work/sal_serve_b368/${tier}`);
mkdirSync(outDir, { recursive: true });

// Camera from Sal's right side (-x looking +x toward Sal, his torso lean, his left serving arm, and the table edge/felt).
const RIGHT_SIDE_CAM = { place: [-0.92, 1.12, -0.22], aim: [0.08, 0.86, -0.42], fov: 48 };

const started = now();
const opened = await openPage({ width: 1280, height: 720, tier, seed: 2, query: { preset: "hand.whole" } });
const report = { tier, moments: [] };

try {
  const { page } = opened;
  await page.evaluate(async () => {
    window.vrPoker.reset(2, "hand.whole");
    await window.vrPoker.ready;
    // Step 16 ticks to settle into a clean seated rest.
    window.vrPoker.step(16);
  });

  // Drive the 3 phases of a real bought whiskey glass serve (uid: "bought.serve_still").
  const baseTick = await page.evaluate(() => window.vrPoker.state().tick);
  const payStart = baseTick;
  const underStart = payStart + 16;
  const reachTicks = 149; // 2.48 s at 60 Hz
  const slideStart = underStart + reachTicks;
  const slideTicks = 79; // 1.31 s at 60 Hz

  const targets = [
    { name: "m1_taking_payment", tick: payStart + 10 },
    { name: "m2_reaching_under", tick: underStart + Math.floor(reachTicks * 0.55) },
    { name: "m3_sliding_carry", tick: slideStart + Math.floor(slideTicks * 0.42) },
    { name: "m4_sliding_push", tick: slideStart + Math.floor(slideTicks * 0.84) },
  ];

  const targetMap = new Map(targets.map((t) => [t.tick, t.name]));

  for (let tick = payStart; tick <= slideStart + slideTicks; tick++) {
    const phase =
      tick < underStart
        ? { phase: "taking_payment", since: payStart }
        : tick < slideStart
          ? { phase: "reaching_under", since: underStart }
          : { phase: "sliding", since: slideStart };

    await page.evaluate((p) => {
      const w = window.vrPoker.state();
      w.shop.serve = { uid: "bought.serve_still", item: "glass", phase: p.phase, since: p.since };
      // Ensure Sal stays in serve (not interrupted by random game move during the staged still capture).
      if (w.men?.Sal && w.men.Sal.action !== "serve") {
        w.men.Sal.action = "serve";
        w.men.Sal.actionSince = p.since;
        w.men.Sal.actionUntil = w.tick + 120;
      }
      window.vrPoker.step(1);
    }, phase);

    const name = targetMap.get(tick);
    if (!name) continue;

    // Re-apply world.shop.serve before still("eyes") because shopSystem clears it when no shop.orders entry exists.
    await page.evaluate((p) => {
      const w = window.vrPoker.state();
      w.shop.serve = { uid: "bought.serve_still", item: "glass", phase: p.phase, since: p.since };
      if (w.men?.Sal) {
        w.men.Sal.action = "serve";
        w.men.Sal.actionSince = p.since;
        w.men.Sal.actionUntil = w.tick + 120;
      }
      window.vrPoker.setCamera(null);
    }, phase);
    const seatPng = pngOf(await page.evaluate(() => window.vrPoker.still("eyes")));
    const seatPath = resolve(outDir, `${name}_seat.png`);
    writeFileSync(seatPath, seatPng);

    // Sal's right side still (all 4 moments on rough; carry + push on film to keep SwiftShader capture fast)
    let sidePath = null;
    if (tier === "rough" || name === "m3_sliding_carry" || name === "m4_sliding_push") {
      const sidePng = pngOf(
        await page.evaluate((cam) => {
          window.vrPoker.setCamera(cam.place, cam.aim, cam.fov);
          const url = window.vrPoker.still("eyes");
          window.vrPoker.setCamera(null);
          return url;
        }, RIGHT_SIDE_CAM),
      );
      sidePath = resolve(outDir, `${name}_right_side.png`);
      writeFileSync(sidePath, sidePng);
    }

    const info = await page.evaluate(() => {
      const w = window.vrPoker.state();
      const thing = w.things?.list?.find((t) => t.id === "bought.serve_still");
      return {
        tick: w.tick,
        salAction: w.men?.Sal?.action,
        serve: w.shop?.serve,
        thingP: thing ? thing.p.map((n) => +n.toFixed(4)) : null,
      };
    });
    report.moments.push({ name, seatPath, sidePath, ...info });
    console.log(`[${tier}] captured ${name} at tick ${info.tick} (action=${info.salAction}, phase=${info.serve?.phase}, thingP=${JSON.stringify(info.thingP)})`);
  }

  writeFileSync(resolve(outDir, "manifest.json"), JSON.stringify(report, null, 2));
  console.log(`[${tier}] done in ${seconds(now() - started).toFixed(1)}s -> ${outDir}`);
} finally {
  await opened.close();
}

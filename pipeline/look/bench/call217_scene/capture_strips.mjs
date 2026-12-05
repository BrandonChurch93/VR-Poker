#!/usr/bin/env node
// Call 217 (M130 Scene) — Capture 3-frame strips (start, middle, far point) for all 5 live Sal actions
// from the player's seat (`still("eyes")`, zero camera overrides, 1280x720) on a chosen tier (`rough` or `film`).
// Usage: node pipeline/look/bench/call217_scene/capture_strips.mjs rough
//        node pipeline/look/bench/call217_scene/capture_strips.mjs film
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";

const tier = process.argv[2] === "film" ? "film" : "rough";
const outDir = resolve(`out/work/call217_scene/${tier}`);
mkdirSync(outDir, { recursive: true });

const WANT = [
  { id: "01_look_cards", action: "look at his cards", label: "1. look at his cards" },
  { id: "02_draw", action: "deal the draw", label: "2. deal the draw" },
  { id: "03_push_bet", action: "push a bet", label: "3. push a bet" },
  { id: "04_shuffle", action: "shuffle", label: "4. shuffle" },
  { id: "05_puff", action: "puff his cigar", label: "5. puff his cigar" },
];

const started = now();
const opened = await openPage({ width: 1280, height: 720, tier, seed: 2, query: { preset: "hand.whole" } });
const manifest = [];
try {
  const { page } = opened;
  await page.evaluate(async () => {
    window.vrPoker.reset(2, "hand.whole");
    await window.vrPoker.ready;
  });

  const remaining = new Map(WANT.map((w) => [w.action, w]));
  const MAX_STEPS = 12000;
  for (let i = 0; i < MAX_STEPS && remaining.size > 0; i++) {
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
    }, [...remaining.keys()]);

    if (!hit) continue;
    if (hit.gameOver && !hit.found) break;
    if (hit.found) {
      const spec = remaining.get(hit.found);
      remaining.delete(hit.found);
      const span = Math.max(8, hit.actionUntil - hit.actionSince);
      // 3 frames: start (near beginning), middle (exact midpoint), far point (~80% through, before return).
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
          return { tick: w1.tick, action: w1.men.Sal.action, variant: w1.men.Sal.variant };
        }, t.tick);
        const png = pngOf(await page.evaluate(() => window.vrPoker.still("eyes")));
        const stats = await page.evaluate(() => window.vrPoker.stats());
        const file = resolve(outDir, `${spec.id}_${t.slot}.png`);
        writeFileSync(file, png);
        frames.push({
          slot: t.slot,
          tick: cur.tick,
          action: cur.action,
          variant: cur.variant,
          draws: stats.perSample.calls,
          triangles: stats.perSample.triangles,
          file,
        });
      }
      manifest.push({
        ...spec,
        tier,
        variant: hit.variant,
        actionSince: hit.actionSince,
        actionUntil: hit.actionUntil,
        frames,
      });
      console.log(
        `[${tier}] ${spec.id}: "${hit.found}" #${hit.variant} [${hit.actionSince}..${hit.actionUntil}] ticks=${frames.map((f) => f.tick).join(",")}`,
      );
    }
  }

  if (remaining.size > 0) {
    throw new Error(`Did not reach actions: ${[...remaining.keys()].join(", ")}`);
  }

  manifest.sort((a, b) => a.id.localeCompare(b.id));
  writeFileSync(resolve(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  console.log(`[${tier}] Captured all 5 strips (15 frames) in ${seconds(started).toFixed(1)} s`);
} finally {
  await opened.close();
}

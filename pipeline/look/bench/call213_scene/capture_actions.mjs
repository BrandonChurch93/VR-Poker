#!/usr/bin/env node
// Call 213 (M127 pt 4) — Capture Sal's 5 live actions from the player's seat on `rough` tier.
// Actions: (1) look at his cards, (2) deal the draw, (3) push a bet, (4) shuffle, (5) puff his cigar.
// Uses the live page (`openPage`, `hand.whole`, seed 2, `rough` tier, `still("eyes")` with zero camera overrides).
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";

const outDir = resolve("out/work/call213_scene");
mkdirSync(outDir, { recursive: true });

const WANT = [
  { id: "01_look_cards", action: "look at his cards", label: "1. Look at his cards (sleeve-cap from seat)" },
  { id: "02_draw", action: "deal the draw", label: "2. The draw (deal the draw)" },
  { id: "03_push_bet", action: "push a bet", label: "3. Bet pushed (push a bet)" },
  { id: "04_shuffle", action: "shuffle", label: "4. The shuffle (shuffle)" },
  { id: "05_puff", action: "puff his cigar", label: "5. Puff (puff his cigar)" },
];

const started = now();
const opened = await openPage({ width: 1280, height: 720, tier: "rough", seed: 2, query: { preset: "hand.whole" } });
const manifest = [];
try {
  const { page } = opened;
  await page.evaluate(async () => {
    window.vrPoker.reset(2, "hand.whole");
    await window.vrPoker.ready;
  });

  const remaining = new Map(WANT.map((w) => [w.action, w]));
  // Step through the live autoplay game until all 5 actions have been captured near their midpoint.
  const MAX_STEPS = 12000; // 48,000 ticks (800 s)
  for (let i = 0; i < MAX_STEPS && remaining.size > 0; i++) {
    const hit = await page.evaluate((wanted) => {
      for (let k = 0; k < 20; k++) {
        window.vrPoker.step(4);
        const w = window.vrPoker.state();
        const s = w.men.Sal;
        if (wanted.includes(s.action)) {
          const mid = Math.floor((s.actionSince + s.actionUntil) / 2);
          const toMid = Math.max(0, mid - w.tick);
          if (toMid > 0) window.vrPoker.step(toMid);
          const w2 = window.vrPoker.state();
          const s2 = w2.men.Sal;
          return {
            found: s.action,
            tick: w2.tick,
            action: s2.action,
            variant: s2.variant,
            actionSince: s2.actionSince,
            actionUntil: s2.actionUntil,
            gameOver: w2.game.over,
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
      const png = pngOf(await page.evaluate(() => window.vrPoker.still("eyes")));
      const stats = await page.evaluate(() => window.vrPoker.stats());
      const file = resolve(outDir, `${spec.id}.png`);
      writeFileSync(file, png);
      manifest.push({
        ...spec,
        tick: hit.tick,
        variant: hit.variant,
        actionSince: hit.actionSince,
        actionUntil: hit.actionUntil,
        draws: stats.perSample.calls,
        triangles: stats.perSample.triangles,
        file,
      });
      console.log(`${spec.id}: tick=${hit.tick} action="${hit.action}" #${hit.variant} [${hit.actionSince}..${hit.actionUntil}] draws=${stats.perSample.calls}`);
    }
  }

  if (remaining.size > 0) {
    throw new Error(`Did not reach actions: ${[...remaining.keys()].join(", ")}`);
  }

  manifest.sort((a, b) => a.id.localeCompare(b.id));
  writeFileSync(resolve(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  console.log(`Captured all 5 actions in ${seconds(started).toFixed(1)} s`);
} finally {
  await opened.close();
}

// The null row's trace: every tick's drawn hands and every thing's place, hashed, for one preset and seed.
import { createHash } from "node:crypto";
const arg = (name: string, or: string) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1]! : or; };
const R = `${arg("root", process.cwd())}/`;
const { startNight } = await import(`${R}src/capture/worldtake`);
const seed = Number(arg("seed", "1987"));
const last = Number(arg("ticks", "9300"));
const preset = arg("preset", "hand.whole");
const night = startNight({ preset, seed });
const w = night.engine.world;
const hh = createHash("sha256"), ht = createHash("sha256");
let held = 0, pinchSum = 0, curlSum = 0;
for (let t = 1; t <= last; t++) {
  night.engine.step(1);
  hh.update(JSON.stringify(w.hands));
  ht.update(JSON.stringify(w.things.list.map((x: any) => [x.id, x.p, x.q, x.heldBy, x.asleep])));
  for (const s of ["left", "right"] as const) { const h = w.hands[s]; if (h.holds !== null && h.gripBlend >= 1) held++; pinchSum += h.pinch; curlSum += h.curl[1]; }
}
console.log(`${preset} seed ${seed} ticks ${last}: hands ${hh.digest("hex").slice(0, 16)} things ${ht.digest("hex").slice(0, 16)} held-settled hand-ticks ${held} pinch sum ${pinchSum.toFixed(6)} index curl sum ${curlSum.toFixed(6)} captions ${w.ui.captions.length}`);

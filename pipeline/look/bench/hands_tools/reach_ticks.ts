// HOW FAR THE WRISTS GO, TICK BY TICK (ruling B1319, 3). Plays a preset by the made-up player's hands and reads, at
// every tick, each wrist's distance from the shoulder the sleeve is drawn from (sleeve.ts, shoulderFor: leaned with
// the bound on) and from the shoulder at rest, and how far the shoulder leans. Prints the farthest of each, the tick
// and what the hand held then, and how many ticks stood past the bound; the list is read before the night (B904).
//
//   [VRPOKER_HANDS_BOUND=1] npx tsx pipeline/look/bench/hands_tools/reach_ticks.ts --seed cfg|<n> [--ticks 9300] [--preset hand.whole] [--out <file.json>]
import { writeFileSync } from "node:fs";
import { startNight } from "../../../../src/capture/worldtake";
import { config } from "../../../../src/core/config";
import type { HandSide } from "../../../../src/core/world";
import { BOUND } from "../../../../src/hands/reach";
import { shoulderFor, shoulderOf } from "../../../../src/hands/sleeve";
import { readTheList } from "../../../../src/sound/testing/listread";

const arg = (name: string, or: string) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1]! : or; };
const d3 = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const list = await readTheList();
const seed = arg("seed", "cfg") === "cfg" ? config.seed : Number(arg("seed", "cfg"));
const last = Number(arg("ticks", "9300"));
const night = startNight({ preset: arg("preset", "hand.whole"), seed });
const w = night.engine.world;
const sides: HandSide[] = ["left", "right"];
const rows = sides.map((side) => ({ side, farLeaned: 0, farRest: 0, tick: 0, holds: null as string | null, leanMost: 0, past: 0, pastFrom: 0, pastTo: 0 }));
for (let t = 1; t <= last; t++) {
  night.engine.step(1);
  for (const r of rows) {
    const wrist = w.hands[r.side].wrist;
    const S = shoulderFor(r.side, wrist, config);
    const S0 = shoulderOf(r.side, config);
    const d = d3(wrist.p, S);
    r.leanMost = Math.max(r.leanMost, d3(S, S0));
    r.farRest = Math.max(r.farRest, d3(wrist.p, S0));
    if (d > r.farLeaned) { r.farLeaned = d; r.tick = w.tick; r.holds = w.hands[r.side].holds; }
    if (d > BOUND.reachM + 1e-6) { r.past++; if (!r.pastFrom) r.pastFrom = w.tick; r.pastTo = w.tick; }
  }
}
const out = { seed, ticks: last, boundOn: BOUND.on, boundM: BOUND.reachM, leanMostM: BOUND.leanMostM, listRead: list.said, hands: rows };
if (arg("out", "")) writeFileSync(arg("out", ""), JSON.stringify(out, null, 1));
console.log(list.said);
for (const r of rows)
  console.log(`seed ${seed} bound ${BOUND.on ? "on" : "off"} ${r.side}: farthest from the drawn shoulder ${r.farLeaned.toFixed(4)} m at tick ${r.tick} holding ${r.holds}; from the rest shoulder ${r.farRest.toFixed(4)}; lean most ${r.leanMost.toFixed(4)}; ticks past ${BOUND.reachM} m: ${r.past}${r.past ? ` (${r.pastFrom} to ${r.pastTo})` : ""}`);

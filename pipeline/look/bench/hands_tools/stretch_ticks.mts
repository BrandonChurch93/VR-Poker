// npx vite-node pipeline/look/bench/hands_tools/stretch_ticks.mts
// A print (the lead's B4254 (1)): how many ticks of three scripted nights (hand.whole, night.first, night.later, seed
// 1987, 7,400 ticks each) the upper-arm piece's drawn stretch (sleeve.ts, armAimDrawn) stands between 1 and 1.4, per
// sleeve, by tenths, with the runs and the longest run. Reads only; no bar.
import { startNight } from "../../../../src/capture/worldtake";
import { config } from "../../../../src/core/config";
import { SLEEVE, armAimDrawn } from "../../../../src/hands/sleeve";
import { tablePort } from "../../../../src/hands/table-port";
import { readTheList } from "../../../../src/sound/testing/listread";
const TICKS = 7400;
const EDGES = [1, 1.1, 1.2, 1.3, 1.4];
await readTheList();
for (const preset of ["hand.whole", "night.first", "night.later"]) {
  const night = startNight({ preset, seed: 1987 } as never);
  const world = night.engine.world as any;
  const before: Record<string, any[]> = { left: [], right: [] };
  for (const side of ["left", "right"]) (globalThis as any)["c_" + side] = { at1: 0, bins: [0, 0, 0, 0], full: 0, most: 1, mostTick: 0, runs: 0, inRun: false, longest: 0, run: 0 };
  let either = 0;
  for (let t = 1; t <= TICKS; t++) {
    night.engine.step(1);
    const heads = tablePort.headsDrawn?.(world) ?? [];
    let any = false;
    for (const side of ["left", "right"] as const) {
      const c = (globalThis as any)["c_" + side];
      const w0 = world.hands[side].wrist;
      const pose = { p: [...w0.p], q: [...w0.q], heads };
      const s = armAimDrawn(side, pose as never, before[side].map((x) => ({ ...x, heads })) as never, config).stretch;
      before[side].unshift({ p: [...w0.p], q: [...w0.q] });
      before[side].length = Math.min(before[side].length, SLEEVE.easeTicks - 1);
      const between = s > 1 + 1e-9 && s < 1.4;
      if (!(s > 1 + 1e-9)) c.at1++;
      else if (s >= 1.4) c.full++;
      else c.bins[Math.min(3, Math.floor((s - 1) / 0.1 + 1e-9))]++;
      if (s > c.most) { c.most = s; c.mostTick = world.tick; }
      if (between) { any = true; c.run++; if (!c.inRun) { c.runs++; c.inRun = true; } c.longest = Math.max(c.longest, c.run); } else { c.inRun = false; c.run = 0; }
    }
    if (any) either++;
  }
  for (const side of ["left", "right"]) {
    const c = (globalThis as any)["c_" + side];
    const mid = c.bins.reduce((a: number, b: number) => a + b, 0);
    console.log(`PRINT ${preset} seed 1987, ${TICKS} ticks, ${side}: stretch 1: ${c.at1}; between 1 and 1.4: ${mid} (1-1.1 ${c.bins[0]}, 1.1-1.2 ${c.bins[1]}, 1.2-1.3 ${c.bins[2]}, 1.3-1.4 ${c.bins[3]}) in ${c.runs} runs, longest ${c.longest} ticks; 1.4 and over: ${c.full}; most ${c.most.toFixed(3)} at tick ${c.mostTick}`);
  }
  console.log(`PRINT ${preset}: ticks with either sleeve between 1 and 1.4: ${either} of ${TICKS}`);
}

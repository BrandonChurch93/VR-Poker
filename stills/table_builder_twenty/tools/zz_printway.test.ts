import { it } from "vitest";
import { config } from "../src/core/config";
import { startNight } from "../src/capture/worldtake";
import { TABLE, footprintOf, gapBetween, kindOf, thingById } from "../src/scenes/table";
import type { Thing } from "../src/core/world";
const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
const mm = (v: number) => (v * 1000).toFixed(1);
it.each([["night.later", 600], ["night.later", 1200], ["night.later", 2400]] as const)("print way %s snap %i", (preset, snap) => {
  const play = startNight({ preset, script: [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: snap, presses: [SNAP] }] });
  const w = play.engine.world;
  let print: Thing | undefined;
  let first = -1;
  let last: number[] | null = null;
  const steps: number[] = [];
  const through = new Map<string, { ticks: number; deep: number }>();
  let camera: Thing | undefined;
  let start: number[] = [];
  for (let i = 0; i < snap + 900; i++) {
    play.engine.step(1);
    if (!print) print = w.things.list.find((t) => t.kind === "print" && typeof t.data?.made === "string");
    if (!print || print.where === "away") continue;
    if (first < 0) {
      first = w.tick;
      camera = thingById(w.things, String(print.data.from));
      start = print.p.slice();
      console.log(`WAY ${preset} snap ${snap}: the print ${print.id} is in the room first on tick ${first} at (${mm(print.p[0])}, ${mm(print.p[1])}, ${mm(print.p[2])}); the camera ${camera?.id} is ${camera?.where}, held by ${camera?.heldBy}, at (${mm(camera!.p[0])}, ${mm(camera!.p[1])}, ${mm(camera!.p[2])})`);
    }
    if (last) steps.push(Math.hypot(print.p[0] - last[0], print.p[1] - last[1], print.p[2] - last[2]));
    last = print.p.slice();
    if (typeof print.data.goN === "number") {
      const under = print.p[1] - kindOf("print").size[1] / 2;
      for (const g of w.things.list) {
        if (g === print || g.where !== "table" || g.heldBy !== null) continue;
        const top = g.p[1] + kindOf(g.kind).size[1] / 2;
        if (top <= under + 1e-6) continue;
        if (Math.hypot(g.p[0] - print.p[0], g.p[2] - print.p[2]) > 0.3) continue;
        const gap = gapBetween(footprintOf(print), footprintOf(g));
        if (gap > 1e-6) continue;
        const was = through.get(`${g.id} (${g.kind})`) ?? { ticks: 0, deep: 0 };
        through.set(`${g.id} (${g.kind})`, { ticks: was.ticks + 1, deep: Math.max(was.deep, top - under) });
      }
    }
  }
  if (!print || first < 0) { console.log(`WAY ${preset} snap ${snap}: no print in the room`); return; }
  const moved = steps.map((d, i) => [d, i] as const).filter(([d]) => d > 1e-9);
  const least = Math.min(...w.things.list.filter((g) => g !== print && g.where === "table" && g.heldBy === null).map((g) => gapBetween(footprintOf(print!), footprintOf(g))));
  console.log(`WAY ${preset} snap ${snap}: it moved on ${moved.length} ticks, the last on tick ${first + 1 + (moved[moved.length - 1]?.[1] ?? 0)}; longest step ${(Math.max(0, ...moved.map(([d]) => d)) * 1000).toFixed(2)} mm; from where the paper stood to its end ${mm(Math.hypot(print.p[0] - start[0], print.p[2] - start[2]))} mm seen from above; it ends at (${mm(print.p[0])}, ${mm(print.p[1])}, ${mm(print.p[2])}), ${mm(Math.hypot(print.p[0] - camera!.p[0], print.p[2] - camera!.p[2]))} mm from the camera's middle, ${print.where}, at rest ${print.asleep}, on a way ${Boolean(print.data.path)}, ${(least * 1000).toFixed(2)} mm from the nearest thing on the table, its underside ${((print.p[1] - kindOf("print").size[1] / 2 - TABLE.feltY) * 1000).toFixed(2)} mm over the felt`);
  console.log(`WAY ${preset} snap ${snap}: on its way its outline, seen from above, was over or in a thing whose top was higher than its underside: ${through.size === 0 ? "none" : [...through.entries()].map(([id, v]) => `${id} on ${v.ticks} ticks, the top ${mm(v.deep)} mm over its underside at the most`).join("; ")}`);
}, 120000);

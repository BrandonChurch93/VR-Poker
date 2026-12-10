import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { TABLE, footprintOf, gapBetween, kindOf } from "../src/scenes/table";
import type { Thing } from "../src/core/world";
const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
const mm = (v: number) => (v * 1000).toFixed(1);
it("print stand", () => {
  const play = startNight({ preset: "night.later", script: [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: 600, presses: [SNAP] }] });
  const w = play.engine.world;
  let print: Thing | undefined;
  for (let i = 0; i < 700 && !(print && print.where !== "away"); i++) {
    play.engine.step(1);
    print = w.things.list.find((t) => t.kind === "print" && typeof t.data?.made === "string");
  }
  const fp = footprintOf(print!);
  const xs = fp.map((c) => c[0]), zs = fp.map((c) => c[1]);
  console.log(`STAND tick ${w.tick}: the print's own outline where the paper stood, by its own turn: x ${mm(Math.min(...xs))} to ${mm(Math.max(...xs))}, z ${mm(Math.min(...zs))} to ${mm(Math.max(...zs))}; underside ${mm(print!.p[1] - kindOf("print").size[1] / 2 - TABLE.feltY)} mm over the felt; q (${print!.q.map((v) => v.toFixed(4)).join(", ")})`);
  for (const g of w.things.list) {
    if (g === print || g.where !== "table") continue;
    const gap = gapBetween(fp, footprintOf(g));
    if (gap > 0.03) continue;
    console.log(`STAND ${g.id} (${g.kind}) at (${mm(g.p[0])}, ${mm(g.p[2])}): outline ${mm(gap)} mm from the print's, from ${mm(g.p[1] - kindOf(g.kind).size[1] / 2 - TABLE.feltY)} to ${mm(g.p[1] + kindOf(g.kind).size[1] / 2 - TABLE.feltY)} mm over the felt`);
  }
}, 120000);

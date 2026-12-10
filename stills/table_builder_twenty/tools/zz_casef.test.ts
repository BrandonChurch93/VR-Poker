// A reading tool of table_builder_twenty's, no bar (the lead's B5655 (1), case F): over played nights with a
// bought camera (night.later, bought on tick 30, one snap), on the tick the print is first in the room (H): how
// many things on the table and in no hand stand within 3 mm of the print's outline where the paper stood, seen
// from above, or under it. The camera the print came out of is not counted. Reads alone.
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { TABLE, footprintOf, gapBetween, kindOf } from "../src/scenes/table";
import type { Thing } from "../src/core/world";
const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
const mm = (v: number) => (v * 1000).toFixed(1);
const tally = { nights: 0, noPrint: 0, any: 0, inside: 0, under: 0, near: 0 };
it.each([1, 2, 3, 5, 8].flatMap((s) => [600, 1200, 2400].map((t) => [s, t])))("case F, seed %i, snap %i", (seed, snap) => {
  const play = startNight({ preset: "night.later", seed, script: [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: snap, presses: [SNAP] }] });
  const w = play.engine.world;
  let print: Thing | undefined;
  for (let i = 0; i < snap + 200 && !(print && print.where !== "away"); i++) {
    play.engine.step(1);
    print = w.things.list.find((t) => t && t.kind === "print" && typeof t.data?.made === "string");
  }
  tally.nights++;
  if (!print || print.where === "away") { tally.noPrint++; console.log(`CASEF seed ${seed}, snap ${snap}: no print in the room by tick ${w.tick}`); return; }
  const under = print.p[1] - kindOf("print").size[1] / 2;
  const inside: string[] = [], below: string[] = [], near: string[] = [];
  for (const t of w.things.list) {
    if (!t || t === print || t.id === print.data.from || t.where !== "table" || t.heldBy !== null) continue;
    const g = gapBetween(footprintOf(print), footprintOf(t));
    if (g > 0.003) continue;
    const top = t.p[1] + kindOf(t.kind).size[1] / 2;
    const s = `${t.id} (${t.kind}, owner ${String(t.owner)}) gap ${mm(g)} top ${mm(top - TABLE.feltY)}`;
    if (g <= 1e-9 && top > under + 1e-9) inside.push(s); else if (g <= 1e-9) below.push(s); else near.push(s);
  }
  if (inside.length + below.length + near.length) tally.any++;
  if (inside.length) tally.inside++;
  if (below.length) tally.under++;
  if (near.length) tally.near++;
  console.log(`CASEF seed ${seed}, snap ${snap}: H tick ${w.tick}, the print at (${mm(print.p[0])}, ${mm(print.p[2])}), underside ${mm(under - TABLE.feltY)} mm over the felt. Outline over a thing whose top is higher than the underside: ${inside.length} [${inside.join("; ")}]. Over a thing that is under it: ${below.length} [${below.join("; ")}]. Within 3 mm beside: ${near.length} [${near.join("; ")}]`);
  console.log(`CASEF TALLY so far: nights ${tally.nights}, no print ${tally.noPrint}, with any thing ${tally.any}, with a thing the outline is in ${tally.inside}, with a thing under ${tally.under}, with a thing within 3 mm beside ${tally.near}`);
}, 120000);

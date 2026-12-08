// THE ROCKET BOUGHT AFTER THE FLARE (the lead's B4071 (2), Dec 8, 2026, from the shop's 90 nights: "with the
// flare bought first and lying on the felt, the rocket finds no free felt place in 88 of 88 nights and goes
// to the floor at (0.352, 0.02, 0.86); with no flare it gets the felt at (0.200, 0.140) in 88 of 90. Red row
// first on your branch: with the flare bought first the rocket gets a felt place (the control's 88 of 90 as
// the bar), and the reverse order (rocket first, then the flare) measured in the same row").
//
// The nights are the shop's own (src/capture/worldtake, `makeWorldTake`; his tool servewhere.ts): a preset
// and a seed, the buys pressed by script ("shop.buy:flare" on tick 20, "shop.buy:bottle_rocket" on tick 40;
// the control: the rocket alone on tick 40), read at tick 1200. TEN of his ninety are read here, not all
// ninety (they take 2 min 24 s a set by his print): seed 1 of each of his nine presets, and hand.showdown
// seed 5, one of the two where the control itself goes by the floor.
//
// THE BAR: on every one of these nights where the rocket bought alone lies on the felt at tick 1200, the
// rocket bought after the flare lies on the felt at tick 1200 too (the control as the bar, night by night).
// The reverse order (the rocket on tick 20, the flare on tick 40) is printed and counted, not asked.
// RED when written: no mend is made before the row. MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import type { Thing } from "../src/core/world";
import { orderKind, serveSide, serveStart, servePlacesOf } from "../src/scenes/table/bought";
import { blockersOf, firstClear, gapBetween, shapeAt } from "../src/scenes/table/landing";

const TICKS = 1200;
const NIGHTS: [string, number][] = [
  ["night.first", 1], ["night.later", 1], ["hand.ante", 1], ["hand.deal", 1], ["hand.before-draw", 1],
  ["hand.draw", 1], ["hand.after-draw", 1], ["hand.pot", 1], ["hand.showdown", 1], ["hand.showdown", 5],
];
const f = (v: number) => v.toFixed(3);
/** One night with the buys pressed: where `want` lies at the end, and what its listed places said on the tick before it was made. */
const night = (preset: string, seed: number, buys: [number, string][], want: string) => {
  const take = makeWorldTake({ preset, seed, ticks: TICKS, script: buys.map(([tick, item]) => ({ tick, presses: [`shop.buy:${item}`] })) } as never);
  let made = -1;
  for (let t = 0; t <= TICKS && made < 0; t++) if ((worldAt(take, t).things.list as Thing[]).some((x) => x.kind === want)) made = t;
  if (made < 0) return { on: "not made", says: `${want} not made in ${TICKS} ticks` };
  const before = worldAt(take, made - 1).things.list as Thing[];
  const kind = orderKind(want)!;
  const places = servePlacesOf(want).map((pl) => {
    if (firstClear(before, kind, [pl], (at) => serveStart(kind, serveSide(at[0]))).landing) return "clear";
    const poly = shapeAt(kind, pl.at[0], pl.at[1], pl.yaw);
    let least = Infinity;
    let who = "its way";
    for (const b of blockersOf(before, true)) {
      const g = gapBetween(poly, b.poly);
      if (g < least) {
        least = g;
        who = b.what;
      }
    }
    return least <= 0 ? `under ${who}` : `blocked, nearest ${who} ${(least * 1000).toFixed(1)} mm`;
  });
  const other = before.filter((x) => (x.kind === "flare" || x.kind === "bottle_rocket") && x.kind !== want).map((x) => `the ${x.kind} lies on the ${x.where === "table" ? "felt" : x.where} at (${f(x.p[0])}, ${f(x.p[2])})`);
  const end = (worldAt(take, TICKS).things.list as Thing[]).find((x) => x.kind === want);
  const on = !end ? "gone" : end.where === "table" ? "felt" : end.where;
  return { on, says: `made on tick ${made}${other.length ? `, ${other.join(", ")}` : ""}; its ${places.length} places [${places.join("; ")}]; at tick ${TICKS} on the ${on}${end ? ` at (${f(end.p[0])}, ${f(end.p[1])}, ${f(end.p[2])})` : ""}` };
};

describe("the rocket bought after the flare gets a felt place where the rocket bought alone gets one (B4071 (2))", () => {
  it("ten of the shop's nights (seed 1 of his nine presets, and hand.showdown seed 5), the flare bought on tick 20 and the rocket on tick 40: at tick 1200 the rocket lies on the felt on every night where the rocket bought alone does; the reverse order printed", () => {
    const lines: string[] = [];
    const read: { name: string; alone: string; after: string; reverse: string }[] = [];
    for (const [preset, seed] of NIGHTS) {
      const alone = night(preset, seed, [[40, "bottle_rocket"]], "bottle_rocket");
      const after = night(preset, seed, [[20, "flare"], [40, "bottle_rocket"]], "bottle_rocket");
      const reverse = night(preset, seed, [[20, "bottle_rocket"], [40, "flare"]], "flare");
      const name = `${preset} seed ${seed}`;
      read.push({ name, alone: alone.on, after: after.on, reverse: reverse.on });
      lines.push(`${name}:\n    the rocket alone: ${alone.says}\n    the rocket after the flare: ${after.says}\n    the flare after the rocket: ${reverse.says}`);
    }
    const count = (k: "alone" | "after" | "reverse") => read.filter((r) => r[k] === "felt").length;
    console.log(
      `MEASURED the rocket and the flare, ${NIGHTS.length} nights of the shop's ninety:\n  ${lines.join("\n  ")}\n` +
        `  ON THE FELT at tick ${TICKS}: the rocket alone ${count("alone")} of ${read.length}; the rocket after the flare ${count("after")} of ${read.length}; the flare after the rocket ${count("reverse")} of ${read.length} (printed, not asked)`,
    );
    expect(count("alone"), "the nights where the rocket bought alone lies on the felt (the control)").toBeGreaterThanOrEqual(9);
    for (const r of read) if (r.alone === "felt") expect(r.after, `${r.name}: where the rocket bought after the flare lies at tick ${TICKS} (alone: the felt)`).toBe("felt");
  }, 240000);
});

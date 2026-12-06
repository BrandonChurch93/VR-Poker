// NO POSE OF THE MADE-UP PLAYER ASKS A WRIST FARTHER FROM ITS SHOULDER THAN AN ARM COMFORTABLY GOES (ruling B732, 2).
//
// The shoulders are fixed to the seat (src/hands/sleeve.ts, shoulderOf) and the arm is 0.56 m long. A wrist asked
// farther out than 0.50 m draws an arm at its full stretch across the picture. The ruling: no pose asks a wrist
// farther than 0.50 m from its own shoulder, except a reach over the felt (a thing taken from the felt, a thing put
// or tossed onto it, a knock), and the way back from one until the wrist is inside 0.50 m again.
//
// Counted at every tick of the made-up player's night `hand.whole` on seeds 1987, 2, 5 and 9, both wrists, by the
// name of the line of his script that last moved the hand; and for the poses themselves.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide } from "../src/core/world";
import { dist } from "../src/hands/math";
import { handsDoing } from "../src/hands/player-script";
import { shoulderOf } from "../src/hands/sleeve";

const SEEDS = [1987, 2, 5, 9];
const TICKS = 9300;
const SIDES: HandSide[] = ["left", "right"];
/** No pose asks a wrist farther from its shoulder than this, metres. */
export const COMFORT_M = 0.5;
/** The lines of the script that reach over the felt. */
const REACHES = new Set(["take", "put", "toss", "knock", "drop"]);

interface Count { ticks: number; farthestM: number; seed: number; tick: number }
const counted = (() => {
  let made: { past: Record<string, Count>; all: Record<string, number> } | null = null;
  return () => {
    if (made) return made;
    const past: Record<string, Count> = {};
    const all: Record<string, number> = {};
    for (const seed of SEEDS) {
      const night = startNight({ preset: "hand.whole", seed });
      const last: Record<HandSide, string> = { left: "rest", right: "rest" };
      const back: Record<HandSide, boolean> = { left: false, right: false };
      for (let tick = 0; tick < TICKS; tick++) {
        night.engine.step(1);
        const doing = handsDoing(night.engine.ctx.random);
        if (doing && doing.do !== "wait") last[doing.hand] = doing.do === "watch" || doing.do === "press" ? doing.do : doing.do;
        for (const side of SIDES) {
          const d = dist(night.engine.world.hands[side].wrist.p, shoulderOf(side, config));
          const reach = REACHES.has(last[side]);
          if (reach) back[side] = true;
          else if (d <= COMFORT_M) back[side] = false;
          const name = `${side} ${reach ? `reach (${last[side]})` : back[side] ? `back from a reach (${last[side]})` : last[side]}`;
          all[name] = (all[name] ?? 0) + 1;
          if (d > COMFORT_M) {
            const c = (past[name] ??= { ticks: 0, farthestM: 0, seed, tick });
            c.ticks++;
            if (d > c.farthestM) Object.assign(c, { farthestM: d, seed, tick });
          }
        }
      }
    }
    made = { past, all };
    return made;
  };
})();

describe("no pose asks a wrist farther than 0.50 m from its shoulder, but a reach over the felt (ruling B732, 2)", () => {
  it(
    "at every tick of hand.whole on seeds 1987, 2, 5 and 9: wrists past 0.50 m by the line that moved the hand, none outside the reaches",
    () => {
      const { past, all } = counted();
      const lines = Object.keys(all)
        .sort()
        .map((name) => `${name}: ${past[name]?.ticks ?? 0} of ${all[name]} ticks past ${COMFORT_M} m${past[name] ? `, farthest ${past[name].farthestM.toFixed(3)} m (seed ${past[name].seed} tick ${past[name].tick})` : ""}`);
      console.log(`wrists past ${COMFORT_M} m from their shoulders, by action\n${lines.join("\n")}`);
      const outside = Object.entries(past).filter(([name]) => !name.includes("reach"));
      expect(outside.map(([name, c]) => `${name}: ${c.ticks} ticks, farthest ${c.farthestM.toFixed(3)} m (seed ${c.seed} tick ${c.tick})`)).toEqual([]);
    },
    120_000,
  );
});

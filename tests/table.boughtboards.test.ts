// NO BOUGHT THING RESTS ON THE BOARDS (the lead's B4492 (3), Dec 8, 2026: "a TEST row, red first, on your
// three pairs: at the take's end no bought thing rests on the boards"). On T's table, when the first of two
// buys stands on its list's first place, the second of some pairs finds no felt place by the search
// (tests/table.serve.pairs.test.ts) and the serve sends it by the floor: it comes to rest on the boards beside
// the table, where the player's hand does not come (the hands' print of 8:02 PM, STATED by the lead: the wrist
// would stand 979 mm from the shoulder; the arm is 560 mm). The thing is paid for and lost to the player.
//
// The three pairs are those of the second builder's print (a) of B4424: night.later, seed 1987, the first
// pressed at tick 300, the second 60 ticks after the first is handed over, the take 45 seconds longer.
// MEASURED before any mend (9b6eac12): in each of the three the second rests on the boards at
// (0.352, 0.860), 929 mm from the table's middle (the table's radius is 600 mm), from tick 821 to the end.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { ScriptRow } from "../src/core/inputs";
import type { Thing } from "../src/core/world";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { TABLE } from "../src/scenes/table/layout";
import { halfOf } from "../src/scenes/table/things";

const PRESET = "night.later";
const SEED = 1987;
const PRESS_FIRST = 300;
const AFTER = 60;
const PAIRS = [["whiskey_bottle", "peanuts"], ["peanuts", "camera"], ["camera", "firecrackers"]] as const;
const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
/** The head as the three pairs' print holds it: no turn, 35 degrees down. */
const HEAD_Q = [-Math.sin((35 * Math.PI) / 360), 0, 0, Math.cos((35 * Math.PI) / 360)];
type Shop = { bought: { uid: string; item: string; tick: number }[] };
type Wd = { things: { list: Thing[] }; shop: Shop };
const isBought = (t: Thing) => Boolean(t) && (t.id.startsWith("bought.") || String(t.data?.order ?? "").startsWith("bought."));
/** Does a thing rest on the boards: in no hand, in the room, its underside within 2 mm of the floor. */
const onBoards = (t: Thing) => t.where !== "away" && t.heldBy === null && Math.abs(t.p[1] - halfOf(t)) < 0.002;

describe("no bought thing rests on the boards (B4492 (3))", () => {
  for (const [first, second] of PAIRS) {
    it(`${first} then ${second} on T's table: at the take's end no bought thing rests on the boards`, () => {
      const head: ScriptRow = { tick: 0, head: { p: EYE, q: HEAD_Q } as never };
      const alone = makeWorldTake({ preset: PRESET, seed: SEED, ticks: PRESS_FIRST + 600, script: [head, { tick: PRESS_FIRST, presses: [`shop.buy:${first}`] }] } as never);
      const handed = (worldAt(alone, PRESS_FIRST + 600) as unknown as Wd).shop.bought[0];
      expect(handed, `${first} is handed over within 600 ticks of its press`).toBeTruthy();
      const pressSecond = handed.tick + AFTER;
      const ticks = pressSecond + 45 * config.clock.tickHz;
      const take = makeWorldTake({
        preset: PRESET, seed: SEED, ticks,
        script: [head, { tick: PRESS_FIRST, presses: [`shop.buy:${first}`] }, { tick: pressSecond, presses: [`shop.buy:${second}`] }],
      } as never);
      const end = worldAt(take, ticks) as unknown as Wd;
      expect(end.shop.bought.map((b) => b.item), "both orders are handed over by the take's end").toEqual([first, second]);
      const bought = end.things.list.filter(isBought);
      expect(bought.length, "the bought things in the list at the take's end").toBeGreaterThanOrEqual(2);
      const lost = bought.filter(onBoards).map((t) => {
        const far = Math.hypot(t.p[0], t.p[2]);
        return `${t.id} (${t.kind}) at (${t.p[0].toFixed(3)}, ${t.p[1].toFixed(3)}, ${t.p[2].toFixed(3)}), ${(far * 1000).toFixed(0)} mm from the table's middle`;
      });
      console.log(`  BOUGHT ON THE BOARDS, ${first} then ${second} (presses ${PRESS_FIRST} and ${pressSecond}, end ${ticks}): ` +
        `${bought.length} bought things; on the boards ${lost.length}${lost.length ? `: ${lost.join("; ")}` : ""}; the table's radius ${(TABLE.radius * 1000).toFixed(0)} mm`);
      expect(lost, "bought things that rest on the boards at the take's end").toEqual([]);
    });
  }
});

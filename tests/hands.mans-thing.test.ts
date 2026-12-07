// A MAN'S OWN THING IS NOT HELD BY THE PLAYER'S HAND (the lead's B2843, 2; kit/13-SHOP.md, section 6: "He holds
// on, pulls back or covers them").
//
// MEASURED before this by the shop's builder (tests/shop.by-hands.test.ts on agent/shop-wire-next21, 2a405ebb): the
// scripted left hand takes hold of Donnie's own glass (held 290 of 360 ticks, carried 0.795 m) and Sal's (281
// ticks, 0.896 m); Vince's is knocked 0.08 m and not held.
//
// HELD HERE for each man's glass, by a hand that names the thing (the scripted hand) and by a hand that names
// nothing and only closes on it (as a tracked hand or a controller does): the hand holds it 0 ticks; the glass is
// not moved MOVED_M from where it stood, from the first tick of the ask to the end; and the fingers' closing is
// still told (world.hands.more.<side>.closedAt on a tick the wrist is within TOLD_WITHIN_M of the glass), which is
// what the shop hears as hands.grab.glass.<man>.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Vec3, World } from "../src/core/world";
import { dist } from "../src/hands/math";
import { scriptedHands } from "../src/hands/sources/scripted";
import type { HandsMore } from "../src/hands/state";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 1987;
const TICKS = 360;
const SIDE: HandSide = "left";
/** The most the glass may be moved by the hand from the first tick of the ask to the end, metres (the lead's bar). */
const MOVED_M = 0.005;
/** A closing is told for the glass when the wrist is this near its middle, metres (the shop's HAND_LENGTH_M is 0.19). */
const TOLD_WITHIN_M = 0.19;

interface Got {
  owner: string | null;
  held: number;
  asked: number;
  moved: number;
  closings: number;
  nearest: number;
  skipped: string[];
}
const reached = (id: string, named: boolean): Got => {
  const night = startNight({ preset: "night.later", seed: SEED });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let asks: string | null | undefined;
  const source = {
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      asks = inputs.hands[SIDE].holds;
      // a hand that names nothing: the take is by the closing fingers alone
      if (!named) delete (inputs.hands[SIDE] as { holds?: string | null }).holds;
      return inputs;
    },
  } as unknown as InputSource;
  night.setSource(source);
  night.engine.step(150);
  const thing = () => world.things.list.find((t) => t.id === id)!;
  const at = (): Vec3 => [...thing().p] as Vec3;
  const stood = at();
  hands.add([
    { do: "take", hand: SIDE, thing: id },
    { do: "rest", hand: SIDE },
  ]);
  const got: Got = { owner: thing().owner, held: 0, asked: 0, moved: 0, closings: 0, nearest: 9, skipped: [] };
  let closedWas = (world.hands as unknown as { more: HandsMore }).more[SIDE].closedAt;
  for (let i = 0; i < TICKS; i++) {
    night.engine.step(1);
    if (typeof asks === "string") got.asked++;
    if (world.hands[SIDE].holds === id) got.held++;
    got.moved = Math.max(got.moved, dist(at(), stood));
    const more = (world.hands as unknown as { more: HandsMore }).more[SIDE];
    const d = dist(world.hands[SIDE].wrist.p, thing().p);
    got.nearest = Math.min(got.nearest, d);
    // a closing told: closedAt takes a new tick
    if (more.closedAt >= 0 && more.closedAt !== closedWas && d <= TOLD_WITHIN_M && world.hands[SIDE].holds === null) got.closings++;
    closedWas = more.closedAt;
  }
  got.skipped = [...(hands as unknown as { skipped: string[] }).skipped];
  return got;
};

describe("a man's own glass", () => {
  for (const named of [true, false]) {
    it(`is not held and not moved by a hand that ${named ? "names it (the scripted hand)" : "only closes on it (no thing named)"}; the closing is told`, { timeout: 120_000 }, async () => {
      const read = await readTheList();
      console.log(`[mans-thing] list read: ${read.said.split("\n")[0]}`);
      const rows = (["Donnie", "Vince", "Sal"] as const).map((man) => ({ man, g: reached(`glass.${man}`, named) }));
      for (const { man, g } of rows)
        console.log(`[mans-thing] ${named ? "named" : "closing alone"}, glass.${man} (owner ${g.owner}): held ${g.held} of ${TICKS} ticks, asked on ${g.asked}; moved ${(g.moved * 1000).toFixed(1)} mm; closings told within ${TOLD_WITHIN_M} m: ${g.closings}; the wrist at the nearest ${(g.nearest * 1000).toFixed(0)} mm; skipped ${g.skipped.length}`);
      for (const { man, g } of rows) {
        expect(g.owner, `glass.${man}: its owner`).toBe(man);
        expect(g.held, `glass.${man}: held ticks`).toBe(0);
        expect(g.moved, `glass.${man}: moved, metres`).toBeLessThan(MOVED_M);
        expect(g.closings, `glass.${man}: closings told`).toBeGreaterThanOrEqual(1);
      }
    });
  }
});

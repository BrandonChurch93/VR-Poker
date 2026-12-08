// A SCRIPTED TAKE OF A THING THAT STANDS HOLDS IT (the lead's B2816, 1).
//
// MEASURED before the mend, on a merge with the join's 0d91cf4e, night.later, seed 1987, a take and then a rest by
// the scripted hands: the player's own glass (left hand and right hand), a bought glass, the bought camera and the
// bought ball were held 0 ticks, the hold asked on 432 to 452 ticks and nothing skipped; a bought lighter 433 ticks.
// All six are "fist" in the grip table. At the first tick of the ask the wrist stood where the script asked it and
// the palm's point was 0.103 to 0.194 m from the thing's middle (0.060 to 0.164 m off its body against the 0.042 m
// a closing hand reaches): the thing was no longer where it stood. The glass had been moved 14 to 21 mm 11 to 13
// ticks before the ask, and by the end the glass lay 72 to 158 mm, the camera 138 mm and the ball 207 mm from where
// they stood. The script went to the grasp by one reach with an arc of 20 mm and a tenth to a sixth of its length,
// and the open hand's solid swept into the thing.
//
// HELD HERE for each of the six: the hand holds the thing HELD_TICKS or more of the 480 ticks after the take is
// asked, the thing is not moved MOVED_M from where it stood before the hand holds it, and no line is skipped.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Vec3, World } from "../src/core/world";
import { dist } from "../src/hands/math";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 1987;
const TICKS = 480;
/** The least ticks of the 480 the hand holds the thing (MEASURED with the mend: 414 to 435; before it 0, 0, 0, 0, 0 and 433). */
const HELD_TICKS = 360;
/** The most the thing may be moved before it is held, metres (MEASURED before the mend: 0.014 to 0.021 m for the glass). */
const MOVED_M = 0.001;

interface Taken {
  id: string;
  kind: string;
  held: number;
  asked: number;
  movedBefore: number;
  skipped: string[];
}
/** One night: the thing is bought by `press` (null: it stands on the table already as `id`), then taken and the hand rested. */
const taken = (press: string | null, id: string | null, side: HandSide): Taken => {
  const night = startNight({ preset: "night.later", seed: SEED });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let asks: string | null | undefined;
  const source = {
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (press !== null && n === 30) inputs.presses.push(press);
      asks = inputs.hands[side].holds;
      n++;
      return inputs;
    },
  } as unknown as InputSource;
  night.setSource(source);
  const before = new Set(world.things.list.map((t) => t.id));
  let thing = id;
  for (let i = 0; i < 2400 && thing === null; i++) {
    night.engine.step(1);
    const made = world.things.list.find((t) => !before.has(t.id) && t.id.startsWith("bought"));
    if (made && made.asleep) thing = made.id;
  }
  expect(thing, `${press}: the bought thing lies on the table within 2,400 ticks`).not.toBeNull();
  night.engine.step(120);
  const at = (): Vec3 => [...world.things.list.find((t) => t.id === thing)!.p] as Vec3;
  const stood = at();
  const kind = world.things.list.find((t) => t.id === thing)!.kind;
  hands.add([
    { do: "take", hand: side, thing: thing! },
    { do: "rest", hand: side },
  ]);
  let held = 0;
  let asked = 0;
  let movedBefore = 0;
  for (let i = 0; i < TICKS; i++) {
    night.engine.step(1);
    if (typeof asks === "string") asked++;
    if (world.hands[side].holds === thing) held++;
    else if (held === 0) movedBefore = Math.max(movedBefore, dist(at(), stood));
  }
  return { id: thing!, kind, held, asked, movedBefore, skipped: [...(hands as unknown as { skipped: string[] }).skipped] };
};

const CASES: Array<{ name: string; press: string | null; id: string | null; side: HandSide; kind: string }> = [
  { name: "the player's own glass, left hand", press: null, id: "glass.You", side: "left", kind: "glass" },
  { name: "the player's own glass, right hand", press: null, id: "glass.You", side: "right", kind: "glass" },
  { name: "a bought glass", press: "shop.buy:glass", id: null, side: "left", kind: "glass" },
  { name: "the bought camera", press: "shop.buy:camera", id: null, side: "left", kind: "camera" },
  { name: "the bought ball", press: "shop.buy:ball", id: null, side: "left", kind: "ball" },
  { name: "a bought lighter", press: "shop.buy:lighter", id: null, side: "left", kind: "lighter" },
];

describe("a scripted take of a thing that stands", () => {
  it("holds the player's glass, a bought glass, the camera, the ball and the lighter, none of them pushed first", { timeout: 120_000 }, async () => {
    const read = await readTheList();
    console.log(`[take-standing] list read: ${read.said.split("\n")[0]}`);
    const rows = CASES.map((c) => ({ c, t: taken(c.press, c.id, c.side) }));
    for (const { c, t } of rows) console.log(`[take-standing] ${c.name}: ${t.id} kind ${t.kind}; held ${t.held} of ${TICKS} ticks, asked on ${t.asked}; moved ${(t.movedBefore * 1000).toFixed(1)} mm before it was held; skipped ${t.skipped.length}`);
    for (const { c, t } of rows) {
      expect(t.kind, `${c.name}: its kind`).toBe(c.kind);
      expect(t.skipped, `${c.name}: no line is skipped`).toEqual([]);
      expect(t.held, `${c.name}: held ticks`).toBeGreaterThanOrEqual(HELD_TICKS);
      expect(t.movedBefore, `${c.name}: moved before it was held, metres`).toBeLessThanOrEqual(MOVED_M);
    }
  });
});

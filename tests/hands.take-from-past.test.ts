// A SCRIPTED TAKE OF HIS ROLL FROM PAST IT HOLDS IT WHERE IT LIES (the joiner's trace of tests/game.endsbyhands,
// Dec 16, 2026; the lead's B8665: "the reproduced scripted roll shove/miss ... check both initial and after
// returning").
//
// MEASURED before the mend, CALL night of tests/game.endsbyhands, seed 1987: the left hand laid a stack past the
// line at (-0.115, 0.040) and was sent for roll.You.0, slid back by Sal to (-0.165, 0.292). The grip's wrist is on
// the player's side of the roll, the hand came from the far side: its solid went through the roll, which moved 188
// mm toward him (ticks 14875 to 14889), the fingers closed on nothing and the game refused the push as too few.
//
// HELD HERE, night.later, seed 1987, by the scripted hands and by ticks:
//   FROM PAST IT   a stack of his laid past the line by the left hand, then the roll taken: the roll is not moved
//                  MOVED_M before the hand holds it, and it is held HELD_TICKS or more of the ticks after.
//   FROM REST      the roll taken by the hand at rest (the way that met nothing before): the same two bars.
//   AFTER A RETURN the roll carried past the line and laid, taken again and laid home, the stack laid past the
//                  line again and the roll taken again: the same two bars on that last take.
// No line is skipped in any row.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Vec3, World } from "../src/core/world";
import { dist } from "../src/hands/math";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 1987;
const ROLL = "roll.You.0";
/** The ticks stepped after the roll's take is asked. */
const TICKS = 300;
/** The least of them the hand holds the roll (MEASURED with the mend: see the printed rows; before it 0 from past it). */
const HELD_TICKS = 150;
/** The most the roll may be moved before it is held, metres (the lead's B1382, 6: a bet moves no other thing over 5 mm). */
const MOVED_M = 0.005;
/** Where the script lays his bet past the line (player-script.ts, the pile's first spot as MEASURED in the trace). */
const BET: [number, number] = [-0.115, 0.04];

interface Row {
  held: number;
  movedBefore: number;
  skipped: string[];
  lay: Vec3;
}
const taken = (before: (stack: string, home: [number, number]) => ScriptStep[]): Row => {
  const night = startNight({ preset: "night.later", seed: SEED });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  night.setSource({ name: "scripted", gripBlend: 1, at: (tick: number, w: Readonly<World>): Inputs => (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w) } as unknown as InputSource);
  night.engine.step(120);
  const at = (): Vec3 => [...world.things.list.find((t) => t.id === ROLL)!.p] as Vec3;
  const home = at();
  const stack = world.things.list.find((t) => t.kind === "stack" && t.owner === "You" && t.where === "table" && t.data.spot === "pile")!.id;
  const lines = before(stack, [home[0], home[2]]);
  if (lines.length > 0) {
    hands.add(lines);
    for (let i = 0; i < 4000 && !hands.idle(); i++) night.engine.step(1);
    night.engine.step(60);
  }
  const lay = at();
  hands.add([{ do: "take", hand: "left", thing: ROLL }]);
  let held = 0;
  let movedBefore = 0;
  for (let i = 0; i < TICKS; i++) {
    night.engine.step(1);
    if (world.hands.left.holds === ROLL) held++;
    else if (held === 0) movedBefore = Math.max(movedBefore, dist(at(), lay));
  }
  return { held, movedBefore, skipped: [...(hands as unknown as { skipped: string[] }).skipped], lay };
};

const ROWS: Array<{ name: string; before: (stack: string, home: [number, number]) => ScriptStep[] }> = [
  { name: "from past it", before: (stack) => [{ do: "take", hand: "left", thing: stack }, { do: "put", hand: "left", at: BET }] },
  { name: "from rest", before: () => [] },
  {
    name: "after a return",
    before: (stack, home) => [
      { do: "take", hand: "left", thing: ROLL },
      { do: "put", hand: "left", at: BET },
      { do: "take", hand: "left", thing: ROLL },
      { do: "put", hand: "left", at: home },
      { do: "take", hand: "left", thing: stack },
      { do: "put", hand: "left", at: BET },
    ],
  },
];

describe("a scripted take of his roll", () => {
  it("holds the roll where it lies, from past it, from rest and after it came back, and does not push it first", { timeout: 240_000 }, async () => {
    await readTheList();
    const rows = ROWS.map((r) => ({ r, t: taken(r.before) }));
    for (const { r, t } of rows) console.log(`[take-from-past] ${r.name}: the roll lay at (${t.lay[0].toFixed(3)}, ${t.lay[2].toFixed(3)}); held ${t.held} of ${TICKS} ticks; moved ${(t.movedBefore * 1000).toFixed(1)} mm before it was held; skipped ${t.skipped.length}`);
    for (const { r, t } of rows) {
      expect(t.skipped, `${r.name}: no line is skipped`).toEqual([]);
      expect(t.movedBefore, `${r.name}: the roll moved before it was held, metres`).toBeLessThanOrEqual(MOVED_M);
      expect(t.held, `${r.name}: ticks the left hand holds the roll`).toBeGreaterThanOrEqual(HELD_TICKS);
    }
  });
});

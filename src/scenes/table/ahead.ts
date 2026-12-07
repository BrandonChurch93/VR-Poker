// WHERE A THING WOULD COME TO REST IF THE HAND LET IT GO NOW: the table's own answer, played ahead on a copy.
//
// For the hand that sends a thing on by its last stroke (src/hands/sources/mouse.ts; rulings B1319, 2 c and d)
// and asks first where the thing would lie. The question was answered in the hands' port by `release` and
// `stepFreeThings` alone. That misses what the table does with a thing it does not let fly (letgo.ts; the
// lead's B1295, 3): where no speed keeps the thing off what stands, it is carried home by a way, and a way is
// stepped by `stepGoWays`; and a thing that has come to lie where it may not stay is sent on by
// `stepLetGoRest`. Played with `stepFreeThings` alone such a thing never moves on the copy, and the answer was
// the place it was let go at. MEASURED Dec 6, 2026 on d3d8166d + the hands' 011395db + the table's 9f6e5ece:
// the keys sent to (0, 0.06) were let go at (-0.0671, 0.1675), 28.4 mm inside the ashtray's outline with their
// underside level with its top, and the table carried them home, 414.4 mm from the place asked for.
//
// Here the copy is stepped by the table's own steps for a thing nobody holds, in the order of index.ts: the
// paths, the ways, the free things, the rule of the rest. Not played: the hands (the copy is stepped with no
// hand at the table: nothing is pushed by a wrist), the men's fans, the liquids, and THE GAME: a roll or the
// keys past the player's line stay on the copy as his move; whether the game then refuses them and they go
// home after game.commitSeconds (B1370, 1; letgo.ts, sendRefusedHome) is the game's to say, not this answer's.
import type { ThingsSlice, Vec3 } from "../../core/world";
import { clockNumbers } from "../../core/config";
import type { ClockNumbers } from "../../core/tick";
import { GO_WAY_KEYS, stepPaths } from "./cards";
import { AHEAD_TALLY, stepGoWays, stepLetGoRest } from "./letgo";
import { homeOf, release } from "./queries";
import { stepFreeThings } from "./things";

export const REST_AHEAD = {
  /** The most ticks played ahead (10 s: no slide, toss or way on the table lasts as long). */
  mostTicks: 600,
  /** A thing that is no thing of letgo.ts is at rest when it has not moved for this many ticks. */
  stillTicks: 3,
} as const;

export interface RestAhead {
  /** Where its middle lies at the end. */
  at: Vec3;
  /** True: it left the hand with a speed and came to lie by its own fall and slide. False: the table took it by a way (home, or to the free place nearest its home) at the let-go or after it lay. */
  flew: boolean;
  /** The ticks played from the let-go to its rest. */
  ticks: number;
  /** False when it had not come to rest in REST_AHEAD.mostTicks: `at` is then where it was at the last of them. */
  atRest: boolean;
  /** Where it lies at the end: "table", or "floor" and the rest of Thing.where. */
  where: string;
  /** The rule that sent it on by a way (letgo.ts, `data.letGoRule`; the lead's B1865, 2), the last when there were more; null when none did. */
  rule: string | null;
}

const ruleOf = (t: { data: Record<string, unknown> }): string | null => (typeof t.data.letGoRule === "string" ? t.data.letGoRule : null);
const onAWay = (data: Record<string, unknown>): boolean => data.path === true || GO_WAY_KEYS.some((key) => key in data);

/**
 * Where the thing `id`, now in a hand, would come to rest if it were let go on this tick with its middle at
 * `from` and the speed `v` (and the spin `w`), the table as it lies. Writes nothing: all of it is played on a
 * copy. Null when there is no such thing or it is in no hand.
 */
export const restOfLetGo = (things: ThingsSlice, id: string, from: Vec3, v: Vec3, tick = 0, w: Vec3 = [0, 0, 0], clock: ClockNumbers = clockNumbers()): RestAhead | null => {
  AHEAD_TALLY.rests++;
  if (!things.list.some((t) => t && t.id === id && t.heldBy !== null)) return null;
  const copy = structuredClone(things);
  const t = copy.list.find((x) => x && x.id === id)!;
  t.p = [from[0], from[1], from[2]];
  release(copy, id, [v[0], v[1], v[2]], [w[0], w[1], w[2]]);
  let flew = !onAWay(t.data);
  let still = 0;
  for (let i = 0; i < REST_AHEAD.mostTicks; i++) {
    const was: Vec3 = [t.p[0], t.p[1], t.p[2]];
    stepPaths(copy, tick + i);
    stepGoWays(copy);
    stepFreeThings(copy, clock, tick + i);
    if (stepLetGoRest(copy, homeOf).includes(id)) flew = false;
    still = t.p[0] === was[0] && t.p[1] === was[1] && t.p[2] === was[2] ? still + 1 : 0;
    // A thing of letgo.ts is at rest when the rule of the rest has let it stay (its mark is taken off) or it is off the table; any other when it has stood still.
    const marked = t.data.letGo === true && t.where === "table";
    if (!onAWay(t.data) && !marked && (t.asleep || still >= REST_AHEAD.stillTicks) && still >= 1) return { at: [t.p[0], t.p[1], t.p[2]], flew, ticks: i + 1, atRest: true, where: t.where, rule: ruleOf(t) };
  }
  return { at: [t.p[0], t.p[1], t.p[2]], flew, ticks: REST_AHEAD.mostTicks, atRest: false, where: t.where, rule: ruleOf(t) };
};

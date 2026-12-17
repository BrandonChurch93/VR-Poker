// WHAT THE PLAYER DOES WITH A THING, SAID ONCE AS A ROW (the lead's B8053, B8056, B8063, Dec 15, 2026; the
// contract of edf502d71a: `what: "activity"` with a `cue`, `on` the one it is done to). The rows are read by the
// game's core (src/talk) and by the sound (src/sound/things.ts, stepActivities). Each cue is a plain string on a
// line that holds the word cue.
//
// TAKEN BY A HAND (sayTaken, from index.ts on the tick the player's hand takes a thing; not from a copy of the
// world that a hand plays ahead):
//   cue "pot.take"       a piece of the pot (its `data.spot` is "pot": a stack, a roll, the keys) is taken.
//                        `id` the piece, `on` "pot". Once a taking. Whether it is a theft is the core's to say.
//   cue "bottle.pickup"  the whiskey bottle is taken. `on` "You". Once a taking.
//   cue "beer.take"      a beer whose cap is on (`data.sealed`) is taken for the first time. `on` "You". Once a bottle.
//
// BROKEN (things.ts, breakOn, says the row and sets `data.broken`; stepBroken here does the rest):
//   cue "glass.smash" | "bottle.smash" | "beer.smash"   on the tick of the hit or landing that broke it.
//   A broken thing is no thing to take or pour: it lies where it broke, in no hand's reach (queries.ts,
//   grabbable), and BROKEN.cleanSeconds later it is cleared: one that has a place of its own on the table (a
//   man's glass, the player's glass, the house's whiskey bottle) comes back whole from the nearest man's hand as
//   a stray does (`came_back`), a glass empty, the bottle full; a bought one is away and stays broken (the
//   shop reads `data.broken`). One that broke on the floor and always comes back is brought by the strays' own
//   rule on the tick it lies still, as before. Until cleared, brokendraw.ts draws the pieces, even for purchases.
import type { ClockNumbers } from "../../core/tick";
import type { Thing, ThingsSlice, Vec3 } from "../../core/world";
import { comeBack } from "./queries";

const at3 = (t: Thing): Vec3 => [t.p[0], t.p[1], t.p[2]];
const byId = (things: ThingsSlice, id: string): Thing | undefined => things.list.find((t) => t && t.id === id);

/** The player's hand has taken the thing `id` on this tick. */
export const sayTaken = (things: ThingsSlice, id: string, tick: number): void => {
  const t = byId(things, id);
  if (!t || t.heldBy === null || !t.data) return;
  if (t.data.spot === "pot" && (t.kind === "stack" || t.kind === "roll" || t.kind === "keys")) {
    const cue = "pot.take";
    things.happened.push({ what: "activity", cue, id: t.id, at: at3(t), speed: 0, on: "pot" });
  }
  if (t.kind === "whiskey_bottle") {
    const cue = "bottle.pickup";
    things.happened.push({ what: "activity", cue, id: t.id, at: at3(t), speed: 0, on: "You" });
  }
  if (t.kind === "beer_bottle" && t.data.sealed === true && typeof t.data.takenTick !== "number") {
    t.data.takenTick = tick;
    const cue = "beer.take";
    things.happened.push({ what: "activity", cue, id: t.id, at: at3(t), speed: 0, on: "You" });
  }
};

export const BROKEN = {
  /** A broken thing is cleared this long after it broke, seconds. */
  cleanSeconds: 3,
  /** What a thing that comes back whole holds. */
  fill: { glass: 0, whiskey_bottle: 1 } as Record<string, number>,
} as const;

/** One tick of what is broken, after the free things have stepped and before the strays are brought back. */
export const stepBroken = (things: ThingsSlice, tick: number, clock: ClockNumbers): void => {
  for (const t of things.list) {
    if (!t || !t.data || t.data.broken !== true) continue;
    if (t.data.path !== true) {
      // A broken one holds nothing (the pours pass it over, glass.ts stepLiquids).
      if ("fill" in t.data && t.data.fill !== 0) t.data.fill = 0;
      if (t.where === "away" || t.where === "man" || t.heldBy !== null) continue;
      const since = typeof t.data.brokeTick === "number" ? tick - t.data.brokeTick : Infinity;
      if (since < Math.round(BROKEN.cleanSeconds * clock.tickHz)) continue;
      if (!comeBack(things, t, tick, clock)) {
        // No house replacement for a purchase. The shop still needs its broken flag.
        t.where = "away";
        t.v = [0, 0, 0];
        t.w = [0, 0, 0];
        t.asleep = true;
        continue;
      }
    }
    // Clear on the release tick itself. Otherwise the man's launch point draws a frame of shards.
    delete t.data.broken;
    delete t.data.brokeTick;
    delete t.data.brokeOn;
    delete t.data.brokeFill;
    if (t.kind in BROKEN.fill) t.data.fill = BROKEN.fill[t.kind]!;
  }
};

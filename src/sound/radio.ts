// The radio's order, as this folder's own tests and its fetch ahead see it (kit/12-SOUND.md, section 7:
// the four recordings of config.music.radio "in a seeded order, one after another with a short gap of
// static").
//
// THE GAME'S ORDER IS THE ROOM'S QUEUE, NOT THIS FILE (Decision B65). `stepRadio` of
// src/scenes/room/room.ts fills world.room.radio from world.room.radioQueue: its own seeded order,
// the night's first piece part way in, and a gap drawn by the seed inside the room's span
// (timing.radio.gapSeconds of src/scenes/room/layout.ts). The sound system only follows what
// world.room.radio says (src/sound/system.ts).
//
// What is here is a plain function of the seed and the tick, for two uses and no other:
//   - the made-up night of this folder's tests (src/sound/testing/night.ts), which has no room;
//   - the fetch of the next piece a little ahead, where a world keeps no queue (src/sound/index.ts).
// Its gap is not a number of its own: it is the low end of the room's span, the safe end for a fetch
// ahead (the next piece is never asked for later than the room could start it).
import type { ShowcaseConfig } from "../core/config";
import { valueAt } from "../core/random";
import type { ClockNumbers } from "../core/tick";
import { timing } from "../scenes/room/index";

export interface RadioNow {
  /** The piece playing at that tick, or null in the gap between two. */
  pieceId: string | null;
  /** The tick it began (for the gap: the tick the gap began). */
  since: number;
}

const STREAM = 7001;

/** The gap of static between two pieces, in seconds: the low end of the room's span, the one number's own. */
export const radioGapSeconds = (): number => timing.radio.gapSeconds[0];

/** The order of one round of the four, shuffled by the seed; a round never opens with the piece the
 *  round before ended on. */
export const radioRound = (seed: number, round: number, c: ShowcaseConfig): string[] => {
  const ids = c.music.radio.map((p) => p.id);
  const order = [...ids];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(valueAt(seed, STREAM, round, i) * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (round > 0 && order.length > 1) {
    const before = radioRound(seed, round - 1, c);
    if (order[0] === before[before.length - 1]) order.push(order.shift() as string);
  }
  return order;
};

/** What the radio plays at a tick of the night. `seconds` gives a piece's measured length where the
 *  shipped file's differs from the config's. */
export const radioAt = (seed: number, tick: number, clock: ClockNumbers, c: ShowcaseConfig, seconds?: (id: string) => number | undefined): RadioNow => {
  const ticks = (s: number) => Math.max(1, Math.round(s * clock.tickHz));
  const gap = ticks(radioGapSeconds());
  const length = (id: string) => ticks(seconds?.(id) ?? c.music.radio.find((p) => p.id === id)?.seconds ?? 0);
  const roundTicks = c.music.radio.reduce((sum, p) => sum + length(p.id) + gap, 0);
  if (roundTicks <= 0 || !c.music.radio.length) return { pieceId: null, since: 0 };
  const round = Math.floor(Math.max(0, tick) / roundTicks);
  let at = round * roundTicks;
  for (const id of radioRound(seed, round, c)) {
    const end = at + length(id);
    if (tick < end) return { pieceId: id, since: at };
    if (tick < end + gap) return { pieceId: null, since: end };
    at = end + gap;
  }
  return { pieceId: null, since: at };
};

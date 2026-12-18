// THE PAGE'S WANTS (the lead's B11161 and B11170, Dec 17, 2026): what the page asks of the loader on each draw,
// before the player reads the sound's rows. One place says it, so the live page (index.ts, draw), the model of a
// night's held lines (pipeline/sound/lib/heldnight.mjs) and a test that plays a night ask for the same things:
//   1. the radio's piece that is playing, and the one that comes next a little before the radio comes to it, while
//      its file is still "waiting" (not fetched);
//   2. a line the talk has answered with and that starts on a later tick (world.talk.coming), while its file is
//      "fetched" (here, and not decoded);
//   3. the first line of a play that is set off and has said nothing yet, on the same condition. The talk alone
//      knows these: whoever puts the night together hands its reader in (`linesSetOff`); with none given, none
//      is asked for. It reads and changes nothing, and nothing of it is kept in the world.
// This file knows nothing of the talk: it imports no file of src/talk.
import type { ClockNumbers } from "../core/tick";
import type { ShowcaseConfig } from "../core/config";
import type { World } from "../core/world";
import type { FileState } from "./loader";
import { radioAt } from "./radio";
import { TUNING } from "./tuning";

/** The first lines of the plays of a night that are set off and have said nothing yet (src/talk/system.ts has the talk's). */
export type LinesSetOff = (world: Readonly<World>) => readonly string[];

export interface PageWantsDeps {
  /** The loader's word on a file: `loader.fileState`. */
  fileState: (id: string) => FileState;
  clock: ClockNumbers;
  config: ShowcaseConfig;
  /** The talk's reader of the plays that are set off; none: the third want is not made. */
  linesSetOff?: LinesSetOff | null;
}

/** The ids to hand to `loader.want` on this draw, in the order above; each id once. Empty: nothing to ask. */
export const pageWants = (world: Readonly<World>, { fileState, clock, config, linesSetOff }: PageWantsDeps): string[] => {
  // The radio's piece is fetched a little before the radio comes to it.
  const now = world.room.radio.pieceId;
  // The room's own order says which comes next; where the room keeps none, the seeded round of radio.ts.
  const ahead = Math.round(TUNING.musicAheadSeconds * clock.tickHz);
  const queue = world.room.radioQueue;
  const soon = queue?.order.length ? (queue.endsAt - world.tick <= ahead ? (queue.order[queue.index + 1] ?? null) : null) : radioAt(world.seed, world.tick + ahead, clock, config).pieceId;
  const wanted = [now, soon].filter((id): id is string => id !== null && fileState(id) === "waiting");
  // A line the talk has answered with and that starts on a later tick is decoded before it starts.
  for (const line of world.talk.coming ?? []) if (fileState(line.lineId) === "fetched") wanted.push(line.lineId);
  // A play that is set off and has said nothing yet: its first line is decoded while it waits.
  if (linesSetOff) for (const id of linesSetOff(world)) if (fileState(id) === "fetched" && !wanted.includes(id)) wanted.push(id);
  return wanted;
};

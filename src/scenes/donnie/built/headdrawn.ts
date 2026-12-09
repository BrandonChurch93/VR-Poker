// world.men.Donnie.headDrawn: where Donnie's built head is drawn, summed when it is read (the lead's B2943 (2), B2948,
// B3017 (4), B3338 (1) and B3369). The sum is src/scenes/men/headsum.ts; this file gives it what is Donnie's: his
// book, the arms' table (arms.json) and the head's table (head.json, made by src/scenes/men/headtable.tool.ts).
// His own: the look's turn is taken off by the one share; his chest rises by the face player's breath, read at his body's whole step; with the
// face in steps his shoulders are still held between his body's steps while a card is on its way to him (his man.ts).
// No three.js and no file read: his system (../index.ts) loads this where no built file is held.
import type { ShowcaseConfig } from "../../../core/config";
import type { World } from "../../../core/world";
import { makeHeadSum, type HeadSummed, type HeadSumOptions, type HeadTable } from "../../men/headsum";
import { DONNIE } from "../character";
import arms from "./arms.json";
import table from "./head.json";
import { ACT_OF_LINE, BOOK, CLIP_NAMES, HOME_PERFORMANCE, playedFor } from "./played";

// The clips a laugh of his plays (his man.ts, `isLaughClip`: the puppet's laughs and the acts of the lines whose act is the laugh).
const LAUGH_CLIPS = "donnie.action.laugh.";
const LAUGH_ACTS: ReadonlySet<string> = new Set(Object.entries(ACT_OF_LINE).filter(([, action]) => action === "laugh").map(([line]) => `donnie.act.${line}.1`));

export const HEAD_SUM = makeHeadSum({
  man: "Donnie",
  character: DONNIE,
  book: BOOK,
  names: CLIP_NAMES,
  chain: arms.chain,
  table: table as HeadTable,
  clipOf: (action, variant) => playedFor(action, variant, CLIP_NAMES).name,
  sides: false,
  kept: false,
  breath: "face",
  cardHold: true,
  // The laugh laid over the action he is in, as his man.ts gives it to `laidOverOf`.
  laughOver: {
    home: HOME_PERFORMANCE,
    isLaugh: (name) => name.startsWith(LAUGH_CLIPS) || LAUGH_ACTS.has(name),
    clipOf: (variant, was, k) =>
      (was && was.line !== undefined && was.lineSince !== undefined ? BOOK.nameOf({ action: was.action, variant: was.variant, since: was.since, line: was.line, lineSince: was.lineSince }, k, CLIP_NAMES) : null) ?? playedFor("laugh", variant, CLIP_NAMES).name,
  },
});

/** The half sizes of his head's box and the least of them: the same on every tick. */
export const HEAD_DRAWN_SIZE = HEAD_SUM.size;
/** His head as drawn on `tick`. The face smooth, as the game's page draws it, unless `stepped` is given true. */
export const headDrawnAt = (world: Readonly<World>, tick: number, c: ShowcaseConfig, o: HeadSumOptions = {}): HeadSummed => HEAD_SUM.at(world, tick, c, o);
/** For a row: the pose the sum lays on `tick` and how much of a laugh it lays over it. */
export const headLaidAt = (world: Readonly<World>, tick: number, c: ShowcaseConfig, o: HeadSumOptions = {}): { name: string; step: number; laugh: number } => HEAD_SUM.laidAt(world, tick, c, o);
/** His head as drawn on the tick after `tick`, from the state of `tick` (a system that steps before the men reads it on its step to that tick). */
export const headDrawnNextAt = (world: Readonly<World>, tick: number, c: ShowcaseConfig, o: HeadSumOptions = {}): HeadSummed => HEAD_SUM.next(world, tick, c, o);

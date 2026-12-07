// The row a man's FACE plays (the lead's B2279 (2), Dec 7, 2026).
//
// A man's step takes a row up for his body on his own puppet step alone (ticks that 4 divides), so on the page his
// face rested through the first ticks of a row. His step now writes the row for his face on the tick it first reads
// the play in the world's talk (`faceLineId`, `faceLineSince`, `faceLineUntil` of his state, src/core/world.ts); his
// body's row (`lineId`, `lineSince`, `lineUntil`) keeps the puppet step. `faceRowWorld` hands the face player a
// world in which his row is the face's: the same object when the two are one (every tick but the 1 to 3 between
// the take-up and his next puppet step), a copy of his state alone when they differ. Nothing of his body reads it.
//
// One number of the face player moves his bones by the row: the breath's depth (deeper after a laugh's beats,
// src/faces/live.ts `breathAt`, read from the row and its first tick), which lifts his chest. MEASURED Dec 7,
// 2026, seed 2 to tick 30,000, the three men drawn with the face's row and with the body's on the 247 man-ticks
// they differ: of the face's parts `shapes`, `line` and `layers` differed (208 of 247) and `breath` on 8 (Sal 3,
// Donnie 5; depth 1 against 1.045 at tick 9,787); `head`, `shoulders` and `eyes` on none. `withBodyBreath` keeps
// the breath of his body's row on those ticks, so his bones change on his puppet steps alone
// (tests/scene.sal.joined: MEASURED without it, a change of pose at tick 13,747 between two puppet steps).
import type { ManState } from "../../core/world";
import type { ManName } from "../../game/events";

interface Men { men: Record<ManName, ManState> }

/** True on the ticks his face has a row his body has not taken up yet. */
export const faceRowAhead = (s: Readonly<ManState>): boolean =>
  s.faceLineId !== undefined &&
  s.faceLineId !== null &&
  Number.isFinite(s.faceLineSince) &&
  Number.isFinite(s.faceLineUntil) &&
  (s.faceLineId !== s.lineId || s.faceLineSince !== s.lineSince);

/** The world as his face reads it: `world` itself, or a copy with his row set to his face's. */
export const faceRowWorld = <W extends Men>(world: W, man: ManName): W => {
  const s = world.men[man];
  if (!faceRowAhead(s)) return world;
  const his: ManState = { ...s, lineId: s.faceLineId!, lineSince: s.faceLineSince!, lineUntil: s.faceLineUntil!, lastLineId: s.faceLineId! };
  return { ...world, men: { ...world.men, [man]: his } };
};

/** The face read with his face's row, with the breath as the face read with his body's row has it. */
export const withBodyBreath = <F extends { breath: unknown }>(face: F, bodys: Readonly<F>): F => ({ ...face, breath: bodys.breath });

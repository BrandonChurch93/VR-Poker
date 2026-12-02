// RULE A, THE MARK (the lead, Dec 2, 2026, 3:25 PM MT; the manager's call M52, step 1):
//   "The mark of a piece is measured once, on the cut itself (`audio/sfx/cuts/<id>.piece<N>.wav`,
//   its loudest sample), and a test holds each shipped set's own loudest sample (opus and mp3)
//   within one tick of it."
//   The numbers are TUNING.dealMarkSeconds (src/sound/tuning.ts), by piece from 0 (piece 0 is the cut
//   cards.deal.piece1.wav). `npm run sound:dealmark` measures them again on the cuts and on both sets
//   (`-- --check` fails when a number is not the cut's); tests/livesound.deal.test.ts holds them. A
//   mark is never read from a shipped file: the two sets are coded differently and need not agree.
//   When a piece is cut again, run the script, write its number, and run the tests.
//
// THE DEAL (the manager's call M49; the lead's B170 and B174): every card dealt, at the deal and at
// the draw, sounds once, at the place where that card comes to rest.
//
// The table writes one row a card into `world.things.happened`, once, when the card's flight is laid
// (`what: "dealt"`, src/core/CONTRACT.md). The row lives ONE tick. The sound system steps on every
// tick, after the things (SYSTEM_ORDER in src/core/world.ts), so it reads the row on the tick it is
// written; `takeDealt` below is called on every step and plans the card there and then.
//
// The plan of a card:
//   the piece   drawn as the game draws a piece of any sound (`pieceOfForce`, src/sound/log.ts): at
//               plain force, by the seeded stream "sound.piece.cards.deal", never the one before.
//               "The one before" is the piece of the card that rests before this one. The row's
//               `speed` is 0 and is never read as a force (B174, point 1).
//   the start   the rest tick less the piece's MARK in ticks, so the mark falls on the landing
//               (B174, point 2). See RULE A below. A tick is 16.7 ms, so the cut's mark is within
//               half a tick (8.3 ms) of the rest.
//   the fit     a piece whose start would be before the card leaves the hand is not in the draw
//               (B174, point 3; B170, point 3: no sound starts before the card leaves). Where no
//               piece is shut out, the draw is today's very own: the same stream, one read, the same
//               piece.
//   none left   where every piece of the force's draw is shut out, or the only one that fits played
//               last, the card takes today's draw with nothing shut out and starts on its leaving
//               tick; its mark then falls after the rest. Such cards are counted (`noneLeft`).
//   the tail    a piece rings on past the rest; nothing cuts it (B174, point 4).
//
// A row of the log is stamped with the tick it is added on, so a planned card waits here until its
// start tick. The waiting cards are kept by the log they belong to and not in the world: a world
// that is copied or read back in the middle of a deal loses the cards in the air (they then make no
// sound). Nothing else breaks.
import type { Ctx, SoundEvent, Vec3, World } from "../core/world";
import { indexOf, pieceOfForce, poolOfForce, rankedOf, sounding } from "./log";
import { TUNING } from "./tuning";

export const DEAL_ID = "cards.deal";

/** The table's row for one dealt card, as the engine's owner gave it (Dec 2, 2026, 10:42 AM MT). */
export interface DealtRow {
  what: "dealt";
  /** "card.<index>". */
  id: string;
  /** Where the card comes to rest, in room metres. */
  at: Vec3;
  /** Always 0. Never read here. */
  speed: number;
  on: string;
  seat: string;
  slot: number;
  /** The tick the card leaves the hand or the deck. */
  leaveTick: number;
  /** The tick of the card's own `landed` row. */
  restTick: number;
  /** True at the draw, false at the deal. */
  draw: boolean;
}

/** One card as it was planned: what the tables of the proof are made of. */
export interface PlannedCard {
  card: string;
  seat: string;
  slot: number;
  draw: boolean;
  at: Vec3;
  leaveTick: number;
  restTick: number;
  /** The piece, counted from 0 (piece 0 is the file cards.deal.1). */
  take: number;
  startTick: number;
  /** Pieces of the force's draw that were shut out because they would start before the leaving. */
  shutOut: number[];
  /** No piece was left to draw: today's draw, started on the leaving tick. */
  noneLeft: boolean;
}

export interface DealCounts {
  /** `dealt` rows read. */
  cards: number;
  /** Rows of cards.deal written for them. */
  sounds: number;
  /** Cards for which rule 3 shut at least one piece out of the draw. */
  shutOut: number;
  /** Cards with no piece left to draw. */
  noneLeft: number;
  /** Cards still in the air: planned and not yet sounded. */
  waiting: number;
}

interface DealState {
  waiting: PlannedCard[];
  /** The card planned last by its rest: its piece is "the one before". */
  last: PlannedCard | null;
  counts: Omit<DealCounts, "waiting">;
}
const states = new WeakMap<object, DealState>();
/** Rows already planned, should a row ever be left in the list for a second tick: a card is planned once. */
const planned = new WeakSet<object>();
const stateOf = (world: Readonly<World>): DealState => {
  let s = states.get(world.sound.events);
  if (!s) states.set(world.sound.events, (s = { waiting: [], last: null, counts: { cards: 0, sounds: 0, shutOut: 0, noneLeft: 0 } }));
  return s;
};

/** The counts of this night so far. */
export const dealCounts = (world: Readonly<World>): DealCounts => {
  const s = stateOf(world);
  return { ...s.counts, waiting: s.waiting.length };
};

/** A piece's mark in whole ticks: how long before the rest it starts. A piece with no measured mark starts on the rest. */
export const markTicksOf = (piece: number, tickHz: number): number => Math.round((TUNING.dealMarkSeconds[piece] ?? 0) * tickHz);

const isDealt = (h: { what: string }): boolean => h.what === "dealt";
const whole = (v: unknown, or: number): number => (typeof v === "number" && Number.isFinite(v) ? Math.round(v) : or);

/** Plans one card. Reads the piece's stream once, as a sound of today does. */
export const planCard = (row: DealtRow, now: number, last: number | undefined, ranked: readonly number[], tickHz: number, draw: () => number): PlannedCard => {
  // A row without a tick is taken as now, so the card still sounds once.
  const restTick = whole(row.restTick, now);
  const leaveTick = Math.min(whole(row.leaveTick, now), restTick);
  const startOf = (piece: number) => restTick - markTicksOf(piece, tickHz);
  const fits = (piece: number) => startOf(piece) >= leaveTick && startOf(piece) >= now;
  const pool = poolOfForce(ranked, TUNING.plainForce, last);
  const open = pool.filter(fits);
  const shutOut = [...new Set(pool.filter((p) => !fits(p)))];
  const card = { card: row.id, seat: row.seat, slot: row.slot, draw: row.draw === true, at: row.at, leaveTick, restTick, shutOut };
  // Some piece shut out and some left: the draw among those left, one read of the same stream.
  // Nothing shut out (or none left): today's draw, untouched.
  const take = shutOut.length && open.length ? open[Math.floor(draw() * open.length)] : pieceOfForce(ranked, TUNING.plainForce, last, draw);
  const noneLeft = !fits(take);
  return { ...card, take, startTick: noneLeft ? Math.max(now, leaveTick) : startOf(take), noneLeft };
};

/**
 * Called on every step of the sound system: reads this tick's `dealt` rows, plans each card, and adds
 * the row of every card whose start tick has come. Returns the rows added on this tick.
 */
export const takeDealt = (world: World, ctx: Ctx): SoundEvent[] => {
  const s = stateOf(world);
  const happened = (world.things?.happened ?? []) as readonly { what: string }[];
  const rows = happened.filter((h) => isDealt(h) && !planned.has(h)) as unknown as DealtRow[];
  for (const row of rows) planned.add(row);
  if (rows.length) {
    const ranked = rankedOf(DEAL_ID);
    const draw = () => ctx.random.stream(`sound.piece.${DEAL_ID}`).next();
    // In the order the cards come to rest; two that rest on one tick, in the order of their rows.
    const inOrder = rows.map((row, i) => ({ row, i, rest: whole(row.restTick, world.tick) })).sort((a, b) => a.rest - b.rest || a.i - b.i);
    for (const { row } of inOrder) {
      const last = s.last ? s.last.take : indexOf(world).lastPiece.get(DEAL_ID);
      const card = planCard(row, world.tick, last, ranked, ctx.clock.tickHz, draw);
      s.counts.cards++;
      if (card.shutOut.length) s.counts.shutOut++;
      if (card.noneLeft) s.counts.noneLeft++;
      s.waiting.push(card);
      s.last = card;
    }
  }
  if (!s.waiting.length) return [];
  const due = s.waiting.filter((c) => c.startTick <= world.tick);
  if (!due.length) return [];
  s.waiting = s.waiting.filter((c) => c.startTick > world.tick);
  const added: SoundEvent[] = [];
  for (const c of due) {
    // Plain force, whatever the row's `speed` says. The place is the card's own rest; the seat names it for the mix.
    const event = sounding(world, ctx, { id: DEAL_ID, force: TUNING.plainForce, at: c.at, source: `seat:${c.seat}`, take: c.take });
    if (event) {
      s.counts.sounds++;
      added.push(event);
    }
  }
  return added;
};

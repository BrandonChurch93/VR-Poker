// THE MONEY LEFT STANDING AT THE NIGHT'S END IS SETTLED TO THE GAME'S COUNT, ONCE, IN THE DARK (the lead's B9326,
// Dec 16, 2026: "own the terminal money reconciliation explicitly (table 20 found a spent but STILL HELD roll with
// three of five hidden change stacks owed). Leave allowed anytime; on watch Leave, keys kept/lost, terminal:
// cancel/refund undelivered orders once, release dead grips naturally as night winds down, then settle physical
// remnants to the final ledger in the dark, no fresh charge, coins flying alone on a lit table, duplication or
// waits for input after exit. Ordinary hand end is not a terminal or charge cancel.").
//
// WHAT IS ALREADY DONE AT A TERMINAL, AND STAYS AS IT IS. With the night over (the game's view, from the leave or
// any other end): the game gives back the price of every thing not yet handed over, once (game.ts, giveBackHeld);
// owed.ts (settlePrices) drops what the dealer has not yet taken of it; owedback.ts brings back what he has. A row
// still charged (its thing was handed over) is still taken by his hand while the table is lit, as before.
//
// WHAT WAS LEFT. Two things no hand ends once the player is gone (the table builder's read, 4:26 PM MT):
//   1. THE CHANGE OF A ROLL NEVER HANDED OVER. The game broke his roll; he kept hold of it (or let it fall and no
//      fresh gesture came); its five stand in the dealer's hand, the player's by owner and count, on no tick out.
//   2. A ROW STILL OWED that no take can reach (its stacks are those five; or no stack lies free for it).
//
// NOW, each tick, after owed.ts and owedback.ts and before the tick's stamps (index.ts):
//   WHEN     only with the night over AND ended (`world.game.over`) AND the lamp down by the end of this tick:
//            one tick, once for the night (`things.terminal.settled`). Never at a hand's end. If the lamp is not
//            down TERMINAL_DARK_MOST_TICKS after the end it is done then (no wait without end) and says so (`lit`).
//            THE TICK (the wrist guide's builder, 4:58 PM MT; the lead's B9375): the table steps before the room,
//            and the page may stop on the very tick the room brings the lamp to 0 (capture/remember.ts,
//            readyForLobby). MEASURED by him on 3ea6f867de: over 7037, lamp 0 on 7072 and ready for the lobby
//            there, settled on 7073, one tick the page may never step. So the table reads how far the lamp fell
//            on its last tick and settles on the tick the room's own step will reach 0: what is drawn of that
//            tick is dark and settled.
//   ROLLS    every spent roll (`spot` "gone": no money, no count reads it) that no hand has is put away, whether
//            or not a break of it is listed below, and whether it lies, falls or is on a way; one let go after
//            the settlement is put away on that tick. MEASURED by him, same run, and again on 35463503a6 with
//            the hands' let go at the game's end (77c7e3e698): the spent roll let go on 7038 came to lie on 7055,
//            was stamped anew, was written alone (no man built there) and set out on 7060 on a way of 46 ticks:
//            in the air, in no list, on the lobby's tick 7072.
//   CHANGE   every break rollways.ts lists (heldChangeOf): closed by the table's own closeHeldChange (its stamps
//            and ways off; nothing of this file deletes one), then each of its stacks is laid at rest where its
//            own way was to end, on the owner's pile: no way, no flight, no hand. The roll, spent, is put away if
//            no hand has it; one still in the player's hand is left to that hand (the hands are not this file's).
//            A "pending" break (the table's 023592d5ed: the roll broken in his hand, the dealer's touch not yet
//            come) is closed the same way with every stack of it still in the dealer's hand, written on or not:
//            the lamp is down, the page may stop on this tick, and no hand of his comes after it.
//            A "written" break (the table's 15d25cc4f4, the lead's B9401: his action is written on the roll or
//            on its change and is not done) is asked for here, `{ written: true }`, and closed the same way.
//            MEASURED by the table's builder, seed 1987, a leave at the ante with the spent roll gripped, on
//            b0f80993cf: over 16361, let go 16362, stamped anew 16369, written 16372, lamp 0 on 16395 with the
//            five stacks in the dealer's hand; his hand brought them by +520 in the dark. A man's own break
//            for a push (`mvOwn`) is listed by neither reading: NOT COVERED here.
//   ROWS     each row still owed, the oldest first: that many of the payer's stacks that lie on his pile, the
//            highest first, are the house's (out of the game, as a take leaves them) or the man's (laid on his
//            pile) with what they paid written on them as a take writes it. The game's count is not touched: it
//            was debited at the spend. Where fewer lie than are owed the rest stays a row and is counted (`short`).
//   SAID     `world.things.terminal.settled`: the tick, the breaks and their stacks, the rows and their stacks,
//            what could not be settled. No `owedTaken`, no sound's cue: nothing is shown or heard of it.
// WHAT IT DOES NOT DO. It opens no hand and asks the dealer for no gesture; it makes and removes no stack; it
// charges nothing. Before the lamp is down it does nothing at all: a break his action is written on is his hand's
// move for as long as the room is lit.
import type { OwedRow, Quat, Thing, World } from "../../core/world";
import type { SeatName } from "../../game/events";
import { pathAt, pathEnd } from "./cards";
import { unstampMove } from "./handsteps";
import { qLying } from "./kinds";
import { moneyOf, nextPilePlace } from "./money";
import { closeHeldChange, heldChangeOf } from "./rollways";
import { layAt } from "./things";

/** The most ticks after the night's end the settlement waits for the lamp to be down (its dimming is 0.6 s). */
export const TERMINAL_DARK_MOST_TICKS = 600;

export interface TerminalSettled {
  tick: number;
  /** True when it was done with the lamp not down (the wait's limit): never expected. */
  lit: boolean;
  /** The spent rolls put away, at the settlement and after it. */
  rolls: string[];
  change: { roll: string; owner: SeatName; brokeAt: number; state: "held" | "again" | "pending" | "written"; stacks: string[]; rollInHand: string | null }[];
  rows: { n: number; kind: OwedRow["kind"]; to: OwedRow["to"]; what: string; things: string[]; short: number }[];
  /** The stacks that were on a way of the table's or in a man's hand, laid where that way was to end (B9420). */
  ways: string[];
}

const fin = (v: unknown, or: number): number => (typeof v === "number" && Number.isFinite(v) ? v : or);

/** The lamp is down: off and at level 0 (room.ts dims it from the night's end; a world with no room is dark). */
export const lampDown = (world: Readonly<World>): boolean => {
  const lamp = world.room?.lamp;
  return !lamp || (lamp.on !== true && !(lamp.level > 0));
};

/**
 * Every spent roll no hand of the player's has is put away, lying, falling or on a way (its stamp and its way are
 * taken off: the page may stop on this tick, and a way's end would never come); its id is added to `said`.
 */
/**
 * MONEY ON A WAY, OR IN A MAN'S HAND, THAT NO BREAK ABOVE LISTED (the lead's B9420, B9430): every stack on a way of
 * the table's (cards.ts, startPath and stepPaths: let go of his hand and flying, sent alone, or waiting in a man's
 * hand for its way to begin, a man's own break for a push among them, `mvOwn`) is laid where that way ends, by the
 * way's own reading of its last tick (`pathAt` at `pathEnd`), the earliest to end first so that a pile is built in
 * its order; one whose way ends away is away. Its stamp is taken off. No amount, owner or spot is touched: the
 * game's count read them when the way began. NOT HERE: a way of letgo.ts (`goN`), a way home (`homeN`) and a thing
 * being taken off the table (`takeSince`) are other files' ways and are left to them; nothing the player's hand has.
 * MEASURED, seed 1987, live, a leave with the spent roll in the watch hand, the hand opened 345 ticks after the
 * leave was taken, on 53c334b2ba: Sal's "break a roll" from 6756, the roll away 6977, the game over 7037, and on the
 * first dark tick 7072 the five stacks of change in the air on their ways (1 of his 6 stacks lying); they came to
 * lie in the dark after it.
 */
const moneyOnWays = (things: World["things"], said: string[]): Laying[] => {
  const out: Laying[] = [];
  for (const t of things.list) {
    if (!t?.data || t.kind !== "stack" || t.where === "away" || t.heldBy !== null || t.data.path !== true) continue;
    if (typeof t.data.goN === "number" || typeof t.data.homeN === "number" || typeof t.data.takeSince === "number") continue;
    const end = pathAt(things.list, t, pathEnd(t));
    out.push({ t, at: () => ({ x: end.p[0], z: end.p[2], q: end.q }), end: fin(pathEnd(t), LAST), away: t.data.pathThen === "away" });
    unstampMove(t);
    said.push(t.id);
  }
  return out;
};

/** One stack to lay at the settlement: where and turned how (read when it is laid, as it was before B9420: a stack
 * with no place written reads the pile as the ones before it left it), and the tick its own way was to end. */
type Laying = { t: Thing; at: () => { x: number; z: number; q: Quat }; end: number; away: boolean };
/** The end of a way that has none it can say (held back in a hand with no start): after every way that has. */
const LAST = 1e15;
/** Lays them, the earliest way's end first (one pile is built in the order its stacks were to come; ties as listed). */
const layAll = (things: World["things"], all: Laying[]): void => {
  for (const l of [...all].sort((a, b) => a.end - b.end)) {
    const at = l.at();
    layAt(things, l.t, at.x, at.z, at.q);
    if (l.away) l.t.where = "away";
  }
};

const putSpentRollsAway = (list: readonly Thing[], said: string[]): void => {
  for (const t of list) {
    if (!t?.data || t.kind !== "roll" || t.data.spot !== "gone" || t.heldBy !== null || t.where === "away") continue;
    unstampMove(t);
    if (t.data.path === true) t.data.path = false;
    t.where = "away";
    t.v = [0, 0, 0];
    t.w = [0, 0, 0];
    said.push(t.id);
  }
};

/** One tick of the night's end: see the head of this file. Called after stepOwedBack, before stampMen. */
export const stepTerminal = (world: World, tick: number): void => {
  const things = world.things;
  const view = world.game.view;
  if (!view?.nightOver) return;
  const term = things.terminal ?? (things.terminal = { over: tick, ended: null, settled: null });
  // How far the lamp fell on the table's last tick: the room's own step, as read here (the table steps first).
  const lamp = world.room?.lamp;
  const level = lamp ? lamp.level : 0;
  const fell = typeof term.lampWas === "number" ? term.lampWas - level : 0;
  term.lampWas = level;
  if (term.settled) {
    putSpentRollsAway(things.list, term.settled.rolls);
    return;
  }
  if (term.ended === null) {
    if (world.game.over !== true) return;
    term.ended = tick;
  }
  // Down already, or down by the end of this tick: off, and one more step of the size it last fell reaches 0.
  const dark = lampDown(world) || (!!lamp && lamp.on !== true && fell > 0 && level - fell < 1e-9);
  if (!dark && tick - term.ended < TERMINAL_DARK_MOST_TICKS) return;
  const settled: TerminalSettled = { tick, lit: !dark, rolls: [], change: [], rows: [], ways: [] };
  // 1. THE CHANGE STILL IN THE DEALER'S HAND: closed by the table, then laid where its own way was to end.
  const laying: Laying[] = [];
  for (const entry of heldChangeOf(world, { written: true })) {
    const stacks = entry.stacks.map((id) => things.list.find((t) => t.id === id)).filter((t): t is Thing => !!t);
    const roll = things.list.find((t) => t.id === entry.roll);
    const ends = stacks.map((t) => fin(pathEnd(t), LAST));
    closeHeldChange(world, entry.brokeAt, { written: true });
    stacks.forEach((t, k) => {
      const at = () => {
        const place = nextPilePlace(things, entry.owner, k);
        return { x: fin(t.data.toX, place.at[0]), z: fin(t.data.toZ, place.at[1]), q: qLying(fin(t.data.toYaw, place.yaw)) };
      };
      laying.push({ t, at, end: ends[k], away: false });
    });
    settled.change.push({ roll: entry.roll, owner: entry.owner, brokeAt: entry.brokeAt, state: entry.state, stacks: stacks.map((t) => t.id), rollInHand: roll?.heldBy ?? null });
  }
  // THE SPENT ROLLS NO HAND HAS: away (after the breaks are closed: none of them is on a way of the table's then).
  putSpentRollsAway(things.list, settled.rolls);
  // THE MONEY STILL ON A WAY, and the change closed above: laid, each where its way ends, in the order the ways
  // were to end (before the rows: a row is paid from what lies).
  laying.push(...moneyOnWays(things, settled.ways));
  layAll(things, laying);
  // 2. THE ROWS STILL OWED: the payer's lying stacks, the highest first, are whose the game says they are.
  const rows = things.owed ?? [];
  for (const row of rows) {
    if (!(row.stacks > 0)) continue;
    const lying = moneyOf(things, "You")
      .filter((t) => t.kind === "stack" && t.where === "table" && t.heldBy === null && t.data.path !== true)
      .sort((a, b) => b.p[1] - a.p[1] || (a.id < b.id ? 1 : -1));
    const mine = lying.slice(0, row.stacks);
    mine.forEach((t, k) => {
      t.data.owedRow = row.n;
      t.data.owedKind = row.kind;
      t.data.owedSpent = row.spent;
      t.data.owedTick = tick;
      t.data.owedTerminal = tick;
      if (row.to === "house") {
        t.data.spot = "gone";
        t.where = "away";
      } else {
        const place = nextPilePlace(things, row.to, k);
        t.owner = row.to;
        t.data.pile = place.pile;
        layAt(things, t, place.at[0], place.at[1], qLying(place.yaw));
      }
    });
    row.stacks -= mine.length;
    row.aim = null;
    row.take = null;
    settled.rows.push({ n: row.n, kind: row.kind, to: row.to, what: String(row.what), things: mine.map((t) => t.id), short: Math.max(0, row.stacks) });
  }
  if (rows.some((r) => r.stacks <= 0)) things.owed = rows.filter((r) => r.stacks > 0);
  term.settled = settled;
};

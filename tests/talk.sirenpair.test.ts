// THE SIREN NIGHTS READ IN PAIRS, AND PINS OF NAMED FIELDS ALONE (the lead's B8977, Dec 16, 2026). A PROPOSAL.
//
// It stands beside tests/talk.siren.test.ts and changes nothing in it: every pin and every row of that file is as it
// was, the three chained hashes that fail today among them. Nothing here is a ruling on them.
//
// WHY. tests/talk.siren.test.ts pins three chains of sha256 over the whole of JSON.stringify(world.game) and
// JSON.stringify(world.talk), tick by tick (STANDING, GAME_ALONE, STREET_ON.chain), and its last row sets a night
// beside STANDING. A chain of that kind moves when any key is added to either slice, whether or not a card, a move,
// a line or a tick moved. That is what happened:
//
//   MEASURED Dec 16, 2026, 11:16 to 11:31 AM MT, in checkouts made with references/ left out:
//   - The pins were last written by 60f96dceacf813930e6e672b2b309ab5ade38924. The file fails on that commit itself
//     and on 55793101dac61d7134f544f3a8f685a489d65c48 with the same received values:
//                  game and talk                         game alone                            street on
//       seed 2     pin f9c60e916d371b9e got 8735fd16ec69dbdb   pin 5d57a099d7e8c0cc got 635ec4250f56cd47   pin 5632beab3cf09ecb got d81929f841960968
//       seed 3     pin 76afdc8c1c6a29c2 got 50f05ff75baade54   pin 87ec6a7ef9bf6310 got 5bfc00b17424f90e   pin 3b27494b51c83f8d got c32e2f5c3a12429e
//       seed 1987  pin 408dc65ceefaf0f4 got 433f98fcb1d486d5   pin c1533a19a5aa9813 got 7bb0a5242cd3fa5c   pin 9bdd82985f25be98 got 5b7eaf1f74f2a7bf
//     Every pinned last tick, line count and siren schedule of that file passes on both.
//   - Seed 2, street off, no siren, a hash of world.game and of world.talk on each of 67,201 ticks and all 996
//     happenings of the game: 60f96dcea against 55793101d has no first difference; its parent b36a6909d6 against
//     60f96dcea has world.game the same on every tick and world.talk different from tick 1 by one key, setOffTick
//     on a spoken line.
//   - Seed 2 on 55793101d, the chain of world.game alone: as it is 635ec4250f56cd47; written without the key
//     nextNudgeTick 5d57a099d7e8c0cc, which is the pin; written without nextStepTick and nextNudgeTick
//     c0982bfcb9c82fe4, which is the pin before it. So the pins are this same night read on a tree that did not
//     yet have the key nextNudgeTick. No play, line or tick moved.
//   STATED by the pin's own comment: the cause was world.game.nightLeaving (13a990805). MEASURED: world.game has no
//   such key on 60f96dcea or after, and GitHub answers "No commit found" for that sha.
//
// WHAT IS PROPOSED HERE.
//   1. PAIRS, with no pin. Where two nights should agree they are read in the same run, on the same tree, and set
//      beside each other. A key added to a slice is then on both sides and moves nothing:
//      a. a siren that is due and has no sounding span leaves the no-siren night, whole, tick for tick;
//      b. a night with sirens (the room's street on; the two schedules of tests/talk.siren.test.ts) has the table
//         play of the no-siren night: every happening of the game but the lines, in the same order, tick aside;
//      c. up to the tick the first siren is due, the siren night is the no-siren night to the tick, happenings and
//         lines.
//   2. PINS OF NAMED FIELDS ALONE. For the no-siren nights: the last tick, the table's play written row by row
//      from fields named here (PLAY below), the same rows with their ticks, and the lines said with their start
//      ticks. A key added to world.game, to a happening or to a spoken line does not move them (the last row of
//      this file shows it). A card, a move, a pot, a line or a tick that moves does, and then they are written
//      anew with the cause, by the lead's word, as the pins of tests/talk.siren.test.ts are.
//      For the street-on nights: the last tick, the line count and the sirens, the same values as STREET_ON holds.
//
// Thirteen whole nights; the two whose whole chain is read take longer than the rest.
import { createHash } from "node:crypto";
import { describe, expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import type { Card, GameEvent, SeatName } from "../src/game/events";
import { sirenDue, sirensOf } from "../src/talk";
import { SIREN_SOUND } from "../src/talk/tuning";
import { SIREN_LINES, sirenSpanOfTheList } from "../src/capture/testing/sirens";
import { streetOff } from "../src/scenes/room";

const hz = config.clock.tickHz;
const SEEDS = [2, 3, 1987] as const;
/** Milliseconds a test of whole nights may take. */
const LONG = 600_000;
const MOST_TICKS = 400_000;

// ----- the table's play, written from named fields alone -----
const ORDER: readonly SeatName[] = ["Donnie", "You", "Vince", "Sal"];
const bySeat = (r: Readonly<Partial<Record<SeatName, number>>>): string => ORDER.filter((s) => r[s] !== undefined).map((s) => `${s}:${r[s]}`).join(",");
const cardsOf = (cards: readonly Card[]): string => cards.map((c) => `${c.rank}${c.suit}`).join(",");
type Of<K extends GameEvent["kind"]> = Extract<GameEvent, { kind: K }>;
/**
 * What the table plays and every seat can see: the antes, the cards dealt to, the moves, the cards swapped, the
 * hands shown, the pots and who took them, the money after each hand, and how the night ends. One row for each
 * such happening, from the fields named here and no others. Not here: the game's marks of its own steps
 * (ante_called, turn_started and the like), the reasons in words, the lines (they are read apart), and any kind
 * that is not named: a new kind is not read until it is named here.
 */
const PLAY: { readonly [K in GameEvent["kind"]]?: (e: Of<K>) => string } = {
  night_started: (e) => `night ${e.nightNumber} $${e.startDollars}`,
  hand_started: (e) => `${e.phase}${e.keysHand ? " keys" : ""} carried ${e.carriedStacks}`,
  ante_paid: (e) => `${e.seat} ${e.stacks}${e.allIn ? " all in" : ""}`,
  deal_done: (e) => e.seatsDealt.join(","),
  roll_broken: (e) => `rolls left ${e.rollsLeft} loose ${e.looseStacks}`,
  man_tops_up: (e) => `${e.man} $${e.dollars}`,
  betting_round_skipped: (e) => `${e.round} ${e.why}`,
  move: (e) => `${e.seat} ${e.round} ${e.move} ${e.stacks}${e.allIn ? " all in" : ""}`,
  move_refused: (e) => `${e.tried} ${e.reason}`,
  player_all_in: (e) => `${e.by} ${e.amountStacks}`,
  stacks_returned: (e) => `${e.seat} ${e.stacks}`,
  cards_swapped: (e) => `${e.seat} ${e.count}`,
  hand_shown: (e) => `${e.seat} ${e.handKind} ${cardsOf(e.cards)}`,
  pot_ended: (e) => `${e.endedBy}${e.keysHand ? " keys" : ""} pot ${e.potStacks} to ${e.winners.join(",")} shares ${bySeat(e.shares)}`,
  player_showed_after_win: (e) => e.handKind,
  hand_ended: (e) => bySeat(e.dollarsAfter),
  out_of_money: () => "",
  keys_offered: () => "",
  keys_staked: () => "",
  keys_matched: (e) => `${e.man} ${e.stacks}`,
  keys_hand_tied: () => "",
  keys_won: (e) => `${e.stacks}`,
  keys_lost: () => "",
  keys_kept: () => "",
  player_left: (e) => `$${e.dollars}${e.midHand ? " mid hand" : ""}`,
  night_ended: (e) => `${e.reason} hands ${e.handsPlayed} $${e.playerDollars}`,
};
/** The row of one happening, or null when its kind is not of the table's play. */
const playRow = (e: GameEvent): string | null => {
  const write = PLAY[e.kind] as ((e: GameEvent) => string) | undefined;
  return write ? `hand ${e.hand} ${e.kind} ${write(e)}`.trimEnd() : null;
};
/** One line as said: its start tick, its id and who says it. No other field of the line is read. */
const saidRow = (line: { lineId: string; speaker: string; startTick: number }): string => `${line.startTick} ${line.lineId} ${line.speaker}`;
const sha = (rows: readonly string[]): string => createHash("sha256").update(rows.join("\n")).digest("hex").slice(0, 16);

// ----- one night, read once -----
interface Reading {
  lastTick: number;
  hands: number;
  /** The whole of world.game and world.talk chained tick by tick, when asked for. Only ever set beside another
   * reading of this same run: it is never pinned here. */
  chain: string | null;
  /** Every happening of the game but the lines, whole, without its tick, in order: for pairs of one run alone. */
  happened: string[];
  /** The tick of each row of `happened`. */
  happenedTick: number[];
  /** The table's play (PLAY), and the tick of each row. */
  play: string[];
  playTick: number[];
  /** The lines said (saidRow), in the order the game was told of them. */
  said: string[];
  saidTick: number[];
  saidIds: string[];
  /** For each siren: the tick it was due, the tick it started, its hand, and whether D1.m15 was said to it. */
  sirens: [number, number, number, boolean][];
  /** Kinds of happening seen that PLAY does not name and that are not the lines, with how many. */
  notRead: Record<string, number>;
}
type How = "no siren" | "no siren, whole" | "street on" | "two a night" | "hard" | "two a night, no span";
const TWO = [7, 14].map((m) => m * 60 * hz);
const HARD = Array.from({ length: 90 }, (_, i) => (30 + 24 * i) * hz);
const SETUP: Record<How, { street: boolean; due: readonly number[]; span: boolean; whole: boolean }> = {
  "no siren": { street: false, due: [], span: true, whole: false },
  "no siren, whole": { street: false, due: [], span: true, whole: true },
  "street on": { street: true, due: [], span: true, whole: false },
  "two a night": { street: false, due: TWO, span: true, whole: false },
  hard: { street: false, due: HARD, span: true, whole: false },
  "two a night, no span": { street: false, due: TWO, span: false, whole: true },
};
const span = sirenSpanOfTheList();
/**
 * Steps a whole night as src/capture/testing/sirens.ts does (the same start, the same switch for the room's
 * street, the same asking of `sirenDue`), and keeps the game's happenings, which that reader does not return.
 */
const read = (seed: number, how: How): Reading => {
  const setup = SETUP[how];
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true, soundingSpan: (id) => (id === SIREN_SOUND && setup.span ? span : null) });
  const world = night.engine.world as World;
  if (!setup.street) streetOff(world);
  const due = [...setup.due];
  const r: Reading = { lastTick: 0, hands: 0, chain: null, happened: [], happenedTick: [], play: [], playTick: [], said: [], saidTick: [], saidIds: [], sirens: [], notRead: {} };
  let chain = createHash("sha256").update(String(seed)).digest("hex");
  while (!world.game.over && world.tick < MOST_TICKS) {
    night.engine.step(1);
    if (setup.whole) chain = createHash("sha256").update(chain).update(JSON.stringify(world.game)).update(JSON.stringify(world.talk)).digest("hex");
    for (const e of world.game.happenings) {
      if (e.kind === "line_said") {
        // The line's own start tick; a line told with none is read on the tick the game was told of it.
        const startTick = e.line.startTick ?? e.tick;
        r.said.push(saidRow({ lineId: e.line.lineId, speaker: e.line.speaker, startTick }));
        r.saidTick.push(startTick);
        r.saidIds.push(e.line.lineId);
        continue;
      }
      if (e.kind === "hand_started") r.hands++;
      const { tick, ...rest } = e;
      r.happened.push(JSON.stringify(rest));
      r.happenedTick.push(tick);
      const row = playRow(e);
      if (row === null) r.notRead[e.kind] = (r.notRead[e.kind] ?? 0) + 1;
      else {
        r.play.push(row);
        r.playTick.push(tick);
      }
    }
    if (due.length && world.tick >= due[0] && sirenDue(world)) due.shift();
  }
  r.lastTick = world.tick;
  r.chain = setup.whole ? chain : null;
  r.sirens = sirensOf(world).map((s) => [s.dueTick, s.startTick, s.hand, s.saidTick !== null]);
  return r;
};
const readings = new Map<string, Reading>();
const readingOf = (seed: number, how: How): Reading => {
  const key = `${how}|${seed}`;
  if (!readings.has(key)) readings.set(key, read(seed, how));
  return readings.get(key) as Reading;
};
/** The no-siren night of a seed: the whole reading of seed 2 serves for it too, so that night is stepped once. */
const noSiren = (seed: number): Reading => readingOf(seed, seed === 2 ? "no siren, whole" : "no siren");
/** The rows that are before a tick, each with its tick in front. */
const before = (rows: readonly string[], ticks: readonly number[], tick: number): string[] => rows.flatMap((row, i) => (ticks[i] < tick ? [`${ticks[i]} ${row}`] : []));
const withTicks = (rows: readonly string[], ticks: readonly number[]): string[] => rows.map((row, i) => `${ticks[i]} ${row}`);

/**
 * THE PINS: the no-siren nights (the room's street off, no siren given), by named fields alone.
 * `lastTick` is the value STANDING holds in tests/talk.siren.test.ts. `play`: how many rows of the table's play
 * and the sha256 of them without ticks (it moves only when a card, a move, a pot or the money moves). `clock`: the
 * sha256 of the same rows with their ticks. `said`: how many lines and the sha256 of start tick, id and speaker.
 * `clock` and `said` move with any engine mend that moves a line, a wait or a draw of the seeded generator, as the
 * last ticks do, and are then written anew here with the cause, by the lead's word.
 * MEASURED Dec 16, 2026 on d2fb45fba1dc45bc1d402012f90b3155355fc303 and, the same, on
 * 397e6eef5ce415b7083b2e6365b132c654e7c25f. OLD: the chains of the whole slices (the table at the top). NEW: these.
 */
const NO_SIREN: Record<number, { lastTick: number; hands: number; play: [number, string]; clock: string; said: [number, string] }> = {
  2: { lastTick: 67201, hands: 13, play: [301, "9acf0bb062e5fdf0"], clock: "854d7bd74a7a8d80", said: [385, "91367cade26d8f1f"] },
  3: { lastTick: 96626, hands: 18, play: [434, "a7a764f8d60c2287"], clock: "bbf8d9a1d6d72977", said: [523, "04994ed95d462688"] },
  1987: { lastTick: 114227, hands: 23, play: [524, "d7824da3a7f5e880"], clock: "609a2c099eaa9c28", said: [658, "90e29c2b104406a3"] },
};
/** The street-on nights: the last tick, the line count and the sirens, as STREET_ON holds them in tests/talk.siren.test.ts. */
const STREET_ON: Record<number, { lastTick: number; lines: number; sirens: [number, number, number, boolean][] }> = {
  2: { lastTick: 67217, lines: 387, sirens: [[26508, 31364, 6, true], [65776, 66590, 13, false]] },
  3: { lastTick: 96648, lines: 527, sirens: [[21912, 21984, 5, true], [65021, 65093, 13, false]] },
  1987: { lastTick: 114227, lines: 661, sirens: [[28384, 38176, 8, true], [75072, 75144, 15, false]] },
};
/** The last ticks of the two schedules, as SIREN_LAST_TICK and HARD_LAST_TICK hold them in tests/talk.siren.test.ts. */
const SCHEDULE_LAST_TICK: Record<"two a night" | "hard", Record<number, number>> = {
  "two a night": { 2: 66421, 3: 96792, 1987: 114091 },
  hard: { 2: 65493, 3: 95662, 1987: 113243 },
};

describe("the siren nights read in pairs, and pins of named fields alone (B8977)", () => {
  test("pinned by named fields: the no-siren nights of seeds 2, 3 and 1987, their last tick, the table's play, its ticks and the lines said", { timeout: LONG }, () => {
    for (const seed of SEEDS) {
      const n = noSiren(seed);
      const got = { lastTick: n.lastTick, hands: n.hands, play: [n.play.length, sha(n.play)], clock: sha(withTicks(n.play, n.playTick)), said: [n.said.length, sha(n.said)] };
      console.log(`MEASURED no siren, seed ${seed}: ${JSON.stringify(got)}; kinds not read: ${JSON.stringify(n.notRead)}`);
      expect.soft(got, `seed ${seed}, the no-siren night by named fields (clock and said move with any engine mend)`).toEqual(NO_SIREN[seed]);
      expect(n.sirens, `seed ${seed}: no siren`).toEqual([]);
      expect(n.saidIds.filter((id) => SIREN_LINES.includes(id)), `seed ${seed}: D1.m15 is never said without a siren`).toEqual([]);
    }
  });

  test("a pair, no pin: a siren that is due and has no sounding span leaves the no-siren night of seed 2, whole, tick for tick", { timeout: LONG }, () => {
    const standing = readingOf(2, "no siren, whole");
    const n = readingOf(2, "two a night, no span");
    expect(n.sirens, "no siren starts").toEqual([]);
    expect(n.saidIds.filter((id) => SIREN_LINES.includes(id)), "nothing of D1.m15 is said").toEqual([]);
    expect(n.lastTick).toBe(standing.lastTick);
    expect(standing.chain).not.toBeNull();
    // Both chains are of this run and this tree: the whole of world.game and world.talk on every tick.
    expect(n.chain, "the chain of the whole slices, beside the no-siren night's of this same run").toBe(standing.chain);
    console.log(`MEASURED seed 2, a siren due with no span: last tick ${n.lastTick}, the whole chain ${n.chain?.slice(0, 16)}…, the same as the no-siren night's ${standing.chain?.slice(0, 16)}… read in this run`);
  });

  for (const how of ["street on", "two a night", "hard"] as const) {
    test(`a pair, no pin: ${how}, seeds 2, 3 and 1987: the table's play is the no-siren night's, and up to the first siren's due tick it is that night to the tick`, { timeout: LONG }, () => {
      for (const seed of SEEDS) {
        const standing = noSiren(seed);
        const n = readingOf(seed, how);
        expect(n.sirens.length, `seed ${seed} has a siren`).toBeGreaterThan(0);
        // Unmoved play: every happening of the game but the lines, whole, in the same order, tick aside.
        expect(n.happened.length, `seed ${seed}: as many happenings`).toBe(standing.happened.length);
        const first = n.happened.findIndex((row, i) => row !== standing.happened[i]);
        expect(first === -1 ? "the same" : `row ${first}: ${standing.happened[first]} became ${n.happened[first]}`, `seed ${seed}: the game's happenings, tick aside`).toBe("the same");
        expect(n.play, `seed ${seed}: the table's play by named fields`).toEqual(standing.play);
        expect(n.hands).toBe(standing.hands);
        // Before the first siren is due nothing differs, ticks and lines too.
        const firstDue = Math.min(...n.sirens.map((s) => s[0]));
        expect(before(n.happened, n.happenedTick, firstDue), `seed ${seed}: the happenings before tick ${firstDue}, with their ticks`).toEqual(before(standing.happened, standing.happenedTick, firstDue));
        expect(n.said.filter((_, i) => n.saidTick[i] < firstDue), `seed ${seed}: the lines that start before tick ${firstDue}`).toEqual(standing.said.filter((_, i) => standing.saidTick[i] < firstDue));
        // The schedule, the line count and the last tick, as tests/talk.siren.test.ts pins them.
        if (how === "street on") expect.soft({ lastTick: n.lastTick, lines: n.said.length, sirens: n.sirens }, `seed ${seed}, the street on (it moves with any engine mend)`).toEqual(STREET_ON[seed]);
        else expect.soft(n.lastTick, `seed ${seed}, the last tick of ${how} (it moves with any engine mend)`).toBe(SCHEDULE_LAST_TICK[how][seed]);
        const moved = n.happenedTick.filter((t, i) => t !== standing.happenedTick[i]).length;
        console.log(`MEASURED ${how}, seed ${seed}: ${n.sirens.length} siren(s), the first due at tick ${firstDue}; ${n.happened.length} happenings of the game the same in the same order, ${moved} of them on another tick; ${n.play.length} rows of table play the same; lines ${standing.said.length} -> ${n.said.length}; last tick ${standing.lastTick} -> ${n.lastTick}`);
      }
    });
  }

  test("the rows are of named fields: a key added to a happening or to a line moves no row, and a move that changes does", () => {
    const move = { kind: "move", tick: 10, hand: 1, seat: "Sal", round: "before_draw", move: "bet", stacks: 1, dollars: 10, lastRaiseAllowed: true, allIn: false, raisedWhose: null, foldedWhenCheckWasFree: false, stacksSlidBack: 0, why: null } as const satisfies Of<"move">;
    const row = playRow(move);
    expect(row).toBe("hand 1 move Sal before_draw bet 1");
    expect(playRow({ ...move, aKeyOfLater: 7 } as GameEvent), "a key added to the happening").toBe(row);
    expect(playRow({ ...move, tick: 99, dollars: 0 }), "its tick and a field not named are not in the row").toBe(row);
    expect(playRow({ ...move, move: "raise", stacks: 2 }), "another move").not.toBe(row);
    expect(playRow({ kind: "turn_started", tick: 1, hand: 1, seat: "Sal", round: "before_draw", toCallStacks: 0, toCallDollars: 0, mayCheck: true, mayBet: true, mayRaise: false, raisesLeft: 2, playersFirstTurnFacingABet: false }), "a mark of the game's own step is not table play").toBeNull();
    const line = { lineId: "A3.07", speaker: "Sal", startTick: 5 };
    expect(saidRow(line)).toBe("5 A3.07 Sal");
    expect(saidRow({ ...line, setOffTick: 1, aKeyOfLater: true } as typeof line), "a key added to the line").toBe(saidRow(line));
  });
});

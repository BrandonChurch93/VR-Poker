// THE SIREN AND THE TABLE (kit/addenda/014, the manager's call M69), held over the whole nights of seeds 2, 3
// and 1987 (section 3.7): no line of level 3 or 4 but D1.m15's starts inside a quiet; no line is cut by a
// siren; no hand has two exchanges; D1.m15 is said at most once a night and never without a siren.
//
// The room's own street (src/scenes/room/street.ts, when the room has one) is switched off in every night this
// file places a siren in or holds a standing reading of: those calls of `sirenNight` pass false as the fourth argument (`streetOff`; the lead's B2291 (1),
// after his ruling of Dec 2, 2026, 6:35 PM MT). The rules held here are the talk's, and they are held on sirens
// placed by this file, where the room's own one or two a night would only add to them. Until the room has a
// street the switch does nothing. So the ticks a siren is due on
// are this file's: one schedule of two a night (minutes 7 and 14), and a hard one (a siren due every 24 s from
// second 30, far more than a night has) that lands sirens in every part of a hand and makes the hold show. The siren's span is read from the shipped list
// (public/audio/manifest.json), the numbers the sound's `soundingSpanOf` gives: 0.73 to 10.19 s of 12.00 s.
//
// One row is of the street left ON: the nights as the game plays them, pinned (STREET_ON below).
//
// Thirteen whole nights, 15 to 20 s each.
import { createHash } from "node:crypto";
import { describe, expect, test, vi } from "vitest";
// ONE RUN FOR EACH NIGHT (the lead's B8999, Dec 16, 2026). `sirenNight` returns no happening of the game and chains
// the whole slices itself. So that the rows below can read the very night `sirenNight` steps, and not step it a
// second time, `startNight` is wrapped in this file alone (vi.mock, as tests/men.facereads.test.ts wraps `faceAt`):
// the night it returns is the real one, and while `tap.onNight` is set the night is handed to it first. Nothing
// under src/ is changed and nothing the night does is.
const tap = vi.hoisted(() => ({ onNight: null as null | ((night: StartedNight) => void) }));
vi.mock("../src/capture/worldtake", async (orig) => {
  const m = await orig<typeof import("../src/capture/worldtake")>();
  return { ...m, startNight: (...a: Parameters<typeof m.startNight>) => { const night = m.startNight(...a); tap.onNight?.(night); return night; } };
});
import { startNight, type StartedNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { SpokenLine, World } from "../src/core/world";
import type { Card, GameEvent, SeatName } from "../src/game/events";
import { MOMENT } from "../src/talk/data";
import { SIREN_MOMENT, SIREN_SOUND, TUNING } from "../src/talk/tuning";
import { SIREN_LINES, sirenNight, sirenSpanOfTheList, wordsOfSirens, type SirenNight } from "../src/capture/testing/sirens";
import { STREET, streetOff } from "../src/scenes/room";

const hz = config.clock.tickHz;
const SEEDS = [2, 3, 1987] as const;
/** Milliseconds a test of whole nights may take. */
const LONG = 600_000;
/** The standing readings: the chained sha256 of world.game and world.talk of a night with no siren (tests/men.cuts.test.ts prints them). */
// SEED 3 WRITTEN ANEW (Dec 6, 2026, 6:49 PM MT; the lead's B1966, points 3 and 5): chain 27a62477907df844, last
// tick 96,388 became e29b0a4233f47c91, 96,413. The cause is the talk's c051e3fde: a story's needs are asked again
// each time an entry is about to begin, and the story waits between entries while one is untrue. On seed 3 Donnie's
// story D2.m02 no longer goes on with D2.34 at tick 73,441 while Donnie is bluffing (need donnie_not_bluffing); it
// goes on at 74,635, and the night runs 25 ticks longer. No line is added or lost. Seeds 2 and 1987 do not move.
// MEASURED on the merge of agent/talk with the join's tip ac1509673.
// THE JOIN'S VALUES WRITTEN ANEW (Dec 9, 2026, clock read 2:03 AM MT; the lead's B4783 (4)). The cause is the sound's
// 8f01a5b0 (src/talk/engine.ts, underAt(): a sound under a line begins on the earlier of the line's share and the
// tick that lets it end with the line), laid on the join as 963743b6. MEASURED on 963743b6 by a print of these
// nights, read twice and the same; the same print on the link under it, 7452a51e, read the values before:
//   seed 2     chain e2a102439332e890 -> fb006ade283c9afd    last tick 67,059 both
//   seed 1987  chain ce02366e72ee7eff -> 2d18a5ba95b4984a    last tick 113,921 both
//   seed 3     chain 8c4ef5b5d9933ec2 -> 0ff70a0a381a3c5d    last tick 96,413 both
// No last tick moved.
// Dec 15, 2026. MEASURED on the gameplay join after the hand/action timing changes and the
// room-to-talk clock connection (a8c39fc8e). The street-off control moves too: not all
// timing differences are from sirens. Seeds 2/3/1987 previously ended at 67059/96413/113921
// with fb006ade283c9afd/0ff70a0a381a3c5d/2d18a5ba95b4984a. Keep both independent chains.
// Dec 16, 2026 (B8421). MEASURED after world.game.nightLeaving was added (13a990805, B8354/B8356).
// JSON.stringify(world.game) now includes nightLeaving: false, moving the chained sha256 hashes only;
// every lastTick (67201 / 96626 / 114227), line count, and siren schedule is unchanged.
// Dec 16, 2026 (B8977, B8999). THE HASHES OF STANDING, GAME_ALONE AND STREET_ON ARE KEPT AS THEY WERE WRITTEN, AND
// ARE READ AS THEY WERE WRITTEN. They failed from the commit that wrote them (60f96dceac) on, with these received:
//                game and talk       game alone          street on
//   seed 2       8735fd16ec69dbdb    635ec4250f56cd47    d81929f841960968
//   seed 3       50f05ff75baade54    5bfc00b17424f90e    c32e2f5c3a12429e
//   seed 1987    433f98fcb1d486d5    7bb0a5242cd3fa5c    5b7eaf1f74f2a7bf
// MEASURED on 60f96dceac, 55793101da, 397e6eef5c and d2fb45fba1, the same on all four; every last tick, line count
// and siren row passed on all four. The cause is not the one the note above gives: world.game has no key
// nightLeaving on these trees. It is two keys the slices gained after the hashes were read: nextNudgeTick in
// world.game (63b4fb439c) and setOffTick on a spoken line in world.talk (60f96dceac itself). Written without
// nextNudgeTick (`gameAsPinned` below), world.game chains to GAME_ALONE on every seed. Written without both
// (`talkAsPinned` too), the two slices chain to STANDING and to STREET_ON on every seed; without the first alone
// they do not. No card, move, line or tick moved. So the rows below chain the slices as pinned and set them
// beside these hashes; what the night holds today is held by the pairs and by NO_SIREN below.
// THE NEXT KEY ADDED TO world.game OR world.talk WILL MOVE THESE CHAINS AGAIN. That is a key, not a moved night:
// NO_SIREN and the pairs tell the two apart.
// Dec 19, 2026 (the lead's B12345). THE LAST TICKS, THE CHAINS, `clock` AND `said` OF THIS FILE ARE WRITTEN ANEW.
// MEASURED on the joined src 8d3dd8024a, read twice and the same, and the same on 5ef82909a0. The values before
// were read once more on the src of 397e6eef5c with today's config, script and sound, and every row of this file
// as it then stood passes there: nothing shipped moved them, the src did.
// WHAT DID NOT MOVE, on any seed, in any night of this file: the hands (13 / 18 / 23) and the table's play (301 /
// 434 / 524 rows; `play` of NO_SIREN stands as it was written). No card, move, pot, winner or dollar moved. With
// the street on, each siren is in the hand it was in and D1.m15 is said to the same one.
// WHAT MOVED: when lines start, and which lines are said. Four causes. Each was taken out of a scratch copy and
// the three no-siren nights read again, row for row (every happening of the game and every line that started):
//   From 397e6eef5c to the talk's tree before the join (its src/talk/engine.ts is blob 70ca92d01451, its adapter.ts
//   blob 929fe0e273a3; last ticks 67201 / 96626 / 114227 -> 68029 / 96274 / 114115):
//   1. A turn call that has not begun when the player has moved is not said (src/talk/engine.ts,
//      dropWaiting(TURN_CALLS, ...); the lead's word of Dec 17, 2026, 3:14 and 3:25 PM MT).
//   2. The ante's reminders (A1.m02, A1.m03) are set off by the game's own nudge_due (hand.start with nudgesTold,
//      then ante.nudge), no longer by a timer of the talk's: a player who pays before the game's tick hears none.
//   With 1 and 2 taken out of that tree the three nights are 397e6eef5c's, row for row.
//   From that tree to 8d3dd8024a (-> 66841 / 96371 / 114115):
//   3. The game's nudge_due at a slow draw is handed to the talk (src/talk/adapter.ts, turn.nudge), and the men
//      say so there (B6; kit/02-SUBJECT.md, Takes too long). Seeds 2 and 1987; seed 3 has no slow draw.
//   4. The night is held for Vince's last word when the keys are lost (B12271; adapter.ts,
//      keysFarewellPending("lost")). Seed 3 alone: B12.17 on ticks 96274 to 96370, and the night is 97 ticks longer.
//   With 3 and 4 taken out of 8d3dd8024a the three nights are the nights of the tree before the join, row for row.
// THE LINES, 397e6eef5c -> 8d3dd8024a, no siren: seed 3 loses A1.10 four times and A3.16 once and gains B12.17
// (523 -> 519); seed 1987 loses A1.10 once and A3.10 once (658 -> 656); on both the same exchanges and stories
// start in the same hands. SEED 2 IS ANOTHER NIGHT OF TALK OVER THE SAME PLAY (385 -> 393): from hand 2 on the men
// start other exchanges and stories (then D1.m04, D1.m05, D2.m06, E4.m01, D2.m04, D1.m10; now D1.m10, D1.m04,
// D2.m02, D1.m07, E4.m01, D2.m03). Its first row that differs is cause 1 (tick 4781: E2.02 is not said after his
// check of tick 4766). The talk draws every plan of a moment and every pick of an exchange from one seeded stream
// (engine.ts, createRandom(seed).stream("talk")), so a moment planned once less moves each later draw. MEASURED,
// every draw of every seeded stream counted with cause 1 in and out: the game's own streams (deal 612 draws, pace
// 122, player 283, the men 32 / 21 / 22) are the same draw for draw; the talk's stream is the same for 9 draws,
// then A3.m01's two-line pick of tick 6705 is not made (E2.02 is said at that turn and draws nothing), each later
// draw is one place earlier, and the pick at hand 2's shuffle, from the same pool of 12, is D1.m10 where it was
// D1.m04. No exchange or story was going on ticks 4766 to 4781.
// Each value below has its own line: what it was, what it is.
//   STANDING   seed 2     chain f9c60e916d371b9e -> d2753cde774098e7    last tick 67,201 -> 66,841
//              seed 3     chain 76afdc8c1c6a29c2 -> 406a05ee35220bd2    last tick 96,626 -> 96,371
//              seed 1987  chain 408dc65ceefaf0f4 -> 605438262fd49c81    last tick 114,227 -> 114,115
// B16960: tests/B16960/replay.md records the old and new values, first differences and controls
// for these five tables and NO_SIREN. No fields removed; the exact named play rows still stand.
const STANDING: Record<number, { chain: string; lastTick: number }> = {
  2: { chain: "1b105afcd3833da7", lastTick: 66841 },
  1987: { chain: "605438262fd49c81", lastTick: 114115 },
  3: { chain: "eb5323ab6ecbad92", lastTick: 96311 },
};
/**
 * The chained sha256 of world.game ALONE of the same nights (the lead's mail B3923 (1), Dec 8, 2026: "so a moved
 * talk and a moved game read apart next time"). MEASURED Dec 8, 2026, before and after the cue row D2.r02 gained
 * its file (the sound's e237e763): these three did not move, the last ticks did not move, and the chain of both
 * moved on seeds 3 and 1987, where the talk asks for the row once and the wordless-row gate (src/talk/system.ts)
 * now keeps it in world.talk. The same three values stand in the note of 1643cb6a for the move before this one.
 */
// THE JOIN'S VALUES (the lead's B3959, B3963 (3), B3970), MEASURED Dec 8, 2026 on the join's merge of the sound's
// 2c8605bd with 4dde9326 by a print of these nights: seed 3's game alone reads a2783a54a580149d on the join (its
// night ends on tick 96,413; the sound's own tree reads e90043609c05ff53 and ends on 96,524); seeds 2 and 1987 read
// as the sound wrote them. With the file of D2.r02 on the list the chain of both of STANDING moved on seeds 3
// (e29b0a4233f47c91 -> 8c4ef5b5d9933ec2) and 1987 (17f7f3c7b2c59215 -> ce02366e72ee7eff); no last tick moved.
// THE GAME ALONE MOVED TOO (Dec 9, 2026; the lead's B4783 (4)), with the same lay, the sound's 8f01a5b0 as 963743b6,
// MEASURED by the same print, twice and the same, and on 7452a51e the values before:
//   seed 2 ea2edb93d2ecbb64 -> 7f2f6f0a00ebe14e; seed 3 a2783a54a580149d -> b51e370054721356;
//   seed 1987 d1abd424e7e25f96 -> 485c7d31e9fa5d6e. No last tick moved. What in world.game moved is not read here.
// Dec 16, 2026 (B8421): moved by world.game.nightLeaving (13a990805); last ticks unchanged.
// Dec 19, 2026 (B12345), the four causes of the note above STANDING; no row of the table's play moved:
//   seed 2 5d57a099d7e8c0cc -> 2fe29b32ccb3d8d1; seed 3 87ec6a7ef9bf6310 -> 473bf10e67bfb2cd;
//   seed 1987 c1533a19a5aa9813 -> f9403d230779f438. What moved in world.game is the ticks of its happenings and
//   the lines it was told of (line_said).
const GAME_ALONE: Record<number, string> = { 2: "b9b2ca9c906b6515", 3: "abe554707e24d783", 1987: "f9403d230779f438" };
// THE LAST TICKS OF THE THREE SIREN NIGHTS, PINNED (Dec 6, 2026, 7:24 PM MT; the lead's B2002, point 4). The nights
// of two sirens a night (minutes 7 and 14) for seeds 2, 3 and 1987. They are read here so that a move is seen and
// said. THEY MOVE WITH ANY ENGINE MEND: any change in src/talk/ or in the game that moves a line, a wait or a draw
// of the seeded generator moves them, and then they are written anew here with the cause, by the lead's word.
// MEASURED on agent/talk 26f44378d.
// Dec 15 gameplay join, previously 66283, 96601, 113784. Six starts, no interrupted line.
// Dec 19, 2026 (B12345, the lead's word of 3:41 AM MT), the four causes of the note above STANDING:
// 66421 -> 66557, 96792 -> 96541, 114091 -> 114231. Six starts, no interrupted line (rule 2, below). Seed 2's
// second siren (due tick 50399) starts in hand 11 where it started in hand 10: a story (D2.m06) had started in
// hand 10, and 014 3.2 keeps a siren out of a hand where an exchange or story has started. MEASURED tick by tick:
// it was never free to start and held.
const SIREN_LAST_TICK: Record<number, number> = { 2: 66497, 3: 96481, 1987: 114143 };
// THE SAME FOR THE HARD SCHEDULE (Dec 6, 2026, 7:35 PM MT; the lead's B2019, point 2): the nights of a siren due
// every 24 s from second 30, seeds 2, 3 and 1987. THEY MOVE WITH ANY ENGINE MEND, as the three above do, and are
// written anew here with the cause, by the lead's word. MEASURED on agent/talk 26f44378d and again on 7f67aa384.
// Same join, previously 65434, 95469, 114550. 180 starts, no interrupted line.
// Dec 19, 2026 (B12345, the lead's word of 3:41 AM MT), the same four causes: 65493 -> 65421, 95662 -> 95543,
// 113243 -> 114735. 174 starts (40, 62 and 72) where there were 180 (45, 61 and 74), no interrupted line (rule 2,
// below). Seed 2's siren 40 (due tick 57959) waits 113.9 s: with cause 2 no ante reminder is said in hand 12, the
// shuffle is 72 ticks sooner and an exchange (D1.m13) starts at tick 57925, before the siren is due; 014 3.2 then
// keeps it out of hand 12. MEASURED tick by tick over all 40: not calm or the hand's rule on every held tick,
// never free to start and held; nothing held it in hand 13 but lines of level 2.
const HARD_LAST_TICK: Record<number, number> = { 2: 65513, 3: 95503, 1987: 114735 };
// THE NIGHTS WITH THE ROOM'S OWN STREET ON, PINNED (Dec 7, 2026, 2:00 AM MT; the lead's B2269, point 3, and B2309,
// point 7). These are the nights the game plays: no tick is given here, the room asks for each siren itself
// (src/scenes/room/street.ts: siren 1 due from the start of a hand of 5 to 8, siren 2 in half the nights from a
// hand of 13 to 16), and the talk starts each at the first calm table. Each number with the one before it, which
// is the standing reading above (the same night with the street switched off):
//   seed 2     last tick 67,059 -> 67,079    chain e2a102439332e890 -> fd4397abb6f27e6c    lines 385 -> 387
//   seed 3     last tick 96,413 -> 96,453    chain e29b0a4233f47c91 -> e717324755d08cc6    lines 523 -> 527
//   seed 1987  last tick 113,921 -> 113,921  chain 17f7f3c7b2c59215 -> bb9ca9c57a656d0f    lines 658 -> 661
// `sirens`: for each siren the tick it was due, the tick it started, its hand, and whether D1.m15 was said to it.
// THEY MOVE WITH ANY ENGINE MEND AND WITH ANY CHANGE OF THE ROOM'S SCHEDULE, as the last ticks below do, and are
// then written anew here with the cause, by the lead's word.
// MEASURED on the merge of agent/talk f7d0e6695 with the street's tip c4161835a (agent/room-street-on-next21).
// Dec 15 gameplay join. Same hands and answers, same line counts as above. The ticks
// below use the room's actual street, including a wait for a clear gap at the table.
// Dec 16, 2026 (B8421): chain moved by world.game.nightLeaving (13a990805); lastTick, lines, and sirens unchanged.
// Dec 19, 2026 (B12345), the four causes of the note above STANDING. Each siren is in the hand it was in, and
// D1.m15 is said to the first and not to the second, as before; the ticks, the lines and the chains moved:
//   seed 2     last tick 67,217 -> 66,557    chain 5632beab3cf09ecb -> 867423ec94207aa1    lines 387 -> 391
//              due 26508 -> 26278, started 31364 -> 31236 (hand 6); due 65776 -> 65116, started 66590 -> 65930 (hand 13)
//   seed 3     last tick 96,648 -> 96,393    chain 3b27494b51c83f8d -> 86fe12b43b10b680    lines 527 -> 523
//              due 21912 -> 21782, started 21984 -> 21854 (hand 5); due 65021 -> 64821, started 65093 -> 64893 (hand 13)
//   seed 1987  last tick 114,227 -> 114,115  chain 9bdd82985f25be98 -> 30a6a37e69003fb1    lines 661 -> 659
//              due 28384 -> 28396, started 38176 -> 38098 (hand 8); due 75072 -> 74960, started 75144 -> 75032 (hand 15)
const STREET_ON: Record<number, { chain: string; lastTick: number; lines: number; sirens: [number, number, number, boolean][] }> = {
  2: { chain: "f03bc9ac021ec4d7", lastTick: 66601, lines: 392, sirens: [[26278, 31236, 6, true], [65160, 65974, 13, false]] },
  3: { chain: "ed185cbbb7a72733", lastTick: 96333, lines: 523, sirens: [[21782, 21854, 5, true], [64821, 64893, 13, false]] },
  1987: { chain: "30a6a37e69003fb1", lastTick: 114115, lines: 659, sirens: [[28396, 38098, 8, true], [74960, 75032, 15, false]] },
};
const TWO_A_NIGHT = "two a night (minutes 7 and 14)";
const HARD = "one every 24 s from second 30";
const SCHEDULES: Record<string, number[]> = {
  [TWO_A_NIGHT]: [7, 14].map((m) => m * 60 * hz),
  [HARD]: Array.from({ length: 90 }, (_, i) => (30 + 24 * i) * hz),
};
const span = sirenSpanOfTheList();

/**
 * world.game written as it was when the chains of STANDING, GAME_ALONE and STREET_ON were read: without the key
 * nextNudgeTick, and without the key showedAfterWin of view.player. Every other key, in its place.
 * showedAfterWin (the lead's B9308, B9316; Dec 16, 2026): the chains failed again from 70d3ebb032 on, which gave
 * view.player that key (src/game/events.ts, PlayerView). MEASURED by a bisect from cdcb9ed907 and a walk of both
 * slices key by key: on the night's first step that key, false, is the whole difference, with no press or move
 * made; and with it left out the whole nights of seeds 2, 3 and 1987 on 638c02e656 chain to GAME_ALONE and to
 * STANDING. A key, not a moved night. It is left out of a copy of view.player; the world is not written to.
 */
const gameAsPinned = (world: World): string => {
  const then: Record<string, unknown> = { ...world.game };
  delete then.nextNudgeTick;
  const view = then.view as { player?: object } | null | undefined;
  if (view?.player) {
    const player: Record<string, unknown> = { ...view.player };
    delete player.showedAfterWin;
    then.view = { ...view, player };
  }
  return JSON.stringify(then);
};
/**
 * world.talk written as it was then: without the key setOffTick of a spoken line, in the three lists that hold
 * spoken lines and nowhere else. Every other key, in its place. The slice itself is copied, never changed.
 */
const talkAsPinned = (world: World): string => {
  const then = (lines: readonly SpokenLine[]): unknown[] => lines.map((line) => {
    const copy: Record<string, unknown> = { ...line };
    delete copy.setOffTick;
    return copy;
  });
  return JSON.stringify({ ...world.talk, started: then(world.talk.started), speaking: then(world.talk.speaking), coming: then(world.talk.coming) });
};

// ----- the table's play, written from named fields alone (B8977) -----
const ORDER: readonly SeatName[] = ["Donnie", "You", "Vince", "Sal"];
const bySeat = (r: Readonly<Partial<Record<SeatName, number>>>): string => ORDER.filter((s) => r[s] !== undefined).map((s) => `${s}:${r[s]}`).join(",");
const cardsOf = (cards: readonly Card[]): string => cards.map((c) => `${c.rank}${c.suit}`).join(",");
type Of<K extends GameEvent["kind"]> = Extract<GameEvent, { kind: K }>;
/**
 * What the table plays and every seat can see: the antes, the seats dealt to, the moves, the cards swapped, the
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
const sha16 = (rows: readonly string[]): string => createHash("sha256").update(rows.join("\n")).digest("hex").slice(0, 16);
const withTicks = (rows: readonly string[], ticks: readonly number[]): string[] => rows.map((row, i) => `${ticks[i]} ${row}`);
/** The rows that are before a tick, each with its tick in front. */
const rowsBefore = (rows: readonly string[], ticks: readonly number[], tick: number): string[] => rows.flatMap((row, i) => (ticks[i] < tick ? [`${ticks[i]} ${row}`] : []));

// ----- the two keys the hashes above are read without, read for themselves (the lead's B9011) -----
/**
 * What the tap reads of world.game.nextNudgeTick and of the setOffTick of a spoken line on every step of a night.
 * The rules are checked on the step itself; a rule that a step broke is written to `wrong` in words.
 *   nextNudgeTick  is written on every step. A tick is named only while the table waits on the player, and it is
 *                  still to come. While the wait stands it moves only on the step a nudge falls due. Each
 *                  nudge_due falls on the very tick that was named the step before, which is the wait's first
 *                  tick plus the nudge's own seconds. A named tick that comes while the wait stands has a nudge.
 *   setOffTick     every line that starts carries one: a whole tick, not before the night and not after the
 *                  line's start. A line carries the same one in every list of world.talk it is seen in.
 */
interface Fields {
  wrong: string[];
  /** world.game.nextNudgeTick before the night's first step, and after its last. */
  first: number | null | undefined;
  last: number | null | undefined;
  /** How many steps named a tick. */
  named: number;
  /** Each nudge_due: its tick, the tick its wait began on, what it is about, which one and its seconds. */
  nudges: { tick: number; waitingSince: number; about: string; which: number; seconds: number }[];
  /** Each wait on the player that named a tick as it began: what was waited for, and the tick named less the wait's first tick. */
  fresh: { what: string; ticks: number }[];
  /** Each line as it started. */
  started: { lineId: string; momentId: string | null; startTick: number; setOffTick: number | undefined }[];
}
/** Reads one step of a night into `fields`. `before`: the tick named and the wait's number as the last step left them. */
const readFields = (world: World, fields: Fields, before: { named: number | null | undefined; step: number }, seen: Map<string, number | undefined>): void => {
  const game = world.game;
  // The tick this step was: the happenings of the step carry it.
  const tick = world.tick - 1;
  const now = game.nextNudgeTick;
  const sameWait = game.stepNumber === before.step;
  const wrong = (what: string) => { if (fields.wrong.length < 20) fields.wrong.push(`tick ${tick}: ${what}`); };
  if (now === undefined) wrong("world.game.nextNudgeTick is not written");
  if (typeof now === "number") {
    fields.named++;
    if (game.pending?.actor !== "You") wrong(`a nudge is named for tick ${now} while the table waits on ${game.pending?.actor ?? "no one"}`);
    if (now <= tick) wrong(`the nudge named, tick ${now}, is not still to come`);
    if (!sameWait) fields.fresh.push({ what: game.pending?.what ?? "", ticks: now - game.waitingSince });
  }
  let nudged = false;
  for (const e of game.happenings) {
    if (e.kind !== "nudge_due") continue;
    nudged = true;
    if (e.tick !== before.named) wrong(`nudge_due (${e.about}, ${e.which}) fell on tick ${e.tick}; the step before named ${before.named}`);
    if (e.tick !== game.waitingSince + e.seconds * hz) wrong(`nudge_due (${e.about}, ${e.which}) fell on tick ${e.tick}; its wait began on ${game.waitingSince} and its seconds are ${e.seconds}`);
    fields.nudges.push({ tick: e.tick, waitingSince: game.waitingSince, about: e.about, which: e.which, seconds: e.seconds });
  }
  if (sameWait && !nudged && now !== before.named) wrong(`the tick named moved from ${before.named} to ${now} inside one wait, with no nudge due`);
  if (sameWait && !nudged && before.named === tick) wrong(`the tick named came, the wait stands, and no nudge fell due`);
  before.named = now;
  before.step = game.stepNumber;
  for (const line of world.talk.started) {
    fields.started.push({ lineId: line.lineId, momentId: line.momentId ?? null, startTick: line.startTick, setOffTick: line.setOffTick });
    const at = line.setOffTick;
    if (at === undefined || !Number.isInteger(at) || at < 0 || at > line.startTick) wrong(`${line.lineId} starts on tick ${line.startTick} with setOffTick ${at}`);
  }
  for (const list of [world.talk.started, world.talk.speaking, world.talk.coming]) {
    for (const line of list) {
      const key = `${line.lineId}|${line.startTick}`;
      if (!seen.has(key)) seen.set(key, line.setOffTick);
      else if (seen.get(key) !== line.setOffTick) wrong(`${line.lineId} of tick ${line.startTick} carried setOffTick ${seen.get(key)} and now carries ${line.setOffTick}`);
    }
  }
};

/** What the tap reads of a night while `sirenNight` steps it. */
interface Tapped {
  /** The chain of both slices as pinned (`gameAsPinned`, `talkAsPinned`), or null when it was not asked for. */
  chainAsPinned: string | null;
  hands: number;
  /** Every happening of the game but the lines, whole, without its tick, in order: for pairs of one run alone. */
  happened: string[];
  happenedTick: number[];
  /** The table's play (PLAY), and the tick of each row. */
  play: string[];
  playTick: number[];
  /** The lines said (saidRow), in the order the game was told of them, and the start tick of each. */
  said: string[];
  saidTick: number[];
  keptReplies: { tick: number; why: string }[];
  /** The two keys the hashes are read without (B9011). */
  fields: Fields;
}
interface TappedNight {
  night: SirenNight;
  read: Tapped;
}
/** Runs `sirenNight` once and reads the same night through the tap. `whole`: chain the slices as pinned too. */
const tapped = (seed: number, whole: boolean, run: () => SirenNight): TappedNight => {
  const fields: Fields = { wrong: [], first: undefined, last: undefined, named: 0, nudges: [], fresh: [], started: [] };
  const read: Tapped = { chainAsPinned: null, hands: 0, happened: [], happenedTick: [], play: [], playTick: [], said: [], saidTick: [], keptReplies: [], fields };
  let chain = createHash("sha256").update(String(seed)).digest("hex");
  tap.onNight = (started) => {
    const world = started.engine.world as World;
    const step = started.engine.step;
    fields.first = world.game.nextNudgeTick;
    const before = { named: world.game.nextNudgeTick, step: world.game.stepNumber };
    const seen = new Map<string, number | undefined>();
    started.engine.step = (ticks?: number) => {
      const stepped = step(ticks);
      readFields(world, fields, before, seen);
      fields.last = world.game.nextNudgeTick;
      if (whole) chain = createHash("sha256").update(chain).update(gameAsPinned(world)).update(talkAsPinned(world)).digest("hex");
      for (const e of world.game.happenings) {
        if (e.kind === "line_said") {
          // The line's own start tick; a line told with none is read on the tick the game was told of it.
          const startTick = e.line.startTick ?? e.tick;
          read.said.push(saidRow({ lineId: e.line.lineId, speaker: e.line.speaker, startTick }));
          read.saidTick.push(startTick);
          if (e.line.momentId === "B12.m05") read.keptReplies.push({ tick: startTick, why: e.line.why });
          continue;
        }
        if (e.kind === "hand_started") read.hands++;
        const { tick, ...rest } = e;
        read.happened.push(JSON.stringify(rest));
        read.happenedTick.push(tick);
        const row = playRow(e);
        if (row !== null) {
          read.play.push(row);
          read.playTick.push(tick);
        }
      }
      return stepped;
    };
  };
  try {
    const night = run();
    if (whole) read.chainAsPinned = chain;
    return { night, read };
  } finally {
    tap.onNight = null;
  }
};
const tappedNights = new Map<string, TappedNight>();
const tappedOf = (key: string, seed: number, whole: boolean, run: () => SirenNight): TappedNight => {
  if (!tappedNights.has(key)) tappedNights.set(key, tapped(seed, whole, run));
  return tappedNights.get(key) as TappedNight;
};
/** The night with no siren due and the street off, stepped once for every row that reads it. */
const standingOf = (seed: number): TappedNight => tappedOf(`standing|${seed}`, seed, true, () => sirenNight(seed, [], span, false));
/** The night as the game plays it, the room's own street on, stepped once. */
const streetOnOf = (seed: number): TappedNight => tappedOf(`street on|${seed}`, seed, true, () => sirenNight(seed, [], span));
const scheduleOf = (schedule: string, seed: number): TappedNight => tappedOf(`${schedule}|${seed}`, seed, false, () => sirenNight(seed, SCHEDULES[schedule], span, false));
const nightOf = (schedule: string, seed: number): SirenNight => scheduleOf(schedule, seed).night;

/**
 * THE NIGHTS WITH NO SIREN, PINNED BY NAMED FIELDS ALONE (B8977, B8999; Dec 16, 2026). `lastTick` is STANDING's.
 * `play`: how many rows of the table's play (PLAY) and the sha256 of them without ticks; it moves only when a
 * card, a move, a pot or the money moves. `clock`: the sha256 of the same rows with their ticks. `said`: how many
 * lines and the sha256 of start tick, id and speaker. A key added to world.game, to a happening or to a spoken
 * line moves none of them (the last row of this file). `clock` and `said` MOVE WITH ANY ENGINE MEND that moves a
 * line, a wait or a draw of the seeded generator, as the last ticks do, and are then written anew here with the
 * cause, by the lead's word.
 * MEASURED on d2fb45fba1 and, the same, on 397e6eef5c.
 * Dec 19, 2026 (B12345), the four causes of the note above STANDING. `hands` and `play` stand as they were written:
 *   seed 2     last tick 67201 -> 66841     clock 854d7bd74a7a8d80 -> b8c8a158cc269e94    said 385, 91367cade26d8f1f -> 393, dc1c53e0ba3fa75d
 *   seed 3     last tick 96626 -> 96371     clock bbf8d9a1d6d72977 -> 72d188286a4d5900    said 523, 04994ed95d462688 -> 519, 9029040b296ed1f9
 *   seed 1987  last tick 114227 -> 114115   clock 609a2c099eaa9c28 -> f68c5b18b7e798b1    said 658, 90e29c2b104406a3 -> 656, 09243050f70efd8f
 * MEASURED on 8d3dd8024a, twice and the same.
 */
const NO_SIREN: Record<number, { lastTick: number; hands: number; play: [number, string]; clock: string; said: [number, string] }> = {
  2: { lastTick: 66841, hands: 13, play: [301, "9acf0bb062e5fdf0"], clock: "b8c8a158cc269e94", said: [393, "dc1c53e0ba3fa75d"] },
  3: { lastTick: 96311, hands: 18, play: [434, "a7a764f8d60c2287"], clock: "3f0c405d0589cf5e", said: [519, "a01986d428c5b066"] },
  1987: { lastTick: 114115, hands: 23, play: [524, "d7824da3a7f5e880"], clock: "f68c5b18b7e798b1", said: [656, "09243050f70efd8f"] },
};
const quietEnd = (n: SirenNight, i: number): number => n.sirens[i].quietEndTick ?? n.lastTick + 1;
/** The siren whose quiet this tick is in, or -1. */
const quietAt = (n: SirenNight, tick: number): number => n.sirens.findIndex((s, i) => tick >= s.startTick && tick < quietEnd(n, i));
const isExchange = (m: string) => /^(D1|E4|E8)\./.test(m) || m === "E5.m03" || MOMENT.get(m)?.block === "D2";

describe("the siren and the table: kit/addenda/014", () => {
  test("the shipped list gives the siren's span, and the script's D1.m15 is the three lines of 014", () => {
    expect(span, "public/audio/manifest.json, record.sfx, street.siren_pass, sounding").toEqual({ start: 0.73, end: 10.19, seconds: 12 });
    expect(SIREN_LINES).toEqual(["D1.164", "D1.165", "D1.166"]);
    expect(MOMENT.get(SIREN_MOMENT)?.level).toBe(3);
    expect(TUNING.sirenFallSeconds).toBe(6.45);
  });

  test("a night in which no siren is due is the night as it stands: the chained sha256 of world.game and world.talk of seeds 2, 3 and 1987", { timeout: LONG }, () => {
    for (const seed of SEEDS) {
      const { night: n, read } = standingOf(seed);
      expect(n.sirens.length).toBe(0);
      expect(n.played).toEqual([]);
      expect(n.moved).toEqual([]);
      expect.soft(n.lastTick, `seed ${seed}, last tick`).toBe(STANDING[seed].lastTick);
      // The hash as it was written, set beside the slices as they were written then (B8999): without nextNudgeTick and setOffTick.
      expect.soft(read.chainAsPinned?.slice(0, 16), `seed ${seed}, the chained hash, the slices as pinned`).toBe(STANDING[seed].chain);
      // What the night holds today, by named fields alone.
      const named = { lastTick: n.lastTick, hands: read.hands, play: [read.play.length, sha16(read.play)], clock: sha16(withTicks(read.play, read.playTick)), said: [read.said.length, sha16(read.said)] };
      expect.soft(named, `seed ${seed}, the night by named fields (clock and said move with any engine mend)`).toEqual(NO_SIREN[seed]);
      expect(read.said.length, `seed ${seed}: the game was told of every line`).toBe(n.lines.length);
      console.log(`MEASURED no siren due, seed ${seed}: chained sha256 of the slices as pinned ${read.chainAsPinned?.slice(0, 16)}…; by named fields ${JSON.stringify(named)}`);
      expect(n.lines.filter((l) => SIREN_LINES.includes(l.lineId)).length, `seed ${seed}: D1.m15 is never said without a siren`).toBe(0);
      console.log(`MEASURED no siren due, seed ${seed}: last tick ${n.lastTick}, chained sha256 ${n.chain.slice(0, 16)}…, the standing reading; D1.m15's lines said 0 times`);
    }
  });

  test("the game alone: the chained sha256 of world.game of the same three nights, apart from the talk (B3923 (1))", { timeout: LONG }, () => {
    for (const seed of SEEDS) {
      // The night as `sirenNight` starts and steps it with no siren due (src/capture/testing/sirens.ts).
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true, soundingSpan: (id) => (id === SIREN_SOUND ? span : null) });
      const world = night.engine.world as World;
      // The join's line: the room's own street off, as `sirenNight` does it when its fourth argument is false.
      streetOff(world);
      let both = createHash("sha256").update(String(seed)).digest("hex");
      let game = both;
      // The same two chains with the slices as pinned (B8999).
      let bothAsPinned = both;
      let gameAsPinnedChain = both;
      while (!world.game.over && world.tick < 400_000) {
        night.engine.step(1);
        const g = JSON.stringify(world.game);
        const then = gameAsPinned(world);
        const talk = JSON.stringify(world.talk);
        both = createHash("sha256").update(both).update(g).update(talk).digest("hex");
        game = createHash("sha256").update(game).update(g).digest("hex");
        bothAsPinned = createHash("sha256").update(bothAsPinned).update(then).update(talkAsPinned(world)).digest("hex");
        gameAsPinnedChain = createHash("sha256").update(gameAsPinnedChain).update(then).digest("hex");
      }
      // It is the same night as the row above reads: the same last tick and the same chain of both. The chain of
      // the whole slices is set beside the one `sirenNight` read in the row above, in this same run (a pair, no pin).
      expect.soft(world.tick, `seed ${seed}, last tick`).toBe(STANDING[seed].lastTick);
      expect.soft(both, `seed ${seed}, the chain of both, whole, as the row above reads it in this run`).toBe(standingOf(seed).night.chain);
      expect.soft(bothAsPinned.slice(0, 16), `seed ${seed}, the chain of both, the slices as pinned`).toBe(STANDING[seed].chain);
      expect.soft(gameAsPinnedChain.slice(0, 16), `seed ${seed}, the chain of world.game alone, as pinned`).toBe(GAME_ALONE[seed]);
      console.log(`MEASURED no siren due, seed ${seed}: chained sha256 of world.game alone ${game.slice(0, 16)}… whole, ${gameAsPinnedChain.slice(0, 16)}… as pinned`);
    }
  });

  test("the nights as the game plays them, with the room's own street on and no siren given here: the pinned readings of seeds 2, 3 and 1987", { timeout: LONG }, () => {
    for (const seed of SEEDS) {
      const { night: n, read } = streetOnOf(seed);
      const sirens = n.sirens.map((s) => [s.dueTick, s.startTick, s.hand, s.saidTick !== null]);
      expect(n.sirens.length).toBeGreaterThan(0);
      expect(n.played, `seed ${seed}: one audible start on the very tick each quiet begins`).toEqual(n.sirens.map(s => s.startTick));
      const pans: number[] = [];
      for (const s of n.sirens) {
        const end = Math.min(s.startTick + Math.round(span!.seconds * hz), n.lastTick + 1);
        for (let t = s.startTick + STREET.moveEveryTicks; t < end; t += STREET.moveEveryTicks) pans.push(t);
      }
      expect(n.moved, `seed ${seed}: the pass keeps moving through the file's tail`).toEqual(pans);
      // The chain as it was written, set beside the slices as they were written then (B8999): without nextNudgeTick and setOffTick.
      expect.soft({ chain: read.chainAsPinned?.slice(0, 16), lastTick: n.lastTick, lines: n.lines.length, sirens }, `seed ${seed}, the street on, the slices as pinned (it moves with any engine mend)`).toEqual(STREET_ON[seed]);
      // The room's siren sets D1.m15 off in the middle of the night alone, and no line is being said where one starts.
      for (const s of n.sirens) expect(s.setOff, `seed ${seed}: the siren of hand ${s.hand} (${s.phase})`).toBe(s.phase === "middle");
      expect(n.saidAtStart, `seed ${seed}: lines being said on the tick a siren starts`).toEqual(n.sirens.map(() => []));
      console.log(`MEASURED the street on, seed ${seed}: last tick ${STANDING[seed].lastTick} -> ${n.lastTick}, chained sha256 ${STANDING[seed].chain}… -> ${read.chainAsPinned?.slice(0, 16)}… (the slices as pinned; whole ${n.chain.slice(0, 16)}…), ${n.lines.length} lines`);
      for (const line of wordsOfSirens(n).slice(1)) console.log(`MEASURED ${line}`);
    }
  });

  for (const schedule of Object.keys(SCHEDULES)) {
    describe(`a siren due: ${schedule}`, () => {
      test("the nights are read", { timeout: LONG }, () => {
        for (const seed of SEEDS) for (const line of wordsOfSirens(nightOf(schedule, seed))) console.log(`MEASURED ${line}`);
        for (const seed of SEEDS) expect(nightOf(schedule, seed).sirens.length, `seed ${seed} has a siren`).toBeGreaterThan(0);
        if (schedule === TWO_A_NIGHT) for (const seed of SEEDS) expect(nightOf(schedule, seed).lastTick, `seed ${seed}, the last tick of the night of two sirens (it moves with any engine mend)`).toBe(SIREN_LAST_TICK[seed]);
        if (schedule === HARD) for (const seed of SEEDS) expect(nightOf(schedule, seed).lastTick, `seed ${seed}, the last tick of the night of the hard schedule (it moves with any engine mend)`).toBe(HARD_LAST_TICK[seed]);
      });

      test("1. no line of level 3 or 4 but D1.m15's starts inside a quiet", () => {
        let quiets = 0;
        let inQuiet = 0;
        let held = 0;
        let longest = 0;
        for (const seed of SEEDS) {
          const n = nightOf(schedule, seed);
          quiets += n.sirens.length;
          for (const s of n.sirens) {
            held += s.held.length;
            for (const h of s.held) longest = Math.max(longest, h.untilTick - h.fromTick);
          }
          for (const l of n.lines) {
            const q = quietAt(n, l.startTick);
            if (q < 0) continue;
            inQuiet++;
            if (l.level >= 3) expect(SIREN_LINES.includes(l.lineId), `seed ${seed}: ${l.lineId} (${l.momentId}, level ${l.level}) started at tick ${l.startTick} inside the quiet of the siren of tick ${n.sirens[q].startTick}`).toBe(true);
          }
        }
        expect(quiets).toBeGreaterThan(0);
        // On the hard schedule the hold is seen at work: a start of level 3 or 4 came due inside a quiet and was held.
        if (schedule === HARD) expect(held, "starts held on the hard schedule").toBeGreaterThan(0);
        console.log(`MEASURED rule 1, ${schedule}: ${quiets} quiets over the three nights; ${inQuiet} lines started inside one, every one of level 1 or 2 or D1.m15's own; ${held} starts of level 3 or 4 were held, the longest ${(longest / hz).toFixed(1)} s`);
      });

      test("2. no line is cut by a siren: none is being said on the tick one starts", () => {
        let starts = 0;
        for (const seed of SEEDS) {
          const n = nightOf(schedule, seed);
          n.saidAtStart.forEach((said, i) => {
            starts++;
            expect(said, `seed ${seed}: being said when the siren of tick ${n.sirens[i].startTick} started`).toEqual([]);
          });
          // And no line that started before a siren was cut on the tick the siren started.
          for (const s of n.sirens) expect(n.lines.filter((l) => l.cutTick === s.startTick && l.startTick < s.startTick).map((l) => l.lineId), `seed ${seed}`).toEqual([]);
        }
        console.log(`MEASURED rule 2, ${schedule}: ${starts} sirens started over the three nights; lines being said on the tick of a start 0; lines cut on that tick 0`);
      });

      test("3. no hand has two exchanges (D1.m15 is its hand's one)", () => {
        let hands = 0;
        let withOne = 0;
        for (const seed of SEEDS) {
          const n = nightOf(schedule, seed);
          const first = new Map<string, number>();
          for (const l of n.lines) if (l.momentId && isExchange(l.momentId) && !first.has(l.momentId)) first.set(l.momentId, l.hand);
          const byHand = new Map<number, string[]>();
          for (const [m, h] of first) byHand.set(h, [...(byHand.get(h) ?? []), m]);
          hands += n.hands;
          for (const [h, ms] of byHand) {
            withOne++;
            expect(ms.length, `seed ${seed}, hand ${h}: ${ms.join(", ")}`).toBe(1);
          }
        }
        console.log(`MEASURED rule 3, ${schedule}: ${hands} hands over the three nights; ${withOne} have an exchange or story that started in them, each exactly one`);
      });

      test("4. D1.m15 is said at most once a night, never without a siren, only in the middle of the night, its first line 6.45 s and its own wait after the start", () => {
        let said = 0;
        const firstAfter: number[] = [];
        for (const seed of SEEDS) {
          const n = nightOf(schedule, seed);
          for (const id of SIREN_LINES) expect(n.lines.filter((l) => l.lineId === id).length, `seed ${seed}: ${id}`).toBeLessThanOrEqual(1);
          for (const l of n.lines.filter((x) => SIREN_LINES.includes(x.lineId))) {
            const q = quietAt(n, l.startTick);
            expect(q, `seed ${seed}: ${l.lineId} at tick ${l.startTick} is inside a siren's quiet`).toBeGreaterThanOrEqual(0);
            expect(n.sirens[q].setOff && n.sirens[q].phase === "middle", `seed ${seed}: ${l.lineId} is said to a siren that started in the middle of the night`).toBe(true);
            if (l.lineId === SIREN_LINES[0]) {
              said++;
              // D1.164 is "a beat" after the fall: 6.45 s and 0.75 s, on a calm table.
              const after = l.startTick - n.sirens[q].startTick;
              expect(after, `seed ${seed}: ${l.lineId} never before the fall and its wait`).toBeGreaterThanOrEqual(Math.round(TUNING.sirenFallSeconds * hz) + Math.round(0.75 * hz));
              firstAfter.push(after / hz);
            }
          }
          expect(n.sirens.filter((s) => s.saidTick !== null).length, `seed ${seed}: sirens to which D1.m15 was said`).toBeLessThanOrEqual(1);
          for (const s of n.sirens) if (s.phase !== "middle") expect(s.setOff, `seed ${seed}: the siren of hand ${s.hand} (${s.phase}) sets nothing off`).toBe(false);
        }
        console.log(`MEASURED rule 4, ${schedule}: D1.m15 was said in ${said} of the three nights; its first line started ${firstAfter.map((a) => a.toFixed(2)).join(", ")} s after the siren's start`);
      });
    });
  }

  test("with no sounding span from the sound, a siren that is due does not start, and nothing of D1.m15 is said", { timeout: LONG }, () => {
    const { night: n, read } = tapped(2, true, () => sirenNight(2, SCHEDULES["two a night (minutes 7 and 14)"], null, false));
    expect(n.sirens.length).toBe(0);
    expect(n.lines.filter((l) => SIREN_LINES.includes(l.lineId)).length).toBe(0);
    expect(read.chainAsPinned?.slice(0, 16), "the night is the standing one: the hash as written, the slices as pinned").toBe(STANDING[2].chain);
    // A pair, no pin (B8977): the whole slices on every tick, beside the no-siren night's of this same run.
    expect(n.chain, "the night is the standing one, whole, tick for tick").toBe(standingOf(2).night.chain);
    expect(n.lastTick).toBe(standingOf(2).night.lastTick);
  });

  // B16960: name the first changes separately from the chains, using those same cached nights.
  test("the game, not an independent timer, sets off Sal's kept-keys reply", { timeout: LONG }, () => {
    const { read } = standingOf(2);
    expect(read.playTick[read.play.indexOf("hand 13 keys_kept")]).toBe(66600);
    expect(read.keptReplies).toEqual([{ tick: 66600, why: expect.stringMatching(/set off by keys\.kept$/) }]);
  });

  test("Donnie answers the first all-in ante once, with or without the street", { timeout: LONG }, () => {
    for (const [run, tick] of [[standingOf(3), 83856], [streetOnOf(3), 83812],
      [scheduleOf(TWO_A_NIGHT, 3), 83960], [scheduleOf(HARD, 3), 82920]] as const) {
      const { read } = run;
      expect(read.playTick[read.play.findIndex(row => row.startsWith("hand 16 player_all_in ante "))]).toBe(tick);
      expect(read.fields.started.filter(l => l.lineId === "B5.07")).toEqual([
        { lineId: "B5.07", momentId: "B5.m03", setOffTick: tick, startTick: tick + 12 },
      ]);
    }
  });

  test("mandatory calls stay locked across the dealer's extra payout ticks", { timeout: LONG }, () => {
    for (const { read } of [streetOnOf(2), scheduleOf(TWO_A_NIGHT, 2)]) {
      expect(read.said).toContain("45404 A1.02 Sal");
      expect(read.said).toContain("54404 A1.01 Sal");
    }
    expect(scheduleOf(HARD, 2).read.said).toContain("50777 B1.07 Sal");
  });

  test("Sal answers the accepted draw instead of asking the stale question under the two-siren schedule", { timeout: LONG }, () => {
    const { read } = scheduleOf(TWO_A_NIGHT, 1987);
    expect(read.playTick[read.play.indexOf("hand 20 cards_swapped You 3")]).toBe(100607);
    expect(read.fields.started.filter(l => l.setOffTick === 100384 && l.lineId === "A5.05")).toEqual([]);
    expect(read.said).toContain("100619 A5.28 Sal");
  });

  // PAIRS, WITH NO PIN (B8977, B8999). Each siren night is set beside the no-siren night of its seed, both stepped
  // once in this run (the rows above read the same nights). A key added to a slice or to a happening is on both
  // sides and moves nothing here; a siren that moved a card, a move or the money would.
  for (const how of ["the street on", TWO_A_NIGHT, HARD]) {
    test(`a pair, ${how}: the table's play is the no-siren night's, and up to the tick the first siren is due it is that night to the tick`, { timeout: LONG }, () => {
      for (const seed of SEEDS) {
        const standing = standingOf(seed).read;
        const { night: n, read } = how === "the street on" ? streetOnOf(seed) : scheduleOf(how, seed);
        expect(n.sirens.length, `seed ${seed} has a siren`).toBeGreaterThan(0);
        // Unmoved play: every happening of the game but the lines, whole, in the same order, tick aside.
        expect(read.happened.length, `seed ${seed}: as many happenings`).toBe(standing.happened.length);
        const first = read.happened.findIndex((row, i) => row !== standing.happened[i]);
        expect(first === -1 ? "the same" : `row ${first}: ${standing.happened[first]} became ${read.happened[first]}`, `seed ${seed}: the game's happenings, tick aside`).toBe("the same");
        expect(read.play, `seed ${seed}: the table's play by named fields`).toEqual(standing.play);
        expect(read.hands).toBe(standing.hands);
        // Before the first siren is due nothing differs, ticks and lines too.
        const firstDue = Math.min(...n.sirens.map((s) => s.dueTick));
        expect(rowsBefore(read.happened, read.happenedTick, firstDue), `seed ${seed}: the happenings before tick ${firstDue}, with their ticks`).toEqual(rowsBefore(standing.happened, standing.happenedTick, firstDue));
        expect(read.said.filter((_, i) => read.saidTick[i] < firstDue), `seed ${seed}: the lines that start before tick ${firstDue}`).toEqual(standing.said.filter((_, i) => standing.saidTick[i] < firstDue));
        const moved = read.happenedTick.filter((t, i) => t !== standing.happenedTick[i]).length;
        console.log(`MEASURED a pair, ${how}, seed ${seed}: ${n.sirens.length} siren(s), the first due at tick ${firstDue}; ${read.happened.length} happenings of the game the same in the same order, ${moved} of them on another tick; ${read.play.length} rows of table play the same; lines ${standing.said.length} -> ${read.said.length}; last tick ${standingOf(seed).night.lastTick} -> ${n.lastTick}`);
      }
    });
  }

  // THE TWO KEYS THE HASHES ARE READ WITHOUT, READ FOR THEMSELVES (the lead's B9011, Dec 16, 2026), on the twelve
  // nights the rows above stepped, each stepped once. No pin: the rules of `Fields`, the game's own nudge
  // seconds from config/showcase.json, the siren's own record, and the no-siren night of the same run.
  const NIGHTS: [string, (seed: number) => TappedNight][] = [["no siren", standingOf], ["the street on", streetOnOf], [TWO_A_NIGHT, (seed) => scheduleOf(TWO_A_NIGHT, seed)], [HARD, (seed) => scheduleOf(HARD, seed)]];
  const FIRST_NUDGE: Record<string, number> = { ante: config.game.anteNudgeSeconds[0], turn: config.game.turnNudgeSeconds[0], draw: config.game.turnNudgeSeconds[0], show: config.game.turnNudgeSeconds[0] };
  /** A nudge as the table has it, its tick aside: what it is about, which one, its seconds, and how long the wait had stood. */
  const nudgeRow = (n: Fields["nudges"][number]): string => `${n.about} ${n.which} ${n.seconds}s ${n.tick - n.waitingSince}`;

  test("world.game.nextNudgeTick: no tick is named before the first step or after the last; a wait on the player names its first tick plus the first nudge seconds; every nudge_due falls on the tick named, a siren passing or not", { timeout: LONG }, () => {
    for (const [how, of] of NIGHTS) {
      for (const seed of SEEDS) {
        const { night: n, read } = of(seed);
        const f = read.fields;
        expect(f.wrong, `${how}, seed ${seed}: the rules of the two keys, on every step`).toEqual([]);
        expect(f.first, `${how}, seed ${seed}: before the first step`).toBeNull();
        expect(f.last, `${how}, seed ${seed}: after the last step`).toBeNull();
        // A fresh wait on the player: the tick named is the wait's first tick plus the first of the game's own nudge seconds.
        expect(f.fresh.length, `${how}, seed ${seed}: waits on the player that named a tick`).toBeGreaterThan(0);
        const off = f.fresh.filter((w) => w.ticks !== FIRST_NUDGE[w.what] * hz);
        expect(off, `${how}, seed ${seed}: a fresh wait names its first tick plus the first nudge seconds`).toEqual([]);
        // The nudges are the no-siren night's, in order, tick aside: a siren moves no deadline off its wait.
        expect(f.nudges.map(nudgeRow), `${how}, seed ${seed}: the nudges, tick aside`).toEqual(standingOf(seed).read.fields.nudges.map(nudgeRow));
        // The waits a quiet passed over: their nudges fell on the tick named all the same (the rules above).
        const overAQuiet = f.nudges.filter((x) => n.sirens.some((s, i) => s.startTick <= x.tick && quietEnd(n, i) > x.waitingSince)).length;
        console.log(`MEASURED nextNudgeTick, ${how}, seed ${seed}: ${f.named} steps named a tick; ${f.fresh.length} waits on the player named one as they began; ${f.nudges.length} nudges fell due, each on the tick named the step before and on its wait's first tick plus its seconds; ${overAQuiet} of them in a wait a siren's quiet passed over`);
      }
    }
  });

  test("setOffTick: every line that starts carries the tick it was set off on, never after its start; the night's first line carries tick 0; D1.m15's lines carry the siren's own start tick; before the first siren is due they are the no-siren night's", { timeout: LONG }, () => {
    for (const [how, of] of NIGHTS) {
      for (const seed of SEEDS) {
        const { night: n, read } = of(seed);
        const f = read.fields;
        expect(f.wrong, `${how}, seed ${seed}: the rules of the two keys, on every step`).toEqual([]);
        expect(f.started.length, `${how}, seed ${seed}: every line the night said was seen starting`).toBe(n.lines.length);
        // A fresh start: the night's first line is of the moment the night opens with, set off on tick 0.
        expect(f.started[0].setOffTick, `${how}, seed ${seed}: the night's first line (${f.started[0].lineId})`).toBe(0);
        // The siren's own cue: each line of D1.m15 carries the start tick of its siren, and the first starts on the siren's saidTick.
        const ofSiren = f.started.filter((l) => l.momentId === SIREN_MOMENT);
        const said = n.sirens.filter((s) => s.saidTick !== null);
        expect(ofSiren.map((l) => l.lineId), `${how}, seed ${seed}: D1.m15's lines`).toEqual(said.flatMap(() => SIREN_LINES));
        said.forEach((s, i) => {
          const lines = ofSiren.slice(i * SIREN_LINES.length, (i + 1) * SIREN_LINES.length);
          expect(lines.map((l) => l.setOffTick), `${how}, seed ${seed}: the siren of tick ${s.startTick}, the tick its lines were set off on`).toEqual(lines.map(() => s.startTick));
          expect(lines[0].startTick, `${how}, seed ${seed}: the siren of tick ${s.startTick}, its first line`).toBe(s.saidTick);
        });
        // Where the nights should agree: before the first siren is due, every line and the tick it was set off on.
        const firstDue = n.sirens.length ? Math.min(...n.sirens.map((s) => s.dueTick)) : n.lastTick + 1;
        const rows = (x: Fields) => x.started.filter((l) => l.startTick < firstDue).map((l) => `${l.startTick} ${l.lineId} set off ${l.setOffTick}`);
        expect(rows(f), `${how}, seed ${seed}: the lines that start before tick ${firstDue}, with the tick each was set off on`).toEqual(rows(standingOf(seed).read.fields));
        const waits = f.started.map((l) => l.startTick - (l.setOffTick ?? l.startTick));
        const longest = f.started[waits.indexOf(Math.max(...waits))];
        console.log(`MEASURED setOffTick, ${how}, seed ${seed}: ${f.started.length} lines started, each with its tick; ${waits.filter((w) => w === 0).length} on the very tick they were set off; the longest from set off to start ${(Math.max(...waits) / hz).toFixed(1)} s (${longest.lineId}, ${longest.momentId}); D1.m15's lines ${ofSiren.length}, each set off on its siren's start tick`);
      }
    }
  });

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

// A MADE HAND: VINCE AND SAL OUT, DONNIE THE NEXT TO MOVE AFTER THE PLAYER (the lead's B2047, point 3).
// kit/02-SUBJECT.md: "Donnie starts a story only when he is not bluffing". The lead's B1990 (3): a story set off
// whose need turns untrue before its first entry is not played. tests/talk.madeplayer.test.ts found that on the
// seed's own hands two men move between the player and Donnie, so Donnie's move never comes before the story
// begins. Here one hand is made (src/talk/madeplay.ts, MadeHand): its deck is laid (the player a pair of aces, the
// three men less than a pair, Donnie still less than a pair after the draw), Vince and Sal fold to the player's
// bet before the draw (for that one hand they neither call loose nor bluff), and Donnie's own choices are the
// seed's. After the draw Donnie checks, the player's turn comes, a story of Donnie's is set off and waits 14
// ticks; the player's bet is laid on each tick 0 to 18 after the set-off, and Donnie moves next.
// THE THREE HANDS were seed 6 hand 16, seed 43 hand 8 and seed 44 hand 6: of the 772 hands made this way on seeds
// 1 to 300 (each hand in which the seed's own night begins a story), 32 set a story of Donnie's off at that turn
// with a wait, and on 5 of the 32 Donnie answers the bet with a raise that leaves him bluffing. These were the
// first three of the five.
// B10961, B10987: THE HANDS NOW, each row fixed to what it must show; no row takes whichever way the night went.
//   "waits": seed 43 hand 8, seed 44 hand 6 (the old rows, unchanged) and seed 74 hand 22 (a real hand added:
//            it waits 14 and Donnie's raise leaves him bluffing with or without the mend named below).
//   "at once": seed 151 hand 15 (a real hand added: no wait with or without the mend) and seed 6 hand 16.
// WHY SEED 6 HAND 16 CHANGED ROWS. The wait follows the prompt Sal says at the player's turn after the draw: where
// it is A3.02 (76 ticks) the story is set off as it ends and waits 14; where it is A3.01 (120 ticks) the story is
// set off as it ends and begins on that tick (58 of 58 made hands read on seeds 1 to 300, with and without the
// mend). Before the turn-call mend (a prompt whose turn is over is not said) Sal said A3.01 stale in this very
// hand, after the player's bet before the draw, so the prompt after the draw was A3.02 and the story waited 14.
// With the mend that stale A3.01 is not said, the prompt after the draw is A3.01, and the story begins at once.
// So on a tree without the mend this row is red (the story waits there), and that is the mend showing, not a
// lost check: the old row is kept whole in the evidence patch that restores this file as it was.
// WHAT THE ROW FOUND, said plainly: Donnie's raise does come before the story begins (86 ticks after the set-off
// at the least), and the story is NOT TOLD, but it is not dropped as "not played". The table is not calm again
// before the story is 4 seconds old (the call of the player's bet, Donnie's raise line, Sal's prompt to the
// player), so rule 1 drops it as stale first. The not-played path of B1990 (3) is still not reached.
//   bound: Vince and Sal are out before the set-off and Donnie moves next after the player; the made move lands
//          on its tick; no story begins while Donnie is bluffing; where Donnie's move leaves him bluffing before
//          the story has begun, no line of the story is begun in that hand and its drop leaves a note.
//   printed, not bound: which note (stale or not played), per tick.
import { describe, expect, it } from "vitest";
import type { Card } from "../src/game/events";
import { MOMENT } from "../src/talk/data";
import { madeNight, type MadeHand } from "../src/talk/madeplay";

/** "waits": the story is set off and begins some ticks later. "at once": it begins on its set-off tick. */
type Row = "waits" | "at once";
const HANDS: [number, number, Row][] = [
  [43, 8, "waits"],
  [44, 6, "waits"],
  [74, 22, "waits"],
  [151, 15, "at once"],
  [6, 16, "at once"],
];
const STORIES = ["D2.m01", "D2.m02"];
const WAIT_TICKS = 18;

const card = (text: string): Card => ({ rank: ({ J: 11, Q: 12, K: 13, A: 14 } as Record<string, number>)[text.slice(0, -1)] ?? Number(text.slice(0, -1)), suit: text.slice(-1) as Card["suit"] });
/** The made hand's deck, top card first. The game deals one card at a time round the table in the order Donnie, the player, Vince, Sal. */
const deckOfTheHand = (): Card[] => {
  const donnie = ["Jc", "9d", "7h", "4s", "2c"];
  const you = ["As", "Ad", "Kh", "8c", "3d"];
  const vince = ["Kc", "Qd", "8s", "5h", "3s"];
  const sal = ["Qc", "10d", "7s", "5c", "2d"];
  const top: Card[] = [];
  for (let round = 0; round < 5; round++) for (const hand of [donnie, you, vince, sal]) top.push(card(hand[round]));
  // The draw: Donnie's three cards first (he keeps the jack and the nine and stays below a pair), then the player's.
  const next = ["3h", "5s", "6c", "10c", "6h", "2s"].map(card);
  const used = new Set([...top, ...next].map((c) => `${c.rank}${c.suit}`));
  const rest: Card[] = [];
  for (let rank = 2; rank <= 14; rank++) for (const suit of ["c", "d", "h", "s"] as const) if (!used.has(`${rank}${suit}`)) rest.push({ rank, suit });
  return [...top, ...next, ...rest];
};

interface Run {
  k: number;
  /** In ticks after the story was set off; null when it did not happen. */
  playerMove: number | null;
  nextToMove: string | null;
  donnieMove: number | null;
  donnieMoveIs: string | null;
  donnieBluffsAfterMove: boolean;
  begun: number | null;
  begunUntrue: boolean;
  stale: number | null;
  notPlayed: number | null;
  /** The end of the line being said on the tick the story went stale, in ticks after that tick; null when none was. */
  lineOverStale: number | null;
  /** Lines of the story begun at or after Donnie's move on a tick he was bluffing. */
  laterUntrue: number;
  /** The first note at or after Donnie's move that the story waits on donnie_not_bluffing, in ticks after the set-off; null when none. */
  holds: number | null;
}

describe("a made hand with Vince and Sal out: Donnie moves next after the player (kit/02-SUBJECT.md, Donnie; the lead's B1990 and B2047)", () => {
  const all: Run[] = [];
  const deck = deckOfTheHand();
  for (const [seed, hand, row] of HANDS) {
    it(`seed ${seed}, hand ${hand} (the story ${row === "waits" ? "waits" : "begins at once"}): the player's bet on each of the ${WAIT_TICKS + 1} ticks; no story begins while Donnie is bluffing`, () => {
      const made = (moveTick: number | null): MadeHand => ({ hand, deck, out: ["Vince", "Sal"], moveTick });
      const own = madeNight(seed, null, Number.POSITIVE_INFINITY, made(null));
      const handStart = own.told.filter((h) => h.kind === "hand.start")[hand - 1]?.tick ?? 0;
      const story = own.said.find((x) => x.tick >= handStart && x.what === "line" && STORIES.includes(x.moment) && x.lineId === MOMENT.get(x.moment)?.entries[0]?.id);
      expect(story, "a story of Donnie's begins in the made hand when the player takes his own time").toBeDefined();
      if (!story) return;
      const s = story.setOffTick;
      const turn = own.plans.find((p) => p.hand === hand && p.round === "after_draw");
      expect(turn, "the player has a turn after the draw").toBeDefined();
      if (!turn) return;
      // The made hand is what it is said to be: Vince and Sal folded before the set-off, at the player's turn.
      const folded = (who: string) => own.told.some((h) => h.kind === "move" && h.who === who && h.move === "fold" && h.tick >= handStart && h.tick <= s);
      expect([folded("Vince"), folded("Sal")]).toEqual([true, true]);
      expect(turn.tick).toBeLessThanOrEqual(s);
      if (row === "waits") {
        expect(story.tick - s, "the story waits, and its wait is inside the ticks this row sweeps").toBeGreaterThan(0);
        expect(story.tick - s).toBeLessThanOrEqual(WAIT_TICKS);
      } else {
        expect(story.tick - s, "the story begins on the tick it is set off").toBe(0);
      }
      const runs: Run[] = [];
      for (let k = 0; k <= WAIT_TICKS; k++) {
        const m = madeNight(seed, null, Number.POSITIVE_INFINITY, made(s + k));
        const mine = m.told.find((h) => h.kind === "move" && h.who === "You" && h.tick >= turn.tick);
        const after = mine ? m.told.slice(m.told.indexOf(mine) + 1).find((h) => h.kind === "move") : undefined;
        const donnie = after && after.who === "Donnie" ? after : undefined;
        const line = m.said.find((x) => x.what === "line" && x.moment === story.moment && x.tick >= handStart);
        const noteAt = (words: string) => m.notes.find((x) => x.moment === story.moment && x.tick >= s && x.note.includes(words))?.tick ?? null;
        const stale = noteAt("went stale");
        const notPlayed = noteAt("not played:");
        const holdsAt = donnie ? (m.notes.find((x) => x.moment === story.moment && x.tick >= donnie.tick && x.note.includes("waits:") && x.note.includes("donnie_not_bluffing"))?.tick ?? null) : null;
        const live = stale === null ? undefined : m.said.find((x) => x.what === "line" && x.tick <= stale && x.endTick > stale);
        runs.push({
          k,
          playerMove: mine ? mine.tick - s : null,
          nextToMove: after?.who ?? null,
          donnieMove: donnie ? donnie.tick - s : null,
          donnieMoveIs: donnie?.move ?? null,
          donnieBluffsAfterMove: donnie ? m.donnieBluffing(donnie.tick) : false,
          begun: line ? line.tick - s : null,
          begunUntrue: line ? m.donnieBluffing(line.tick) : false,
          stale: stale === null ? null : stale - s,
          notPlayed: notPlayed === null ? null : notPlayed - s,
          lineOverStale: live && stale !== null ? live.endTick - stale : null,
          laterUntrue: donnie ? m.said.filter((x) => x.what === "line" && x.moment === story.moment && x.tick >= donnie.tick && m.donnieBluffing(x.tick)).length : 0,
          holds: holdsAt === null ? null : holdsAt - s,
        });
      }
      all.push(...runs);
      expect(runs.map((r) => r.playerMove)).toEqual(runs.map((r) => r.k));
      expect(runs.map((r) => r.nextToMove)).toEqual(runs.map(() => "Donnie"));
      // The lead's count: none begun untrue.
      expect(runs.filter((r) => r.begunUntrue).map((r) => `k ${r.k}: begun ${r.begun} ticks after set-off while Donnie was bluffing`)).toEqual([]);
      // Donnie's move left him bluffing before the story had begun: the story is not told, and its drop leaves a note.
      const bluffFirst = runs.filter((r) => r.donnieBluffsAfterMove && r.donnieMove !== null && (r.begun === null || r.donnieMove < r.begun));
      if (row === "waits") {
        expect(bluffFirst.length, "this hand has such runs").toBeGreaterThan(0);
        for (const r of bluffFirst) {
          expect(r.begun, `k ${r.k}: Donnie bluffed ${r.donnieMove} ticks after the set-off with the story unbegun; no line of it begins in this hand`).toBeNull();
          expect(r.stale !== null || r.notPlayed !== null, `k ${r.k}: the drop leaves a note`).toBe(true);
        }
      } else {
        // The story begins on its set-off tick whichever tick the player bets on, so Donnie's move never comes first.
        expect(runs.map((r) => r.begun)).toEqual(runs.map(() => 0));
        expect(bluffFirst.map((r) => r.k)).toEqual([]);
        // Donnie answers every bet with a raise that leaves him bluffing, after the story has begun: the story does
        // not go on while he bluffs (no later line of it begins on a tick he is bluffing), and a note says it waits.
        expect(runs.map((r) => r.donnieMoveIs)).toEqual(runs.map(() => "raise"));
        expect(runs.map((r) => r.donnieBluffsAfterMove)).toEqual(runs.map(() => true));
        for (const r of runs) {
          expect(r.donnieMove as number, `k ${r.k}: Donnie's raise comes after the story began`).toBeGreaterThan(r.begun as number);
          expect(r.laterUntrue, `k ${r.k}: lines of the story begun while Donnie was bluffing after his raise`).toBe(0);
          expect(r.holds, `k ${r.k}: a note says the story waits on donnie_not_bluffing`).not.toBeNull();
          expect(r.holds as number).toBeGreaterThanOrEqual(r.donnieMove as number);
          expect([r.stale, r.notPlayed], `k ${r.k}: a begun story is neither stale nor not played`).toEqual([null, null]);
        }
      }
      console.log(
        `MEASURED seed ${seed}, hand ${hand}: ${story.moment} set off at tick ${s} (begun ${story.tick - s} ticks later when the player takes his own time); ` +
          `per k (Donnie's move at, b = left bluffing / begun at / stale at / not played at): ` +
          runs.map((r) => `${r.k}: ${r.donnieMove ?? "-"}${r.donnieMoveIs ? ` ${r.donnieMoveIs}` : ""}${r.donnieBluffsAfterMove ? " b" : ""}/${r.begun ?? "-"}/${r.stale ?? "-"}/${r.notPlayed ?? "-"}${r.holds !== null ? `/waits noted ${r.holds}` : ""}`).join("  "),
      );
    }, 600_000);
  }
  it("the hands together, per tick of the wait", () => {
    expect(all.length).toBe(HANDS.length * (WAIT_TICKS + 1));
    const rows: string[] = [];
    for (let k = 0; k <= WAIT_TICKS; k++) {
      const runs = all.filter((r) => r.k === k);
      const first = runs.filter((r) => r.donnieBluffsAfterMove && r.donnieMove !== null && (r.begun === null || r.donnieMove < r.begun));
      rows.push(
        `k ${k}: Donnie's bluff before the story begins ${first.length} (of them begun ${first.filter((r) => r.begun !== null).length}, dropped stale ${first.filter((r) => r.stale !== null).length}, dropped as not played ${first.filter((r) => r.notPlayed !== null).length}); ` +
          `begun before his move ${runs.filter((r) => r.begun !== null && (r.donnieMove === null || r.begun <= r.donnieMove)).length}; begun untrue ${runs.filter((r) => r.begunUntrue).length}`,
      );
    }
    const stale = all.filter((r) => r.stale !== null && r.donnieBluffsAfterMove);
    const over = stale.map((r) => r.lineOverStale).filter((x): x is number => x !== null);
    console.log(
      `MEASURED ${HANDS.map(([seed, hand, row]) => `seed ${seed} hand ${hand} (${row})`).join(", ")}, ${all.length} made nights:\n${rows.join("\n")}\n` +
        `Donnie's bluffing move comes ${Math.min(...stale.map((r) => r.donnieMove as number))} to ${Math.max(...stale.map((r) => r.donnieMove as number))} ticks after the set-off; the story goes stale at ${[...new Set(stale.map((r) => r.stale))].join(", ")}; ` +
        `a line is being said on that tick in ${over.length} of ${stale.length} such runs and ends ${over.length ? `${Math.min(...over)} to ${Math.max(...over)}` : "-"} ticks after it (the least gap to a calm table)`,
    );
    expect(all.filter((r) => r.begunUntrue).length).toBe(0);
  });
});

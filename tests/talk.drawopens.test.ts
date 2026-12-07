// NO MAN HAS ANSWERED BEFORE A5.01 BEGINS (the lead's B2019, point 4).
// A5.01 is Sal's line that opens the draw. Its need is draw=opens: "the draw is starting; nobody has been asked
// yet" (script/moments.json, conditions). The engine reads that need on the happening that set the line off (the
// draw's start), not on the tick the line begins, and the line begins some ticks later. The lead's ruling: "asked"
// is read as answered, which is a man who has swapped or stood, and A5.01 stays read on the happening.
// This row holds the other half: on the game's own paper nights of seeds 1 to 10 (src/game/night.ts, the talk as
// its hook) no man has swapped or stood between the draw's start and the tick A5.01 begins. It fails the day a
// swap comes first. A man who stands is told as a swap of 0 cards (src/talk/adapter.ts, cards_swapped).
// The row's reading is its own: what the talk was told, in the order it was told, and the lines it began.
// THE STAND (the lead's B2027, point 3): the paper nights seldom see a man stand, so the last row here makes a hand
// in which each man stands once (the first hand's deck is laid so each seat holds a flush; src/game/men.ts: a man
// with a straight or better keeps all five) and binds that each stand is told as a swap of 0 cards and that this
// row's reading counts it as an answer for A5.01.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Card, GameEvent, NightHookObject, TableView as GameView } from "../src/game/events";
import { runNight } from "../src/game/night";
import { talkForANight, toHappenings } from "../src/talk/adapter";
import type { Happening, Said } from "../src/talk/facts";

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const LINE = "A5.01";

interface Opening {
  line: Said;
  /** The place in what was told of the draw's start that set the line off, or -1. */
  cause: number;
  /** The first swap or stand told after that start, before the next draw starts: the first answer of this draw. */
  firstAnswer: Happening | null;
}

const readNight = (seed: number, stackedDeck?: (hand: number, deal: number) => Card[] | null) => {
  const talk = talkForANight({ seed });
  const told: Happening[] = [];
  const lines: Said[] = [];
  const take = () => {
    for (const s of talk.takeSaid()) if (s.what === "line" && s.lineId === LINE) lines.push(s);
  };
  const hook: NightHookObject = {
    tell: (e: GameEvent, v: GameView) => {
      const tick = Math.max(e.tick, talk.talk.tick);
      told.push(...toHappenings(e, v, { stackValue: config.game.stackValue || 10 }).map((h) => ({ ...h, tick })));
      const answer = talk.tell(e, v);
      take();
      return answer;
    },
    step: (tick: number, v: GameView) => {
      const answer = talk.step(tick, v);
      take();
      return answer;
    },
    mayMove: (seat, tick, v) => talk.mayMove(seat, tick, v),
  };
  const night = runNight({ seed, hook, stackedDeck });
  take();
  const openings: Opening[] = lines.map((line) => {
    const cause = told.findIndex((h) => h.kind === "draw.start" && (h.happenedTick ?? h.tick) === line.setOffTick);
    const rest = cause < 0 ? [] : told.slice(cause + 1);
    const next = rest.findIndex((h) => h.kind === "draw.start");
    const ofThisDraw = next < 0 ? rest : rest.slice(0, next);
    return { line, cause, firstAnswer: ofThisDraw.find((h) => h.kind === "draw.swap") ?? null };
  });
  /** The swaps and stands told after the draw's start, up to and on the tick given. */
  const answersBy = (o: Opening, tick: number): Happening[] => (o.cause < 0 ? [] : told.slice(o.cause + 1).filter((h) => h.kind === "draw.swap" && h.tick <= tick));
  return { night, told, openings, answersBy };
};

describe("no man has swapped or stood before A5.01 begins (kit/11-TALK.md, section 3; the lead's B2019)", () => {
  let lines = 0;
  let stands = 0;
  for (const seed of SEEDS) {
    it(`seed ${seed}: every A5.01 begins before the first answer of its draw`, () => {
      const { night, told, openings, answersBy } = readNight(seed);
      const tell = (o: Opening) => `tick ${o.line.tick} (set off ${o.line.setOffTick}): ${answersBy(o, o.line.tick).map((h) => `${h.who} ${h.count === 0 ? "stood" : `swapped ${h.count}`} at tick ${h.tick}`).join(", ")}`;
      const noCause = openings.filter((o) => o.cause < 0).map((o) => `tick ${o.line.tick} (set off ${o.line.setOffTick})`);
      const answeredFirst = openings.filter((o) => answersBy(o, o.line.tick).length > 0).map(tell);
      const waits = openings.map((o) => o.line.tick - o.line.setOffTick);
      const standsHere = told.filter((h) => h.kind === "draw.swap" && h.count === 0).length;
      lines += openings.length;
      stands += standsHere;
      console.log(
        `MEASURED seed ${seed}: ${night.handsPlayed} hands, last tick ${night.ticks}; A5.01 begun ${openings.length} times, ${waits.length ? `${Math.min(...waits)} to ${Math.max(...waits)}` : "no"} ticks after the draw's start; ` +
          `with a man's answer first ${answeredFirst.length}; swaps and stands told ${told.filter((h) => h.kind === "draw.swap").length} (stands ${standsHere})`,
      );
      // The row reads something: the line is said on the night, and each is tied to the start of its draw.
      expect(openings.length).toBeGreaterThan(5);
      expect(noCause).toEqual([]);
      // The reading can see an answer: every draw read here has one, later, and asked on its tick the reading finds it.
      for (const o of openings) {
        expect(o.firstAnswer, `seed ${seed}: the draw opened at tick ${o.line.setOffTick} has a swap or a stand`).not.toBeNull();
        const at = (o.firstAnswer as Happening).tick;
        expect(at, `seed ${seed}: the first answer comes after A5.01 begins`).toBeGreaterThan(o.line.tick);
        expect(answersBy(o, at).length, `seed ${seed}: the reading sees the answer of tick ${at}`).toBeGreaterThan(0);
      }
      expect(answeredFirst).toEqual([]);
    }, 120_000);
  }
  it("the ten nights together hold the line often", () => {
    // Stands are printed and not bound: a man seldom stands on these nights (1 time on the day this row was written).
    console.log(`MEASURED seeds 1 to 10: A5.01 begun ${lines} times, 0 with a man's answer first; stands told ${stands}`);
    expect(lines).toBeGreaterThan(100);
  });
});

// The first hand's deck, top card first. The game deals one card at a time round the table, five times
// (src/game/game.ts, finishDeal), so with four seats in the hand the seat dealt first gets cards 1, 5, 9, 13 and
// 17. Each seat is given five cards of one suit that are no straight: a flush, whichever seat is dealt first.
const SUITS = ["c", "d", "h", "s"] as const;
const FLUSH_RANKS = [2, 5, 8, 11, 13];
const flushesAllRound = (): Card[] => {
  const top: Card[] = FLUSH_RANKS.flatMap((rank) => SUITS.map((suit) => ({ rank, suit })));
  const rest: Card[] = [];
  for (let rank = 2; rank <= 14; rank++) for (const suit of SUITS) if (!FLUSH_RANKS.includes(rank)) rest.push({ rank, suit });
  return [...top, ...rest];
};

describe("a stand is read as an answer for A5.01 (the lead's B2019, point 4, and B2027, point 3)", () => {
  it("a made hand in which each man stands once: each stand is told as a swap of 0 cards, and the reading counts it", () => {
    const seed = 1;
    const deck = flushesAllRound();
    expect(deck.length).toBe(52);
    const { night, told, openings, answersBy } = readNight(seed, (hand, deal) => (hand === 1 && deal === 1 ? deck : null));
    // The game's own word first: in hand 1 each man kept all five, and said why.
    const kept = night.events.filter((e) => e.kind === "cards_swapped" && e.hand === 1 && e.seat !== "You");
    expect(kept.map((e) => (e.kind === "cards_swapped" ? `${e.seat} ${e.count} ${e.why?.code ?? ""}` : "")).sort()).toEqual(["Donnie 0 made_hand", "Sal 0 made_hand", "Vince 0 made_hand"]);
    // The draw of hand 1 is the first draw of the night, and A5.01 opened it.
    const first = openings[0];
    expect(first, "A5.01 is said on the first draw of the night").toBeDefined();
    const start = told.findIndex((h) => h.kind === "draw.start");
    expect(first.cause, "the first A5.01 was set off by the first draw's start").toBe(start);
    const next = told.findIndex((h, i) => i > start && h.kind === "draw.start");
    const ofThisDraw = told.slice(start + 1, next < 0 ? undefined : next).filter((h) => h.kind === "draw.swap");
    const men = ofThisDraw.filter((h) => h.who !== "You");
    // Told to the talk: each man once, each a swap of 0 cards.
    expect(men.map((h) => `${h.who} ${h.count}`).sort()).toEqual(["Donnie 0", "Sal 0", "Vince 0"]);
    // Read as answers: none by the tick A5.01 begins, and each stand is counted from its own tick on.
    expect(answersBy(first, first.line.tick)).toEqual([]);
    expect(first.firstAnswer?.kind).toBe("draw.swap");
    const firstStand = men[0];
    const firstAnswerIsAStand = first.firstAnswer === firstStand || (first.firstAnswer?.who === "You" && first.firstAnswer.tick <= firstStand.tick);
    expect(firstAnswerIsAStand, "the first answer of this draw is the player's or the first man's stand").toBe(true);
    for (const stand of men) {
      const counted = answersBy(first, stand.tick);
      expect(counted, `${stand.who}'s stand at tick ${stand.tick} is counted as an answer`).toContain(stand);
      expect(answersBy(first, stand.tick - 1), `${stand.who}'s stand is not counted before its tick`).not.toContain(stand);
    }
    // So an A5.01 that began on or after a stand would be found by the rows above: the same reading, asked on the stand's tick.
    expect(answersBy(first, firstStand.tick).filter((h) => h.count === 0).length).toBeGreaterThan(0);
    const last = men[men.length - 1];
    expect(answersBy(first, last.tick).filter((h) => h.count === 0 && h.who !== "You").length).toBe(3);
    console.log(
      `MEASURED made hand (seed ${seed}, hand 1, each seat dealt a flush): draw started tick ${told[start].tick}, A5.01 begun tick ${first.line.tick}; ` +
        `answers of this draw: ${ofThisDraw.map((h) => `${h.who} ${h.count === 0 ? "stood" : `swapped ${h.count}`} at tick ${h.tick}`).join(", ")}`,
    );
  }, 120_000);
});

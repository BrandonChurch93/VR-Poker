// NO MAN HAS ANSWERED BEFORE A5.01 BEGINS (the lead's B2019, point 4).
// A5.01 is Sal's line that opens the draw. Its need is draw=opens: "the draw is starting; nobody has been asked
// yet" (script/moments.json, conditions). The engine reads that need on the happening that set the line off (the
// draw's start), not on the tick the line begins, and the line begins some ticks later. The lead's ruling: "asked"
// is read as answered, which is a man who has swapped or stood, and A5.01 stays read on the happening.
// This row holds the other half: on the game's own paper nights of seeds 1 to 10 (src/game/night.ts, the talk as
// its hook) no man has swapped or stood between the draw's start and the tick A5.01 begins. It fails the day a
// swap comes first. A man who stands is told as a swap of 0 cards (src/talk/adapter.ts, cards_swapped).
// The row's reading is its own: what the talk was told, in the order it was told, and the lines it began.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { GameEvent, NightHookObject, TableView as GameView } from "../src/game/events";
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

const readNight = (seed: number) => {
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
  const night = runNight({ seed, hook });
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

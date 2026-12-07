// THE NEEDS OF EVERY LINE BEGUN, READ ON THE NIGHT ITSELF (the lead's B1954, point 3).
// kit/11-TALK.md, section 3: "A moment or entry whose `needs` are not all true is not played." The checker of
// section 9 (src/talk/check.ts) reads only what was said and cannot tell whether a line's needs were true. This
// row can: it plays the game's own night on paper (src/game/night.ts, the talk as its hook) for seeds 1 to 10
// and 1987 (the lead's B2002, point 2: widened from seeds 2, 3 and 1987, which are the three kept nights), keeps what the talk was told and what the table looked like on each tick, and for every line begun reads
// each named condition of its moment and of its entry by the row's own reading of the night, not the engine's.
//
// How each condition is read (the tests themselves are the ones of src/talk/conditions.ts; the facts are the row's):
//   OF THE HAPPENING THAT SET THE LINE OFF (it cannot turn false later): swap=0..3, draw=opens, draw=your_turn,
//     last_bet_by=Donnie, tie=*, vince_saw=*. Read on a happening the talk was told on the line's own setOffTick.
//   OF THE TABLE ON THE TICK THE LINE BEGAN: donnie=bluffing, donnie=strong, donnie_not_bluffing, you_hold=*,
//     sal=bald, donnie_mustache=whole (the table as the game showed it on that tick); phase=* (the hand's number);
//     round=* (the last betting round told, none once the draw or a new hand has started); siren_passing.
//   OF THE NIGHT SO FAR: vince_has_won_tonight (a pot Vince won, told before the line was set off);
//     not_first_answer_tonight (a line of A13.m02 begun earlier, of another cause); teller=Donnie (the last story
//     line begun is of a story of Donnie's); before_story=D2.m04 (no line of D2.m04 begun yet);
//     caller=Sal (Sal called since the last bet or raise told before the line was set off).
// A line that is no entry of its moment (a resume line of block D3 said inside a story) carries the moment's needs alone.
//
// WHAT IS BOUND (the lead's B1966, points 3 and 4). A moment's needs are asked when it is set off and again each
// time an entry of a story is about to begin; inside an entry they are not asked. So the row binds the first thing
// begun of each entry: a line, a wordless sound or a cue that has the floor to itself. What begins inside another
// entry (a sound or cue "under the line", which starts while that entry's line is being said) is read the same
// way, counted and printed beside, and not bound.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { GameEvent, NightHookObject, TableView as GameView } from "../src/game/events";
import { runNight } from "../src/game/night";
import { factsFrom, talkForANight, toHappenings } from "../src/talk/adapter";
import { conditionTrue, type ConditionFacts } from "../src/talk/conditions";
import { MOMENT } from "../src/talk/data";
import type { Happening, Man, Said, Seat, TableView } from "../src/talk/facts";

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1987];
const SEATS: Seat[] = ["You", "Donnie", "Sal", "Vince"];
const G = config.game;

/** The table as the game showed it on one call of the hook, kept as plain values. */
type Table = Record<Seat, { strength: ReturnType<TableView["strength"]>; bluffing: boolean; handKind: ReturnType<TableView["handKind"]>; stillIn: boolean }>;

interface Begun {
  said: Said;
  needs: string[];
  /** The needs that were not true by the row's reading. */
  untrue: string[];
  /** Seen on the call of its own tick (true), or handed over one call later (false): then the table is the last one kept for its tick. */
  onItsTick: boolean;
  /** Begun inside another entry ("under the line"): counted and printed, not bound. */
  inside: boolean;
}

const readNight = (seed: number) => {
  const talk = talkForANight({ seed });
  const told: Happening[] = [];
  const lines: Said[] = [];
  const begun: Begun[] = [];
  const tables = new Map<number, Table>();
  let game: GameView | null = null;
  const view = factsFrom(() => game);
  const tableNow = (): Table => Object.fromEntries(SEATS.map((s) => [s, { strength: view.strength(s), bluffing: view.bluffing(s), handKind: view.handKind(s), stillIn: view.stillIn(s) }])) as Table;
  const setOffOf = (h: Happening) => h.happenedTick ?? h.tick;

  const factsFor = (s: Said, table: Table, h: Happening): ConditionFacts => {
    const before = told.filter((x) => x.tick <= s.tick);
    const hands = before.filter((x) => x.kind === "hand.start");
    const hand = hands.length ? (hands[hands.length - 1].hand ?? hands.length) : 0;
    const lastRound = [...before].reverse().find((x) => x.kind === "round.start" || x.kind === "draw.start" || x.kind === "hand.start" || x.kind === "night.start");
    const beforeCause = told.filter((x) => setOffOf(x) <= s.setOffTick);
    const lastBet = beforeCause.map((x, i) => (x.kind === "move" && (x.move === "bet" || x.move === "raise") ? i : -1)).reduce((a, b) => Math.max(a, b), -1);
    const story = [...lines].reverse().find((x) => x.tick <= s.tick && !!MOMENT.get(x.moment)?.teller);
    return {
      h,
      view: {
        strength: (seat) => table[seat].strength,
        bluffing: (seat) => table[seat].bluffing,
        handKind: (seat) => table[seat].handKind,
        stillIn: (seat) => table[seat].stillIn,
        salBald: () => view.salBald(),
        donnieMustacheWhole: () => view.donnieMustacheWhole(),
      },
      phase: hand >= G.phases.lateFromHand ? "late" : hand >= G.phases.middleHands[0] ? "middle" : "early",
      round: lastRound && lastRound.kind === "round.start" ? (lastRound.round ?? "before_draw") : "none",
      drawState: h.kind === "draw.start" ? "opens" : h.kind === "draw.turn" && h.who === "You" ? "your_turn" : null,
      vinceHasWon: told.some((x) => x.kind === "pot.end" && (x.winners ?? []).includes("Vince") && setOffOf(x) < s.setOffTick),
      answersTonight: lines.filter((x) => x.moment === "A13.m02" && x.tick < s.tick && x.cause !== s.cause).length,
      teller: ((story && MOMENT.get(story.moment)?.teller) as Man | undefined) ?? null,
      storyTold: (id) => lines.some((x) => x.moment === id && x.tick < s.tick),
      sirenPassing: talk.talk.sirens().some((r) => r.startTick <= s.tick),
      callers: beforeCause.slice(lastBet + 1).filter((x) => x.kind === "move" && x.move === "call" && x.who).map((x) => x.who as Seat),
    };
  };

  const see = (tick: number) => {
    for (const s of talk.takeSaid()) {
      if ((s.what !== "line" && s.what !== "sound" && s.what !== "cue") || !s.lineId) continue;
      const moment = MOMENT.get(s.moment);
      const entry = moment?.entries.find((e) => e.id === s.lineId);
      const needs = [...(moment?.needs ?? []), ...(entry?.needs ?? [])];
      const onItsTick = s.tick === tick;
      const table = onItsTick ? tableNow() : (tables.get(s.tick) ?? tableNow());
      // The happenings told on the tick the line was set off: the needs are true when one of them makes them all true.
      const causes = told.filter((h) => setOffOf(h) === s.setOffTick);
      const tries: Happening[] = causes.length ? causes : [{ tick: s.setOffTick, kind: "night.start" }];
      const untrueBy = tries.map((h) => needs.filter((name) => !conditionTrue(name, factsFor(s, table, h))));
      const untrue = untrueBy.reduce((a, b) => (b.length < a.length ? b : a));
      if (s.what === "line") lines.push(s);
      begun.push({ said: s, needs, untrue, onItsTick, inside: s.lands === "under the line" });
    }
  };
  const keep = (tick: number) => tables.set(tick, tableNow());

  const hook: NightHookObject = {
    tell: (e: GameEvent, v: GameView) => {
      game = v;
      const tick = Math.max(e.tick, talk.talk.tick);
      told.push(...toHappenings(e, v, { stackValue: G.stackValue || 10 }).map((h) => ({ ...h, tick })));
      const answer = talk.tell(e, v);
      keep(tick);
      see(tick);
      return answer;
    },
    step: (tick: number, v: GameView) => {
      game = v;
      const answer = talk.step(tick, v);
      keep(tick);
      see(tick);
      return answer;
    },
    mayMove: (seat, tick, v) => {
      game = v;
      const answer = talk.mayMove(seat, tick, v);
      keep(tick);
      return answer;
    },
  };
  const night = runNight({ seed, hook });
  see(night.ticks);
  return { night, begun };
};

describe("the needs of every line begun are true (kit/11-TALK.md, section 3)", () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}: no entry is begun with a need of its moment or of its own untrue`, () => {
      const { night, begun: all } = readNight(seed);
      const begun = all.filter((b) => !b.inside);
      const inside = all.filter((b) => b.inside);
      const withNeeds = begun.filter((b) => b.needs.length > 0);
      const counts = new Map<string, number>();
      for (const b of withNeeds) for (const n of b.needs) counts.set(n, (counts.get(n) ?? 0) + 1);
      const tell = (b: Begun) => `tick ${b.said.tick} (set off ${b.said.setOffTick}): ${b.said.lineId} of ${b.said.moment}, ${b.said.speaker}: ${b.untrue.join(", ")}`;
      const bad = begun.filter((b) => b.untrue.length > 0).map(tell);
      const insideBad = inside.filter((b) => b.untrue.length > 0).map(tell);
      console.log(
        `MEASURED seed ${seed}: ${night.handsPlayed} hands, last tick ${night.ticks}; entries begun ${begun.length} (lines ${begun.filter((b) => b.said.what === "line").length}), ${withNeeds.length} with a need, ${bad.length} with a need untrue; ` +
          `handed over a call late ${begun.filter((b) => !b.onItsTick).length} (with a need ${withNeeds.filter((b) => !b.onItsTick).length}); ` +
          `needs read: ${[...counts.entries()].sort().map(([n, c]) => `${n} ${c}`).join(", ")}. ` +
          `BESIDE, not bound: begun inside another entry ${inside.length}, with a need ${inside.filter((b) => b.needs.length > 0).length}, with a need untrue ${insideBad.length}${insideBad.length ? `: ${insideBad.join("; ")}` : ""}`,
      );
      // The row reads something: a night has lines, and some of them carry needs.
      expect(begun.length).toBeGreaterThan(100);
      expect(withNeeds.length).toBeGreaterThan(10);
      expect(bad).toEqual([]);
    }, 120_000);
  }
});

// THE LIVE WRITER OF A MAN'S STOP ROWS, GIVEN A TALK THAT CUTS ONE LINE MORE THAN ONCE (the lead's B11262, 10:48 PM MT,
// Dec 17, 2026: "establish whether the live writer can emit the late duplicated stop for a held line before the next
// man's own waiting tick, including forced interruption and marked earlier fall").
//
// The writer is the sound system's own step (src/sound/system.ts, stepTalk), stepped as a made-up night steps it
// (src/sound/testing/night.ts). The talk's lists are set by hand here on each tick, WORSE than the talk leaves them:
// a cut line left in the list for ticks after its cut, a cut moved to an earlier or a later tick, the word-cut note
// told twice, the line cut again after the same man's next line has started. The talk's own step sets a line's cut
// once (src/talk/system.ts: a line with a cut is passed over); these are what the writer does if that ever fails.
import { expect, test } from "vitest";
import type { SoundEvent, SpokenLine, System, World } from "../src/core/world";
import { createSoundSystem, lineKey, noteWordCut } from "../src/sound/system";
import { stepNight } from "../src/sound/testing/night";

const KEY = lineKey("Sal");
const X = "A1.01";
const Y = "A1.02";
type Step = (tick: number, world: World, line: (id: string) => SpokenLine | undefined) => void;

/** One made-up night of 120 ticks. X is Sal's from tick 10 for 200 ticks; `step` does the rest, before the sound steps. */
const rowsOf = (keepListed: number, step: Step): string[] => {
  const real = createSoundSystem();
  const mine: SpokenLine[] = [];
  const system: System = {
    ...real,
    step(world, inputs, tick, ctx) {
      const w = world as World;
      const line = (id: string) => mine.find((l) => l.lineId === id);
      w.talk.started = [];
      const start = (id: string) => { const l: SpokenLine = { lineId: id, speaker: "Sal", what: "line", startTick: tick, endTick: tick + 200, cutTick: null, momentId: null }; mine.push(l); w.talk.started.push(l); };
      if (tick === 10) start(X);
      step(tick, w, (id) => { if (id.startsWith("start:")) { start(id.slice(6)); return undefined; } return line(id); });
      // A cut line stays in the talk's list for `keepListed` ticks after its cut.
      w.talk.speaking = mine.filter((l) => tick < l.endTick && (l.cutTick === null || tick <= l.cutTick + keepListed));
      real.step(world, inputs, tick, ctx);
    },
  };
  const world = stepNight(7, "live", 120, { system, quietTable: true });
  return (world.sound.events as SoundEvent[]).filter((e) => e.key === KEY).map((e) => `${e.action} ${e.id} @${e.tick}${e.atWord ? " atWord" : ""}`);
};

const cut = (world: World, l: SpokenLine | undefined, tick: number, note: boolean) => { if (!l) return; l.cutTick = tick; if (note) noteWordCut(world, l.speaker, l.lineId); };

for (const keep of [0, 1, 5]) {
  const listed = `the cut line listed ${keep} ticks on`;
  test(`${listed}: a cut at a word's end, set ahead as the talk sets it: one stop row, on its tick, marked`, () => {
    expect(rowsOf(keep, (tick, w, line) => { if (tick === 40) line(X)!.cutTick = 50; if (tick === 50) noteWordCut(w, "Sal", X); })).toEqual([`play ${X} @10`, `stop ${X} @50 atWord`]);
  });
  test(`${listed}: the word-cut note told twice on the tick: one stop row`, () => {
    expect(rowsOf(keep, (tick, w, line) => { if (tick === 50) { cut(w, line(X), 50, true); noteWordCut(w, "Sal", X); } })).toEqual([`play ${X} @10`, `stop ${X} @50 atWord`]);
  });
  test(`${listed}: a FORCED INTERRUPTION before the word's end (the cut moved to an earlier tick, no note): one stop row there, no mark, and none on the word's tick`, () => {
    expect(rowsOf(keep, (tick, w, line) => { if (tick === 40) line(X)!.cutTick = 50; if (tick === 44) cut(w, line(X), 44, false); if (tick === 50) noteWordCut(w, "Sal", X); })).toEqual([`play ${X} @10`, `stop ${X} @44`]);
  });
  test(`${listed}: a MARKED EARLIER FALL (the cut moved to an earlier tick, with a note there): one stop row there, marked, and none on the later tick`, () => {
    expect(rowsOf(keep, (tick, w, line) => { if (tick === 40) line(X)!.cutTick = 50; if (tick === 44) cut(w, line(X), 44, true); if (tick === 50) noteWordCut(w, "Sal", X); })).toEqual([`play ${X} @10`, `stop ${X} @44 atWord`]);
  });
  test(`${listed}: the line cut AGAIN two ticks after its stop row (forced, and marked): no second stop row`, () => {
    for (const note of [false, true]) expect(rowsOf(keep, (tick, w, line) => { if (tick === 50) cut(w, line(X), 50, true); if (tick === 52) cut(w, line(X), 52, note); }), note ? "marked" : "forced").toEqual([`play ${X} @10`, `stop ${X} @50 atWord`]);
  });
  test(`${listed}: the same man's next line three ticks after the stop row (the wait), then the line before cut AGAIN (forced, and marked): no stop row after the next line's play row`, () => {
    for (const note of [false, true]) expect(rowsOf(keep, (tick, w, line) => { if (tick === 50) cut(w, line(X), 50, true); if (tick === 53) line(`start:${Y}`); if (tick === 55) cut(w, line(X), 55, note); }), note ? "marked" : "forced").toEqual([`play ${X} @10`, `stop ${X} @50 atWord`, `play ${Y} @53`]);
  });
  test(`${listed}: the same man's next line on the cut's tick: the stop row, then the play row, and nothing for the line before after it`, () => {
    expect(rowsOf(keep, (tick, w, line) => { if (tick === 50) { cut(w, line(X), 50, true); line(`start:${Y}`); } if (tick === 52) cut(w, line(X), 52, true); })).toEqual([`play ${X} @10`, `stop ${X} @50 atWord`, `play ${Y} @50`]);
  });
  test(`${listed}: the same man's next line with the line before NOT cut: its stop row (no mark), then the play row; the line before cut after that (marked): no row`, () => {
    expect(rowsOf(keep, (tick, w, line) => { if (tick === 50) line(`start:${Y}`); if (tick === 53) cut(w, line(X), 53, true); })).toEqual([`play ${X} @10`, `stop ${X} @50`, `play ${Y} @50`]);
  });
}

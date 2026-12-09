// THE TALK AS IT STOOD ON HIS BODY'S LAST STEP, told again from the world of the tick drawn
// (src/scenes/sal/built/steptalk.ts; the lead's B2905 (C), B4358, B4394, Dec 8, 2026).
//
// Between two steps of his body Sal's left hand is laid by his face as it stood on his last step (man.ts,
// `stepFaceAt`). That face is asked of the face player at the step's tick, and the face player finds a row in
// world.talk.speaking by "the speaker, not cut, startTick <= tick, endTick > tick" (src/faces/live.ts). The list
// is the tick drawn's: MEASURED on seed 1987, tick 110,119, 3 ticks after his step, in a sip: Donnie's row A6.23
// (ticks 110,070 to 110,118) had left the list, the step's face was read without the listening it had on the
// step, and his left hold went 0.0234 mm (tests/scene.sal.body-wholestep, the talk rows).
//
// WHAT THESE ROWS READ: `speakingOnStep` alone, on lists and men's rows written here by hand from what a scratch
// printed of the nights (the rows' ids and ticks are the nights' own). The find is the face player's, said again
// here. The night itself is read by tests/scene.sal.body-wholestep.
//
// NOT MET, three kinds, 10 off-step ticks of his in the three nights (seeds 2, 1987, 3; 222,075 off-step ticks;
// without the telling the finds differ on 2,334): the world of the tick drawn does not say them and nothing is
// kept between two draws (the lead's B3246 (2)). MEASURED beside them: none of the 10 moves a bone of his (the
// bones' digests of the three nights on both tiers differ on tick 110,119 of seed 1987 alone). They stand here
// as expected-fail rows by the lead's word (B4394 (a)); they need the world to carry the step's talk.
import { describe, expect, it } from "vitest";
import type { ManState, SpokenLine } from "../src/core/world";
import type { ManName } from "../src/game/events";

// The place is named in a value, not in an import statement, so that this file can be laid before the place is
// there (a row first, seen failing) with the types' check still at 0; the shape asked of it is said here.
type SpeakingOnStep = (speaking: readonly SpokenLine[], men: Readonly<Record<ManName, ManState>>, stepTick: number, tick: number) => SpokenLine[];
const PLACE = "../src/scenes/sal/built/steptalk";
const { speakingOnStep } = (await import(/* @vite-ignore */ PLACE)) as { speakingOnStep: SpeakingOnStep };

const row = (speaker: ManName, lineId: string, startTick: number, endTick: number, cutTick: number | null = null, momentId: string | null = null): SpokenLine => ({ lineId, speaker, what: "line", startTick, endTick, cutTick, momentId });
/** A man's body's row, the four values `speakingOnStep` reads of him. */
const body = (lineId: string | null, lastLineId: string | null, lineSince: number, lineUntil: number): ManState => ({ lineId, lastLineId, lineSince, lineUntil }) as unknown as ManState;
const QUIET = body(null, null, 0, 0);
const men = (his: Partial<Record<ManName, ManState>>): Record<ManName, ManState> => ({ Sal: QUIET, Vince: QUIET, Donnie: QUIET, ...his });
/** The face player's find (src/faces/live.ts), as "id:start-end", or "-". */
const found = (rows: readonly SpokenLine[], man: ManName, tick: number): string => {
  const l = rows.find((r) => r.speaker === man && r.cutTick === null && r.startTick <= tick && r.endTick > tick);
  return l ? `${l.lineId}:${l.startTick}-${l.endTick}` : "-";
};

describe("the talk as it stood on Sal's body's last step, told from the tick drawn (B2905 (C))", () => {
  it("a row that ran out since his step is told again (seed 1987, tick 110,119, his step 110,116: Donnie's A6.23, ticks 110,070 to 110,118, gone from the list)", () => {
    const told = speakingOnStep([], men({ Donnie: body("A6.23", "A6.23", 110_070, 110_118) }), 110_116, 110_119);
    expect(found(told, "Donnie", 110_116)).toBe("A6.23:110070-110118");
    expect(told.length, "rows told").toBe(1);
    expect(found(told, "Sal", 110_116)).toBe("-");
    expect(found(told, "Vince", 110_116)).toBe("-");
  });

  it("a row begun on his step's tick or after it was not in the list on the step and is left out (seed 2, ticks 361 to 363, his step 360: Donnie's E1.03 written with startTick 360)", () => {
    for (const tick of [361, 362, 363]) {
      const told = speakingOnStep([row("Donnie", "E1.03", 360, 533, null, "E1.m01")], men({ Donnie: body(null, "E1.01", 0, 239) }), 360, tick);
      expect(found(told, "Donnie", 360), `tick ${tick}`).toBe("-");
      expect(told.length, `rows told at tick ${tick}`).toBe(0);
    }
  });

  it("a row still in the list is told once, as it is (seed 1987, tick 110,113, his step 110,112)", () => {
    const listed = row("Donnie", "A6.23", 110_070, 110_118);
    const told = speakingOnStep([listed], men({ Donnie: body("A6.23", "A6.23", 110_070, 110_118) }), 110_112, 110_113);
    expect(told).toEqual([listed]);
  });

  it("a row that ran out before his step is not put back (seed 1987, tick 110,121, his step 110,120)", () => {
    const told = speakingOnStep([], men({ Donnie: body(null, "A6.23", 110_070, 110_118) }), 110_120, 110_121);
    expect(told.length, "rows told").toBe(0);
  });

  it("a row that has not run out yet and is not in the list is not put back (a cut row's body's row: seed 2, tick 20,321, his step 20,320: Vince's D5.08 runs to 20,375)", () => {
    const told = speakingOnStep([], men({ Vince: body(null, "D5.08", 20_228, 20_375) }), 20_320, 20_321);
    expect(found(told, "Vince", 20_320)).toBe("-");
  });

  it("the list handed in is not changed", () => {
    const list = [row("Donnie", "E1.03", 360, 533)];
    const kept = structuredClone(list);
    speakingOnStep(list, men({ Vince: body("E1.06", "E1.06", 300, 361) }), 360, 363);
    expect(list).toEqual(kept);
  });

  it.fails("NOT MET: a row cut since his step is found as it stood on the step (seed 2 tick 20,319, Vince's D5.08; seed 2 ticks 54,842 and 54,843, Donnie's D1.149; seed 1987 ticks 119,126 and 119,127, Vince's D3.14a): a cut is written ahead of its tick and the row does not say when it was written", () => {
    // On the step (20,316) the row stood uncut; on tick 20,319 it is in the list with cutTick 20,375.
    const a = speakingOnStep([row("Vince", "D5.08", 20_228, 20_375, 20_375, "D5.m01")], men({ Vince: body("D5.08", "D5.08", 20_228, 20_375) }), 20_316, 20_319);
    // On the step (54,840) uncut; on ticks 54,842 and 54,843 in the list with cutTick 54,851.
    const b = speakingOnStep([row("Donnie", "D1.149", 54_751, 54_889, 54_851, "D1.m13")], men({ Donnie: body("D1.149", "D1.149", 54_751, 54_889) }), 54_840, 54_842);
    // On the step (119,124) uncut; on ticks 119,126 and 119,127 in the list with cutTick 119,168.
    const c = speakingOnStep([row("Vince", "D3.14a", 119_035, 119_168, 119_168, "D3.m04")], men({ Vince: body("D3.14a", "D3.14a", 119_035, 119_168) }), 119_124, 119_126);
    expect([found(a, "Vince", 20_316), found(b, "Donnie", 54_840), found(c, "Vince", 119_124)]).toEqual(["D5.08:20228-20375", "D1.149:54751-54889", "D3.14a:119035-119168"]);
  });

  it.fails("NOT MET: a cut row whose first length runs out since his step is not put back (seed 2 ticks 54,890 and 54,891, Donnie's D1.149, cut at 54,851, first length to 54,889): his body's row keeps the first length and does not say the cut", () => {
    // On the step (54,888) the list had no row of his; neither has it on ticks 54,890 and 54,891.
    const told = speakingOnStep([], men({ Donnie: body(null, "D1.149", 54_751, 54_889) }), 54_888, 54_890);
    expect(found(told, "Donnie", 54_888)).toBe("-");
  });

  it.fails("NOT MET: his own row taken over by a new one between two steps is found as it stood on the step (seed 1987 ticks 77,201, 77,202 and 77,203: D5.05 on his step 77,200, A5.32 written with startTick 77,200): the row that was taken over is in no list and his body's row has not run out", () => {
    const told = speakingOnStep([row("Sal", "A5.32", 77_200, 77_372, null, "A5.m06")], men({ Sal: body("D5.05", "D5.05", 77_102, 77_286) }), 77_200, 77_201);
    expect(found(told, "Sal", 77_200)).toBe("D5.05:77102-77286");
  });
});

// THE TALK AS IT STOOD ON HIS BODY'S LAST STEP, told again from the world of the tick drawn (the lead's B2905 (C),
// Dec 7, 2026: "the step's face of B2350 (4) is read from this tick's world, not from his last step's").
//
// Between two steps of his body his left hand is laid by his face as it stood on his last step (man.ts,
// `stepFaceAt`). That face is asked of the face player at the step's tick, but the world it is handed is the tick
// drawn's, and world.talk.speaking holds the rows of that tick alone: a row that has run out since his step is
// gone from it, and a row begun since his step is in it with a startTick one below the tick it was first drawn
// on. MEASURED (seed 1987, tick 110,119, in a sip, 3 ticks after his step): Donnie's row A6.23 (ticks 110,070 to
// 110,118) left the list on that tick, the step's face was read without the listening it had on the step, and
// his left hold went 0.0234 mm.
//
// Nothing is kept between two draws (the lead's B3246 (2)). What is told again comes from the world of the tick
// drawn alone:
//   - a row whose startTick is at or after the step's tick was not in the list on the step: left out;
//   - a man with no row found at the step's tick whose body's row (lineId or lastLineId, lineSince, lineUntil)
//     ran out since the step (the step's tick < lineUntil <= the tick drawn - 1): that row, put back.
// WHAT IT DOES NOT TELL (MEASURED by a scratch on seeds 2, 1987 and 3, 222,075 off-step ticks of his: the finds
// at the step's tick differ from the finds on the list as it stood on the step on 10 ticks with this, on 2,334
// without it): a row cut since the step (a cut is written ahead of its tick and the row does not say when it was
// written), a row cut earlier whose first length runs out since the step, and his own row taken over by a new
// one between two steps. Those need the world to carry the step's talk. The 10 ticks by name: seed 2, ticks
// 20,319 (Vince's D5.08, cut since the step), 54,842 and 54,843 (Donnie's D1.149, cut since the step), 54,890
// and 54,891 (D1.149, cut at 54,851, its first length run out: wrongly put back); seed 1987, ticks 119,126 and
// 119,127 (Vince's D3.14a, cut since the step), 77,201 to 77,203 (his own D5.05 taken over by A5.32); seed 3,
// none. They stand as expected-fail rows in tests/scene.sal.steptalk (the lead's B4394 (a)). MEASURED beside
// them: the bones' digests of the three nights on both tiers differ from the tree before on one tick alone
// (seed 1987, tick 110,119), so none of the 10 moves a bone of his.
//
// THE ROW PUT BACK IS NOT THE ROW THAT WAS (Sal's second, Dec 8, 2026): his body's row keeps the id and the two
// ticks and nothing else, so the row put back says `what: "line"`, `momentId: null` and no `notLoaded`, whatever
// the row that ran out said. A reader of .what, .momentId or .notLoaded on the step's talk is not told what it
// was. The face player's find reads the speaker, cutTick and the two ticks alone.
//
// THE SHOULDERS' YAW OF HIS STEP (Sal's second's note, the same day): one statement above `stepFaceAt` in man.ts
// the shoulders' yaw of the step's tick is asked of the tick's world too (`cardOnWay`,
// `shouldersYawAt(faceWorld, ...)`). It is not handed this telling and is not mended here. READ by a scratch
// that keeps his face's world and seat on each step (kit/notes/sal-wrist-scratch, zz.yawstep; the lead's
// B4470), MEASURED Dec 8, 2026 on night.first, the rough tier, seeds 2, 1987 and 3: the yaw asked of the tick's
// world differs from the yaw asked of the world as it stood on his step on 0 of the 875, 1,338 and 1,432
// off-step ticks the statement acts on, and on 0 of all 53,724, 91,732 and 76,628 off-step ticks, with the
// tick's seat and with the step's. A control on seed 2 saw a difference where there is one (the step before's
// world: 3,354 of 53,718 ticks, 5.95 deg at most). UNKNOWN: the film tier, other seeds, a night that is not
// night.first, play (the statement stands off there).
import type { ManState, SpokenLine } from "../../../core/world";
import type { ManName } from "../../../game/events";

const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];

/** `speaking` as it stood on `stepTick`, told from the world of `tick` (stepTick < tick). */
export const speakingOnStep = (
  speaking: readonly SpokenLine[],
  men: Readonly<Record<ManName, ManState>>,
  stepTick: number,
  tick: number,
): SpokenLine[] => {
  const rows = speaking.filter((r) => r.startTick < stepTick);
  for (const name of MEN) {
    const s = men[name];
    const id = s?.lineId ?? s?.lastLineId ?? null;
    if (!s || !id) continue;
    if (!(s.lineSince < stepTick && stepTick < s.lineUntil && s.lineUntil <= tick - 1)) continue;
    if (rows.some((r) => r.speaker === name && r.cutTick === null && r.startTick <= stepTick && r.endTick > stepTick)) continue;
    rows.push({ lineId: id, speaker: name, what: "line", startTick: s.lineSince, endTick: s.lineUntil, cutTick: null, momentId: null });
  }
  return rows;
};

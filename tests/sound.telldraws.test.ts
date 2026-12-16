// SAL'S CIGAR IS HEARD EACH TIME HE DRAWS ON IT, HIS TELL'S QUICK PUFFS TOO (the lead's B8433, Dec 16, 2026: "the 22
// no-recording F1 cues ... honest playable (not silent-as-built) implementation that does not require buying,
// synthesizing or inventing a recording").
//
// Script F1.13 (Sal): "three quick puffs", "his tell when he bluffs". F1.12: "one slow puff and a long breath out".
// Neither has a voice file and neither is given one here. The list's own row cigar.draw is "the tip of Sal's cigar",
// "Sal draws on the cigar (the breath is his voice; this is the tobacco)": a thing's sound, bought and shipped.
//
// WHAT WAS: one cigar.draw at 0.05 of every "puff his cigar", whatever his body played. His tell's performance
// (sal.action.his-tell.1, four quick puffs) and his third way (sal.action.idle-at-the-table.5, "two slow puffs")
// drew again in the picture and not in the sound: MEASURED seed 2 and seed 5, 12 puffs of each night begun with the
// tell showing.
//
// WHAT IS ASKED: the later draws are read from the body's own file of puffs (src/scenes/sal/built/puff.json: the
// ember and the cheeks are drawn from these knots), each as a row of MARK_SOUNDS at that step of the performance;
// by the rule alone, on made-up ticks; and in two played nights (night.first, seeds 2 and 5, to their ends) every
// play of cigar.draw is one of these and every one of these is a play, at Sal's seat, on its tick.
//
// WHAT THIS DOES NOT SHOW: the page, a speaker, how three overlapping draws sound (each piece plays whole, 1.1 to
// 1.5 s; the quick puffs are 28 to 32 ticks apart). MEASURED in Node; a real headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { TELL_ACTION, TELL_PERFORMANCE, TELL_WORD, tellShowedAt, VARIANT_PERFORMANCES } from "../src/scenes/sal/built/played";
import puffSteps from "../src/scenes/sal/built/puff.json";
import { laterDrawsOf, MARK_SOUNDS, soundsOfMarks, STEP_TICKS, type MarkSound } from "../src/sound/system";
import { SOUND } from "../src/sound/book";

const THREE: MarkSound[] = [
  { action: "puff his cigar", step: 20, variant: 2, tell: false, id: "cigar.draw", man: "Sal" },
  { action: "puff his cigar", step: 8, tell: true, id: "cigar.draw", man: "Sal" },
  { action: "puff his cigar", step: 15, tell: true, id: "cigar.draw", man: "Sal" },
];
const still = { action: "idle", variant: 0, args: [], actionSince: 0, actionUntil: 0 };
const world = (who: "Sal" | "Vince" | "Donnie", doing: object, tick: number) => ({ tick, men: { Sal: still, Vince: still, Donnie: still, [who]: doing } }) as unknown as World;
const drawsIn = (who: "Sal" | "Vince" | "Donnie", doing: { actionSince: number; actionUntil: number; [more: string]: unknown }, table?: readonly MarkSound[]) => {
  const out: number[] = [];
  for (let tick = doing.actionSince - 2; tick <= doing.actionUntil + 2; tick++) for (const s of soundsOfMarks(world(who, doing, tick), table)) if (s.id === "cigar.draw") { expect(s.source).toBe(`seat:${who}`); out.push(tick); }
  return out;
};

describe("Sal's cigar drawn on again (B8433)", () => {
  it("the rows are the body's own later draws: none in his first two ways, one in his third, two in his tell; each plays on its step of the performance and on no other tick", () => {
    expect(TELL_ACTION).toBe("puff his cigar");
    expect(STEP_TICKS).toBe(4);
    expect(SOUND.has("cigar.draw")).toBe(true);
    // The file of the body's puffs: a later draw is a knot under 1 whose next knot is 1.
    const knots = (puffSteps.performances as Record<string, { knots: number[][] }>)[TELL_PERFORMANCE]!.knots;
    expect(knots).toEqual([[0, 0], [4, 1], [8, 0], [11, 1], [15, 0], [18, 1], [22, 0], [25, 1], [29, 0]]);
    expect(laterDrawsOf(TELL_PERFORMANCE)).toEqual([8, 15]);
    expect(VARIANT_PERFORMANCES[TELL_ACTION]!.map(laterDrawsOf)).toEqual([[], [], [20]]);
    expect(laterDrawsOf("no such performance")).toEqual([]);
    expect(laterDrawsOf("toString")).toEqual([]);
    expect(MARK_SOUNDS.slice(22, 25)).toEqual(THREE); // four cloths stand after them since Dec 16, 2026 (tests/sound.clothseen.test.ts)
    // Made-up ticks. A puff from tick 1,000; the first draw is the old row's, 1,000 + round(0.05 * length).
    const puff = (variant: number, until: number, more: object = {}) => ({ action: "puff his cigar", variant, args: [], actionSince: 1000, actionUntil: until, ...more });
    const told = { tellSince: { [TELL_WORD]: 900 }, tellUntil: {} };
    // No tell: one draw in his first two ways, two in his third (step 20: 1,080).
    expect(drawsIn("Sal", puff(0, 1176))).toEqual([1009]);
    expect(drawsIn("Sal", puff(1, 1216))).toEqual([1011]);
    expect(drawsIn("Sal", puff(2, 1184))).toEqual([1009, 1080]);
    // The tell showing as the puff begins: three draws whatever the way (steps 8, 15: 1,032, 1,060), and the third way's own second draw is not made (his body plays the tell, not the way).
    expect(drawsIn("Sal", puff(0, 1176, told))).toEqual([1009, 1032, 1060]);
    expect(drawsIn("Sal", puff(1, 1216, told))).toEqual([1011, 1032, 1060]);
    expect(drawsIn("Sal", puff(2, 1184, told))).toEqual([1009, 1032, 1060]);
    // Rule 3 precedes 3b: the act of E8.06 has a single plateau. A variant-2 puff must not
    // sneak in a second slow draw, or a tell's two later ones, while that act is playing.
    const line = { lineId: "E8.06", lastLineId: "E8.06", lineSince: 996 };
    expect(laterDrawsOf("sal.act.E8.06.1")).toEqual([]);
    expect(drawsIn("Sal", puff(2, 1184, line))).toEqual([1009]);
    expect(drawsIn("Sal", puff(2, 1184, { ...told, ...line, lineId: null }))).toEqual([1009]);
    expect(drawsIn("Sal", puff(0, 1176, { ...told, ...line }))).toEqual([1009]);
    expect(drawsIn("Sal", puff(2, 1184, { ...told, ...line, lineSince: 992 }))).toEqual([1009, 1032, 1060]);
    // The word put on after the puff began, or taken off before it: the puff is the plain one.
    expect(drawsIn("Sal", puff(2, 1184, { tellSince: { [TELL_WORD]: 1001 }, tellUntil: {} }))).toEqual([1009, 1080]);
    expect(drawsIn("Sal", puff(0, 1176, { tellSince: {}, tellUntil: { [TELL_WORD]: { since: 900, until: 1000 } } }))).toEqual([1009]);
    // Taken off part way: the performance he is in stays the tell's (the body's own rule), and so do its draws.
    expect(drawsIn("Sal", puff(0, 1176, { tellSince: {}, tellUntil: { [TELL_WORD]: { since: 900, until: 1040 } } }))).toEqual([1009, 1032, 1060]);
    // Another word of the game is not his tell.
    expect(drawsIn("Sal", puff(0, 1176, { tellSince: { donnie_grins: 900 }, tellUntil: {} }))).toEqual([1009]);
    // A puff cut before a step is due makes no draw on it: the action is over at 1,060.
    expect(drawsIn("Sal", puff(0, 1060, told))).toEqual([1003, 1032]);
    // The new rows are Sal's alone; by themselves they make the later draws and not the first.
    expect(drawsIn("Vince", puff(2, 1184, told), THREE)).toEqual([]);
    expect(drawsIn("Sal", puff(2, 1184, told), THREE)).toEqual([1032, 1060]);
    expect(drawsIn("Sal", puff(2, 1184), THREE)).toEqual([1080]);
    // Another length of a puppet step moves the steps and nothing else.
    expect(soundsOfMarks(world("Sal", puff(0, 1176, told), 1024), THREE, 3).length).toBe(1);
    expect(soundsOfMarks(world("Sal", puff(0, 1176, told), 1032), THREE, 3).length).toBe(0);
    // No other action of his takes the rows.
    expect(drawsIn("Sal", { ...puff(2, 1184, told), action: "lean back" })).toEqual([]);
  });

  it("in two played nights (seeds 2 and 5, to their ends) every play of cigar.draw is a draw of his body's performance and every such draw is a play", { timeout: 300_000 }, () => {
    const all = { puffs: 0, told: 0, twice: 0, later: 0 };
    for (const seed of [2, 5]) {
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true } as never);
      const w = night.engine.world as World;
      const want: number[] = [];
      const here = { puffs: 0, told: 0, twice: 0, later: 0 };
      let run = -1;
      let told = false;
      for (let n = 0; n < 130_000 && !w.game.over; n++) {
        const tick = w.tick;
        night.engine.step(1);
        const s = w.men.Sal;
        if (s.action !== TELL_ACTION) continue;
        // The puppet can have scheduled a start on the NEXT tick. Select by the start, not by the
        // pre-step clock. Derive the expected count without calling performanceAt or laterDrawsOf.
        const late = s.actionSince - s.lineSince;
        const acting = (s.lineId ?? s.lastLineId) === "E8.06" && late >= 0 && late < 8;
        const tellNow = !acting && tellShowedAt(s, s.actionSince);
        const twice = !acting && !tellNow && s.variant === 2;
        if (s.actionSince !== run) {
          run = s.actionSince;
          told = tellNow;
          here.puffs++;
          if (told) here.told++;
          else if (twice) here.twice++;
        }
        // The performance does not change inside a run.
        expect(tellNow, `seed ${seed}, the run of tick ${run}, tick ${tick}`).toBe(told);
        const due = [run + Math.round(0.05 * (s.actionUntil - run)), ...(told ? [8, 15] : twice ? [20] : []).map((step) => run + step * 4)];
        if (due.includes(tick)) {
          want.push(tick);
          if (tick !== due[0]) here.later++;
        }
      }
      expect(w.game.over).toBe(true);
      const plays = w.sound.events.filter((e) => e.id === "cigar.draw");
      expect(plays.every((e) => e.action === "play" && e.kind === "sound" && e.source === "seat:Sal")).toBe(true);
      expect(plays.map((e) => e.tick)).toEqual(want);
      for (const k of Object.keys(all) as (keyof typeof all)[]) all[k] += here[k];
      console.log(`MEASURED: seed ${seed}, ended tick ${w.tick}: puffs ${here.puffs}, begun with the tell ${here.told}, his third way without it ${here.twice}; cigar.draw ${plays.length} (${want.length - here.later} first draws, ${here.later} later ones; a puff cut short before a draw is due makes none)`);
    }
    // Reached in a real night, not by the rule alone.
    expect(all.told).toBeGreaterThan(0);
    expect(all.twice).toBeGreaterThan(0);
    expect(all.later).toBeGreaterThan(all.told);
  });
});

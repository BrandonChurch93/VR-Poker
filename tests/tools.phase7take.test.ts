// B8245: Separate reproducible Phase 7 whole-hand take by real player hands,
// with banter, several real-hand gags, shipped sound, full poker lifecycle checks,
// and zero manufactured events (zero presses, zero playGag calls).
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseWorldTake, worldAt } from "../src/capture/worldtake";
// @ts-expect-error plain JavaScript helper command
import { PHASE7_REQUIRED_GAGS, buildPhase7Take, lineTimingFaultsOf, lineTimingOf, phase7FaultsOf } from "../tools/phase7take.mjs";
// @ts-expect-error plain JavaScript helper command
import { handwork } from "../tools/lib/handwork.mjs";

const goodMeasures = (over: Record<string, unknown> = {}) => ({
  preset: "hand.whole",
  seed: 1987,
  ticks: 7920,
  tickHz: 60,
  seconds: 132,
  handEndedAt: 6700,
  handStartedBeforeEnd: 0,
  poker: {
    antePaid: 4,
    shuffleStarted: 1,
    dealDone: 1,
    bettingRounds: 2,
    moves: 8,
    drawStarted: 1,
    cardsSwapped: 4,
    showdownStarted: 1,
    handShown: 2,
    potEnded: 1,
    potPushed: 1,
  },
  handSliceChanges: 3900,
  bought: ["extinguisher"],
  events: ["lighter.flick", "peanut.eat", "buy.card", "buy.extinguisher", "use.extinguisher.blast.sal"],
  salFrostUntil: 9800,
  lines: 39,
  lineTiming: { timed: "the list read", listRead: "THE LIST READ", rows: 40, withFile: 40, fromFiles: 40, offFile: [], noFile: [] },
  end: { tailTicks: 35, mostTicks: 1200, waitedTicks: 308, lastLine: { id: "G4.22", endsTick: 7880 }, lastSoundingTick: 7880, cut: [] },
  pressesGiven: 0,
  playGagCalls: 0,
  refusedPresses: 0,
  soundCheck: { used: 104, missing: 0, missingKeys: [], lufs: -18.9, roads: { shipped: 104 } },
  gags: { lighter: { hand: "right", raised: true }, peanut: { hand: "right", madeTick: 505, eatenTick: 593, raised: true }, item: null },
  item: {
    hand: "right",
    man: "Sal",
    thing: "bought.1",
    heldFromTick: 8054,
    heldTicks: 286,
    notHeldTicks: 0,
    turnDeg: 25.8,
    lowestOverFeltMm: 0,
    lowestByShapeMm: 0,
    lowestByShapeTick: 8055,
    ledMostM: 0.54,
    aimedNozzle: true,
    closings: [{ tick: 8161, thingToHeadM: 0.98, leanM: 0, wristFromShoulderM: 0.46, eyesOffDeg: 0.7, nozzle: { alongM: 0.95, offDeg: 0.1, inside: true }, named: "Sal" }],
  },
  reach: {
    armM: 0.56,
    left: { mostM: 0.54, tick: 2415, ticksPastArm: 0, runsPastArm: [] },
    right: { mostM: 0.54, tick: 83, ticksPastArm: 0, runsPastArm: [] },
    ledMostM: 0.54,
    eyesMovedM: 0.31,
    lean: true,
    leanMostM: 0.35,
  },
  ...over,
});

describe("Phase 7 real-player-hand whole-hand take (tools/phase7take.mjs)", () => {
  it("validator passes good measures and flags manufactured events, missing poker stages, or missing sound", () => {
    expect(phase7FaultsOf(goodMeasures())).toEqual([]);
    expect(phase7FaultsOf(goodMeasures({ pressesGiven: 1 })).join()).toMatch(/manufactured presses/);
    expect(phase7FaultsOf(goodMeasures({ playGagCalls: 1 })).join()).toMatch(/playGag/);
    expect(phase7FaultsOf(goodMeasures({ poker: { ...goodMeasures().poker, antePaid: 2 } })).join()).toMatch(/entering hand/);
    expect(phase7FaultsOf(goodMeasures({ poker: { ...goodMeasures().poker, moves: 2 } })).join()).toMatch(/actions/);
    expect(phase7FaultsOf(goodMeasures({ poker: { ...goodMeasures().poker, cardsSwapped: 0 } })).join()).toMatch(/replacements/);
    expect(phase7FaultsOf(goodMeasures({ poker: { ...goodMeasures().poker, handShown: 0 } })).join()).toMatch(/show/);
    expect(phase7FaultsOf(goodMeasures({ poker: { ...goodMeasures().poker, potPushed: 0 } })).join()).toMatch(/settlement/);
    expect(phase7FaultsOf(goodMeasures({ salFrostUntil: null })).join()).toMatch(/Sal\.frostUntil/);
    expect(
      phase7FaultsOf(
        goodMeasures({ soundCheck: { used: 100, missing: 1, missingKeys: ["foo.wav"], lufs: -18, roads: {} } }),
      ).join(),
    ).toMatch(/missing shipped sounds/);
    // B8381, B8393: both arms on every tick, the bought thing in the hand, aimed by a turn a wrist has, clear of the felt
    expect(phase7FaultsOf(goodMeasures({ reach: undefined })).join()).toMatch(/reach of the two arms was not measured/);
    const good = goodMeasures() as any;
    const past = { ...good.reach, left: { mostM: 0.6526, tick: 2412, ticksPastArm: 49, runsPastArm: [{ from: 2404, to: 2426, mostM: 0.6526, holds: "stack.You.14" }] } };
    expect(phase7FaultsOf(goodMeasures({ reach: past })).join()).toMatch(/left wrist stood past the arm/);
    expect(phase7FaultsOf(goodMeasures({ item: { ...good.item, notHeldTicks: 3 } })).join()).toMatch(/left the right hand for 3 ticks/);
    expect(phase7FaultsOf(goodMeasures({ item: { ...good.item, heldFromTick: null } })).join()).toMatch(/never held the extinguisher/);
    expect(phase7FaultsOf(goodMeasures({ item: { ...good.item, turnDeg: 174 } })).join()).toMatch(/174 degrees/);
    expect(phase7FaultsOf(goodMeasures({ item: { ...good.item, lowestByShapeMm: -14, lowestByShapeTick: 927 } })).join()).toMatch(/14 mm into the felt at tick 927/);
    expect(phase7FaultsOf(goodMeasures({ item: { ...good.item, ledMostM: 0.61 } })).join()).toMatch(/led wrist stood 0.61 m/);
    // the eyes are on the man the thing is aimed at as the finger closes: he is in the picture
    expect(phase7FaultsOf(goodMeasures({ item: { ...good.item, closings: [{ ...good.item.closings[0], eyesOffDeg: 48.2 }] } })).join()).toMatch(/eyes 48.2 degrees off Sal's head/);
    expect(phase7FaultsOf(goodMeasures({ events: good.events.filter((e: string) => e !== "peanut.eat") })).join()).toMatch(/peanut.eat was not raised/);
  });

  it("B8650: a take whose lines are timed from no file, or a line off its file's length, is a fault", () => {
    const read = { timed: "the list read", said: "THE LIST READ" };
    const silent = { timed: "silent lengths", said: "SILENT LENGTHS" };
    // MEASURED on the take 7459c589 (seed 1987, no list read): E2.05 lasted its 59 letters' 236 ticks and its
    // file is 5.25 s = 315 ticks; A6.23 lasted 72 and its file is 0.8 s = 48: it lay wholly under E2.05's file.
    const rows = [{ id: "E2.05", what: "line", tick: 5402, worldTicks: 236 }, { id: "A6.23", what: "line", tick: 5650, worldTicks: 72 }];
    const seconds: Record<string, number> = { "E2.05": 5.25, "A6.23": 0.8 };
    const asMade = lineTimingOf(rows, () => undefined, 60, silent);
    expect(asMade).toMatchObject({ timed: "silent lengths", rows: 2, withFile: 0, fromFiles: 0, noFile: ["E2.05", "A6.23"] });
    expect(lineTimingFaultsOf(asMade).join()).toMatch(/made with silent lengths/);
    expect(lineTimingFaultsOf(asMade).join()).toMatch(/0 of the take's 2 started lines/);
    // the same world lengths held against the files: each line is named with both lengths
    const held = lineTimingOf(rows, (id: string) => seconds[id], 60, read);
    expect(held.offFile).toEqual([{ id: "E2.05", tick: 5402, worldTicks: 236, fileTicks: 315 }, { id: "A6.23", tick: 5650, worldTicks: 72, fileTicks: 48 }]);
    expect(lineTimingFaultsOf(held).join()).toMatch(/E2\.05 \(take tick 5402\) lasts 236 ticks in the world and its voice file 315/);
    // the page's night: each as long as its file; a line with no voice file yet is counted apart and is no fault
    const page = lineTimingOf([{ ...rows[0]!, worldTicks: 315 }, { ...rows[1]!, worldTicks: 48 }, { id: "F1.17", what: "line", tick: 9, worldTicks: 120 }], (id: string) => seconds[id], 60, read);
    expect(page).toMatchObject({ rows: 3, withFile: 2, fromFiles: 2, offFile: [], noFile: ["F1.17"] });
    expect(lineTimingFaultsOf(page)).toEqual([]);
    expect(lineTimingFaultsOf(undefined).join()).toMatch(/was not measured/);
    expect(phase7FaultsOf(goodMeasures({ lineTiming: asMade })).length).toBe(2);
    expect(phase7FaultsOf(goodMeasures({ lineTiming: undefined })).join()).toMatch(/was not measured/);
    // B8667, MEASURED on 340b5e621 (seed 1987): the take ended at tick 9360 with G4.22 said to 9432
    const cut = { ...(goodMeasures() as any).end, waitedTicks: 0, cut: [{ id: "G4.22", endsTick: 9432 }] };
    expect(phase7FaultsOf(goodMeasures({ ticks: 9360, end: cut })).join()).toMatch(/G4\.22 is still being said at the take's end: it ends at take tick 9432 and the take has 9360 ticks/);
  });

  it("B8650, the negative case: with no list read (list: false) the take says so and is a fault", async () => {
    // first of the rows that make a night: the list, once read in a process, stays read (src/sound/testing/listread.ts)
    const { measures } = await buildPhase7Take({ seed: 1987, checkSound: false, stopBeforeHand: true, list: false });
    expect(measures.lineTiming.timed).toBe("silent lengths");
    expect(measures.lineTiming.fromFiles).toBe(0);
    expect(measures.faults.some((x: string) => x.includes("made with silent lengths"))).toBe(true);
  }, 60_000);

  it("a head the game gives is left as given, and the tool's lean goes on from it", async () => {
    const hw = await handwork({ lean: true });
    const hand = (p: number[]) => ({ wrist: { p, q: [0, 0, 0, 1] } });
    const s = hw.seatHead as number[];
    // both wrists at rest, well within the arm: the rule asks no lean of them
    const given = () => ({ head: { p: [s[0]! + 0.05, s[1]!, s[2]! - 0.2], q: [0, 0, 0, 1] }, hands: { left: hand([-0.14, 0.825, 0.52]), right: hand([0.14, 0.825, 0.52]) } });
    expect(hw.leaned(given(), null, true).head.p).toEqual(given().head.p);
    // the next tick, led by the tool, goes on from that head by the rule's own share (REACH.headFollow 0.12 of the
    // way back), not from over the seat
    const next = hw.leaned(given(), null).head.p as number[];
    expect(next[0]! - s[0]!).toBeCloseTo(0.05 * 0.88, 5);
    expect(next[2]! - s[2]!).toBeCloseTo(-0.2 * 0.88, 5);
    // with no head given before, the same wrists leave the head over the seat
    const fresh = await handwork({ lean: true });
    expect(fresh.leaned(given(), null).head.p).toEqual([s[0], s[1], s[2]]);
    expect(hw.scriptLeans).toBe(/\bshoulderPull\b/.test(readFileSync("src/hands/sources/scripted.ts", "utf8")));
  });

  it("the negative case (B8393): with no lean the bowl of peanuts lies past the arm, the eyes never move, and the tool says so", async () => {
    // the gags before the ante only (stopBeforeHand): the made-up player's own ante, card and fan past the arm
    // are measured by the command itself (node tools/phase7take.mjs --no-lean), which takes the whole hand
    const { measures } = await buildPhase7Take({ seed: 1987, checkSound: false, lean: false, stopBeforeHand: true });
    expect(measures.reach.eyesMovedM).toBe(0);
    expect(measures.reach.left.ticksPastArm + measures.reach.right.ticksPastArm).toBeGreaterThan(0);
    expect(measures.faults.some((x: string) => x.includes("past the arm"))).toBe(true);
  }, 60_000);

  it("plays one seated night with real hands, full poker hand, 3 real-hand gags, banter, and 0 missing shipped sounds", async () => {
    const { take, measures } = await buildPhase7Take({ seed: 1987, checkSound: true });
    // A tree with no aimed nozzle (no src/shop/stream.ts) hears Sal within 0.4 m of his head only: out of the
    // arm's reach from the seat. The take is then a FAIL that says so in three faults, and no hit is made up;
    // every other bar below holds on such a tree as well.
    const hasStream = existsSync(new URL("../src/shop/stream.ts", import.meta.url));
    if (hasStream) expect(measures.faults).toEqual([]);
    else {
      expect(measures.faults.length).toBe(3);
      expect(measures.faults.join()).toMatch(/use\.extinguisher\.blast\.sal was not raised/);
      expect(measures.faults.join()).toMatch(/this tree has no src\/shop\/stream\.ts/);
      expect(measures.faults.join()).toMatch(/Sal\.frostUntil was not set/);
      expect(measures.item.closings.at(-1).thingToHeadM).toBeGreaterThan(0.4);
    }
    expect(measures.pressesGiven).toBe(0);
    expect(measures.playGagCalls).toBe(0);
    expect(measures.refusedPresses).toBe(0);
    expect(measures.poker.antePaid).toBeGreaterThanOrEqual(4);
    expect(measures.poker.dealDone).toBeGreaterThanOrEqual(1);
    expect(measures.poker.bettingRounds).toBeGreaterThanOrEqual(2);
    expect(measures.poker.moves).toBeGreaterThanOrEqual(4);
    expect(measures.poker.cardsSwapped).toBeGreaterThanOrEqual(1);
    expect(measures.poker.handShown).toBeGreaterThanOrEqual(1);
    expect(measures.poker.potPushed).toBeGreaterThanOrEqual(1);
    expect(measures.handEndedAt).toBeGreaterThan(0);
    for (const g of PHASE7_REQUIRED_GAGS) if (hasStream || !g.startsWith("use.")) expect(measures.events).toContain(g);
    // both arms within the arm's length of their shoulders on every tick of the take: the gags, the made-up
    // player's cards and money, and the bought thing, with the body leaned by the game's own rule
    expect(measures.reach.lean).toBe(true);
    expect(measures.reach.left.ticksPastArm).toBe(0);
    expect(measures.reach.right.ticksPastArm).toBe(0);
    expect(measures.reach.left.mostM).toBeLessThanOrEqual(measures.reach.armM);
    expect(measures.reach.right.mostM).toBeLessThanOrEqual(measures.reach.armM);
    expect(measures.reach.eyesMovedM).toBeGreaterThan(0);
    expect(measures.reach.eyesMovedM).toBeLessThanOrEqual(measures.reach.leanMostM);
    // who leaned the made-up player through his poker hand: the game's own script where it leans by itself (then
    // the tool leaves his head as given and only measures), the tool by the game's rule on an older tree
    const scriptLeans = /\bshoulderPull\b/.test(readFileSync("src/hands/sources/scripted.ts", "utf8"));
    expect(measures.reach.pokerLeanBy).toBe(scriptLeans ? "the game's own script" : "the tool, by the game's rule");
    expect(measures.gags.peanut.eatenTick).toBeGreaterThan(measures.gags.peanut.madeTick);
    // the bought extinguisher: in the hand from its take to the take's end, the nozzle's own line on Sal
    expect(measures.item.notHeldTicks).toBe(0);
    expect(measures.item.heldTicks).toBe(measures.ticks - measures.item.heldFromTick);
    if (hasStream) {
      expect(measures.item.closings.at(-1).named).toBe("Sal");
      expect(measures.item.closings.at(-1).nozzle.inside).toBe(true);
      for (const c of measures.item.closings) expect(c.eyesOffDeg).toBeLessThanOrEqual(15);
    }
    if (hasStream) expect(measures.salFrostUntil).not.toBeNull();
    else expect(measures.salFrostUntil).toBeNull();
    expect(measures.lines).toBeGreaterThanOrEqual(20);
    // B8650: the page's night. The list is read before startNight and every started line that has a voice file
    // lasts that file's ticks (MEASURED on seed 1987: 40 of 40; before, with no list read, 0 of 40).
    expect(measures.lineTiming.timed).toBe("the list read");
    expect(measures.lineTiming.rows).toBeGreaterThanOrEqual(20);
    expect(measures.lineTiming.offFile).toEqual([]);
    expect(measures.lineTiming.fromFiles).toBe(measures.lineTiming.withFile);
    expect(measures.lineTiming.fromFiles).toBeGreaterThan(0);
    // B8667: the end by itself. No line is cut by it; the last thing waited for (a line, or the extinguisher's
    // release) is over, the room's tail and the turn under a voice have had their ticks, and the second is whole;
    // the wait is under its most, so no endless talk was waited for.
    expect(measures.end.cut).toEqual([]);
    expect(measures.ticks).toBeGreaterThanOrEqual(measures.end.lastSoundingTick + measures.end.tailTicks);
    expect(measures.ticks - (measures.end.lastSoundingTick + measures.end.tailTicks)).toBeLessThan(measures.tickHz);
    expect(measures.ticks % measures.tickHz).toBe(0);
    expect(measures.end.waitedTicks).toBeLessThan(measures.end.mostTicks);
    console.log(`phase7 take, seed 1987: ${measures.seconds} s (${measures.ticks} ticks), ${measures.lineTiming.fromFiles} of ${measures.lineTiming.rows} started lines last their files' lengths, ${measures.lineTiming.noFile.length} with no file; the last line ${measures.end.lastLine.id} ends at tick ${measures.end.lastLine.endsTick}, the last sound waited for at ${measures.end.lastSoundingTick}, ${measures.end.tailTicks} ticks of tail, waited ${measures.end.waitedTicks}`);
    expect(measures.soundCheck).not.toBeNull();
    expect(measures.soundCheck.missing).toBe(0);
    expect(measures.soundCheck.used).toBeGreaterThan(0);

    // Standard vr-poker-world-take format round-trip for unmodified tools/clip.mjs --take
    const parsed = parseWorldTake(JSON.stringify(take));
    expect(parsed.format).toBe("vr-poker-world-take");
    expect(parsed.version).toBe(1);
    expect(parsed.captions).toBe(true);
    const mid = worldAt(parsed, Math.floor(take.ticks / 2));
    expect(mid.hands.left.wrist.p.length).toBe(3);
    // the wall bound of this long row only (42 s alone here, more under load); no assertion is by wall time
  }, 240_000);
});

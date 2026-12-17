// B8245: Separate reproducible Phase 7 whole-hand take by real player hands,
// with banter, several real-hand gags, shipped sound, full poker lifecycle checks,
// and zero manufactured events (zero presses, zero playGag calls).
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseWorldTake, worldAt } from "../src/capture/worldtake";
// @ts-expect-error plain JavaScript helper command
import { PHASE7_BUY_ORDER, PHASE7_REQUIRED_GAGS, buildPhase7Take, buyOrderFaultsOf, lineTimingFaultsOf, lineTimingOf, phase7FaultsOf } from "../tools/phase7take.mjs";
// @ts-expect-error plain JavaScript helper command
import { handwork } from "../tools/lib/handwork.mjs";
// @ts-expect-error plain JavaScript helper
import { previewLines } from "../tools/lib/previewcheck-plan.mjs";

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
  // B9311: a buy in the pay-first order (made-up ticks for the validator's good case, not a measure)
  buy: { marks: { order: 8054, moneyPickedUp: 8150, moneyAway: 8200, serve: 8260, itemAsleep: 8490, grip: 8560, press: 8640, blast: 8672 }, fromTick: 7757, mostTicks: 2400, waitedTicks: 760, capHit: false, waitingFor: [] },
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

/** The whole take of seed 1987, made once for the rows that read it. */
let whole: ReturnType<typeof buildPhase7Take> | null = null;
const wholeTake = () => (whole ??= buildPhase7Take({ seed: 1987, checkSound: true }));
/** A fault of the buy's order (B9311), as tools/phase7take.mjs words them. */
const BUY_ORDER = PHASE7_BUY_ORDER as string[];
const isBuyFault = (x: string) => x.startsWith("pay-first order broken:") || x.startsWith("the buy");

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

  it("B9311, pay first: a buy out of its order, short of an event, or waited to its most is a fault that names the ticks", () => {
    const good = (goodMeasures() as any).buy;
    expect(buyOrderFaultsOf(good)).toEqual([]);
    expect(buyOrderFaultsOf(undefined)).toEqual(["the buy's order of events was not measured"]);
    expect(phase7FaultsOf(goodMeasures({ buy: undefined })).join()).toMatch(/the buy's order of events was not measured/);
    // MEASURED at c398e78be, seed 1987, by this tool: the thing is fetched and lies on the felt before the money is touched
    const asMade = { ...good, marks: { order: 8054, moneyPickedUp: 8815, moneyAway: 8867, serve: 8401, itemAsleep: 8630, grip: 9125, press: 9200, blast: 9232 }, waitedTicks: 1237 };
    expect(buyOrderFaultsOf(asMade)).toEqual([
      "pay-first order broken: the dealer's reach under for the thing (take tick 8401) came before the money picked up (take tick 8815) and the money away (take tick 8867)",
      "pay-first order broken: the thing lying still on the felt (take tick 8630) came before the money picked up (take tick 8815) and the money away (take tick 8867)",
    ]);
    expect(phase7FaultsOf(goodMeasures({ buy: asMade })).length).toBe(2);
    // the same tick is no fault (two events the world shows on one tick); one tick the wrong way is
    expect(buyOrderFaultsOf({ ...good, marks: { ...good.marks, serve: good.marks.moneyAway } })).toEqual([]);
    expect(buyOrderFaultsOf({ ...good, marks: { ...good.marks, serve: good.marks.moneyAway - 1 } }).join()).toMatch(/reach under for the thing \(take tick 8199\) came before the money away \(take tick 8200\)/);
    // the hand in before the thing lies still, and a finger closed before the grip
    expect(buyOrderFaultsOf({ ...good, marks: { ...good.marks, grip: 8400 } }).join()).toMatch(/the grip settled on the thing \(take tick 8400\) came before the thing lying still on the felt \(take tick 8490\)/);
    expect(buyOrderFaultsOf({ ...good, marks: { ...good.marks, press: 8500 } }).join()).toMatch(/the index finger closed on the thing \(take tick 8500\) came before the grip settled on the thing \(take tick 8560\)/);
    // an event that never happened is named, one by one
    for (const k of PHASE7_BUY_ORDER) expect(buyOrderFaultsOf({ ...good, marks: { ...good.marks, [k]: null } }).filter((x: string) => x.includes("never happened in the take")).length).toBe(1);
    expect(buyOrderFaultsOf({ ...good, marks: { ...good.marks, moneyAway: null } })).toEqual(["the buy: the money away never happened in the take"]);
    // B9325, his body: a "serve" begun before the money is away is a fault, whatever the shop's phase says.
    // MEASURED on 592361c30b + the pay-first patch (the tool's own marks): seeds 2 and 3, one step of his body in
    // "serve" (taking_payment) before "take the money"; seed 1987 has none.
    const serve = (from: number, to: number, phase: string) => ({ what: "Sal: serve", man: "Sal", action: "serve", phase, from, to });
    const takes = (from: number, to: number) => ({ what: "Sal: take the money", man: "Sal", action: "take the money", phase: null, from, to });
    const seed2 = { ...good, marks: { order: 7990, moneyPickedUp: 8331, moneyAway: 8383, serve: 8698, itemAsleep: 8927, grip: 9123, press: 9198, blast: 9230 }, dealerBusy: [serve(8202, 8205, "taking_payment"), takes(8210, 8509), serve(8702, 8985, "reaching_under")] };
    expect(buyOrderFaultsOf(seed2)).toEqual([`pay-first order broken: Sal's body was in "serve" (taking_payment) from take tick 8202 to 8205, before the money away (take tick 8383)`]);
    const seed3 = { ...good, marks: { order: 10662, moneyPickedUp: 11007, moneyAway: 11059, serve: 11242, itemAsleep: 11471, grip: 11670, press: 11745, blast: 11777 }, dealerBusy: [serve(10878, 10881, "taking_payment"), takes(10886, 11185), serve(11246, 11529, "reaching_under")] };
    expect(buyOrderFaultsOf(seed3)).toEqual([`pay-first order broken: Sal's body was in "serve" (taking_payment) from take tick 10878 to 10881, before the money away (take tick 11059)`]);
    const seed1987 = { ...good, marks: { order: 8054, moneyPickedUp: 8523, moneyAway: 8575, serve: 8897, itemAsleep: 9126, grip: 9317, press: 9392, blast: 9424 }, dealerBusy: [takes(8402, 8701), serve(8898, 9185, "reaching_under")] };
    expect(buyOrderFaultsOf(seed1987)).toEqual([]);
    // begun on the tick the money is away is no fault; one tick before is; with the money never away every serve is
    expect(buyOrderFaultsOf({ ...good, dealerBusy: [serve(good.marks.moneyAway, 8300, "reaching_under")] })).toEqual([]);
    expect(buyOrderFaultsOf({ ...good, dealerBusy: [serve(good.marks.moneyAway - 1, 8300, "reaching_under")] }).join()).toMatch(/Sal's body was in "serve" \(reaching_under\) from take tick 8199 to 8300, before the money away \(take tick 8200\)/);
    expect(buyOrderFaultsOf({ ...good, marks: { ...good.marks, moneyAway: null }, dealerBusy: [serve(8300, 8400, "reaching_under")] }).join()).toMatch(/before the money away \(never\)/);
    // the safety stop reached: a fault that says what was still waited for, and no silent going on
    const stopped = { ...good, marks: { ...good.marks, moneyAway: null }, waitedTicks: 2400, capHit: true, waitingFor: ["the money away"] };
    expect(buyOrderFaultsOf(stopped).join()).toMatch(/the buy waited its most, 2400 ticks from take tick 7757, and was still waiting for the money away/);
  });

  it("B9390: the preview check reads this tool's record with its `buy` as it read it without, and a buy out of its order fails the whole-hand line by name", () => {
    // The record is { what, takeSha256, bytes, ...measures } (this tool's write); the clip and the file are the
    // shapes tests/tools.previewcheck.test.ts gives the check, at this take's length. No file is read or made.
    const record = (m: any) => ({ what: "Phase 7 whole-hand take", takeSha256: "0ddfa64a3d0c", bytes: 1, ...m, faults: phase7FaultsOf(m) });
    const file = { format: "mov,mp4,m4a,3gp,3g2,mj2", seconds: 132, audioSeconds: 132.02,
      video: { codec: "h264", profile: "High", level: 31, width: 1280, height: 720, pixFmt: "yuv420p", fps: 30, frames: 3960 },
      audio: { codec: "aac", profile: "LC", rate: 48000, channels: 2 } };
    const clip = { what: "clip", take: { preset: "hand.whole", seed: 1987, sha256: "0ddfa64a3d0c", ticks: 7920, tickHz: 60 }, tier: "preview", captions: true,
      words: "shown whole", captionsRead: { pageFirst: true, pageLast: true, take: true, plates: { frames: 2000 } }, from: 0, frames: 3960, fps: 30, seconds: 132,
      sound: { mixedFrom: "the source files", played: 255, skipped: [], stats: { seconds: 132, silent: false } } };
    const lines = (take: unknown): { name: string; state: string; words: string }[] => previewLines({ file, record: clip, take, cfg: { formats: { preview: { width: 1280, height: 720, fps: 30 } } } });
    const hand = (take: unknown) => lines(take).find((l) => l.name.startsWith("one whole hand"))!;
    const good = record(goodMeasures());
    expect(good.faults).toEqual([]);
    expect(lines(good)).toEqual(lines({ ...good, buy: undefined }));
    expect([hand(good).state, hand(good).words]).toEqual(["PASS", "the hand ends 111.7 s in; 3 gags played whole (lighter.flick, peanut.eat, use.extinguisher.blast.sal); 39 lines said"]);
    expect(lines(good).filter((l) => l.state === "FAIL")).toEqual([]);
    // the order as it was made at c398e78be (the row above): the take's own faults carry it to the check
    const asMade = record(goodMeasures({ buy: { ...(goodMeasures() as any).buy, marks: { order: 8054, moneyPickedUp: 8815, moneyAway: 8867, serve: 8401, itemAsleep: 8630, grip: 9125, press: 9200, blast: 9232 } } }));
    expect(hand(asMade).state).toBe("FAIL");
    expect(hand(asMade).words).toContain("pay-first order broken: the dealer's reach under for the thing (take tick 8401) came before the money picked up (take tick 8815) and the money away (take tick 8867)");
    expect(lines(asMade).filter((l) => l.state === "FAIL").map((l) => l.name)).toEqual(["one whole hand with banter and several gags"]);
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
    const { take, measures } = await wholeTake();
    // B9311: the buy's own faults (pay first) are the next row's; every other bar of the take is this row's
    const faults = measures.faults.filter((x: string) => !isBuyFault(x));
    // A tree with no aimed nozzle (no src/shop/stream.ts) hears Sal within 0.4 m of his head only: out of the
    // arm's reach from the seat. The take is then a FAIL that says so in three faults, and no hit is made up;
    // every other bar below holds on such a tree as well.
    const hasStream = existsSync(new URL("../src/shop/stream.ts", import.meta.url));
    if (hasStream) expect(faults).toEqual([]);
    else {
      expect(faults.length).toBe(3);
      expect(faults.join()).toMatch(/use\.extinguisher\.blast\.sal was not raised/);
      expect(faults.join()).toMatch(/this tree has no src\/shop\/stream\.ts/);
      expect(faults.join()).toMatch(/Sal\.frostUntil was not set/);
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

  it("B9311, pay first: in the whole take the money is picked up and away before the dealer reaches under, and the hand waits on the world", async () => {
    // the same take as the row above (made once). RED at c398e78be by design: there the thing is fetched (take
    // tick 8401) and lies on the felt (8630) before the money is touched (8815, away 8867). Not to be weakened.
    const { measures } = await wholeTake();
    const hasStream = existsSync(new URL("../src/shop/stream.ts", import.meta.url));
    const buy = measures.buy;
    console.log(`phase7 take, seed 1987, the buy by take ticks: ${BUY_ORDER.map((k) => `${k} ${buy.marks[k] ?? "never"}`).join(", ")}; waited ${buy.waitedTicks} of ${buy.mostTicks} ticks from tick ${buy.fromTick}; the dealer's hands on it: ${buy.dealerBusy.map((d: any) => `${d.what} ${d.from}-${d.to}`).join(", ")}`);
    // the wait is on the world and under its safety stop; the hand goes in only with the dealer's hands at rest
    expect(buy.capHit).toBe(false);
    expect(buy.waitingFor).toEqual([]);
    expect(buy.waitedTicks).toBeLessThan(buy.mostTicks);
    expect(buy.marks.grip).toBeGreaterThan(buy.dealerAtRestTick);
    for (const d of buy.dealerBusy) if (d.from <= buy.dealerAtRestTick) expect(d.to).toBeLessThan(buy.marks.grip);
    expect(buy.marks.itemAsleep).toBeLessThanOrEqual(buy.dealerAtRestTick);
    // every event happened, and in the order: order, money picked up, money away, serve, item asleep, grip, press, blast
    const happened = BUY_ORDER.filter((k) => Number.isInteger(buy.marks[k]));
    expect(happened).toEqual(hasStream ? BUY_ORDER : BUY_ORDER.filter((k) => k !== "blast"));
    const ticks = happened.map((k) => buy.marks[k]);
    expect(ticks).toEqual([...ticks].sort((a, b) => a - b));
    expect(measures.faults.filter(isBuyFault)).toEqual(hasStream ? [] : ["the buy: the blast never happened in the take"]);
    // and with it the whole take is clean, as it was asked before B9311
    if (hasStream) expect(measures.faults).toEqual([]);
    // B9325: and no man's body was in "serve" before the money was away
    expect(buy.dealerBusy.filter((d: any) => d.action === "serve" && !(d.from >= buy.marks.moneyAway))).toEqual([]);
  }, 240_000);

  // B9325: the seeds where his body's step falls on the one tick the shop shows a serve in "taking_payment". RED on
  // 592361c30b + the pay-first patch by design (MEASURED: seed 2 "serve" 8202 to 8205, seed 3 10878 to 10881, both
  // before the money is touched); green once no "serve" begins before the money is away. Not to be weakened.
  it.each([2, 3])("B9325, pay first on seed %i: no man's body is in \"serve\" before the money is away, and the take is clean", async (seed) => {
    const { measures } = await buildPhase7Take({ seed, checkSound: false });
    const buy = measures.buy;
    console.log(`phase7 take, seed ${seed}, the buy by take ticks: ${BUY_ORDER.map((k) => `${k} ${buy.marks[k] ?? "never"}`).join(", ")}; the dealer's hands on it: ${buy.dealerBusy.map((d: any) => `${d.what}${d.phase ? ` (${d.phase})` : ""} ${d.from}-${d.to}`).join(", ")}`);
    expect(buy.dealerBusy.filter((d: any) => d.action === "serve" && !(d.from >= buy.marks.moneyAway))).toEqual([]);
    expect(measures.faults.filter(isBuyFault)).toEqual([]);
    expect(measures.faults).toEqual([]);
  }, 240_000);
});

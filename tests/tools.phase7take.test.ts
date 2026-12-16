// B8245: Separate reproducible Phase 7 whole-hand take by real player hands,
// with banter, several real-hand gags, shipped sound, full poker lifecycle checks,
// and zero manufactured events (zero presses, zero playGag calls).
import { describe, expect, it } from "vitest";
import { parseWorldTake, worldAt } from "../src/capture/worldtake";
// @ts-expect-error plain JavaScript helper command
import { PHASE7_REQUIRED_GAGS, buildPhase7Take, phase7FaultsOf } from "../tools/phase7take.mjs";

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
  events: ["lighter.flick", "hands.head.sal", "buy.card", "buy.extinguisher", "use.extinguisher.blast.sal"],
  salFrostUntil: 9800,
  lines: 39,
  pressesGiven: 0,
  playGagCalls: 0,
  refusedPresses: 0,
  soundCheck: { used: 104, missing: 0, missingKeys: [], lufs: -18.9, roads: { shipped: 104 } },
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
  });

  it("plays one seated night with real hands, full poker hand, 3 real-hand gags, banter, and 0 missing shipped sounds", async () => {
    const { take, measures } = await buildPhase7Take({ seed: 1987, checkSound: true });
    expect(measures.faults).toEqual([]);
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
    for (const g of PHASE7_REQUIRED_GAGS) expect(measures.events).toContain(g);
    expect(measures.salFrostUntil).not.toBeNull();
    expect(measures.lines).toBeGreaterThanOrEqual(20);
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
  }, 120_000);
});

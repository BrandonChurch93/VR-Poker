// The take of Preview 01 (tools/wholehand.mjs): what is asked of it, in the kit's words, "one whole hand with
// banter and several gags" (kit/08-BUILD-ORDER.md, Phase 7), "2 to 4 minutes" (kit/07-QUALITY-BAR.md).
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of tools/
import { DEFAULT_GAGS, SEVERAL, lengthOf, faultsOf } from "../tools/lib/wholehand-plan.mjs";
import { isGag } from "../src/shop/gags";

const good = (over: Record<string, unknown> = {}) => ({
  handStarted: 0,
  handEndedAt: 7242,
  ticks: 7560,
  tickHz: 60,
  gags: [
    { name: "a", done: 2, steps: 2 },
    { name: "b", done: 1, steps: 1 },
    { name: "c", done: 2, steps: 2 },
  ],
  events: ["buy.x", "a", "b", "c"],
  lines: 41,
  refused: 0,
  ...over,
});

describe("the take of one whole hand with banter and several gags", () => {
  it("names only gags of the shop, and several of them", () => {
    for (const g of DEFAULT_GAGS) expect(isGag(g), g).toBe(true);
    expect(DEFAULT_GAGS.length).toBeGreaterThanOrEqual(SEVERAL);
    expect(new Set(DEFAULT_GAGS).size).toBe(DEFAULT_GAGS.length);
  });
  it("runs to the hand's end and the last gag's end, in whole seconds, two minutes at least", () => {
    expect(lengthOf({ handEndedAt: 7242, gagsEndAt: 6960, tickHz: 60, tailSeconds: 4.5 })).toBe(7560);
    expect(lengthOf({ handEndedAt: 6000, gagsEndAt: 9001, tickHz: 60, tailSeconds: 0 })).toBe(151 * 60);
    expect(lengthOf({ handEndedAt: 3000, gagsEndAt: 0, tickHz: 60, tailSeconds: 4 })).toBe(7200);
    expect(() => lengthOf({ handEndedAt: null, gagsEndAt: 0, tickHz: 60, tailSeconds: 4 })).toThrow(/never ended/);
  });
  it("passes a whole hand with three gags and banter", () => {
    expect(faultsOf(good())).toEqual([]);
  });
  it("fails each thing the kit asks for when it is missing", () => {
    expect(faultsOf(good({ handEndedAt: null }))[0]).toMatch(/does not end/);
    expect(faultsOf(good({ handEndedAt: 7561 }))[0]).toMatch(/does not end/);
    expect(faultsOf(good({ handStarted: 1 })).join()).toMatch(/other hands/);
    expect(faultsOf(good({ lines: 0 })).join()).toMatch(/no banter/);
    expect(faultsOf(good({ refused: 2 })).join()).toMatch(/refused 2/);
    expect(faultsOf(good({ ticks: 114 * 60, handEndedAt: 6570 })).join()).toMatch(/114 s long/);
    expect(faultsOf(good({ ticks: 241 * 60 })).join()).toMatch(/241 s long/);
    // The film that was being drawn before this command: a whole hand with banter and no gag.
    expect(faultsOf(good({ gags: [], events: [] })).join()).toMatch(/0 gags played whole; several is 3 or more/);
    expect(faultsOf(good({ gags: good().gags.slice(0, 2) })).join()).toMatch(/2 gags played whole/);
  });
  it("does not count a gag whose presses were not all given, or whose event the shop never raised", () => {
    const half = faultsOf(good({ gags: [{ name: "a", done: 1, steps: 2 }, { name: "b", done: 1, steps: 1 }, { name: "c", done: 2, steps: 2 }] }));
    expect(half.join()).toMatch(/the gag a was not played whole \(1 of 2 presses given\)/);
    expect(half.join()).toMatch(/2 gags played whole/);
    const silent = faultsOf(good({ events: ["a", "b"] }));
    expect(silent.join()).toMatch(/the gag c was not played whole .*never raised its event/);
  });
});

// The two optional openings use real night inputs. No frame is drawn, no take
// is written and no sound is mixed; the list still clocks every speaking row.
import { describe, expect, it } from "vitest";
import type { WorldTake } from "../src/capture/worldtake";
// @ts-expect-error plain JavaScript helper command
import { buildPhase7Take, run } from "../tools/phase7take.mjs";

describe("phase7take optional openings", () => {
  it("rejects ranks without call-through in the command and the builder", async () => {
    await expect(run(["--ranks", "--no-write", "--no-sound-check"])).rejects.toThrow("--ranks requires --call-through");
    await expect(buildPhase7Take({ ranks: true, checkSound: false })).rejects.toThrow("--ranks requires --call-through");
  });

  it.each(["--ranks=false", "--call-through=false"])("rejects a value on the switch %s", async (arg) => {
    await expect(run([arg, "--no-write", "--no-sound-check"])).rejects.toThrow("Unknown option");
  });

  it("leaves the preset's ordinary autoplay and post-showdown purchase intact", async () => {
    const { take, measures } = await buildPhase7Take({ checkSound: false });
    expect(measures.faults).toEqual([]);
    expect(measures.callThrough).toBeUndefined();
    expect(take.autoplay).toBe(true);
    expect(take.slices.hands[0][1].autoplay).toBe(true);
    expect(measures.buy.marks.order).toBeGreaterThan(measures.handEndedAt);
    expect(measures.soundCheck).toBeNull();
  }, 240_000);

  it.each([false, true])("plays manually from the initial state through the next ante (ranks=%s)", async (ranks) => {
    const { take, measures } = await buildPhase7Take({ seed: 1987, callThrough: true, ranks, checkSound: false });
    const t: WorldTake = take;
    const route = measures.callThrough;
    expect(measures.faults).toEqual([]);
    expect(measures.soundCheck).toBeNull();
    expect(t.autoplay).toBe(false);
    expect(t.slices.hands[0][0]).toBe(0);
    expect(t.slices.hands.filter(([, h]) => (h as { autoplay: boolean }).autoplay).map(([tick]) => tick)).toEqual([]);
    expect([route.presses, route.autoplayTicks, route.refused, route.skipped.length]).toEqual([0, 0, 0, 0]);
    expect(route.moves.map((m: { move: string }) => m.move)).toEqual(["ante_paid", "check", "cards_swapped", "call", "hand_shown"]);
    expect(route.gags.map((g: { name: string }) => g.name)).toEqual(["lighter.flick", "peanut.eat", "use.extinguisher.blast.sal"]);
    expect(route.gags[2].tick).toBeLessThan(route.moves[0].tick);
    expect(measures.buy.marks.blast).toBeLessThan(route.moves[0].tick);
    expect(t.slices.game.at(-1)?.[1]).toMatchObject({ pending: { actor: "You", what: "ante" }, view: { handNumber: 2 } });
    // The opening, not a later watch raise during play, distinguishes the flag.
    const early = t.slices.ui.filter(([tick]) => tick <= 1028).at(-1)?.[1];
    expect(early).toMatchObject({ watchUp: ranks });
  }, 240_000);
});

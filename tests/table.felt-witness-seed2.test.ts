// THE WITNESSES A AND B ON SEED 2 (the lead's B9890 "compare seed 2" and B9910 "test the two seed 2 witnesses",
// Dec 17, 2026). Tests only; the night and what is read: tests/table.felt-witness.fixture.ts (its own checks run in
// every night here: the felt's money is the game's, no stack twice, a cue only on a take off the felt).
// WHAT IS HELD, the same on any line: each witness night on seed 2 is, stack for stack and tick for tick, the night
// of seed 1987. MEASURED on 7487d5beca: both are equal. WHY (READ): the witness night is night.first with no hand
// played for the player (the preset's autoplay is off), so no card is asked of him and nothing of the money waits on
// the cards; the five prices are pressed on the same ticks.
// THE SEED IS REALLY ANOTHER NIGHT: the game's view of the table just before the first press is not the same on the
// two seeds (the cards dealt).
// So the pins of tests/table.felt-witness.test.ts ("the ordinary pins") and, on the scratch trial, of
// tests/table.felt-witness-keep.test.ts are seed 2's pins too, by this equality; nothing is repinned here.
// NOT HELD: a night with the player's hands played on seed 2 (tests/table.intake.test.ts has seed 2 with autoplay),
// a third seed, a headset.
import { describe, expect, it, vi } from "vitest";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { witness } from "./table.felt-witness.fixture";

vi.setConfig({ testTimeout: 900_000 });

const viewBeforeThePresses = (seed: number): unknown => {
  const take = makeWorldTake({ preset: "night.first", seed, ticks: 3939 } as Parameters<typeof makeWorldTake>[0]);
  return JSON.parse(JSON.stringify((worldAt(take, 3939) as World).game.view));
};

describe("table.felt-witness on seed 2", () => {
  it("seed 2 is another night: the game's view before the first press differs from seed 1987's", () => {
    expect(viewBeforeThePresses(2)).not.toEqual(viewBeforeThePresses(1987));
  });
  it.each([["A", "extinguisher"], ["B", "clippers"]])("witness %s (%s last): the night of seed 2 is the night of seed 1987, tick for tick", async (_name, last) => {
    const two = await witness(last, 9000, 2);
    expect(two.prices[4]!.what).toBe(last);
    expect(two).toEqual(await witness(last, 9000));
  });
});

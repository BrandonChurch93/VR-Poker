// B1557 (2): Every cell of a blind sheet records the tick as read back from the page after the draw,
// and the harness fails when the read-back tick differs from the tick asked for.
import { describe, expect, it } from "vitest";

export interface BlindCellTickCheck {
  cell: string;
  askedTick: number;
  readBackTick: number;
}

export const assertBlindCellTicks = (cells: readonly BlindCellTickCheck[]): void => {
  for (const c of cells) {
    if (!Number.isFinite(c.askedTick) || !Number.isFinite(c.readBackTick)) {
      throw new Error(`blind sheet cell ${c.cell}: non-finite tick (asked=${c.askedTick}, readBack=${c.readBackTick})`);
    }
    if (c.readBackTick !== c.askedTick) {
      throw new Error(`blind sheet cell ${c.cell}: read-back tick ${c.readBackTick} differs from asked tick ${c.askedTick}`);
    }
  }
};

describe("B1557 (2): blind-sheet harness tick read-back guard", () => {
  it("passes when every cell's read-back tick equals its asked tick", () => {
    expect(() =>
      assertBlindCellTicks([
        { cell: "1", askedTick: 34, readBackTick: 34 },
        { cell: "2", askedTick: 44, readBackTick: 44 },
        { cell: "3", askedTick: 85, readBackTick: 85 },
        { cell: "4", askedTick: 125, readBackTick: 125 },
      ]),
    ).not.toThrow();
  });

  it("fails when the page's read-back tick differs from the tick asked for (e.g. Merge 21 asked 70, drew 34)", () => {
    expect(() =>
      assertBlindCellTicks([
        { cell: "1", askedTick: 70, readBackTick: 34 },
      ]),
    ).toThrow(/read-back tick 34 differs from asked tick 70/);
  });
});

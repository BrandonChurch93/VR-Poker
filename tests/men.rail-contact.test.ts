import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { PUSH_STEPS } from "../src/scenes/men/pushsteps";
import { TABLE } from "../src/scenes/table/layout";
import { sumOf, type NightMeasure, type StackRow } from "./men.reach.helpers";

it("a right rail sweep must take the exact upper and lower layers at 3 and 5 and release both at 16", () => {
  const clip = "vince.action.raise.2";
  expect(PUSH_STEPS[clip]).toEqual([[3, 16]]);
  const k = config.clock.tickHz / config.clock.puppetStepHz;
  const rows = Array.from({ length: 6 }, (_, nth) => ({
    id: "check." + nth, man: "Vince", action: "raise", kind: "raise", variant: 1, nth, of: 6,
    first: 100, since: 100, steps: "hand", padTouch: 0.017, movedBefore: 0,
    from: [-0.447, TABLE.feltY + TABLE.railRise + (5.5 - nth) * 0.006, 0.331],
    touch: 100 + (nth < 3 ? 3 : 5) * k, drawnAtTouch: clip + (nth < 3 ? "@3" : "@5"), letGo: 100 + 16 * k,
  } as StackRow));
  const wrong = (sample: StackRow[]) => sumOf("Vince", [{ rows: sample } as NightMeasure]).sum.notAtTouchStep;
  const change = (nth: number, patch: Partial<StackRow>) => rows.map(r => r.nth === nth ? { ...r, ...patch } : r);
  expect(wrong(rows)).toBe(0);
  expect(wrong(change(3, { drawnAtTouch: clip + "@4", touch: 100 + 4 * k }))).toBe(1);
  expect(wrong(rows.slice(0, 5))).toBeGreaterThan(0);
  expect(wrong(change(4, { from: rows[2]!.from }))).toBeGreaterThan(0);
  expect(wrong(change(0, { drawnAtTouch: clip + "@5" }))).toBeGreaterThan(0);
  expect(wrong(change(5, { movedBefore: 0.001 }))).toBeGreaterThan(0);
  expect(wrong(change(5, { letGo: 100 + 15 * k }))).toBeGreaterThan(0);
  expect(wrong(rows.map(r => ({ ...r, touch: 100 + 3 * k, drawnAtTouch: clip + "@3" })))).toBe(3);
  expect(wrong(rows.map(r => ({ ...r, from: [-0.447, r.from[1]!, -0.331] })))).toBe(3);
});

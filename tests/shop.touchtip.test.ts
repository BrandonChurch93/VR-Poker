// THE FINGERTIP THE SHOP'S TOUCH IS READ FROM (the lead's B1449, 3).
//
// src/shop/touch.ts read `handPoints(...).tips[1]` on every tick for each hand: the whole hand's chains made for one
// point. It now makes the index's chain alone (`indexTipOf`). Held here: the point is handPoints' own to the last
// bit, for both hands, over poses of every kind the game gives (curls and pinches from 0 to 1 and outside, wrists
// anywhere and turned any way), so a night's list is the same bytes.
import { describe, expect, it } from "vitest";
import type { FiveFingers, Pose } from "../src/core/world";
import { handPoints } from "../src/hands/skeleton";
import { indexTipOf } from "../src/shop/touch";

/** A small seeded generator (mulberry32), so the poses are the same on every run. */
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

describe("the index fingertip of the shop's touch is the hand's own (B1449, 3)", () => {
  it("20,000 poses of each hand: indexTipOf is handPoints(...).tips[1], every number the same bits", () => {
    const r = rng(1449);
    let differ = 0;
    let first = "";
    for (let i = 0; i < 20_000; i++) {
      const q = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1, r() * 2 - 1];
      const n = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
      // one pose in ten is not of unit length, one in ten has a curl or a pinch outside 0 to 1
      const unit = i % 10 === 3 ? 1 : n;
      const wrist: Pose = { p: [r() * 2 - 1, r() * 2, r() * 2 - 1], q: [q[0] / unit, q[1] / unit, q[2] / unit, q[3] / unit] };
      const wide = i % 10 === 7 ? 1.5 : 1;
      const pinch = r() * wide - (wide - 1) / 2;
      const curl = [r(), r(), r(), r(), r()].map((c) => c * wide - (wide - 1) / 2) as unknown as FiveFingers;
      for (const side of ["left", "right"] as const) {
        const a = indexTipOf(side, wrist, pinch, curl);
        const b = handPoints(side, wrist, pinch, curl).tips[1];
        const same = a.length === 3 && Object.is(a[0], b[0]) && Object.is(a[1], b[1]) && Object.is(a[2], b[2]);
        if (!same) { differ += 1; if (!first) first = `${side} pose ${i}: ${JSON.stringify(a)} against ${JSON.stringify(b)}`; }
      }
    }
    expect(differ, first).toBe(0);
  });

  it("the still hands, an open hand, a fist and a full pinch: the same point", () => {
    const wrist: Pose = { p: [0.1, 0.8, 0.3], q: [0, 0, 0, 1] };
    for (const [pinch, c] of [[0, 0], [0, 1], [1, 0], [1, 1], [0.5, 0.25]] as const) {
      const curl = [c, c, c, c, c] as unknown as FiveFingers;
      for (const side of ["left", "right"] as const) expect(indexTipOf(side, wrist, pinch, curl)).toEqual(handPoints(side, wrist, pinch, curl).tips[1]);
    }
  });
});

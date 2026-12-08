// THE LOOK'S WHOLE TURN KEPT INSIDE A BOUND BY A DIFFERENCE, NEVER BY A QUOTIENT (the lead's B2369 (2) and (3),
// Dec 7, 2026: "the difference between the bounded sum and the sum goes onto the two parts in shares that add to
// 1, and neither part moves by more than that difference"; "the same form in your keptIn of Vince's man.ts ... is
// yours: mend it the same way, row first").
//
// What it reads: `yawKeptIn` of src/scenes/men/lookhold.ts, the one function Vince's `keptIn`
// (src/scenes/vince/built/man.ts) lays the bound of a sip's first step with. No night, no file of a man.
// THE BARS, said here and not tuned toward: (1) the sum lands on the bounded sum (with the weight) to 1e-12 rad;
// (2) neither part moves further than the difference; (3) neither part moves against the difference; (4) where
// the two parts have one sign the result is the quotient's to 1e-12 rad (what stood before, so no number of a
// night moves there).
// NOT what it reads: the faces' own bound (src/faces/live.ts, the faces' owner's row tests/faces.b2369-yaw-bound);
// how often a sip's bound acts on opposed parts in a night (UNKNOWN: none was read on Dec 7).
//
// MEASURED before the mend, with the quotient in this function (rows 1 and 2 of this file, Dec 7, 2026): see the
// commit's message.
import { describe, expect, it } from "vitest";
import { yawKeptIn } from "../src/scenes/men/lookhold";

const RAD = Math.PI / 180;
const EPS = 1e-12;
const target = (total: number, held: { lo: number; hi: number; weight: number }): number =>
  total + (Math.min(Math.max(total, held.lo), held.hi) - total) * held.weight;

describe("the look's whole turn kept inside a bound: by a difference, never by a quotient", () => {
  it("the tick the fault was read on (seed 2, tick 33,339: parts +3.19 and -3.24 degrees, the edge at -0.346, weight 0.694): neither part moves further than the difference", () => {
    const held = { lo: -110.346 * RAD, hi: -0.346 * RAD, weight: 0.694 };
    const head = 3.19 * RAD, shoulders = -3.24 * RAD;
    const delta = target(head + shoulders, held) - (head + shoulders);
    const out = yawKeptIn(head, shoulders, held);
    console.log(`MEASURED the named tick: the difference ${(delta / RAD).toFixed(3)} degrees; head ${(head / RAD).toFixed(2)} -> ${(out.head / RAD).toFixed(2)}, shoulders ${(shoulders / RAD).toFixed(2)} -> ${(out.shoulders / RAD).toFixed(2)} degrees`);
    expect(out.head + out.shoulders).toBeCloseTo(target(head + shoulders, held), 12);
    expect(Math.abs(out.head - head), "the head's move").toBeLessThanOrEqual(Math.abs(delta) + EPS);
    expect(Math.abs(out.shoulders - shoulders), "the shoulders' move").toBeLessThanOrEqual(Math.abs(delta) + EPS);
  });

  it("every pair of parts from -40 to 40 degrees by half a degree, five bounds, three weights: the sum lands on the bounded sum, no part moves further than the difference or against it", () => {
    const bounds = [
      { lo: -110.346, hi: -0.346 },
      { lo: 0.4, hi: 110.4 },
      { lo: -55, hi: 55 },
      { lo: -20, hi: 5 },
      { lo: 12, hi: 30 },
    ];
    let read = 0, acted = 0, opposed = 0, most = 0, mostAt = "";
    const over: string[] = [];
    for (const b of bounds) {
      for (const weight of [0.25, 0.694, 1]) {
        const held = { lo: b.lo * RAD, hi: b.hi * RAD, weight };
        for (let h = -80; h <= 80; h++) {
          for (let s = -80; s <= 80; s++) {
            const head = h * 0.5 * RAD, shoulders = s * 0.5 * RAD;
            const total = head + shoulders;
            const delta = target(total, held) - total;
            const out = yawKeptIn(head, shoulders, held);
            read++;
            // On the bound's own edge the sum and the edge differ by a rounding of the last bit: such a pair is read
            // as inside, and neither part may move by more than 1e-12 rad there.
            if (Math.abs(delta) <= EPS) {
              if (Math.abs(out.head - head) > EPS || Math.abs(out.shoulders - shoulders) > EPS) over.push(`inside the bound and moved: head ${h * 0.5}, shoulders ${s * 0.5}`);
              continue;
            }
            acted++;
            if (head * shoulders < 0) opposed++;
            const dh = out.head - head, ds = out.shoulders - shoulders;
            const ratio = Math.max(Math.abs(dh), Math.abs(ds)) / Math.abs(delta);
            if (ratio > most) { most = ratio; mostAt = `head ${h * 0.5}, shoulders ${s * 0.5}, bound ${b.lo} to ${b.hi}, weight ${weight}`; }
            const bad =
              Math.abs(out.head + out.shoulders - (total + delta)) > EPS ||
              Math.abs(dh) > Math.abs(delta) + EPS ||
              Math.abs(ds) > Math.abs(delta) + EPS ||
              dh * delta < -EPS * EPS ||
              ds * delta < -EPS * EPS;
            if (bad && over.length < 12) over.push(`head ${h * 0.5} -> ${(out.head / RAD).toFixed(2)}, shoulders ${s * 0.5} -> ${(out.shoulders / RAD).toFixed(2)}, the difference ${(delta / RAD).toFixed(3)} (bound ${b.lo} to ${b.hi}, weight ${weight})`);
            else if (bad) over.push("");
          }
        }
      }
    }
    console.log(`MEASURED the grid: ${read} pairs read, the bound acted on ${acted} (${opposed} with the parts opposed); the largest move of a part ${most.toFixed(3)} times the difference (${mostAt}); pairs over a bar: ${over.length}${over.length ? `, the first: ${over.filter(Boolean).slice(0, 3).join("; ")}` : ""}`);
    expect(acted).toBeGreaterThan(10_000);
    expect(over.length, "pairs over a bar").toBe(0);
  });

  it("parts of one sign: what the quotient gave, to 1e-12 rad", () => {
    const held = { lo: -20 * RAD, hi: 5 * RAD, weight: 0.694 };
    let read = 0, most = 0;
    for (let h = 0; h <= 80; h++) {
      for (let s = 0; s <= 80; s++) {
        for (const sign of [1, -1]) {
          const head = sign * h * 0.5 * RAD, shoulders = sign * s * 0.5 * RAD;
          const total = head + shoulders;
          if (total >= held.lo && total <= held.hi) continue;
          const scale = target(total, held) / total;
          const out = yawKeptIn(head, shoulders, held);
          most = Math.max(most, Math.abs(out.head - head * scale), Math.abs(out.shoulders - shoulders * scale));
          read++;
        }
      }
    }
    console.log(`MEASURED parts of one sign: ${read} pairs, furthest from the quotient's ${most.toExponential(2)} rad`);
    expect(read).toBeGreaterThan(1_000);
    expect(most).toBeLessThanOrEqual(EPS);
  });
});

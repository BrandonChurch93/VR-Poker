// A MAN'S OWN EASE OF THE LOOK'S TURN BEFORE THE GRAB, WHERE HIS SHOULDERS ARE TURNED TO THE PLUS SIDE
// (src/scenes/men/sip.ts; the lead's B1632 (4) and B1651 (5): "yes to the ease for Vince alone, as a value by man,
// test first; Donnie's value and rows stay as they are").
//
// The cause it answers, MEASURED on Vince's film body with the look's point handed through heldLookPoint: from
// +20.0 degrees of the shoulders at rest half the look's turn is still on at step 9 of a whole sip (grab at 12),
// the shoulders stand at 7.61 degrees and carry the hand 60.2 mm across the glass's mouth while the clip already
// has it coming down; one point of the hand stood 9.8 mm inside the glass's hollow. With the turn off over the 8
// steps that end 2 steps before the grab the shoulders stand at 0.66 degrees there and the row read 0.
// The same ease on Donnie put his right wrist over 60 mm at +6.1 and beyond, so he has none.
//
// These rows hold the numbers and the shape of the share. The bodies' rows are the tool's
// (src/scenes/men/sipyaw.tool.ts, src/scenes/men/sipyaw.rows.json).
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import type { Face } from "../src/faces/types";
import type { Drawn } from "../src/scenes/men/drawn";
import {
  lookEased,
  lookOffAt,
  lookOffsAt,
  SIP_EASE_PLUS,
  SIP_EASE_PLUS_FULL_RAD,
  SIP_EASE_STEPS,
  sipShareAt,
  sipSharePlusAt,
  type SipRow,
} from "../src/scenes/men/sip";

const row: SipRow = { grab: 12, back: 30, steps: 46, top: 20, lowers: 24 };
const DEG = Math.PI / 180;

describe("the value by man (B1651 (5))", () => {
  it("Vince: over 8 steps that end 2 steps before the grab; Donnie: none, and the common ease stays 6 steps", () => {
    expect(SIP_EASE_PLUS.Vince).toEqual({ steps: 8, before: 2 });
    expect(SIP_EASE_PLUS.Donnie).toBeUndefined();
    expect(SIP_EASE_STEPS).toBe(6);
    expect(SIP_EASE_PLUS_FULL_RAD).toBeCloseTo(3 * DEG, 12);
  });
});

describe("the share on the plus side", () => {
  const ease = SIP_EASE_PLUS.Vince!;
  it("nil up to grab - 10, whole from grab - 2, never under the common share, never a jump over 1.5 / 8", () => {
    for (let s = 0; s <= row.grab - 10; s++) expect(sipSharePlusAt(row, s, ease)).toBe(0);
    for (let s = row.grab - 2; s <= row.back; s++) expect(sipSharePlusAt(row, s, ease)).toBe(1);
    expect(sipSharePlusAt(row, row.grab - 6, ease)).toBeCloseTo(0.5, 12);
    for (let s = 0; s < row.grab; s++) expect(sipSharePlusAt(row, s, ease)).toBeGreaterThanOrEqual(sipShareAt(row, s));
    for (let s = 1; s <= row.grab; s++) {
      const step = sipSharePlusAt(row, s, ease) - sipSharePlusAt(row, s - 1, ease);
      expect(step).toBeGreaterThanOrEqual(0);
      expect(step).toBeLessThanOrEqual(1.5 / 8 + 1e-9);
    }
  });
  it("after the grab it is the common share at every step (the easing back in is not changed)", () => {
    for (let s = row.grab; s < row.steps; s++) expect(sipSharePlusAt(row, s, ease)).toBe(sipShareAt(row, s));
  });
  it("a man with no value has the common share at every step", () => {
    for (let s = 0; s < row.steps; s++) expect(sipSharePlusAt(row, s, undefined)).toBe(sipShareAt(row, s));
  });
  it("a clip whose grab comes sooner eases over the steps it has", () => {
    const short: SipRow = { grab: 5, back: 27, steps: 34, top: 13, lowers: 20 };
    expect(sipSharePlusAt(short, 0, ease)).toBe(0);
    expect(sipSharePlusAt(short, 3, ease)).toBe(1);
    // a grab within 2 steps of the clip's start: the common share (no jump at the sip's first step)
    for (let s = 0; s < 6; s++) expect(sipSharePlusAt({ ...short, grab: 2 }, s, ease)).toBe(sipShareAt({ ...short, grab: 2 }, s));
  });
});

describe("the two shares for what is drawn", () => {
  const rows = new Map<string, SipRow>([["sip.1", row]]);
  const plays = (step: number): Drawn => ({ as: "PLAYS", name: "sip.1", step }) as Drawn;
  it("`off` is lookOffAt's own number; `plus` is the plus side's; without a value the two are the same", () => {
    for (let s = 0; s < row.steps; s++) {
      const both = lookOffsAt(rows, plays(s), SIP_EASE_PLUS.Vince);
      expect(both.off).toBe(lookOffAt(rows, plays(s)));
      expect(both.plus).toBe(sipSharePlusAt(row, s, SIP_EASE_PLUS.Vince));
      expect(lookOffsAt(rows, plays(s), undefined)).toEqual({ off: both.off, plus: both.off });
    }
  });
  it("through a going-over out of a sip each falls with the mix as lookOffAt's does", () => {
    const other = { as: "PLAYS", name: "fold.1", step: 3, from: plays(8), mix: 0.25 } as Drawn;
    const both = lookOffsAt(rows, other, SIP_EASE_PLUS.Vince);
    expect(both.off).toBe(lookOffAt(rows, other));
    expect(both.plus).toBeCloseTo(sipSharePlusAt(row, 8, SIP_EASE_PLUS.Vince) * 0.75, 12);
  });
});

describe("the face with the look's turn taken off by side", () => {
  const face = (yaw: number): Face => ({ head: { yaw: 0.4, pitch: -0.2, roll: 0.1 }, shoulders: { yaw } }) as unknown as Face;
  it("a plain number takes the same share off on both sides, as before", () => {
    for (const yaw of [-0.3, 0, 0.3]) {
      const got = lookEased(face(yaw), 0.25);
      expect(got.shoulders.yaw).toBeCloseTo(yaw * 0.75, 12);
      expect(got.head.pitch).toBeCloseTo(-0.2 * 0.75, 12);
    }
    const f = face(0.3);
    expect(lookEased(f, 0)).toBe(f);
    expect(lookEased(f, { off: 0, plus: 0 })).toBe(f);
  });
  it("at 0 and on the minus side it is `off`; from 3 degrees on the plus side it is `plus`; between it rises without a jump", () => {
    const both = { off: 0.2, plus: 0.8 };
    for (const yaw of [-20 * DEG, -0.01 * DEG, 0]) expect(lookEased(face(yaw), both).head.yaw).toBeCloseTo(0.4 * 0.8, 12);
    for (const yaw of [3 * DEG, 12 * DEG, 20 * DEG]) {
      const got = lookEased(face(yaw), both);
      expect(got.head.yaw).toBeCloseTo(0.4 * 0.2, 12);
      expect(got.shoulders.yaw).toBeCloseTo(yaw * 0.2, 12);
    }
    let was = lookEased(face(0), both).head.yaw;
    for (let i = 1; i <= 300; i++) {
      const now = lookEased(face((i / 100) * DEG), both).head.yaw;
      expect(now).toBeLessThanOrEqual(was + 1e-12);
      expect(was - now).toBeLessThan(0.4 * 0.6 * 0.016);
      was = now;
    }
  });
});

// THE CALL IN VINCE'S DRAWER, BY THE BODIES' ROWS (the lead's B1674 (2)). The file is the tool's reading of every sip
// whole and cut after each step at 15 asked turns of the look's shoulders (9 different yaws a man; 13 asked and 8
// yaws, 26 rows of his, until the lead's B2979 (2) added Vince's -17 and Donnie's 19), held to the tree by
// `npx tsx src/scenes/men/sipyaw.tool.ts --check`; this row reads the file and walks nothing. It fails on the men's
// drawer without the call of `lookOffsAt(sips, now, SIP_EASE_PLUS.Vince)`: film, +20.0 degrees, 8 reads in the hollow.
describe("Vince's hand against his standing glass at every turn of the look (src/scenes/men/sipyaw.rows.json)", () => {
  interface PartRead { reads: number; readsInWall: number; readsInHollow: number; deepestMm: number }
  interface YawRow { man: string; tier: string; yawAtRest: number; hand: PartRead }
  const file = JSON.parse(readFileSync(new URL("../src/scenes/men/sipyaw.rows.json", import.meta.url), "utf8")) as { insideMm: number; rows: YawRow[] };
  it("no point of his hand more than 2 mm inside the glass, its wall or its hollow, on either tier, from -20 to +20 degrees", () => {
    const his = file.rows.filter((r) => r.man === "Vince");
    expect(his.length).toBe(30);
    expect(file.insideMm).toBe(2);
    const reading = his.filter((r) => r.hand.readsInWall + r.hand.readsInHollow > 0 || r.hand.deepestMm > file.insideMm);
    expect(reading.map((r) => `${r.tier} ${r.yawAtRest}: ${r.hand.readsInWall} in the wall, ${r.hand.readsInHollow} in the hollow, deepest ${r.hand.deepestMm} mm`)).toEqual([]);
  });
});

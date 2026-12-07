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
  SIP_EASE_STEPS_OF,
  sipShareAt,
  sipSharePlusAt,
  type SipRow,
} from "../src/scenes/men/sip";

const row: SipRow = { grab: 12, back: 30, steps: 46, top: 20, lowers: 24 };
const DEG = Math.PI / 180;

describe("the value by man (B1651 (5))", () => {
  // Donnie had none up to Dec 6, 2026 (B1651 (5)); the lead's B1750 (1) of that day gives him his own, on his
  // longer sips: see the rows at the foot of this file.
  it("Vince: over 8 steps that end 2 steps before the grab; Donnie: over 8 that end 3 before it, and the same after the back; the common ease stays 6 steps", () => {
    expect(SIP_EASE_PLUS.Vince).toEqual({ steps: 8, before: 2 });
    expect(SIP_EASE_PLUS.Donnie).toEqual({ steps: 8, before: 3, after: 3 });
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
// whole and cut after each step at 13 turns of the look's shoulders, held to the tree by
// `npx tsx src/scenes/men/sipyaw.tool.ts --check`; this row reads the file and walks nothing. It fails on the men's
// drawer without the call of `lookOffsAt(sips, now, SIP_EASE_PLUS.Vince)`: film, +20.0 degrees, 8 reads in the hollow.
describe("Vince's hand against his standing glass at every turn of the look (src/scenes/men/sipyaw.rows.json)", () => {
  interface PartRead { reads: number; readsInWall: number; readsInHollow: number; deepestMm: number }
  interface YawRow { man: string; tier: string; yawAtRest: number; hand: PartRead }
  const file = JSON.parse(readFileSync(new URL("../src/scenes/men/sipyaw.rows.json", import.meta.url), "utf8")) as { insideMm: number; rows: YawRow[] };
  it("no point of his hand more than 2 mm inside the glass, its wall or its hollow, on either tier, from -20 to +20 degrees", () => {
    const his = file.rows.filter((r) => r.man === "Vince");
    expect(his.length).toBe(26);
    expect(file.insideMm).toBe(2);
    const reading = his.filter((r) => r.hand.readsInWall + r.hand.readsInHollow > 0 || r.hand.deepestMm > file.insideMm);
    expect(reading.map((r) => `${r.tier} ${r.yawAtRest}: ${r.hand.readsInWall} in the wall, ${r.hand.readsInHollow} in the hollow, deepest ${r.hand.deepestMm} mm`)).toEqual([]);
  });
});

// DONNIE'S OWN EASE OF THE LOOK'S TURN ON HIS LONGER SIPS (the lead's B1750 (1), Dec 6, 2026: "the turn is taken
// off over as many ticks as keep every step of the wrist at 40 mm or less, eased at both ends. Row first: 0 ticks
// over 60 mm"). MEASURED on his film body before it (dbefe066, the tool's rows): every step of his right wrist
// over 60 mm (124 at -20.0 degrees of the shoulders at rest, 58 at -16.0, 32 at +12.1, 102 at +15.9, 102 at +20.0;
// the longest 73.0 mm) stood on a step in which the look's shoulders turned: his sips grabbed at step 5 or 6, so
// the whole turn came off in 5 or 6 steps (up to 5.92 degrees a step) over a reach that itself went 47 mm a step.
// The mend is two as one. His three sips reach over 11 steps (pipeline/blender/donnie/actions.json: glass_off at
// 5, glass_way at 7, glass_grab at 11, the way home its mirror; sip.1 and sip.3 are 10 drawn steps longer, sip.2
// 12), the shortest reach that keeps 40 mm (the lead's B1780 (2); a reach of 10 read 44.7 mm at +15.9 and 49.4 mm
// at +20.0 while the shoulders turned). And the turn comes off over the steps the reach has: on the minus side
// over all 11 (SIP_EASE_STEPS_OF), on the plus side over the first 8, all off 3 steps before the grab, and after
// the back it stays off 3 steps and is put back over 8 (SIP_EASE_PLUS). Why the plus side ends sooner, MEASURED
// on both tiers on a reach of 10 steps: with the turn still on while the hand stands between glass_off and
// glass_way, points of the hand stood up to 14.1 mm inside his standing glass from +12.1 degrees on (36 reads in
// the wall and 36 in the hollow at +20.0).
// The rows of the file fail on dbefe066's: its far rows count steps over 60 mm and it has no `turning`.
// ON THE MERGE WITH THE RELEASES (55a1196b, Dec 7, 2026): the functions take the man's release before the count.
// Where a release is handed (his drawer hands SIP_RELEASE.Donnie; the lead's B706 (1), B2211 (2)) the steps after
// the back are the release's and neither the count nor `after` is read there. These rows read the functions with
// no release, as before.
describe("Donnie's own ease (B1750 (1))", () => {
  const his: SipRow = { grab: 11, back: 34, steps: 46, top: 20, lowers: 25 };
  const n = SIP_EASE_STEPS_OF.Donnie!;
  const plus = SIP_EASE_PLUS.Donnie!;
  it("a count over his clips' grab, so each clip eases over the steps it has; Vince has none", () => {
    expect(SIP_EASE_STEPS_OF.Donnie).toBe(16);
    expect(SIP_EASE_STEPS_OF.Vince).toBeUndefined();
  });
  it("the minus side: 0 at the sip's first step, whole from the grab to the back, 0 at its last, eased at both ends, no step over 1.5 / 11", () => {
    expect(sipShareAt(his, 0, undefined, n)).toBe(0);
    for (let s = his.grab; s <= his.back; s++) expect(sipShareAt(his, s, undefined, n)).toBe(1);
    expect(sipShareAt(his, his.steps - 1, undefined, n)).toBe(0);
    // 11 steps each way: the half stands between the 5th and the 6th
    expect(sipShareAt(his, 5, undefined, n) + sipShareAt(his, 6, undefined, n)).toBeCloseTo(1, 12);
    expect(sipShareAt(his, 5, undefined, n)).toBeLessThan(0.5);
    expect(sipShareAt(his, his.back + 5, undefined, n) + sipShareAt(his, his.back + 6, undefined, n)).toBeCloseTo(1, 12);
    expect(sipShareAt(his, his.back + 5, undefined, n)).toBeGreaterThan(0.5);
    for (let s = 1; s < his.steps; s++) expect(Math.abs(sipShareAt(his, s, undefined, n) - sipShareAt(his, s - 1, undefined, n))).toBeLessThanOrEqual(1.5 / 11 + 1e-9);
    // eased at both ends: the first and the last step of each taking-off are its smallest
    expect(sipShareAt(his, 1, undefined, n) - sipShareAt(his, 0, undefined, n)).toBeLessThan(0.03);
    expect(sipShareAt(his, his.grab, undefined, n) - sipShareAt(his, his.grab - 1, undefined, n)).toBeLessThan(0.03);
    // without the count the share is the common one
    for (let s = 0; s < his.steps; s++) expect(sipShareAt(his, s)).toBe(sipShareAt(his, s, undefined, SIP_EASE_STEPS));
  });
  it("the plus side: all off from 3 steps before the grab to 3 after the back, over 8 steps each way, eased at both ends, no step over 1.5 / 8", () => {
    expect(sipSharePlusAt(his, 0, plus, undefined, n)).toBe(0);
    for (let s = his.grab - 3; s <= his.back + 3; s++) expect(sipSharePlusAt(his, s, plus, undefined, n)).toBe(1);
    expect(sipSharePlusAt(his, 4, plus, undefined, n)).toBeCloseTo(0.5, 12);
    expect(sipSharePlusAt(his, his.back + 7, plus, undefined, n)).toBeCloseTo(0.5, 12);
    expect(sipSharePlusAt(his, his.steps - 1, plus, undefined, n)).toBe(0);
    for (let s = 1; s < his.steps; s++) expect(Math.abs(sipSharePlusAt(his, s, plus, undefined, n) - sipSharePlusAt(his, s - 1, plus, undefined, n))).toBeLessThanOrEqual(1.5 / 8 + 1e-9);
    expect(sipSharePlusAt(his, 1, plus, undefined, n) - sipSharePlusAt(his, 0, plus, undefined, n)).toBeLessThan(0.05);
    expect(sipSharePlusAt(his, his.grab - 3, plus, undefined, n) - sipSharePlusAt(his, his.grab - 4, plus, undefined, n)).toBeLessThan(0.05);
    // a clip with no room after the back for the 3 steps: the common share there
    const tight: SipRow = { ...his, steps: his.back + 3 };
    for (let s = his.back + 1; s < tight.steps; s++) expect(sipSharePlusAt(tight, s, plus, undefined, n)).toBe(sipShareAt(tight, s, undefined, n));
  });
  it("Vince's share after the grab is the common one, as before (he has no `after`)", () => {
    expect(SIP_EASE_PLUS.Vince!.after).toBeUndefined();
    for (let s = row.grab; s < row.steps; s++) expect(sipSharePlusAt(row, s, SIP_EASE_PLUS.Vince)).toBe(sipShareAt(row, s));
  });
  it("the two shares for what is drawn carry his count", () => {
    const rows = new Map<string, SipRow>([["sip.1", his]]);
    for (let s = 0; s < his.steps; s++) {
      const both = lookOffsAt(rows, { as: "PLAYS", name: "sip.1", step: s } as Drawn, plus, undefined, undefined, n);
      expect(both.off).toBe(sipShareAt(his, s, undefined, n));
      expect(both.plus).toBe(sipSharePlusAt(his, s, plus, undefined, n));
    }
  });
});

describe("Donnie at every turn of the look (src/scenes/men/sipyaw.rows.json)", () => {
  interface SideRead { stepsOver: number; longestMm: number; turning?: { stepsOver: number; longestMm: number } }
  interface PartRead { reads: number; readsInWall: number; readsInHollow: number; deepestMm: number }
  interface YawRow { man: string; tier: string; yawAtRest: number; R: SideRead; L: SideRead; hand: PartRead; forearmAndCuff: PartRead }
  const file = JSON.parse(readFileSync(new URL("../src/scenes/men/sipyaw.rows.json", import.meta.url), "utf8")) as { barMm: number; turnBarMm?: number; insideMm: number; rows: YawRow[] };
  const his = file.rows.filter((r) => r.man === "Donnie");
  it("no step of either wrist over 60 mm, on either tier, from -20 to +20 degrees, his sips whole and cut after every step", () => {
    expect(his.length).toBe(26);
    expect(file.barMm).toBe(60);
    const reading = his.filter((r) => r.R.stepsOver + r.L.stepsOver > 0);
    expect(reading.map((r) => `${r.tier} ${r.yawAtRest}: R ${r.R.stepsOver} steps (longest ${r.R.longestMm} mm), L ${r.L.stepsOver} steps (longest ${r.L.longestMm} mm)`)).toEqual([]);
  });
  it("no step of either wrist over 40 mm on a step in which the look's shoulders turn", () => {
    expect(file.turnBarMm).toBe(40);
    const reading = his.filter((r) => !r.R.turning || !r.L.turning || r.R.turning.stepsOver + r.L.turning.stepsOver > 0 || r.R.turning.longestMm > 40 || r.L.turning.longestMm > 40);
    expect(reading.map((r) => `${r.tier} ${r.yawAtRest}: R ${r.R.turning?.stepsOver} steps (longest ${r.R.turning?.longestMm} mm), L ${r.L.turning?.stepsOver} steps (longest ${r.L.turning?.longestMm} mm)`)).toEqual([]);
  });
  it("no point of his hand, his forearm or his cuff more than 2 mm inside his standing glass, its wall or its hollow", () => {
    expect(file.insideMm).toBe(2);
    const reading = his.filter((r) => r.hand.readsInWall + r.hand.readsInHollow + r.forearmAndCuff.readsInWall + r.forearmAndCuff.readsInHollow > 0 || r.hand.deepestMm > file.insideMm || r.forearmAndCuff.deepestMm > file.insideMm);
    expect(reading.map((r) => `${r.tier} ${r.yawAtRest}: hand ${r.hand.readsInWall} in the wall, ${r.hand.readsInHollow} in the hollow, deepest ${r.hand.deepestMm} mm; forearm and cuff ${r.forearmAndCuff.readsInWall} and ${r.forearmAndCuff.readsInHollow}, deepest ${r.forearmAndCuff.deepestMm} mm`)).toEqual([]);
  });
});

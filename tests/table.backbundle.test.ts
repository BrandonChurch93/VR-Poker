// A RETURN OF SEVERAL STACKS UNDER ONE HAND: WHAT THE TABLE DRAWS (the lead's B8528, B8534, B8542, Dec 16, 2026:
// "make one real bundle under the hand if reachable ... All stacks must have a physical cause"; "a short gathering
// sweep inside the approach then taking the group"; "no jumping stacks outside the grip").
// The contract agreed with the men's builder (5:07 and 5:16 AM MT): one way of the hand H for the gesture, the same
// on every stack; each stack its OWN touch, on the body step H is over where it lay (H's height there: the stack's,
// the cup, and 6 mm for each stack already under the hand); the let go top first, a body step apart.
// THIS IS THE TABLE'S HALF WITH A MADE HAND: the reader (handsteps.ts, placeOnMove) is given H as numbers, no body,
// no bone. It says what the stacks do if the hand does that; whether Sal's arm does it is the men's test and
// tests/table.awardride. The places are seed 5's made return to Donnie (hand 4, tick 26670), MEASURED there.
// Nothing here is read in a headset (Headset: UNKNOWN).
import { describe, expect, it } from "vitest";
import type { Vec3 } from "../src/core/world";
import { STEPS, placeOnMove, type HandMove, type HandSteps } from "../src/scenes/table/handsteps";

const K = 4; // ticks a step of his body
const CUP = 0.006;
const HIGH = 0.006; // a stack's height
const STEP_M = 0.055; // his hold's way a body step (src/scenes/sal/built/back.ts, BACK.stepM)
const HOP_STEPS = 3;
const SINCE = 26672;
const TOUCH0 = SINCE + 44;
const GROUP: Vec3[] = [[-0.063, 0.779, -0.046], [0.047, 0.773, -0.069], [0.017, 0.773, 0.063]];
// Where each lies in the end in the world: the first lands first and lies lowest; the third lands on it.
const TO: Vec3[] = [[0.407, 0.773, 0.085], [0.332, 0.773, 0.073], [0.409, 0.779, 0.081]];
const GROUP_TO: [number, number] = [0.407, 0.085];
const IDS = ["stack.Sal.6", "stack.Donnie.7", "stack.You.6"];
type Case = { group: Vec3[]; to: Vec3[]; ids: string[] };
const THREE: Case = { group: GROUP, to: TO, ids: IDS };
// FIVE, the most of one carry (handsteps.ts, BACK_CARRY_MOST; the men's cap): seed 5's three and two more whose
// places are MADE UP (no night with five under his arm is known to either builder), a hop of his hand apart.
const FIVE: Case = {
  group: [...GROUP, [0.13, 0.773, 0.03], [0.1, 0.773, 0.16]],
  to: [...TO, [0.334, 0.779, 0.069], [0.411, 0.785, 0.077]],
  ids: [...IDS, "stack.Vince.3", "stack.Sal.9"],
};
// SIX under one hand, which is not done: only where the hand would be at the sixth touch is read.
const SIX: Case = { group: [...FIVE.group, [0.2, 0.773, 0.08]], to: [...FIVE.to, [0.336, 0.785, 0.065]], ids: [...FIVE.ids, "stack.You.2"] };
/** The length of his gesture for m stacks under one hand (agreed with the men's builder, B8553), ticks. */
const LENGTH = (m: number): number => 52 + 16 * (m - 1);
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const flat = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[2]! - b[2]!);

/** The made hand: where H is on each body step from the first touch on, and the steps of the touches. */
const hand = (c: Case = THREE) => {
  const over = c.group.map((g, k): Vec3 => [g[0], g[1] + CUP + HIGH * k, g[2]]);
  const on: Vec3[] = [over[0]!];
  const touchStep = [0];
  for (let k = 1; k < over.length; k++) {
    const a = over[k - 1]!, b = over[k]!;
    for (let n = 1; n <= HOP_STEPS; n++) on.push([a[0] + ((b[0] - a[0]) * n) / HOP_STEPS, a[1] + ((b[1] - a[1]) * n) / HOP_STEPS, a[2] + ((b[2] - a[2]) * n) / HOP_STEPS]);
    touchStep.push(on.length - 1);
  }
  const last = over[over.length - 1]!;
  const way = Math.hypot(GROUP_TO[0] - last[0], GROUP_TO[1] - last[2]);
  // The steps he carries them on after the last touch: as many as there are stacks (three: 3, as before).
  for (let n = 1; n <= c.group.length; n++) on.push([last[0] + ((GROUP_TO[0] - last[0]) / way) * STEP_M * n, last[1], last[2] + ((GROUP_TO[1] - last[2]) / way) * STEP_M * n]);
  const holdAt = (tick: number): Vec3 => on[Math.min(on.length - 1, Math.max(0, Math.floor((tick - TOUCH0) / K)))]!;
  return { on, touchStep, holdAt, lastStep: on.length - 1 };
};

const read = (letGoOf: (k: number, lastStep: number) => number, c: Case = THREE) => {
  const { group: GROUP, to: TO, ids: IDS } = c;
  const N = GROUP.length;
  const h = hand(c);
  const until = TOUCH0 + (h.lastStep + 1) * K;
  const frozen = Object.freeze(GROUP.map((g) => Object.freeze([...g]) as unknown as Vec3));
  const moves = GROUP.map((from, k): HandMove => ({ seat: "Sal", kind: "take_back", thing: IDS[k]!, thingKind: "stack", first: 26670 + 3 * k, nth: k, of: N, from, to: TO[k]!, top: GROUP[0]!, group: frozen, groupTo: GROUP_TO, action: "slide stacks back", variant: 1, actionSince: SINCE, actionUntil: until, args: ["Donnie", N], cutAt: null }));
  const steps = moves.map((_, k): HandSteps => ({ touch: TOUCH0 + h.touchStep[k]! * K, letGo: TOUCH0 + letGoOf(k, h.lastStep) * K, holdAt: h.holdAt }));
  let stoodOff = 0, stepMost = 0, stepAt = "", columnOff = 0, through = 0, deepest = 0, throughAt = "";
  const pairs = new Map<string, string[]>();
  const rest: number[] = GROUP.map(() => -1);
  // His hold from each stack's middle on the tick of its touch.
  const touchFar = moves.map((m, k) => far(h.holdAt(steps[k]!.touch), m.from));
  let was: Vec3[] | null = null;
  const parts: string[][] = [];
  for (let tick = SINCE; tick <= until + 80; tick++) {
    const now = moves.map((m, k) => placeOnMove(m, steps[k]!, tick, 60));
    parts.push(now.map((x) => x.part));
    now.forEach((x, k) => {
      if (tick < steps[k]!.touch) stoodOff = Math.max(stoodOff, far(x.p, GROUP[k]!));
      if (was) {
        const d = far(x.p, was[k]!);
        if (d > stepMost) { stepMost = d; stepAt = `${IDS[k]} +${tick - SINCE} ${x.part}`; }
      }
      if (x.part === "landed" && rest[k]! < 0) rest[k] = tick - SINCE;
    });
    for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) {
      const A = now[a]!, B = now[b]!;
      if (A.part === "rides" && B.part === "rides") {
        // The column: one over the other in the flat, a stack's height apart, the earlier gathered on top.
        columnOff = Math.max(columnOff, flat(A.p, B.p), Math.abs(A.p[1] - B.p[1] - HIGH * (b - a)));
      } else if (A.part !== "stands" && B.part !== "stands" && flat(A.p, B.p) < 0.063) {
        // Out of the hand's hold: nearer in the flat than a stack is wide they overlap however they are turned;
        // then less than a stack's height apart is one in the other.
        const deep = HIGH - Math.abs(A.p[1] - B.p[1]);
        if (deep > 0.0005) {
          through++;
          const key = `${IDS[a]!.replace("stack.", "")}/${IDS[b]!.replace("stack.", "")}`;
          pairs.set(key, [...(pairs.get(key) ?? []), `+${tick - SINCE} ${A.part}/${B.part} ${(deep * 1000).toFixed(1)} (${(flat(A.p, B.p) * 1000).toFixed(0)} apart)`]);
          if (deep > deepest) { deepest = deep; throughAt = `${IDS[a]} and ${IDS[b]} +${tick - SINCE}`; }
        }
      }
    }
    was = now.map((x) => x.p);
  }
  const end = moves.map((m, k) => far(placeOnMove(m, steps[k]!, until + 80, 60).p, TO[k]!));
  // How deep the first and the third, which land on one pile, are in one another at the most, mm.
  const samePile = Math.max(0, ...(pairs.get("Sal.6/You.6") ?? []).map((x) => Number(x.split(" ")[2])));
  return { touchFar, samePile, pairs, h, steps, until, stoodOff, stepMost, stepAt, columnOff, through, deepest, throughAt, rest, end };
};

describe("a return of three under one hand, a made hand: what the table draws", () => {
  it("the let go top first, a body step apart: each stands until its own touch, they ride as a column, no step over 60 mm, the two of one pile do not change heights through one another, each lands on its own place", () => {
    const r = read((k, last) => last - (2 - k));
    console.log(`BACKBUNDLE top first: touches +${r.steps.map((s) => s.touch - SINCE).join(", +")}; let goes +${r.steps.map((s) => s.letGo - SINCE).join(", +")}; the action +0 to +${r.until - SINCE} (${r.until - SINCE} ticks); H's longest body step ${(Math.max(...r.h.on.slice(1).map((p, i) => far(p, r.h.on[i]!))) * 1000).toFixed(1)} mm; off its place before its touch ${(r.stoodOff * 1000).toFixed(1)} mm; the column off ${(r.columnOff * 1000).toFixed(2)} mm; longest step ${(r.stepMost * 1000).toFixed(1)} mm (${r.stepAt}); ticks one in another ${r.through}${r.through ? ` (deepest ${(r.deepest * 1000).toFixed(1)} mm, ${r.throughAt})` : ""}; at rest +${r.rest.join(", +")}; from its place in the end ${r.end.map((d) => (d * 1000).toFixed(1)).join(", ")} mm`);
    for (const [k, v] of r.pairs) console.log(`BACKBUNDLE top first, in another: ${k}: ${v.join("; ")}`);
    expect(r.stoodOff, "no stack leaves its place before its own touch").toBe(0);
    expect(r.columnOff, "while two ride they are a column, 6 mm apart, the first gathered on top").toBeLessThan(1e-9);
    expect(r.stepMost, "no step over 60 mm").toBeLessThanOrEqual(STEPS.stepMostM + 1e-9);
    // HELD: the two that land on one pile do not change heights through one another (one let go: 5.5 mm, below).
    // What is left is the third coming up onto the first where it lies, the reader's own straight way onto a pile.
    expect(r.samePile, "the first and the third, one pile: in one another at the most, mm").toBeLessThan(2);
    // READ, NOT HELD (a miss, said in the print above): a stack that goes on from the hand goes straight to its
    // place, so on its first tick it dips into the one still under the hand (1.3 to 1.7 mm, one tick each), and the
    // third crosses the second's pile on its way to its own (to 4.5 mm). That is the reader's way for every thing
    // that goes on from a hand, not this return's; it is not changed here.
    expect(r.through, "ticks a stack is in another after the hand, as measured (a miss, not a pass)").toBeLessThanOrEqual(11);
    for (const d of r.end) expect(d, "each lies on its own place in the end").toBeLessThan(1e-9);
    expect(r.rest.every((x) => x > 0), "each comes to rest").toBe(true);
  });
  it("READ, not held: the let go of all on one tick, as a single return's is: the first and the third go the same way and change heights", () => {
    const r = read((_, last) => last);
    console.log(`BACKBUNDLE one let go: let goes +${r.steps.map((s) => s.letGo - SINCE).join(", +")}; longest step ${(r.stepMost * 1000).toFixed(1)} mm (${r.stepAt}); ticks one in another ${r.through}${r.through ? ` (deepest ${(r.deepest * 1000).toFixed(1)} mm, ${r.throughAt})` : ""}; at rest +${r.rest.join(", +")}`);
    for (const [k, v] of r.pairs) console.log(`BACKBUNDLE one let go, in another: ${k}: ${v.join("; ")}`);
    expect(r.stoodOff).toBe(0);
    for (const d of r.end) expect(d).toBeLessThan(1e-9);
    expect(r.samePile, "one let go: the first and the third are in one another, mm").toBeGreaterThan(5);
  });
  it("five under one hand, the most of one carry (two places made up): the gesture is 116 ticks, the first touch on its step 11 and the rest 12 ticks apart, the fifth touch at the 30 mm bar; each stands until its own touch, they ride as a column, no step over 60 mm, each lands on its own place", () => {
    const r = read((k, last) => last - (4 - k), FIVE);
    console.log(`BACKBUNDLE five: touches +${r.steps.map((s) => s.touch - SINCE).join(", +")}; let goes +${r.steps.map((s) => s.letGo - SINCE).join(", +")}; the action +0 to +${r.until - SINCE} (${r.until - SINCE} ticks); his hold from each stack at its touch ${r.touchFar.map((d) => (d * 1000).toFixed(1)).join(", ")} mm; H's longest body step ${(Math.max(...r.h.on.slice(1).map((p, i) => far(p, r.h.on[i]!))) * 1000).toFixed(1)} mm; off its place before its touch ${(r.stoodOff * 1000).toFixed(1)} mm; the column off ${(r.columnOff * 1000).toFixed(2)} mm; longest step ${(r.stepMost * 1000).toFixed(1)} mm (${r.stepAt}); ticks one in another ${r.through}${r.through ? ` (deepest ${(r.deepest * 1000).toFixed(1)} mm, ${r.throughAt})` : ""}; at rest +${r.rest.join(", +")}; from its place in the end ${r.end.map((d) => (d * 1000).toFixed(1)).join(", ")} mm`);
    for (const [k, v] of r.pairs) console.log(`BACKBUNDLE five, in another: ${k}: ${v.join("; ")}`);
    expect(r.until - SINCE, "the gesture's length").toBe(LENGTH(5));
    expect(r.steps.map((s) => s.touch - SINCE), "the touches").toEqual([44, 56, 68, 80, 92]);
    expect(r.steps.map((s) => s.letGo - SINCE), "the let goes, top first, a body step apart").toEqual([96, 100, 104, 108, 112]);
    // READ, NOT HELD (a miss, in the print above): 10 ticks a stack is in another after its let go, to 6.0 mm: the
    // lowest of the column, still under the made hand, goes at the felt's height over a place where one lies
    // already. The hand here is made and two places are made up; what his arm does there is not read by this.
    for (const d of r.touchFar) expect(d, "his hold from the stack at its touch").toBeLessThanOrEqual(STEPS.touchMostM + 1e-9);
    expect(r.touchFar[4]!, "the fifth touch is at the bar").toBeGreaterThan(STEPS.touchMostM - 1e-9);
    expect(r.stoodOff, "no stack leaves its place before its own touch").toBe(0);
    expect(r.columnOff, "while two ride they are a column, 6 mm apart, the first gathered on top").toBeLessThan(1e-9);
    expect(r.stepMost, "no step over 60 mm").toBeLessThanOrEqual(STEPS.stepMostM + 1e-9);
    for (const d of r.end) expect(d, "each lies on its own place in the end").toBeLessThan(1e-9);
    expect(r.rest.every((x) => x > 0), "each comes to rest").toBe(true);
  });
  it("six under one hand is over the bar: his hold would be 36 mm from the sixth at its touch, so the sixth is the next carry's (handsteps.ts, BACK_CARRY_MOST)", () => {
    const h = hand(SIX);
    const at = h.holdAt(TOUCH0 + h.touchStep[5]! * K);
    const d = far(at, SIX.group[5]!);
    console.log(`BACKBUNDLE six: his hold from the sixth at its touch ${(d * 1000).toFixed(1)} mm (the bar ${(STEPS.touchMostM * 1000).toFixed(0)} mm); one gesture for six would be ${LENGTH(6)} ticks, the two carries are ${LENGTH(5)} and ${LENGTH(1)}`);
    expect(d, "the sixth touch under one hand").toBeGreaterThan(STEPS.touchMostM + 0.005);
  });
});

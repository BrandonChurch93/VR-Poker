// The lead's B2709 (1), Dec 7, 2026: a man may ask `befores` to keep a start for longer than 9 puppet steps.
//
// `befores` (src/scenes/sal/puppet/system.ts, `beforesAfterStart`) keeps a start for as long as the start over
// it began before its own mix was whole: the list goes down until a start that had run BEFORES_STEPS (9)
// puppet steps or more when the next one began. 9 is the stand-in's longest eased move at a cut, and Sal's
// drawer, which walks his cut sip home over more than that, reads the cut sip from `homing` instead.
//
// The built Vince and the built Donnie walk a cut sip home over more steps than 9, and their drawers read the
// cut sip from `befores` (the holds' builder, 11:53 AM MT: by his rule 57 puppet steps for Vince, 22 + 35, and
// 46 for Donnie, 15 + 31). With 9 the cut sip leaves the list at the first start that comes 9 steps or more
// after the start over it, and the drawer has nothing to walk home from.
//
// So a man's character may name the count: `beforesKeepSteps` (src/scenes/sal/puppet/character.ts), read in
// the one call of `beforesAfterStart` in the system. Left out, the count is BEFORES_STEPS, 9, as it was;
// Sal's character leaves it out. The two men's own files are the men's builder's to write (B2708); this row
// asks 57 of Vince's character and 46 of Donnie's itself, in a copy.
//
// The world alone, nothing drawn, every start by the system's own step (the man's inbox, as the game fills
// it): idle, a sip, the sip cut at its step 5 by "call the ante" (6 steps), the idle after that, and then a
// second start a gap of g puppet steps after that idle began.
//   Row 1. For the man that asks a count: at every gap under his count the cut sip is still in `befores`
//          after the second start; at his count it is gone. For Sal, as he is: under 9 it is there, at 9 and
//          from there on it is gone, and his character names no count.
//   Row 2. The most (BEFORES_MOST, 16) under the count of 57: the same cut, and then a start on every gap of
//          g puppet steps, for each g from 1 to 6 (the knocking of tests/scene.sal.befores-knocks starts Sal
//          every 4 to 28 ticks, 1 to 7 steps; the start asked for here lasts 6, and at 7 an idle of its own
//          would begin between two of them). No step throws, the list is never over 16, and the row reads
//          how many puppet steps after the cut the cut sip leaves the list. It reads; it sets no bar on that.
//
// WHY THE MOST STAYS 16 (the lead's B2743 and B2754, Dec 7, 2026). Row 2 reads that 15 starts in a row, each 3
// puppet steps or less after the one before, drop a cut sip before 57 steps (21 steps after the cut at a
// start on every step, 36 at every 2, 51 at every 3, 66 at every 4). COUNTED, a scratch count and not a row
// (the world alone, each man's starts read and the list his count would keep worked out with no most):
//   - the 1,000 ticks of the player's knocks (seed 1902) start Sal 51 times, Vince 3 times and Donnie once;
//   - the three nights (seeds 2, 1987, 3; the list read): Vince at 57, the longest list 11, 11 and 9; Donnie
//     at 46: 13, 15 and 21. Over 16 only for Donnie on seed 3, at 7 of his 621 starts (ticks 51,936; 82,424;
//     82,436; 82,520; 82,676; 82,760; 88,636), where the most lets 1 to 5 starts go, each of them ended 383
//     puppet steps or more before. Without the list read: Vince 11, 15, 11; Donnie 13, 13, 16;
//   - a cut sip under its count's steps old among the starts the most lets go: 0, for both men, in the
//     knocking and in all three nights; the most starts in a row each 3 steps or less after the last: 1.
// 21 is the least that would keep every start of those nights. No cut sip is dropped, so 16 stands.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type Inputs } from "../src/core/world";
import { DONNIE } from "../src/scenes/donnie/character";
import { SAL } from "../src/scenes/sal/character";
import type { Character } from "../src/scenes/sal/puppet/character";
import { BEFORES_MOST, BEFORES_STEPS, makeManSystem } from "../src/scenes/sal/puppet/system";
import { VINCE } from "../src/scenes/vince/character";

type Start = { action: string; since: number };
type Slice = { action: string; actionSince: number; actionUntil: number; cut: boolean; inbox: unknown[]; befores: Start[] };

const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
/** The step of idle the sip begins on, the step of the sip it is cut on, and the action that cuts it. */
const SIP_AT = 16;
const CUT_STEP = 5;
const CUTTER = "call the ante";
/** The man's character with the count asked of it (a copy; null: the character as it is). */
const asking = (ch: Character, steps: number | null): Character => (steps === null ? ch : (Object.assign({}, ch, { beforesKeepSteps: steps }) as Character));

/**
 * One walk: the cut sip, the idle after its cutter, and then `gapOf(n)` gives the gap in puppet steps from
 * the start before to the n-th start after that idle (null: no more). What is read after each of those starts.
 */
const walk = (ch: Character, gapOf: (n: number) => number | null) => {
  const ctx: Ctx = { config, clock: clockNumbers(config), random: createRandom(7) };
  const world = emptyWorld(config, 7);
  // He picks no business of his own, so that every start of the walk is one this row asked for.
  const sys = makeManSystem(ch, { places: false, businessMayBegin: () => false });
  sys.init?.(world, ctx);
  const s = (world.men as unknown as Record<string, Slice>)[ch.name]!;
  const must = (action: string): void => void s.inbox.push({ action, args: [], must: true });
  const starts: { action: string; since: number; cut: boolean; befores: Start[] }[] = [];
  let last = -1;
  let sip: Start | null = null;
  let cutAt = -1;
  let nextAt = -1;
  let n = 0;
  let longest = 0;
  let threw: string | null = null;
  /** After each asked start: whether the cut sip is still in the list. */
  const after: { n: number; since: number; kept: boolean; length: number }[] = [];
  let tick = 0;
  for (; tick < 4000; tick++) {
    if (tick === SIP_AT * k) must("sip");
    if (tick === (SIP_AT + CUT_STEP) * k) must(CUTTER);
    if (tick === nextAt) must(CUTTER);
    try {
      sys.step?.(world, {} as Inputs, tick, ctx);
    } catch (error) {
      threw = `tick ${tick}: ${error instanceof Error ? error.message : String(error)}`;
      break;
    }
    longest = Math.max(longest, s.befores.length);
    if (s.actionSince === last) continue;
    last = s.actionSince;
    starts.push({ action: s.action, since: s.actionSince, cut: s.cut, befores: s.befores.map((b) => ({ action: b.action, since: b.since })) });
    if (s.action === "sip" && !sip) sip = { action: "sip", since: s.actionSince };
    else if (sip && cutAt < 0) cutAt = s.actionSince;
    const asked = n > 0 && s.action === CUTTER;
    if (asked) after.push({ n, since: s.actionSince, kept: s.befores.some((b) => b.action === "sip" && b.since === sip!.since), length: s.befores.length });
    // The idle after the cutter, and each asked start from there on: the next one is asked for `gap` steps on.
    if ((n === 0 && cutAt >= 0 && s.action === "idle") || asked) {
      n += 1;
      const gap = gapOf(n);
      if (gap === null) break;
      // The inbox is read on the puppet step after the tick it is filled on: one step before the start.
      nextAt = s.actionSince + (gap - 1) * k;
    }
  }
  return { starts, sip, cutAt, after, longest, threw };
};

describe("befores keeps a start for as long as the man's character asks (B2709 (1))", () => {
  it("a second start at every gap: the cut sip stays in befores under the man's count and goes at it; Sal names no count and his goes at 9", () => {
    const men: { ch: Character; ask: number | null; count: number }[] = [
      { ch: VINCE, ask: 57, count: 57 },
      { ch: DONNIE, ask: 46, count: 46 },
      { ch: SAL, ask: null, count: BEFORES_STEPS },
    ];
    expect((SAL as { beforesKeepSteps?: number }).beforesKeepSteps, "Sal's character names no count").toBeUndefined();
    const lines: string[] = [];
    const wrong: string[] = [];
    for (const { ch, ask, count } of men) {
      let keptTo = 0;
      let goneFrom = -1;
      let walks = 0;
      for (let g = 1; g <= count + 3; g++) {
        const w = walk(asking(ch, ask), (n) => (n === 1 ? g : null));
        walks += 1;
        expect(w.threw, `${ch.name}, gap ${g}: no step throws`).toBeNull();
        expect(w.sip, `${ch.name}, gap ${g}: the sip began`).not.toBeNull();
        // The walk is the one the header says: idle, sip, the cutter (the sip cut at its step 5), idle, the second start.
        expect(w.starts.map((st) => st.action), `${ch.name}, gap ${g}: the starts of the walk`).toEqual(["idle", "sip", CUTTER, "idle", CUTTER]);
        expect(w.starts[2]!.cut, `${ch.name}, gap ${g}: the sip is cut`).toBe(true);
        expect((w.starts[2]!.since - w.starts[1]!.since) / k, `${ch.name}, gap ${g}: the sip's step it is cut on`).toBe(CUT_STEP);
        expect((w.starts[3]!.since - w.starts[2]!.since) / k, `${ch.name}, gap ${g}: the cutter's steps, under 9`).toBeLessThan(BEFORES_STEPS);
        expect((w.starts[4]!.since - w.starts[3]!.since) / k, `${ch.name}, gap ${g}: the gap asked for`).toBe(g);
        const kept = w.after[0]!.kept;
        if (kept) keptTo = Math.max(keptTo, g);
        else if (goneFrom < 0) goneFrom = g;
        if (kept !== g < count) wrong.push(`${ch.name} gap ${g}: the cut sip is ${kept ? "kept" : "gone"} (list of ${w.after[0]!.length})`);
      }
      lines.push(`${ch.name} (${ask === null ? "names no count" : `asks ${ask}`}): ${walks} walks, the cut sip kept at every gap to ${keptTo} puppet steps, gone from ${goneFrom}`);
    }
    console.log(`MEASURED befores after a second start, the gap from 1 puppet step up: ${lines.join("; ")}; ${wrong.length} gaps of ${men.reduce((a, m) => a + m.count + 3, 0)} not as the count says${wrong.length ? ` (the first: ${wrong[0]})` : ""}`);
    expect(wrong, "at every gap under the man's count the cut sip is in befores, and from his count on it is gone").toEqual([]);
  });

  it(`a start on every gap of 1 to 6 puppet steps after the cut, the man asking 57: no step throws and befores is never over ${BEFORES_MOST}`, () => {
    const lines: string[] = [];
    for (let g = 1; g <= 6; g++) {
      const w = walk(asking(VINCE, 57), (n) => (n <= 40 ? g : null));
      expect(w.threw, `gap ${g}: no step throws`).toBeNull();
      expect(w.longest, `gap ${g}: befores is never over its most`).toBeLessThanOrEqual(BEFORES_MOST);
      expect(w.after.length, `gap ${g}: the 40 starts asked for began`).toBe(40);
      expect(w.starts.slice(4).every((st) => st.action === CUTTER), `gap ${g}: no start between two of those asked for`).toBe(true);
      const gone = w.after.find((a) => !a.kept);
      lines.push(`gap ${g}: longest list ${w.longest}, the cut sip ${gone ? `gone at start ${gone.n} after the idle, ${(gone.since - w.cutAt) / k} puppet steps after the cut` : "kept through all 40 starts"}`);
    }
    console.log(`MEASURED befores under a start on every gap, Vince's character asking 57 (the most ${BEFORES_MOST}): ${lines.join("; ")}`);
  });
});

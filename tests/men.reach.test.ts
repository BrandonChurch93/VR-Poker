// THE REACH AND THE GIVER OF VINCE AND DONNIE (the lead's B795 (1), Dec 5, 2026), on THE PAGE'S nights: the
// sound's list is read before every night here (tests/men.reach.helpers.ts; the lead's B810 (2)).
//
// The bars, each on three whole nights (night.first, seeds 2, 1987, 3) and on Sal's B720 set (hand.whole,
// seeds 2, 5, 9), on both tiers, for every stack of theirs on an ante, a bet, a call or a raise:
//   1. at the touch the nearest pad of the drawn right hand is within 30 mm of the stack it takes;
//   2. from the touch to the let go the stack stays within 30 mm of the hold (the giver's, and the nearest
//      drawn pad);
//   3. no elbow's or wrist's joint under the felt's top inside the rail while the hand has a stack;
//   4. at the let go the stack's first step alone is no longer than its last step in the hand;
//   and with them: no stack goes more than 60 mm in a tick; none is drawn elsewhere before the touch; the
//   body draws the giver's clip, on the touch's step, at the touch.
// What is not a bar here and is printed: how far a stack goes alone; pierces at other times of a push clip
// (the clip's own pose where no stack is on its move); stacks with no steps (his action at the move was
// another: a top up).
import { describe, expect, it } from "vitest";
import { gamePresets } from "../src/capture/presets";
import { clockNumbers, config } from "../src/core/config";
import { PUSH_KINDS, PUSH_STEPS, REACH, TOP, pairOf, sharesAt } from "../src/scenes/men/reach";
import { CLIP_STEPS as DONNIE_STEPS, playedFor as donniePlayedFor } from "../src/scenes/donnie/built/played";
import { STEPS, handStepsOf, type HandMove } from "../src/scenes/table/handsteps";
import { moneySpots } from "../src/scenes/table/layout";
import { CLIP_STEPS as VINCE_STEPS, playedFor as vincePlayedFor } from "../src/scenes/vince/built/played";
import { MEN, evenStepM, measureNight, seatMen, sumOf, type NightMeasure, type Tier } from "./men.reach.helpers";

const clock = clockNumbers(config);
const k = Math.round(clock.tickHz / clock.puppetStepHz);

describe("the push clips' rows", () => {
  it("every push clip of both files has its touch and its let go, in order and inside the clip", () => {
    const all: Record<string, number> = { ...VINCE_STEPS, ...DONNIE_STEPS };
    const pushes = Object.keys(all).filter((n) => /\.action\.(push-a-bet|call|raise)\.\d+$/.test(n));
    expect(pushes.length).toBeGreaterThanOrEqual(18);
    for (const name of pushes) {
      const row = PUSH_STEPS[name];
      expect(row, name).toBeDefined();
      let last = -1;
      for (const [touch, letGo] of row!) {
        expect(touch, name).toBeGreaterThan(last);
        expect(letGo, name).toBeGreaterThan(touch);
        expect(letGo, name).toBeLessThan(all[name]!);
        last = letGo;
      }
    }
    for (const name of Object.keys(PUSH_STEPS)) expect(all[name], name).toBeDefined();
  });

  it("the shares: nought before the ease, whole from the first touch to the last let go, the way to the money whole at a touch and nought at a let go", () => {
    for (const [name, pairs] of Object.entries(PUSH_STEPS)) {
      const steps = { ...VINCE_STEPS, ...DONNIE_STEPS }[name]!;
      const track = { steps, pairs };
      for (const [touch, letGo] of pairs) {
        expect(sharesAt(track, touch).to, name).toBe(1);
        expect(sharesAt(track, letGo).to, name).toBe(0);
        for (let s = touch; s <= letGo; s++) expect(sharesAt(track, s).abs, name).toBe(1);
      }
      expect(sharesAt(track, Math.max(0, pairs[0]![0] - REACH.easeSteps)).abs, name).toBe(0);
    }
    expect(pairOf(0, 1, 2)).toBe(0);
    expect(pairOf(2, 4, 2)).toBe(1);
    expect(pairOf(3, 4, 1)).toBe(0);
    expect(REACH.shoveM).toBeLessThanOrEqual(STEPS.stepMostM);
    expect(REACH.shoveM).toBeGreaterThanOrEqual(STEPS.goFirstStepM);
  });
});

/** The bar's own number (the lead's B843 (2)): no wrist moves more than this in one tick, metres. */
const BAR_M = 0.06;

// What the whole nights' row read of the action's first tick, kept for the row after it (the lead's B3307 (3) (a)):
// by tier, each man's pushes whose first share is drawn a tick after the action's first tick, by seed.
const FIRST_TICK_LATER = new Map<string, Record<string, { later: number[]; unstamped: number[]; reaches: number[] }>>();
const hold = (tier: Tier, nights: readonly NightMeasure[], label: string, whole: boolean): void => {
  // Said first, held to after: a bar that is not kept still leaves every number in the log.
  const lines: string[] = [`${label}, ${tier}, list read: ${nights.map((n) => `seed ${n.seed} ${n.over ? "over" : "not over"} at tick ${n.endTick}`).join("; ")}`];
  const sums = MEN.map((who) => ({ who, ...sumOf(who, nights) }));
  for (const s of sums) lines.push(...s.lines);
  const inHand = nights.flatMap((n) => n.piercesInHand);
  const other = nights.flatMap((n) => n.piercesElse);
  const count = (f: (n: NightMeasure) => number): number => nights.reduce((a, n) => a + f(n), 0);
  lines.push(`pierces while the hand has a stack ${inHand.length} of ${count((n) => n.inHand)} drawings; at other times of a push clip ${other.length} of ${count((n) => n.drawings - n.inHand)}${other.length ? `: ${other.slice(0, 4).join(" | ")}` : ""}`);
  for (const who of MEN) lines.push(`${who}: drawings with a pad's point under the felt while the hand has a stack ${count((n) => n.padsUnder[who])}; the wrist's longest step in a tick through push clips ${(Math.max(...nights.map((n) => n.wristStepMostM[who])) * 1000).toFixed(1)} mm`);
  // B843 (2): the hand's way in to its stacks, paced from where the wrist was.
  const mm = (x: number): string => (x * 1000).toFixed(1);
  const ways = MEN.map((who) => {
    const all = nights.flatMap((n) => n.wayIn[who].ways).filter((w) => w.steps > 0);
    const own = all.filter((w) => !w.foreign);
    // The touch is the clip's step: a way longer than 60 mm times its steps cannot be gone in steps of 60.
    const soon = own.filter((w) => evenStepM(w) > BAR_M);
    const longest = all.reduce((a, b) => (b.mostM > a.mostM ? b : a), all[0]!);
    const bySoon = new Map<string, number>();
    for (const w of soon) bySoon.set(w.clip, (bySoon.get(w.clip) ?? 0) + 1);
    lines.push(
      `${who}: ways in to the first touch ${all.length}, wrist steps ${all.reduce((a, w) => a + w.steps, 0)}, over 60 mm ${all.reduce((a, w) => a + w.over60, 0)}; longest step ${all.length ? `${mm(longest.mostM)} mm (${longest.at})` : "none"}; ` +
        `ways whose stacks carry another action than his (no reach yet, B843 (3)) ${all.length - own.length}, their steps over 60 mm ${all.filter((w) => w.foreign).reduce((a, w) => a + w.over60, 0)}; ` +
        `ways too long for the clip's steps to its touch at 60 mm a step ${soon.length}${soon.length ? ` (${[...bySoon].map(([c, n]) => `${c} ${n}`).join(", ")}; the longest even step ${mm(Math.max(...soon.map((w) => evenStepM(w))))} mm; their stacks stand ${(Math.min(...soon.map((w) => w.highestM)) * 1000).toFixed(0)} to ${(Math.max(...soon.map((w) => w.highestM)) * 1000).toFixed(0)} mm over the felt), their steps over 60 mm ${soon.reduce((a, w) => a + w.over60, 0)}` : ""}; ` +
        `the furthest a step is over its way's even step ${mm(Math.max(0, ...own.map((w) => w.mostM - evenStepM(w))))} mm; first steps not seen ${nights.reduce((a, n) => a + n.wayIn[who].unseen, 0)}`,
    );
    return { who, all, own };
  });
  lines.push(`no steps, by the table's count: ${JSON.stringify(nights.map((n) => n.noSteps))}`);
  console.log(lines.join("\n"));

  if (whole) for (const n of nights) expect(n.over, `seed ${n.seed}`).toBe(true);
  for (const { who, sum } of sums) {
    expect(sum.seen, `${who}: stacks seen at the touch`).toBeGreaterThan(0);
    expect(sum.touchNotSeen, `${who}: a touch not seen`).toBe(0);
    expect(sum.padTouchMost * 1000, `${who}: nearest pad at the touch, mm`).toBeLessThanOrEqual(30);
    expect(sum.holdTouchMost * 1000, `${who}: the giver's hold at the touch, mm`).toBeLessThanOrEqual(STEPS.touchMostM * 1000);
    expect(sum.padMost * 1000, `${who}: nearest pad from the touch to the let go, mm`).toBeLessThanOrEqual(30);
    expect(sum.holdMost * 1000, `${who}: the giver's hold from the touch to the let go, mm`).toBeLessThanOrEqual(30);
    expect(sum.over60, `${who}: stacks with a step over 60 mm in a tick`).toBe(0);
    expect(sum.movedBefore, `${who}: stacks drawn elsewhere before the touch`).toBe(0);
    expect(sum.notAtTouchStep, `${who}: the body not on the touch's step at the touch`).toBe(0);
    expect(sum.jumps, `${who}: stacks whose first step alone is longer than their last step in the hand`).toBe(0);
    // A stack with no steps: only where his action at the move was not a push (he was topping up).
    for (const r of sum.none) expect(["top up", ""], `${who}: no steps for a ${r.kind} at tick ${r.first} of seed ${r.seed}, his action ${r.action}`).toContain(r.action);
    expect(count((n) => n.padsUnder[who]), `${who}: pads under the felt while the hand has a stack`).toBe(0);
  }
  // The lead's B843 (2): no wrist moves more than 60 mm in one tick. Here: on the hand's way in to its stacks,
  // which the reach paces. Every way in is gone in even steps (no step more than 2 mm over the way's length by
  // its steps), and no step is over 60 mm unless the even step itself is (the way is too long for the steps the
  // clip has to its touch: the clip's, said in the log by clip, not the reach's). A way whose stacks carry
  // another action than his has no reach yet (B843 (3)) and is counted in the log.
  for (const { who, all, own } of ways) {
    expect(all.length, `${who}: ways in seen`).toBeGreaterThan(0);
    expect(count((n) => n.wayIn[who].unseen), `${who}: first steps of a way in not seen`).toBe(0);
    for (const w of own) expect(w.mostM, `${who}: the longest wrist step of the way in at ${w.at}, its even step ${mm(evenStepM(w))} mm`).toBeLessThanOrEqual(Math.max(BAR_M, evenStepM(w) + 0.002));
  }
  // THE ACTION'S FIRST TICK (the lead's B3063 (3) and B3103, Dec 7, 2026; the wrist's builder's reading: the right
  // hold's first share was drawn one tick after the action's first whole step, 20 to 50 mm on a tick between two
  // steps of the body). The bar, said here and not tuned toward: on every push whose stacks already carry the
  // table's stamp of the move on the action's first tick, the reach's share on that tick is the share of the tick
  // after (the same step of the clip): 0 drawn later. SEEN FAILING FIRST without the hunk in reach.ts `onMove`
  // (the numbers are in the commit). The pushes with no stamp on their first tick (the game says the move on
  // that very tick, and the table's stamp is not readable before the draw) are printed and hold no bar here:
  // they keep the one-tick hold until the table's order of steps gives the stamp a tick sooner (the lead's B3021 (3)).
  // THE ROW OF THOSE PUSHES (the lead's B3307 (3) (a), Dec 8, 2026: "a row red first in tests/men.reach: on every push
  // the first share is drawn on the action's first tick, printed by seed") is the row after the whole nights' row.
  // It was marked expected-fail by name while the cause stood. THE CAUSE, MEASURED then by a probe on three nights
  // (not in the tree): on every one of those pushes the table's stamp said `mvFirst` = the action's first tick, and
  // it was written by the table's step OF that tick. The engine stepped "things" (the table) before "game" and
  // "men" (src/core/world.ts, SYSTEM_ORDER), so the table showed a move of the game one step after the game said
  // it, and the men's step of the game's own tick had already laid the action for the next tick: where that next
  // tick was a whole step of his body (1 push in 4), the world drawn on the action's first tick carried no stamp
  // yet, and the way's first share was drawn on the tick after, between two steps of his body.
  // THE MEND IS THE TABLE'S BUILDER'S (his ec77ab23, under agent/blender-table 1c03c4dd: "a man's push is shown on
  // the game's own tick", a second system of the table in the game's slot after the game). READ BY ME on the merge
  // of this line with 1c03c4dd, Dec 8, 2026, 5:14 AM MT, three whole nights, both
  // tiers the same: a tick later on 0, 0, 0 of Vince's 27, 52, 49 pushes and 0, 0, 0 of Donnie's 39, 73, 62 by seed
  // (before: 9, 11, 14 and 8, 17, 13); no stamp on the first tick in 0, 0, 0 for both. So the two count rows are
  // pinned at 0 and the two marks are struck (the lead's B3491 (3), B3576 (2)).
  for (const who of MEN) {
    const f = nights.map((n) => n.firstTick[who]);
    const sum = (g: (x: (typeof f)[number]) => number): number => f.reduce((a, x) => a + g(x), 0);
    console.log(`THE FIRST TICK ${who}, ${label}, ${tier}: pushes with stacks of their own ${sum((x) => x.reaches)} (${f.map((x) => x.reaches).join(", ")} by seed); the stamp lies on the action's first tick in ${sum((x) => x.stamped)} (${f.map((x) => x.stamped).join(", ")}), the first share drawn a tick later in ${sum((x) => x.stampedLater)} of them; no stamp on the first tick in ${sum((x) => x.unstamped)} (${f.map((x) => x.unstamped).join(", ")}), the first share a tick later in ${sum((x) => x.unstampedLater)} of them, PRINTED, NO BAR${f.some((x) => x.first.length) ? `; the first: ${f.flatMap((x) => x.first).slice(0, 4).join(" | ")}` : ""}`);
    if (whole) expect(sum((x) => x.stamped), `${who}: pushes whose stacks carry the stamp on the action's first tick`).toBeGreaterThan(0);
    if (whole) {
      const kept = FIRST_TICK_LATER.get(tier) ?? {};
      kept[who] = { later: f.map((x) => x.stampedLater + x.unstampedLater), unstamped: f.map((x) => x.unstamped), reaches: f.map((x) => x.reaches) };
      FIRST_TICK_LATER.set(tier, kept);
    }
    expect(sum((x) => x.stampedLater), `${who}: pushes whose stamp lies on the action's first tick and whose first share is drawn a tick later; the first: ${f.flatMap((x) => x.first).slice(0, 4).join(" | ")}`).toBe(0);
  }
  expect(inHand, "pierces while the hand has a stack").toEqual([]);
  // The lead's B853 (2): 0 drawings of a push clip with a wrist or an elbow under the felt, with a stack or without.
  expect(other, "a wrist or an elbow under the felt at other times of a push clip").toEqual([]);
};

describe("Vince's and Donnie's hands are at the stacks they put in the pot (B795 (1))", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: three whole nights of the page (night.first, seeds 2, 1987, 3)`, async () => {
      const seated = await seatMen(tier);
      try {
        const nights: NightMeasure[] = [];
        for (const seed of [2, 1987, 3]) nights.push(await measureNight(seated, "night.first", seed));
        hold(tier, nights, "three whole nights", true);
      } finally {
        seated.leave();
      }
    }, 900_000);

    it(`${tier}: the first tick's read of the three whole nights is made, and its counts are the ones the row below says (Vince 0, 0, 0; Donnie 0, 0, 0; before the table's ec77ab23: Vince 9, 11, 14; Donnie 8, 17, 13)`, () => {
      const kept = FIRST_TICK_LATER.get(tier);
      expect(kept, "the whole nights' row above is read first").toBeDefined();
      expect(MEN.map((who) => `${who} ${kept![who]!.later.join(", ")}`).join("; ")).toBe("Vince 0, 0, 0; Donnie 0, 0, 0");
      // Every one of them is a push with no stamp of the table on the action's first tick, and every such push is one of them.
      for (const who of MEN) expect(kept![who]!.unstamped.join(", "), `${who}: pushes with no stamp on the first tick, by seed`).toBe(kept![who]!.later.join(", "));
    });

    it(`${tier}: on every push of the three whole nights the way's first share is drawn on the action's first tick (B3307 (3); it was NOT MET until the table's ec77ab23 showed a man's push on the game's own tick: a tick later on 9, 11, 14 of Vince's pushes and 8, 17, 13 of Donnie's by seed)`, () => {
      const kept = FIRST_TICK_LATER.get(tier);
      expect(kept, "the whole nights' row above is read first").toBeDefined();
      const said = MEN.map((who) => `${who} ${kept![who]!.later.join(", ")} of ${kept![who]!.reaches.join(", ")}`).join("; ");
      console.log(`THE FIRST TICK, ${tier}, three whole nights, pushes whose first share is drawn a tick after the action's first tick, by seed (2, 1987, 3): ${said}`);
      expect(MEN.map((who) => `${who} ${kept![who]!.later.join(", ")}`).join("; ")).toBe(MEN.map((who) => `${who} 0, 0, 0`).join("; "));
    });

    it(`${tier}: Sal's B720 set (hand.whole, seeds 2, 5, 9), and the giver asked twice answers the same`, async () => {
      const seated = await seatMen(tier);
      try {
        const nights: NightMeasure[] = [];
        for (const seed of [2, 5, 9]) nights.push(await measureNight(seated, "hand.whole", seed, Math.round(gamePresets["hand.whole"].seconds * clock.tickHz)));
        hold(tier, nights, "hand.whole", false);
        // Earlier dialogue can move the entire call. Check the same single-stack
        // call, its timing relative to the action, its climb and its destination.
        const hand = nights.find(n => n.seed === 5)!;
        const call = hand.rows.filter(r => r.man === "Donnie" && r.kind === "call" && r.of === 1);
        expect(call).toHaveLength(1);
        const paid = call[0]!;
        expect(paid).toMatchObject({
          action: "call", variant: 1, id: "stack.Donnie.13",
          first: paid.since - 1, touch: paid.since + 16, letGo: paid.since + 40,
          landed: true, prev: [0.03457, 0.755, 0.05918],
        });
        expect(paid.firstAlone).toBeCloseTo(tier === "rough" ? 0.057529357 : 0.057532223, 7);
        expect(paid.lastIn).toBeGreaterThanOrEqual(paid.firstAlone);
        for (const n of nights) expect(n.wristStepMostM.Donnie).toBeLessThanOrEqual(REACH.stepMostM);
        // Replay the old last held distance against this same free stride.
        const old = tier === "rough" ? 0.050143561 : 0.050134270;
        const slow = { ...paid, lastIn: old, lastMoveIn: old };
        expect(sumOf("Donnie", [{ ...hand, rows: [slow] }]).sum).toMatchObject({ jumps: 1, jumpsOverLastMove: 1 });
        // The giver reads the move alone: the same move asked again, and after other moves, gives the same.
        for (const who of MEN) {
          const spot = moneySpots(who).stacks[0]!.at;
          const move: HandMove = { seat: who, kind: "bet", thing: "stack.test.1", thingKind: "stack", first: 1000, nth: 0, of: 1, from: [spot[0], 0.743, spot[1]], to: [0, 0.745, 0], action: "push a bet", variant: 0, actionSince: 1000, cutAt: null };
          expect(PUSH_KINDS.has(move.kind)).toBe(true);
          const a = seated.reach[who].giver(move)!;
          const b = seated.reach[who].giver({ ...move })!;
          expect(a).not.toBeNull();
          expect(handStepsOf(move)).not.toBeNull();
          expect(a.touch).toBe(b.touch);
          expect(a.letGo).toBe(b.letGo);
          expect((a.touch - move.actionSince) % k).toBe(0);
          for (let t = a.touch; t <= a.letGo; t++) expect(a.holdAt(t)).toEqual(b.holdAt(t));
          expect(seated.reach[who].giver({ ...move, kind: "top_up" as never })).toBeNull();
          expect(seated.reach[who].giver({ ...move, seat: "Sal" })).toBeNull();
        }
        // The lead's B890 (3), rule (a): where the highest stack of the move lies too far for the clip's steps
        // to its first touch at 60 mm a tick, the touch comes later by the steps the way needs, the same count
        // for the giver (the move's `top`) and the body (the stamps' TOP); the hold is the same, that many
        // steps later; with no `top` nothing is late.
        const lateLines: string[] = [];
        for (const who of MEN) {
          const reach = seated.reach[who];
          const spot = moneySpots(who).stacks[0]!.at;
          // A stack pulled out for the push stands in the air at his hand's place (src/scenes/table/money.ts): 200 mm over the felt.
          const high: [number, number, number] = [who === "Vince" ? -0.499 : 0.497, 0.94, 0];
          for (const clip of reach.clips) {
            const [touchStep, letGoStep] = PUSH_STEPS[clip]![0]!;
            expect(reach.lateOf(clip, null), clip).toMatchObject({ late: 0, first: touchStep });
            const low = reach.lateOf(clip, [spot[0], 0.743, spot[1]])!;
            const far = reach.lateOf(clip, high)!;
            for (const row of [low, far]) expect(row.late, clip).toBe(Math.max(0, Math.ceil((row.wayM + REACH.startM) / BAR_M - 1e-9) - (touchStep + 1)));
            lateLines.push(`${clip}: first touch on step ${touchStep}, the last ${far.tail} steps stand; a stack on the felt: way ${(low.wayM * 1000).toFixed(1)} mm, late ${low.late}; a stack 200 mm up at his hand's place: way ${(far.wayM * 1000).toFixed(1)} mm, late ${far.late}`);
            // Whatever the count: the steps that are not drawn at the performance's end are steps the hand stands on.
            expect(far.late, `${clip}: late steps against the steps the hand stands at its end`).toBeLessThanOrEqual(far.tail);
            // The clip's step by the performance's: never back, the touch's step on the late touch, and from there that many steps behind.
            const late = Math.max(1, far.late);
            let before = 0;
            for (let st = 0; st < 40; st++) {
              const c = reach.clipStepOf(clip, st, late);
              expect(c, clip).toBeGreaterThanOrEqual(before);
              expect(c - before, clip).toBeLessThanOrEqual(1);
              before = c;
              if (st >= touchStep + late) expect(c, clip).toBe(st - late);
              expect(reach.clipStepOf(clip, st, 0), clip).toBe(st);
            }
            // The body: posed on that step when the stamps carry the highest stack's place, and as it was when they do not.
            const stamp = { mvSeat: who, mvKind: "bet", mvFirst: 1000, mvNth: 0, mvOf: 1, mvFx: high[0], mvFy: high[1], mvFz: high[2], mvSince: 1000 };
            const state = { actionSince: 1000 } as never;
            for (const st of [0, 1, touchStep, touchStep + far.late, touchStep + far.late + 1, letGoStep + far.late]) {
              const now = { name: clip, step: st, as: "PLAYS" };
              expect(reach.drawnOf({ things: { list: [{ data: stamp }] } } as never, state, now), clip).toBe(now);
              expect(reach.drawnOf({ things: { list: [{ data: { ...stamp, [TOP[0]]: high[0], [TOP[1]]: high[1], [TOP[2]]: high[2] } }] } } as never, state, now).step, clip).toBe(reach.clipStepOf(clip, st, far.late));
            }
            // The giver: the touch and the let go that many steps later, the hold the same on each of them.
            const action = clip.includes(".push-a-bet.") ? "push a bet" : clip.includes(".call.") ? "call" : "raise";
            const playedFor = who === "Vince" ? vincePlayedFor : donniePlayedFor;
            const names = (seated.men[who] as unknown as { names: ReadonlySet<string> }).names;
            const variant = [0, 1, 2, 3, 4, 5].find((v) => playedFor(action, v, names).name === clip);
            expect(variant, `${clip}: a variant of "${action}" that plays it`).toBeDefined();
            const move: HandMove = { seat: who, kind: "bet", thing: "stack.test.2", thingKind: "stack", first: 1000, nth: 0, of: 1, from: high, to: [0, 0.745, 0], action, variant: variant!, actionSince: 1000, cutAt: null };
            const plain = reach.giver(move)!;
            const later = reach.giver({ ...move, top: high } as HandMove)!;
            expect(plain, clip).not.toBeNull();
            expect(later, clip).not.toBeNull();
            expect(plain.touch, clip).toBe(1000 + touchStep * k);
            expect(later.touch, clip).toBe(1000 + (touchStep + far.late) * k);
            expect(later.letGo, clip).toBe(plain.letGo + far.late * k);
            for (let t = plain.touch; t <= plain.letGo; t++) expect(later.holdAt(t + far.late * k), clip).toEqual(plain.holdAt(t));
          }
        }
        console.log(`rule (a), ${tier}: the count of late steps by clip\n${lateLines.join("\n")}`);
      } finally {
        seated.leave();
      }
    }, 900_000);
  }
});

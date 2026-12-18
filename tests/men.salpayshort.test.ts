// SAL'S PAYMENT WHOSE CLIP LETS GO AFTER HIS ACTION ENDS (the lead's B10930, Dec 17, 2026: "Track both give and
// draw to the SAME actual performance window... Restore synchronization only for the cut-short ante/bet/call
// shapes, not a global retime... control normal/long actions").
//
// PROPOSED by sal2, private; the lead owns its approval and where it is listed.
//
// MEASURED before (a12ee0750a, night.first, seed 3, three givers): his ante of 81696 is 52 ticks long and plays
// push-a-bet.2, whose clip lets go on step 17 (+68); his call of 73056 is 52 ticks long and plays call.3 (step
// 14, +56). His giver said the clip's let go, the table cut the move on his action's last tick, and the stack
// left his hand in the middle of the carry and went on alone.
//
// THE STAGE: his giver alone (src/scenes/sal/built/handsteps.ts, makeSalHandStepsGiver, of the tracks baked from
// the built body of each tier on his seat), asked moves made by hand: one stack, his action's first tick 1000,
// the action's end said on the move. No night is stepped: a giver reads the move alone.
//
// WHAT IS HELD
//   cut short (push-a-bet.2 as an ante and as a bet, call.3 as a call, 52 ticks): the let go is a whole step of
//     his body inside the action, the touch is the clip's own tick (+20) and place, the carry goes along the
//     way the clip carries by in an action long enough for it (every tick of it within 1 mm of that way, the
//     let go a place on it), and no four ticks of the carry go over four of the carry's own pace (./pay.ts,
//     PAY.carryPerTickM: 44 mm, the headroom under the 60 mm bound on a four-tick wrist step).
//     The stack goes by ticks while his hand stands on his body's whole steps: on no tick is the stack's place
//     further ahead of the place his hand stands at than the table's 30 mm at the hand less the cup under his
//     fingers (STEPS.touchMostM, PAY.cupM).
//   controls: the same clips in an action long enough, and the clips that fit (push-a-bet.1, .3, call.1, call.2,
//     raise.1, .2, .3 in their own lengths): the ticks the clip's own steps give, as before. A raise is not of
//     the lead's word: raise.3 in 52 ticks keeps the clip's let go (+56), the table's to cut as before.
import { beforeAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { bakeSalHoldTracks, makeSalHandStepsGiver } from "../src/scenes/sal/built/handsteps";
import { seatSal } from "../src/scenes/sal/built/man";
import { PAY } from "../src/scenes/sal/built/pay";
import { playedFor } from "../src/scenes/sal/built/played";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { STEPS, type HandMove, type HandSteps, type StepsGiver } from "../src/scenes/table/handsteps";

const TIERS = ["rough", "film"] as const;
type Tier = (typeof TIERS)[number];
const S = 1000;
const K = Math.max(1, Math.round(config.clock.tickHz / config.clock.puppetStepHz));
const FROM: Vec3 = [-0.2608, 0.809, -0.2829];
const TO: Vec3 = [0.065, 0.753, -0.0515];
const mm = (m: number): string => (m * 1000).toFixed(1);
const far = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/**
 * How far `p` is from the way `long` carries by, and how far along it, 0 to 1. The way is read as its holds from
 * its touch to its let go joined straight, `sub` of them to a tick. Joined tick to tick (`sub` 1) the join goes
 * straight across the way's corners, which stand on no tick of a carry ./pay.ts shares by distance: that much of
 * the reading is the join's and not the carry's. Joined 16 to a tick the join's share is 256 times less.
 */
const offWay = (p: Vec3, long: HandSteps, sub = 1): { off: number; along: number } => {
  let best = Infinity, at = 0, gone = 0, total = 0;
  const n = (long.letGo - long.touch) * sub;
  for (let i = 0; i < n; i++) total += far(long.holdAt(long.touch + i / sub), long.holdAt(long.touch + (i + 1) / sub));
  for (let i = 0; i < n; i++) {
    const a = long.holdAt(long.touch + i / sub), b = long.holdAt(long.touch + (i + 1) / sub);
    const len = far(a, b);
    const u = len > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1]) + (p[2] - a[2]) * (b[2] - a[2])) / (len * len))) : 0;
    const d = far(p, [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1]), a[2] + u * (b[2] - a[2])]);
    if (d < best) { best = d; at = total > 0 ? (gone + u * len) / total : 0; }
    gone += len;
  }
  return { off: best, along: at };
};

/** A print of every hold an answer gives from +0 to +120, to 1 nm: the same print before and after a change is the same answer. */
const holdsHash = (h: HandSteps): string => {
  let x = 0x811c9dc5;
  for (let t = S; t <= S + 120; t++) for (const v of h.holdAt(t)) for (const ch of Math.round(v * 1e9).toString()) { x ^= ch.charCodeAt(0); x = Math.imul(x, 0x01000193) >>> 0; }
  return x.toString(16).padStart(8, "0");
};

const givers = new Map<Tier, { giver: StepsGiver; names: Set<string> }>();
beforeAll(async () => {
  for (const tier of TIERS) {
    if (!builtOnDisk(tier)) continue;
    const man = await joinFromDisk(tier);
    seatSal(man, config);
    const tracks = bakeSalHoldTracks(man);
    givers.set(tier, { giver: makeSalHandStepsGiver(tracks, config), names: new Set(tracks.keys()) });
    man.dispose();
  }
}, 240_000);

/** His giver's answer to one stack of `kind` by `action` playing `clip`, in an action of `span` ticks (absent: the move does not say its end). */
const ask = (tier: Tier, kind: "ante" | "bet" | "call" | "raise", action: string, clip: string, span?: number): HandSteps => {
  const g = givers.get(tier)!;
  let variant = -1;
  for (let v = 0; v < 8 && variant < 0; v++) if (playedFor(action, v, g.names).name === clip) variant = v;
  expect(variant, `${tier}: a variant of "${action}" that plays ${clip}`).toBeGreaterThanOrEqual(0);
  const move = { seat: "Sal", kind, thing: "stack.Test.1", thingKind: "stack", first: S, nth: 0, of: 1, from: FROM, to: TO, top: FROM, action, variant, actionSince: S, cutAt: null, ...(span === undefined ? {} : { actionUntil: S + span }) } as unknown as HandMove;
  const steps = g.giver(move);
  expect(steps, `${tier} ${clip} in ${span ?? "no said"} ticks: an answer`).not.toBeNull();
  return steps!;
};

const SHORT = [
  { kind: "ante", action: "ante", clip: "sal.action.push-a-bet.2", own: 68 },
  { kind: "bet", action: "push a bet", clip: "sal.action.push-a-bet.2", own: 68 },
  { kind: "call", action: "call", clip: "sal.action.call.3", own: 56 },
] as const;
const FIT = [
  { kind: "ante", action: "ante", clip: "sal.action.push-a-bet.1", span: 52, touch: 20, letGo: 52 },
  { kind: "ante", action: "ante", clip: "sal.action.push-a-bet.3", span: 52, touch: 20, letGo: 48 },
  { kind: "call", action: "call", clip: "sal.action.call.1", span: 52, touch: 20, letGo: 44 },
  { kind: "call", action: "call", clip: "sal.action.call.2", span: 52, touch: 41, letGo: 52 },
  { kind: "raise", action: "raise", clip: "sal.action.raise.1", span: 56, touch: 20, letGo: 52 },
  { kind: "raise", action: "raise", clip: "sal.action.raise.2", span: 56, touch: 20, letGo: 44 },
  // raise.3's toss is on +56, the tick a raise of 56 ticks ends (the lead's B11141, R-b): with the end said his hand
  // leaves the stack on the action's last tick, +55; with no end said the clip's own tick stands.
  { kind: "raise", action: "raise", clip: "sal.action.raise.3", span: 56, touch: 20, letGo: 56, said: 55 },
  { kind: "raise", action: "raise", clip: "sal.action.raise.3", span: 52, touch: 20, letGo: 56 },
  // The game's 24-tick call (seed 9, tick 60000: "call" ends +24, "puff his cigar" follows): the reach takes 20 ticks,
  // one whole step is left and nothing can be carried in it, so this is left as it was. An open item, not a repair.
  { kind: "call", action: "call", clip: "sal.action.call.3", span: 24, touch: 20, letGo: 56 },
] as const;

describe.skipIf(!TIERS.every((t) => builtOnDisk(t)))("Sal's payment whose clip lets go after his action ends is given inside the action (B10930)", () => {
  for (const tier of TIERS) {
    for (const c of SHORT) {
      it(`${tier} ${c.kind} by ${c.clip} in 52 ticks: touch +20, the let go a whole step inside the action, at the clip's own place`, () => {
        const short = ask(tier, c.kind, c.action, c.clip, 52);
        const long = ask(tier, c.kind, c.action, c.clip, c.own + 2 * K);
        let most = 0, mostAt = 0;
        for (let t = short.touch + K; t <= short.letGo; t += K) {
          const d = far(short.holdAt(t), short.holdAt(t - K));
          if (d > most) { most = d; mostAt = t; }
        }
        let offMost = 0;
        let offTick = 0;
        for (let t = short.touch; t <= short.letGo; t++) {
          offMost = Math.max(offMost, offWay(short.holdAt(t), long, 16).off);
          offTick = Math.max(offTick, offWay(short.holdAt(t), long).off);
        }
        // The stack goes by ticks and his hand stands on his body's whole steps: how far the stack's place is ahead of the place his hand stands at.
        let lead = 0, leadAt = 0;
        for (let t = short.touch; t <= short.letGo; t++) {
          const d = far(short.holdAt(t), short.holdAt(S + Math.floor((t - S) / K) * K));
          if (d > lead) { lead = d; leadAt = t; }
        }
        const end = offWay(short.holdAt(short.letGo), long);
        console.log(`PAYSHORT ${tier} ${c.kind} ${c.clip} in 52: touch +${short.touch - S} let go +${short.letGo - S}; in ${c.own + 2 * K}: touch +${long.touch - S} let go +${long.letGo - S}; the let go is ${(end.along * 100).toFixed(1)}% along the clip's way, ${mm(far(short.holdAt(short.letGo), long.holdAt(long.letGo)))} mm from the clip's own let go, ${mm(short.holdAt(short.letGo)[1] - FROM[1])} mm over where the stack lay; the carry off that way most ${(offMost * 1000).toFixed(3)} mm with the way joined 16 to a tick (${mm(offTick)} mm with it joined tick to tick, across its corners); the carry's longest four ticks ${mm(most)} mm (+${mostAt - S}); hold over the stack's place at the touch ${mm(far(short.holdAt(short.touch), FROM))} mm; the stack ahead of his hand's whole step most ${mm(lead)} mm (+${leadAt - S}); his body's clip step at the let go ${(short.letGo - S) / K} of the clip's ${(long.letGo - S) / K} (NOT brought into the window: ./played.ts is as it was)`);
        expect(short.touch - S, "the touch").toBe(20);
        expect(long.touch - S, "the touch in the long action").toBe(20);
        expect(long.letGo - S, "the let go in the long action: the clip's own").toBe(c.own);
        expect(short.letGo, "the let go is inside the action").toBeLessThan(S + 52);
        expect((short.letGo - S) % K, "the let go is a whole step of his body").toBe(0);
        expect(short.letGo, "the let go is his action's last whole step").toBeGreaterThan(S + 52 - 1 - K);
        // 1 mm, kept. MEASURED with the way joined tick to tick: 3.2 and 2.3 mm on a carry that stands on the way's
        // own corners, 1.4 and 1.0 mm on an earlier answer; that reading is printed, and it is the join's (above).
        expect(offMost, "the carry is on the clip's own way").toBeLessThan(0.001);
        expect(far(short.holdAt(short.touch), long.holdAt(long.touch)), "the place of the touch is the clip's own").toBeLessThan(1e-9);
        expect(far(short.holdAt(short.touch), FROM), "the hold is at the stack at the touch").toBeLessThanOrEqual(STEPS.touchMostM);
        expect(most, `the carry's longest four ticks, at +${mostAt - S}`).toBeLessThanOrEqual(K * PAY.carryPerTickM + 1e-9);
        expect(most, `the carry's longest four ticks, at +${mostAt - S}`).toBeLessThanOrEqual(STEPS.stepMostM);
        expect(lead + PAY.cupM, `the stack ahead of his hand's whole step and the cup under his fingers, at +${leadAt - S}`).toBeLessThanOrEqual(STEPS.touchMostM + 1e-9);
      });
    }
    it(`${tier} controls: the clips that fit their action keep the clip's own ticks`, () => {
      for (const c of FIT) {
        const s = ask(tier, c.kind, c.action, c.clip, c.span);
        const bare = ask(tier, c.kind, c.action, c.clip);
        console.log(`PAYFIT ${tier} ${c.kind} ${c.clip} in ${c.span}: touch +${s.touch - S} let go +${s.letGo - S}; with no end said: touch +${bare.touch - S} let go +${bare.letGo - S}; holds of +0 to +120, to 1 nm: ${holdsHash(s)} (no end said: ${holdsHash(bare)})`);
        expect([s.touch - S, s.letGo - S], `${c.clip} in ${c.span}`).toEqual([c.touch, "said" in c ? c.said : c.letGo]);
        expect([bare.touch - S, bare.letGo - S], `${c.clip} with no end said`).toEqual([c.touch, c.letGo]);
        for (let t = s.touch - K; t <= Math.max(s.letGo, bare.letGo) + K; t++) expect(far(s.holdAt(t), bare.holdAt(t)), `${c.clip} tick +${t - S}: the hold with and without the end said`).toBeLessThan(1e-12);
        if ("said" in c) expect(holdsHash(s), `${c.clip} in ${c.span}: the holds of +0 to +120 with and without the end said`).toBe(holdsHash(bare));
      }
      for (const c of SHORT) {
        const bare = ask(tier, c.kind, c.action, c.clip);
        expect([bare.touch - S, bare.letGo - S], `${c.clip} with no end said`).toEqual([20, c.own]);
      }
    });
  }
});

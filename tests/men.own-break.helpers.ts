// B9055. Independent evidence for the one extra touch of a mixed raise.
// Read the poses actually drawn; no list of acceptable extra steps.
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { moneySpots, TABLE } from "../src/scenes/table/layout";
import { kindOf } from "../src/scenes/table/kinds";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import type { StackRow } from "./men.reach.helpers";

const k = config.clock.tickHz / config.clock.puppetStepHz;
const height = kindOf("stack").size[1];
const r = kindOf("roll").size[1] / 2;
const distance = (a: readonly number[], b: readonly number[]) =>
  Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

export const observeBreak = (w: World, man: "Vince" | "Donnie", first: number, since: number, step: number, clip: string, pads: number[][]) => {
  const list = w.things.list;
  const pieces = list.filter(o => o.data.mvSeat === man && o.data.mvFirst === first).map(o => {
    const d = o.data, draw = drawnOnMove(w, o, w.tick);
    const on = stepsOnMove(list, o);
    const pos = [...(draw?.p ?? o.p)];
    return {
      id: o.id, kind: o.kind, owner: o.owner, spot: d.spot, pile: d.pile, move: d.mvKind,
      nth: Number(d.mvNth), of: Number(d.mvOf), fromHand: d.mvFromHand === true,
      stamp: d.mvOwn, lying: d.mvOwnLying, source: [Number(d.mvOwnX), Number(d.mvOwnY), Number(d.mvOwnZ)],
      from: [Number(d.mvFx), Number(d.mvFy), Number(d.mvFz)],
      action: d.mvAction, variant: d.mvVariant, since: d.mvSince, away: o.where === "away",
      visible: o.where !== "away" && (draw ? !draw.hidden : o.where !== "man"),
      part: draw?.part, pos, touch: on?.steps.touch, release: on?.steps.letGo,
      hand: !!on && !on.alone && on.move.cutAt === null,
      pad: Math.min(...pads.map(p => distance(pos, p))),
    };
  });
  return { man, first, since, tick: w.tick, step, clip, pieces };
};
export type ExchangeFrame = ReturnType<typeof observeBreak>;

export const validBreak = (paid: readonly StackRow[], frames: readonly ExchangeFrame[]): boolean => {
  if (!paid.length || !frames.length) return false;
  const { since, man, first: stamp } = paid[0]!;
  // B9529: Donnie's call of one stack out of his own roll, none of his lying (B9404; night.first seed 2, since
  // 41524). The same exchange as his bet's, read as strictly: the roll his hand's on step 2 and away on step 3,
  // the five stacks touched on step 3 in one column over where it lay, the four of change let go on step 8, the
  // paid one on step 12. Every other shape is read as it was.
  const call = man === "Donnie" && paid[0]!.kind === "call";
  // His bet of one stack out of his roll, none of his lying (night.first seed 1987, since 32316): the call's
  // exchange on the bet's own clip, the paid one let go on the bet's step 13.
  // Vince's ante of one stack out of his roll, none of his lying (night.first seed 1, since 24196): the raise's
  // exchange on vince.action.push-a-bet.2 (variant 1), every tick the clip's 2 late steps later (rule (a): the
  // way from his home to his roll), the clip's steps as the raise's; the paid one let go on the clip's step 15.
  // His call of one stack the same (night.first seed 5, since 48176), on vince.action.call.2 (variant 1).
  const vcall = man === "Vince" && paid[0]!.kind === "call";
  // His call of four stacks out of his roll, none of his lying (the lead's B10922 and B10936; night.first seed 22):
  // the call of one's exchange on the same clip and steps, the four lowest of the five the pot's in one column,
  // the fifth his change, let go on the step the four of change are.
  const vfour = vcall && paid[0]!.of === 4;
  const ante = vcall || man === "Vince" && paid[0]!.kind === "ante";
  const none = ante || call || man === "Donnie" && paid[0]!.kind === "bet" && paid[0]!.of === 1;
  // Donnie's raise of three stacks, one of his lying (night.first seed 9, since 24764, the break on 24762): on
  // donnie.action.raise.1 (variant 0), the bet's steps one sooner (the clip's own, [5, 12]): his roll on step 1,
  // the five on step 2, his lying stack touched on step 5, the two lowest of the five over it, the three let go
  // on step 12; the three of change on the last tick of step 7, to his piles second pile first.
  const three = man === "Donnie" && paid[0]!.kind === "raise";
  const bet = man === "Donnie", count = vfour ? 4 : none ? 1 : three ? 3 : bet ? 2 : 4;
  const move = vcall ? "call" : ante ? "ante" : call ? "call" : bet && !three ? "bet" : "raise", action = vcall ? "call" : ante ? "ante" : call ? "call" : bet && !three ? "push a bet" : "raise";
  const clip = vcall ? "vince.action.call.2" : ante ? "vince.action.push-a-bet.2" : call ? "donnie.action.call.3" : three ? "donnie.action.raise.1" : bet ? "donnie.action.push-a-bet.3" : "vince.action.raise.3";
  const variant = three ? 0 : ante ? 1 : 2, at = since + (ante ? 2 : 0) * k;
  const places = moneySpots(man), [rx, rz] = places.roll.at;
  const lay = [rx, TABLE.feltY + r, rz];
  const lying = frames[0]!.pieces.find(p => p.kind === "roll")?.lying;
  if (lying !== 0 && lying !== 1 && lying !== 3) return false;
  // His bet of two stacks out of his roll, none of his lying (night.first seed 4, since 21508, the break on
  // 21505): the two lowest of the five are the pot's, on the bet's own clip and steps, the three of change let
  // go on step 8 as the four are.
  const both = bet && !none && !three && paid[0]!.kind === "bet" && paid[0]!.of === 2 && lying === 0;
  if (none ? lying !== 0 : !both && lying === 0 || bet && lying === 3 || three && lying !== 1) return false;
  const meet = three ? 5 : bet ? 6 : 9, open = meet - 3, backAt = meet + (count - lying === 1 || both || three || vfour ? 2 : 1);
  const payAt = call ? 12 : ante ? 15 : meet + 7, last = three ? k - 1 : 0;
  const total = lying + 5;
  if (paid.length !== count || frames.length !== (backAt - open + 1) * k + 1 + last ||
      stamp > since || since - stamp >= k || since !== Math.ceil(stamp / k) * k) return false;
  // (B11372, his raise of four, three out of his roll: his action begins on the first whole step of his body that is
  // not before the break, the break's own tick when that is a whole step. It was `since !== stamp`: true of the one
  // night it was read on (night.first seed 2, the break and his raise both on 32284). MEASURED Dec 18 on the lead's
  // pin 6850fc676, the same night: the break on 31174, his raise since 31176, every piece tick for tick as before
  // from his raise's first tick on. A man's state changes only on a whole step: sal/puppet/system.ts, `T % k`.
  // B11423: the same of every shape, not of that one only. It was any of the k ticks from the break on.)
  const first = frames[0]!.pieces;
  if (first.length !== total + 1 || new Set(first.map(p => p.id)).size !== total + 1) return false;
  const roll = first.find(p => p.kind === "roll");
  const cash = first.filter(p => p.kind === "stack").sort((a, b) => a.nth - b.nth);
  const pot = cash.filter(p => p.move === move), change = cash.filter(p => p.move === "change_out");
  if (!roll || roll.move !== "roll_in" || roll.nth !== 0 || roll.of !== 1 || roll.fromHand ||
      pot.length !== count || change.length !== total - count || new Set(paid.map(p => p.id)).size !== count) return false;
  const stacks = [...pot, ...change];
  const near = (i: number, pile: number, layer: number) => {
    const [x, z] = places.stacks[pile]!.at, from = stacks[i]!.from;
    return Math.hypot(from[0]! - x, from[2]! - z) <= 0.005 && Math.abs(from[1]! - TABLE.feltY - height * (layer + 0.5)) <= 1e-6;
  };
  if (lying !== 0 && (lying === 1 ? !near(0, 1, 0) : !near(0, 1, 1) ||
      !(near(1, 0, 0) && near(2, 1, 0) || near(2, 0, 0) && near(1, 1, 0)))) return false;
  for (const [i, stack] of pot.entries()) {
    const row = paid.find(p => p.id === stack.id);
    const take = i < lying ? meet : open;
    if (!row || row.man !== man || row.kind !== move || row.action !== action || row.variant !== variant ||
        row.since !== since || row.first !== stamp || row.nth !== i || row.of !== count || row.steps !== "hand" ||
        row.drawnAtTouch !== clip + "@" + take || row.touch !== at + take * k ||
        row.letGo !== at + payAt * k || row.cutAt !== null || row.movedBefore !== 0 || row.padTouch < 0 ||
        row.padMost > 0.03 || row.holdMost > 0.03 || row.stepMost > 0.06 ||
        distance(row.from, i < lying ? stack.from : lay) > 1e-6) return false;
  }
  return frames.every((frame, n) => {
    const t = (open - 1) * k + n, broken = t >= open * k;
    if (frame.since !== since || frame.tick !== at + t || frame.step !== Math.floor(t / k) ||
        frame.man !== man || frame.first !== stamp || frame.clip !== clip || frame.pieces.length !== total + 1 ||
        new Set(frame.pieces.map(p => p.id)).size !== total + 1) return false;
    const same = (p: typeof roll) => p.stamp === stamp && p.lying === lying && p.since === since && p.action === action &&
      p.variant === variant && p.hand && distance(p.source, lay) < 1e-6;
    const held = frame.pieces.find(p => p.id === roll.id);
    if (!held || held.kind !== "roll" || held.visible === broken || held.away !== broken) return false;
    if (!broken && (!same(held) || held.owner !== man || held.spot !== "gone" ||
        held.move !== "roll_in" || held.part !== "rides" || held.pad > 0.03 ||
        held.touch !== at + (open - 1) * k || held.release !== at + open * k - 1 ||
        distance(held.pos, lay) > 1e-6 || distance(held.from, lay) > 1e-6)) return false;
    return stacks.every((stack, i) => {
      const p = frame.pieces.find(o => o.id === stack.id);
      const back = i >= count, take = i < lying ? meet : open, riding = t >= take * k;
      if (!p || !same(p) || p.kind !== "stack" || p.move !== (back ? "change_out" : move) ||
          p.nth !== (back ? i - lying : i) || p.of !== (back ? 5 : count) || p.fromHand !== (i >= lying) ||
          p.owner !== (back ? man : null) || p.spot !== (back ? "pile" : "pot") ||
          back && p.pile !== (none || three ? i : i - count) % 2 || p.touch !== at + take * k || p.release !== at + (back ? backAt * k + last : payAt * k) ||
          p.visible !== (i < lying || broken) || p.part !== (riding ? "rides" : "stands") ||
          riding && p.pad > 0.03 || distance(p.from, i < lying ? stack.from : lay) > 1e-6) return false;
      if (!riding || i < lying && t === meet * k) return distance(p.pos, p.from) < 1e-6;
      if (t < (open + 1) * k) return distance(p.pos, [rx, TABLE.feltY + height * (i - lying + (lying === 3 || ante ? 2 : 1) + 0.5), rz]) < 1e-6;
      return true;
    });
  });
};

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
const places = moneySpots("Vince");
const [rx, rz] = places.roll.at;
const lay = [rx, TABLE.feltY + r, rz];
const distance = (a: readonly number[], b: readonly number[]) =>
  Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

export const observeBreak = (w: World, since: number, step: number, clip: string, pads: number[][]) => {
  const list = w.things.list;
  const pieces = list.filter(o => o.data.mvSeat === "Vince" && o.data.mvFirst === since).map(o => {
    const d = o.data, draw = drawnOnMove(w, o, w.tick);
    const on = stepsOnMove(list, o);
    const pos = [...(draw?.p ?? o.p)];
    return {
      id: o.id, kind: o.kind, owner: o.owner, spot: d.spot, pile: d.pile, move: d.mvKind,
      nth: Number(d.mvNth), of: Number(d.mvOf), fromHand: d.mvFromHand === true,
      stamp: d.mvOwn, source: [Number(d.mvOwnX), Number(d.mvOwnY), Number(d.mvOwnZ)],
      from: [Number(d.mvFx), Number(d.mvFy), Number(d.mvFz)],
      action: d.mvAction, variant: d.mvVariant, since: d.mvSince, away: o.where === "away",
      visible: o.where !== "away" && (draw ? !draw.hidden : o.where !== "man"),
      part: draw?.part, pos, touch: on?.steps.touch, release: on?.steps.letGo,
      hand: !!on && !on.alone && on.move.cutAt === null,
      pad: Math.min(...pads.map(p => distance(pos, p))),
    };
  });
  return { since, tick: w.tick, step, clip, pieces };
};
export type ExchangeFrame = ReturnType<typeof observeBreak>;

export const validBreak = (paid: readonly StackRow[], frames: readonly ExchangeFrame[]): boolean => {
  const since = paid[0]?.since;
  if (since === undefined || paid.length !== 4 || frames.length !== 5 * k + 1) return false;
  const first = frames[0]!.pieces;
  if (first.length !== 7 || new Set(first.map(p => p.id)).size !== 7) return false;
  const roll = first.find(p => p.kind === "roll");
  const cash = first.filter(p => p.kind === "stack").sort((a, b) => a.nth - b.nth);
  const pot = cash.filter(p => p.move === "raise"), change = cash.filter(p => p.move === "change_out");
  if (!roll || roll.move !== "roll_in" || roll.nth !== 0 || roll.of !== 1 || roll.fromHand ||
      pot.length !== 4 || change.length !== 2 || new Set(paid.map(p => p.id)).size !== 4) return false;
  const stacks = [...pot, ...change];
  const [x, z] = places.stacks[1]!.at;
  const lying = stacks[0]!.from;
  if (Math.hypot(lying[0]! - x, lying[2]! - z) > 0.005 || Math.abs(lying[1]! - TABLE.feltY - height / 2) > 1e-6) return false;
  for (const [i, stack] of pot.entries()) {
    const row = paid.find(p => p.id === stack.id);
    const take = i === 0 ? 9 : 6;
    if (!row || row.man !== "Vince" || row.kind !== "raise" || row.action !== "raise" || row.variant !== 2 ||
        row.since !== since || row.first !== since || row.nth !== i || row.of !== 4 || row.steps !== "hand" ||
        row.drawnAtTouch !== "vince.action.raise.3@" + take || row.touch !== since + take * k ||
        row.letGo !== since + 16 * k || row.cutAt !== null || row.movedBefore !== 0 || row.padTouch < 0 ||
        row.padMost > 0.03 || row.holdMost > 0.03 || row.stepMost > 0.06 ||
        distance(row.from, i === 0 ? lying : lay) > 1e-6) return false;
  }
  return frames.every((frame, n) => {
    const t = 5 * k + n, broken = t >= 6 * k;
    if (frame.since !== since || frame.tick !== since + t || frame.step !== Math.floor(t / k) ||
        frame.clip !== "vince.action.raise.3" || frame.pieces.length !== 7 ||
        new Set(frame.pieces.map(p => p.id)).size !== 7) return false;
    const same = (p: typeof roll) => p.stamp === since && p.since === since && p.action === "raise" &&
      p.variant === 2 && p.hand && distance(p.source, lay) < 1e-6;
    const held = frame.pieces.find(p => p.id === roll.id);
    if (!held || held.kind !== "roll" || held.visible === broken || held.away !== broken) return false;
    if (!broken && (!same(held) || held.owner !== "Vince" || held.spot !== "gone" ||
        held.move !== "roll_in" || held.part !== "rides" || held.pad > 0.03 ||
        held.touch !== since + 5 * k || held.release !== since + 6 * k - 1 ||
        distance(held.pos, lay) > 1e-6 || distance(held.from, lay) > 1e-6)) return false;
    return stacks.every((stack, i) => {
      const p = frame.pieces.find(o => o.id === stack.id);
      const back = i >= 4, take = i === 0 ? 9 : 6, riding = t >= take * k;
      if (!p || !same(p) || p.kind !== "stack" || p.move !== (back ? "change_out" : "raise") ||
          p.nth !== (back ? i - 1 : i) || p.of !== (back ? 5 : 4) || p.fromHand !== (i !== 0) ||
          p.owner !== (back ? "Vince" : null) || p.spot !== (back ? "pile" : "pot") ||
          back && p.pile !== i - 4 || p.touch !== since + take * k || p.release !== since + (back ? 10 : 16) * k ||
          p.visible !== (i === 0 || broken) || p.part !== (riding ? "rides" : "stands") ||
          riding && p.pad > 0.03 || distance(p.from, i === 0 ? lying : lay) > 1e-6) return false;
      if (!riding || i === 0 && t === 9 * k) return distance(p.pos, p.from) < 1e-6;
      if (t === 6 * k) return distance(p.pos, [rx, TABLE.feltY + height * (i + 0.5), rz]) < 1e-6;
      return true;
    });
  });
};

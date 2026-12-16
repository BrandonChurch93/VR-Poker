// A MAN'S OWN ROLL BROKEN FOR A BET WHEN NONE OF HIS STACKS LIES (the lead's B9219, Dec 16, 2026: "send a narrow
// proposed implementation to fix Donnie's unregistered bet on seed 4"). In the real night (seed 4, tick 21504) Donnie
// bets 2 with a roll and no stack on the felt; no hand's move is registered for that shape, so the table breaks it
// the old way (the roll alone to his hold point, the five made there).
//
// This asks ONE thing, of the TABLE only: if a giver's owner registers the shape {stacks 2, worth 5, lying 0,
// loose 0}, does the table's part of an own break hold with no lying stack, as it is written today?
// A MADE WORLD and a MADE-UP giver (one hand: the roll's touch +11, its let go +14, the five's touch +14, the
// change's let go +35 over (379, 39) mm, the place the wrist's builder STATED for Donnie's change column in the real
// night at 2:02 PM MT; the bet's let go +60 over the pot's way; the three of the change are the column's lowest). CONSTRUCTED: nothing here says
// Donnie's real hand reaches any of it; his reach is the wrist's builder's and the men's builder's.
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { ManName } from "../src/game/events";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import { system } from "../src/scenes/table";
import { moneyOf, moneySpotOf, potOf, pushToPot, worthOf } from "../src/scenes/table/money";
import { forgetNoSteps, noSteps, registerHandSteps, registerOwnBreak, type HandMove, type OwnBreakShape, type StepsGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { kindOf } from "../src/scenes/table/kinds";

const clock = clockNumbers(config);
const MAN = "Donnie" as ManName;
const WORTH = Math.round(config.game.rollValue / config.game.stackValue);
const BET = 2;
const ACTION = "push a bet";
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const flat = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[2]! - b[2]!);
const mm = (p: readonly number[]) => `(${p.map((q) => (q * 1000).toFixed(0)).join(", ")})`;
const [STACK_W, STACK_H, STACK_D] = kindOf("stack").size;
const yawOf = (q: readonly number[]) => Math.atan2(2 * (q[3]! * q[1]! + q[0]! * q[2]!), 1 - 2 * (q[1]! * q[1]! + q[0]! * q[0]!));
const inOneAnother = (a: { p: Vec3; q: readonly number[] }, b: { p: Vec3; q: readonly number[] }): boolean => {
  if (Math.abs(a.p[1] - b.p[1]) >= STACK_H - 1e-9) return false;
  const axes = [a, b].flatMap((o) => { const y = yawOf(o.q); return [[Math.cos(y), -Math.sin(y)], [Math.sin(y), Math.cos(y)]]; });
  const reach = (o: { q: readonly number[] }, v: number[]) => { const y = yawOf(o.q); return (STACK_W * Math.abs(v[0]! * Math.cos(y) - v[1]! * Math.sin(y)) + STACK_D * Math.abs(v[0]! * Math.sin(y) + v[1]! * Math.cos(y))) / 2; };
  return axes.every((v) => Math.abs((a.p[0] - b.p[0]) * v[0]! + (a.p[2] - b.p[2]) * v[1]!) < reach(a, v) + reach(b, v) - 1e-9);
};
const takeAway: (() => void)[] = [];
afterEach(() => { while (takeAway.length) takeAway.pop()!(); forgetNoSteps(); });

const run = (register: boolean) => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = () => { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); tick++; };
  for (let i = 0; i < 30; i++) step();
  // Made: none of his stacks lies; his first roll lies where the table laid it.
  for (const t of moneyOf(world.things, MAN).filter((t) => t.kind === "stack")) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
  const rolls = moneyOf(world.things, MAN).filter((t) => t.kind === "roll");
  const roll = rolls[0]!;
  for (const t of rolls.slice(1)) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
  const counts = () => ({ his: worthOf(moneyOf(world.things, MAN)), pot: worthOf(potOf(world.things)) });
  const lay: Vec3 = [roll.p[0], roll.p[1], roll.p[2]];
  const seen: HandMove[] = [];
  const shapes: OwnBreakShape[] = [];
  const giver: StepsGiver = (move) => {
    if (move.action !== ACTION) return null;
    if (!seen.some((m) => m.thing === move.thing && m.kind === move.kind)) seen.push({ ...move });
    if (typeof move.ownBreak !== "number" || !move.ownRoll) return null;
    const S = move.actionSince, R = move.ownRoll;
    const PILE: Vec3 = [0.379, R[1] - 0.02, 0.039];
    const POT: Vec3 = [R[0] * 0.3, R[1] + 0.03, R[2] * 0.3];
    const lerp = (a: Vec3, b: Vec3, u: number): Vec3 => { const v = Math.min(1, Math.max(0, u)); return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v]; };
    const hand = (t: number): Vec3 => { const k = t - S; return k <= 14 ? [R[0], R[1], R[2]] : k <= 35 ? lerp(R, PILE, (k - 14) / 21) : lerp(PILE, POT, (k - 35) / 25); };
    const layer = (n: number) => (t: number): Vec3 => { const h = hand(t); return [h[0], h[1] + STACK_H * n, h[2]]; };
    if (move.kind === "roll_in") return { touch: S + 11, letGo: S + 14, holdAt: hand };
    if (move.kind === "change_out") return { touch: S + 14, letGo: S + 35, holdAt: layer(move.nth - BET) };
    return { touch: S + 14, letGo: S + 60, holdAt: layer(WORTH - BET + move.nth) };
  };
  takeAway.push(registerHandSteps(MAN, giver));
  if (register) takeAway.push(registerOwnBreak(MAN, "bet", (shape) => { shapes.push({ ...shape }); return shape.stacks === BET && shape.worth === WORTH && shape.lying === 0 && shape.loose === 0 && shape.lyingAt.length === 0 && far(shape.rollAt, roll.p) === 0; }));
  const before = counts();
  const madeBefore = world.things.list.filter((t) => t && t.kind === "stack" && t.id.startsWith(`stack.${MAN}.`)).length;
  const F = tick;
  (world.men as Record<string, unknown>)[MAN] = { action: ACTION, variant: 0, actionSince: F, actionUntil: F + 80, args: [], queue: [] };
  const took = pushToPot(world.things, MAN, BET, F, clock, { seat: MAN, kind: "bet" });
  const after = counts();
  const five = world.things.list.filter((t): t is Thing => !!t && t.kind === "stack" && t.id.startsWith(`stack.${MAN}.`)).slice(madeBefore);
  const atBreak = { roll: [roll.where, roll.data.mvSeat, roll.data.mvKind, roll.data.mvOwn, roll.data.mvOwnLying], five: five.map((t) => [t.where, t.data.mvKind, t.data.mvNth, t.data.mvOf, t.data.mvOwn, t.data.mvFromHand === true, moneySpotOf(t), t.data.mvOwnLying, far(t.p, lay)]) };
  const drawn = (t: Thing, k: number) => { const d = t.where === "away" ? null : drawnOnMove(world, t, k); return { p: (d ? d.p : [t.p[0], t.p[1], t.p[2]]) as Vec3, q: d ? d.q : t.q, part: d ? String(d.part) : "world", hidden: t.where === "away" ? true : d ? d.hidden === true : t.where === "man" }; };
  let off = 0, both = 0, neither = 0, rollMoved = 0, rollLast = -1, fiveFirst = -1;
  const firstSeen = new Map<string, { tick: number; p: Vec3; part: string }>();
  const was = new Map<string, Vec3>();
  const longest = new Map<string, number>();
  const inOne: string[] = [];
  for (let k = 0; k < 200; k++) {
    if (tick === F + 80) (world.men as Record<string, unknown>)[MAN] = { action: "idle", variant: 0, actionSince: F + 80, actionUntil: F + 6080, args: [], queue: [] };
    step();
    const c = counts();
    if (c.his !== after.his || c.pot !== after.pot) off++;
    const r = drawn(roll, tick);
    if (!r.hidden) { rollLast = tick; if (far(r.p, lay) > 1e-6) rollMoved++; }
    const shown = five.map((t) => ({ t, ...drawn(t, tick) })).filter((x) => !x.hidden);
    if (shown.length && fiveFirst < 0) fiveFirst = tick;
    if (!r.hidden && shown.length) both++;
    if (r.hidden && !shown.length && fiveFirst < 0) neither++;
    for (const x of shown) {
      if (!firstSeen.has(x.t.id)) firstSeen.set(x.t.id, { tick, p: x.p, part: x.part });
      const w = was.get(x.t.id);
      if (w) longest.set(x.t.id, Math.max(longest.get(x.t.id) ?? 0, far(x.p, w)));
      was.set(x.t.id, x.p);
    }
    for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) if (inOneAnother(shown[i]!, shown[j]!)) inOne.push(`+${tick - F} ${shown[i]!.t.id.slice(-2)}/${shown[j]!.t.id.slice(-2)} ${shown[i]!.part}/${shown[j]!.part}`);
  }
  return { F, roll, lay, five, took, before, after, end: counts(), atBreak, off, both, neither, rollMoved, rollLast, fiveFirst, firstSeen, longest, inOne, seen, shapes, noSteps: [...noSteps.entries()].map(([k, n]) => `${k} ${n}`) };
};

describe("a man's own roll broken for a bet of 2 with NONE of his stacks lying: the table's part, CONSTRUCTED (B9219)", () => {
  it("CONTROL, nothing registered: the old way (no mark; the five made at his hold point); the counts are the game's", () => {
    const r = run(false);
    console.log(`OWNBREAK NOLYING control: the roll at the break ${JSON.stringify(r.atBreak.roll)}; the five ${JSON.stringify(r.atBreak.five)}`);
    expect(r.atBreak.roll.slice(1)).toEqual([undefined, undefined, undefined, undefined]);
    expect(r.atBreak.five.map((x) => x[4])).toEqual(r.five.map(() => undefined));
    expect(Math.min(...r.atBreak.five.map((x) => Number(x[8])))).toBeGreaterThan(0.1);
    expect([r.after.his, r.after.pot, r.off]).toEqual([r.before.his - BET, r.before.pot + BET, 0]);
  });

  it("REGISTERED {stacks 2, worth 5, lying 0, loose 0}: the table marks the break, asks the giver for the roll and the five, shows the roll in place until its let go and the five from the next tick at its place, never both, never neither; two go to the pot and three to his piles; the counts are the game's on every tick", () => {
    const r = run(true);
    const F = r.F;
    const firstFar = r.five.map((t) => (r.firstSeen.has(t.id) ? flat(r.firstSeen.get(t.id)!.p, r.lay) * 1000 : NaN));
    const afterLetGo = r.inOne.filter((x) => Number(x.slice(1, x.indexOf(" "))) > 35);
    console.log(`OWNBREAK NOLYING registered: shapes asked ${JSON.stringify(r.shapes)}; the roll at the break ${JSON.stringify(r.atBreak.roll)}, lay ${mm(r.lay)}; the five ${JSON.stringify(r.atBreak.five)}; moves asked of the giver: ${r.seen.map((m) => `${m.thing.slice(-2)} ${m.kind} ${m.nth}/${m.of}${m.fromHand ? " fromHand" : ""} lying ${String(m.ownLying)}`).join("; ")}; no steps: ${r.noSteps.join("; ") || "-"}`);
    console.log(`OWNBREAK NOLYING registered: the roll last shown +${r.rollLast - F}, off its place on ${r.rollMoved} ticks; the five first shown +${r.fiveFirst - F}; both shown ${r.both} ticks, neither ${r.neither}; first shown ${firstFar.map((x) => x.toFixed(1)).join(" / ")} mm in the flat from where the roll lay; longest drawn step ${(Math.max(...r.five.map((t) => r.longest.get(t.id) ?? 0)) * 1000).toFixed(1)} mm; STACK-PAIR TICKS ONE IN ANOTHER ${r.inOne.length} (after the change's let go +35: ${afterLetGo.length})${r.inOne.length ? `: ${r.inOne.slice(0, 10).join("; ")}` : ""}; counts off ${r.off}; at the end: ${r.five.map((t) => `${t.id.slice(-2)} ${t.where} ${moneySpotOf(t)} ${mm(t.p)}`).join("; ")}`);
    expect(r.shapes).toEqual([{ stacks: BET, worth: WORTH, lying: 0, loose: 0, rollAt: r.lay, lyingAt: [] }]);
    expect(r.atBreak.roll).toEqual(["table", MAN, "roll_in", F, 0]);
    expect(r.atBreak.five.map((x) => x.slice(0, 8))).toEqual([
      // (The world has the push's first stack on its way from the push's tick, as in every push and in the control: "air".)
      ["air", "bet", 0, BET, F, true, "pot", 0], ["man", "bet", 1, BET, F, true, "pot", 0],
      ["man", "change_out", 2, WORTH, F, true, "pile", 0], ["man", "change_out", 3, WORTH, F, true, "pile", 0], ["man", "change_out", 4, WORTH, F, true, "pile", 0],
    ]);
    expect(Math.max(...r.atBreak.five.map((x) => Number(x[8])))).toBe(0);
    expect(r.took.map((t) => t.id).sort()).toEqual(r.five.slice(0, BET).map((t) => t.id).sort());
    expect(r.seen.length).toBe(1 + WORTH);
    expect(r.noSteps).toEqual([]);
    expect([r.rollMoved, r.both, r.neither]).toEqual([0, 0, 0]);
    expect(r.fiveFirst).toBe(r.rollLast + 1);
    expect(Math.max(...firstFar)).toBeLessThanOrEqual(60);
    expect(Math.max(...r.five.map((t) => r.longest.get(t.id) ?? 0))).toBeLessThanOrEqual(0.06);
    // From the change's let go on the way is the table's own: no stack of the five in another. (Before it the places
    // are the made-up giver's hold: printed, not asked.)
    expect(afterLetGo).toEqual([]);
    expect([r.after.his, r.after.pot, r.end.his, r.end.pot, r.off]).toEqual([r.before.his - BET, r.before.pot + BET, r.before.his - BET, r.before.pot + BET, 0]);
    expect(r.five.filter((t) => t.where === "table" && t.data.path !== true).length).toBe(WORTH);
  });
});

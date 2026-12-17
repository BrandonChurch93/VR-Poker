// A MAN'S OWN ROLL, BROKEN FOR A PUSH OF HIS, AS HIS HAND'S MOVE (the lead's B9038 and B9047, Dec 16, 2026: "three
// hidden placeholders can't appear at his hand while spent roll still drawn nor jump 264 mm across a puppet step.
// Preserve no double display / honest accounting, no clock or threshold relaxation"; "roll_in, 2 change_out, 3
// mvFromHand from actual roll; one other stack stays live until touch. Guard count, visibility, IDs, no hardcoded
// seed/tick, no broad scope, regression controls").
//
// A MADE WORLD: Vince has one stack lying in his piles and one roll; a raise of 4 breaks the roll. The giver here is
// MADE UP (the real one is the wrist's builder's, src/scenes/men/reach.ts, not read here): one right hand, the
// ticks the wrist's builder proposed for the real raise, as offsets from the push: the roll's touch +20, its let go
// +24; the five stacks' touch `FIVE` after the push (+24 as proposed, and +25); the pile's first let go +28; the
// lying stack's touch +36; the pile's second let go +40; the pot's four let go +64.
// Nothing here says his real hand reaches any of it.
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
const MAN = "Vince" as ManName;
const WORTH = Math.round(config.game.rollValue / config.game.stackValue);
const RAISE = 4;
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const flat = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[2]! - b[2]!);
const mm = (p: readonly number[]) => `(${p.map((q) => (q * 1000).toFixed(0)).join(", ")})`;
const [STACK_W, STACK_H, STACK_D] = kindOf("stack").size;
const yawOf = (q: readonly number[]) => Math.atan2(2 * (q[3]! * q[1]! + q[0]! * q[2]!), 1 - 2 * (q[1]! * q[1]! + q[0]! * q[0]!));
/** Two flat stacks, each at `p` turned by `q`: one in the other (their boxes share volume; faces that only touch do not). */
const inOneAnother = (a: { p: Vec3; q: readonly number[] }, b: { p: Vec3; q: readonly number[] }): boolean => {
  if (Math.abs(a.p[1] - b.p[1]) >= STACK_H - 1e-9) return false;
  const axes = [a, b].flatMap((o) => { const y = yawOf(o.q); return [[Math.cos(y), -Math.sin(y)], [Math.sin(y), Math.cos(y)]]; });
  const reach = (o: { q: readonly number[] }, v: number[]) => { const y = yawOf(o.q); return (STACK_W * Math.abs(v[0]! * Math.cos(y) - v[1]! * Math.sin(y)) + STACK_D * Math.abs(v[0]! * Math.sin(y) + v[1]! * Math.cos(y))) / 2; };
  return axes.every((v) => Math.abs((a.p[0] - b.p[0]) * v[0]! + (a.p[2] - b.p[2]) * v[1]!) < reach(a, v) + reach(b, v) - 1e-9);
};
const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});

/** CONSTRUCTED (the lead's B9160: "one explicitly CONSTRUCTED alternate placement"): places no night of the game
 *  laid. His roll 34.5 mm and 38 mm off where the table laid it, his one lying stack 13 mm and 18 mm off and turned a
 *  quarter turn. Put by this test, by hand, before the push; the table is not asked whether it would lay them so. */
const ALT = { roll: [-0.3, 0.008 - 0.038] as const, lies: [-0.4, 0.05] as const, liesQ: [0, Math.SQRT1_2, 0, Math.SQRT1_2] as const };
const night = (alt = false) => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = () => {
    world.tick = tick;
    system.step(world, stillInputs(tick, config), tick, ctx);
    tick++;
  };
  for (let i = 0; i < 30; i++) step();
  // Made: of his stacks only the first lies in his piles; his first roll lies where it lies.
  const stacks = moneyOf(world.things, MAN).filter((t) => t.kind === "stack");
  const lies = stacks[0]!;
  for (const t of stacks.slice(1)) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
  const rolls = moneyOf(world.things, MAN).filter((t) => t.kind === "roll");
  const roll = rolls[0]!;
  for (const t of rolls.slice(1)) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
  if (alt) {
    roll.p[0] = ALT.roll[0]; roll.p[2] = ALT.roll[1];
    lies.p[0] = ALT.lies[0]; lies.p[2] = ALT.lies[1];
    lies.q = [...ALT.liesQ] as typeof lies.q;
    for (let i = 0; i < 30; i++) step();
  }
  const counts = () => ({ his: worthOf(moneyOf(world.things, MAN)), pot: worthOf(potOf(world.things)) });
  const man = (action: string, since: number, until: number) => {
    (world.men as Record<string, unknown>)[MAN] = { action, variant: 0, actionSince: since, actionUntil: until, args: [], queue: [] };
  };
  return { world, step, lies, roll, counts, man, now: () => tick };
};
const drawnOf = (world: World, t: Thing, tick: number): { p: Vec3; q: readonly number[]; part: string; hidden: boolean } => {
  const d = drawnOnMove(world, t, tick);
  return { p: d ? d.p : ([t.p[0], t.p[1], t.p[2]] as Vec3), q: d ? d.q : t.q, part: d ? String(d.part) : "world", hidden: d ? d.hidden === true : t.where === "man" || t.where === "away" };
};

const LEN = 80;
/** The made-up giver (above). `seen` keeps every move it was asked for. */
const giverOf = (five: number, lying: Vec3, seen: HandMove[], late = 0): StepsGiver => (move) => {
  if (move.action !== "raise") return null;
  if (!seen.some((m) => m.thing === move.thing && m.kind === move.kind)) seen.push({ ...move });
  if (typeof move.ownBreak !== "number" || !move.ownRoll) return null;
  // (B10792) `late`: the same hand, every tick of it that many ticks later (0: as it always was).
  const S = move.actionSince + late;
  const R = move.ownRoll;
  const POT: Vec3 = [R[0] * 0.3, R[1] + 0.03, R[2] * 0.3];
  // One hand: at the roll until the five are had, to the lying stack by +36, there until +40, to the pot by +64.
  const hand = (t: number): Vec3 => {
    const k = t - S;
    const lerp = (a: Vec3, b: Vec3, u: number): Vec3 => { const v = Math.min(1, Math.max(0, u)); return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v]; };
    if (k <= five) return [R[0], R[1], R[2]];
    if (k <= 36) return lerp(R, lying, (k - five) / (36 - five));
    if (k <= 40) return [lying[0], lying[1], lying[2]];
    return lerp(lying, POT, (k - 40) / 24);
  };
  const layer = (n: number) => (t: number): Vec3 => { const h = hand(t); return [h[0], h[1] + STACK_H * n, h[2]]; };
  if (move.kind === "roll_in") return { touch: S + 20, letGo: S + 24, holdAt: hand };
  if (move.kind === "change_out") return { touch: S + five, letGo: S + (move.nth === WORTH - 2 ? 28 : 40), holdAt: layer(move.nth + 1) };
  if (move.fromHand === true) return { touch: S + five, letGo: S + 64, holdAt: layer(move.nth) };
  return { touch: S + 36, letGo: S + 64, holdAt: layer(0) };
};

const run = (five: number, register: "yes" | "no" | "other shape", noGiver = false, alt = false, cutAt = -1, late = 0) => {
  const { world, step, lies, roll, counts, man, now } = night(alt);
  const seen: HandMove[] = [];
  const shapes: OwnBreakShape[] = [];
  const giver = giverOf(five, [lies.p[0], lies.p[1], lies.p[2]], seen, late);
  takeAway.push(registerHandSteps(MAN, noGiver ? (move) => (giver(move), null) : giver));
  if (register !== "no") takeAway.push(registerOwnBreak(MAN, "raise", (shape) => { shapes.push({ ...shape }); return register === "yes" && shape.stacks === RAISE && shape.worth === WORTH && shape.lying === 1 && shape.loose === 1 && far(shape.rollAt, roll.p) === 0 && shape.lyingAt.length === 1 && far(shape.lyingAt[0]!, lies.p) === 0; }));
  const before = counts();
  const lay: Vec3 = [roll.p[0], roll.p[1], roll.p[2]];
  const liesAt: Vec3 = [lies.p[0], lies.p[1], lies.p[2]];
  const madeBefore = world.things.list.filter((t) => t && t.kind === "stack" && t.id.startsWith(`stack.${MAN}.`)).length;
  const F = now();
  man("raise", F, F + LEN + late);
  const took = pushToPot(world.things, MAN, RAISE, F, clock, { seat: MAN, kind: "raise" });
  const after = counts();
  const five5 = world.things.list.filter((t) => t && t.kind === "stack" && t.id.startsWith(`stack.${MAN}.`)).slice(madeBefore);
  const atBreak = { roll: { where: roll.where, seat: roll.data.mvSeat, kind: roll.data.mvKind, own: roll.data.mvOwn, path: roll.data.path === true, t0: Number(roll.data.pathT0) - F }, five: five5.map((t) => ({ id: t.id, where: t.where, p: [t.p[0], t.p[1], t.p[2]] as Vec3, kind: t.data.mvKind, seat: t.data.mvSeat, own: t.data.mvOwn, fromHand: t.data.mvFromHand === true, spot: moneySpotOf(t) })), lies: { where: lies.where, kind: lies.data.mvKind, own: lies.data.mvOwn, fromHand: lies.data.mvFromHand === true, spot: moneySpotOf(lies) } };
  // (B9172: how many of his stacks lay at the break, and each piece's place in its own move, as written on the break's tick.)
  const ownAtBreak = [roll, lies, ...five5].map((t) => ({ id: t.id, kind: t.data.mvKind, nth: t.data.mvNth, of: t.data.mvOf, lying: t.data.mvOwnLying }));
  let ownLyingLeftAtStamp = -1;
  let off = 0, both = 0, rollMovedLying = 0, rollAwayAt = -1, rollLastSeen = -1, liesMovedBeforeTouch = 0, liesHiddenBeforeTouch = 0;
  const firstSeen = new Map<string, { tick: number; p: Vec3; part: string }>();
  const worldLies = new Map<string, number>();
  const drawnLies = new Map<string, number>();
  const worldOut = new Map<string, number>();
  const longest = new Map<string, number>();
  const was = new Map<string, Vec3>();
  const inOne: string[] = [];
  let liesWas: Vec3 | null = null;
  let liesLongest = 0;
  let stampAt = -1;
  const bothAt: number[] = [];
  const neitherAt: number[] = [];
  let atStamp = { roll: {} as Record<string, unknown>, five: [] as { id: string; where: string; p: Vec3; kind: unknown; own: unknown; fromHand: boolean; spot: string; t0: number }[], lies: {} as Record<string, unknown>, ownLeft: 0 };
  for (let k = 0; k < 160; k++) {
    if (now() === F + LEN + late) man("idle", F + LEN + late, F + LEN + late + 6000);
    // (B10792) His raise cut: from this tick he does another action.
    if (cutAt >= 0 && now() === F + cutAt) man("lean in", F + cutAt, F + cutAt + 6000);
    const written = typeof lies.data.mvSince === "number";
    step();
    if (stampAt < 0 && !written && typeof lies.data.mvSince === "number") {
      stampAt = now() - 1;
      atStamp = { roll: { where: roll.where, seat: roll.data.mvSeat, kind: roll.data.mvKind, own: roll.data.mvOwn, path: roll.data.path === true }, five: five5.map((t) => ({ id: t.id, where: t.where, p: [t.p[0], t.p[1], t.p[2]] as Vec3, kind: t.data.mvKind, own: t.data.mvOwn, fromHand: t.data.mvFromHand === true, spot: moneySpotOf(t), t0: Number(t.data.pathT0) - F })), lies: { where: lies.where, kind: lies.data.mvKind, own: lies.data.mvOwn, spot: moneySpotOf(lies) }, ownLeft: world.things.list.filter((t) => t && typeof t.data.mvOwn === "number").length };
    }
    if (stampAt === now() - 1) ownLyingLeftAtStamp = [roll, lies, ...five5].filter((t) => t.data.mvOwnLying !== undefined).length;
    const tick = now();
    const c = counts();
    if (c.his !== after.his || c.pot !== after.pot) off++;
    const r = roll.where === "away" ? null : drawnOf(world, roll, tick);
    const rollSeen = !!r && !r.hidden;
    if (rollSeen) rollLastSeen = tick;
    if (roll.where === "away" && rollAwayAt < 0) rollAwayAt = tick;
    if (r && r.part !== "rides" && far(r.p, lay) > 1e-6) rollMovedLying++;
    let fiveSeen = 0;
    for (const t of five5) {
      const d = drawnOf(world, t, tick);
      if (!worldOut.has(t.id) && t.where !== "man") worldOut.set(t.id, tick);
      if (!worldLies.has(t.id) && t.where === "table" && t.data.path !== true) worldLies.set(t.id, tick);
      if (d.hidden) continue;
      fiveSeen++;
      if (!firstSeen.has(t.id)) firstSeen.set(t.id, { tick, p: d.p, part: d.part });
      const w = was.get(t.id);
      if (w) longest.set(t.id, Math.max(longest.get(t.id) ?? 0, far(d.p, w)));
      was.set(t.id, d.p);
      if (!drawnLies.has(t.id) && d.part !== "rides" && d.part !== "stands" && far(d.p, [t.p[0], t.p[1], t.p[2]]) < 1e-4 && t.where === "table" && t.data.path !== true) drawnLies.set(t.id, tick);
    }
    if (rollSeen && fiveSeen > 0) both++;
    if (rollSeen && fiveSeen > 0) bothAt.push(tick - F);
    if (!rollSeen && fiveSeen === 0) neitherAt.push(tick - F);
    // Every stack of the push and of the change, as drawn on this tick: the pairs one in another.
    const all = [lies, ...five5].map((t) => ({ id: t.id.slice(t.id.lastIndexOf(".") + 1), ...drawnOf(world, t, tick) })).filter((x) => !x.hidden);
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) if (inOneAnother(all[i]!, all[j]!)) inOne.push(`+${tick - F} ${all[i]!.id}/${all[j]!.id}`);
    const dl = drawnOf(world, lies, tick);
    if (liesWas) liesLongest = Math.max(liesLongest, far(dl.p, liesWas));
    liesWas = dl.p;
    if (tick < F + 36) {
      const d = drawnOf(world, lies, tick);
      if (d.hidden) liesHiddenBeforeTouch++;
      if (far(d.p, liesAt) > 1e-6) liesMovedBeforeTouch++;
    }
  }
  return { bothAt, neitherAt, world, roll, lies, took, five5, before, after, atBreak, off, both, rollMovedLying, rollAwayAt, rollLastSeen, liesMovedBeforeTouch, liesHiddenBeforeTouch, firstSeen, worldLies, drawnLies, worldOut, longest, lay, liesAt, F, seen, shapes, stampAt, atStamp, inOne, liesLongest, ownAtBreak, ownLyingLeftAtStamp, end: counts() };
};

describe("a man's own roll, broken for a raise of his, is his hand's move where a giver's owner has registered it (B9038, B9047)", () => {
  for (const register of ["no", "other shape"] as const) {
    it(`CONTROL, ${register === "no" ? "nothing registered" : "registered for another shape of push"}: as before: the roll and the stacks of its change carry no stamp of a break, the stacks are made at his hold point, the push takes the first three made; the counts are the game's`, () => {
      const r = run(24, register);
      console.log(`OWNBREAK control (${register}): shapes asked ${JSON.stringify(r.shapes)}; the roll at the break: ${JSON.stringify(r.atBreak.roll)}; the five: ${r.atBreak.five.map((x) => `${x.id} ${x.where} ${mm(x.p)} ${String(x.kind)} own ${String(x.own)} ${x.spot}`).join("; ")}; the lying one ${JSON.stringify(r.atBreak.lies)}; from the roll's place ${(flat(r.atBreak.five[0]!.p, r.lay) * 1000).toFixed(1)} mm; counts his ${r.before.his} to ${r.after.his}, pot ${r.before.pot} to ${r.after.pot}, ticks off ${r.off}`);
      expect([r.atBreak.roll.seat, r.atBreak.roll.kind, r.atBreak.roll.own]).toEqual([undefined, undefined, undefined]);
      expect(r.atBreak.five.map((x) => x.own)).toEqual(r.atBreak.five.map(() => undefined));
      expect(r.atBreak.five.map((x) => x.kind)).toEqual(["raise", "raise", "raise", undefined, undefined]);
      expect(r.atBreak.lies.own).toBeUndefined();
      expect(flat(r.atBreak.five[0]!.p, r.lay)).toBeGreaterThan(0.1);
      expect(r.shapes).toEqual(register === "no" ? [] : [{ stacks: RAISE, worth: WORTH, lying: 1, loose: 1, rollAt: r.lay, lyingAt: [r.liesAt] }]);
      expect([r.after.his, r.after.pot]).toEqual([r.before.his - RAISE, r.before.pot + RAISE]);
      expect(r.off).toBe(0);
    });
  }

  it("HIS RAISE CUT WHILE THE BREAK IS DRAWN (B10792; men_builder's Vince six, +69 to +72): on every tick the roll or stacks of its five are seen, never both and never neither; the counts are the game's", () => {
    const rows: string[] = [];
    const bad: string[] = [];
    for (const [late, cutAt] of [[0, -1], [0, 4], [0, 16], [0, 28], [0, 56], [48, -1], [48, 4], [48, 16], [48, 28], [48, 40], [48, 52], [48, 56], [48, 60], [48, 66], [48, 70]] as const) {
      const r = run(24, "yes", false, false, cutAt, late);
      const row = `his hand ${late} ticks later, cut ${cutAt < 0 ? "never" : "+" + cutAt}: both seen on ${JSON.stringify(r.bothAt)}, neither on ${JSON.stringify(r.neitherAt)}; the roll away +${r.rollAwayAt - r.F}, last seen +${r.rollLastSeen - r.F}; the roll's cut ${typeof r.roll.data.mvCut === "number" ? "+" + (r.roll.data.mvCut - r.F) : String(r.roll.data.mvCut)}; the five first seen ${r.five5.map((x) => { const f = r.firstSeen.get(x.id); return f ? `+${f.tick - r.F} ${f.part}` : "never"; }).join(", ")}; counts off on ${r.off} ticks, his ${r.before.his} to ${r.after.his}, pot ${r.before.pot} to ${r.after.pot}`;
      rows.push(row);
      if (r.bothAt.length || r.neitherAt.length || r.off !== 0 || r.after.his !== r.before.his - RAISE || r.after.pot !== r.before.pot + RAISE) bad.push(row);
    }
    console.log(`OWNBREAK cut:\n  ${rows.join("\n  ")}`);
    expect(bad).toEqual([]);
  });

  it("FALLBACK AT THE STAMP (B9069), registered and the giver has NO steps for his action (another variant): on the tick his action is written every piece is put as the unregistered break has it: the roll unstamped, the five at his hold point, the push's three with the push's stamp, the pile's two with none, nothing of an own break left; the places at the end and the counts are the control's", () => {
    const c = run(24, "no", true);
    const cAt = new Map(c.five5.map((t) => [t.id, [t.p[0], t.p[1], t.p[2]] as Vec3]));
    const cSeen = new Map(c.firstSeen);
    const cLies = new Map(c.worldLies);
    const cRoll = { last: c.rollLastSeen - c.F, away: c.rollAwayAt - c.F };
    const cNo = [...noSteps.entries()].map(([k, n]) => `${k} ${n}`).join("; ");
    forgetNoSteps();
    const r = run(24, "yes", true);
    const F = r.F;
    const no = [...noSteps.entries()].map(([k, n]) => `${k} ${n}`).join("; ");
    const hold = r.atStamp.five.map((x) => x.p);
    console.log(`OWNBREAK fallback: the stamp written +${r.stampAt - F}; after that tick: the roll ${JSON.stringify(r.atStamp.roll)}; the five: ${r.atStamp.five.map((x) => `${x.id.slice(-2)} ${x.where} ${mm(x.p)} ${String(x.kind)} own ${String(x.own)} fromHand ${x.fromHand} t0 +${x.t0}`).join("; ")}; the lying one ${JSON.stringify(r.atStamp.lies)}; pieces of an own break left ${r.atStamp.ownLeft}`);
    console.log(`OWNBREAK fallback against the control (nothing registered, the same giver): givers with no steps: ${no} (control: ${cNo}); the roll last seen +${r.rollLastSeen - F}, away +${r.rollAwayAt - F} (control: +${cRoll.last}, +${cRoll.away}); ${r.five5.map((t) => `${t.id.slice(-2)} first seen +${(r.firstSeen.get(t.id)?.tick ?? NaN) - F} ${r.firstSeen.get(t.id)?.part} (control +${(cSeen.get(t.id)?.tick ?? NaN) - c.F} ${cSeen.get(t.id)?.part}), ${(far(r.firstSeen.get(t.id)?.p ?? [NaN, NaN, NaN], cSeen.get(t.id)?.p ?? [NaN, NaN, NaN]) * 1000).toFixed(1)} mm from the control's first seen place; the world lays it +${(r.worldLies.get(t.id) ?? NaN) - F} (control +${(cLies.get(t.id) ?? NaN) - c.F}); at the end ${(far(t.p, cAt.get(t.id)!) * 1000).toFixed(2)} mm from the control's`).join("; ")}; ticks the roll and a stack of its change are both seen ${r.both} (control ${c.both}); counts ticks off ${r.off}; at the end his ${r.end.his} pot ${r.end.pot}`);
    // After the stamp's tick: as the control has them on the break's tick.
    expect([r.atStamp.roll.seat, r.atStamp.roll.kind, r.atStamp.roll.own, r.atStamp.roll.path]).toEqual([undefined, undefined, undefined, true]);
    expect(r.atStamp.five.map((x) => [x.kind, x.own, x.fromHand, x.spot])).toEqual([["raise", undefined, true, "pot"], ["raise", undefined, true, "pot"], ["raise", undefined, true, "pot"], [undefined, undefined, false, "pile"], [undefined, undefined, false, "pile"]]);
    expect(Math.max(...hold.map((p) => far(p, c.atBreak.five[0]!.p)))).toBe(0);
    expect(r.atStamp.ownLeft).toBe(0);
    expect([r.atStamp.lies.kind, r.atStamp.lies.own, r.atStamp.lies.spot]).toEqual(["raise", undefined, "pot"]);
    // The giver's "no" for the roll's own move is not counted: what is counted is what the control counts.
    expect(no).toBe(cNo);
    // The ids, the places at the end and the counts are the control's.
    expect(r.five5.map((t) => t.id)).toEqual(c.five5.map((t) => t.id));
    expect(Math.max(...r.five5.map((t) => far(t.p, cAt.get(t.id)!)))).toBeLessThan(1e-9);
    expect(r.five5.map((t) => r.worldLies.get(t.id)! - F)).toEqual(c.five5.map((t) => cLies.get(t.id)! - c.F));
    expect([r.after.his, r.after.pot]).toEqual([r.before.his - RAISE, r.before.pot + RAISE]);
    expect([r.end.his, r.end.pot]).toEqual([c.end.his, c.end.pot]);
    expect(r.off).toBe(0);
    expect(r.rollAwayAt - F - cRoll.away).toBeLessThanOrEqual(5);
    expect(r.five5.filter((t) => t.where === "table" && t.data.path !== true).length).toBe(WORTH);
  });

  for (const [FIVE, PLACED] of [[24, false], [25, false], [24, true]] as const) {
    it(`REGISTERED${PLACED ? ", CONSTRUCTED ALTERNATE PLACEMENT (B9160; put by this test, laid by no night)" : ""}, the five stacks' touch +${FIVE} (the roll's let go +24): the roll is stamped his own "roll_in" and lies where it lay until its touch, away after its let go; the five are made at the roll's place, three the raise's and two his own "change_out", all with the break's tick; none is seen before its touch nor anywhere but at the hand; the lying stack is live and seen where it lies until its touch; the ids and the counts are as before`, () => {
      const r = run(FIVE, "yes", false, PLACED);
      const F = r.F;
      if (PLACED) {
        // The made places are the ones the break was read at (they stayed put over 30 ticks before the push), the
        // roll and the lying stack are not one in another there, and no other thing on the table is at either.
        const others = r.world.things.list.filter((t) => t && t !== r.roll && t !== r.lies && !r.five5.includes(t) && t.where === "table");
        const near = others.map((t) => ({ id: t.id, roll: flat(t.p, r.lay) - (Math.hypot(kindOf(t.kind).size[0], kindOf(t.kind).size[2]) + Math.hypot(kindOf("roll").size[0], kindOf("roll").size[2])) / 2, lies: flat(t.p, r.liesAt) - (Math.hypot(kindOf(t.kind).size[0], kindOf(t.kind).size[2]) + Math.hypot(STACK_W, STACK_D)) / 2 }));
        const least = (k: "roll" | "lies") => near.reduce((a, b) => (b[k] < a[k] ? b : a), { id: "-", roll: Infinity, lies: Infinity });
        console.log(`OWNBREAK CONSTRUCTED PLACEMENT: the roll put at ${mm(r.lay)}, the lying stack at ${mm(r.liesAt)} turned a quarter turn; between their outlines' circles ${((flat(r.lay, r.liesAt) - (Math.hypot(kindOf("roll").size[0], kindOf("roll").size[2]) + Math.hypot(STACK_W, STACK_D)) / 2) * 1000).toFixed(1)} mm; other things on the table ${others.length}, the nearest circle to the roll ${least("roll").id} ${(least("roll").roll * 1000).toFixed(1)} mm, to the lying stack ${least("lies").id} ${(least("lies").lies * 1000).toFixed(1)} mm`);
        expect([r.lay[0], r.lay[2]]).toEqual([ALT.roll[0], ALT.roll[1]]);
        expect([r.liesAt[0], r.liesAt[2]]).toEqual([ALT.lies[0], ALT.lies[1]]);
        expect(flat(r.lay, r.liesAt) - (Math.hypot(kindOf("roll").size[0], kindOf("roll").size[2]) + Math.hypot(STACK_W, STACK_D)) / 2).toBeGreaterThan(0);
        expect(least("roll").roll).toBeGreaterThan(0);
        expect(least("lies").lies).toBeGreaterThan(0);
      }
      const ids = r.five5.map((t) => t.id);
      const pots = r.five5.filter((t) => moneySpotOf(t) === "pot");
      const piles = r.five5.filter((t) => moneySpotOf(t) === "pile");
      const firstFar = r.five5.map((t) => (r.firstSeen.has(t.id) ? flat(r.firstSeen.get(t.id)!.p, r.lay) * 1000 : NaN));
      console.log(`OWNBREAK registered (five touch +${FIVE}): shapes asked ${JSON.stringify(r.shapes)}; the roll at the break ${JSON.stringify(r.atBreak.roll)}, lay ${mm(r.lay)}; ticks it is drawn off its place while not riding ${r.rollMovedLying}; last seen +${r.rollLastSeen - F}, away from +${r.rollAwayAt - F}; TICKS THE ROLL AND A STACK OF ITS CHANGE ARE BOTH SEEN ${r.both}`);
      for (const t of r.five5) console.log(`OWNBREAK ${t.id} ${String(r.atBreak.five.find((x) => x.id === t.id)!.kind)} ${moneySpotOf(t)}: made ${mm(r.atBreak.five.find((x) => x.id === t.id)!.p)} where ${r.atBreak.five.find((x) => x.id === t.id)!.where}; first seen +${(r.firstSeen.get(t.id)?.tick ?? NaN) - F} ${r.firstSeen.get(t.id)?.part} ${(flat(r.firstSeen.get(t.id)?.p ?? [NaN, NaN, NaN], r.lay) * 1000).toFixed(1)} mm in the flat from the roll's place; out of his hand in the world +${(r.worldOut.get(t.id) ?? NaN) - F}; the world lays it +${(r.worldLies.get(t.id) ?? NaN) - F}, drawn lying +${(r.drawnLies.get(t.id) ?? NaN) - F}; longest drawn step ${((r.longest.get(t.id) ?? 0) * 1000).toFixed(1)} mm; at ${mm(t.p)}`);
      console.log(`OWNBREAK the lying stack ${r.lies.id}: ${JSON.stringify(r.atBreak.lies)}, at ${mm(r.liesAt)}; ticks before its touch it is hidden ${r.liesHiddenBeforeTouch}, drawn off its place ${r.liesMovedBeforeTouch}; moves asked of the giver: ${r.seen.map((m) => `${m.thing.slice(-2)} ${m.kind}${m.fromHand ? " fromHand" : ""} nth ${m.nth}/${m.of} own ${String(m.ownBreak !== undefined ? m.ownBreak - F : undefined)} from ${mm(m.from)}`).join("; ")}; givers with no steps ${noSteps.size}; counts his ${r.before.his} to ${r.after.his}, pot ${r.before.pot} to ${r.after.pot}, ticks off ${r.off}; at the end his ${r.end.his} pot ${r.end.pot}`);
      // The stamps, on the break's tick.
      expect([r.atBreak.roll.where, r.atBreak.roll.seat, r.atBreak.roll.kind, r.atBreak.roll.own, r.atBreak.roll.path]).toEqual(["table", MAN, "roll_in", F, true]);
      expect(r.atBreak.roll.t0).toBeGreaterThan(0);
      expect(r.atBreak.five.map((x) => [x.where, x.kind, x.seat, x.own, x.fromHand, x.spot])).toEqual([
        ["man", "raise", MAN, F, true, "pot"], ["man", "raise", MAN, F, true, "pot"], ["man", "raise", MAN, F, true, "pot"],
        ["man", "change_out", MAN, F, true, "pile"], ["man", "change_out", MAN, F, true, "pile"],
      ]);
      expect(Math.max(...r.atBreak.five.map((x) => far(x.p, r.lay)))).toBe(0);
      // (The world has the lying stack on its way from the push's tick, as in every push and as in the control: "air".)
      expect([r.atBreak.lies.where, r.atBreak.lies.kind, r.atBreak.lies.own, r.atBreak.lies.fromHand, r.atBreak.lies.spot]).toEqual(["air", "raise", F, false, "pot"]);
      // The ids: the pot's are the lying one and the first three made; the pile's the last two (as before, the control).
      expect(pots.map((t) => t.id)).toEqual(ids.slice(0, 3));
      expect(piles.map((t) => t.id)).toEqual(ids.slice(3));
      expect(r.took.map((t) => t.id).sort()).toEqual([r.lies.id, ...ids.slice(0, 3)].sort());
      // The giver was asked for every piece, with the break's tick and the roll's place on each.
      expect(r.seen.length).toBe(2 + WORTH);
      expect(r.seen.map((m) => [m.ownBreak, m.ownRoll && far(m.ownRoll, r.lay)])).toEqual(r.seen.map(() => [F, 0]));
      expect(noSteps.size).toBe(0);
      // The roll: where it lay until its touch, away after its let go.
      expect(r.rollMovedLying).toBe(0);
      expect(r.rollAwayAt).toBe(F + 24 + 1);
      // No stack of the change is seen before its touch, and it is first seen at the hand, at the roll's place.
      // (With its touch on the roll's let go tick it is first seen the tick after, when the roll is away: onmove.ts, ownRollStillSeen.)
      expect(r.five5.map((t) => r.firstSeen.get(t.id)!.tick)).toEqual(r.five5.map(() => Math.max(F + FIVE, r.rollAwayAt)));
      expect(r.five5.map((t) => r.firstSeen.get(t.id)!.part)).toEqual(r.five5.map(() => "rides"));
      expect(Math.max(...firstFar)).toBeLessThanOrEqual(60);
      // NO DOUBLE DISPLAY: no tick has the roll and a stack of its change both seen.
      expect(r.both).toBe(0);
      // The world lays each of the pile's stacks on the tick the drawing has it lying; none is out of his hand in the world before his touch.
      expect(piles.map((t) => r.worldLies.get(t.id)! - r.drawnLies.get(t.id)!)).toEqual(piles.map(() => 0));
      // (STATED, not asserted: the world's own way of a stack of the change begins before his hand's touch, so that it ends on
      // the drawn landing, as with the dealer's change: rollways.ts, endChangeWaysWithHand. It is then "air" in the world and not drawn.)
      // The lying stack: live, seen where it lies until its touch.
      expect([r.liesHiddenBeforeTouch, r.liesMovedBeforeTouch]).toEqual([0, 0]);
      // NO STACK IS DRAWN IN ANOTHER on any tick, the let go of the push's four from one pillar too (B9080). MEASURED before
      // the rule (onmove.ts, ownPushMatesUnder), this case: 9 stack-pair ticks, +67 to +69, among the push's four.
      console.log(`OWNBREAK (five touch +${FIVE}) STACK-PAIR TICKS ONE IN ANOTHER ${r.inOne.length}${r.inOne.length ? `: ${r.inOne.join("; ")}` : ""}; the lying stack's longest drawn step ${(r.liesLongest * 1000).toFixed(1)} mm`);
      // ASSERTED from the let go of the push's four (+64) on: that is the table's own way. BEFORE it the places are the
      // made-up giver's hold (it lets a stack of the change go onto the lying one's place before that one's touch):
      // printed, not asserted, and NO measure of the real hand (the wrist's builder's own test has that).
      expect(r.inOne.filter((x) => Number(x.slice(1, x.indexOf(" "))) >= 64)).toEqual([]);
      expect(r.liesLongest).toBeLessThanOrEqual(0.06);
      // No drawn step over 60 mm; the counts are the game's on every tick; all of it lies at the end.
      expect(Math.max(...r.five5.map((t) => r.longest.get(t.id) ?? 0))).toBeLessThanOrEqual(0.06);
      expect([r.after.his, r.after.pot]).toEqual([r.before.his - RAISE, r.before.pot + RAISE]);
      expect(r.off).toBe(0);
      expect(r.five5.filter((t) => t.where === "table" && t.data.path !== true).length).toBe(WORTH);
    });
  }

  it("HOW MANY OF HIS STACKS LAY AT THE BREAK IS WRITTEN ON EVERY PIECE (B9172, the wrist's builder: \"identical roll input cannot distinguish 1 vs 3\"): registered, the roll, the lying stack the push takes, the push's three out of the roll and the two of the change each carry it, and the giver reads it on every move (`ownLying`); nothing registered, or put back at the stamp with no steps, none carries it; ids, counts and the push's stacks' places in the push are the same with and without it", () => {
    const c = run(24, "no");
    const r = run(24, "yes");
    console.log(`OWNBREAK own lying: registered: ${r.ownAtBreak.map((x) => `${x.id} ${String(x.kind)} nth ${String(x.nth)} of ${String(x.of)} lying ${String(x.lying)}`).join("; ")}; the giver's moves: ${r.seen.map((m) => `${m.thing} ${m.kind} ${m.nth}/${m.of} ownLying ${String(m.ownLying)}`).join("; ")}; nothing registered: ${c.ownAtBreak.map((x) => `${x.id} ${String(x.kind)} nth ${String(x.nth)} of ${String(x.of)} lying ${String(x.lying)}`).join("; ")}`);
    expect(r.ownAtBreak.map((x) => x.lying)).toEqual(r.ownAtBreak.map(() => 1));
    expect(r.ownAtBreak.length).toBe(2 + WORTH);
    expect(r.seen.length).toBe(2 + WORTH);
    expect(r.seen.map((m) => m.ownLying)).toEqual(r.seen.map(() => 1));
    expect(r.shapes[0]!.lying).toBe(1);
    // Nothing registered: no piece carries it.
    expect(c.ownAtBreak.map((x) => x.lying)).toEqual(c.ownAtBreak.map(() => undefined));
    expect(c.seen.map((m) => m.ownLying)).toEqual(c.seen.map(() => undefined));
    // The stacks' ids are the same in both, and so is the place in the push of each stack the push takes (the lying one
    // the lowest, then the first made of the roll); the two of the change keep the place they were made with, of the
    // roll's five (unstamped where nothing is registered, as before). The counts are the game's.
    expect(r.ownAtBreak.slice(1).map((x) => x.id)).toEqual(c.ownAtBreak.slice(1).map((x) => x.id));
    expect(r.ownAtBreak.slice(1, 1 + RAISE).map((x) => [x.kind, x.nth, x.of])).toEqual(c.ownAtBreak.slice(1, 1 + RAISE).map((x) => [x.kind, x.nth, x.of]));
    expect(r.ownAtBreak.slice(1, 1 + RAISE).map((x) => [x.kind, x.nth, x.of])).toEqual(Array.from({ length: RAISE }, (_, n) => ["raise", n, RAISE]));
    expect(r.ownAtBreak.slice(1 + RAISE).map((x) => [x.kind, x.nth, x.of])).toEqual(Array.from({ length: WORTH + 1 - RAISE }, (_, n) => ["change_out", RAISE - 1 + n, WORTH]));
    expect(c.ownAtBreak.slice(1 + RAISE).map((x) => [x.kind, x.nth, x.of])).toEqual(c.ownAtBreak.slice(1 + RAISE).map(() => [undefined, undefined, undefined]));
    expect([r.after.his, r.after.pot, r.end.his, r.end.pot, r.off]).toEqual([c.after.his, c.after.pot, c.end.his, c.end.pot, 0]);
    // Put back at the stamp (registered, the giver has no steps): it is taken off with the break's tick.
    forgetNoSteps();
    const f = run(24, "yes", true);
    expect(f.ownAtBreak.map((x) => x.lying)).toEqual(f.ownAtBreak.map(() => 1));
    expect(f.stampAt).toBeGreaterThan(0);
    expect(f.ownLyingLeftAtStamp).toBe(0);
  });
});

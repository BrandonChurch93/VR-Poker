// SAL'S OWN ROLL, BROKEN FOR A RAISE OF FOUR WITH ONE OF HIS STACKS LYING (the lead's B9680, Dec 16, 2026: "continue
// with the seed 3 raise. Keep his raise and all spent-stack ownership explicit").
//
// WHAT WAS MEASURED IN THE NIGHT (tests/table.awardride SEED=3 on d0e431a6e6, night.first): roll.Sal.0 out of Sal's
// money on tick 56796 for a raise of four, one of his stacks lying 117 mm from the roll on the felt; that stack
// stamped "raise 0/4", not from his hand; five made of the roll, three stamped "raise 1/4 .. 3/4 from his hand", two
// his change ("change_out 3/5, 4/5"); nothing of the break was his hand's move ("OWN BREAK UNREGISTERED"). His
// action "raise", variant 2, 56800 to 56856.
//
// A MADE WORLD (no seed or tick of the night is written here): of his stacks one lies, the lowest of his SECOND pile
// (as in the night read: his first pile's place is empty), and one roll; a raise takes the lying one and breaks the
// roll. The giver is HIS REAL ONE (registerSalHandSteps), on the rough men seated from the files on disk.
// HIS FIRST PILE'S PLACE IS FURTHER FROM THE ROLL THAN THREE WHOLE STEPS OF HIS CARRY (SAL_OWN_RAISE_LYING.carrySteps):
// THE FAR WAY (the lead's B9708: "the 160 mm first pile ... without an extra payout or a missing cash hop"). Held
// before it (42cd929693): that break not taken as his hand's, the money the same. Held now: the same witness as his
// second pile's, with his stack in his first pile, for a raise of four and of five.
// AT REST (the lead's B9616, B9680): the lying one and three of the roll's five are no one's, in the pot; the two
// unspent are his, in his piles. Nothing here says his real hand reaches any of it, or that no stack is drawn in
// another: tests/table.awardride SEED=3 reads the bones and the drawing.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { ManName } from "../src/game/events";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import { system } from "../src/scenes/table";
import { moneyOf, potOf, pushToPot, worthOf } from "../src/scenes/table/money";
import { forgetNoSteps, noSteps, type HandSteps } from "../src/scenes/table/handsteps";
import { stepsOnMove } from "../src/scenes/table/onmove";
import { bakeSalHoldTracks, registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { playedFor } from "../src/scenes/sal/built/played";
import { seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { readTheList } from "../src/sound/testing/listread";

const clock = clockNumbers(config);
const MAN = "Sal" as ManName;
const WORTH = Math.round(config.game.rollValue / config.game.stackValue);
/** The raise of the night read above: four, his lying one and three of the roll's five. */
const RAISE = WORTH - 1;
/** The ticks of his "raise" in the night read above (56800 to 56856). */
const LEN = 56;
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const mm = (p: readonly number[]) => `(${p.map((q) => (q * 1000).toFixed(0)).join(", ")})`;

let seated: SeatedMen;
const takeAway: (() => void)[] = [];
beforeAll(async () => {
  await readTheList();
  seated = await seatThree("rough");
}, 120000);
afterAll(() => seated?.leave());
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});

const run = (variant: number, raise: number, pile: number) => {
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
  // Made: of his stacks only the lowest of his pile `pile` lies; his first roll lies where the table laid it.
  const stacks = moneyOf(world.things, MAN).filter((s) => s.kind === "stack");
  const lies = stacks.filter((t) => t.data.pile === pile).sort((a, b) => a.p[1] - b.p[1])[0]!;
  for (const t of stacks) if (t !== lies) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
  const rolls = moneyOf(world.things, MAN).filter((t) => t.kind === "roll");
  const roll = rolls[0]!;
  for (const t of rolls.slice(1)) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
  const counts = () => ({ his: worthOf(moneyOf(world.things, MAN)), pot: worthOf(potOf(world.things)) });
  const man = (action: string, v: number, since: number, until: number) => {
    (world.men as Record<string, unknown>)[MAN] = { action, variant: v, actionSince: since, actionUntil: until, args: [], queue: [] };
  };
  takeAway.push(registerSalHandSteps(seated.men.Sal as never, config));
  const lay: Vec3 = [roll.p[0], roll.p[1], roll.p[2]];
  const lieAt: Vec3 = [lies.p[0], lies.p[1], lies.p[2]];
  const before = counts();
  const madeBefore = world.things.list.filter((t) => t && t.kind === "stack" && t.id.startsWith(`stack.${MAN}.`)).length;
  const F = tick;
  man("raise", variant, F, F + LEN);
  const took = pushToPot(world.things, MAN, raise, F, clock, { seat: MAN, kind: "raise" });
  const after = counts();
  const five = world.things.list.filter((t): t is Thing => !!t && t.kind === "stack" && t.id.startsWith(`stack.${MAN}.`)).slice(madeBefore);
  const atBreak = {
    roll: { seat: roll.data.mvSeat, kind: roll.data.mvKind, own: roll.data.mvOwn },
    lies: { id: lies.id, seat: lies.data.mvSeat, kind: lies.data.mvKind, nth: lies.data.mvNth, of: lies.data.mvOf, own: lies.data.mvOwn, fromHand: lies.data.mvFromHand === true },
    five: five.map((t) => ({ id: t.id, seat: t.data.mvSeat, kind: t.data.mvKind, nth: t.data.mvNth, of: t.data.mvOf, own: t.data.mvOwn, fromRoll: far([t.p[0], 0, t.p[2]], [lay[0], 0, lay[2]]) })),
  };
  let off = 0, alone = 0;
  const withSteps = new Set<string>();
  const firstRead = new Map<string, HandSteps>(), lastRead = new Map<string, HandSteps>();
  const stepless = new Map<string, number>();
  for (let k = 0; k < LEN + 90; k++) {
    if (tick === F + LEN) man("idle", 0, F + LEN, F + LEN + 6000);
    step();
    const c = counts();
    if (c.his !== after.his || c.pot !== after.pot) off++;
    if (roll.data.mvAlone === true) alone++;
    for (const t of [roll, lies, ...five]) {
      if (typeof t.data.mvKind !== "string" || t.where === "away") continue;
      const sm = stepsOnMove(world.things.list as Thing[], t);
      if (sm) {
        withSteps.add(t.id);
        if (!sm.alone) {
          if (!firstRead.has(t.id)) firstRead.set(t.id, sm.steps);
          lastRead.set(t.id, sm.steps);
        }
      } else if (t.data.path === true) stepless.set(t.id, (stepless.get(t.id) ?? 0) + 1);
    }
  }
  const hands = [roll, lies, ...five].map((t) => {
    const a = firstRead.get(t.id), b = lastRead.get(t.id);
    if (!a || !b) return { id: t.id, touch: NaN, letGo: NaN, differs: NaN, carried: NaN };
    let differs = Math.max(Math.abs(a.touch - b.touch), Math.abs(a.letGo - b.letGo));
    for (let k = b.letGo; k >= b.touch; k--) differs = Math.max(differs, far(a.holdAt(k), b.holdAt(k)));
    return { id: t.id, touch: a.touch - F, letGo: a.letGo - F, differs, carried: far(a.holdAt(a.touch), a.holdAt(a.letGo)) };
  });
  const restOf = (t: Thing) => ({ id: t.id, owner: t.owner, spot: String(t.data.spot), onWay: t.data.path === true, where: t.where });
  const atRest = counts();
  const rest = { lies: restOf(lies), five: five.map(restOf), roll: { owner: roll.owner, spot: String(roll.data.spot), where: roll.where } };
  const tracks = bakeSalHoldTracks(seated.men.Sal as never);
  const clip = playedFor("raise", variant, new Set(tracks.keys())).name;
  return { clip, rest, atRest, hands, rollMark: roll.data.mvOwn, F, lay, lieAt, before, after, took, atBreak, off, alone, withSteps: [...withSteps].sort(), stepless: [...stepless].sort(), counted: [...noSteps].filter(([k]) => k.startsWith(`${MAN} `)).sort() };
};

describe("Sal's own roll, broken for a raise of four with one of his stacks lying, is his hand's move (B9680)", () => {
  // THE PERFORMANCE OF THE NIGHT READ ABOVE: raise variant 2. `raise`: the stacks of the raise, his lying one among them.
  const judge = (raise: number, pile = 1) => {
    const OUT_OF_ROLL = raise - 1;
    const r = run(2, raise, pile);
    console.log(
      `SAL OWN RAISE LYING of ${raise}, variant 2, performance ${r.clip}: the push on tick ${r.F}, his action "raise" from it, ${LEN} ticks. His roll lay at ${mm(r.lay)} mm, his stack at ${mm(r.lieAt)} mm, ${(far(r.lay, r.lieAt) * 1000).toFixed(0)} mm apart. ` +
        `His money ${r.before.his} -> ${r.after.his}, the pot ${r.before.pot} -> ${r.after.pot}; ticks the money differs after: ${r.off}. ` +
        `ON THE BREAK'S TICK the roll: seat ${String(r.atBreak.roll.seat)} kind ${String(r.atBreak.roll.kind)} own mark ${String(r.atBreak.roll.own)}; his stack that lay: ${String(r.atBreak.lies.kind)} ${String(r.atBreak.lies.nth)}/${String(r.atBreak.lies.of)} own ${String(r.atBreak.lies.own)}${r.atBreak.lies.fromHand ? " FROM HIS HAND" : ""}; the ${r.atBreak.five.length} made: ` +
        r.atBreak.five.map((t) => `${t.id.replace("stack.", "")} ${String(t.kind)} ${String(t.nth)}/${String(t.of)} own ${String(t.own)} (${(t.fromRoll * 1000).toFixed(1)} mm flat from the roll)`).join("; ") +
        `. OVER THE ACTION pieces with a hand's steps: ${r.withSteps.join(", ") || "none"}; on a way with none (id, ticks): ${r.stepless.map(([id, n]) => `${id} ${n}`).join(", ") || "none"}; ` +
        `counted with no steps: ${r.counted.map(([k, n]) => `${k} ${n}`).join(", ") || "none"}; ticks the roll is marked gone alone: ${r.alone}. ` +
        `HIS HAND (ticks from the push; touch, let go, carried mm, first and last reading differ mm): ${r.hands.map((h) => `${h.id.replace("stack.", "")} +${h.touch} +${h.letGo} ${(h.carried * 1000).toFixed(1)} ${(h.differs * 1000).toFixed(6)}`).join("; ")}. ` +
        `AT REST: his stack that lay owner ${String(r.rest.lies.owner)} spot ${r.rest.lies.spot}${r.rest.lies.onWay ? " ON A WAY" : ""}; ${r.rest.five.map((t) => `${t.id.replace("stack.", "")} owner ${String(t.owner)} spot ${t.spot}${t.onWay ? " ON A WAY" : ""}`).join("; ")}; the roll: spot ${r.rest.roll.spot}, ${r.rest.roll.where}.`,
    );
    // The game's counts are as ever: the raise's stacks of his in the pot, none made or lost.
    expect(r.took, "stacks the push took").toHaveLength(raise);
    expect(r.after.his + r.after.pot, "his money and the pot").toBe(r.before.his + r.before.pot);
    expect(r.off, "ticks the money differs after the push").toBe(0);
    // THE WITNESS: the break is written as his own hand's move on its tick, the lying stack with it, not from his hand.
    expect({ seat: r.atBreak.roll.seat, kind: r.atBreak.roll.kind, own: r.atBreak.roll.own }, "the roll on the break's tick").toEqual({ seat: MAN, kind: "roll_in", own: r.F });
    expect({ kind: r.atBreak.lies.kind, nth: r.atBreak.lies.nth, of: r.atBreak.lies.of, own: r.atBreak.lies.own, fromHand: r.atBreak.lies.fromHand }, "his stack that lay on the break's tick").toEqual({ kind: "raise", nth: 0, of: raise, own: r.F, fromHand: false });
    expect(r.atBreak.five, "the stacks made of the roll").toHaveLength(WORTH);
    for (const t of r.atBreak.five) {
      expect(t.own, `${t.id}: the break's mark`).toBe(r.F);
      expect(t.fromRoll, `${t.id}: made at the roll's place, flat metres from it`).toBeLessThan(1e-6);
    }
    expect(r.atBreak.five.filter((t) => t.kind === "raise"), "of the five, stamped for the raise").toHaveLength(OUT_OF_ROLL);
    expect(r.atBreak.five.filter((t) => t.kind === "change_out"), "of the five, his change").toHaveLength(WORTH - OUT_OF_ROLL);
    // And it stays his hand's.
    expect(r.alone, "ticks the roll is marked gone alone").toBe(0);
    expect(r.stepless, "pieces on a way with no hand's steps").toEqual([]);
    expect(r.counted, "moves of his counted with no steps").toEqual([]);
    expect(r.withSteps, "the roll has a hand's steps").toContain(`roll.${MAN}.0`);
    expect(r.rollMark, "the break is not taken back").toBe(r.F);
    // THE ORDER OF HIS HAND: the roll first and still; the five the tick after its let go; his stack that lies after
    // them; the four of the raise let go on one tick; his change carried, and not let go before the four: the
    // highest of it after them; each piece's steps read the same first and last.
    const [rollH, liesH, ...fiveH] = r.hands;
    const outH = fiveH.filter((h) => r.atBreak.five.find((t) => t.id === h.id)!.kind === "raise");
    const keptH = fiveH.filter((h) => r.atBreak.five.find((t) => t.id === h.id)!.kind === "change_out");
    for (const h of r.hands) {
      expect(Number.isFinite(h.touch) && Number.isFinite(h.letGo), `${h.id}: read with a hand's steps`).toBe(true);
      expect(h.differs, `${h.id}: its steps as first read and as last read, asked backwards`).toBeLessThan(1e-12);
    }
    expect(rollH!.carried, "the roll is not carried").toBeLessThan(1e-12);
    expect(rollH!.touch, "his fingers on the roll before its let go").toBeLessThan(rollH!.letGo);
    for (const h of fiveH) expect(h.touch, `${h.id}: his from the tick after the roll's let go`).toBe(rollH!.letGo + 1);
    expect(liesH!.touch, "his stack that lies is his hand's after the five").toBeGreaterThan(fiveH[0]!.touch);
    for (const h of outH) expect(h.letGo, `${h.id}: the raise is let go on one tick`).toBe(liesH!.letGo);
    for (const h of keptH) {
      expect(h.carried, `${h.id}: his change is carried in his grip, metres`).toBeGreaterThan(0.003);
      expect(h.letGo, `${h.id}: his change is not let go before the four`).toBeGreaterThanOrEqual(liesH!.letGo);
    }
    expect(Math.max(...keptH.map((h) => h.letGo)), "the highest of his change is let go after the four").toBeGreaterThan(liesH!.letGo);
    // AT REST (B9616, B9680): the lying one and three of the five no one's in the pot; the two unspent his, in his piles.
    expect({ owner: r.rest.lies.owner, spot: r.rest.lies.spot, onWay: r.rest.lies.onWay }, "his stack that lay, at rest").toEqual({ owner: null, spot: "pot", onWay: false });
    const paid = r.rest.five.filter((t) => t.owner === null && t.spot === "pot" && !t.onWay);
    const kept = r.rest.five.filter((t) => t.owner === MAN && t.spot === "pile" && !t.onWay && t.where === "table");
    expect(paid.length + kept.length, "the roll's five at rest: paid into the pot or unspent in his pile").toBe(WORTH);
    expect(paid, "the raise with one lying takes one less of the roll").toHaveLength(OUT_OF_ROLL);
    expect(kept, "the rest is left as change in his piles").toHaveLength(WORTH - OUT_OF_ROLL);
    // CASH (B9680): his money and the pot are the same sum after the push and at rest; the six pieces are six.
    expect(1 + paid.length + kept.length, "his lying stack and the roll's five, at rest").toBe(WORTH + 1);
    expect(r.atRest.his + r.atRest.pot, "his money and the pot at rest").toBe(r.before.his + r.before.pot);
    expect(r.atRest.pot - r.before.pot, "the pot's gain at rest, stacks").toBe(raise);
    expect(r.before.his - r.atRest.his, "his loss at rest, stacks").toBe(raise);
    expect(paid.map((t) => t.id).sort(), "the paid are those stamped for the raise").toEqual(r.atBreak.five.filter((t) => t.kind === "raise").map((t) => t.id).sort());
    expect({ spot: r.rest.roll.spot, where: r.rest.roll.where }, "the roll is spent").toEqual({ spot: "gone", where: "away" });
  };
  it("raise of four, variant 2: his lying stack and three of his roll's five paid, two his change", () => judge(RAISE));
  // ONE OF CHANGE (the lead's B9680: "one-change branch coverage"): no night read has it.
  it("raise of five, variant 2: his lying stack and four of his roll's five paid, one his change", () => judge(RAISE + 1));
  // HIS FIRST PILE'S PLACE (B9708): the far way, the same witness.
  it("raise of four, variant 2, his stack lying in his first pile: the far way, his hand's move", () => judge(RAISE, 0));
  it("raise of five, variant 2, his stack lying in his first pile: the far way, one his change", () => judge(RAISE + 1, 0));
  // A FORCED NEGATIVE (the lead's B9771: "add a forced negative with an unsupported combination"): a raise of three
  // with one lying leaves three of change, a shape with no way of his hand (`salOwnRaiseLyingTakes`: one or two of
  // change). Not taken as his hand's move; the money as ever. (It replaces the first pile's negative of 42cd929693.)
  it("raise of three, variant 2, one lying, three of change: no way of his hand, the break is not his hand's", () => {
    const r = run(2, RAISE - 1, 1);
    console.log(
      `SAL OWN RAISE LYING, RAISE OF THREE (unsupported): his roll lay at ${mm(r.lay)} mm, his stack at ${mm(r.lieAt)} mm, ${(far(r.lay, r.lieAt) * 1000).toFixed(0)} mm apart. His money ${r.before.his} -> ${r.after.his} -> ${r.atRest.his}, the pot ${r.before.pot} -> ${r.after.pot} -> ${r.atRest.pot}; ticks the money differs after: ${r.off}. ` +
        `ON THE BREAK'S TICK the roll: seat ${String(r.atBreak.roll.seat)} kind ${String(r.atBreak.roll.kind)} own mark ${String(r.atBreak.roll.own)}; his stack that lay: ${String(r.atBreak.lies.kind)} ${String(r.atBreak.lies.nth)}/${String(r.atBreak.lies.of)} own ${String(r.atBreak.lies.own)}; the ${r.atBreak.five.length} made: ` +
        r.atBreak.five.map((t) => `${t.id.replace("stack.", "")} ${String(t.kind)} ${String(t.nth)}/${String(t.of)} own ${String(t.own)}`).join("; ") +
        `. Pieces with a hand's steps: ${r.withSteps.join(", ") || "none"}; on a way with none (id, ticks): ${r.stepless.map(([id, n]) => `${id} ${n}`).join(", ") || "none"}; ticks the roll is marked gone alone: ${r.alone}. ` +
        `AT REST: his stack that lay owner ${String(r.rest.lies.owner)} spot ${r.rest.lies.spot}; ${r.rest.five.map((t) => `${t.id.replace("stack.", "")} owner ${String(t.owner)} spot ${t.spot}${t.onWay ? " ON A WAY" : ""}`).join("; ")}; the roll: spot ${r.rest.roll.spot}, ${r.rest.roll.where}.`,
    );
    expect(r.atBreak.roll.own, "the roll carries no mark of his own hand's break").toBeUndefined();
    for (const t of [r.atBreak.lies, ...r.atBreak.five]) expect(t.own, `${t.id}: no mark of his own hand's break`).toBeUndefined();
    expect(r.took, "stacks the push took").toHaveLength(RAISE - 1);
    expect(r.off, "ticks the money differs after the push").toBe(0);
    expect(r.atRest.his + r.atRest.pot, "his money and the pot at rest").toBe(r.before.his + r.before.pot);
    expect(r.atRest.pot - r.before.pot, "the pot's gain at rest, stacks").toBe(RAISE - 1);
  });
  // NOT COVERED, SAID SO: his raise variants 0 and 1; a shape with more than two of change beyond the raise of three above; what is drawn and what his bones reach (tests/table.awardride SEED=3, two of change).
});

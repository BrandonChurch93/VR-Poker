// SAL'S OWN ROLL, BROKEN FOR AN ANTE OF ONE (the lead's B9725, Dec 16, 2026: "prioritize seed 9 ante at 22929 ...
// Start with the real unregistered sequence there, cover with a red-before/green-after test").
//
// WHAT WAS MEASURED IN THE NIGHT (a probe on d0e431a6e6, night.first seed 9): roll.Sal.0 out of Sal's money on tick
// 22929 for an ante of one, none of his stacks lying or on a way (the table's shape: stacks 1, worth 5, lying 0,
// loose 0); five stacks made on that tick at his hold point, one stamped "ante 0/1 from his hand", the four his
// change with no stamp, on ways of their own to his second, first, second and first pile; nothing of the break
// stamped as his hand's move (tests/table.awardride SEED=9: "no hand's move registered for it"). His action "ante",
// variant 2, 22932 to 22984.
//
// A MADE WORLD (not a replay): Sal has no stack and one roll; an ante of one breaks
// the roll. The giver is HIS REAL ONE, registered as his scene registers it (registerSalHandSteps), on the rough men
// seated from the files on disk. The real puppet chooses his variant on the next body step. Exercise every phase of
// the table mark in that interval (B10633: seed 9 debits at 22929, marks at 22930 and acts from 22932).
// RED BEFORE (d0e431a6e6): the roll carries no stamp on the break's tick.
// AT REST: the roll's five are five: the one paid no one's in the pot, the four unspent his, in his piles.
// Nothing here says his real hand reaches any of it: tests/table.awardride SEED=9 reads the bones.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { ManName } from "../src/game/events";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import { showsSystem, system } from "../src/scenes/table";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { forgetNoSteps, noSteps, type HandSteps } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { CHARACTERS } from "../src/scenes/sal/puppet/api";
import { makeManSystem, ownBreakWaitsFor } from "../src/scenes/sal/puppet/system";
import { bakeSalHoldTracks, registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { playedFor } from "../src/scenes/sal/built/played";
import { seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { readTheList } from "../src/sound/testing/listread";

const clock = clockNumbers(config);
const MAN = "Sal" as ManName;
const WORTH = Math.round(config.game.rollValue / config.game.stackValue);
const ANTE = 1;
/** The ticks of his "ante" in the night read above (22932 to 22984). */
const LEN = 52;
/** The ticks of a step of his body. */
const K = Math.round(config.clock.tickHz / config.clock.puppetStepHz);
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

const run = (delay: number) => {
  const seed = 9;
  const world: World = emptyWorld(config, seed);
  const ctx: Ctx = { config, random: createRandom(seed), clock };
  system.init(world, ctx);
  const puppet = makeManSystem(CHARACTERS.Sal, { places: false });
  puppet.init(world, ctx);
  // The real order (core/systems.ts): the table consumes yesterday's events, the game publishes this tick's
  // payment, showsSystem marks it for the next tick, then Sal responds. Draw from the resulting world.tick.
  const step = (pay = false) => {
    const tick = world.tick;
    const inputs = stillInputs(tick, config);
    system.step(world, inputs, tick, ctx);
    world.game.happenings = pay ? [{ kind: "ante_paid", seat: MAN, stacks: ANTE, dollars: ANTE * config.game.stackValue, allIn: false, tick, hand: 4 }] : [];
    showsSystem.step(world, inputs, tick, ctx);
    if (pay) expect(ownBreakWaitsFor(world.things, MAN), "before Sal sees ante_paid").toBe(true);
    puppet.step(world, inputs, tick, ctx);
    world.tick = tick + 1;
  };
  const since = 8 * K;
  const F = since - delay;
  while (world.tick < F - 1) step();
  // Made: none of his stacks lies; his first roll lies where the table laid it.
  for (const t of moneyOf(world.things, MAN).filter((s) => s.kind === "stack")) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
  const rolls = moneyOf(world.things, MAN).filter((t) => t.kind === "roll");
  const roll = rolls[0]!;
  for (const t of rolls.slice(1)) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
  const counts = () => ({ his: worthOf(moneyOf(world.things, MAN)), pot: worthOf(potOf(world.things)) });
  takeAway.push(registerSalHandSteps(seated.men.Sal as never, config));
  const lay: Vec3 = [roll.p[0], roll.p[1], roll.p[2]];
  const before = counts();
  const madeBefore = world.things.list.filter((t) => t && t.kind === "stack" && t.id.startsWith(`stack.${MAN}.`)).length;
  const alreadyIn = new Set(potOf(world.things).map((t) => t.id));
  step(true);
  const took = potOf(world.things).filter((t) => !alreadyIn.has(t.id));
  expect(world.tick).toBe(F);
  const after = counts();
  const five = world.things.list.filter((t): t is Thing => !!t && t.kind === "stack" && t.id.startsWith(`stack.${MAN}.`)).slice(madeBefore);
  const atBreak = {
    roll: { seat: roll.data.mvSeat, kind: roll.data.mvKind, own: roll.data.mvOwn },
    five: five.map((t) => ({ id: t.id, seat: t.data.mvSeat, kind: t.data.mvKind, nth: t.data.mvNth, of: t.data.mvOf, own: t.data.mvOwn, fromRoll: far([t.p[0], 0, t.p[2]], [lay[0], 0, lay[2]]) })),
  };
  let off = 0, alone = 0, sumOff = 0;
  const withSteps = new Set<string>();
  const firstRead = new Map<string, HandSteps>(), lastRead = new Map<string, HandSteps>();
  const stepless = new Map<string, number>();
  const firstVisible = new Map<string, number>();
  let lastRoll = -1, both = 0, pending = 0, movedEarly = 0;
  let variant = -1;
  for (let k = 0; k < delay + LEN + 90; k++) {
    const now = world.tick;
    if (now === since) {
      const sal = world.men.Sal;
      variant = sal.variant;
      expect([sal.action, variant, sal.actionSince, sal.actionUntil]).toEqual(["ante", 2, since, since + LEN]);
    }
    const drawn = roll.where === "away" ? null : drawnOnMove(world, roll, now);
    const rollSeen = roll.where !== "away" && !drawn?.hidden;
    if (rollSeen) lastRoll = now;
    if (now < since + 6 * K && (!rollSeen || far(drawn?.p ?? roll.p, lay) > 1e-6)) movedEarly++;
    for (const t of five) {
      const d = drawnOnMove(world, t, now);
      if (d ? d.hidden : t.where === "man" || t.where === "away") continue;
      if (!firstVisible.has(t.id)) firstVisible.set(t.id, now);
      if (rollSeen) both++;
    }
    if (now <= since) {
      // At 'since' his pose is already written, but the table has not read that new pose yet.
      if (now < since) {
        pending++;
        expect(world.men.Sal.action).not.toBe("ante");
      }
      expect(ownBreakWaitsFor(world.things, MAN)).toBe(true);
      for (const t of [roll, ...five]) {
        expect([t.data.mvOwn, t.data.mvSince, t.data.mvAlone], t.id).toEqual([F, undefined, undefined]);
      }
    } else if (now === since + 1) {
      expect(ownBreakWaitsFor(world.things, MAN)).toBe(false);
      for (const t of [roll, ...five]) {
        expect([t.data.mvOwn, t.data.mvSince, t.data.mvAction, t.data.mvVariant], t.id).toEqual([F, since, "ante", 2]);
      }
    }
    const c = counts();
    if (c.his !== after.his || c.pot !== after.pot) off++;
    if (c.his + c.pot !== before.his + before.pot) sumOff++;
    if (roll.data.mvAlone === true) alone++;
    for (const t of [roll, ...five]) {
      if (typeof t.data.mvKind !== "string" || t.where === "away") continue;
      const sm = stepsOnMove(world.things.list as Thing[], t);
      if (sm) {
        withSteps.add(t.id);
        if (!sm.alone) {
          if (!firstRead.has(t.id)) firstRead.set(t.id, sm.steps);
          lastRead.set(t.id, sm.steps);
        }
      } else if (now > since && t.data.path === true) stepless.set(t.id, (stepless.get(t.id) ?? 0) + 1);
    }
    step();
  }
  const hands = [roll, ...five].map((t) => {
    const a = firstRead.get(t.id), b = lastRead.get(t.id);
    if (!a || !b) return { id: t.id, touch: NaN, letGo: NaN, differs: NaN, carried: NaN, stepMost: NaN };
    let differs = Math.max(Math.abs(a.touch - b.touch), Math.abs(a.letGo - b.letGo));
    for (let k = b.letGo; k >= b.touch; k--) differs = Math.max(differs, far(a.holdAt(k), b.holdAt(k)));
    // The most its hold goes in a step of his body, from its touch to its let go.
    let stepMost = 0;
    for (let k = a.touch + K; k <= a.letGo; k++) stepMost = Math.max(stepMost, far(a.holdAt(k), a.holdAt(k - K)));
    return { id: t.id, touch: a.touch - since, letGo: a.letGo - since, differs, carried: far(a.holdAt(a.touch), a.holdAt(a.letGo)), stepMost };
  });
  const restOf = (t: Thing) => ({ id: t.id, owner: t.owner, spot: String(t.data.spot), onWay: t.data.path === true, where: t.where });
  const rest = { five: five.map(restOf), roll: { owner: roll.owner, spot: String(roll.data.spot), where: roll.where } };
  const tracks = bakeSalHoldTracks(seated.men.Sal as never);
  const clip = playedFor("ante", variant, new Set(tracks.keys())).name;
  return { clip, sumOff, rest, hands, rollMark: roll.data.mvOwn, F, since, pending, firstVisible, lastRoll, both, movedEarly, lay, before, after, took, atBreak, off, alone, withSteps: [...withSteps].sort(), stepless: [...stepless].sort(), counted: [...noSteps].filter(([k]) => k.startsWith(`${MAN} `)).sort() };
};

describe("Sal's own roll, broken for an ante of one, is his hand's move (B9725)", () => {
  // THE PERFORMANCE OF THE NIGHT READ ABOVE: ante variant 2.
  it.each(Array.from({ length: K }, (_, d) => d))("ante after %i ticks: none lying, one paid, four his change", (delay) => {
    const r = run(delay);
    console.log(
      `SAL OWN ANTE variant 2, performance ${r.clip}: marked ${r.F}, ante from ${r.since}, ${LEN} ticks. His roll lay at ${mm(r.lay)} mm. Last roll ${r.lastRoll}, first stacks ${[...r.firstVisible.values()]}, both ${r.both}. ` +
        `His money ${r.before.his} -> ${r.after.his}, the pot ${r.before.pot} -> ${r.after.pot}; ticks the money differs after: ${r.off}; ticks his money and the pot are not the sum before: ${r.sumOff}. ` +
        `ON THE BREAK'S TICK the roll: seat ${String(r.atBreak.roll.seat)} kind ${String(r.atBreak.roll.kind)} own mark ${String(r.atBreak.roll.own)}; the ${r.atBreak.five.length} made: ` +
        r.atBreak.five.map((t) => `${t.id.replace("stack.", "")} ${String(t.kind)} ${String(t.nth)}/${String(t.of)} own ${String(t.own)} (${(t.fromRoll * 1000).toFixed(1)} mm flat from the roll)`).join("; ") +
        `. OVER THE ACTION pieces with a hand's steps: ${r.withSteps.join(", ") || "none"}; on a way with none (id, ticks): ${r.stepless.map(([id, n]) => `${id} ${n}`).join(", ") || "none"}; ` +
        `counted with no steps: ${r.counted.map(([k, n]) => `${k} ${n}`).join(", ") || "none"}; ticks the roll is marked gone alone: ${r.alone}. ` +
        `HIS HAND (ticks from the action; touch, let go, carried mm, the most in a step of his body mm, first and last reading differ mm): ${r.hands.map((h) => `${h.id.replace("stack.", "")} +${h.touch} +${h.letGo} ${(h.carried * 1000).toFixed(1)} ${(h.stepMost * 1000).toFixed(1)} ${(h.differs * 1000).toFixed(6)}`).join("; ")}. ` +
        `AT REST: ${r.rest.five.map((t) => `${t.id.replace("stack.", "")} owner ${String(t.owner)} spot ${t.spot}${t.onWay ? " ON A WAY" : ""}`).join("; ")}; the roll: spot ${r.rest.roll.spot}, ${r.rest.roll.where}.`,
    );
    // The game's counts are as ever: one of his in the pot, none made or lost, on every tick.
    expect(r.took, "stacks the push took").toHaveLength(ANTE);
    expect(r.after.his + r.after.pot, "his money and the pot").toBe(r.before.his + r.before.pot);
    expect({ his: r.before.his - r.after.his, pot: r.after.pot - r.before.pot }, "one out of his money, one into the pot").toEqual({ his: ANTE, pot: ANTE });
    expect(r.off, "ticks the money differs after the push").toBe(0);
    expect(r.sumOff, "ticks his money and the pot are not the sum before").toBe(0);
    expect(r.clip).toBe("sal.action.push-a-bet.3");
    expect(r.pending).toBe(delay);
    expect(r.movedEarly, "roll missing or displaced before his touch").toBe(0);
    expect(r.both, "change or payment seen with the roll").toBe(0);
    expect(r.firstVisible.size).toBe(WORTH);
    // THE WITNESS (red before): the break is written as his own hand's move on its tick.
    expect({ seat: r.atBreak.roll.seat, kind: r.atBreak.roll.kind, own: r.atBreak.roll.own }, "the roll on the break's tick").toEqual({ seat: MAN, kind: "roll_in", own: r.F });
    expect(r.atBreak.five, "the stacks made of the roll").toHaveLength(WORTH);
    for (const t of r.atBreak.five) {
      expect(t.own, `${t.id}: the break's mark`).toBe(r.F);
      expect(t.fromRoll, `${t.id}: made at the roll's place, flat metres from it`).toBeLessThan(1e-6);
    }
    expect(r.atBreak.five.filter((t) => t.kind === "ante"), "of the five, stamped for the ante").toHaveLength(ANTE);
    expect(r.atBreak.five.filter((t) => t.kind === "change_out"), "of the five, his change").toHaveLength(WORTH - ANTE);
    // And it stays his hand's.
    expect(r.alone, "ticks the roll is marked gone alone").toBe(0);
    expect(r.stepless, "pieces on a way with no hand's steps").toEqual([]);
    expect(r.counted, "moves of his counted with no steps").toEqual([]);
    expect(r.withSteps, "every piece has a hand's steps").toEqual([`roll.${MAN}.0`, ...r.atBreak.five.map((t) => t.id)].sort());
    expect(r.rollMark, "the break is not taken back").toBe(r.F);
    // THE ORDER OF HIS HAND: the roll first and still; the five the tick after its let go; the four of his change let
    // go on one tick, carried before it; the ante let go after them, carried on; each piece's steps read the same
    // first and last; no hold further than 60 mm in a step of his body.
    const [rollH, ...fiveH] = r.hands;
    const paidH = fiveH.filter((h) => r.atBreak.five.find((t) => t.id === h.id)!.kind === "ante");
    const keptH = fiveH.filter((h) => r.atBreak.five.find((t) => t.id === h.id)!.kind === "change_out");
    for (const h of r.hands) {
      expect(Number.isFinite(h.touch) && Number.isFinite(h.letGo), `${h.id}: read with a hand's steps`).toBe(true);
      expect(h.differs, `${h.id}: its steps as first read and as last read, asked backwards`).toBeLessThan(1e-12);
      expect(h.stepMost, `${h.id}: its hold in a step of his body, metres`).toBeLessThanOrEqual(0.06);
    }
    expect(rollH!.carried, "the roll is not carried").toBeLessThan(1e-12);
    expect([rollH!.touch, rollH!.letGo]).toEqual([6 * K, 7 * K - 1]);
    expect(rollH!.touch, "his fingers on the roll before its let go").toBeLessThan(rollH!.letGo);
    for (const h of fiveH) {
      expect(h.touch, `${h.id}: his from the tick after the roll's let go`).toBe(rollH!.letGo + 1);
      expect(r.firstVisible.get(h.id), `${h.id}: seen at the exchange`).toBe(r.lastRoll + 1);
      expect(r.firstVisible.get(h.id), `${h.id}: first seen on his touch`).toBe(r.since + h.touch);
      expect(h.letGo % K, `${h.id}: let go on a step of his body, ticks past one`).toBe(0);
    }
    expect(paidH, "one stack of the ante").toHaveLength(ANTE);
    expect(paidH[0]!.letGo).toBe(9 * K);
    for (const h of keptH) {
      expect(h.letGo).toBe(8 * K);
      expect(h.carried, `${h.id}: his change is carried in his grip, metres`).toBeGreaterThan(0.003);
      expect(h.letGo, `${h.id}: the four of his change let go on one tick`).toBe(keptH[0]!.letGo);
      expect(h.letGo, `${h.id}: his change is let go before the ante`).toBeLessThan(paidH[0]!.letGo);
    }
    expect(paidH[0]!.carried, "the ante is carried on from where his change was let go, metres").toBeGreaterThan(0.003);
    // AT REST: the five are five; the one paid no one's in the pot; the four unspent his, in his piles, on no way.
    const paid = r.rest.five.filter((t) => t.owner === null && t.spot === "pot" && !t.onWay);
    const kept = r.rest.five.filter((t) => t.owner === MAN && t.spot === "pile" && !t.onWay && t.where === "table");
    expect(paid.length + kept.length, "the roll's five at rest: paid into the pot or unspent in his piles").toBe(WORTH);
    expect(paid, "an ante of one takes one of the roll").toHaveLength(ANTE);
    expect(kept, "four are left as change in his piles").toHaveLength(WORTH - ANTE);
    expect({ spot: r.rest.roll.spot, where: r.rest.roll.where }, "the roll is spent").toEqual({ spot: "gone", where: "away" });
  });
  // The other variants on ordinary bets are tested in men.ownbreakvariant. No lying stack or headset here.
});

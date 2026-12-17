// SAL'S OWN ROLL, BROKEN FOR A RAISE OF FOUR (the lead's B9616, Dec 16, 2026: "Continue to the raise of four
// separately once this is clean"; B9635: "take Sal raise of four on dedicated branch").
//
// WHAT WAS MEASURED IN THE NIGHT (tests/table.awardride SEED=5 on 89ca93237e, night.first): roll.Sal.0 out of Sal's
// money on tick 42863 for a raise of four, none of his stacks lying or on a way; five stacks made on that tick at his
// hold point, four stamped "raise 0/4 .. 3/4 from his hand", the fifth his, for his pile, with no stamp; nothing of
// the break stamped as his hand's move ("OWN BREAK UNREGISTERED"). His action "raise", variant 2, 42864 to 42920.
//
// A MADE WORLD (no seed or tick of the night is written here): Sal has no stack and one roll; a raise of four breaks
// the roll. The giver is HIS REAL ONE, registered as his scene registers it (registerSalHandSteps), on the rough men
// seated from the files on disk. The made world writes his action on the push's tick; the game writes it a tick later.
// AT REST (the lead's B9616): "the total of its five components at rest must equal five: only unspent change belongs
// in that man's pile; the ones paid are owner null in the pot": here four in the pot and one in his pile.
// Nothing here says his real hand reaches any of it: tests/table.awardride SEED=5 reads the bones.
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
const RAISE = WORTH - 1;
/** The ticks of his "raise" in the night read above (42864 to 42920). */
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

const run = (variant: number) => {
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
  // Made: none of his stacks lies; his first roll lies where the table laid it.
  for (const t of moneyOf(world.things, MAN).filter((s) => s.kind === "stack")) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
  const rolls = moneyOf(world.things, MAN).filter((t) => t.kind === "roll");
  const roll = rolls[0]!;
  for (const t of rolls.slice(1)) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
  const counts = () => ({ his: worthOf(moneyOf(world.things, MAN)), pot: worthOf(potOf(world.things)) });
  const man = (action: string, v: number, since: number, until: number) => {
    (world.men as Record<string, unknown>)[MAN] = { action, variant: v, actionSince: since, actionUntil: until, args: [], queue: [] };
  };
  takeAway.push(registerSalHandSteps(seated.men.Sal as never, config));
  const lay: Vec3 = [roll.p[0], roll.p[1], roll.p[2]];
  const before = counts();
  const madeBefore = world.things.list.filter((t) => t && t.kind === "stack" && t.id.startsWith(`stack.${MAN}.`)).length;
  const F = tick;
  man("raise", variant, F, F + LEN);
  const took = pushToPot(world.things, MAN, RAISE, F, clock, { seat: MAN, kind: "raise" });
  const after = counts();
  const five = world.things.list.filter((t): t is Thing => !!t && t.kind === "stack" && t.id.startsWith(`stack.${MAN}.`)).slice(madeBefore);
  const atBreak = {
    roll: { seat: roll.data.mvSeat, kind: roll.data.mvKind, own: roll.data.mvOwn },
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
    for (const t of [roll, ...five]) {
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
  const hands = [roll, ...five].map((t) => {
    const a = firstRead.get(t.id), b = lastRead.get(t.id);
    if (!a || !b) return { id: t.id, touch: NaN, letGo: NaN, differs: NaN, carried: NaN };
    let differs = Math.max(Math.abs(a.touch - b.touch), Math.abs(a.letGo - b.letGo));
    for (let k = b.letGo; k >= b.touch; k--) differs = Math.max(differs, far(a.holdAt(k), b.holdAt(k)));
    return { id: t.id, touch: a.touch - F, letGo: a.letGo - F, differs, carried: far(a.holdAt(a.touch), a.holdAt(a.letGo)) };
  });
  const restOf = (t: Thing) => ({ id: t.id, owner: t.owner, spot: String(t.data.spot), onWay: t.data.path === true, where: t.where });
  const rest = { five: five.map(restOf), roll: { owner: roll.owner, spot: String(roll.data.spot), where: roll.where } };
  const tracks = bakeSalHoldTracks(seated.men.Sal as never);
  const clip = playedFor("raise", variant, new Set(tracks.keys())).name;
  return { clip, rest, hands, rollMark: roll.data.mvOwn, F, lay, before, after, took, atBreak, off, alone, withSteps: [...withSteps].sort(), stepless: [...stepless].sort(), counted: [...noSteps].filter(([k]) => k.startsWith(`${MAN} `)).sort() };
};

describe("Sal's own roll, broken for a raise of four, is his hand's move (B9616)", () => {
  // THE PERFORMANCE OF THE NIGHT READ ABOVE: raise variant 2.
  it("raise variant 2: none of his lying, four of his roll's five paid, one his change", () => {
    const r = run(2);
    console.log(
      `SAL OWN RAISE variant 2, performance ${r.clip}: the push on tick ${r.F}, his action "raise" from it, ${LEN} ticks. His roll lay at ${mm(r.lay)} mm. ` +
        `His money ${r.before.his} -> ${r.after.his}, the pot ${r.before.pot} -> ${r.after.pot}; ticks the money differs after: ${r.off}. ` +
        `ON THE BREAK'S TICK the roll: seat ${String(r.atBreak.roll.seat)} kind ${String(r.atBreak.roll.kind)} own mark ${String(r.atBreak.roll.own)}; the ${r.atBreak.five.length} made: ` +
        r.atBreak.five.map((t) => `${t.id.replace("stack.", "")} ${String(t.kind)} ${String(t.nth)}/${String(t.of)} own ${String(t.own)} (${(t.fromRoll * 1000).toFixed(1)} mm flat from the roll)`).join("; ") +
        `. OVER THE ACTION pieces with a hand's steps: ${r.withSteps.join(", ") || "none"}; on a way with none (id, ticks): ${r.stepless.map(([id, n]) => `${id} ${n}`).join(", ") || "none"}; ` +
        `counted with no steps: ${r.counted.map(([k, n]) => `${k} ${n}`).join(", ") || "none"}; ticks the roll is marked gone alone: ${r.alone}. ` +
        `HIS HAND (ticks from the push; touch, let go, carried mm, first and last reading differ mm): ${r.hands.map((h) => `${h.id.replace("stack.", "")} +${h.touch} +${h.letGo} ${(h.carried * 1000).toFixed(1)} ${(h.differs * 1000).toFixed(6)}`).join("; ")}. ` +
        `AT REST: ${r.rest.five.map((t) => `${t.id.replace("stack.", "")} owner ${String(t.owner)} spot ${t.spot}${t.onWay ? " ON A WAY" : ""}`).join("; ")}; the roll: spot ${r.rest.roll.spot}, ${r.rest.roll.where}.`,
    );
    // The game's counts are as ever: four of his in the pot, none made or lost.
    expect(r.took, "stacks the push took").toHaveLength(RAISE);
    expect(r.after.his + r.after.pot, "his money and the pot").toBe(r.before.his + r.before.pot);
    expect(r.off, "ticks the money differs after the push").toBe(0);
    // THE WITNESS: the break is written as his own hand's move on its tick.
    expect({ seat: r.atBreak.roll.seat, kind: r.atBreak.roll.kind, own: r.atBreak.roll.own }, "the roll on the break's tick").toEqual({ seat: MAN, kind: "roll_in", own: r.F });
    expect(r.atBreak.five, "the stacks made of the roll").toHaveLength(WORTH);
    for (const t of r.atBreak.five) {
      expect(t.own, `${t.id}: the break's mark`).toBe(r.F);
      expect(t.fromRoll, `${t.id}: made at the roll's place, flat metres from it`).toBeLessThan(1e-6);
    }
    expect(r.atBreak.five.filter((t) => t.kind === "raise"), "of the five, stamped for the raise").toHaveLength(RAISE);
    expect(r.atBreak.five.filter((t) => t.kind === "change_out"), "of the five, his change").toHaveLength(WORTH - RAISE);
    // And it stays his hand's.
    expect(r.alone, "ticks the roll is marked gone alone").toBe(0);
    expect(r.stepless, "pieces on a way with no hand's steps").toEqual([]);
    expect(r.counted, "moves of his counted with no steps").toEqual([]);
    expect(r.withSteps, "the roll has a hand's steps").toContain(`roll.${MAN}.0`);
    expect(r.rollMark, "the break is not taken back").toBe(r.F);
    // THE ORDER OF HIS HAND: the roll first and still; the five the tick after its let go; the change let go first,
    // carried before it; the four let go on one tick after it; each piece's steps read the same first and last.
    const [rollH, ...fiveH] = r.hands;
    const paidH = fiveH.filter((h) => r.atBreak.five.find((t) => t.id === h.id)!.kind === "raise");
    const keptH = fiveH.filter((h) => r.atBreak.five.find((t) => t.id === h.id)!.kind === "change_out");
    for (const h of r.hands) {
      expect(Number.isFinite(h.touch) && Number.isFinite(h.letGo), `${h.id}: read with a hand's steps`).toBe(true);
      expect(h.differs, `${h.id}: its steps as first read and as last read, asked backwards`).toBeLessThan(1e-12);
    }
    expect(rollH!.carried, "the roll is not carried").toBeLessThan(1e-12);
    expect(rollH!.touch, "his fingers on the roll before its let go").toBeLessThan(rollH!.letGo);
    for (const h of fiveH) expect(h.touch, `${h.id}: his from the tick after the roll's let go`).toBe(rollH!.letGo + 1);
    for (const h of paidH) expect(h.letGo, `${h.id}: the four let go on one tick`).toBe(paidH[0]!.letGo);
    for (const h of keptH) {
      expect(h.carried, `${h.id}: his change is carried in his grip, metres`).toBeGreaterThan(0.003);
      expect(h.letGo, `${h.id}: his change is let go before the four`).toBeLessThan(paidH[0]!.letGo);
    }
    // AT REST (B9616): the five are five; the four paid no one's in the pot; the one unspent his, in his pile.
    const paid = r.rest.five.filter((t) => t.owner === null && t.spot === "pot" && !t.onWay);
    const kept = r.rest.five.filter((t) => t.owner === MAN && t.spot === "pile" && !t.onWay && t.where === "table");
    expect(paid.length + kept.length, "the roll's five at rest: paid into the pot or unspent in his pile").toBe(WORTH);
    expect(paid, "a raise of four takes four of the roll").toHaveLength(RAISE);
    expect(kept, "one is left as change in his pile").toHaveLength(WORTH - RAISE);
    expect({ spot: r.rest.roll.spot, where: r.rest.roll.where }, "the roll is spent").toEqual({ spot: "gone", where: "away" });
  });
  // NOT COVERED, SAID SO: his raise variants 0 and 1 (no night read has this break on them) and a raise with a stack
  // of his lying (seed 3, tick 56796: one lying, three of the roll's paid, two change): no way of his hand for them.
});

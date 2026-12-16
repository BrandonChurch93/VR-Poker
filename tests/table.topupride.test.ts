// A TOP UP PLAYED WHOLE, AND THE PUSH THE GAME ASKS ON THE SAME STEP (the lead's B8233 and B8244, Dec 15, 2026,
// 11:27 and 11:35 PM MT; the men's builder's measure of 11:27 PM MT: on night.first of seed 1987 Vince's top up
// of tick 68890 plays 24 of its 104 ticks, cut by the ante the game asks on the same step, and its 20 stacks
// ride the ante's way in).
//
// What is asked of the table (src/scenes/table/money.ts, `pushToPot`, `toppingUp`, `stepPotWaits`):
//   1. With a giver that answers its touch and its let go INSIDE the top up's own action, played whole and not
//      cut, each stack of the top up is not drawn before its touch, is at the hold from the touch to its let
//      go, and goes to its place on his pile after; the stamp says no cut while the action lasts.
//   2. A push the game asks on the top up's step takes the top of his piles as they WILL lie: the top up's
//      last stacks. They are the pot's from that tick (spot, owner, the counts), are laid on his pile with the
//      top up, and go to the pot on the first tick the top up is over, with the push's own stamp: the push's
//      kind, his action then, not out of a hand.
//   3. With no man built the push waits for the stacks' ways alone, and the pot and the counts are the same.
//   4. With no top up under way a push takes from the stacks that LIE: one still on its way down to his pile
//      (a stack thrown at him that he gives his own pile, the joiner's 71881adb205b) is not taken while one
//      lies, and comes to lie in his pile, his. With none lying it is taken at once, as before.
//   5. A pot that goes to its winner while a push still waits takes the waiting stacks with it; nothing waits on.
//
// What it does NOT show: the men's own givers and clips (made-up men and a made-up giver here: the table's
// system alone); that a push with no hand at it goes clear of his other pile (row 2 prints it); anything in a
// headset. Ticks are asserted, nothing is timed. Headset: UNKNOWN.
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import { kindOf, system } from "../src/scenes/table";
import { bringStacks, moneyOf, potOf, potTo, pushToPot, toppingUp, worthOf } from "../src/scenes/table/money";
import { STEPS, forgetNoSteps, registerHandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { comeBack } from "../src/scenes/table/queries";

const clock = clockNumbers();
const STACK = kindOf("stack");
const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});

/** Vince's top up as the men's builder measured its clip: 104 ticks, the money first in his hand at +36, let go from +76. */
const LEN = 104;
const TOUCH = 36;
const LET_GO = 76;
/** The made-up giver: inside the top up's action alone; each stack its own height in the hold, the lowest let go first. */
const inTheTopUp: StepsGiver = (move) => {
  if (move.action !== "top up" || move.kind !== "top_up") return null;
  const touch = move.actionSince + TOUCH;
  const a = move.from;
  const b = move.to;
  return {
    touch,
    letGo: move.actionSince + LET_GO + move.nth,
    holdAt: (t) => {
      const u = Math.min(1, Math.max(0, (t - touch) / (LET_GO - TOUCH)));
      return [a[0] + (b[0] - a[0]) * u * 0.9, Math.max(a[1], b[1]) + 0.05 + STACK.size[1] * move.nth, a[2] + (b[2] - a[2]) * u * 0.9];
    },
  };
};

const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
    }
  };
  step(30);
  const man = (action: string, since: number, until: number) => {
    (world.men as Record<string, unknown>).Vince = { action, variant: 0, actionSince: since, actionUntil: until, args: [] };
  };
  const vinces = () => world.things.list.filter((t) => t && t.kind === "stack" && (t.owner === "Vince" || t.data.potSeat === "Vince" || t.data.mvSeat === "Vince"));
  return { world, step, man, vinces, now: () => tick };
};
type Drawn = { t: Thing; p: Vec3; part: string; hidden: boolean };
/** Each of these as the table draws it on a tick: by its move, else where the world has it. */
const drawnOf = (world: World, list: readonly Thing[], tick: number): Drawn[] =>
  list.map((t) => {
    const d = drawnOnMove(world, t, tick);
    return { t, p: d ? d.p : ([t.p[0], t.p[1], t.p[2]] as Vec3), part: d ? String(d.part) : "world", hidden: d ? d.hidden === true : t.where === "man" || t.where === "away" };
  });
/** Pairs drawn through one another, by the men's tool's measure (src/scenes/men/topupmoney.tool.ts, THROUGH). */
const throughOf = (drawn: readonly Drawn[]): number => {
  let n = 0;
  for (let i = 0; i < drawn.length; i++)
    for (let j = i + 1; j < drawn.length; j++) {
      const a = drawn[i]!;
      const b = drawn[j]!;
      if (a.hidden || b.hidden) continue;
      if (Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]) < STACK.size[2] && Math.abs(a.p[1] - b.p[1]) < (STACK.size[1] * 5) / 6) n++;
    }
  return n;
};

describe("a top up played whole and the push of the same step (B8233, B8244)", () => {
  it("1. a giver that answers inside the top up's own action: each of its 20 stacks is not drawn before its touch, is at the hold to its let go, then goes to its place on his pile; no cut while the action lasts; no pair through another, no step over 60 mm", () => {
    const { world, step, man, now } = night();
    takeAway.push(registerHandSteps("Vince", inTheTopUp));
    const F = now();
    const since = F + 1;
    man("top up", since, since + LEN);
    const made = bringStacks(world.things, "Vince", "Vince", 20, F, clock, { seat: "Vince", kind: "top_up" });
    const last = new Map<string, Vec3>();
    let seenEarly = 0;
    let offHold = 0;
    let rode = 0;
    let cutEarly = 0;
    let through = 0;
    let longest = 0;
    for (let k = 0; k <= LEN + 60; k++) {
      step();
      const tick = now() - 1;
      if (tick === since + LEN - 1) man("wait", since + LEN, since + LEN + 600);
      const drawn = drawnOf(world, made, tick);
      through += throughOf(drawn);
      for (const d of drawn) {
        const move = { nth: Number(d.t.data.mvNth) };
        const letGo = since + LET_GO + move.nth;
        if (tick < since + TOUCH && tick > since && !d.hidden) seenEarly++;
        if (tick >= since + TOUCH && tick <= letGo && typeof d.t.data.mvSince === "number") {
          rode++;
          if (d.part !== "rides" || d.hidden) offHold++;
        }
        if (tick > since && tick < since + LEN && d.t.data.mvCut !== null) cutEarly++;
        const was = last.get(d.t.id);
        if (was && !d.hidden) longest = Math.max(longest, far(was, d.p));
        if (!d.hidden) last.set(d.t.id, d.p);
      }
    }
    const lies = made.filter((t) => t.where === "table" && t.data.path !== true && drawnOnMove(world, t, now() - 1) === null).length;
    console.log(
      `MEASURED a made world, the table's system alone, Vince's top up of 20 stacks played whole (${LEN} ticks, touch +${TOUCH}, let go +${LET_GO} and one tick more a stack): ${seenEarly} stack-ticks drawn before the touch; ${rode} stack-ticks from the touch to the let go, ${offHold} of them not riding; ${cutEarly} stack-ticks with a cut written inside the action; ${through} pairs through one another; longest step ${(longest * 1000).toFixed(1)} mm; ${lies} of 20 where the world has them ${60} ticks after the action. Headset: UNKNOWN.`,
    );
    expect(seenEarly, "stack-ticks drawn before the touch").toBe(0);
    expect(rode).toBeGreaterThan(20 * (LET_GO - TOUCH));
    expect(offHold, "stack-ticks from the touch to the let go not riding the hold").toBe(0);
    expect(cutEarly, "stack-ticks with a cut written while the action lasts").toBe(0);
    expect(through, "pairs of the top up's stacks drawn through one another").toBe(0);
    expect(longest, "the longest step of a drawn stack, metres").toBeLessThanOrEqual(STEPS.stepMostM + 1e-9);
    expect(lies, "stacks of the top up drawn where the world has them at the end").toBe(20);
  });

  for (const built of [true, false]) {
    it(`${built ? "2" : "3"}. an ante of 4 on the top up's step, ${built ? "his man in the top up for its whole length and in the ante after" : "no man built"}: it takes the top up's last four; they are the pot's from that tick; none leaves his pile for the pot before the top up is over; then each goes with the push's own stamp and lies in the pot`, () => {
      const { world, step, man, vinces, now } = night();
      if (built) takeAway.push(registerHandSteps("Vince", inTheTopUp));
      const F = now();
      const since = F + 1;
      if (built) man("top up", since, since + LEN);
      const lay = moneyOf(world.things, "Vince").filter((t) => t.kind === "stack").length;
      const worth = worthOf(moneyOf(world.things, "Vince")) + worthOf(potOf(world.things));
      const made = bringStacks(world.things, "Vince", "Vince", 20, F, clock, { seat: "Vince", kind: "top_up" });
      const took = pushToPot(world.things, "Vince", 4, F, clock, { seat: "Vince", kind: "ante" });
      expect(took.map((t) => t.id), "the stacks the ante takes").toEqual(made.slice(-4).reverse().map((t) => t.id));
      expect(took.every((t) => t.data.potWait === "ante" && t.data.potSeat === "Vince" && t.data.mvKind === "top_up"), "each waits, with the top up's stamp still on it").toBe(true);
      const all = vinces();
      let wrongCount = 0;
      let leftEarly = 0;
      let wentAt = -1;
      let lastOnWay = -1;
      let layWhenItWent = 0;
      let through = 0;
      let longest = 0;
      const last = new Map<string, Vec3>();
      const stamps: string[] = [];
      const over = built ? since + LEN : -1;
      for (let k = 0; k <= LEN + 160; k++) {
        step();
        const tick = now() - 1;
        if (built && tick === since + LEN - 1) man("ante", since + LEN, since + LEN + 80);
        if (potOf(world.things).length !== 4 || moneyOf(world.things, "Vince").filter((t) => t.kind === "stack").length !== lay + 16) wrongCount++;
        if (worthOf(moneyOf(world.things, "Vince")) + worthOf(potOf(world.things)) !== worth + 20) wrongCount++;
        const waiting = took.filter((t) => "potWait" in t.data).length;
        if (wentAt < 0 && waiting === 0) {
          wentAt = tick;
          layWhenItWent = took.filter((t) => Number(t.data.fromY) > STACK.size[1] && Math.hypot(Number(t.data.fromX) - Number(t.data.mvFx), Number(t.data.fromZ) - Number(t.data.mvFz)) < 1e-9 && t.data.mvFromHand !== true).length;
        }
        if (waiting > 0 && waiting < 4) leftEarly++;
        if (wentAt < 0 && made.some((t) => t.data.path === true)) lastOnWay = tick;
        if (wentAt >= 0 && built && tick < over) leftEarly++;
        const drawn = drawnOf(world, all, tick);
        if (wentAt < 0 || tick < wentAt) through += throughOf(drawn);
        for (const d of drawn) {
          const was = last.get(d.t.id);
          if (was && !d.hidden) longest = Math.max(longest, far(was, d.p));
          if (!d.hidden) last.set(d.t.id, d.p);
        }
        if (wentAt >= 0 && tick === wentAt + 8) for (const t of took) stamps.push(`${String(t.data.mvKind)}/${String(t.data.mvAction)}/${String(t.data.mvSince)}/${String(t.data.mvCut)}/${String(t.data.mvFromHand)}`);
      }
      const inPot = took.filter((t) => t.where === "table" && t.data.path !== true && Math.hypot(t.p[0] - Number(t.data.heapX), t.p[2] - Number(t.data.heapZ)) < 1e-6).length;
      const keys = all.filter((t) => "potWait" in t.data || "potSeat" in t.data || "potNth" in t.data || "potOf" in t.data).length;
      console.log(
        `MEASURED a made world, ${built ? "Vince in his top up from +1 for 104 ticks and in his ante after" : "no man built"}: ${lay} stacks lay; the ante of 4 took ${took.map((t) => t.id).join(", ")}; they went to the pot on tick +${wentAt - F} (${built ? `his action over at +${over - F}, ` : ""}the last of the top up's ways in the world at +${lastOnWay - F}), ${layWhenItWent} of 4 from where they lay on his pile and not out of a hand; ticks with the pot not 4 pieces, his piles not ${lay + 16} or the worth not kept: ${wrongCount}; pairs through one another before the push went: ${through}; longest step ${(longest * 1000).toFixed(1)} mm; the push's stamps 8 ticks on (kind/action/since/cut/fromHand): ${stamps[0]}; ${inPot} of 4 at their heap places at the end; things with a waiting key left: ${keys}. Headset: UNKNOWN.`,
      );
      expect(wrongCount, "ticks on which the pot, his piles or the worth are not what the game has").toBe(0);
      expect(leftEarly, "ticks on which a part of the push had gone, or it had gone before the top up was over").toBe(0);
      expect(wentAt, "the tick the push went").toBeGreaterThan(F);
      // Over: his action has ended and no stack of the top up is on its way in the world (the world lays the
      // last 3 ticks after Vince's clip ends: its own pace, one stack every 4 ticks).
      expect(wentAt, "the push goes on the first tick the top up is read as over: the tick after the step that ended its last way, and not before his action ends").toBe(Math.max(over, lastOnWay + 2));
      expect(toppingUp(world.things, "Vince", now()), "no top up under way at the end").toBe(false);
      expect(layWhenItWent, "stacks pushed from where they lay on his pile, not out of a hand").toBe(4);
      // With no hand the top up's stacks fly from one place 4 ticks apart, as before (the men's tool's FLIES): printed, not asked.
      if (built) expect(through, "pairs drawn through one another before the push went").toBe(0);
      expect(longest, "the longest step of a drawn stack, metres").toBeLessThanOrEqual(STEPS.stepMostM + 1e-9);
      if (built) expect(new Set(stamps), "the push's stamps").toEqual(new Set([`ante/ante/${since + LEN}/null/undefined`]));
      expect(inPot, "stacks of the push at their heap places").toBe(4);
      expect(keys, "things with a waiting key left").toBe(0);
    });
  }

  it("4. no top up under way, a stack of his going down to his pile: an ante of 1 takes the top stack that lies and the one on its way comes to lie in his pile, his; with none lying it is taken at once", () => {
    const { world, step, now } = night();
    const mine = () => moneyOf(world.things, "Vince").filter((t) => t.kind === "stack");
    const lay = mine().length;
    const thrown = mine().sort((a, b) => b.p[1] - a.p[1])[0]!;
    thrown.p = [0.9, 0.2, 0.9];
    expect(comeBack(world.things, thrown, now(), clock, "Vince")).toBe(true);
    expect(thrown.data.path, "it is on its way").toBe(true);
    const top = mine().filter((t) => t !== thrown && t.data.path !== true).sort((a, b) => b.p[1] - a.p[1] || (a.id < b.id ? -1 : 1))[0]!;
    const took = pushToPot(world.things, "Vince", 1, now(), clock, { seat: "Vince", kind: "ante" });
    expect(took.map((t) => t.id), "the ante takes the top stack that lies").toEqual([top.id]);
    expect("potWait" in top.data, "nothing waits: no top up is under way").toBe(false);
    step(Math.round(config.shop.returnSeconds * clock.tickHz) + 30);
    const home = thrown.where === "table" && thrown.data.path !== true && thrown.owner === "Vince" && thrown.data.spot === "pile" && mine().includes(thrown);
    console.log(`MEASURED a made world, ${lay} stacks of Vince's lying, ${thrown.id} given back to his pile by comeBack and an ante of 1 on that tick: the ante took ${took[0]!.id}; ${thrown.id} at rest in his pile, his: ${home}; the pot ${potOf(world.things).length} piece, his piles ${mine().length}. Headset: UNKNOWN.`);
    expect(home, "the stack on its way lies in his pile, his").toBe(true);
    expect([potOf(world.things).length, mine().length]).toEqual([1, lay - 1]);
    // None lying: every other stack of his set away, one on its way.
    const b = night();
    const his = moneyOf(b.world.things, "Vince").filter((t) => t.kind === "stack");
    const one = his[0]!;
    for (const t of his) if (t !== one) t.data.spot = "gone";
    one.p = [0.9, 0.2, 0.9];
    comeBack(b.world.things, one, b.now(), clock, "Vince");
    const only = pushToPot(b.world.things, "Vince", 1, b.now(), clock, { seat: "Vince", kind: "ante" });
    expect(only.map((t) => t.id), "with none lying the one on its way is taken").toEqual([one.id]);
    expect([one.data.spot, "potWait" in one.data], "at once, as before").toEqual(["pot", false]);
  });

  it("5. the pot goes to its winner while a push still waits: the waiting stacks go with it and nothing waits on", () => {
    const { world, step, vinces, now } = night();
    const F = now();
    bringStacks(world.things, "Vince", "Vince", 20, F, clock, { seat: "Vince", kind: "top_up" });
    const took = pushToPot(world.things, "Vince", 4, F, clock, { seat: "Vince", kind: "ante" });
    step(3);
    expect(took.filter((t) => "potWait" in t.data).length, "the push waits").toBe(4);
    const went = potTo(world.things, "Donnie", 4, now(), clock);
    step(240);
    const keys = vinces().concat(took).filter((t) => "potWait" in t.data || "potSeat" in t.data || "potNth" in t.data || "potOf" in t.data).length;
    const donnies = took.filter((t) => t.owner === "Donnie" && t.data.spot === "pile" && t.where === "table" && t.data.path !== true).length;
    console.log(`MEASURED a made world, the pot of 4 waiting stacks sent to Donnie 3 ticks after the push: potTo sent ${went}; ${donnies} of 4 at rest in Donnie's piles, his; the pot ${potOf(world.things).length} pieces; things with a waiting key left: ${keys}. Headset: UNKNOWN.`);
    expect(went).toBe(4);
    expect(donnies, "the waiting stacks at rest in the winner's piles").toBe(4);
    expect(potOf(world.things).length).toBe(0);
    expect(keys).toBe(0);
  });
});

import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type World } from "../src/core/world";
import { makeThing } from "../src/scenes/table/things";
import { createShopEngine } from "../src/shop/engine";
import { KEPT } from "../src/shop/kept";
import { LastSteps } from "../src/shop/laststep";
import { RETURNS } from "../src/shop/returns";
import type { LastStep } from "../src/shop/temper";

// The table uses the game's own spend tick, which is distinct from a gesture's
// start, contact or end. Simulate only the events observed by the shop here.
const fine: LastStep = { event: "hands.slap.sal", tick: 10, man: "Sal", heldItem: null };
const debit = {
  kind: "money_spent" as const, tick: 12, hand: 1, to: "Sal" as const,
  stacks: 1, dollars: config.game.stackValue, what: "fine",
};
type Receipt = NonNullable<World["things"]["owedTaken"]>;
const receipt = (tick: number, extra: Partial<Receipt> = {}): Receipt => ({
  tick, n: 1, hand: "Sal", to: "Sal", kind: "fine", what: "fine", spent: debit.tick,
  things: ["stack.You.1"], at: [0, 0.76, 0.3], left: 0, ...extra,
});

function setup(step: LastStep = fine) {
  const w = emptyWorld(config, 1987);
  const q = new LastSteps();
  const engine = createShopEngine({ config, deferAnswer: q.add });
  q.add(step);
  const run = (tick: number, talking = false) => {
    engine.tick = tick;
    q.advance(engine, w, (event, since) => talking && event === step.event && since === step.tick);
    w.game.happenings = [];
  };
  return { w, engine, q, run, answers: engine.raisedEvents };
}

describe("a last step answers its particular incident only when it happened", () => {
  it("never fines the bare felt or takes the pot", () => {
    const { w, engine, run, answers } = setup();
    Object.assign(engine.wallet, { looseStacks: 0, rolls: 0, potDollars: 200 });
    run(10);
    expect(w.shop.salBareFeltAt).toBeUndefined();
    run(11);
    expect(w.shop.salBareFeltAt).toBe(11);
    engine.wallet.looseStacks = 8;
    run(12);
    expect(w.shop.salBareFeltAt).toBe(11);
    expect(engine.wallet.looseStacks).toBe(8);
    expect(engine.pendingSpends).toEqual([]);
    expect(engine.wallet.potDollars).toBe(200);
    expect(answers).toEqual([]);
  });

  it("waits for the incident's own line and Sal's hands, then sends just one silent look", () => {
    const { w, engine, run, answers } = setup();
    engine.mirrorWallet({ looseStacks: 0, rolls: 0, potDollars: 200 });
    run(11, true);
    expect(w.shop.salBareFeltAt).toBeUndefined();
    w.men.Sal.busyUntil = 20;
    run(18);
    expect(w.shop.salBareFeltAt).toBeUndefined();
    run(20);
    engine.syncWorld(w);
    expect(w.shop.salBareFeltAt).toBe(20);
    run(21);
    expect(w.shop.salBareFeltAt).toBe(20);
    engine.mirrorWallet({ looseStacks: 8, rolls: 0, potDollars: 200 });
    run(95);
    expect(w.shop.salBareFeltAt).toBe(20);
    expect(engine.wallet).toMatchObject({ looseStacks: 8, rolls: 0, potDollars: 200 });
    expect(engine.pendingSpends).toEqual([]);
    expect(answers).toEqual([]);
  });

  it.each(["refused", "purchase", "thrown", "late"] as const)("no reply after a %s debit, even with a later receipt", why => {
    const { engine, w, run, answers } = setup();
    run(10);
    expect(engine.pendingSpends).toEqual([]);
    run(11);
    expect(engine.pendingSpends).toEqual([{ to: "Sal", what: "fine", stacks: 1 }]);
    if (why === "purchase") w.game.happenings.push({ ...debit, to: "house", what: "quarters" });
    if (why === "thrown") w.game.happenings.push({ ...debit, what: "hands.cash:stack.You.1" });
    if (why === "late") w.game.happenings.push(debit);
    run(why === "late" ? 13 : 12);
    w.game.happenings.push(debit);
    w.things.owedTaken = receipt(40);
    run(40);
    expect(answers).toEqual([]);
    expect(engine.pendingSpends).toHaveLength(1);
  });

  it("ignores stale, partial, unrelated, empty and duplicate receipts, including another fine", () => {
    const { w, engine, run, answers } = setup();
    run(11);
    w.game.happenings.push(debit);
    run(12);
    const wrong: Partial<Receipt>[] = [
      { tick: 13 }, { kind: "purchase", what: "quarters", to: "house" }, { left: 1 },
      { spent: 3 }, { things: [] }, { what: "hands.cash:stack.You.1" }, { to: "Vince" },
    ];
    wrong.forEach((bad, i) => {
      w.things.owedTaken = receipt(20 + i, bad);
      run(20 + i);
      expect(answers).toEqual([]);
    });
    w.things.owedTaken = receipt(72);
    run(72);
    run(72);
    w.things.owedTaken = receipt(73);
    run(73);
    expect(answers).toHaveLength(1);
    expect(answers[0]).toMatchObject({ event: "temper.sal.3", tick: 72, answerTo: { event: fine.event, tick: 10 } });
    expect(engine.pendingSpends).toHaveLength(1);
    expect(w.shop.salBareFeltAt).toBeUndefined();
  });

  it.each(["protected", "dropped", "wrong order", "wrong object", "not taken", "hand ended", "caught"] as const)(
    "Vince: %s", how => {
      const uid = "bought.17";
      const step: LastStep = {
        event: "use.clippers.hair.vince", tick: 10, man: "Vince",
        heldItem: { uid, kind: how === "protected" ? "cards" : "clippers" },
      };
      const { w, q, run, answers, engine } = setup(step);
      const t = makeThing(w.things, "clippers", [0, 1, 0], { data: { bought: how === "wrong order" ? "bought.16" : uid } });
      t.heldBy = "right";
      w.hands.right.holds = t.id;
      run(11, true);
      expect(engine.temper.vinceConfiscatedUids).toEqual([]);
      if (how === "dropped") t.heldBy = w.hands.right.holds = null;
      run(18);
      if (["protected", "dropped", "wrong order"].includes(how)) {
        expect(engine.temper.vinceDodgingThisHand).toBe(true);
        expect(engine.temper.vinceConfiscatedUids).toEqual([]);
      } else expect(engine.temper.vinceConfiscatedUids).toEqual([uid]);
      if (how === "hand ended") q.handOver();
      w.shop.kept = [{
        id: how === "wrong object" ? "clippers.99" : t.id, man: "Vince", since: 18,
        away: how !== "not taken", p: [0, 1, 0], source: [...t.p], slot: 0,
      }];
      run(18 + KEPT.catchTicks - 1);
      expect(answers).toEqual([]);
      run(18 + KEPT.catchTicks);
      run(19 + KEPT.catchTicks);
      expect(answers).toHaveLength(how === "caught" ? 1 : 0);
      if (how === "caught") expect(answers[0]).toMatchObject({ event: "temper.vince.3", tick: 18 + KEPT.catchTicks });
    });

  it("two pats still come back twice, even when the last words have already been spoken", () => {
    const pat: LastStep = { man: "Donnie", event: "hands.pat.donnie", tick: 10, heldItem: null };
    const { w, q, run, answers, engine } = setup(pat);
    q.add({ ...pat, tick: 12 });
    run(11, true);
    w.men.Donnie.busyUntil = 20;
    run(17);
    run(20);
    engine.syncWorld(w);
    expect(w.shop.returns).toHaveLength(1);
    expect(w.shop.returns![0]).toMatchObject({ how: "pat", since: 20, impactTick: 20 + RETURNS.impactTicks });
    run(20 + RETURNS.impactTicks - 1);
    expect(answers).toEqual([]);
    run(20 + RETURNS.impactTicks);
    expect(answers).toHaveLength(1);
    run(90);
    run(90 + RETURNS.impactTicks);
    expect(answers.map(a => [a.event, a.tick, a.answerTo?.tick])).toEqual([
      ["temper.donnie.3", 20 + RETURNS.impactTicks, 10], ["temper.donnie.3", 90 + RETURNS.impactTicks, 12],
    ]);
  });

  it("one named peanut, not two, and no answer before its release", () => {
    const step: LastStep = { man: "Donnie", event: "hands.peanut.donnie", tick: 10, heldItem: null };
    const { w, q, run, answers } = setup(step);
    const t = makeThing(w.things, "peanut", [0.2, 0.8, 0.1]);
    q.namePeanut(10, t.id);
    run(11, true);
    run(18);
    expect(w.shop.peanutReplies).toEqual([{ man: "Donnie", thing: t.id, tick: 18 }]);
    w.things.peanutActs = [{ man: "Donnie", id: t.id, since: 20, from: [...t.p], at: [...t.p], released: false }];
    run(19);
    expect(answers).toEqual([]);
    w.things.peanutActs[0]!.released = true;
    run(92);
    run(93);
    expect(answers.map(a => [a.event, a.tick])).toEqual([["temper.donnie.3", 92]]);
    expect(w.shop.peanutReplies).toHaveLength(1);
  });
});

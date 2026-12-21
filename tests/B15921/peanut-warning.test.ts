// Joined speech seam: supplied purchase and bowl withdrawals, real holds and releases,
// controlled table contacts. No collision simulation, puppet, audio, or poker-hand replay.
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs } from "../../src/core/world";
import { Game } from "../../src/game/game";
import { sayTaken } from "../../src/scenes/table/acts";
import { hold, release } from "../../src/scenes/table/queries";
import { makeThing } from "../../src/scenes/table/things";
import { createShopEngine } from "../../src/shop/engine";
import { shopSystem } from "../../src/shop/system";
import { talkJoin } from "../../src/talk/system";

const nut = "hands.peanut.vince", warn = "temper.vince.2", uid = "bought.15921";
function cool(engine: ReturnType<typeof createShopEngine>, levels: number) {
  engine.onHandEnd(); // bothered hand
  for (let i = 0; i < levels * config.shop.tempers.coolAfterHands; i++) engine.onHandEnd();
}

it("paid flights: own second warning, third catch then dodge, only exhausted fourth gets H2", () => {
  const w = emptyWorld(config, 1987);
  const ctx = { config, clock: clockNumbers(), random: createRandom(w.seed) };
  const join = talkJoin({ lineSeconds: () => 0.5 });
  const hook = join.hook(w, ctx);
  if (!hook || typeof hook === "function") throw Error("missing night hook");
  const night = join.talk()!;
  const shop = shopSystem({ config, shopMomentPending: (name, tick) => night.talk.shopMomentPending(name, tick) });
  const told: unknown[] = [];
  const game = new Game({ seed: w.seed, nightNumber: 2, lastNightBust: true, onEvent(e, g) {
    hook.tell(e, g.view());
    w.game.happenings.push(e);
    if (e.kind === "thing_done" && (e.name === nut || e.name === warn))
      told.push([e.name, e.happenedTick, e.tick]);
  } });
  game.startNight();
  w.game.started = true;
  w.game.view = game.view();
  shop.init(w, ctx);
  join.system.init(w, ctx);
  const engine = shop.engine(), state = engine.temper;
  engine.buying.purchaseHistory.push({ uid, itemId: "peanuts", tick: 0, priceDollars: 10 });
  engine.buying.boughtThisNight.add("peanuts");
  engine.buying.looseItems.push({ uid, itemId: "peanuts", spawnedAtTick: 0,
    inView: true, onTable: true, confiscatedByVince: false, broken: false, flags: {} });
  makeThing(w.things, "peanut_bowl", [-0.4, 1, 0.1], { id: uid, owner: "You", data: { bought: uid, item: "peanuts" } });
  const hits = [100, 189, 340, 429, 580, 820, 1100];
  const pieces = hits.map(at => ({ at, piece: makeThing(w.things, "peanut", [-0.4, 1.1, 0.1],
    { owner: "You", data: { from: uid, madeAt: 1 } }) }));
  const marks: unknown[] = [], replies: unknown[] = [], pending: number[] = [];
  let dodge = -1;
  for (let t = 0; t <= 1450; t++) {
    w.tick = game.tick = t;
    const input = stillInputs(t, config);
    w.hands.moves.length = 0;
    w.things.happened = [];
    if (t) w.game.happenings = [];
    if (t === 950) cool(engine, 2); // controlled hand boundaries, not injected temper values
    for (const { at, piece } of pieces) {
      const hand = w.hands.left, more = w.hands.more.left, id = piece.id;
      if (t === at - 2) {
        hand.tracked = true;
        hand.holds = id;
        more.grabbedAt = t;
        expect(hold(w.things, id, "left", { p: [...piece.p], q: [0, 0, 0, 1] })).toBe(true);
        sayTaken(w.things, id, t);
      }
      if (t === at - 1) {
        release(w.things, id, [1, 1, -2], [0, 0, 0], [], t);
        hand.holds = null;
        more.lastHeld = id;
        more.letGoAt = t;
        expect(piece.where).toBe("air");
      }
      if (t === at) w.things.happened.push({ what: "hit", id, on: "Vince", speed: 2, at: [...piece.p] });
    }
    shop.gives.step(w, input, t, ctx);
    for (const move of w.hands.moves) expect(game.player(move)).toBe(true);
    hook.step!(t, game.view());
    w.game.view = game.view();
    shop.step(w, input, t, ctx);
    if (hits.includes(t)) marks.push([t, state.temper.Vince, w.shop.peanutHit?.count ?? null,
      state.ownWarning.Vince ?? null, state.spokenMomentsTonight.has("H2.m03")]);
    for (const r of w.shop.peanutReplies ?? []) replies.push([r.tick, r.man, r.thing]);
    if (t > 580 && night.talk.shopMomentPending(nut, 580)) pending.push(t);
    if (state.vinceDodgingThisHand && dodge < 0) dodge = t;
  }
  const dispatch = shop.dispatchedEvents().filter(d => d.event === nut || d.event === warn);
  const said = night.takeSaid().filter(s => s.what === "line").map(s => ({
    id: s.lineId, at: s.setOffTick, start: s.tick, end: s.endTick, cause: s.cause }));
  console.log("joined", JSON.stringify({ marks, replies, pending: [pending[0], pending.at(-1)], dodge, dispatch, told, said }));
  const own = { event: nut, tick: 340 };
  expect.soft(marks).toEqual([[100, 1, 1, null, false], [189, 1, null, null, false],
    [340, 2, 2, own, false], [429, 2, null, own, false], [580, 3, 3, null, false],
    [820, 3, null, null, false], [1100, 2, null, null, true]]);
  expect.soft(replies).toEqual([[580, "Vince", pieces[4]!.piece.id]]);
  expect.soft(pending.length).toBeGreaterThan(0);
  expect.soft(dodge).toBeGreaterThan(pending.at(-1) ?? 580);
  expect.soft(dodge).toBeLessThan(820);
  const earned = [100, 340, 580, 1100].map(t => [nut, t] as const);
  const rows = [...earned, [warn, 1100] as const];
  expect.soft(dispatch).toEqual(rows.map(([event, t]) => ({ event, man: "Vince",
    moment: event === nut ? "C6.m03" : "H2.m03", raisedTick: t, dispatchedTick: t, givenTick: t + 1 })));
  expect.soft(told).toEqual(rows.map(([event, t]) => [event, t, t + 1]));
  expect.soft(said.filter(s => /^(C6\.|H2\.04)/.test(s.id)).map(s => [s.id, s.at]))
    .toEqual([["C6.07", 100], ["C6.09", 340], ["C6.10", 580], ["H2.04", 1100]]);
});

// Independent shop controls. Advance only the shop clock; use real hand and night hooks.
function fixture() {
  const engine = createShopEngine();
  const act = (kind: "throw_peanut" | "throw_other" = "throw_peanut", gap = 90) => {
    engine.advanceTicks(gap);
    const r = engine.handOnMan({ kind, man: "Vince" }).resolutions[0]!;
    console.log("shop", JSON.stringify([engine.tick, r.event, r.newTemper, r.raisedEvents, engine.temper.ownWarning.Vince]));
    return r;
  };
  return { engine, act };
}

it("third accepted peanut can itself own step two after cooling; +89 does not spend it", () => {
  const { engine, act } = fixture();
  act();
  expect(act("throw_peanut", 89).debounced).toBe(true);
  expect(act("throw_peanut", 1).newTemper).toBe(2);
  cool(engine, 1);
  expect(act().raisedEvents).toEqual([nut]);
  expect(engine.temper.ownWarning.Vince).toEqual({ event: nut, tick: engine.tick });
});

it("exhausted fourth needs the fallback; new night on same engine restores own eligibility", () => {
  const { engine, act } = fixture();
  act(); act(); act();
  cool(engine, 2);
  expect(act().raisedEvents).toEqual([nut, warn]);
  expect(engine.temper.ownWarning.Vince).toBeUndefined();
  engine.onNewNight();
  expect(engine.temper.spokenMomentsTonight.size).toBe(0);
  expect(act().newTemper).toBe(1);
  expect(act().raisedEvents).toEqual([nut]);
  expect(engine.temper.ownWarning.Vince).toEqual({ event: nut, tick: engine.tick });
});

it("unrelated wordless hit still warns at two", () => {
  const { engine, act } = fixture();
  act();
  expect(act("throw_other").raisedEvents).toEqual(["hands.throw.vince", warn]);
  expect(engine.temper.ownWarning.Vince).toBeUndefined();
});

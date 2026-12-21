// B16319. Derived from B16309 mixed.test.ts: two loose cards across, no parked card.
// Both tracked Touch-style controllers throughout. Script steps aim the
// wrists only; the live headset source sees no commands, targets or holds.
import assert from "node:assert/strict";
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { stillInputs, type HandSide, type ThingsSlice } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { add, dist, lerp3, qAxis, qMul, qSlerp, rot, sub } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { CURLS, restPose, type HandPose } from "../../src/hands/poses";
import { HAND } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { FAN_ID, cardsOf, isPastLineOf } from "../../src/scenes/table";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { getHouseCardLayout } from "../../src/shop/card";
import { computeServeGate } from "../../src/shop/system";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, indexTipOf } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { leaningHead } from "../lean-input";

beforeAll(async () => { await readTheList(); });

it("a physical two-card fold leaving three held should free the refused ten for the camera", () => {
  assert.equal(config.game.stackValue, 10);
  const n = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world, shop = n.set.shop.engine();
  const motion = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  const lean = leaningHead(), first = stillInputs(0, config);
  const directed: Partial<Record<HandSide, HandPose>> = {};
  const sampled = { left: restPose("left", config), right: restPose("right", config) };
  let browse = 0;
  const source = headsetSource((tick, world) => {
    const a = motion.at(tick, world);
    const pad = (side: HandSide) => {
      const h = a.hands[side];
      const pose = directed[side] ?? { ...h.wrist, pinch: h.pinch, curl: h.curl };
      sampled[side] = pose;
      return { ...emulatedController({ wrist: pose, pinch: pose.pinch, curl: pose.curl }), joints: null };
    };
    const left = pad("left"), right = pad("right");
    const head = lean({ ...a, hands: {
      left: { ...a.hands.left, wrist: sampled.left }, right: { ...a.hands.right, wrist: sampled.right },
    } });
    return { head: { p: lerp3(head.p, add(first.head.p, [0, 0, -.26]), browse),
      q: qSlerp(head.q, qAxis([1, 0, 0], -1), browse) }, left, right };
  }, first);
  n.setSource(source);
  const v = () => w.game.view!, me = () => v().seats.You;
  const prompt = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const own = () => moneyOf(w.things, "You");
  const past = () => tablePort.pastTheLine(w).money.map(m => m.id);
  const cards = () => tablePort.playerCards(w);
  const cash = () => own().map(t => [t.id, t.p, t.asleep, t.heldBy, t.data.path]);
  const r = w.hands.more.reader;
  const events: GameEvent[] = [], taps: string[] = [];
  const takes: NonNullable<ThingsSlice["owedTakes"]> = [];
  const notice = (label: string, data: unknown) => console.log(label, JSON.stringify({ step: w.tick, data }));
  const stats = () => ({ tick: w.tick, pending: w.game.pending, bank: me().dollars, due: v().toCallDollars,
    stage: v().stage, pot: v().potDollars, past: past(), credit: v().player.stacksPastTheLine,
    grips: [w.hands.left.holds, w.hands.right.holds], taps, menu: [w.shop.card.view, w.shop.card.selected],
    queue: shop.buying.queue, held: w.shop.held, cash: cash(), cards: cards().map(c => [c.id, c.pastLine, c.atRest]) });
  let spent = 0, fold = -1, short = -1, released = -1, next = -1, ended = -1, delivered = -1, serve = -1;
  let uid = "", held = false, frames = 0, five: string[] = [];
  let single = "", slot = -1, kept: string[] = [];
  let firstCard = "", laid = -1;
  const gripHistory = () => (["right", "left"] as const).map(side => {
    const { grabbedAt, lastHeld, letGoAt } = w.hands.more[side];
    return { side, holds: w.hands[side].holds, grabbedAt, lastHeld, letGoAt,
      was: w.things.handWas[side].holds, pinch: engine.lastInputs?.hands[side].pinch };
  });
  const trace = () => ({ firstCard, laid, single, slot, kept, gripHistory: gripHistory(), grip: w.hands.right.grip, pose: w.hands.more.right.thing,
    history: w.things.handWas.right.holds, raw: [engine.lastInputs?.hands.right.pinch, engine.lastInputs?.hands.right.curl],
    reading: w.hands.reading, actual: cardsOf(w.things).filter(t => five.includes(t.id))
      .map(t => [t.id, t.data.slot, t.data.spot, t.data.faceUp, t.heldBy, t.where, t.data.path, t.asleep, t.p, t.q, t.v, t.w]) });
  const assertKept = () => {
    assert(kept.length === 3 && w.hands.right.holds === FAN_ID);
    assert.deepEqual(cards().filter(c => c.heldBy === "right" && c.inFan).map(c => c.id).sort(), kept);
  };
  const dwell = Math.ceil(config.game.commitSeconds * config.clock.tickHz);
  const debt = () => w.things.owed?.find(o => o.what === "camera");
  const step = (count = 1) => {
    for (let i = 0; i < count; i++) {
      const tick = w.tick;
      engine.step(1);
      const input = engine.lastInputs!, kinds = source.kinds();
      assert(!w.hands.autoplay && !input.presses.length && !w.hands.presses.length);
      for (const side of ["left", "right"] as const) {
        assert(kinds[side] === "controller" && input.hands[side].tracked && w.hands[side].tracked);
        assert(input.hands[side].holds === undefined && input.hands[side].sentTo === undefined);
      }
      frames++;
      if (short >= 0 && (!single || released < 0) && w.hands.more.left.letGoAt === tick)
        notice("release", { tick, ...trace() });
      if (single && fold < 0 && w.hands.reading.some(m => m.commitTick === w.tick && m.input.do === "cards_past_line"))
        notice("due", trace());
      if (single && released < 0 && w.hands.left.holds === null) released = tick;
      const deck = cardsOf(w.things);
      assert(deck.length === 52 && new Set(deck.map(c => c.id)).size === 52 && new Set(deck.map(c => c.data.index)).size === 52);
      for (const p of n.set.shop.cardTouch().presses) if (!p.startsWith("shop.hover")) {
        taps.push(p);
        notice("touch", { tick, p, selected: w.shop.card.selected, queue: shop.buying.queue.map(o => [o.uid, o.itemId]) });
      }
      const order = shop.buying.queue.find(o => o.itemId === "camera");
      if (order) {
        if (!uid) { uid = order.uid; notice("order", order); }
        assert.equal(order.uid, uid);
        if (order.paid && w.shop.held.some(h => h.uid === uid && h.item === "camera" && h.stacks === 4)) held = true;
      }
      for (const e of w.game.happenings) {
        events.push(e);
        if (e.kind === "money_spent" && e.to === "house") {
          spent += e.dollars;
          notice("debit", { e, uid, held: w.shop.held, due: (w.shop as { priceDue?: string }).priceDue, cash: cash() });
        }
        if (e.kind === "move_refused") {
          notice("refused", { e, moves: w.hands.moves, seen: r.seenStacks, told: r.toldStacks, since: r.stacksSince, ...stats() });
          assert(e.tried === "push_stacks" && e.reason === "too_few" && short < 0);
          short = tick;
        }
        if (e.kind === "move" && e.seat === "You" && e.move === "fold") {
          const crossed = tablePort.pastTheLine(w).cards;
          notice("fold", { e, moves: w.hands.moves, since: r.cardsSince, told: r.toldCards, crossed,
            shortcut: r.shortcutFoldTick ?? null, batch: w.game.happenings.map(x => x.kind), ...stats() });
          assert(fold < 0 && short >= 0 && released > short && e.stacks === 0 && r.shortcutFoldTick !== tick);
          assert(tick - r.cardsSince >= dwell && tick - released >= dwell);
          notice("mixed", { ...trace(), ...stats() });
          assert(laid > short && released > laid && tick - r.cardsSince === dwell);
          notice("split", { single, kept, crossed, actual: deck.filter(c => five.includes(c.id))
            .map(c => [c.id, c.data.slot, c.data.spot, c.data.faceUp, c.heldBy, c.where, c.data.path, c.asleep, c.p]) });
          assert.deepEqual(w.hands.moves, [{ do: "cards_past_line", cards: [0, slot] }]);
          assert.deepEqual(r.toldCards, [firstCard, single]);
          assert.deepEqual(crossed.map(c => c.id), [firstCard, single]);
          assert(crossed.every(c => !c.inFan && c.onFelt && c.heldBy === null && c.pastLine && c.atRest));
          assert(deck.filter(c => c.id === firstCard || c.id === single)
            .every(c => c.data.spot === "loose" && c.asleep && c.where === "table" && !c.data.path));
          assert(w.hands.more.left.lastHeld === single && w.hands.more.left.letGoAt === released);
          assertKept();
          assert(me().folded && !me().inHand && !v().player.allIn && v().player.stacksPastTheLine === 0);
          fold = tick;
        }
        if (e.kind === "night_ended") ended = tick;
      }
      const total = v().order.reduce((s, who) => s + v().seats[who].dollars, spent + v().potDollars);
      assert(v().totalDollars === 800 && (v().nightOver || total === 800));
      for (const take of w.things.owedTakes ?? []) if (take.tick === tick && take.what === "camera") {
        takes.push(take);
        notice("take", take);
      }
      if (uid && serve < 0 && w.shop.serve?.uid === uid) serve = tick;
      if (uid && delivered < 0 && w.shop.bought.some(b => b.uid === uid)) delivered = tick;
      if (fold >= 0 && next < 0 && w.game.pending?.actor === "You") {
        next = tick;
        notice("next", { uid, debt: debt(), gate: computeServeGate(w).handTakes, delivered, ...stats() });
      }
    }
  };
  const until = (label: string, done: () => boolean, cap = 5400) => {
    for (let i = 0; i < cap && !done(); i++) step();
    if (!done()) throw Error(label + " " + JSON.stringify(stats()));
  };
  const play = (...steps: ScriptStep[]) => {
    motion.add(steps);
    step();
    until("wrist", () => motion.idle(), 1500);
    assert.deepEqual(motion.skipped, []);
  };
  const go = (side: HandSide, target: HandPose, ticks: number, look = browse) => {
    const from = sampled[side], start = browse;
    for (let j = 1; j <= ticks; j++) {
      const u = j / ticks;
      directed[side] = { ...target, p: lerp3(from.p, target.p, u), q: qSlerp(from.q, target.q, u) };
      browse = start + u * (look - start);
      step();
    }
  };
  // On-felt contact as in crowded-seat/orders. The UI generates the press.
  const tap = (press: string) => {
    const face = cardPoseOfWorld(w)!, layout = getHouseCardLayout(cardStateOfWorld(w), config);
    const region = layout.regions.find(x => x.press === press);
    if (press !== "shop.card.pick" && !region) throw Error("missing " + press + " " + JSON.stringify(stats()));
    const [x, y, a, b] = press === "shop.card.pick" ? [0, 0, 1, 1] : region!.uv;
    const p = cardPointOfUv(face, (x+a)/2, (y+b)/2);
    const q = qMul(qAxis([0,0,1], -.63), qAxis([1,0,0], -.7));
    const tip = indexTipOf("left", { p: [0,0,0], q }, 0, [.3,.25,.3,.3,.3]);
    const at = (h: number): HandPose => ({ p: sub(add(p, rot(face.q, [0, HAND.tipRadius+h, 0])), tip),
      q, pinch: 0, curl: CURLS.open });
    const before = taps.length;
    go("left", at(.055), Math.max(10, Math.ceil(dist(sampled.left.p, at(.055).p)/.02)));
    go("left", at(.0002), 8);
    go("left", at(.055), 8);
    assert.deepEqual(taps.slice(before), [press], JSON.stringify(stats()));
  };

  until("ante", () => prompt("ante"));
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: 1 }, false)!);
  until("turn", () => prompt("turn"));
  play({ do: "take", hand: "right", thing: FAN_ID }, { do: "look", hand: "right" });
  const knock = () => play({ do: "knock", hand: "left" }, { do: "rest", hand: "left" });
  knock();
  until("draw", () => prompt("draw"));
  knock();
  until("after draw", () => prompt("turn") && v().stage === "after_draw");
  notice("turn", stats());
  assert(v().toCallDollars === 20 && me().dollars === 190 && w.hands.right.holds === FAN_ID);
  const promptId = w.game.stepNumber, pot = v().potDollars;
  five = cards().map(c => c.id).sort();
  assert(new Set(five).size === 5 && cards().every(c => c.heldBy === "right"));
  const home = sampled.left;
  go("left", home, 30, 1);
  tap("shop.card.pick");
  tap("shop.category:Fun and games");
  tap("shop.tile:boombox");
  for (let i = 1; i <= 3; i++) {
    tap("shop.buy");
    until("boombox " + i, () => w.shop.bought.length === i);
    assert.equal(w.shop.bought.at(-1)?.item, "boombox");
    assert.equal(w.hands.right.holds, FAN_ID);
  }
  assert.equal(new Set(w.shop.bought.map(b => b.uid)).size, 3);
  tap("shop.back");
  tap("shop.tile:camera");
  go("left", home, 40, 0);
  delete directed.left;
  until("four free tens", () => own().length === 4 && own().every(t => t.asleep && t.kind === "stack" && !t.heldBy && !t.data.path));
  assert(me().dollars === 40 && w.game.stepNumber === promptId && v().potDollars === pot && !uid);
  const ids = own().map(t => t.id).sort();
  notice("ready", { five, ids, bought: w.shop.bought, ...stats() });
  const [take] = scriptFor(config, tablePort, w, { do: "push_stacks", stacks: 1 }, true, [])!;
  assert(take.do === "take" && ids.includes(take.thing));
  const ten = own().find(t => t.id === take.thing)!;
  play(take);
  assert.equal(w.hands.left.holds, ten.id);
  play({ do: "put", hand: "left", at: [-.075, .112] }, { do: "rest", hand: "left" });
  until("short", () => short >= 0);
  assert(v().player.stacksPastTheLine === 1 && w.game.stepNumber === promptId && v().potDollars === pot);
  assert.deepEqual(past(), [ten.id]);
  const since = r.stacksSince;
  assert(r.toldStacks === 1 && r.seenStacks === ten.id && !r.unsettledStacks && ten.asleep && !ten.heldBy);
  assert(w.hands.right.holds === FAN_ID && cards().every(c => c.heldBy === "right"));

  play({ do: "pull", hand: "left", card: 0 });
  firstCard = w.hands.left.holds!;
  assert(five.includes(firstCard) && cards().find(c => c.id === firstCard)?.place === 0);
  assert(w.hands.right.holds === FAN_ID);
  notice("first grip", trace());
  play({ do: "put", hand: "left", at: [.125, .075] });
  laid = w.hands.more.left.letGoAt;
  notice("first down", { ...trace(), ...stats() });
  assert(w.hands.more.left.lastHeld === firstCard && w.hands.left.holds === null);
  assert.equal(cards().filter(c => c.inFan && c.heldBy === "right").length, 4);
  assert(prompt("turn") && w.game.stepNumber === promptId && v().player.stacksPastTheLine === 1);
  // Return immediately to the live fan before the one-card count completes.
  play({ do: "pull", hand: "left", card: 1 });
  single = w.hands.left.holds!;
  notice("second grip", { ...trace(), ...stats() });
  assert(single !== firstCard && tablePort.pastTheLine(w).cards.some(c => c.id === firstCard));
  assert(five.includes(single));
  slot = cards().find(c => c.id === single)!.place;
  kept = five.filter(id => id !== single && id !== firstCard);
  assertKept();
  notice("pinch", { single, slot, kept, ...stats() });
  play({ do: "put", hand: "left", at: [.035, .065] }, { do: "rest", hand: "left" });
  until("two-card fold", () => fold >= 0, 500);
  assert(v().potDollars === pot && me().dollars === 40 && r.seenStacks === ten.id && since === r.stacksSince);
  assert(ten.asleep && ten.heldBy === null && isPastLineOf("You", [ten.p[0], ten.p[2]]));
  step();
  // Original red (the nested tick was overwritten by stats):
  // https://github.com/BrandonChurch93/VR-Poker/blob/6648389205ae3968f4d133080937cc1f07238bfa/tests/B16319/two-across.test.ts#L273
  notice("confirmation", { processedTick: w.tick - 1, ...trace(), ...stats() });
  assertKept();
  assert.deepEqual(cardsOf(w.things).filter(c => [single, firstCard].includes(c.id)).map(c => c.data.spot), ["discards", "discards"]);
  assert.equal(v().potDollars, pot);
  notice("fold applied", { kept, single, ...stats() });
  assert.equal(v().player.stacksPastTheLine, 0);
  assert.equal(w.hands.left.holds, null);
  assert(!uid);
  go("left", sampled.left, 30, 1);
  assert.equal(w.shop.card.selected, "camera");
  tap("shop.buy");
  assert(uid);
  assertKept();
  go("left", restPose("left", config), 40, 0);
  until("night end", () => ended >= 0, 7200);
  step(180);
  const terminal = events.filter(e => e.kind === "night_ended");
  const debits = events.filter(e => e.kind === "money_spent" && e.what === "camera");
  const receipts = w.shop.bought.filter(b => b.uid === uid);
  const made = w.things.list.filter(t => t.id === uid);
  const referee = n.set.game.night()!.result().refereeProblems;
  notice("outcome", { frames, uid, ids, offer: ten.id, short, laid, firstCard, kept, released, fold, debits, everHeld: held, takes, serve, delivered,
    receipts, made: made.map(t => [t.id, t.kind, t.where]), next, terminal, givenBack: shop.givenBack,
    referee, spent, remainingDebt: debt(), ...stats() });
  expect(debits).toMatchObject([{ dollars: 40, stacks: 4, to: "house" }]);
  assert(held && spent === 190 && next > fold && ended > next);
  expect(terminal).toMatchObject([{ reason: "kept_keys" }]);
  expect(referee).toEqual([]);
  for (const s of v().order) expect(worthOf(moneyOf(w.things, s)), s).toBe(v().seats[s].stacks);
  expect(worthOf(potOf(w.things))).toBe(v().potStacks);
  expect(takes.flatMap(t => t.things).sort(), "Sal needs all four original tens after a two-card fold with three held and none parked").toEqual(ids);
  for (const take of takes) expect(take).toMatchObject({ hand: "Sal", kind: "purchase", to: "house", spent: debits[0].tick });
  expect(takes.at(-1)?.left).toBe(0);
  assert(serve > takes.at(-1)!.tick && delivered > serve && delivered < ended);
  expect(receipts).toMatchObject([{ item: "camera" }]);
  expect(made).toMatchObject([{ kind: "camera" }]);
  expect([me().dollars, debt(), w.shop.held, shop.givenBack, shop.buying.queue]).toEqual([0, undefined, [], [], []]);
}, 240000);

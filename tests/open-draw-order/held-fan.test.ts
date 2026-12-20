// The left controller taps the card on the felt. Neither the shop nor the
// game gets a named press. The other controller never lays down the fan to buy.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { stillInputs, type Pose } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { add, lerp3, qMul, qSlerp, rot, sub } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { HAND } from "../../src/hands/skeleton";
import { controllerHand, controllerHands, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { FAN_ID, ROWS } from "../../src/scenes/table";
import { cardsOf, handOf } from "../../src/scenes/table/cards";
import { getHouseCardLayout } from "../../src/shop/card";
import { tapPose } from "../../src/shop/cardhands";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, indexTipOf } from "../../src/shop/touch";
import { emulatedController } from "../../tools/emulator/controllers-map";

it("holds all five through a beer delivery, exchanges one for free, then pays the new bet", () => {
  const night = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const w = night.engine.world, first = stillInputs(0, config);
  const poker = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  let left: Pose | undefined;
  const pad = ({ p, q }: Pose) => ({ grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, trigger: 0, squeeze: 0 });
  night.setSource(controllerHands((tick, world) => {
    const a = poker.at(tick, world);
    return { head: a.head, left: left ? pad(left) : emulatedController(a.hands.left), right: emulatedController(a.hands.right) };
  }, first));

  const events: GameEvent[] = [], taps: string[] = [], took: number[] = [], crossed: number[] = [];
  const mine = () => handOf(w.things, "You");
  const view = () => w.game.view!;
  const me = () => view().seats.You;
  const spends = () => events.filter(e => e.kind === "money_spent");
  let watch: (() => void) | undefined;
  let checked = 0;
  const step = (n = 1) => {
    for (let i = 0; i < n; i++) {
      night.engine.step(1);
      const deck = cardsOf(w.things);
      if (deck.length !== 52 || new Set(deck.map(c => c.id)).size !== 52 ||
          new Set(deck.map(c => c.data.rank + ":" + c.data.suit)).size !== 52)
        throw Error("Deck at " + w.tick);
      checked++;
      if (w.hands.presses.length || w.hands.autoplay) throw Error("Unexpected input at " + w.tick);
      for (const press of night.set.shop.cardTouch().presses) if (!press.startsWith("shop.hover")) taps.push(press);
      for (const e of w.game.happenings) {
        if (e.kind === "move_refused") throw Error(JSON.stringify(e));
        events.push(e);
      }
      for (const move of w.hands.moves) if (move.do === "cards_past_line") {
        expect(move.cards).toEqual([1]);
        crossed.push(w.tick - 1);
      }
      const take = w.things.owedTaken;
      if (take?.tick === w.tick - 1 && take.kind === "purchase") {
        expect(take).toMatchObject({ hand: "Sal", what: "beer" });
        took.push(take.spent);
      }
      watch?.();
    }
  };
  const until = (label: string, done: () => boolean) => {
    const end = w.tick + 5400;
    while (!done() && w.tick < end) step();
    expect(done(), label + " at " + w.tick).toBe(true);
  };
  const prompt = (what: string) => until(what, () => w.game.pending?.actor === "You" && w.game.pending.what === what);
  const play = (...steps: ScriptStep[]) => {
    poker.add(steps);
    step();
    until(steps[0].do, () => poker.idle());
    expect(poker.skipped).toEqual([]);
  };
  const push = (stacks: number) => play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks }, false)!);
  prompt("ante");
  push(config.game.anteStacks);
  prompt("turn");
  play({ do: "take", hand: "right", thing: FAN_ID }, { do: "look", hand: "right" });
  play({ do: "knock", hand: "left" }, { do: "rest", hand: "left" });
  prompt("draw");
  const five = mine().map(c => c.id);
  expect(five).toHaveLength(5);
  const draw = w.tick, stake = me().putInThisHandStacks, cash = me().dollars, pot = view().potDollars;
  const home = w.hands.left.wrist;
  left = { p: [...home.p], q: [...home.q] };
  const rest = left;
  const go = (to: Pose, n: number) => {
    const from = left!;
    for (let i = 1; i <= n; i++) {
      left = { p: lerp3(from.p, to.p, i/n), q: qSlerp(from.q, to.q, i/n) };
      step();
    }
  };
  const tap = (press: string) => {
    const face = cardPoseOfWorld(w)!;
    const [x, y, a, b] = press === "shop.card.pick" ? [0, 0, 1, 1] :
      getHouseCardLayout(cardStateOfWorld(w), config).regions.find(r => r.press === press)!.uv;
    const p = cardPointOfUv(face, (x + a) / 2, (y + b) / 2);
    const q = qMul(face.q, tapPose("left", p, [0, 1, 0], 0).q);
    const curl = controllerHand("left", pad(left!), first.hands.left).curl;
    const tip = indexTipOf("left", { p: [0, 0, 0], q }, 0, curl);
    const at = (h: number): Pose => ({ p: sub(add(p, rot(face.q, [0, HAND.tipRadius + h, 0])), tip), q });
    go(at(.065), 36);
    step(10);
    go(at(-.003), 12);
    step(5);
    const contact = night.set.shop.cardTouch().fingers.find(f => f.side === "left");
    expect(taps.at(-1), JSON.stringify({ press, p, contact, taps, wrist: w.hands.left.wrist })).toBe(press);
    go(at(.065), 16);
    step(12);
  };
  watch = () => {
    const held = mine();
    if (w.game.pending?.actor !== "You" || w.game.pending.what !== "draw" || view().potDollars !== pot ||
        me().putInThisHandStacks !== stake || me().dollars !== cash - 10 * spends().length || crossed.length ||
        w.hands.right.holds !== FAN_ID || held.length !== 5 || held.some((c,i) => c.id !== five[i] || c.heldBy !== "right"))
      throw Error("Draw changed during shopping at " + w.tick);
  };
  tap("shop.card.pick");
  tap("shop.tile:beer");
  expect(spends()).toEqual([]);
  tap("shop.buy");
  go(rest, 40);
  left = undefined;
  until("delivery", () => w.shop.bought.length === 1);
  const delivered = w.tick, beer = w.shop.bought[0].uid;
  step(90);
  expect(w.things.list.find(t => t.id === beer)).toMatchObject({
    kind: "beer_bottle", owner: "You", where: "table", data: { bought: beer, fill: 1 } });
  expect(spends()).toMatchObject([{ what: "beer", dollars: 10, stacks: 1, to: "house" }]);
  expect(took).toEqual([spends()[0].tick]);
  const swaps = () => events.filter(e => e.kind === "cards_swapped" && e.seat === "You");
  expect(swaps()).toEqual([]);
  watch = () => {
    if (me().putInThisHandStacks !== stake || me().dollars !== cash - 10)
      throw Error("Draw charged a wager or fee at " + w.tick);
  };
  play(...scriptFor(config, tablePort, w, { do: "cards_past_line", cards: [1] }, true)!);
  until("one card exchanged", () => swaps().length === 1);
  expect(crossed).toHaveLength(1);
  expect(crossed[0]).toBeGreaterThan(delivered);
  expect(swaps()).toMatchObject([{ count: 1 }]);
  expect(swaps()[0].tick).toBeGreaterThanOrEqual(crossed[0]);
  play({ do: "put", hand: "right", at: [...ROWS.You.at] }, { do: "rest", hand: "right" });
  prompt("turn");
  const after = mine().map(c => c.id);
  expect(after.filter(id => five.includes(id)).sort()).toEqual(five.filter((_,i) => i !== 1).sort());
  expect(after.filter(id => !five.includes(id))).toHaveLength(1);
  expect(me()).toMatchObject({ swapped: 1, putInThisHandStacks: stake, dollars: cash - 10 });
  expect(view()).toMatchObject({ stage: "after_draw", turn: "You" });
  const due = view().toCallStacks, resume = w.tick;
  expect(due).toBe(2);
  const betPot = view().potDollars;
  watch = undefined;
  push(due);
  until("fresh post-draw move", () => events.some(e => e.kind === "move" && e.seat === "You" && e.round === "after_draw"));
  const moves = events.filter(e => e.kind === "move" && e.seat === "You");
  expect(moves).toMatchObject([{ move: "check" }, { move: "call", round: "after_draw", stacks: due, dollars: 20 }]);
  expect(moves[1].tick).toBeGreaterThanOrEqual(resume);
  expect(me()).toMatchObject({ putInThisHandStacks: stake + due, dollars: cash - 10 - 20 });
  expect(view().potDollars).toBe(betPot + 20);
  expect(swaps()).toHaveLength(1);
  expect(w.shop.bought.map(b => b.uid)).toEqual([beer]);
  expect(spends()).toHaveLength(1);
  expect(taps).toEqual(["shop.card.pick", "shop.tile:beer", "shop.buy"]);
  console.log(JSON.stringify({ draw, five, pot, stake, cash, taps, took, beer, delivered, crossed, after,
    swap: swaps()[0].tick, resume, due, call: moves[1].tick, betPot, potAfter: view().potDollars,
    stakeAfter: me().putInThisHandStacks, cashAfter: me().dollars, checked }));
});

// Controller samples only: the poker choreography supplies wrist paths and
// finger bends, never named moves or holds. The shop gets no named presses.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { stillInputs, type HandSide, type Pose, type Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { add, lerp3, qSlerp, rot, scale, sub, toRoom } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { graspPose, wristFor } from "../../src/hands/poses";
import { HAND, palmPointLocal } from "../../src/hands/skeleton";
import { controllerHand, controllerHands, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { FAN_ID, ROWS } from "../../src/scenes/table";
import { getHouseCardLayout } from "../../src/shop/card";
import { readingPose, tapPose } from "../../src/shop/cardhands";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, fingerOnCard, indexTipOf } from "../../src/shop/touch";
import { emulatedController } from "../../tools/emulator/controllers-map";

it("holds the same beer page through a break, pays for one refill and resumes the post-draw turn", () => {
  const night = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const w = night.engine.world, first = stillInputs(0, config);
  const poker = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  const rest = (side: HandSide): Pose => ({ p: [side === "left" ? -0.3 : 0.3, 0.95, 0.6], q: [0, 0, 0, 1] });
  const wrist = { left: rest("left"), right: rest("right") };
  const squeeze = { left: 0, right: 0 };
  const pad = (s: HandSide) => {
    const { p, q } = wrist[s];
    return { grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, squeeze: squeeze[s], trigger: 0 };
  };
  const eye: Vec3 = [0, 1.2, 0.9];
  const head: Pose = { p: eye, q: [0, 0, 0, 1] };
  let shopping = false, reading = false;
  night.setSource(controllerHands((tick, world) => {
    if (shopping) return { head, left: pad("left"), right: pad("right") };
    const a = poker.at(tick, world);
    return { head: a.head, left: emulatedController(a.hands.left), right: emulatedController(a.hands.right) };
  }, first));

  const events: GameEvent[] = [];
  const takes: number[] = [];
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++) {
      night.engine.step(1);
      events.push(...w.game.happenings);
      const take = w.things.owedTaken;
      if (take?.tick === w.tick - 1 && take.kind === "purchase") {
        expect(take).toMatchObject({ hand: "Sal", what: "beer" });
        takes.push(take.spent);
      }
      if (reading && (w.hands.left.holds !== "house_card" || w.shop.card.selected !== "beer" ||
          w.shop.card.category !== "Buy it again" || w.shop.card.view !== "detail" ||
          w.game.pending?.actor !== "You" || w.game.pending.what !== "turn")) throw Error("lost card or turn at " + w.tick);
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
  prompt("ante");
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  prompt("turn");
  play({ do: "take", hand: "right", thing: FAN_ID }, { do: "look", hand: "right" });
  play({ do: "knock", hand: "left" }, { do: "rest", hand: "left" });
  prompt("draw");
  play(...scriptFor(config, tablePort, w, { do: "cards_past_line", cards: [1] }, true)!);
  play({ do: "put", hand: "right", at: [...ROWS.You.at] }, { do: "rest", hand: "right" });
  prompt("turn");
  const view = () => w.game.view!;
  expect(view()).toMatchObject({ stage: "after_draw", turn: "You", toCallStacks: 2, seats: { You: { swapped: 1 } } });
  const { handNumber, potDollars, toCallStacks } = view();
  const start = view().seats.You.dollars;
  shopping = true;
  const go = (s: HandSide, to: Pose, ticks: number) => {
    const from = wrist[s];
    for (let i = 1; i <= ticks; i++) {
      wrist[s] = { p: lerp3(from.p, to.p, i / ticks), q: qSlerp(from.q, to.q, i / ticks) };
      step();
    }
  };
  const bow = (z: number) => {
    const from = head.p;
    for (let i = 1; i <= 22; i++) {
      head.p = lerp3(from, add(eye, [0, -0.15 * z, -z]), i / 22);
      step();
    }
  };
  const card = graspPose("left", config, tablePort.shape(w, "house_card")!);
  go("left", { ...card, p: add(card.p, [0, 0.1, 0]) }, 30);
  go("left", card, 20);
  squeeze.left = 1;
  step(15);
  expect(w.hands.left.holds).toBe("house_card");
  go("left", readingPose("left", config, tablePort, w, eye)!, 50);
  step(20);
  const curl = controllerHand("right", pad("right"), first.hands.right).curl;
  const touch = (press: string) => {
    const pose = cardPoseOfWorld(w)!, state = cardStateOfWorld(w);
    const [x, y, a, b] = getHouseCardLayout(state, config).regions.find(r => r.press === press)!.uv;
    const point = cardPointOfUv(pose, (x + a) / 2, (y + b) / 2), normal = rot(pose.q, [0, 1, 0]);
    const at = (gap: number): Pose => {
      const q = tapPose("right", point, normal, gap).q;
      const tip = indexTipOf("right", { p: [0, 0, 0], q }, 0, curl);
      return { p: sub(add(point, scale(normal, HAND.tipRadius + gap)), tip), q };
    };
    go("right", at(0.05), 27);
    go("right", at(-0.002), 9);
    step(6);
    expect(fingerOnCard(w, "right", pose, state)).toMatchObject({ touching: true, hit: { press } });
    go("right", at(0.06), 15);
    step(13);
  };
  touch("shop.tile:beer");
  reading = true;
  const spends = () => events.filter(e => e.kind === "money_spent");
  const buy = (count: number) => {
    expect(spends()).toHaveLength(count - 1);
    touch("shop.buy");
    until("served beer", () => w.shop.bought.length === count);
    step(90);
    const row = w.shop.bought[count - 1];
    expect(row.item).toBe("beer");
    const bottle = w.things.list.find(t => t.id === row.uid)!;
    expect(bottle).toMatchObject({ kind: "beer_bottle", owner: "You", where: "table", heldBy: null,
      data: { bought: row.uid, fill: 1 } });
    expect(bottle.data.broken).not.toBe(true);
    expect(spends()).toHaveLength(count);
    expect(spends()[count - 1]).toMatchObject({ what: "beer", dollars: 10, stacks: 1, to: "house" });
    expect(takes).toEqual(spends().map(e => e.tick));
    expect(view().seats.You.dollars).toBe(start - 10 * count);
    expect(w.shop.card.dollars).toBe(start - 10 * count);
    return bottle;
  };
  const beer = buy(1);
  // Lean over the bottle and close on its wall, not through its centre.
  go("right", rest("right"), 30);
  bow(0.21);
  const shape = tablePort.shape(w, beer.id)!, grip = graspPose("right", config, shape);
  const palm = palmPointLocal("right");
  const [x, , z] = sub(toRoom(grip, palm), shape.p), k = shape.radius / Math.hypot(x, z);
  const p = wristFor(grip.q, palm, add(shape.p, [k * x, 0.07, k * z]));
  const reach = (at: Vec3, ticks: number) => go("right", { q: grip.q, p: at }, ticks);
  reach(add(p, [0, 0.19, 0]), 30);
  reach(p, 25);
  step(12);
  squeeze.right = 1;
  step(30);
  expect(w.hands.right.holds).toBe(beer.id);
  reach(add(p, [0, 0.16, 0]), 22);
  bow(0);
  reach([0.12, 1, 0.56], 35);
  reach([0.44, 1, 0.56], 4);
  expect(beer.heldBy).toBe("right");
  squeeze.right = 0;
  reach([0.52, 1, 0.56], 1);
  expect(beer.where).toBe("air");
  go("right", rest("right"), 30);
  step(350);
  expect(beer).toMatchObject({ where: "shards", heldBy: null, data: { broken: true } });
  const fresh = buy(2);
  expect(fresh.id).not.toBe(beer.id);
  expect(view()).toMatchObject({ handNumber, potDollars, toCallStacks, stage: "after_draw", turn: "You" });
  reading = false;
  go("left", card, 50);
  squeeze.left = 0;
  step(30);
  expect(w.hands.left.holds).toBeNull();
  go("left", rest("left"), 30);
  go("right", rest("right"), 30);
  shopping = false;
  step(30);
  const moves = () => events.filter(e => e.kind === "move" && e.round === "after_draw" && e.seat === "You");
  // Return to the same bet: the two $10 purchases did not pay any of the call.
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: toCallStacks }, false)!);
  until("answered post-draw turn", () => moves().length > 0);
  expect(moves()).toMatchObject([{ move: "call", stacks: 2, dollars: 20 }]);
  expect(spends()).toHaveLength(2);
  expect(w.shop.bought.map(b => b.uid)).toEqual([beer.id, fresh.id]);
  expect(w.shop.orders).toEqual([]);
  expect(w.shop.serve).toBeNull();
  expect(fresh.data.broken).not.toBe(true);
  console.log("post-draw refill", { handNumber, potDollars, takes, served: w.shop.bought, call: moves()[0].tick });
}, 120_000);

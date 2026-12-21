// §7: fresh night per cell. Finger-only card/pickup and wrist/pinch camera;
// poker keys as in shop-reaction-matrix. Never inject shop or target presses.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { HandSide, Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { dot, lerp3, norm, qSlerp, rot, sub } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { cardIdOf, cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { SHOP_ITEMS } from "../../src/shop/catalog";
import { printsOutOf } from "../../src/shop/printout";
import { lensOf } from "../../src/shop/printpicture";
import { readTheList } from "../../src/sound/testing/listread";
import { aimedTurn } from "../shop.spray-aim";

beforeAll(async () => { await readTheList(); });
const men = ["Sal", "Donnie", "Vince"] as const;
const seats = [...men, "You"] as const;
const stages = ["ante", "deal", "before_draw", "draw", "after_draw", "showdown", "pot"];
const price = SHOP_ITEMS.find(i => i.id === "camera")!.price;
const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };

it.each(stages.flatMap(stage => men.map(man => ({ stage, man }))))(
  "one paid exposure on $man during $stage through payout and redeal", ({ stage, man }) => {
    const night = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
    const { engine } = night, w = engine.world, shop = night.set.shop;
    const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
    const keys = pokerKeys(), events: GameEvent[] = [];
    let side: HandSide = "right", asked = -1, raise = 0, play = false, pinch = false;
    const raised: Vec3 = [0, 1.16, .59];
    night.setSource({ name: hands.name, at(tick, world) {
      const input = hands.at(tick, world);
      if (input.presses.length) throw Error(JSON.stringify(input.presses));
      if (raise) {
        const h = input.hands[side];
        h.wrist = { p: lerp3(h.wrist.p, raised, raise), q: qSlerp(h.wrist.q, aimedTurn(world, side, raised, man)!, raise) };
        h.pinch = pinch ? 1 : 0;
        h.curl = [h.curl[0], pinch ? .9 : .08, h.curl[2], h.curl[3], h.curl[4]];
        h.joints = jointsOf(side, h.wrist, h.pinch, h.curl);
      }
      const { pending, stepNumber, view } = world.game;
      if (play && !pinch && pending?.actor === "You" && asked !== stepNumber &&
          (view?.handNumber === 1 || pending.what === "ante")) {
        const key = [...(choices[pending.what] ?? "")].map(k => keys.press(world, k)).find(Boolean);
        if (key) { input.presses.push(key); asked = stepNumber; }
      }
      return input;
    } });
    const balance = () => {
      const v = w.game.view!;
      expect(worthOf(potOf(w.things))).toBe(v.potStacks);
      for (const s of seats) expect(worthOf(moneyOf(w.things, s))).toBe(v.seats[s].stacks);
    };
    const step = () => {
      engine.step(1);
      for (const e of w.game.happenings) {
        if (e.kind === "move_refused") throw Error(JSON.stringify(e));
        if (e.kind === "hand_ended") balance();
        events.push(e);
      }
    };
    const wait = (done: () => boolean) => {
      for (let i = 0; i < 20000 && !done() && !w.game.over; i++) step();
      expect(done(), JSON.stringify([w.tick, w.game.pending, w.game.view?.stage])).toBe(true);
    };
    const act = (...inputs: ScriptStep[]) => {
      hands.add(inputs);
      wait(() => hands.idle());
      expect(hands.skipped).toEqual([]);
    };
    const tap = (target: Extract<ScriptStep, { do: "tap_card" }>["target"]): ScriptStep =>
      ({ do: "tap_card", hand: "right", target });
    wait(() => w.game.pending?.what === "ante" && w.game.pending.actor === "You");
    const opening = w.game.view!;
    act(tap("open"), tap({ category: "Fun and games" }), tap({ item: "camera" }), tap("buy"), tap("back"));
    wait(() => w.shop.bought.length === 1);
    const { uid } = w.shop.bought[0];
    expect(w.shop.bought[0].item).toBe("camera");
    const camera = w.things.list.find(t => t.id === uid)!;
    wait(() => camera.asleep && camera.where === "table");
    side = camera.p[0] < 0 ? "left" : "right";
    act({ do: "take", hand: side, thing: uid }, { do: "wait", seconds: .5 });
    expect(w.hands[side].holds).toBe(uid);
    for (let i = 1; i <= 48; i++) { raise = i / 48; step(); }
    play = true;
    wait(() => w.game.view?.stage === stage && w.game.view.handNumber === 1);
    expect(w.shop.prints).toEqual([]);
    expect(w.shop.flashTick).toBeNull();
    expect(camera).toMatchObject({ kind: "camera", data: { bought: uid }, heldBy: side, where: "hand" });
    expect(w.hands[side]).toMatchObject({ holds: uid, tracked: true, gripBlend: 1 });
    const tick = w.tick, head: Vec3 = [...w.men[man].headDrawn!.p];
    pinch = true;
    step();
    pinch = false;
    expect(w.shop.flashTick).toBe(tick);
    expect(w.shop.prints).toMatchObject([{ tick, subject: man }]);
    expect(printsOutOf(w)).toMatchObject([{ since: tick, from: uid, lens: { hand: side } }]);
    const out = printsOutOf(w)[0], lens = lensOf(out.lens!)!;
    const offset = sub(head, lens.p), axis = rot(lens.q, [0, 0, -1]);
    const degrees = Math.acos(Math.min(1, dot(axis, norm(offset)))) * 180 / Math.PI;
    expect(degrees).toBeLessThan(5);
    expect(dot(axis, offset)).toBeGreaterThan(.05);
    expect(dot(axis, offset)).toBeLessThan(2);
    wait(() => w.tick > out.outTick);
    expect(w.things.list.find(t => t.id === out.id)).toMatchObject({ kind: "print" });
    wait(() => w.game.view?.handNumber === 2 && w.game.pending?.actor === "You" && w.game.pending.what === "turn" &&
      cardsOf(w.things).filter(c => c.owner === "You" && c.asleep && c.data.spot === "row" && !c.data.path).length === 5);
    expect(shop.refusedPresses()).toEqual([]);
    expect(events.filter(e => e.kind === "money_spent")).toMatchObject([{ what: "camera", to: "house", dollars: price }]);
    expect(shop.dispatchedEvents().filter(e => e.event.startsWith("use.camera.shot.")))
      .toMatchObject([{ event: "use.camera.shot." + man.toLowerCase(), dispatchedTick: tick }]);
    const pot = events.find(e => e.kind === "pot_ended")!, end = events.find(e => e.kind === "hand_ended")!;
    expect(pot.endedBy).toBe("showdown");
    expect(events.find(e => e.kind === "pot_pushed")!.to).toEqual(pot.winners);
    expect(end.tick).toBeGreaterThan(tick);
    expect(events.filter(e => e.kind === "deal_done").map(e => e.tick)).toEqual([expect.any(Number), expect.any(Number)]);
    const cards = cardsOf(w.things);
    expect(cards).toHaveLength(52);
    expect(new Set(cards.map(c => c.id)).size).toBe(52);
    for (const s of seats) {
      const start = opening.seats[s];
      expect(end.dollarsAfter[s]).toBe(start.dollars - (s === "You" ? price : 0) +
        (start.putInThisHandStacks + (pot.shares[s] ?? 0) - pot.putInStacks[s]) * config.game.stackValue);
      expect(cards.filter(c => c.owner === s).map(c => c.id).sort()).toEqual(w.game.view!.seats[s].cards.map(cardIdOf).sort());
    }
    balance();
    console.log("exposure", JSON.stringify({ stage, man, uid, side, price, tick, degrees, print: out.id, out: out.outTick,
      pot: pot.potDollars, winner: pot.winners, end: end.tick, next: w.tick }));
  });

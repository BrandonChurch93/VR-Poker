// B15541: shop/table seam, NOT a throw, a purchase or a deal-stage retry.
// The one-stack call, hand schedule, table removal, shop reply, game receipt
// and settlement are live. Only dart inventory and two table reports are
// supplied. The control advances the shop against a captured idle seat.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { stillInputs, type World } from "../../src/core/world";
import { gestureFree } from "../../src/scenes/men/gesture";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { stepBought } from "../../src/scenes/table/bought";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { drawnOnMove, stepsOnMove } from "../../src/scenes/table/onmove";
import { makeThing } from "../../src/scenes/table/things";
import { thingIdsOfOrder } from "../../src/shop/buying";
import { CATCH, dartsHeldOf, stuckDartsOf } from "../../src/shop/stuck";
import { shopSystem, type ShopSystem } from "../../src/shop/system";
import { readTheList } from "../../src/sound/testing/listread";
import { seatMen } from "../men.reach.helpers";

const hz = config.clock.tickHz, stride = hz / config.clock.puppetStepHz;
const hold = Math.round(CATCH.holdSeconds * hz), fly = Math.round(CATCH.flySeconds * hz);
const event = "use.darts.hit.vince", order = "bought.15541", id = order + ".2";
const ids = thingIdsOfOrder(order, config.shop.dartsPerBuy);
const seats = ["You", "Sal", "Vince", "Donnie"] as const;
const balances = (w: World) => [...seats.map(s => w.game.view!.seats[s].stacks), w.game.view!.potStacks];
const physical = (w: World) => [...seats.map(s => worthOf(moneyOf(w.things, s))), worthOf(potOf(w.things))];

// As in B15285, the reader must see the same picked-up piece in the
// preceding sample. Never provide a catch, removal, sound or game event.
function report(w: World, shop: ShopSystem, t: number, hit: number) {
  if (t !== hit - 1 && t !== hit) return;
  const release = t === hit;
  if (!release) {
    expect(w.things.list.some(x => x.id === id)).toBe(false);
    expect(ids).toEqual([order, id, order + ".3"]);
    for (const uid of ids) shop.engine().buying.looseItems.push({ uid, itemId: "darts", spawnedAtTick: t,
      inView: true, onTable: true, confiscatedByVince: false, broken: false, flags: {} });
    // Only the striking member needs a body at this seam. Its loose UID
    // is distinct from its parent stamp and from both untouched siblings.
    makeThing(w.things, "dart", [-0.66, 1.18, 0.12], { id, owner: "You",
      data: { bought: order, item: "darts", orderN: 1, orderOf: ids.length } });
  }
  const d = w.things.list.find(x => x.id === id)!;
  Object.assign(w.hands.left, { tracked: true, holds: release ? null : id });
  Object.assign(w.hands.more.left, { recovering: false, recoveryStep: false, grabbedAt: hit - 1,
    lastHeld: id, letGoAt: release ? t : -1, v: [-1, 0, -1] });
  w.things.handWas.left.moved = [[-1, 0, -1], [-1, 0, -1]];
  Object.assign(d, { owner: "You", heldBy: release ? null : "left", where: release ? "air" : "hand",
    asleep: false, p: [-0.66, 1.18, 0.12], v: [0.6, 0, 0.4] });
  d.data.takenTick = hit - 1;
  if (release) w.things.happened.push({ what: "hit", id, on: "Vince", at: [...d.p], speed: 1.4 });
}

function witness(w: World, shop: ShopSystem, hit: number) {
  const asked: number[] = [], held: number[] = [], poses: number[] = [], away: number[] = [];
  const initial = w.shop.temper.Vince;
  let change: number | undefined;
  const sample = (t: number) => {
    if (t === hit + 1) change = w.shop.temper.Vince - initial;
    if (w.shop.usedUp?.includes(id)) asked.push(t);
    if (dartsHeldOf(w).some(d => d.id === id && d.man === "Vince")) held.push(t);
    if (w.things.list.find(d => d.id === id)?.where === "away") away.push(t);
    if (t % stride === 0 && linePoseAt(w, "Vince", t, stride)?.id === "G3.05") poses.push(t);
  };
  const finish = (idle: boolean) => {
    const events = shop.dispatchedEvents().filter(r => r.event === event || r.event === "use.darts.bull");
    const sounds = shop.engine().sounds.filter(s => s.id === "catch.palm" || s.id === "darts.bounce" || s.id === "darts.board");
    const board = stuckDartsOf(w).filter(d => d.id === id);
    const row = { idle, hit, asked, held, poses, away, board, sounds, events, change };
    console.log("B15541 supplied contact", JSON.stringify(row));
    expect.soft(events).toMatchObject([{ man: "Vince", event, moment: "G3.m04", raisedTick: hit + 1,
      dispatchedTick: hit + 1, givenTick: hit + 2 }]);
    expect.soft(change).toBeDefined();
    expect.soft(asked).toEqual(idle ? [hit] : []);
    expect.soft(held).toEqual(idle ? Array.from({ length: hold }, (_, i) => hit + i + 1) : []);
    expect.soft(away.length > 0).toBe(idle);
    expect.soft(poses.length > 0).toBe(idle);
    expect.soft(sounds.map(s => s.id)).toEqual(idle ? ["catch.palm", "darts.board"] : ["darts.bounce"]);
    expect.soft(board).toMatchObject(idle ? [{ id, by: "Vince", fromTick: hit + 1 + hold,
      tick: hit + 1 + hold + fly }] : []);
    return change;
  };
  return { sample, finish };
}

it("a one-stack call owns Vince's right hand throughout the dart hold; an idle seat can catch", async () => {
  await readTheList();
  const seated = await seatMen("rough");
  try {
    const night = startNight({ preset: "night.first", seed: 5, mode: "capture", autoplay: true });
    const { engine: e, set: { shop } } = night, w = e.world, v = w.men.Vince;
    let idle: World | undefined;
    let call: { tick: number; hand: number; before: number[]; after: number[] } | undefined;
    // Find the exchange by ownership and hand steps, not an old absolute
    // tick. No scripted move, altered pot, forced body or changed clock.
    const locate = () => {
      while (!w.game.over && w.tick < 90000) {
        const before = w.game.view && balances(w);
        e.step(1);
        if (!idle && w.tick > 300 && w.game.view && v.action === "idle" && gestureFree(v, w.tick) &&
            !v.counter && !v.dip && !v.catchMotion && !v.gesture && !w.game.happenings.length)
          idle = JSON.parse(JSON.stringify(w)) as World;
        for (const h of w.game.happenings) {
          if (before && h.kind === "move" && h.seat === "Vince" && h.move === "call" && h.stacks === 1)
            call = { tick: h.tick, hand: h.hand, before, after: balances(w) };
        }
        if (!call || !idle || v.action !== "call" || w.game.view?.handNumber !== call.hand) continue;
        for (const stack of w.things.list) {
          const d = stack.data;
          if (stack.kind !== "stack" || d.mvSeat !== "Vince" || d.mvKind !== "call" || d.mvOf !== 1 ||
              d.mvSince !== v.actionSince || d.mvAction !== "call" || d.spot !== "pot" || stack.owner !== null ||
              d.mvFromHand !== true || d.mvOwnLying !== 0 || typeof d.mvFirst !== "number" || d.mvFirst < call.tick) continue;
          const on = stepsOnMove(w.things.list, stack);
          if (!on || on.alone || on.move.cutAt !== null) continue;
          const { touch, letGo } = on.steps;
          if (w.tick !== touch || letGo - touch < hold + 5 || v.actionUntil <= touch + hold + 4) continue;
          return { stack, touch, letGo, since: v.actionSince, call, idle };
        }
      }
      throw Error("No qualifying one-stack Vince call: " + JSON.stringify({ tick: w.tick, call, idle: !!idle }));
    };
    const x = locate(), hit = x.touch + 3;
    expect(x.call.after).toEqual(x.call.before.map((n, i) => n + (i === 2 ? -1 : i === 4 ? 1 : 0)));
    expect(physical(w)).toEqual(balances(w));
    const idleWorld = x.idle, control = shopSystem(), first = idleWorld.tick + 1;
    const idleMoney = physical(idleWorld);
    control.init(idleWorld, e.ctx);
    const idleTrace = witness(idleWorld, control, first);
    for (let t = first - 1; t <= first + 1 + hold + fly + 2; t++) {
      idleWorld.tick = t;
      idleWorld.things.happened = [];
      idleWorld.hands.moves = [];
      const inputs = stillInputs(t, config);
      stepBought(idleWorld, t, clockNumbers());
      control.gives.step(idleWorld, inputs, t, e.ctx);
      report(idleWorld, control, t, first);
      control.step(idleWorld, inputs, t, e.ctx);
      idleTrace.sample(t);
    }
    const idleChange = idleTrace.finish(true);
    expect(physical(idleWorld)).toEqual(idleMoney);

    const busy = witness(w, shop, hit), original = shop.gives.step.bind(shop.gives);
    const store = shop.engine(), use = store.useItem.bind(store);
    const siblings = () => store.buying.looseItems.filter(l => ids.includes(l.uid) && l.uid !== id);
    const identities: { named: string | null; held: string | null }[] = [];
    let beforeSiblings: ReturnType<typeof siblings> = [];
    store.useItem = (action, held, named, mounted) => {
      if (action.item === "darts" && action.kind === "throw_at_man" && action.man === "Vince")
        identities.push({ named: named ?? null, held: held?.uid ?? null });
      return use(action, held, named, mounted);
    };
    shop.gives.step = (world, input, t, ctx) => {
      original(world, input, t, ctx);
      report(world, shop, t, hit);
      if (t === hit - 1) beforeSiblings = structuredClone(siblings());
    };
    const game: number[][] = [], words: number[] = [], rides: number[] = [];
    let paidOut = -1, ended = -1;
    while (!w.game.over && w.tick < hit + 16000 && ended < 0) {
      const t = w.tick;
      if (t >= hit && t <= hit + 1 + hold) {
        const on = stepsOnMove(w.things.list, x.stack);
        expect([v.action, v.actionSince, on?.move.cutAt, on?.steps.letGo,
          drawnOnMove(w, x.stack, t)?.part, x.stack.owner, x.stack.data.spot])
          .toEqual(["call", x.since, null, x.letGo, "rides", null, "pot"]);
        expect(gestureFree(v, t)).toBe(false);
        expect(physical(w)).toEqual(balances(w));
        rides.push(t);
      }
      e.step(1);
      if (t >= hit && t <= hit + 1 + hold + fly + 2) busy.sample(t);
      for (const h of w.game.happenings) {
        if (h.kind === "thing_done" && h.name === event) game.push([h.happenedTick!, h.tick]);
        if (h.hand === x.call.hand && h.kind === "pot_pushed") paidOut = h.tick;
        if (h.hand === x.call.hand && h.kind === "hand_ended") ended = h.tick;
      }
      for (const l of w.talk.started) if (l.lineId === "G3.05") words.push(l.startTick);
    }
    console.log("B15541 actual transfer", JSON.stringify({ seed: 5, call: x.call, stack: x.stack.id,
      since: x.since, touch: x.touch, hit, letGo: x.letGo, rides, game, words, paidOut, ended,
      piles: physical(w), balances: balances(w), identities, siblings: siblings().map(l => l.uid) }));
    expect.soft(identities).toEqual([{ named: id, held: id }]);
    expect.soft(beforeSiblings.map(l => l.uid)).toEqual([order, order + ".3"]);
    expect.soft(siblings()).toEqual(beforeSiblings);
    expect.soft(busy.finish(false)).toBe(idleChange);
    const dart = w.things.list.find(d => d.id === id);
    expect.soft(["table", "floor"]).toContain(dart?.where);
    expect.soft(dart?.heldBy).toBeNull();
    expect(rides).toHaveLength(hold + 2);
    expect(game).toEqual([[hit + 1, hit + 2]]);
    expect(paidOut).toBeGreaterThan(x.letGo);
    expect(ended).toBeGreaterThanOrEqual(paidOut);
    expect(physical(w)).toEqual(balances(w));
  } finally { seated.leave(); }
}, 240_000);

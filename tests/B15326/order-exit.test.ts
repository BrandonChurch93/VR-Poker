// Real systems, two synthetic live visits. Only the head and controller
// poses enter play. No payment, hold, watch press, move or memory injection.
import assert from "node:assert/strict";
import { expect, it } from "vitest";
import { sessionInputs } from "../../src/capture/headset";
import { nightKeeper, readyForLobby, startsAgain } from "../../src/capture/remember";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource, type HeadsetFrame } from "../../src/core/headset";
import { STORAGE_KEY, type Store } from "../../src/core/storage";
import { stillInputs, type HandSide, type Pose, type SpokenLine, type Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { clearances } from "../../src/hands/bench";
import { add, dist, lerp3, qAxis, qMul, qSlerp, rot, scale, sub, toRoom } from "../../src/hands/math";
import { restPose, watchPose } from "../../src/hands/poses";
import { HAND, handPoints } from "../../src/hands/skeleton";
import { controllerHand, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { moreOf } from "../../src/hands/system";
import { handsTuning as T } from "../../src/hands/tuning";
import { watchSpots } from "../../src/hands/watch";
import { watchButton, watchWrist } from "../../src/hands/watch-seat";
import { cardsOf } from "../../src/scenes/table";
import { moneyOf, worthOf } from "../../src/scenes/table/money";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";
import { helpOnWrist, helpSheetAt } from "../../src/ui/help";
import { watchAngleDeg } from "../../src/ui/system";

it("a stationary finger cannot exit or retap during a paid order; one real Leave returns its stack and the next night greets a solvent player", async () => {
  await readTheList();
  const bag = new Map<string, string>();
  let writes = 0;
  const store: Store = { getItem: key => bag.get(key) ?? null, setItem(key, value) {
    writes++;
    bag.set(key, value);
  } };
  const keeper = nightKeeper("live", () => store);
  const rest = stillInputs(0, config);
  const grip = ({ p, q }: Pose) => ({
    grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, trigger: 0, squeeze: 0, joints: null,
  });
  const wrists: Record<HandSide, Pose> = { left: restPose("left", config), right: restPose("right", config) };
  const frame: HeadsetFrame = { head: rest.head, left: grip(wrists.left), right: grip(wrists.right) };
  const sit = () => {
    const n = startNight({ mode: "live", preset: "night.first", seed: 1, byHands: true, autoplay: false, memory: keeper.start() });
    const source = headsetSource(() => frame, rest);
    n.setSource(sessionInputs(source, () => frame));
    const w = n.engine.world;
    const sample = () => {
      n.engine.step();
      const input = n.engine.lastInputs!;
      assert(!input.xrViewerGap && !input.presses.length && !w.hands.autoplay);
      for (const side of ["left", "right"] as const) {
        assert(source.kinds()[side] === "controller" && input.hands[side].holds === undefined);
        assert(w.hands[side].tracked && w.hands[side].holds === null, "grip at " + w.tick);
      }
      const cards = cardsOf(w.things);
      assert(cards.length === 52 && new Set(cards.map(c => c.id)).size === 52);
      assert(!w.shop.bought.length && !w.things.list.some(t => t.data.bought || t.id.startsWith("bought.")),
        "delivery or late prop at " + w.tick);
      for (const e of w.game.happenings) if (e.kind === "thing_done" && e.name.startsWith("buy."))
        assert(e.name === "buy.card", JSON.stringify(e));
      assert(n.set.game.night()!.game.totalStacks() === n.set.game.night()!.game.expectedTotalStacks());
    };
    return { n, w, sample };
  };
  const { n, w, sample } = sit();
  const actions: [number, string][] = [], contacts: [number, string][] = [];
  const events: GameEvent[] = [], moves: number[] = [];
  const activity: [number, string][] = [];
  const takes: [number, string[]][] = [], backs: [number, string[]][] = [];
  const watch = () => moreOf(w).watch;
  const pressNames = () => actions.map(a => a[1]);
  let spent = 0, returned = 0, permitted = false, order = "";
  const step = (count = 1) => {
    for (let i = 0; i < count; i++) {
      sample();
      const touch = n.set.shop.cardTouch();
      for (const p of touch.presses) if (!p.startsWith("shop.hover:")) {
        contacts.push([w.tick, p]);
        if (p === "shop.buy") {
          assert(touch.fingers.some(f => f.side === "right" && f.touching && f.hit.press === p));
          console.log("BUY", w.tick, contacts, w.shop.orders);
        }
      }
      for (const p of w.hands.presses) actions.push([w.tick, p]);
      for (const m of w.hands.moves) {
        // The activity reader writes gaze and watch cues here too. They
        // aren't poker inputs; opening the house card isn't a delivery.
        if (m.do === "thing") {
          activity.push([w.tick, m.name]);
          assert(!m.name.startsWith("buy.") || m.name === "buy.card", JSON.stringify(m));
          continue;
        }
        assert(m.do === "leave" && permitted, JSON.stringify({ tick: w.tick, m }));
        moves.push(w.tick);
      }
      for (const e of w.game.happenings) {
        assert(e.kind !== "move_refused" && e.kind !== "keys_offered");
        if (e.kind === "money_spent") {
          assert(e.what === "lighter" && e.to === "house" && e.dollars === 10);
          spent += e.dollars;
          events.push(e);
        }
        if (e.kind === "player_left") { returned += e.givenBack ?? 0; events.push(e); }
        if (e.kind === "night_ended") events.push(e);
      }
      if (!permitted) assert(!w.game.view?.nightOver && !returned && !n.set.shop.engine().givenBack.length);
      const v = w.game.view!;
      assert(v.order.reduce((sum, s) => sum + v.seats[s].dollars, v.potDollars) + spent - returned === 800);
      assert(v.seats.You.dollars === 200 - spent + returned);
      if (w.things.owedTaken?.tick === w.tick - 1) for (const r of w.things.owedTakes!) {
        assert(r.what === "lighter" && r.hand === "Sal");
        takes.push([r.tick, [...r.things]]);
      }
      const back = w.things.owedBack;
      if (back && back.tick === w.tick - 1) {
        assert(back.to === "You" && back.stacks === 1 && back.hand === "Sal");
        backs.push([back.tick, [...back.things]]);
      }
      if (spent && !returned) {
        const held = w.shop.held.find(h => h.item === "lighter");
        if (held) order ||= held.uid;
      }
    }
  };
  const go = (side: HandSide, to: Pose, count: number, head = frame.head!.p) => {
    const from = wrists[side], eye = frame.head!.p;
    for (let i = 1; i <= count; i++) {
      wrists[side] = { p: lerp3(from.p, to.p, i / count), q: qSlerp(from.q, to.q, i / count) };
      frame[side] = grip(wrists[side]);
      frame.head = { ...rest.head, p: lerp3(eye, head, i / count) };
      step();
    }
  };
  const aim = (target: Vec3, q: Pose["q"]): Pose => {
    const origin: Pose = { p: [0, 0, 0], q };
    const r = controllerHand("right", grip(origin), rest.hands.right);
    return { p: sub(target, handPoints("right", origin, r.pinch, r.curl).tips[1]), q };
  };
  while (w.game.pending?.actor !== "You" && w.tick < 6000) step();
  expect(w.game.pending).toMatchObject({ actor: "You", what: "ante" });
  // Free controller, card lying on felt. No injected Buy or chair shortcut.
  go("right", wrists.right, 30, add(rest.head.p, [0, 0, -.26]));
  for (const key of ["open", "Buy it again", "lighter", "buy"]) {
    const face = cardPoseOfWorld(w)!;
    const box = key === "open" ? [.5,.5,.5,.5] :
      getHouseCardLayout(cardStateOfWorld(w)).regions.find(r => r.id === key || r.kind === key)?.uv;
    assert(box, JSON.stringify({ key, contacts, card: w.shop.card, activity }));
    const center = cardPointOfUv(face, (box[0] + box[2]) / 2, (box[1] + box[3]) / 2);
    const q = qMul(qAxis([0, 0, 1], .63), qAxis([1, 0, 0], -.70));
    const above = (off: number) => aim(add(center, rot(face.q, [0, HAND.tipRadius + off, 0])), q);
    go("right", above(.055), Math.max(10, Math.ceil(dist(wrists.right.p, above(.055).p) / .02)));
    go("right", above(.0002), 8);
    go("right", above(.055), 8);
  }
  console.log("CARD", JSON.stringify({ contacts, activity }));
  expect.soft(contacts.map(a => a[1])).toEqual(["shop.card.pick", "shop.category:Buy it again", "shop.tile:lighter", "shop.buy"]);
  go("right", restPose("right", config), 32, rest.head.p);
  const deadline = w.tick + 2400;
  while ((!spent || !order) && w.tick < deadline) step();
  expect(spent).toBe(10);
  assert(order);
  const paid = () => {
    assert(!returned && spent === 10);
    expect(w.shop.held).toMatchObject([{ uid: order, item: "lighter", stacks: 1 }]);
  };
  paid();
  go("left", watchPose(config, rest.head.p), 36);
  step(2);
  const point = (item: "watch" | "leave", height: number, count: number) => {
    const dial = item === "watch", left = dial ? watchWrist(w) : w.hands.left.wrist, rad = Math.PI / 180;
    const q = qMul(qMul(qAxis([0, 1, 0], (dial ? -20 : -45) * rad),
      qAxis([1, 0, 0], (dial ? 40 : 55) * rad)), qAxis([0, 0, 1], (dial ? -120 : -30) * rad));
    const target = toRoom(left, add(watchSpots(config, left)[item].at, scale(dial ? watchButton(left).out : [0, 1, 0], height)));
    go("right", aim(target, q), count);
  };
  point("watch", .080, 18);
  point("watch", .015, 6);
  step(18);
  expect(pressNames()).toEqual(["watch.help"]);
  expect(w.ui.helpOpen).toBe(true);
  const index = () => {
    const h = w.hands.right;
    return handPoints("right", moreOf(w).right.shown ?? h.wrist, h.pinch, h.curl).tips[1];
  };
  const fixed = index(), crossings: [number, boolean, number][] = [];
  let peak = 0, distance = 0, drift = 0, gap = Infinity;
  const lean = (to: Vec3, count: number) => {
    const from = frame.head!.p;
    for (let i = 1; i <= count; i++) {
      const up = watch().up;
      frame.head = { ...rest.head, p: lerp3(from, to, i / count) };
      step();
      const angle = watchAngleDeg(w, w.hands.head.p), l = watchWrist(w), g = clearances(w);
      peak = Math.max(peak, angle);
      gap = Math.min(gap, g.hands, g.head);
      drift = Math.max(drift, dist(fixed, index()));
      distance = Math.max(distance, dist(index(), toRoom(l, watchButton(l).at)));
      if (up !== watch().up) crossings.push([w.tick, watch().up, angle]);
      assert(w.ui.helpOpen && actions.length === 1 && !w.ui.hold);
    }
  };
  lean(add(rest.head.p, [.265, .025, .025]), 32);
  lean(frame.head!.p, 16);
  expect.soft(w.ui.helpFold?.foldedDown).toBe(true);
  expect.soft(helpSheetAt(w, config)?.heightM).toBeLessThan(.25 * helpOnWrist(config).heightM);
  paid();
  lean(rest.head.p, 32);
  lean(rest.head.p, 18);
  console.log("REENTRY", JSON.stringify({ order, events, takes, peak, gap, drift, distance, crossings, actions, watch: watch() }));
  expect.soft(crossings.map(c => c[1])).toEqual([false, true]);
  expect.soft(peak).toBeGreaterThan(40);
  expect.soft(gap).toBeGreaterThan(0);
  expect.soft(drift).toBeLessThan(.0001);
  expect.soft(distance).toBeLessThan(T.watchTouchM);
  expect.soft(watch().waitForClear).toBe(true);
  expect.soft(w.ui.helpFold?.foldedDown).toBe(false);
  expect.soft(helpSheetAt(w, config)?.heightM).toBe(helpOnWrist(config).heightM);
  point("watch", .080, 10);
  expect(watch().waitForClear).toBeFalsy();
  point("leave", .068, 26);
  point("leave", .018, 16);
  expect(watch().touching).toBe("leave");
  const due = watch().touchingSince + Math.round(T.watchHoldSeconds * config.clock.tickHz);
  step(due - w.tick);
  expect(w.tick).toBe(due);
  expect(pressNames()).toEqual(["watch.help"]);
  expect(takes).toHaveLength(1);
  expect(takes[0][1]).toHaveLength(1);
  paid();
  permitted = true;
  step();
  expect(actions[1]).toEqual([due + 1, "watch.leave"]);
  expect(moves).toEqual([due + 1]);
  expect(w.game.view!.nightOver).toBe(true);
  while (!readyForLobby(w, false) && w.tick < due + 3000) step();
  const refunds = n.set.shop.engine().givenBack;
  console.log("LOBBY", JSON.stringify({ tick: w.tick, contacts, activity, actions, moves, events, takes, backs, refunds, spent, returned }));
  expect(readyForLobby(w, false) && startsAgain(w)).toBe(true);
  expect(w.room.lamp.level).toBe(0);
  expect(pressNames()).toEqual(["watch.help", "watch.leave"]);
  expect(moves).toEqual([due + 1]);
  expect(contacts.filter(c => c[1] === "shop.buy")).toHaveLength(1);
  expect(events).toMatchObject([
    { kind: "money_spent", dollars: 10, what: "lighter" },
    { kind: "player_left", tick: due, givenBack: 10, dollars: 200 },
    { kind: "night_ended", reason: "left", givenBack: 10, playerDollars: 200 },
  ]);
  expect(refunds).toMatchObject([{ uid: order, item: "lighter", dollars: 10, stacks: 1 }]);
  expect.soft(backs.map(b => b[1])).toEqual([takes[0][1]]);
  expect.soft(w.things.list.find(t => t.id === takes[0][1][0])).toMatchObject({ owner: "You", where: "table", data: { spot: "pile" } });
  expect.soft(worthOf(moneyOf(w.things, "You")) * config.game.stackValue).toBe(200);
  expect.soft(w.shop).toMatchObject({ held: [], orders: [], bought: [], serve: null, card: { dollars: 200 } });
  expect([keeper.keep(w), keeper.keep(w), keeper.kept(), writes]).toEqual([true, false, "storage", 1]);
  expect(JSON.parse(bag.get(STORAGE_KEY)!)).toMatchObject({ nightsPlayed: 1, lastNightBust: false });
  // The second seat uses the same keeper, not a copied or patched world.
  // Keep the actual final controller positions over the transition.
  const next = sit(), v = next.w;
  const started: GameEvent[] = [], greeting: SpokenLine[] = [];
  const antes: number[] = [];
  while (v.tick < 6000 && v.game.pending?.actor !== "You") {
    next.sample();
    assert(!v.shop.orders.length && !v.shop.held.length && !v.shop.serve && !v.hands.presses.length && !v.ui.helpOpen);
    for (const e of v.game.happenings) {
      if (e.kind === "night_started") {
        started.push(e);
        expect(v.game.view!.potDollars).toBe(0);
      }
      if (e.kind === "ante_paid") {
        assert(e.seat !== "You");
        antes.push(e.dollars);
      }
      assert(!["money_spent", "player_left", "night_ended", "move_refused"].includes(e.kind));
    }
    greeting.push(...v.talk.started.filter(l => /^(E1\.|E3\.|B12\.22$)/.test(l.lineId)));
  }
  const lines = v.sound.events.filter(e => e.kind === "line" && e.action === "play" && /^(E1\.|E3\.|B12\.22$)/.test(e.id));
  console.log("RESEAT", JSON.stringify({ writes, started, greeting, cash: v.game.view?.seats.You.dollars, tick: v.tick, pending: v.game.pending }));
  expect(started).toMatchObject([{ nightNumber: 2, lastNightBust: false, startDollars: 200 }]);
  expect(v.game.pending).toMatchObject({ actor: "You", what: "ante" });
  expect(antes).toEqual([10, 10, 10]);
  expect(v.game.view).toMatchObject({ nightNumber: 2, potDollars: 30, seats: { You: { dollars: 200 } } });
  expect(worthOf(moneyOf(v.things, "You")) * config.game.stackValue).toBe(200);
  expect(greeting.length).toBeGreaterThan(0);
  expect(greeting.every(l => l.momentId === "E3.m01" && !l.notLoaded && l.cutTick === null)).toBe(true);
  expect(lines.map(s => [s.id, s.tick, !!s.silent])).toEqual(greeting.map(l => [l.lineId, l.startTick, false]));
  expect(writes).toBe(1);
}, 60_000);

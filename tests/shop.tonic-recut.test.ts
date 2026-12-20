// B13846, kit/13-SHOP §5. The same bottle and clippers, through the hands' reader.
// Buying, poker moves and leaving use test presses. The hands use the tools without setting shop state.
import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Vec3 } from "../src/core/world";
import { gameNumbers } from "../src/game/numbers";
import { rot } from "../src/hands/math";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";

it("Sal: shake, clip the new hair, restore it with the same tonic; one shuffle reply, full through a hand, bald next night", () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const { engine } = night;
  const w = engine.world;
  const shop = night.set.shop;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  const presses: string[] = [];
  const path: { side: HandSide; p: Vec3; pinch: boolean }[] = [];
  night.setSource({
    name: "scripted",
    at(tick, world) {
      const input = hands.at(tick, world);
      input.presses.push(...presses.splice(0));
      const point = path.shift();
      if (point) {
        const hand = input.hands[point.side];
        hand.wrist = { p: point.p, q: hand.wrist.q };
        if (point.pinch) hand.pinch = 1;
      }
      return input;
    },
  });

  const take = (item: "tonic" | "clippers", side: HandSide) => {
    const before = new Set(w.things.list.map(t => t.id));
    engine.step(30);
    presses.push("shop.buy:" + item);
    for (let i = 0; i < 2400; i++) {
      engine.step(1);
      const served = w.things.list.find(t => !before.has(t.id) && t.kind === item && t.asleep);
      if (!served) continue;
      engine.step(120);
      hands.add([{ do: "take", hand: side, thing: served.id }]);
      engine.step(150);
      expect(w.hands[side].holds).toBe(served.id);
      return served.id;
    }
    throw new Error(item + " not served");
  };
  const lead = (side: HandSide, uid: string, legs: [Vec3, number][], close = false) => {
    let a = w.hands[side].wrist.p;
    for (const [b, ticks] of legs) {
      for (let k = 1; k <= ticks; k++) {
        const p = a.map((x, j) => x + (b[j]! - x) * k / ticks) as Vec3;
        path.push({ side, p, pinch: close && path.length >= 35 && path.length < 45 });
      }
      a = b;
    }
    const ticks = path.length;
    let held = 0;
    for (let i = 0; i < ticks; i++) {
      engine.step(1);
      if (w.hands[side].holds === uid) held++;
    }
    expect(held, uid + " held throughout").toBe(ticks);
  };
  const lap = (offset: number): Vec3 => {
    const [x, y, z] = w.hands.head.p;
    return [x + offset, y - 0.3, z - 0.3];
  };
  const crown = (over = 0): Vec3 => {
    const head = w.men.Sal.headDrawn!;
    const v = rot(head.q, [0, head.halfM[1] + over, 0]);
    return v.map((x, j) => head.p[j]! + x) as Vec3;
  };
  const full = { salBald: false, salSidesCut: false, salNewHairCut: false };
  const bald = { ...full, salBald: true };
  const grows = "use.tonic.grow.sal";
  const cut = "use.clippers.newhair.sal";
  const shuffle = "use.tonic.shuffle";
  const events = () => shop.dispatchedEvents().filter(e => /^use\.(tonic|clippers)\./.test(e.event));
  const shuffles = () => events().filter(e => e.event === shuffle);
  const direct = () => events().filter(e => e.event !== shuffle);

  // Play to the next shuffle by anteing and folding at the first turn.
  const throughHand = () => {
    let sent = -1;
    let end = -1;
    for (let i = 0; i < 12000; i++) {
      const { pending, stepNumber } = w.game;
      if (pending?.actor === "You" && sent !== stepNumber) {
        sent = stepNumber;
        const move = pending.what === "ante" ? { do: "push_stacks", stacks: gameNumbers().anteStacks }
          : pending.what === "turn" ? { do: "cards_past_line", cards: [0, 1, 2, 3, 4] }
          : pending.what === "show" ? { do: "show" } : { do: "knock" };
        presses.push("move:" + JSON.stringify(move));
      }
      engine.step(1);
      for (const h of w.game.happenings) {
        if (h.kind === "hand_ended") {
          expect(w.shop.hair).toMatchObject(full);
          end = w.tick;
        }
        if (h.kind === "shuffle_started" && end > 0) return [end, w.tick];
      }
    }
    throw new Error("No hand end and next shuffle; pending " + w.game.pending?.what);
  };

  const tonic = take("tonic", "right");
  expect(w.shop.hair).toMatchObject(bald);
  const home = [...w.hands.right.wrist.p] as Vec3;
  const shake = () => {
    const top = crown();
    lead("right", tonic, [[top, 40], [top, 60], [home, 40]]);
    engine.step(30);
    expect(w.shop.hair).toMatchObject(full);
  };
  lead("right", tonic, [[lap(0.15), 30], [lap(0.15), 30]], true);
  engine.step(10);
  shake();
  expect(direct().map(e => e.event)).toEqual([grows]);
  expect(shop.engine().recovery.hair.salShufflePending).toBe(true);
  const first = throughHand();
  expect(shuffles()).toHaveLength(1);
  expect(shuffles()[0]).toMatchObject({ man: null, moment: "G5.m12" });
  expect(shop.engine().recovery.hair.salShufflePending).toBe(false);
  expect(w.shop.hair).toMatchObject(full);
  const clippers = take("clippers", "left");
  const rest = [...w.hands.left.wrist.p] as Vec3;
  lead("left", clippers, [[lap(-0.15), 30], [lap(-0.15), 30], [rest, 30]], true);
  engine.step(10);
  // As in shop.clipzone, lead the middle of the tool, not the wrist, over the crown.
  const { thing, real } = w.hands.more.left;
  if (!thing) throw new Error("The clippers are no longer in the left hand");
  const aim = (p: Vec3) => p.map((x, j) => x - (thing.p[j]! - real.p[j]!)) as Vec3;
  const above = aim(crown(0.3));
  lead("left", clippers, [[above, 60], [aim(crown()), 60], [above, 60], [rest, 60], [rest, 30]]);
  expect(w.shop.hair).toMatchObject({ ...full, salNewHairCut: true });
  expect(direct().map(e => e.event)).toEqual([grows, cut]);
  shake();
  expect(direct().map(e => [e.event, e.man, e.moment])).toEqual([
    [grows, "Sal", "G5.m11"], [cut, "Sal", "G5.m07"], [grows, "Sal", "G5.m11"],
  ]);
  expect(shop.engine().recovery.hair.salShufflePending).toBe(false);
  const second = throughHand();
  expect(shuffles()).toHaveLength(1);
  expect(w.shop.hair).toMatchObject(full);
  expect(hands.skipped).toEqual([]);
  const sounds = w.sound.events.filter(e => e.action === "play" && ["tonic.splash", "tonic.grow", "clip.cut"].includes(e.id));
  const [grew, clipped, restored] = direct().map(e => e.raisedTick);
  expect(events().map(e => e.event)).toEqual([grows, shuffle, cut, grows]);
  expect(sounds.map(e => [e.id, e.source, e.tick])).toEqual([
    ["tonic.splash", "Sal", grew], ["tonic.grow", "Sal", grew], ["clip.cut", "Sal", clipped],
    ["tonic.splash", "Sal", restored], ["tonic.grow", "Sal", restored],
  ]);
  console.log("MEASURED Sal", tonic, clippers, events().map(e => [e.event, e.raisedTick]), first, second, sounds.map(e => [e.id, e.tick]));
  presses.push("watch.leave");
  for (let i = 0; i < 2400 && !w.game.over; i++) engine.step(1);
  expect(w.game.over).toBe(true);
  const next = startNight({ preset: "night.first", seed: 3, memory: w.talk.memory });
  next.engine.step(10);
  expect(next.engine.world.game.started).toBe(true);
  expect(next.engine.world.shop.hair).toMatchObject(bald);
  expect(next.set.shop.engine().recovery.hair.salShufflePending).toBe(false);
}, 60000);

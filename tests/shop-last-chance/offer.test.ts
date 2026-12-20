// §6–7 and addendum 001 §5. The last-ten tests exercise payment, not
// using the earlier orders while Sal waits for the keys. Scripted shop
// buttons; the bare reaches are wrist/finger frames and poker uses keys.
import { expect, it } from "vitest";
import { replyWaits } from "../shop-replies/waits";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { add, lerp3, rot } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { jointsOf } from "../../src/hands/skeleton";
import { cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { alwaysComesBack } from "../../src/scenes/table/queries";
import { usePress } from "../../src/shop/gags";
import { readTheList } from "../../src/sound/testing/listread";

it("uses the paid tank and camera at zero cash, then stakes the same ring despite both last steps", async () => {
  await readTheList();
  const n = startNight({ mode: "live", seed: 1, byHands: true, autoplay: false });
  const w = n.engine.world, shop = n.set.shop, keys = pokerKeys();
  const replies = replyWaits(n);
  const ring = w.things.list.find(t => t.kind === "keys")!;
  const orders = ["boombox", "camera", "extinguisher", "clippers", "tonic"];
  const queue: string[] = [], played: string[] = [];
  const events: GameEvent[] = [], blocks: number[] = [], bare = new Set<number>();
  let pose: { to: Vec3; u: number; fist: boolean } | undefined;
  let play = false, inPot = false, middle = false;
  n.setSource({ name: "scripted", at(tick, world) {
    const input = stillInputs(tick, config);
    if (queue.length) input.presses.push(queue.shift()!);
    const h = input.hands.right;
    // Withdraw above the felt: a fist landing on the rail is a knock.
    h.wrist = { p: add(h.wrist.p, [0, .14, 0]), q: h.wrist.q };
    if (pose) {
      h.wrist = { p: lerp3(h.wrist.p, pose.to, pose.u), q: h.wrist.q };
      h.curl = pose.fist ? [1, 1, 1, 1, 1] : [0, 0, 0, 0, 0];
    }
    h.joints = jointsOf("right", h.wrist, h.pinch, h.curl);
    const p = world.game.pending;
    if (play && p?.actor === "You") {
      const key = p.what === "stake_keys" ? "y" : p.what === "draw" ? "d" : p.what === "show" ? "s" : null;
      const press = key && keys.press(world, key);
      if (key && press && !played.includes(key)) {
        input.presses.push(press);
        played.push(key);
      }
    }
    return input;
  } });
  const trace = () => JSON.stringify({ tick: w.tick, pending: w.game.pending, balance: w.game.view?.seats.You.dollars,
    bought: w.shop.bought.map(b => b.item), heard: shop.heardByHands().map(e => [e.what, e.tick]),
    temper: w.shop.temper, bare: [...bare], blocks, played, middle, owner: ring.owner, refused: shop.refusedPresses(),
    raised: shop.dispatchedEvents().map(e => [e.event, e.raisedTick]),
    path: events.filter(e => e.kind.startsWith("keys_") || e.kind === "hand_ended" || e.kind === "night_ended").map(e => [e.kind, e.tick]) });
  const step = () => {
    n.engine.step(1);
    replies.sample();
    const deck = cardsOf(w.things);
    if (deck.length !== 52 || new Set(deck.map(t => t.id)).size !== 52 ||
        new Set(deck.map(t => t.data.rank + ":" + t.data.suit)).size !== 52) throw Error("deck " + trace());
    const rings = w.things.list.filter(t => t.kind === "keys");
    if (rings.length !== 1 || rings[0] !== ring || w.shop.taken?.length || w.shop.kept?.length)
      throw Error("lost ring or confiscated item " + trace());
    if (w.shop.salBareFeltAt != null) bare.add(w.shop.salBareFeltAt);
    if (w.things.owedTaken?.kind === "fine") throw Error("fine collected " + trace());
    if (w.shop.vinceDodged) blocks.push(w.shop.vinceDodged.tick);
    for (const h of w.game.happenings) {
      events.push(h);
      if (h.kind === "keys_staked") inPot = true;
      if (h.kind === "keys_lost") inPot = false;
      if (h.kind === "move_refused") throw Error(JSON.stringify(h) + trace());
    }
    if (inPot && ring.data.spot === "pot" && !ring.data.path) middle = true;
    if (middle && inPot && (ring.data.spot !== "pot" || ring.owner !== null || ring.heldBy !== null))
      throw Error("keys left the pot " + trace());
  };
  const until = (done: () => boolean) => {
    for (let i = 0; i < 12000 && !done() && !w.game.over; i++) step();
    expect(done(), trace()).toBe(true);
  };
  const reach = (man: "Sal" | "Vince", fist: boolean) => {
    const head = w.men[man].headDrawn!;
    const to = add(head.p, rot(head.q, [0, -.04, head.halfM[2] + .02]));
    for (let i = 1; i <= 18; i++) {
      pose = { to, fist, u: Math.min(i, 8, 18 - i) / 8 };
      step();
      if (w.hands.right.holds !== null) throw Error("not bare " + trace());
    }
    pose = undefined;
  };
  until(() => w.tick >= 200);
  queue.push(...orders.map(id => "shop.buy:" + id));
  until(() => w.shop.bought.length === orders.length && !w.shop.held.length && !w.shop.serve &&
    w.game.pending?.what === "ante" && w.game.pending.actor === "You");
  expect(w.game.view!.seats.You.dollars).toBe(10);
  reach("Sal", true);
  expect(w.shop.temper.Sal, trace()).toBe(2);
  queue.push("shop.buy:lighter");
  until(() => w.game.view?.stage === "keys_offer");
  const offer = w.tick;
  const stake = () => [w.game.view!.seats.You.dollars, w.game.view!.potDollars, w.game.view!.seats.Sal.dollars];
  const before = stake();
  expect(before[0]).toBe(0);
  expect(alwaysComesBack(ring)).toBe(true);
  for (const item of ["camera", "extinguisher"]) {
    const order = w.shop.bought.find(b => b.item === item)!;
    expect(order.tick).toBeLessThan(offer);
    expect(w.things.list.some(t => t.id === order.uid && t.data.bought === order.uid && t.where !== "away"), item).toBe(true);
  }
  queue.push(usePress({ item: "extinguisher", kind: "pull_pin" }),
    usePress({ item: "extinguisher", kind: "blast", men: ["Sal"] }),
    usePress({ item: "extinguisher", kind: "release" }),
    usePress({ item: "camera", kind: "snap", centerMan: "Vince" }));
  until(() => !queue.length);
  expect(w.shop.temper, trace()).toMatchObject({ Sal: 3, Vince: 1 });
  expect(w.game.view!.stage).toBe("keys_offer");
  reach("Vince", true);
  expect(w.shop.temper.Vince, trace()).toBe(3);
  expect(stake()).toEqual(before);
  expect(w.game.pending).toMatchObject({ actor: "You", what: "stake_keys" });
  play = true;
  // A later, unarmed reach must be blocked even with the keys in the middle.
  until(() => middle && w.shop.vinceDodging);
  reach("Vince", false);
  until(() => w.game.over);
  console.log("last chance", trace());
  expect(played).toEqual(["y", "d", "s"]);
  expect(shop.refusedPresses()).toEqual([]);
  // The lighter may arrive after the stake, but its debit caused the offer.
  const charges = events.filter(h => h.kind === "money_spent");
  expect(charges.every(h => h.tick < offer)).toBe(true);
  expect(charges.map(h => [h.to, h.what, h.dollars]))
    .toEqual([...orders, "lighter"].map((id, i) => ["house", id, [50, 40, 40, 30, 30, 10][i]]));
  const raised = shop.dispatchedEvents();
  const staked = events.find(e => e.kind === "keys_staked")!.tick;
  for (const name of ["use.extinguisher.blast.sal", "use.camera.shot.vince", "hands.fist.vince"]) {
    const hits = raised.filter(e => e.event === name);
    expect(hits).toHaveLength(1);
    expect(hits[0].raisedTick).toBeGreaterThanOrEqual(offer);
    expect(hits[0].raisedTick).toBeLessThan(staked);
  }
  expect(bare.size).toBe(1);
  expect(blocks).toHaveLength(1);
  for (const tick of [...bare, ...blocks]) {
    expect(tick).toBeGreaterThan(staked);
    expect(tick).toBeLessThan(events.find(e => e.kind === "keys_lost")!.tick);
  }
  expect(shop.heardByHands().filter(e => e.what === "slap.Vince").map(e => e.tick)).toEqual(blocks);
  expect(raised.filter(e => ["temper.sal.3", "temper.vince.3", "hands.slap.vince"].includes(e.event))).toEqual([]);
  const path = ["out_of_money", "keys_offered", "keys_staked", "keys_matched", "keys_matched", "keys_matched",
    "deal_done", "showdown_started", "pot_ended", "pot_pushed", "keys_lost", "hand_ended", "night_ended"];
  expect(events.filter(e => path.includes(e.kind)).map(e => e.kind)).toEqual(path);
  expect(events.find(e => e.kind === "pot_ended")).toMatchObject({ keysHand: true, potStacks: 3 * config.game.keysMatchStacks });
  expect(events.find(e => e.kind === "night_ended")).toMatchObject({ reason: "lost_keys_hand", playerDollars: 0 });
  expect(ring).toMatchObject({ owner: "Sal", where: "table", heldBy: null, asleep: true });
  expect(worthOf(potOf(w.things))).toBe(0);
  expect(moneyOf(w.things, "You")).toEqual([]);
  replies.report("keys/offer");
});

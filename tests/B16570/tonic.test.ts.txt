import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type Pose } from "../../src/core/world";
import { dist, lerp3, rot, sub } from "../../src/hands/math";
import { controllerHands, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { createShopEngine, resolveSoundPlacement } from "../../src/shop/engine";
import { shopPlayback } from "../../src/sound/shop";
import { readTheList } from "../../src/sound/testing/listread";

const open = { item: "tonic", kind: "open" } as const;
const id = "tonic.open";

it("an anonymous cap without a placed bottle keeps the seat fallback", () => {
  const w = emptyWorld(config, 41), shop = createShopEngine();
  shop.useItem(open);
  shop.syncWorld(w);
  const seat = resolveSoundPlacement("seat:You", w, config).at;
  const rows = w.sound.events.filter(s => s.id === id);
  console.log("unplaced", JSON.stringify({ seat, rows }));
  expect(rows).toEqual([expect.objectContaining({ source: "tonic", at: seat, gain: 1 })]);
});

it("two paid tonics: each controller opens its own bottle once, newest first", async () => {
  await readTheList();
  const n = startNight({ preset: "night.later", mode: "live", seed: 41, byHands: true, autoplay: false });
  const e = n.engine, w = e.world, shop = n.set.shop.engine();
  const hands = scriptedHands(config, tablePort, e.ctx.random, []);
  const bank = () => w.game.view!.seats.You.dollars;
  const thing = (uid: string) => w.things.list.find(t => t.id === uid)!;
  const older = "bought.1", newer = "bought.2";
  let buys = 0, initialBank = 0;
  n.setSource({ name: "scripted", at(tick, world) {
    const input = hands.at(tick, world);
    if (buys < 2 && world.game.pending?.actor === "You" && world.game.pending.what === "ante") {
      if (!buys) initialBank = bank();
      buys++;
      input.presses.push("shop.buy:tonic");
    }
    return input;
  } });
  const step = (count = 1) => { for (let i = 0; i < count; i++) e.step(1); };
  for (let i = 0; i < 5500 && !(thing(older)?.asleep && thing(newer)?.asleep && w.shop.bought.length === 2); i++) step();
  step(120);
  const orders = shop.buying.purchaseHistory.map(o => [o.uid, o.itemId, o.priceDollars]);
  console.log("paid", JSON.stringify({ orders, initialBank, after: bank(), tick: w.tick }));
  expect(orders).toEqual([[older, "tonic", 30], [newer, "tonic", 30]]);
  expect(bank()).toBe(initialBank - 60);
  for (const [hand, uid] of [["left", older], ["right", newer]] as const) {
    hands.add([{ do: "take", hand, thing: uid }]);
    step(160);
    expect(w.hands[hand].holds).toBe(uid);
    expect(thing(uid).data.bought).toBe(uid);
    expect(thing(uid).owner).toBe("You");
  }
  const start = { left: w.hands.left.wrist, right: w.hands.right.wrist };
  const wrist = { ...start }, trigger = { left: 0, right: 0 };
  const grip = ({ p, q }: Pose) => ({ p: sub(p, rot(q, GRIP_TO_WRIST)), q });
  const initial = stillInputs(w.tick, config);
  n.setSource(controllerHands(() => ({ head: initial.head,
    left: { grip: grip(wrist.left), trigger: trigger.left, squeeze: 1 },
    right: { grip: grip(wrist.right), trigger: trigger.right, squeeze: 1 },
  }), initial));
  for (let i = 1; i <= 60; i++) {
    for (const side of ["left", "right"] as const)
      wrist[side] = { p: lerp3(start[side].p, [side === "left" ? -.32 : .32, 1.18, .48], i / 60), q: start[side].q };
    step();
  }
  step(12);
  const rows = () => w.sound.events.filter(s => s.id === id);
  expect(rows()).toHaveLength(0);
  const random = createRandom(e.ctx.random.seed);
  console.log("seed", e.ctx.random.seed);
  for (const stream of ["sound.piece.", "sound.level."])
    expect(e.ctx.random.stream(stream + id).save()).toEqual(random.stream(stream + id).save());
  const nominal = shopPlayback({ ...e.ctx, random });
  for (const [side, uid, other] of [["right", newer, older], ["left", older, newer]] as const) {
    const tick = w.tick, count = rows().length;
    const expected = nominal(w, { id, tick, source: "tonic" });
    trigger[side] = 1;
    step();
    const at = [...thing(uid).p], spare = thing(other).p;
    const seat = resolveSoundPlacement("seat:You", w, config).at;
    const row = rows()[count];
    // Same-frame counterfactual: resolve the unqualified hook, not a second playback.
    const generic = resolveSoundPlacement("tonic", w, config).at;
    console.log("generic", JSON.stringify({ tick, generic, delta: dist(generic, thing(uid).p) }));
    expect(generic).toEqual(thing(older).p);
    expect(dist(generic, seat)).toBeGreaterThan(.1);
    if (uid === newer) expect(dist(generic, thing(uid).p)).toBeGreaterThan(.30);
    console.log("opened", JSON.stringify({ tick, uid, side, at, spare, seat, row, expected }));
    expect(w.hands[side].holds).toBe(uid);
    expect(thing(uid).heldBy).toBe(side);
    expect(dist(thing(uid).p, spare)).toBeGreaterThan(.30);
    expect(dist(thing(uid).p, seat)).toBeGreaterThan(.1);
    expect(expected).toBeDefined();
    expect(row).toMatchObject({ tick, source: "tonic", action: "play", loop: false, key: null, ...expected });
    expect.soft(row.at, uid).toEqual(at);
    trigger[side] = 0;
    step(8);
    trigger[side] = 1;
    step(3);
    trigger[side] = 0;
    step(8);
    expect(rows()).toHaveLength(count + 1);
  }
  expect(w.sound.events.filter(s => s.id.startsWith("tonic.")).map(s => s.id)).toEqual([id, id]);
  expect(shop.sounds.filter(s => s.id === id).map(s => s.source)).toEqual(["tonic", "tonic"]);
  for (const stream of ["sound.piece.", "sound.level."])
    expect(e.ctx.random.stream(stream + id).save()).toEqual(random.stream(stream + id).save());
});

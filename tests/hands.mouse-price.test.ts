// A PRICE PICKED BY THE MOUSE ON THE HOUSE CARD HE HOLDS (the lead's B8224, Dec 15, 2026: "ensure the visitor can read
// and pick a price while holding it"; B8047: the mouse itself, not a script). The whole table, seed 1987, the mouse's
// own events and nothing else: a press on the house card takes it, F turns its print to his eyes, Tab and a let-go
// leave it in that hand, and a press of the pointer on a spot of the print sends the other hand's index fingertip to
// that spot. The shop's own reader (src/shop/touch.ts) makes the press out of the fingertip: the mouse names none.
// By ticks, never by seconds. A headset is UNKNOWN.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { HandSide, Vec3 } from "../src/core/world";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { getHouseCardLayout } from "../src/shop/card";
import { thingsOfOrder } from "../src/shop/things";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";
import { SERVED_BY_TICKS } from "./shop.collection-helper";

const start = () => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 1987, systems });
  const world = engine.world;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  for (let i = 0; i < 60 * 120 && world.game.pending?.actor !== "You"; i++) engine.step(1);
  let x = 0, y = -0.2;
  const push = (e: MouseEvent) => mouse.push(world.tick, e);
  const move = (to: Vec3, n = 20) => {
    const s = mouse.screenOf(to)!;
    const x0 = x, y0 = y;
    for (let i = 1; i <= n; i++) {
      x = x0 + ((s[0] - x0) * i) / n;
      y = y0 + ((s[1] - y0) * i) / n;
      push({ type: "move", x, y });
      engine.step(1);
    }
  };
  const key = (code: string) => {
    push({ type: "key", code, down: true });
    engine.step(1);
    push({ type: "key", code, down: false });
    engine.step(1);
  };
  const card = world.things.list.find((t) => t.kind === "house_card")!;
  /** The mouse's own way to the card read in the hand: press on it, F, Tab, let go. The hand that holds it. */
  const takeAndRead = (): HandSide => {
    move(card.p);
    engine.step(20);
    push({ type: "down" });
    engine.step(60);
    key("KeyF");
    engine.step(60);
    const holder: HandSide = world.hands.left.holds === card.id ? "left" : "right";
    if (mouse.active() === holder) key("Tab");
    engine.step(10);
    push({ type: "up" });
    engine.step(30);
    return holder;
  };
  /** A press of the pointer on the middle of the printed spot that gives `press`: down, 8 ticks, up, 90 ticks. The tick the shop's card first changed, counted from the down. */
  const click = (press: string): number => {
    const region = getHouseCardLayout(cardStateOfWorld(world), config).regions.find((r) => r.press === press)!;
    expect(region, press).toBeDefined();
    const [u0, v0, u1, v1] = region.uv;
    move(cardPointOfUv(cardPoseOfWorld(world)!, (u0 + u1) / 2, (v0 + v1) / 2));
    engine.step(10);
    const face = () => JSON.stringify([world.shop?.card?.view, world.shop?.card?.category, world.shop?.card?.selected, world.shop?.card?.dollars]);
    const before = face(), t0 = world.tick;
    let at = -1;
    push({ type: "down" });
    for (let i = 0; i < 98; i++) {
      if (i === 8) push({ type: "up" });
      engine.step(1);
      if (at < 0 && face() !== before) at = world.tick - t0;
    }
    return at;
  };
  return { engine, world, mouse, card, move, push, key, takeAndRead, click };
};

describe("a price picked by the mouse on the house card he holds", () => {
  for (const leave of ["off card", "over Back", "after Tab", "while held"] as const) {
    it(`moving off Buy before contact (${leave}) cancels the reach, not the next purchase`, () => {
      const t = start();
      const { world, engine, push, mouse } = t;
      const holder = t.takeAndRead();
      t.click("shop.category:Bad ideas");
      t.click("shop.tile:flare");
      const shop = world.shop!;
      const dollars = shop.card!.dollars;
      const price = config.shop.items.find(item => item.id === "flare")!.price;
      const layout = getHouseCardLayout(cardStateOfWorld(world), config);
      const point = (box: readonly number[], across = 0.5) => cardPointOfUv(cardPoseOfWorld(world)!,
        box[0] + (box[2] - box[0]) * across, (box[1] + box[3]) / 2);
      t.move(point(layout.buy!.uv));
      engine.step(10);
      push({ type: "down" });
      engine.step(3);
      if (leave === "after Tab") t.key("Tab");
      const [x, y] = leave === "off card" ? [-0.85, 0.65] : mouse.screenOf(point(layout.back!.uv))!;
      push({ type: "move", x, y });
      // Browser capture can put move and up in the same input sample.
      for (let i = 0; i < 180; i++) {
        if (i === (leave === "while held" ? 60 : 0)) push({ type: "up" });
        engine.step(1);
        expect(shop.orders.length + shop.spends.length + shop.bought.length).toBe(0);
      }
      expect(shop.card!.dollars).toBe(dollars);
      expect(shop.card!.selected).toBe("flare");
      expect(world.hands[holder].holds).toBe(t.card.id);
      if (leave === "after Tab") t.key("Tab");

      // A quick release elsewhere INSIDE Buy commits the fingertip journey.
      // Motion after release must not cancel or repeat that valid press.
      t.move(point(layout.buy!.uv));
      engine.step(10);
      push({ type: "down" });
      engine.step(3);
      t.move(point(layout.buy!.uv, 0.72), 1);
      push({ type: "up" });
      push({ type: "move", x: -0.85, y: 0.65 });
      const ids = new Set<string>();
      const spends: number[] = [];
      // An accepted order isn't a delivery. The slide can start after
      // several lines of talk; use the shop's existing service deadline.
      for (let i = 0; i < SERVED_BY_TICKS && !shop.bought.length; i++) {
        engine.step(1);
        for (const order of shop.orders) ids.add(order.uid);
        if (shop.serve) ids.add(shop.serve.uid);
        for (const spend of shop.spends) spends.push(spend.stacks * config.game.stackValue);
      }
      expect(ids.size).toBe(1);
      const [uid] = ids;
      expect(spends).toEqual([price]);
      expect(shop.bought).toEqual([{ uid, item: "flare", tick: world.tick }]);
      engine.step(1); // the table consumes the shop's last slide tick
      expect(shop.orders).toEqual([]);
      expect(shop.held).toEqual([]);
      expect(shop.serve).toBeNull();
      expect(shop.card!.dollars).toBe(dollars - price);
      const delivered = thingsOfOrder(world.things.list, uid);
      expect(delivered).toHaveLength(1);
      expect(delivered[0]).toMatchObject({ id: uid, kind: "flare", where: "table", heldBy: null });
    }, 120_000);
  }

  for (const switched of [false, true]) it(`losing the pointer before the finger reaches Buy${switched ? " after Tab" : ""} does not buy; a fresh tap still works`, () => {
    const t = start();
    const { world, engine, push } = t;
    const holder = t.takeAndRead();
    t.click("shop.category:Bad ideas");
    t.click("shop.tile:flare");
    const dollars = world.shop!.card!.dollars;
    const region = getHouseCardLayout(cardStateOfWorld(world), config).regions.find(r => r.press === "shop.buy")!;
    const [u0, v0, u1, v1] = region.uv;
    t.move(cardPointOfUv(cardPoseOfWorld(world)!, (u0 + u1) / 2, (v0 + v1) / 2));
    engine.step(10);
    push({ type: "down" });
    engine.step(2);
    if (switched) {
      t.key("Tab");
      expect(t.mouse.active()).toBe(holder);
    }
    push({ type: "cancel" });
    let purchases = 0;
    for (let i = 0; i < 180; i++) {
      engine.step(1);
      purchases += world.shop!.orders.length + world.shop!.bought.length + world.shop!.spends.length;
    }
    expect(purchases).toBe(0);
    expect(world.shop!.card!.dollars).toBe(dollars);
    expect(world.hands[holder].holds).toBe(t.card.id);
    if (switched) t.key("Tab");
    expect(t.click("shop.buy")).toBeGreaterThan(0);
    expect(world.shop!.card!.dollars).toBeLessThan(dollars);
  }, 120_000);

  for (const switched of [false, true]) it(`an interrupted reach${switched ? " after Tab" : ""} takes nothing; a held card stays put until deliberately carried again`, () => {
    const { world, engine, mouse, move, push, card } = start();
    move(card.p);
    engine.step(30);
    push({ type: "down" });
    engine.step(1);
    const reaching = mouse.active();
    if (switched) {
      push({ type: "key", code: "Tab", down: true });
      push({ type: "key", code: "Tab", down: false });
    }
    push({ type: "cancel" });
    engine.step(120);
    expect([world.hands.left.holds, world.hands.right.holds]).toEqual([null, null]);
    if (switched) {
      expect(mouse.active()).not.toBe(reaching);
      push({ type: "key", code: "Tab", down: true });
      push({ type: "key", code: "Tab", down: false });
    }
    push({ type: "down" });
    engine.step(120);
    const side = mouse.active();
    expect(world.hands[side].holds).toBe(card.id);
    const at = [...world.hands[side].wrist.p];
    push({ type: "cancel" });
    push({ type: "move", x: 0, y: 0.2 });
    engine.step(150);
    expect(mouse.active()).toBe(side);
    expect(world.hands[side].holds).toBe(card.id);
    expect(world.hands[side].wrist.p).toEqual(at);
    push({ type: "down" });
    engine.step(90);
    expect(world.hands[side].holds).toBe(card.id);
    expect(world.hands[side].wrist.p).not.toEqual(at);
  }, 120_000);

  it("press on the card, F, Tab, let go: the card stays in the hand, its print to his eyes; four presses on the print open a tag and a thing, buy it and go back", () => {
    const t = start();
    const { world, card } = t;
    const holder = t.takeAndRead();
    const free: HandSide = holder === "left" ? "right" : "left";
    expect(world.hands[holder].holds).toBe(card.id);
    expect(world.hands[free].holds).toBeNull();
    expect(t.mouse.active()).toBe(free);
    const pose = cardPoseOfWorld(world)!;
    expect(pose.how).toBe("held");
    const mid = cardPointOfUv(pose, 0.5, 0.5), out = cardPointOfUv(pose, 0.5, 0.5, 1);
    const eyes = world.hands.head?.p ?? ([0, 1.2, 0.9] as Vec3);
    const to: Vec3 = [eyes[0] - mid[0], eyes[1] - mid[1], eyes[2] - mid[2]];
    const far = Math.hypot(...to);
    const cos = ((out[0] - mid[0]) * to[0] + (out[1] - mid[1]) * to[1] + (out[2] - mid[2]) * to[2]) / far;
    console.log(`the house card read by mouse, MEASURED: in the ${holder} hand, the mouse on the ${free}; its print ${(Math.acos(cos) * 180 / Math.PI).toFixed(1)} degrees off square to the eyes, ${far.toFixed(3)} m from them`);
    expect(cos).toBeGreaterThan(0.7);
    const dollars = world.shop!.card!.dollars as number;
    const ats: number[] = [];
    ats.push(t.click("shop.category:Bad ideas"));
    expect(world.shop!.card!.category).toBe("Bad ideas");
    ats.push(t.click("shop.tile:flare"));
    expect(world.shop!.card!.view).toBe("detail");
    expect(world.shop!.card!.selected).toBe("flare");
    ats.push(t.click("shop.buy"));
    expect(world.shop!.card!.dollars as number).toBeLessThan(dollars);
    ats.push(t.click("shop.back"));
    expect(world.shop!.card!.view).toBe("grid");
    console.log(`four presses of the pointer on the print, MEASURED: the card changed ${ats.join(", ")} ticks after the button went down (tag, thing, Buy, Back); $${dollars} to $${world.shop!.card!.dollars}`);
    for (const at of ats) expect(at).toBeGreaterThan(0);
    // the card never left the hand, and the mouse's hand holds nothing
    expect(world.hands[holder].holds).toBe(card.id);
    expect(world.hands[free].holds).toBeNull();
  }, 120_000);

  it("one press of the pointer on Buy buys once: three quick presses within 20 ticks buy once, and so does a button held 300 ticks; a later press of its own buys again (the shop's rule)", () => {
    for (const mode of ["quick", "held"] as const) {
      const t = start();
      const { world, engine, push } = t;
      t.takeAndRead();
      t.click("shop.category:Bad ideas");
      t.click(`shop.tile:${getHouseCardLayout(cardStateOfWorld(world), config).regions.find((r) => r.press?.startsWith("shop.tile:"))!.press!.slice("shop.tile:".length)}`);
      expect(world.shop!.card!.view).toBe("detail");
      const region = getHouseCardLayout(cardStateOfWorld(world), config).regions.find((r) => r.press === "shop.buy")!;
      const [u0, v0, u1, v1] = region.uv;
      t.move(cardPointOfUv(cardPoseOfWorld(world)!, (u0 + u1) / 2, (v0 + v1) / 2));
      engine.step(10);
      const dollars = world.shop!.card!.dollars;
      if (mode === "quick") {
        for (let n = 0; n < 3; n++) {
          push({ type: "down" });
          engine.step(4);
          push({ type: "up" });
          engine.step(6);
        }
      } else {
        push({ type: "down" });
        engine.step(300);
        push({ type: "up" });
      }
      engine.step(240);
      const once = world.shop!.card!.dollars;
      expect(once, mode).toBeLessThan(dollars);
      // a press of its own, after the finger is back: the shop sells the same thing again (src/shop/buying.ts, buy.again)
      t.click("shop.buy");
      const twice = world.shop!.card!.dollars;
      console.log(`Buy by the pointer, MEASURED (${mode}): $${dollars} to $${once} for ${mode === "quick" ? "three presses within 20 ticks" : "a button held 300 ticks"}; a later press of its own: $${once} to $${twice}`);
      expect(dollars - once, mode).toBe(once - twice);
    }
  }, 120_000);

  it("a press beside the print is no press on it: the card's face stays as it is and the card stays in the hand", () => {
    const t = start();
    const { world, card } = t;
    const holder = t.takeAndRead();
    const face = () => JSON.stringify([world.shop?.card?.view, world.shop?.card?.category, world.shop?.card?.selected, world.shop?.card?.dollars]);
    const before = face();
    // a bare place of the felt on the free hand's side
    t.move([holder === "left" ? 0.3 : -0.3, config.seat.tableHeightM, 0.3]);
    t.push({ type: "down" });
    t.engine.step(8);
    t.push({ type: "up" });
    t.engine.step(90);
    expect(face()).toBe(before);
    expect(world.hands[holder].holds).toBe(card.id);
  }, 120_000);
});

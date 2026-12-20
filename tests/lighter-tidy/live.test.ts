// B14415, kit/13 §§5,7. Only desktop input: no preset purchases, moving props, or advancing the deal by hand.
import { expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { sub } from "../../src/hands/math";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

it("sweeps the tossed lighter only in the unseen gap; both paid lighters and the new whiskey survive the next ante", async () => {
  await readTheList();
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const view = gameViews["room.v1"], aspect = 16 / 9;
  const mouse = mouseHands(config, tablePort, { aspect, fovDegrees: eyesFovDegrees(config, aspect), ahead: sub(view.aim, view.from) });
  night.setSource(mouse);
  const get = (id: string) => w.things.list.find(t => t.id === id)!;
  const lighter = get("lighter"), whiskey = get("whiskey_bottle");
  let x = 0, y = -.2, landed = -1, swept = -1, gaps = 0, antes = 0, folds = 0;
  const paid: string[] = [];
  function step(n = 1) {
    for (let i = 0; i < n; i++) {
      const tick = w.tick, before = w.game.view;
      engine.step(1);
      for (const h of w.game.happenings) {
        if (h.kind === "money_spent") paid.push(h.what);
        if (h.kind === "ante_paid" && h.seat === "You") antes++;
        if (h.kind === "move" && h.seat === "You" && h.move === "fold") folds++;
      }
      for (const h of w.things.happened) {
        if (h.id !== lighter.id) continue;
        if (h.what === "came_back") throw Error("free lighter return at " + tick);
        if (h.what === "landed" && h.on === "floor" && landed < 0) landed = tick;
      }
      const gap = before?.stage === "none" && before.handNumber > 0;
      if (gap) gaps++;
      if (lighter.where === "away" && swept < 0) {
        expect(gap).toBe(true);
        expect(mouse.screenOf(lighter.p)![1]).toBeLessThan(-1.1);
        swept = tick;
      }
      if (swept >= 0 && lighter.where !== "away") throw Error("lighter revived at " + tick);
    }
  }
  function wait(ready: () => boolean) {
    for (let i = 0; i < 5000 && !ready(); i++) step();
    expect(ready(), "stalled at " + w.tick).toBe(true);
  }
  function move(a: number, b: number, n = 20) {
    expect(Math.max(Math.abs(a), Math.abs(b))).toBeLessThanOrEqual(1);
    for (let i = 1; i <= n; i++) {
      mouse.push(w.tick, { type: "move", x: x + (a - x) * i / n, y: y + (b - y) * i / n });
      step();
    }
    x = a; y = b;
  }
  const point = (p: Vec3, n = 20) => move(...mouse.screenOf(p)!, n);
  const press = (down: boolean, n = 1) => { mouse.push(w.tick, { type: down ? "down" : "up" }); step(n); };
  const key = (code: string, down: boolean, n = 1) => { mouse.push(w.tick, { type: "key", code, down }); step(n); };
  const tap = (code: string, n: number) => { key(code, true); key(code, false, n); };
  function sweepRight(id: string) {
    const t = get(id);
    point(t.p); step(10); key("KeyE", true, 60);
    for (let i = 0; i < 4; i++) { point(t.p, 6); step(8); }
    press(true); wait(() => w.hands.right.holds === id);
    step(60); move(.98, .1, 10); press(false, 31); key("KeyE", false);
    wait(() => t.asleep && t.heldBy === null); step(240);
  }
  function click(name: string) {
    const [l, t, r, b] = getHouseCardLayout(cardStateOfWorld(w), config).regions.find(a => a.press === name)!.uv;
    point(cardPointOfUv(cardPoseOfWorld(w)!, (l + r) / 2, (t + b) / 2));
    step(10); press(true, 8); press(false, 90);
  }
  function ante() {
    wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
    const stack = w.things.list.filter(t => t.kind === "stack" && t.owner === "You" && t.where === "table" && t.data.spot === "pile")
      .sort((a, b) => b.p[1] - a.p[1] || b.p[0] - a.p[0])[0];
    const before = antes;
    point(stack.p); step(32); press(true, 110);
    point([0, config.seat.tableHeightM, .1]); step(135); press(false);
    wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "turn");
    expect(antes).toBe(before + 1);
  }

  step(60); sweepRight(whiskey.id); sweepRight(lighter.id);
  expect(landed).toBeGreaterThan(0);
  expect(whiskey.where).toBe("shards");
  expect(lighter.where).toBe("floor");
  const lay: Vec3 = [...get("house_card").p];
  point(lay); step(20); press(true, 60); tap("KeyF", 60); tap("Tab", 10); press(false, 30);
  const items = ["lighter", "whiskey_bottle", "lighter"];
  for (const item of items) {
    if (w.shop.card.category !== "Buy it again") click("shop.category:Buy it again");
    click("shop.tile:" + item); click("shop.buy"); click("shop.back");
  }
  tap("Tab", 10); press(true, 30); point([lay[0], .745, lay[2]], 40); step(20); press(false, 90);
  wait(() => get("bought.3")?.asleep === true); step(60);
  const orders = items.map((_, i) => "bought." + (i + 1));
  expect(w.shop.bought.map(b => [b.uid, b.item])).toEqual(orders.map((id, i) => [id, items[i]]));
  // The first spare is handled but lands back on the felt. The last is never touched.
  sweepRight(orders[0]); ante();
  expect(lighter).toMatchObject({ where: "floor", asleep: true });
  expect(orders.map(id => get(id).where)).toEqual(["table", "table", "table"]);
  point(get(tablePort.playerCards(w).find(c => c.place === 2)!.id).p); step(32); press(true, 110);
  point([0, .74, .06]); step(100); press(false, 100); move(.45, .1);
  wait(() => gaps > 10); expect(folds).toBe(1); ante();
  expect([antes, folds, w.game.view!.handNumber]).toEqual([2, 1, 2]);
  expect(paid).toEqual(items);
  expect(whiskey.where).toBe("away");
  expect(get(orders[1]).data.fill).toBe(1);
  expect(orders.map(id => get(id).where)).toEqual(["table", "table", "table"]);
  expect(night.set.shop.engine().buying.looseItems.map(t => t.uid)).toEqual(orders);
  console.log({ landed, swept, gaps, antes, folds, paid, end: w.tick });
  expect(swept).toBeGreaterThan(landed);
});

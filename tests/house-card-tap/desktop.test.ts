// B14414, kit/13-SHOP §3: tap the card where it lies. Page camera, real
// mouse input and the shop's own fingertip reader. No placed props or presses.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { HandSide, Vec3 } from "../../src/core/world";
import { add, dist, lerp3, sub } from "../../src/hands/math";
import type { TablePort, ThingShape } from "../../src/hands/port";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf } from "../../src/scenes/table/money";
import { FAN_ID } from "../../src/scenes/table/queries";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";
import { SERVED_BY_TICKS } from "../shop.collection-helper";

beforeAll(async () => { await readTheList(); });
const tab = "shop.category:Fun and games";
const item = "shop.tile:ball";
const buy = "shop.buy";
const open = "shop.card.pick";

function seated(fan: boolean, port: TablePort = tablePort) {
  const n = startNight({ preset: "night.first", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world;
  const { aim, from } = gameViews["room.v1"], aspect = 16 / 9;
  const m = mouseHands(config, port, { aspect, ahead: sub(aim, from), fovDegrees: eyesFovDegrees(config, aspect) });
  n.setSource(m);
  const waitFor = (what: "ante" | "turn") => {
    for (let i = 0; i < 12000 && !(w.game.pending?.actor === "You" && w.game.pending.what === what); i++) engine.step(1);
    expect(w.game.pending).toEqual({ actor: "You", what });
    engine.step(120);
  };
  waitFor("ante");
  const shop = w.shop!, card = w.things.list.find(t => t.kind === "house_card")!;
  let x = 0, y = -0.2, grips = 0, lost = 0, longest = 0, watching = false;
  const eye = [...w.hands.head!.p] as Vec3;
  let longestAt = 0, nearest = Infinity, peakLean = 0;
  const presses: string[] = [], when: number[] = [], spent: number[] = [];
  const ids = new Set<string>();
  const push = (e: MouseEvent) => m.push(w.tick, e);
  const step = (ticks: number) => {
    for (let i = 0; i < ticks; i++) {
      engine.step(1);
      if (!watching) continue;
      if (card.heldBy) grips++;
      if (fan && w.hands.right.holds !== FAN_ID) lost++;
      const seen = n.set.shop.cardTouch();
      for (const f of seen.fingers) if (f.uv && f.side === (fan ? "left" : m.active())) nearest = Math.min(nearest, f.gapM);
      for (const press of seen.presses) {
        if (press.startsWith("shop.hover:")) continue;
        presses.push(press);
        when.push(w.tick);
        expect(seen.fingers.some(f => f.touching && (press === open || f.hit.press === press))).toBe(true);
      }
      for (const order of shop.orders) ids.add(order.uid);
      if (shop.serve) ids.add(shop.serve.uid);
      for (const spend of shop.spends) spent.push(spend.stacks * config.game.stackValue);
      const hand: HandSide = fan ? "left" : m.active();
      const lean = sub(w.hands.head!.p, eye);
      peakLean = Math.max(peakLean, Math.hypot(...lean));
      const reach = dist(w.hands[hand].wrist.p, add(shoulderOf(hand, config), lean));
      if (reach > longest) { longestAt = w.tick; longest = reach; }
    }
  };
  const move = (toX: number, toY: number, ticks = 20) => {
    expect(Math.max(Math.abs(toX), Math.abs(toY))).toBeLessThanOrEqual(1);
    const x0 = x, y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + (toX - x0) * i / ticks;
      y = y0 + (toY - y0) * i / ticks;
      push({ type: "move", x, y });
      step(1);
    }
    step(10);
  };
  const point = (p: Vec3) => move(...m.screenOf(p)!);
  const button = (type: "down" | "up", ticks: number) => {
    push({ type: "move", x, y });
    push({ type });
    step(ticks);
  };
  const key = (code: string) => {
    push({ type: "key", code, down: true });
    step(3);
    push({ type: "key", code, down: false });
    step(2);
  };
  if (fan) {
    const stack = moneyOf(w.things, "You").filter(t => t.kind === "stack").sort((a, b) => b.p[1] - a.p[1])[0]!;
    point(stack.p);
    button("down", 90);
    expect(w.hands[m.active()].holds).toBe(stack.id);
    point([-0.04, tablePort.layout(w).feltY, 0.09]);
    button("up", 1);
    waitFor("turn");
    move(-0.1, 0.95);
    button("down", 2);
    move(-0.1, 0.74);
    button("up", 15);
    point(tablePort.shape(w, FAN_ID)!.p);
    button("down", 90);
    expect(w.hands.right.holds).toBe(FAN_ID);
    key("KeyF");
    step(60);
    key("Tab");
    button("up", 60);
    expect(m.active()).toBe("left");
  }
  const at = (control: string) => {
    const area = getHouseCardLayout(cardStateOfWorld(w)).regions.find(r => r.press === control);
    expect(area, control).toBeDefined();
    const [u0, v0, u1, v1] = area!.uv;
    return cardPointOfUv(cardPoseOfWorld(w)!, (u0 + u1) / 2, (v0 + v1) / 2);
  };
  const tap = (control: string, result = control) => {
    const was = presses.length;
    point(at(control));
    const down = w.tick;
    nearest = Infinity;
    peakLean = 0;
    expect(tablePort.feltFace!(w)).not.toBeNull();
    button("down", 8);
    button("up", 120);
    console.log(JSON.stringify({ fan, control, down, ndc: [x, y], presses, when, grips, lost, longest, longestAt, nearest, peakLean }));
    expect(presses.slice(was)).toEqual([result]);
    expect(when[was]).toBeGreaterThan(down + 8);
    expect(grips).toBe(0);
    expect(lost).toBe(0);
    expect(cardPoseOfWorld(w)!.how).toBe("open on the felt");
    expect(tablePort.pressFace!(w)).toBeNull();
    expect(w.game.pending).toEqual({ actor: "You", what: fan ? "turn" : "ante" });
  };
  const check = () => {
    expect(grips).toBe(0);
    expect(lost).toBe(0);
    expect(longest).toBeLessThanOrEqual(SLEEVE.upperArmM + SLEEVE.forearmM + 1e-6);
    expect(dist(eye, w.hands.head!.p)).toBeLessThan(1e-6);
  };
  return { w, m, card, shop, button, at, key, point, push, step, tap, check, presses, spent, ids,
    watch: () => { watching = true; } };
}

for (const fan of [false, true]) it("tap on the felt, abort Buy, then buy exactly once: " + (fan ? "right hand holding the fan" : "at ante"), () => {
  const t = seated(fan);
  const { shop, w } = t;
  const dollars = shop.card!.dollars as number;
  t.watch();
  expect(cardPoseOfWorld(w)!.how).toBe("lying");
  t.tap(tab, open);
  expect(shop.card!.category).toBe("Buy it again");
  t.tap(tab);
  expect(shop.card!.category).toBe("Fun and games");
  t.tap(item);
  expect(shop.card!.selected).toBe("ball");
  for (const abort of ["leave and return", "blur", "leave after up", "Tab"] as const) {
    t.point(t.at(buy));
    t.button("down", 8);
    if (abort !== "leave and return") t.button("up", 6);
    if (abort === "blur") t.push({ type: "cancel" });
    else if (abort === "Tab") t.key("Tab");
    else {
      const [x, y] = t.m.screenOf(t.at("shop.back"))!;
      t.push({ type: "move", x, y });
      if (abort === "leave and return") t.button("up", 1);
    }
    t.step(120);
    if (abort === "Tab") t.key("Tab");
    expect(t.presses, abort).toEqual([open, tab, item]);
    expect(shop.card!.dollars, abort).toBe(dollars);
    expect(t.spent).toEqual([]);
    expect(t.ids.size).toBe(0);
  }
  t.tap(buy);
  const price = config.shop.items.find(i => i.id === "ball")!.price;
  for (let i = 0; i < SERVED_BY_TICKS && !shop.bought.length; i++) t.step(1);
  t.step(30);
  expect(t.ids.size).toBe(1);
  expect(t.spent).toEqual([price]);
  expect(shop.bought).toMatchObject([{ uid: [...t.ids][0], item: "ball" }]);
  expect(shop.card!.dollars).toBe(dollars - price);
  expect(w.game.pending).toEqual({ actor: "You", what: fan ? "turn" : "ante" });
  expect(t.presses).toEqual([open, tab, item, buy]);
  t.check();
}, 120_000);

it("a quick up on the unprinted border is not a tap; holding there takes the card", () => {
  const t = seated(false);
  t.point(cardPointOfUv(cardPoseOfWorld(t.w)!, 0.5, 0.12));
  t.button("down", 8);
  t.button("up", 120);
  expect(t.shop.cardOpen).toBe(false);
  t.button("down", 90);
  expect(t.w.hands[t.m.active()].holds).toBe(t.card.id);
  expect(t.shop.cardOpen).toBe(true);
}, 120_000);

it("one touch per tap where the tile becomes Buy; obscuring Buy cancels the approaching finger", () => {
  // A sight-only obstruction in the mouse port. The shop and hands still
  // read the untouched game; no object is put into the world.
  let blocker: ThingShape | undefined;
  const t = seated(false, {
    ...tablePort,
    all(w, intent) {
      const all = tablePort.all(w, intent);
      return blocker && intent === "aim" ? [...all, blocker] : all;
    },
  });
  const { w, shop } = t;
  const dollars = shop.card!.dollars;
  const u = 0.5, v = 0.56;
  const point = () => cardPointOfUv(cardPoseOfWorld(w)!, u, v);
  const control = () => tablePort.cardTarget!(w, u, v);
  const tile = control()!;
  expect(tile).toMatch(/^shop\.tile:/);
  t.watch();
  for (const expected of [[open], [open, tile]]) {
    expect(control()).toBe(tile);
    t.point(point());
    // Both edges can arrive in a single step.
    t.button("down", 0);
    t.button("up", 120);
    expect(t.presses).toEqual(expected);
    expect(shop.card!.dollars).toBe(dollars);
  }
  expect(control()).toBe("buy:" + shop.card!.selected);
  t.point(point());
  t.button("down", 8);
  t.button("up", 6);
  blocker = { ...tablePort.shape(w, t.card.id)!, id: "sight-only", p: lerp3(w.hands.head!.p, point(), 0.5), reserved: true };
  t.step(1);
  blocker = undefined;
  t.step(120);
  expect(t.presses).toEqual([open, tile]);
  expect(t.spent).toEqual([]);
  expect(t.ids.size).toBe(0);
  expect(shop.card!.dollars).toBe(dollars);
  t.check();
}, 120_000);

it("holding a printed tab moves immediately and grips on the same tick as the held-only port", () => {
  const take = (port: TablePort) => {
    const t = seated(false, port);
    t.point(t.at(tab));
    const start = t.w.tick;
    const before = [...t.w.hands[t.m.active()].wrist.p];
    t.button("down", 1);
    expect(t.w.hands[t.m.active()].wrist.p).not.toEqual(before);
    while (!t.card.heldBy && t.w.tick - start < 90) t.step(1);
    expect(t.w.hands[t.m.active()].holds).toBe(t.card.id);
    return t.w.tick - start;
  };
  const heldOnly = take({ ...tablePort, feltFace: undefined });
  const enabled = take(tablePort);
  console.log(JSON.stringify({ heldOnly, enabled }));
  expect(enabled).toBe(heldOnly);
}, 120_000);

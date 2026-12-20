import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import type { SpokenLine, Vec3 } from "../../src/core/world";
import { add, dist, sub } from "../../src/hands/math";
import { SLEEVE, shoulderOf } from "../../src/hands/sleeve";
import { mouseHands, mouseKeys, mouseTakesKey } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { getHouseCardLayout } from "../../src/shop/card";
import { readTheList } from "../../src/sound/testing/listread";
import { mouseNight } from "../table.mousepour.helpers";

beforeAll(async () => { await readTheList(); });
type Man = "Sal" | "Donnie" | "Vince";
const arm = SLEEVE.upperArmM + SLEEVE.forearmM;

function visit() {
  const n = startNight({ mode: "live", preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world;
  const { aim, from } = gameViews["room.v1"];
  const m = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead: sub(aim, from) });
  n.setSource(m);
  const step = (ticks = 1) => engine.step(ticks);
  for (let i = 0; i < 4800 && w.game.pending?.actor !== "You"; i++) step();
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  step(120);
  const seat: Vec3 = [...w.hands.head.p];
  const socket = (man: Man) => man === "Sal" ? w.men.Sal.headDrawn!.cigar!.p :
    man === "Donnie" ? w.men.Donnie.own!.chain! : w.men.Vince.own!.toothpick!;
  const point = (p: Vec3) => {
    const [x, y] = m.screenOf(p)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1);
    m.push(w.tick, { type: "move", x, y });
  };
  const key = (code: string, down: boolean, focused = false) => m.push(w.tick, { type: "key", code, down, focused });
  const tap = (code: string) => { key(code, true); step(); key(code, false); step(); };
  const button = (down: boolean, ticks: number) => {
    m.push(w.tick, { type: down ? "down" : "up" });
    step(ticks);
  };
  const house = () => w.things.list.find(t => t.kind === "house_card")!;
  const takeCard = () => {
    point(house().p); step(28); button(true, 60); tap("KeyF"); step(60);
    expect(w.hands[m.active()].holds).toBe(house().id);
  };
  // Same physical order as hands.mouse-contact, to bring Sal over the felt.
  const serve = () => {
    takeCard(); tap("Tab"); button(false, 30);
    for (const press of ["shop.category:Bad ideas", "shop.tile:flare", "shop.buy"]) {
      const [a, b, x, y] = getHouseCardLayout(cardStateOfWorld(w), config).regions.find(r => r.press === press)!.uv;
      point(cardPointOfUv(cardPoseOfWorld(w)!, (a + x) / 2, (b + y) / 2)); step(28);
      button(true, 8); button(false, 90);
    }
    tap("Tab"); button(true, 4); button(false, 70);
    if (m.active() !== "right") tap("Tab");
    m.push(w.tick, { type: "move", x: 0, y: 0.57 }); button(true, 3);
    m.push(w.tick, { type: "move", x: 0, y: 0.99 }); button(false, 4);
    m.push(w.tick, { type: "move", x: 0, y: 0.32 }); key("KeyE", true);
    for (let i = 0; i < 900 && tablePort.headEggOf!(w, "Sal")!.p[2] < -0.27; i++) step();
    expect(tablePort.headEggOf!(w, "Sal")!.p[2]).toBeGreaterThanOrEqual(-0.27);
  };
  const events = () => n.set.shop.engine().raisedEvents.filter(e => e.event.startsWith("hands."));
  return { w, m, socket, point, key, tap, step, button, house, takeCard, serve, events, seat };
}

for (const [man, thing, id] of [
  ["Vince", "toothpick", null], ["Donnie", "chain", "H1.17"], ["Sal", "cigar", "H1.16"],
] as const) it(man + ": close on his " + thing + " without a poker move", () => {
  const { w, m, socket, point, key, tap, step, serve, events, seat } = visit();
  if (man === "Vince") tap("Tab");
  if (man === "Sal") serve();
  const side = m.active(), start = w.tick, before = structuredClone(w.game.view);
  const lines: SpokenLine[] = [];
  point(socket(man));
  if (man !== "Sal") key("KeyE", true);
  key("KeyG", true);
  let reach = 0, closes = 0, was = false, gap = Infinity;
  for (let i = 0; i < (man === "Sal" ? 900 : 360); i++) {
    if (i === 110) key("KeyE", false);
    step();
    const hand = w.hands[side], real = w.hands.more[side].real.p;
    const sh = add(shoulderOf(side, config), sub(w.hands.head.p, seat));
    if (i < 110) reach = Math.max(reach, dist(sh, real), dist(sh, hand.wrist.p));
    if (hand.pinch > 0.65 && !was) { closes++; gap = dist(socket(man), real); }
    was = hand.pinch > 0.65;
    if (w.hands.left.holds || w.hands.right.holds || w.hands.presses.length || w.game.pending?.what !== "ante" ||
        w.game.pending.actor !== "You" || w.game.happenings.some(e => ["money_spent", "move", "move_refused"].includes(e.kind)))
      throw Error("unexpected input or turn change at " + w.tick);
    lines.push(...w.talk.started);
  }
  key("KeyG", false); step();
  const hits = events();
  console.log(JSON.stringify({ man, start, reach, closes, gap, hits, lines: lines.map(l => [l.lineId, l.setOffTick, l.startTick]) }));
  expect(hits.map(h => h.event)).toEqual(["hands.grab." + thing + "." + man.toLowerCase()]);
  expect(w.shop.temper[man]).toBe(1);
  expect(reach).toBeLessThanOrEqual(arm + 0.000002);
  expect(closes).toBe(1);
  expect(gap).toBeLessThanOrEqual(0.2);
  expect(socket(man)).toBeDefined();
  expect(lines.filter(l => l.setOffTick === hits[0].tick && l.speaker === man).map(l => l.lineId)).toEqual(id ? [id] : []);
  expect(w.game.view).toEqual({ ...before, tick: w.game.view!.tick });
  expect(w.sound.events.filter(e => e.tick >= start && /^(hit\.|hair\.ruffle)/.test(e.id))).toEqual([]);
}, 60_000);

it("G is a separate tap; no loan from T, no grip from a miss, a repeat, a page key or the far seat", () => {
  const { w, key, point, socket, events, step, tap } = visit();
  expect(mouseKeys.keys.filter(k => k.codes.includes("KeyG"))).toMatchObject([{ codes: ["KeyT", "KeyG"], gripCode: "KeyG" }]);
  expect(mouseTakesKey(w, "KeyG", false)).toBe(true);
  expect(mouseTakesKey(w, "KeyG", true)).toBe(false);
  const wait = () => {
    for (let i = 0; i < 110; i++) {
      step();
      if (w.hands.right.pinch > 0.65 || w.hands.right.holds || w.hands.presses.length) throw Error("unexpected close at " + w.tick);
    }
    expect(events()).toEqual([]);
  };
  point(socket("Donnie")); key("KeyG", true); step();
  key("KeyE", true); point(socket("Donnie")); key("KeyG", true); wait();
  key("KeyG", false); key("KeyE", false); step(75);
  point(socket("Donnie")); key("KeyE", true); key("KeyG", true, true); wait();
  key("KeyE", false); step(75);
  point(add(socket("Donnie"), [0, 0.06, 0])); key("KeyE", true); tap("KeyG"); wait();
  key("KeyE", false); step(75);
  point(socket("Sal")); key("KeyE", true); tap("KeyG"); wait();
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
}, 60_000);

it.each(["Tab", "cancel", "release"])("%s interrupts before closing; keeping G down cannot retry", stop => {
  const { w, key, point, socket, m, step, events } = visit();
  point(socket("Donnie")); key("KeyE", true); key("KeyG", true); step(5);
  if (stop === "cancel") m.push(w.tick, { type: "cancel" });
  else if (stop === "Tab") key("Tab", true);
  else key("KeyE", false);
  step(110);
  expect(events()).toEqual([]);
  expect(w.hands.right.holds).toBeNull();
  expect(w.hands.left.holds).toBeNull();
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
});

it("releasing G while pouring does not let go of T or the bottle", () => {
  const n = mouseNight();
  expect(n.take("whiskey_bottle", true)).toBe(true);
  n.to(n.thing("glass.You").p, 40); n.run(40);
  const glass = n.thing("glass.You"), fill = Number(glass.data.fill);
  n.key("tip", true); n.run(2);
  n.push({ type: "key", code: "KeyG", down: true }); n.run();
  n.push({ type: "key", code: "KeyG", down: false });
  for (let i = 0; i < 240 && Number(glass.data.fill) <= fill; i++) n.run();
  expect(Number(glass.data.fill)).toBeGreaterThan(fill);
  expect(n.holds()).toBe("whiskey_bottle");
  n.key("tip", false); n.run(90);
  expect(n.holds()).toBe("whiskey_bottle");
}, 60_000);

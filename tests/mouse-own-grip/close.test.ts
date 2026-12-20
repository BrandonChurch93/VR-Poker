import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import type { SpokenLine, Vec3 } from "../../src/core/world";
import { add, dist, rot, sub } from "../../src/hands/math";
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
  const key = (code: string, down: boolean, focused = false, shift = false) => m.push(w.tick, { type: "key", code, down, focused, shift });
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

// Shift is pressed AFTER E, not Shift+E (sit back). Compare the exact pose
// of the eyes with the established E + Shift+T cheek reach, including
// the trip home. No duck, block or answer may move the player's view.
for (const [man, id] of [["Sal", "H1.04"], ["Vince", "H1.05"], ["Donnie", "H1.06"]] as const)
it(man + ": one fast fist is held off, never a second hit or a camera move", () => {
  function play(swing: boolean) {
    const { w, m, key, tap, step, point, events, seat, serve } = visit();
    if (man === "Vince") tap("Tab");
    if (man === "Sal") serve();
    const side = m.active(), start = w.tick, before = structuredClone(w.game.view);
    const head = () => tablePort.headEggOf!(w, man)!;
    const cheek = () => add(head().p, rot(head().q, [0, -0.02, 0]));
    point(cheek());
    if (man !== "Sal") key("KeyE", true);
    const eyes: string[] = [], blocks: number[] = [], ranges: number[] = [], lines: SpokenLine[] = [];
    let extent = 0;
    for (let i = 0; i < (swing ? 720 : 200); i++) {
      if (i === 0) key(swing ? "KeyG" : "KeyT", true, false, true);
      if (swing && i === 95) key("KeyG", true, false, true);
      if (i === 110) key("KeyE", false);
      if (i === 120) key(swing ? "KeyG" : "KeyT", false);
      step();
      if (i < 200) eyes.push(JSON.stringify(w.hands.head));
      const sh = add(shoulderOf(side, config), sub(w.hands.head.p, seat));
      if (i % 5 === 0 && i < 75) ranges.push(Math.round(1000 * dist(sh, cheek())));
      if (i < 110) extent = Math.max(extent, dist(sh, w.hands.more[side].real.p), dist(sh, w.hands[side].wrist.p));
      const block = w.hands.more[side].blockedBy;
      if (block?.man === man && block.hand === "fist" && block.part === "face") blocks.push(w.tick);
      // shopGives appends the physical contact (or paid flare) as a
      // "thing"; the move reader must have made no other move.
      if (w.hands.presses.length || w.hands.left.holds || w.hands.right.holds || w.hands.moves.some(move => move.do !== "thing") ||
          w.game.pending?.actor !== "You" || w.game.pending.what !== "ante") throw Error("input changed at " + w.tick);
      lines.push(...w.talk.started);
    }
    const hits = events();
    console.log(JSON.stringify({ man, swing, start, ranges, blocks, hits, extent, lines: lines.map(l => [l.lineId, l.setOffTick, l.startTick]) }));
    if (!swing) expect(hits.map(e => e.event)).toEqual(["hands.slap." + man.toLowerCase()]);
    else {
      const event = "hands.fist." + man.toLowerCase();
      expect(hits.map(e => e.event)).toEqual([event]);
      expect(blocks.length).toBeGreaterThan(0);
      expect(extent).toBeLessThanOrEqual(arm + 0.000002);
      expect(w.shop.temper[man]).toBe(2);
      expect(w.shop.ownWarning?.[man]).toEqual({ event, tick: hits[0].tick });
      expect(lines.filter(l => l.setOffTick === hits[0].tick && l.speaker === man).map(l => l.lineId)).toEqual([id]);
      expect(w.sound.events.filter(e => e.tick >= start && /^(hit\.|hair\.ruffle)/.test(e.id))).toEqual([]);
      expect(w.game.view).toEqual({ ...before, tick: w.game.view!.tick });
    }
    return eyes;
  }
  const eyes = play(false);
  expect(play(true)).toEqual(eyes);
}, 60_000);

it.each(["lean only", "crown", "focused", "release E", "blur", "Tab"])("no fist from %s", mode => {
  const { key, step, m, point, w, events } = visit();
  const h = tablePort.headEggOf!(w, "Donnie")!;
  point(add(h.p, rot(h.q, [0, mode === "crown" ? h.half[1] * 0.75 : -0.02, 0])));
  key("KeyE", true);
  if (mode !== "lean only") key("KeyG", true, mode === "focused", true);
  step(5);
  if (mode === "Tab") key("Tab", true);
  if (mode === "blur") m.push(w.tick, { type: "cancel" });
  if (mode === "release E") key("KeyE", false);
  step(110);
  expect(events()).toEqual([]);
  expect(w.shop.temper.Donnie).toBe(0);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
});

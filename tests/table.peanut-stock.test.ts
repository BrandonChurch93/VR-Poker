// Physical inventory (kit/13-SHOP.md §5). As in table.peanut, the table sees
// open/closed wrists. No count, withdrawal, delivery or hold is written for it.
import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import type { HandSide, Thing } from "../src/core/world";
import { HAND, makeThing, system, VINCE_BOWL } from "../src/scenes/table";
import { PEANUT, peanutsOf } from "../src/scenes/table/peanut";

const night = () => {
  const e = createEngine({ seed: 1987, systems: [system] });
  const w = e.world;
  e.step(2);
  const side = w.things.list.find(t => t.id === "peanut_bowl")!;
  const point = (b: Thing, hand: HandSide = "right") => {
    const [x, y, z] = HAND.gripOffset;
    w.hands[hand].wrist = { p: [b.p[0] - x, b.p[1] + 0.03 - y, b.p[2] - z], q: [0, 0, 0, 1] };
  };
  const draw = (b: Thing) => {
    w.hands.right.pinch = 0;
    point(b);
    e.step(1);
    w.hands.right.pinch = 1;
    e.step(1);
  };
  const total = () => w.things.made.peanut ?? 0;
  return { e, w, side, point, draw, total };
};

it("one physical bowl, one debit per extraction, no more after the last even with two hands", () => {
  const { e, w, side, point, draw, total } = night();
  const full = config.shop.peanutsPerBowl;
  expect(full).toBe(30);
  draw(side);
  e.step(5);
  expect(total()).toBe(1);
  expect(side.data.peanutsLeft).toBe(full - 1);
  for (let i = 1; i < full - 1; i++) draw(side);
  expect(side.data.peanutsLeft).toBe(1);
  expect(total()).toBe(full - 1);
  point(side, "left");
  w.hands.left.pinch = w.hands.right.pinch = 0;
  e.step(1);
  w.hands.left.pinch = w.hands.right.pinch = 1;
  e.step(1);
  expect(side.data.peanutsLeft).toBe(0);
  expect(total()).toBe(full);
  const before = peanutsOf(w.things).map(t => t.id);
  expect(before).toHaveLength(PEANUT.most);
  draw(side);
  expect(total()).toBe(full);
  expect(peanutsOf(w.things).map(t => t.id)).toEqual(before);
  expect(side.data.peanutsLeft).toBe(0);
  expect(JSON.parse(JSON.stringify(side)).data.peanutsLeft).toBe(0);
  // Real serve path for an additional full bowl. Its first draw must not reopen the empty one.
  w.shop.serve = { uid: "bought.1", item: "peanuts", phase: "sliding", since: w.tick - 1 };
  e.step(Math.ceil(config.shop.slideAcrossSeconds * config.clock.tickHz) + 3);
  w.shop.serve = null;
  const bought = w.things.list.find(t => t.id === "bought.1")!;
  expect(bought.where).toBe("table");
  draw(bought);
  expect(total()).toBe(full + 1);
  expect(bought.data.peanutsLeft).toBe(full - 1);
  expect(side.data.peanutsLeft).toBe(0);
  expect(peanutsOf(w.things).at(-1)?.data.from).toBe(bought.id);
});

it("the E4.08 offer has its own full stock; a closed hand or a refused withdrawal costs nothing", () => {
  const { e, w, side, draw, point, total } = night();
  draw(side);
  draw(side);
  w.talk.speaking = [{ lineId: "E4.08", momentId: "E4.m02", speaker: "Vince", what: "line", startTick: w.tick, endTick: w.tick + 52, cutTick: null }];
  e.step(96);
  const vince = w.things.list.find(t => t.id === VINCE_BOWL.id)!;
  point(vince);
  e.step(2);
  expect(total()).toBe(2);
  draw(vince);
  expect(vince.data.peanutsLeft).toBe(config.shop.peanutsPerBowl - 1);
  expect(side.data.peanutsLeft).toBe(config.shop.peanutsPerBowl - 2);
  expect(w.things.vinceBowl?.given).toBe(false);
  // Saturate the loose-object cap with protected catches. No room: no withdrawal.
  for (const t of peanutsOf(w.things)) t.where = "man";
  while (peanutsOf(w.things).length < PEANUT.most) makeThing(w.things, "peanut", [0, 1, 0], { where: "man" });
  const before = total();
  draw(vince);
  expect(total()).toBe(before);
  expect(vince.data.peanutsLeft).toBe(config.shop.peanutsPerBowl - 1);
});

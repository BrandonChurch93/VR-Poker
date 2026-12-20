import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { stepBought } from "../../src/scenes/table/bought";
import { makeThing } from "../../src/scenes/table/things";
import { createShopEngine } from "../../src/shop/engine";
import { LastSteps } from "../../src/shop/laststep";
import { CUTTER, heldCutter, keptCutter } from "../../src/shop/stockcutter";
import { keepStep, newKeepMemory } from "../../src/shop/vincekeeps";

const clock = clockNumbers(config);
function fixture() {
  const w = emptyWorld(config, 1987);
  const q = new LastSteps();
  const e = createShopEngine({ config, deferAnswer: q.add });
  const t = makeThing(w.things, CUTTER, [-.35, .87, .21], { id: CUTTER, where: "hand", data: { place: CUTTER } });
  const hold = () => {
    t.heldBy = "right";
    t.where = "hand";
    w.hands.right.holds = CUTTER;
    w.hands.right.tracked = true;
  };
  hold();
  e.tick = 10;
  e.temper.temper.Vince = 2;
  const contact = (physical = true) => e.handOnMan({ kind: "cigar_cutter", man: "Vince" }, physical ? w : undefined);
  const run = (tick: number, pending = false) => {
    e.tick = tick;
    q.advance(e, w, () => pending);
  };
  const ask = () => {
    w.shop.taken = [CUTTER];
    w.shop.kept = [{ id: CUTTER, man: "Vince", since: 11, slot: 0, source: [...t.p], p: [-.45, .79, -.32], away: false }];
  };
  return { w, t, e, hold, contact, run, ask };
}

it.each(["anonymous", "let go", "lost tracking", "path", "wrong side", "both hands", "alias", "fake order",
  "purchase alias", "made", "wrong place", "duplicate"])("%s: no stock take or completion", reason => {
  const { w, t, e, hold, contact, run, ask } = fixture();
  expect(heldCutter(w)).toBe(t);
  contact(reason !== "anonymous");
  if (reason === "let go") { w.hands.right.holds = t.heldBy = null; t.where = "table"; }
  if (reason === "lost tracking") w.hands.right.tracked = false;
  if (reason === "path") t.data.path = true;
  if (reason === "wrong side") t.heldBy = "left";
  if (reason === "both hands") w.hands.left.holds = CUTTER;
  if (reason === "alias") makeThing(w.things, "card", [0, 1, 0], { id: "card.7", data: { bought: CUTTER } });
  if (reason === "fake order") t.data.bought = "bought.1";
  if (reason === "purchase alias") w.shop.bought.push({ uid: CUTTER, tick: 0, item: "lighter" });
  if (reason === "made") t.data.made = "made.3";
  if (reason === "wrong place") t.data.place = "keys";
  if (reason === "duplicate") w.things.list.push({ ...t });
  run(11, true);
  if (reason !== "anonymous") {
    ask();
    stepBought(w, 12, clock);
    expect(t.where).not.toBe("away");
  }
  hold(); // Even a fresh grip while he speaks is not the original hold.
  run(17);
  run(100);
  expect(e.temper.vinceDodgingThisHand).toBe(true);
  expect(e.drainVinceTook()).toEqual([]);
  expect(e.raisedEvents.map(r => r.event)).toEqual(["hands.cutter.vince"]);
});

it.each(["missing", "late", "duplicate", "nonfinite", "released"])("the table refuses a %s request and the shop retires it", reason => {
  const { w, t, contact, run, e } = fixture();
  const { effect, resolutions } = contact();
  expect(effect.notes).toContain("cutter_stays_open_no_injury");
  expect(resolutions[0]).toMatchObject({ injured: false, playerViewMoved: false });
  run(11);
  const mem = newKeepMemory();
  const ask = keepStep(w, 11, mem, e.drainVinceTook(), false, .74, .52);
  expect(ask.taken).toEqual([CUTTER]);
  expect(ask.orders).toEqual([]);
  e.keptOfTick(ask.orders, ask.taken, ask.back, mem.kept);
  e.syncWorld(w);
  expect(w.shop.gone).not.toContain(CUTTER);
  expect(w.shop.usedUp).toBeUndefined();
  if (reason === "missing") delete w.shop.kept;
  if (reason === "duplicate") w.shop.kept!.push(w.shop.kept![0]!);
  if (reason === "nonfinite") w.shop.kept![0]!.p = [0, Infinity, 0];
  if (reason === "released") { t.heldBy = w.hands.right.holds = null; t.where = "table"; }
  stepBought(w, reason === "late" ? 13 : 12, clock);
  expect(t.where).not.toBe("away");
  expect(t.data.vinceCutterSince).toBeUndefined();
  expect(keepStep(w, 18, mem, [], false, .74, .52).back).toEqual([]);
  expect(mem.kept).toEqual([]);
  run(80);
  expect(e.raisedEvents.some(r => r.event === "temper.vince.3")).toBe(false);
});

it("a second stock object cannot substitute for the held cutter or acquire an order by alias", () => {
  const { w, t, ask } = fixture();
  t.where = "table";
  t.heldBy = null;
  const opener = makeThing(w.things, "bottle_opener", [.1, .9, .2], {
    where: "hand", id: "bottle_opener", data: { place: "bottle_opener", bought: CUTTER },
  });
  opener.heldBy = "right";
  w.hands.right.holds = opener.id;
  ask();
  w.shop.taken!.push(opener.id);
  w.shop.gone = [CUTTER];
  w.shop.usedUp = [opener.id];
  stepBought(w, 12, clock);
  expect(opener.where).toBe("hand");
  expect(t.where).toBe("table");
});

it.each(["bottle_opener", "card", "stack", "keys", "ranking_card", "house_card"])("a %s cannot be taken or given back under the cutter id", kind => {
  const { w, t, ask } = fixture();
  Object.assign(t, { kind });
  ask();
  expect(keepStep(w, 11, newKeepMemory(), [CUTTER], false, .74, .52).taken).toEqual([]);
  stepBought(w, 12, clock);
  expect(t.where).toBe("hand");
  t.heldBy = w.hands.right.holds = null;
  t.where = "away";
  t.data.vinceCutterSince = 11;
  delete w.shop.kept;
  Object.assign(w.shop, { back: [{ id: CUTTER, p: [0, 1, 0], v: [0, 0, 0] }] });
  stepBought(w, 49, clock);
  expect(t.where).toBe("away");
});

it("a false away receipt cannot finish the act, and a loose stock object is never recalled by id alone", () => {
  const { w, t, e, contact, run, ask } = fixture();
  contact();
  run(11);
  expect(e.drainVinceTook()).toEqual([CUTTER]);
  ask();
  w.shop.kept![0]!.away = true;
  t.where = "away";
  w.hands.right.holds = t.heldBy = null;
  expect(keptCutter(w)).toBeUndefined();
  run(90);
  expect(e.raisedEvents.map(r => r.event)).toEqual(["hands.cutter.vince"]);
  delete w.shop.kept;
  Object.assign(w.shop, { back: [{ id: CUTTER, p: [0, 1, 0], v: [0, 0, 0] }] });
  stepBought(w, 91, clock);
  expect(t.where).toBe("away");
});

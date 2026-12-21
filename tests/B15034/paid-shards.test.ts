import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { InputSource, Quat, Thing } from "../../src/core/world";
import { dot, norm, qAxis, qMul, qSlerp, rot, sub } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { isBrokenVessel } from "../../src/scenes/table/brokendraw";
import { usePress } from "../../src/shop/gags";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

// The purchase, throw, view and both poker hands are physical/world inputs.
// The stock drink is the production gag action, not a measured pour or a
// supplied hit. Its anonymous use must never authorize a take of debris.
it("Vince cannot confiscate a smashed order; it survives a watched payout and clears out of view at the next", () => {
  const n = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const w = n.engine.world, keys = pokerKeys(), shop = n.set.shop;
  const hands = scriptedHands(config, tablePort, n.engine.ctx.random);
  const presses: string[] = [];
  let view: Quat | undefined;
  const source: InputSource & { gripBlend: number } = {
    name: "scripted", gripBlend: 1,
    at(tick, world) {
      const input = hands.at(tick, world);
      input.presses.push(...presses.splice(0));
      if (view) input.head = { p: input.head.p, q: view };
      return input;
    },
  };
  n.setSource(source);
  const trace: unknown[] = [], spent: string[] = [], ends: number[] = [];
  let bottle: Thing | undefined, watched = false, missing = -1, swept = -1, gap = 0;
  const id = "bought.1";
  const loose = () => shop.engine().buying.looseItems.find(l => l.uid === id);
  const report = () => JSON.stringify({ tick: w.tick, pending: w.game.pending, spent, trace, ends, missing,
    swept, gap, where: bottle?.where, events: shop.dispatchedEvents().map(e => e.event), refused: shop.refusedPresses() });
  const step = (count = 1) => {
    for (let i = 0; i < count; i++) {
      n.engine.step(1);
      for (const e of w.game.happenings) {
        if (e.kind === "money_spent") spent.push(e.what);
        if (e.kind === "hand_ended") ends.push(w.tick);
      }
      if (!bottle) continue;
      const stage = w.game.view?.stage;
      const { back } = w.shop as typeof w.shop & { back?: { id: string }[] };
      if (w.shop.taken?.includes(id) || back?.some(b => b.id === id))
        trace.push([w.tick, stage, w.shop.taken, back?.map(b => b.id)]);
      if (watched) {
        const { p, q } = w.hands.head;
        if (dot(rot(q, [0, 0, -1]), norm(sub(bottle.p, p))) < 0.99 ||
            !isBrokenVessel(bottle) || bottle.where !== "shards" || !loose() || loose()?.confiscatedByVince) {
          if (missing < 0) missing = w.tick;
        }
        if (ends.length === 1 && stage === "none") gap++;
      }
      if (bottle.where === "away" && swept < 0) {
        swept = w.tick;
        trace.push([swept, stage, "away"]);
      }
    }
  };
  const until = (done: () => boolean) => {
    for (let i = 0; !done() && !w.game.over && i < 10000; i++) step();
    if (!done()) throw Error(report());
  };
  const play = (what: string, key: string) => {
    until(() => w.game.pending?.actor === "You" && w.game.pending.what === what);
    const action = keys.press(w, key);
    if (!action) throw Error(report());
    presses.push(action);
    step();
  };
  step(30);
  presses.push("shop.buy:beer");
  until(() => w.things.list.some(t => t.id === id && t.where === "table" && t.asleep));
  bottle = w.things.list.find(t => t.id === id)!;
  step(30);
  hands.add([{ do: "take", hand: "right", thing: id }]);
  step(270);
  expect(bottle.heldBy, report()).toBe("right");
  hands.add([{ do: "toss", hand: "right", toward: [2.2, 0.2] }, { do: "rest", hand: "right" }]);
  step(330);
  expect(bottle.where, report()).toBe("shards");
  trace.push([bottle.data.brokeTick, bottle.where, [...bottle.p]]);
  const [x, y, z] = sub(bottle.p, w.hands.head.p);
  const look = qMul(qAxis([0, 1, 0], Math.atan2(-x, -z)), qAxis([1, 0, 0], Math.atan2(y, Math.hypot(x, z))));
  const away = qMul(qAxis([0, 1, 0], Math.PI), qAxis([1, 0, 0], 0.5));
  const turn = (to: Quat) => {
    const from = w.hands.head.q;
    for (let t = 1; t <= 120; t++) { view = qSlerp(from, to, t / 120); step(); }
  };
  turn(look);
  watched = true;
  play("ante", "a");
  until(() => w.game.pending?.actor === "You" && w.game.pending.what === "turn");
  for (let i = 0; i < 3; i++) {
    presses.push(usePress({ item: "beer", kind: "pour_on_man", man: "Vince" }));
    step(400);
  }
  const dodge = w.shop.vinceDodging;
  play("turn", "x");
  until(() => ends.length === 1);
  const cleared = !w.shop.vinceDodging;
  play("ante", "a");
  until(() => w.game.pending?.actor === "You" && w.game.pending.what === "turn");
  console.log("WATCHED", dodge, cleared, report());
  expect(shop.dispatchedEvents().filter(e => e.event === "hands.drink.vince")).toHaveLength(3);
  expect([dodge, cleared, missing, swept, trace.length]).toEqual([true, true, -1, -1, 1]);
  expect(gap).toBeGreaterThan(0);
  watched = false;
  turn(away);
  play("turn", "x");
  until(() => ends.length === 2 && swept >= 0);
  step(2);
  console.log("UNSEEN", report());
  expect(swept).toBeGreaterThanOrEqual(ends[1]);
  expect(trace.slice(1)).toEqual([[swept, "none", "away"]]);
  expect([isBrokenVessel(bottle), loose(), w.shop.temper.Vince]).toEqual([false, undefined, 2]);
  expect(spent).toEqual(["beer"]);
  expect(w.shop.bought.map(b => b.uid)).toEqual([id]);
});

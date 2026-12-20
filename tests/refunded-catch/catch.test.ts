// B14412. The leaned mouse catch from shop.slidegrab, with Leave as in
// table.refunded-slide. Buy and Leave are named inputs, not wrist gestures.
// A prop still attached to a hand isn't evidence of a loose, refunded thing.
import { beforeAll, expect, it } from "vitest";
import { nightKeeper, readyForLobby } from "../../src/capture/remember";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3, World } from "../../src/core/world";
import { mouseHands, mouseKeys } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";

const options = { preset: "night.later", mode: "live", byHands: true, autoplay: false, seed: 1987 } as const;
const item = "clippers";
const price = config.shop.items.find(x => x.id === item)!.price;
const thing = (w: World) => w.things.list.find(t => t.kind === item && typeof t.data.bought === "string");
const lean = mouseKeys.keys.find(k => k.do === "lean")!.codes[0]!;
const view = gameViews["room.v1"];
const ahead: Vec3 = [view.aim[0] - view.from[0], view.aim[1] - view.from[1], view.aim[2] - view.from[2]];

function seat(leaveOn?: number) {
  const n = startNight(options);
  const mouse = mouseHands(config, tablePort, { aspect: 16/9, fovDegrees: eyesFovDegrees(config, 16/9), ahead });
  n.setSource({ name: mouse.name, at(tick, world) {
    const i = mouse.at(tick, world);
    if (tick === 30) i.presses.push("shop.buy:" + item);
    if (tick + 1 === leaveOn) i.presses.push("watch.leave");
    return i;
  } });
  return { n, mouse, w: n.engine.world };
}

// World ticks after the step: S first in flight, B first bought receipt.
let S: number, B: number, start: Vec3, uid: string, initial: number;
beforeAll(() => {
  const { n, w } = seat();
  n.engine.step(1);
  initial = w.game.view!.seats.You.dollars;
  while (!thing(w) && w.tick < 2400) n.engine.step(1);
  S = w.tick;
  start = [...thing(w)!.p];
  while (!w.shop.bought.length && w.tick < 2400) n.engine.step(1);
  expect(w.shop.bought).toHaveLength(1);
  uid = w.shop.bought[0].uid;
  B = w.tick;
  expect(B - S).toBeGreaterThan(15);
});

it.each([-1, 0, 1])("mouse catch, Leave at handoff offset %i: no loose refunded prop after release", delta => {
  const leave = B + delta;
  const { n, mouse, w } = seat(leave);
  const shop = n.set.shop.engine(), game = n.set.game.night()!.game;
  const debits: number[] = [], left: number[][] = [], ended: number[][] = [];
  const gone: number[] = [];
  let x = 0, y = .2, held = -1, released = -1, settled = -1, badMoney = -1;
  const up = B + 90;
  while (w.tick < 6000 && !readyForLobby(w, false)) {
    const next = w.tick + 1;
    if (next >= S - 89 && next <= B - 15) {
      const p = mouse.screenOf(thing(w)?.p ?? start);
      if (p) {
        const dx = p[0] - x, dy = p[1] - y, k = Math.min(1, .08 / Math.hypot(dx, dy));
        x += dx * k;
        y += dy * k;
        mouse.push(w.tick, { type: "move", x, y });
      }
    }
    if (next === S - 49) mouse.push(w.tick, { type: "key", code: lean, down: true });
    if (next === B - 15) mouse.push(w.tick, { type: "down" });
    if (next === up) mouse.push(w.tick, { type: "up" });
    n.engine.step(1);
    const t = thing(w);
    if (held < 0 && t?.heldBy === "right" && w.hands.right.holds === uid) held = w.tick;
    if (held >= 0 && released < 0 && !t?.heldBy && w.hands.right.holds !== uid) released = w.tick;
    if (released >= 0 && settled < 0 && t?.where === "table" && t.asleep) settled = w.tick;
    if (w.shop.gone.includes(uid)) gone.push(w.tick);
    for (const e of w.game.happenings) {
      if (e.kind === "money_spent" && e.what === item) debits.push(e.dollars);
      if (e.kind === "player_left") left.push([w.tick, e.dollars, e.givenBack ?? 0]);
      if (e.kind === "night_ended") ended.push([e.playerDollars, e.givenBack ?? 0]);
    }
    if (badMoney < 0 && game.totalStacks() !== game.expectedTotalStacks()) badMoney = w.tick;
  }
  const refund = delta <= 0, back = refund ? price : 0, dollars = initial - price + back;
  const loose = w.things.list.filter(t => t.data.bought === uid && !t.heldBy &&
    (t.where !== "away" || t.data.path === true)).map(t => [t.id, t.where]);
  const keeper = nightKeeper("live", () => null);
  expect(readyForLobby(w, false)).toBe(true);
  expect(keeper.keep(w)).toBe(true);
  const again = startNight({ ...options, memory: keeper.start() }).engine.step(1);
  console.log(JSON.stringify({ S, B, uid, leave, up, held, released, settled, gone, debits, left, ended,
    bought: w.shop.bought, refunds: shop.givenBack, loose, lobby: w.tick, next: thing(again)?.id ?? null }));
  expect(thing(again)).toBeUndefined();
  expect(again.shop.bought).toEqual([]);
  expect(again.game.view!.seats.You.dollars).toBe(initial);
  expect(badMoney).toBe(-1);
  expect(debits).toEqual([price]);
  expect(left).toEqual([[leave, dollars, back]]);
  expect(ended).toEqual([[dollars, back]]);
  expect(w.game.view!.seats.You.dollars).toBe(dollars);
  expect(shop.givenBack.map(g => [g.uid, g.dollars, g.phase])).toEqual(refund ? [[uid, price, "sliding"]] : []);
  expect(w.shop.bought.map(b => b.uid)).toEqual(refund ? [] : [uid]);
  expect(shop.buying.queue).toEqual([]);
  expect(w.shop.serve).toBeNull();
  if (delta < 0) expect(held).toBe(-1);
  if (delta > 0) expect(held).toBe(B);
  // A cancellation that prevents the exact-tick catch altogether is also safe.
  if (held >= 0) {
    expect(held).toBe(B);
    expect(released).toBeGreaterThan(held);
    expect(released).toBeLessThan(w.tick);
  }
  expect(w.hands.right.holds).not.toBe(uid);
  expect(thing(w)?.heldBy ?? null).toBeNull();
  expect(loose, "after mouse up and farewell, only a delivered order may lie on the felt")
    .toEqual(refund ? [] : [[uid, "table"]]);
});

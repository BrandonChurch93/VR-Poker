// The case supplies sealed bottles. Sal supplies open beer. After losing one
// paid bottle, drink the next with the hands, not a simulated shop use.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Thing } from "../../src/core/world";
import { dist } from "../../src/hands/math";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { beersLeft } from "../../src/scenes/table/beer";
import { mouthOf } from "../../src/scenes/table/peanut";
import { litresOf, mouthPointOf, POUR } from "../../src/scenes/table/pour";
import { readTheList } from "../../src/sound/testing/listread";

it("break the first paid beer and drink its open replacement without taking a case beer", async () => {
  await readTheList();
  const night = startNight({ mode: "live", preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  const presses: string[] = [], sales: string[] = [], debit: number[] = [], pickups: number[] = [];
  const beerCues: string[] = [];
  const stock = beersLeft(w.things);
  night.setSource({ name: hands.name, at(tick, world) {
    const input = hands.at(tick, world);
    if (input.presses.length || input.hands.right.holds !== undefined || input.hands.left.holds !== undefined)
      throw Error("Unexpected named input at " + tick);
    input.presses.push(...presses.splice(0));
    return input;
  } });
  let drinking: Thing | undefined, flowing = 0, worstGap = 0;
  const step = () => {
    const tick = w.tick;
    engine.step(1);
    for (const e of w.game.happenings) {
      if (e.kind === "money_spent") {
        expect(e).toMatchObject({ to: "house", what: "beer", stacks: 1, dollars: 10 });
        debit.push(e.tick);
      }
      if (e.kind === "thing_done" && e.name.startsWith("buy.")) sales.push(e.name);
      if (e.kind === "move_refused" || e.kind === "ante_paid" && e.seat === "You") throw Error(JSON.stringify(e));
    }
    for (const r of w.things.owedTakes ?? (w.things.owedTaken ? [w.things.owedTaken] : [])) {
      if (r.tick !== tick) continue;
      expect(r).toMatchObject({ kind: "purchase", what: "beer", to: "house", hand: "Sal", left: 0, spent: debit[pickups.length] });
      expect(r.things).toHaveLength(1);
      expect(r.tick).toBeGreaterThan(r.spent);
      pickups.push(r.tick);
    }
    for (const h of w.things.happened) {
      if (h.what !== "activity" || !h.cue?.startsWith("beer.")) continue;
      beerCues.push(h.cue);
      expect(h).toMatchObject({ cue: "beer.drink", id: drinking?.id, on: "You" });
      expect(h.speed).toBeGreaterThan(0);
    }
    if (!drinking) return;
    if (drinking.heldBy !== "right" || w.hands.right.holds !== drinking.id) throw Error("Lost replacement at " + tick);
    if (drinking.data.sipTick === tick) {
      flowing++;
      worstGap = Math.max(worstGap, dist(mouthPointOf(drinking), mouthOf(w)));
    }
  };
  const advance = (ticks: number) => { for (let i = 0; i < ticks; i++) step(); };
  const act = (...moves: ScriptStep[]) => {
    hands.add(moves);
    for (let i = 0; i < 700 && !hands.idle(); i++) step();
    expect(hands.skipped).toEqual([]);
    expect(hands.idle()).toBe(true);
  };
  advance(30);
  const bank = w.game.view!.seats.You.dollars;
  const order = (nth: number) => {
    presses.push("shop.buy:beer");
    for (let i = 0; i < 5400 && w.shop.bought.length < nth; i++) step();
    advance(60);
    expect(w.shop.bought.map(b => b.item)).toEqual(Array(nth).fill("beer"));
    const { uid, tick } = w.shop.bought[nth - 1];
    expect(debit).toHaveLength(nth);
    expect(pickups).toHaveLength(nth);
    expect(pickups[nth - 1]).toBeLessThan(tick);
    expect(w.game.view!.seats.You.dollars).toBe(bank - 10 * nth);
    const bottle = w.things.list.find(t => t.id === uid)!;
    expect(bottle).toMatchObject({ kind: "beer_bottle", owner: "You", where: "table", heldBy: null,
      asleep: true, data: { bought: uid, fill: 1 } });
    expect(bottle.data.sealed).not.toBe(true);
    act({ do: "take", hand: "right", thing: uid });
    console.log({ uid, tick, debit, pickups, held: w.hands.right.holds, fill: bottle.data.fill });
    expect(w.hands.right.holds).toBe(uid);
    expect(bottle.heldBy).toBe("right");
    return bottle;
  };
  const original = order(1);
  act({ do: "toss", hand: "right", toward: [1.4, 1.1] }, { do: "rest", hand: "right" });
  advance(480);
  expect(original).toMatchObject({ where: "shards", heldBy: null, data: { broken: true } });
  const fresh = order(2);
  expect(fresh.id).not.toBe(original.id);
  expect(beerCues).toEqual([]);
  const volume = () => Number(fresh.data.fill) * litresOf(fresh.kind) + Number(fresh.data.neck ?? 0);
  const before = volume();
  drinking = fresh;
  act({ do: "sip", hand: "right", tipDegrees: 85, seconds: .25 });
  advance(30);
  const consumed = Number(fresh.data.sipL);
  console.log({ sales, beerCues, flowing, worstGap, before, after: volume(), consumed, stock: beersLeft(w.things) });
  expect(beerCues).toEqual(["beer.drink"]);
  expect(flowing).toBeGreaterThan(0);
  expect(worstGap).toBeLessThanOrEqual(POUR.atMouthM);
  expect(consumed).toBeGreaterThan(0);
  expect(before - volume()).toBeCloseTo(consumed, 7);
  expect(original.data.sipL ?? 0).toBe(0);
  expect(["shards", "away"]).toContain(original.where);
  expect(beersLeft(w.things)).toBe(stock);
  expect(w.sound.events.filter(e => e.id === "beer.cap")).toEqual([]);
  expect(sales).toEqual(["buy.card", "buy.beer", "buy.again"]);
  expect([debit.length, pickups.length, w.shop.bought.length]).toEqual([2, 2, 2]);
  expect(w.game.view!.seats.You.dollars).toBe(bank - 20);
  expect(w.game.pending).toMatchObject({ actor: "You", what: "ante" });
}, 90_000);

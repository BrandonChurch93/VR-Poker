// Natural desktop route adapted from tests/house-card-tap/desktop.test.ts.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { sub } from "../../src/hands/math";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { rankedOf } from "../../src/sound/log";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });
const hash = (data: unknown) => createHash("sha256").update(JSON.stringify(data)).digest("hex");
const id = "menu.tap";
const tab = "shop.category:Fun and games";
const play = (seed: number) => {
  const night = startNight({ preset: "night.first", mode: "live", seed, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const { aim, from } = gameViews["room.v1"], aspect = 16 / 9;
  const mouse = mouseHands(config, tablePort, { aspect, ahead: sub(aim, from), fovDegrees: eyesFovDegrees(config, aspect) });
  night.setSource(mouse);
  for (let i = 0; i < 12000 && !(w.game.pending?.actor === "You" && w.game.pending.what === "ante"); i++) engine.step(1);
  engine.step(120);
  const shop = w.shop!, dollars = shop.card!.dollars;
  const push = (e: MouseEvent) => mouse.push(w.tick, e);
  const streams = (names: string[]) => names.map(name => engine.ctx.random.stream(name).save());
  const local = () => streams(["sound.piece." + id, "sound.level." + id]);
  const presses: string[] = [], seen: string[][] = [], sounds: string[][] = [];
  const states: string[] = [];
  let x = 0, y = -0.2, orders = 0, spends = 0;
  const step = (ticks: number) => {
    for (let i = 0; i < ticks; i++) {
      engine.step(1);
      orders += shop.orders.length + Number(!!shop.serve);
      spends += shop.spends.length;
      for (const press of night.set.shop.cardTouch().presses) if (!press.startsWith("shop.hover:")) presses.push(press);
    }
  };
  const tap = (control: string) => {
    const start = w.sound.events.length, was = presses.length;
    const region = getHouseCardLayout(cardStateOfWorld(w)).regions.find(r => r.press === control)!;
    const [u, v, a, b] = region.uv;
    const [tx, ty] = mouse.screenOf(cardPointOfUv(cardPoseOfWorld(w)!, (u + a) / 2, (v + b) / 2))!;
    const x0 = x, y0 = y;
    for (let i = 1; i <= 20; i++) {
      x = x0 + (tx - x0) * i / 20;
      y = y0 + (ty - y0) * i / 20;
      push({ type: "move", x, y });
      step(1);
    }
    step(10);
    for (const type of ["down", "up"] as const) {
      push({ type: "move", x, y });
      push({ type });
      step(type === "down" ? 8 : 120);
    }
    seen.push(presses.slice(was));
    sounds.push(w.sound.events.slice(start).map(e => e.id).filter(name => name.startsWith("menu.")));
    states.push(hash([w.tick, w.game, shop.card, w.things.list.find(t => t.kind === "house_card")]));
  };
  tap(tab);
  tap(tab);
  const before = local();
  tap(tab); // already on this category
  const after = local();
  for (let i = 0; i < 5; i++) {
    tap("shop.tile:ball");
    tap("shop.back");
  }
  const events = w.sound.events, taps = events.filter(e => e.id === id);
  const poker = streams(["deal", "pace", "player", "man.Sal", "man.Vince", "man.Donnie"]);
  const invariant = {
    seed, states: hash(states), poker: hash(poker), other: hash(events.filter(e => e.id !== id)),
    rows: hash(events.map(e => e.id === id ? { ...e, take: 0, gain: 1 } : e)),
    hooks: hash(night.set.shop.engine().sounds), seen, sounds, orders, spends,
    money: [dollars, shop.card!.dollars], pending: w.game.pending, noop: hash(before) === hash(after),
  };
  return { invariant, takes: taps.map(e => e.take), gains: taps.map(e => e.gain), ranks: [...rankedOf(id)] };
};

it("keeps the same table and cues while varying accepted taps only", () => {
  const runs = [1987, 1987, 2].map(play);
  const fixed = runs.map(r => hash(r.invariant));
  console.log("B15895_FIXED " + JSON.stringify(fixed));
  for (const { invariant, ...row } of runs) console.log("B15895_TRACE " + JSON.stringify({ ...row, ...invariant }));
  if (process.env.B15895_RED !== "1") {
    expect(fixed).toEqual(JSON.parse(readFileSync("tests/B15895/red.json", "utf8")));
  }
  expect(runs[0]).toEqual(runs[1]);
  for (const { invariant: v, takes, ranks } of runs) {
    expect(v.noop).toBe(true);
    expect(v.orders + v.spends).toBe(0);
    expect(v.money[1]).toBe(v.money[0]);
    expect(v.pending).toEqual({ actor: "You", what: "ante" });
    expect(v.seen).toEqual(["shop.card.pick", tab, tab, ...Array(5).fill(["shop.tile:ball", "shop.back"]).flat()].map(p => [p]));
    expect(v.sounds).toEqual([["menu.pick"], [id], [], ...Array(10).fill([id])]);
    expect(takes).toHaveLength(11);
    expect(ranks).toHaveLength(4);
    expect(new Set(takes)).toEqual(new Set(ranks));
    expect(takes.every((t, i) => !i || t !== takes[i - 1])).toBe(true);
  }
  expect(runs[0].takes).not.toEqual(runs[2].takes);
}, 35000);

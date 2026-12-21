import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import { emptyWorld, noTurn, stillInputs, type Vec3 } from "../../src/core/world";
import { dist } from "../../src/hands/math";
import { shoulderOf } from "../../src/hands/sleeve";
import { mouseHands, mouseKeys, type MouseDo } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { hold, makeThing, release, system as table, TABLE } from "../../src/scenes/table";
import { releaseQuarters, takeQuarters } from "../../src/scenes/table/quarters";
import { forceOfSpeed, poolOfForce, rankedOf } from "../../src/sound/log";
import { readTheList } from "../../src/sound/testing/listread";
import { ctxOf } from "../../src/sound/testing/night";
import { stepThings } from "../../src/sound/things";

beforeAll(async () => { await readTheList(); });
const single = "coins.single";

// Same physical route as hands.mouse-drop, observing sound alongside the table.
it.each(["glass", "felt", "Donnie", "handful"])("mouse: %s", target => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const w = night.engine.world, view = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { aspect: 16/9, fovDegrees: eyesFovDegrees(config, 16/9),
    ahead: [view.aim[0]-view.from[0], view.aim[1]-view.from[1], view.aim[2]-view.from[2]] });
  let n = 0;
  night.setSource({ name: mouse.name, at(tick, world) {
    const input = mouse.at(tick, world);
    if (n++ === 30) input.presses.push("shop.buy:quarters");
    return input;
  } });
  const step = (ticks: number) => { for (let i = 0; i < ticks; i++) night.engine.step(1); };
  const key = (what: MouseDo, down: boolean) => mouse.push(w.tick, {
    type: "key", code: mouseKeys.keys.find(k => k.do === what)!.codes[0]!, down });
  let x = 0, y = -0.2;
  const point = (p: Vec3, ticks: number) => {
    const to = mouse.screenOf(p)!, x0 = x, y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + (to[0] - x0) * i / ticks;
      y = y0 + (to[1] - y0) * i / ticks;
      mouse.push(w.tick, { type: "move", x, y });
      step(1);
    }
  };
  const take = (id: string, shift = false) => {
    mouse.push(w.tick, { type: "down", shift });
    for (let i = 0; i < 120 && w.hands.right.holds !== id; i++) step(1);
    expect(w.hands.right.holds).toBe(id);
    key("lean", false); step(90);
  };
  const roll = () => w.things.list.find(t => t.kind === "quarters" && t.id.startsWith("bought"));
  for (let i = 0; i < 2400 && !roll()?.asleep; i++) step(1);
  step(120);
  point(roll()!.p, 24); step(10); key("lean", true); step(60);
  point(roll()!.p, 18); step(10); point(roll()!.p, 6); step(10); take(roll()!.id);
  point([0.385, 0.76, 0.427], 30); step(30);
  key("tip", true); step(40); key("tip", false); step(60);
  mouse.push(w.tick, { type: "up" }); step(60);
  const shoulder = shoulderOf("right", config);
  const coin = w.things.list.filter(t => t.kind === "quarter")
    .sort((a, b) => dist(a.p, shoulder) - dist(b.p, shoulder))[0]!;
  expect(w.sound.events.filter(e => e.id.startsWith("coins.")).map(e => e.id)).toEqual(["coins.break", "coins.scatter"]);
  point(coin.p, 24); step(10); key("lean", true); step(60);
  point(coin.p, 10); step(10); take(coin.id, target === "handful");
  const glass = w.things.list.find(t => t.id === "glass.You")!;
  point(target === "glass" ? [glass.p[0], glass.p[1]+0.05, glass.p[2]] :
    target === "felt" ? [0.05, 0.74, 0.3] : w.men.Donnie.headDrawn!.p, 30);
  step(30);
  mouse.push(w.tick, { type: "up" });
  const rows = [];
  let held = true;
  for (let i = 0; i < 300; i++) {
    step(1);
    if (held && !coin.heldBy) {
      held = false;
      const hand = w.hands.more.right;
      console.log(target, "released", w.tick-1, hand.lastHeld, hand.letGoAt, hand.sentTo, coin.data.quarterAt, coin.data.quarterThrow);
    }
    for (const h of w.things.happened) if (h.id === coin.id) rows.push({ ...h, tick: w.tick-1 });
  }
  const sounds = w.sound.events.filter(e => e.id === single);
  console.log(target, JSON.stringify({ rows, sounds, atRest: coin.p, on: coin.data.on }));
  expect(sounds).toHaveLength(1);
  if (target === "Donnie" || target === "handful") {
    expect(rows.some(h => h.what === "hit" && h.on === "Donnie")).toBe(true);
    expect(sounds[0]?.source).toBe("Donnie");
  } else {
    const hit = rows.find(h => h.what === "landed" && h.on === (target === "glass" ? glass.id : "felt"));
    if (target === "glass") expect(glass.data.quarters).toBe(1);
    expect(hit).toBeDefined();
    expect(sounds[0]).toMatchObject({ tick: hit!.tick, at: hit!.at });
    expect(sounds[0]?.source).toBeNull();
  }
}, 90000);

it("physical releases: one sound at first felt or wood contact; no stream draw or immediate repeat", () => {
  const w = emptyWorld(config, 1987), ctx = ctxOf(1987);
  table.init(w, ctx);
  const tick = () => {
    table.step(w, stillInputs(w.tick, config), w.tick, ctx);
    stepThings(w, ctx);
    w.tick++;
  };
  tick(); tick(); tick();
  const takes: number[] = [];
  for (const x of [0.05, 1.6, 0.05, 1.6]) {
    const p: Vec3 = [x, TABLE.feltY + 0.18, 0.3];
    const t = makeThing(w.things, "quarter", p, { owner: "You", data: { made: "made.1" } });
    const grip = { p, q: noTurn() };
    const hand = w.hands.left;
    hand.tracked = true;
    hand.holds = t.id;
    expect(hold(w.things, t.id, "left", grip)).toBe(true);
    takeQuarters(w.things, t.id, "left", grip, []);
    stepThings(w, ctx);
    w.tick++;
    releaseQuarters(w.things, t.id, "left", null, [0, 0, 0], [0, 0, 0], [], w.tick);
    release(w.things, t.id, [0, 0, 0]);
    hand.holds = null;
    w.hands.more.left.lastHeld = t.id;
    w.hands.more.left.letGoAt = w.tick;
    const start = w.sound.events.length, hits = [];
    for (let i = 0; i < 90; i++) {
      tick();
      for (const h of w.things.happened) if (h.id === t.id && h.what === "landed") hits.push({ ...h, tick: w.tick-1 });
    }
    console.log("drop", t.id, JSON.stringify(hits), t.data.on);
    const events = w.sound.events.slice(start).filter(e => e.id === single);
    expect.soft(hits[0]?.on).toBe(x < 1 ? "felt" : "floor");
    expect.soft(events).toHaveLength(1);
    if (!events[0] || !hits[0]) continue;
    expect(events[0]).toMatchObject({ tick: hits[0].tick, at: hits[0].at });
    expect(events[0].at).not.toBe(hits[0].at);
    expect(poolOfForce(rankedOf(single), forceOfSpeed(single, hits[0].speed), takes.at(-1))).toContain(events[0].take);
    expect(events[0].take).not.toBe(takes.at(-1));
    takes.push(events[0].take);
  }
  // Every drop above is at >0.9 force: only the two hardest ranks are eligible.
  expect(new Set(takes).size).toBe(2);
  for (const stream of ["sound.piece.", "sound.level."]) {
    expect(ctx.random.stream(stream + single).next()).toBe(ctxOf(1987).random.stream(stream + single).next());
  }
});

it("a spent or replaced release cannot sound; different hands can land together", () => {
  for (const mode of ["both", "replacement", "reset", "lost", "invalid"]) {
    const w = emptyWorld(config, 1987), ctx = ctxOf(1987);
    table.init(w, ctx);
    const pair = (["left", "right"] as const).map(side => {
      const coin = makeThing(w.things, "quarter", [0, 1, 0.3], { owner: "You", data: { made: "made.1" } });
      w.hands[side].holds = coin.id;
      w.hands[side].tracked = true;
      coin.heldBy = side;
      coin.where = "hand";
      return { coin, side };
    });
    w.tick = 1;
    stepThings(w, ctx);
    w.tick++;
    for (const { coin, side } of pair) {
      coin.heldBy = null;
      coin.where = "air";
      coin.asleep = false;
      coin.data.quarterAt = w.tick;
      w.hands[side].holds = null;
      w.hands[side].tracked = mode !== "lost";
      w.hands.more[side].lastHeld = coin.id;
      w.hands.more[side].letGoAt = w.tick;
    }
    stepThings(w, ctx);
    w.tick++;
    if (mode === "replacement") w.things.list = w.things.list.map(t => ({ ...t }));
    if (mode === "reset") w.sound.events = [];
    w.things.happened = pair.map(({ coin }) => ({ id: coin.id, what: "landed", on: "rail",
      speed: 0.4, at: [mode === "invalid" ? NaN : 0, 0.76, 0.6] }));
    stepThings(w, ctx);
    w.tick++;
    stepThings(w, ctx);
    const sounds = w.sound.events.filter(e => e.id === single);
    expect(sounds, mode).toHaveLength(mode === "both" ? 2 : 0);
    if (mode === "both") {
      expect(sounds[0]!.take).not.toBe(sounds[1]!.take);
      expect(sounds.map(e => e.take)).toContain(rankedOf(single)[0]);
    }
  }
});

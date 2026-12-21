import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import { emptyWorld, type Vec3, type HandSide, type Thing } from "../../src/core/world";
import { dist } from "../../src/hands/math";
import { shoulderOf } from "../../src/hands/sleeve";
import { mouseHands, mouseKeys, type MouseDo } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";
import { ctxOf } from "../../src/sound/testing/night";
import { stepThings } from "../../src/sound/things";

beforeAll(async () => { await readTheList(); });
const scatter = "coins.scatter";

// B16606 purchase and pickup route. Re-scoop after the original spill has settled.
it.each(["miss", "Donnie"])("physical handful: %s", target => {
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
  point(coin.p, 10); step(10); take(coin.id, true);
  const group = w.things.list.filter(t => t.kind === "quarter" && t.heldBy === "right");
  expect(group.length).toBeGreaterThan(1);
  point(target === "miss" ? [0.05, 0.74, 0.3] : w.men.Donnie.headDrawn!.p, 30);
  step(30);
  mouse.push(w.tick, { type: "up" });
  const landings = [], hits = [];
  let released = -1;
  for (let i = 0; i < 300; i++) {
    step(1);
    if (released < 0 && coin.heldBy === null) {
      released = w.tick - 1;
      console.log("released", released, group.map(t => [t.id, t.data.quarterThrow, t.data.quarterAt]));
      expect(group.every(t => t.data.quarterThrow === coin.id && t.data.quarterAt === released)).toBe(true);
    }
    for (const h of w.things.happened) if (group.some(t => t.id === h.id)) {
      if (h.what === "landed") landings.push({ ...h, tick: w.tick - 1 });
      if (h.what === "hit" && h.on === "Donnie") hits.push(h.id);
    }
  }
  const plays = w.sound.events.filter(e => e.id === scatter);
  console.log(target, JSON.stringify({ landings, hits, plays }));
  expect(released).toBeGreaterThan(0);
  expect(plays[0]!.tick).toBeLessThan(released);
  const singles = w.sound.events.filter(e => e.id === "coins.single");
  if (target === "Donnie") {
    expect(hits.length).toBeGreaterThan(0);
    expect(plays).toHaveLength(1);
    expect(singles).toHaveLength(1);
  } else {
    expect(hits).toHaveLength(0);
    expect(singles).toHaveLength(0);
    expect(landings[0]?.on).toBe("felt");
    expect(plays).toHaveLength(2);
    expect(plays[1]).toMatchObject({ tick: landings[0]!.tick, at: landings[0]!.at, source: null });
    expect(plays[1]!.take).not.toBe(plays[0]!.take);
  }
}, 80000);

function flight(sides: HandSide[] = ["right"]) {
  const w = emptyWorld(config, 1987), ctx = ctxOf(1987);
  const step = () => { stepThings(w, ctx); w.tick++; };
  const groups = sides.map(side => {
    const pair = [0, 1].map(i => {
      const t: Thing = { id: side + i, kind: "quarter", where: "hand", owner: "You", heldBy: side,
        p: [0,1,0], q: [0,0,0,1], v: [0,0,0], w: [0,0,0], asleep: false, data: { made: "made.1" } };
      w.things.list.push(t);
      return t;
    });
    w.hands[side].tracked = true;
    w.hands[side].holds = pair[0]!.id;
    pair[1]!.data.quarterWith = pair[0]!.id;
    return { pair, side };
  });
  step();
  const release = (lost = false) => {
    for (const { pair, side } of groups) {
      w.hands[side].holds = null;
      w.hands[side].tracked = !lost;
      w.hands.more[side].lastHeld = pair[0]!.id;
      w.hands.more[side].letGoAt = w.tick;
      for (const t of pair) {
        t.heldBy = null;
        t.where = "air";
        delete t.data.quarterWith;
        t.data.quarterThrow = pair[0]!.id;
        t.data.quarterAt = lost ? -1 : w.tick;
      }
    }
    step();
  };
  const land = () => {
    w.things.happened = w.things.list.filter(t => t.kind === "quarter").map((t,i) =>
      ({ what: "landed", id: t.id, at: [0.1*i,0,0.2], speed: 1, on: "floor" }));
  };
  return { w, ctx, step, release, land, groups, plays: () => w.sound.events.filter(e => e.id === scatter) };
}

it("two concurrent groups get independent first contacts, no bounces or stream drift", () => {
  const { w, ctx, step, release, land, plays } = flight(["left", "right"]);
  release(); land(); step(); step();
  expect(plays().map(e => e.at)).toEqual([[0,0,0.2],[0.2,0,0.2]]);
  expect(plays()[0]!.at).not.toBe(w.things.happened[0]!.at);
  expect(plays()[0]!.take).not.toBe(plays()[1]!.take);
  for (const stream of ["sound.piece.", "sound.level."])
    expect(ctx.random.stream(stream + scatter).next()).toBe(ctxOf(1987).random.stream(stream + scatter).next());
});

it.each(["lost","regrip","replace","reset","glass","man","invalid","expired","scripted","restamped"])("no scatter after %s", mode => {
  const { w, step, release, land, groups, plays } = flight();
  const primary = groups[0]!.pair[0]!;
  if (mode === "scripted") primary.data.scripted = true;
  release(mode === "lost");
  if (mode === "restamped") primary.data.quarterAt = w.tick;
  if (mode === "regrip") { primary.heldBy = "right"; primary.where = "hand"; primary.data.quarterAt = -1; }
  if (mode === "replace") w.things.list = w.things.list.map(t => t === primary ? { ...t } : t);
  if (mode === "reset") w.sound.events = [];
  if (mode === "expired") for (let i = 0; i < 200; i++) step();
  land();
  if (mode === "glass") { primary.data.inGlass = "glass.You"; w.things.happened[0]!.on = "glass.You"; }
  if (mode === "man") w.things.happened.push({ what:"hit", on:"Vince", id:primary.id, speed:2, at:[0,1,0] });
  if (mode === "invalid") for (const h of w.things.happened) h.at[1] = NaN;
  step(); land(); step();
  expect(plays()).toHaveLength(0);
});

it("one quarter disappears into a glass: single at rim, not scatter", () => {
  const w = emptyWorld(config, 1987), ctx = ctxOf(1987);
  const t: Thing = { id: "q", kind: "quarter", heldBy: "right", where: "hand", owner: "You",
    p: [0,1,0], q: [0,0,0,1], v: [0,0,0], w: [0,0,0], asleep: false, data: {} };
  w.things.list.push(t, { ...t, kind: "glass", id: "glass.You", heldBy: null, where: "table", data: {} });
  w.hands.right.holds = t.id;
  w.hands.right.tracked = true;
  stepThings(w, ctx);
  w.tick++;
  w.hands.right.holds = null;
  w.hands.more.right.lastHeld = t.id;
  w.hands.more.right.letGoAt = w.tick;
  t.heldBy = null;
  t.where = "away";
  t.data.quarterAt = -1;
  t.data.inGlass = "glass.You";
  w.things.happened = [{ what: "landed", id: t.id, on: "glass.You", at: [0,0.825,0], speed: 0 }];
  stepThings(w, ctx);
  expect(w.sound.events.map(e => [e.id, e.at])).toEqual([["coins.single", [0,0.825,0]]]);
});

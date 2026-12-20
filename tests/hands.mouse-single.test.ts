// A physical house-card purchase, a single off the string, and what is left.
// The single is answered by a hit and a temper step, not the whole string's G4.m10.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { add, dist, rot, sub } from "../src/hands/math";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { getHouseCardLayout } from "../src/shop/card";
import { priceInStacks } from "../src/shop/catalog";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";
import { workingEnd } from "../src/shop/things";
import { KINDS } from "../src/scenes/table/kinds";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

it("buys, pulls one with T, throws it at Donnie, then lights the remaining string by mouse", () => {
  const night = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const view = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(view.aim, view.from) });
  night.setSource(mouse);
  const thing = (kind: string) => w.things.list.find(t => t.kind === kind)!;
  const hands = () => [w.hands.left.holds, w.hands.right.holds];
  const made: string[] = [], gone: string[] = [], hits: string[] = [];
  const replies: string[] = [];
  const jolts: { tick: number; at: Vec3 }[] = [];
  const spends: number[] = [];
  const step = (n: number) => {
    for (let i = 0; i < n; i++) {
      const tick = w.tick;
      engine.step(1);
      for (const e of w.game.happenings) if (e.kind === "money_spent" && e.to === "house") spends.push(e.stacks);
      for (const m of w.shop.made) made.push(m.id);
      gone.push(...w.shop.gone);
      for (const l of w.talk.started) if (l.momentId === "G4.m10") replies.push(l.lineId);
      for (const j of w.shop.jolt ?? []) jolts.push({ tick, at: [...j.p] });
      for (const h of w.things.happened) if (h.what === "hit" && made.includes(h.id)) hits.push(h.id + ":" + h.on);
    }
  };
  const key = (what: MouseDo, down: boolean) =>
    mouse.push(w.tick, { type: "key", code: mouseKeys.keys.find(k => k.do === what)!.codes[0]!, down });
  const tap = (what: MouseDo) => { key(what, true); step(2); key(what, false); step(10); };
  const button = (down: boolean) => { mouse.push(w.tick, { type: down ? "down" : "up" }); step(2); };
  let x = 0, y = -0.2;
  function point(p: Vec3, n = 24) {
    const [a, b] = mouse.screenOf(p)!;
    expect(Math.max(Math.abs(a), Math.abs(b)), "in view: " + p).toBeLessThanOrEqual(1);
    const x0 = x, y0 = y;
    for (let i = 1; i <= n; i++) {
      x = x0 + (a - x0) * i / n;
      y = y0 + (b - y0) * i / n;
      mouse.push(w.tick, { type: "move", x, y });
      step(1);
    }
    step(10);
  }
  while (w.tick < 7200 && w.game.pending?.actor !== "You") step(1);
  expect(w.game.pending?.actor).toBe("You");
  const turn = w.game.stepNumber;
  const card = thing("house_card");
  const home: Vec3 = [...card.p];
  point(home); button(true); step(100); tap("turn"); step(60); tap("switch"); button(false); step(40);
  for (const name of ["Bad ideas", "firecrackers", "buy"]) {
    const state = cardStateOfWorld(w);
    expect(hands()).toEqual([null, card.id]);
    const r = getHouseCardLayout(state).regions.find(r => (r.id ?? r.kind) === name)!;
    const [u, v, a, b] = r.uv;
    point(cardPointOfUv(cardPoseOfWorld(w)!, (u + a) / 2, (v + b) / 2));
    button(true); button(false); step(90);
  }
  tap("switch"); button(true); tap("turn"); tap("turn"); tap("turn"); point(home); button(false); step(120);
  for (let i = 0; i < 5400 && !thing("firecrackers")?.asleep; i++) step(1);
  const string = thing("firecrackers");
  const events = () => night.set.shop.dispatchedEvents().map(d => d.event);
  const uses = () => events().filter(e => e.startsWith("use."));
  expect(string).toMatchObject({ where: "table", asleep: true, heldBy: null, data: { on: "felt", bought: string.id } });
  expect(events()).toEqual(["buy.card", "buy.firecrackers"]);
  expect(spends).toEqual([priceInStacks("firecrackers")]);
  expect(hands()).toEqual([null, null]);
  expect(uses()).toEqual([]);
  const take = (id: string, lean: boolean) => {
    const t = w.things.list.find(t => t.id === id)!;
    point(t.p);
    if (lean) { key("lean", true); step(60); point(t.p, 18); point(t.p, 6); }
    button(true);
    for (let i = 0; i < 120 && !hands().includes(id); i++) step(1);
    if (lean) key("lean", false);
    step(90);
    expect(hands()).toContain(id);
  };
  step(120);
  take(string.id, true);
  point([0.1, 0.78, 0.35], 20); step(20);
  const pull = w.tick;
  key("tip", true); step(20); key("tip", false); step(60);
  button(false); step(120);
  const single = thing("firecracker");
  expect(made).toEqual([single.id]);
  expect(w.things.list.filter(t => t.kind === "firecracker")).toHaveLength(1);
  expect(single.data.from).toBe(string.id);
  expect(single.data.made).toBe(single.id);
  expect(uses()).toEqual([]);
  const sounds = () => w.sound.events.filter(e => e.id.startsWith("crackers.")).map(e => e.id);
  expect(sounds()).toEqual([]);
  take(single.id, false);
  const man = "Donnie";
  const before = w.shop.temper[man];
  point([...w.men[man]!.headDrawn!.p]); step(10);
  const release = w.tick;
  button(false); step(300);
  console.log(JSON.stringify({ pull, release, made, gone, hits, spends, events: events(), sounds: sounds(), turn, now: w.game.stepNumber, before, after: w.shop.temper[man], string: string.where, single: single.where, heard: night.set.shop.heardByHands() }));
  expect(made).toEqual([single.id]);
  expect(gone).toEqual([single.id]);
  expect(hits).toEqual([single.id + ":" + man]);
  expect(sounds()).toEqual(["crackers.single"]);
  expect(replies).toEqual([]);
  expect(uses()).toEqual(["use.firecrackers.single.donnie"]);
  expect(w.shop.temper[man]).toBe(before + 1);
  expect(single.where).toBe("away");
  expect(string.where).toBe("table");
  expect(w.game.stepNumber).toBe(turn);
  expect(w.game.pending?.actor).toBe("You");

  const at: Vec3 = [...string.p];
  const lighter = thing("lighter");
  take(lighter.id, true);
  tap("tip"); step(40);
  expect(w.shop.lighterThing).toBe(lighter.id);
  const fuse = add(at, rot(string.q, [0, 0.0012, KINDS.firecrackers.size[2] / 2]));
  point(fuse); step(60);
  const gap = dist(workingEnd(lighter)!.at, fuse);
  step(600);
  console.log(JSON.stringify({ at, fuse, gap, wick: workingEnd(lighter)!.at, jolts, replies, events: events(), sounds: sounds(), spends, turn, now: w.game.stepNumber, heard: night.set.shop.heardByHands() }));
  expect(gap).toBeLessThan(0.04);
  expect(jolts.map(j => j.at)).toEqual([at]);
  expect(uses()).toEqual(["use.firecrackers.single.donnie", "use.firecrackers.string"]);
  expect(replies).toEqual(["G4.16", "G4.17"]);
  expect(sounds()).toEqual(["crackers.single", "crackers.fuse", "crackers.string"]);
  expect(made).toEqual([single.id]);
  expect(gone).toEqual([single.id]);
  expect(spends).toEqual([priceInStacks("firecrackers")]);
  expect(w.shop.temper[man]).toBe(before + 1);
  expect(w.game.stepNumber).toBe(turn);
  expect(w.game.pending?.actor).toBe("You");
}, 60000);

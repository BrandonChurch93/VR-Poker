// Buy with the printed house card; no shop presses, hand overrides or autoplay.
// The off hand stays empty. Test the served string without picking it up.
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

it("lights a purchased string on the felt by mouse", () => {
  const night = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const view = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(view.aim, view.from) });
  night.setSource(mouse);
  const thing = (kind: string) => w.things.list.find(t => t.kind === kind)!;
  const hands = () => [w.hands.left.holds, w.hands.right.holds];
  // Independent of the detector: the +Z cap of props3d.buildFirecrackers' 88 mm fuse
  // is 5 mm up, with the gold bands' feet at 0.1 mm. draw3d fits the long axis.
  const [, height, length] = KINDS.firecrackers.size;
  const fuse = () => {
    const t = thing("firecrackers");
    return add(t.p, rot(t.q, [0, 0.0049 * length / 0.088 - height / 2, length / 2]));
  };
  const gap = () => dist(workingEnd(thing("lighter"))!.at, fuse());
  const jolts: { tick: number; at: Vec3; gap: number; holds: (string | null)[] }[] = [];
  const replies: string[] = [];
  const spends: number[] = [];
  const step = (n: number) => {
    for (let i = 0; i < n; i++) {
      const tick = w.tick;
      engine.step(1);
      for (const e of w.game.happenings) if (e.kind === "money_spent" && e.to === "house") spends.push(e.stacks);
      for (const l of w.talk.started) if (l.momentId === "G4.m10") replies.push(l.lineId);
      for (const j of w.shop.jolt ?? []) jolts.push({ tick, at: [...j.p], gap: gap(), holds: hands() });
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
  const served: Vec3 = [...string.p];
  const lighter = thing("lighter");
  point(lighter.p); key("lean", true); step(60); point(lighter.p, 18); point(lighter.p, 6);
  button(true);
  for (let i = 0; i < 120 && !hands().includes(lighter.id); i++) step(1);
  key("lean", false); step(90);
  expect(hands()).toEqual([null, lighter.id]);
  const far: Vec3 = [...lighter.p];
  point(fuse()); step(50);
  const unlit = gap();
  expect(unlit).toBeLessThan(0.04);
  expect(w.shop.lighterLit).toBe(false);
  expect(uses()).toEqual([]);
  point(far); step(40);
  const flick = w.tick;
  tap("tip"); step(50);
  const away = gap();
  expect(away).toBeGreaterThan(0.15);
  expect(w.shop.lighterThing).toBe(lighter.id);
  const heard = () => night.set.shop.heardByHands().filter(h => h.by === "work").map(h => h.what);
  expect(heard()).toEqual(["lighter.flick"]);
  expect(uses()).toEqual([]);
  // A lit wick over the red tubes, well within the old two-hand radius, misses the end.
  point(served); step(40);
  const middle = gap();
  expect(dist(lighter.p, served)).toBeLessThan(0.15);
  expect(middle).toBeGreaterThan(0.04);
  expect(uses()).toEqual([]);
  const approach = w.tick;
  point(fuse()); step(60);
  const near = gap();
  console.log(JSON.stringify({ flick, unlit, away, middle, approach, near, events: events(), jolts, spends }));
  expect(jolts).toHaveLength(1);
  expect(jolts[0]!.at).toEqual(served);
  expect(jolts[0]!.tick).toBeGreaterThanOrEqual(approach);
  expect(jolts[0]!.holds).toEqual([null, lighter.id]);
  expect(jolts[0]!.gap).toBeLessThanOrEqual(0.04);
  expect(near).toBeLessThan(0.04);
  point(far); step(40); point(fuse()); step(600);
  console.log(JSON.stringify({ replies, uses: uses(), heard: heard(), turn, now: w.game.stepNumber }));
  expect(w.shop.lighterThing).toBe(lighter.id);
  expect(gap()).toBeLessThan(0.04);
  expect(events()).toEqual(["buy.card", "buy.firecrackers", "lighter.flick", "use.firecrackers.string"]);
  expect(heard()).toEqual(["lighter.flick", "firecrackers.light_string"]);
  expect(replies).toEqual(["G4.16", "G4.17"]);
  expect(jolts).toHaveLength(1);
  expect(w.game.stepNumber).toBe(turn);
  expect(w.game.pending?.actor).toBe("You");
}, 60000);

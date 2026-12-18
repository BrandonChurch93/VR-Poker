// A complete mouse purchase and release, including the original glides and
// button ticks. Do not project new points onto a glass the hand ought to hit.
import { expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { dist, qAngle, sub } from "../src/hands/math";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { halfOf, radiusOf, release, TABLE } from "../src/scenes/table";
import { boughtGlassPlace } from "../src/scenes/table/letgo";
import trace from "./fixtures/bought-glass-mouse.json";

it("brings the bought glass to a clear support before opening the hand beside the house card", { timeout: 165000 }, () => {
  const n = startNight({ preset: "night.later", seed: 1987, autoplay: false });
  const w = n.engine.world, v = gameViews["room.v1"], aspect = 16 / 9;
  const mouse = mouseHands(config, tablePort, { ahead: sub(v.aim, v.from), aspect, fovDegrees: eyesFovDegrees(config, aspect) });
  n.setSource(mouse);
  const actions = trace as { tick: number; ev: MouseEvent }[];
  expect(actions).toHaveLength(384);
  const last = actions.at(-1)!;
  expect(last).toEqual({ tick: 3118, ev: { type: "up" } });
  const id = "bought.1";
  const thing = (key: string) => w.things.list.find(t => t.id === key)!;
  const still = ["house_card", "ranking_card", "roll.You.0", "stack.You.0", "stack.You.1", "glass.You"];
  let i = 0, picked = 0, opened = 0;
  while (w.tick < last.tick) {
    while (actions[i]?.tick === w.tick) mouse.push(w.tick, actions[i++]!.ev);
    n.engine.step(1);
    if (!picked && w.hands.left.holds === id) picked = w.tick;
  }
  expect(picked).toBeGreaterThan(0);
  expect(w.hands.left.holds).toBe(id);
  expect(thing(id).kind).toBe("glass");
  const before = still.map(key => structuredClone(thing(key)));
  const fill = thing(id).data.fill;
  expect(fill).toBeGreaterThan(0);
  const ask: [number, number] = [thing(id).p[0], thing(id).p[2]];
  expect(boughtGlassPlace(w.things.list, "glass.You", ask, () => true)).toBeNull();
  expect(boughtGlassPlace(w.things.list, id, ask, () => false)).toBeNull();
  mouse.push(w.tick, actions[i++]!.ev);
  expect(i).toBe(actions.length);
  let from: Vec3 | undefined;
  let maxNudge = 0, maxTurn = 0, slide = 0, rise = 0, travel = 0;
  let prior = structuredClone(w.things);
  while (w.tick <= last.tick + 90) {
    const held = w.hands.left.holds === id;
    const p: Vec3 = [...thing(id).p];
    if (held) prior = structuredClone(w.things);
    n.engine.step(1);
    const g = thing(id);
    for (const was of before) {
      const now = thing(was.id);
      maxNudge = Math.max(maxNudge, dist(was.p, now.p));
      maxTurn = Math.max(maxTurn, qAngle(was.q, now.q));
    }
    if (held && w.hands.left.holds !== id) {
      expect(opened).toBe(0);
      opened = w.tick;
      from = p;
    }
    if (from) {
      slide = Math.max(slide, Math.hypot(g.p[0] - from[0], g.p[2] - from[2]));
      rise = Math.max(rise, g.p[1] - from[1]);
      travel += dist(p, g.p);
      expect(g.heldBy).toBeNull();
      expect(g.data.fill).toBe(fill);
      expect(g.data.broken).not.toBe(true);
      expect(g.data.path).not.toBe(true);
      expect(Object.keys(g.data).filter(k => k.startsWith("letGo"))).toEqual([]);
    }
  }
  expect(opened).toBeGreaterThan(last.tick);
  expect(opened).toBeLessThanOrEqual(last.tick + 60);
  expect(maxNudge).toBeLessThan(1e-6);
  expect(maxTurn).toBeLessThan(1e-6);
  expect(slide).toBeLessThan(1e-6);
  expect(rise).toBeLessThan(1e-6);
  expect(travel).toBeLessThanOrEqual(0.0025);
  const g = thing(id), d = Math.hypot(g.p[0], g.p[2]);
  expect(g).toMatchObject({ where: "table", asleep: true, data: { on: "rail" } });
  expect(d - radiusOf(g)).toBeGreaterThanOrEqual(TABLE.feltRadius);
  expect(d + radiusOf(g)).toBeLessThanOrEqual(TABLE.radius);
  expect(g.p[1] - halfOf(g)).toBeCloseTo(TABLE.feltY + TABLE.railRise, 7);
  // The same nearly-resting pose is not consent to place the glass in the
  // event of a tracking loss, nor a reason to suppress a deliberate throw.
  const lost = structuredClone(prior), thrown = structuredClone(prior);
  release(lost, id, [0, 0, 0]);
  expect(lost.list.find(t => t.id === id)!.data.letGo).toBe(true);
  release(thrown, id, [-5, 0, 0], [0, 0, 0], undefined, opened);
  expect(thrown.list.find(t => t.id === id)!.where).toBe("air");
});

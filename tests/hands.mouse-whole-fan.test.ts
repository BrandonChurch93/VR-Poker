import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { seatEyes } from "../src/core/headset";
import { makeSystems } from "../src/core/systems";
import type { Vec3 } from "../src/core/world";
import { clearances, underFelt } from "../src/hands/bench";
import { add, dist, len, sub } from "../src/hands/math";
import { shoulderFor, shoulderOf } from "../src/hands/sleeve";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { cardsAt } from "../src/scenes/table/cards";
import { readTheList } from "../src/sound/testing/listread";

// The fan-row fold can score correctly with a wrist beyond the sleeve.
// Watch both arms, including the empty hand's lift and the return to the seat.
for (const side of ["right", "left"] as const) it(side + " whole fan crosses with support and returns", async () => {
  await readTheList();
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 2, systems });
  const w = engine.world, m = mouseHands(config, tablePort), eyes = seatEyes(config);
  const pressed: string[] = [];
  const prev = new Map<string, Vec3>();
  let start = Infinity, up = Infinity, open = -1, home = -1;
  let radius = 0, speed = 0, head = 0, lean = 0, gap = Infinity, below = 0;
  const measure = (key: string, p: Vec3) => {
    const old = prev.get(key);
    if (old) {
      const v = dist(p, old) * config.clock.tickHz;
      if (key.endsWith("head")) head = Math.max(head, v);
      else speed = Math.max(speed, v);
    }
    prev.set(key, [...p]);
  };
  engine.setSource({ name: m.name, at(t, world) {
    const raw = m.at(t, world), hands = world.hands;
    if (t >= start) {
      for (const [label, eye, arms] of [["raw", raw.head, raw.hands], ["solved", hands.head, hands]] as const) {
        measure(label + "head", eye.p);
        const offset = sub(eye.p, eyes);
        lean = Math.max(lean, len(offset));
        for (const arm of ["left", "right"] as const) {
          const wrist = arms[arm].wrist;
          measure(label + arm, wrist.p);
          radius = Math.max(radius, dist(wrist.p, add(shoulderOf(arm, config), offset)),
            dist(wrist.p, shoulderFor(arm, { ...wrist, lean: offset, withHead: true })));
        }
      }
      const c = clearances(world);
      gap = Math.min(gap, c.head, c.hands);
      below = Math.max(below, underFelt(world, { port: tablePort }));
      if (t >= up && hands[side].holds === null) {
        if (open < 0) open = t - up;
        if (home < 0 && dist(eyes, hands.head.p) < 1e-6) home = t - up;
      }
    }
    return pressed.length ? { ...raw, presses: [...raw.presses, ...pressed.splice(0)] } : raw;
  }});
  const until = (what: string) => {
    for (let i = 0; i < 400 && !(w.game.pending?.actor === "You" && w.game.pending.what === what); i++) engine.step(30);
    expect(w.game.pending?.what).toBe(what);
  };
  until("ante");
  pressed.push("move:" + JSON.stringify({ do: "push_stacks", stacks: config.game.anteStacks }));
  until("turn");
  if (m.active() !== side) {
    m.push(w.tick, { type: "key", code: "Tab", down: true }); engine.step(1);
    m.push(w.tick, { type: "key", code: "Tab", down: false }); engine.step(10);
  }
  const point = (p: Vec3) => {
    const [x, y] = m.screenOf(p)!;
    m.push(w.tick, { type: "move", x, y });
  };
  const cards = cardsAt(w.things, "row", "You");
  expect(cards).toHaveLength(5);
  point(cards[2]!.p as Vec3); engine.step(20);
  start = w.tick;
  m.push(start, { type: "down" }); engine.step(60);
  expect(w.hands[side].holds).toBe("fan.You");
  const dest: Vec3 = [0, config.seat.tableHeightM, 0.06];
  point(dest); engine.step(90);
  up = w.tick;
  m.push(up, { type: "up" }); engine.step(60);
  const lying = tablePort.playerCards(w).filter(k => k.heldBy === null && k.pastLine);
  const mid = [0, 2].map(i => lying.reduce((s, k) => s + tablePort.shape(w, k.id)!.p[i]!, 0) / lying.length);
  engine.step(90);
  console.log(JSON.stringify({ side, radius, speed, head, lean, gap, below, open, home, mid, count: lying.length }));
  expect(lying).toHaveLength(5);
  expect(Math.hypot(mid[0]! - dest[0], mid[1]! - dest[2])).toBeLessThan(.05);
  expect(radius).toBeLessThanOrEqual(.56);
  expect(speed).toBeLessThanOrEqual(2.2);
  expect(head).toBeLessThanOrEqual(.7);
  expect(lean).toBeGreaterThan(0);
  expect(lean).toBeLessThanOrEqual(.45);
  expect(gap).toBeGreaterThanOrEqual(0);
  expect(below).toBeLessThanOrEqual(1e-6);
  expect(open).toBeGreaterThan(0);
  expect(home).toBeGreaterThan(open);
  expect(dist(w.hands.head.p, eyes)).toBeLessThan(1e-6);
});

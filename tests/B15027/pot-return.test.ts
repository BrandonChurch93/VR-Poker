import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import { stillInputs, type Vec3 } from "../../src/core/world";
import { add, dist, sub, toRoom } from "../../src/hands/math";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { mouseHands, MOUSE_LEAN } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { LINE } from "../../src/scenes/table/layout";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";

it("after paying the ante, sitting back with pot money still in hand cannot stretch the sleeve or pay twice", async () => {
  await readTheList();
  const night = startNight({ preset: "night.later", mode: "live", byHands: true, autoplay: false, seed: 1987 });
  const { engine } = night, w = engine.world;
  const v = gameViews["room.v1"], aspect = 16 / 9;
  const mouse = mouseHands(config, tablePort, {
    aspect, fovDegrees: eyesFovDegrees(config, aspect), ahead: sub(v.aim, v.from),
  });
  night.setSource(mouse);
  const hz = config.clock.tickHz, arm = SLEEVE.upperArmM + SLEEVE.forearmM;
  const seat = stillInputs(0, config).head.p;
  const sides = ["left", "right"] as const;
  const key = (code: string, down: boolean) => mouse.push(w.tick, { type: "key", code, down });
  const press = (type: "down" | "up") => mouse.push(w.tick, { type });
  let x = 0, y = -0.2, target = "", paid = 0, grips = 0, outside = -1, home = -1;
  const facts: number[] = [], lines: number[] = [];
  function run(ticks: number, phase: string) {
    let input = 0, wrist = 0, stride = 0, travel = 0, worst = -1, held = 0, gap = 0;
    const begin = w.tick;
    for (let i = 0; i < ticks; i++) {
      const tick = w.tick;
      const eye = w.hands.head.p;
      const before = sides.map(s => ({ p: w.hands[s].wrist.p, holds: w.hands[s].holds }));
      engine.step(1);
      const read = engine.lastInputs!;
      expect(read.tick).toBe(tick);
      expect(read.presses).toHaveLength(0);
      for (const e of w.game.happenings) {
        if (e.kind === "ante_paid" && e.seat === "You") paid += e.stacks;
        if (e.kind === "thing_done" && e.name === "money.take.pot") facts.push(e.happenedTick ?? -1);
      }
      for (const line of w.talk.started) if (line.lineId === "B9.01") {
        lines.push(line.setOffTick ?? -1);
        expect(w.sound.events.filter(e => e.id === line.lineId && e.action === "play" && e.tick === tick && !e.silent)).toHaveLength(1);
      }
      travel = Math.max(travel, dist(eye, w.hands.head.p));
      for (const [j, side] of sides.entries()) {
        const h = w.hands[side];
        input = Math.max(input, dist(add(shoulderOf(side), sub(read.head.p, seat)), read.hands[side].wrist.p));
        const d = dist(add(shoulderOf(side), sub(w.hands.head.p, seat)), h.wrist.p);
        if (d > wrist) { wrist = d; worst = tick; }
        stride = Math.max(stride, dist(h.wrist.p, before[j].p));
        if (target && h.holds) {
          expect(side).toBe(mouse.active());
          expect(h.holds).toBe(target);
          if (!before[j].holds) grips++;
          held++;
          const at = toRoom(h.wrist, w.hands.more[side].thingInHand!.p);
          gap = Math.max(gap, dist(at, tablePort.shape(w, target)!.p));
        }
      }
      if (target) {
        const pot = potOf(w.things);
        const item = pot.find(t => t.id === target)!;
        expect(item.owner).toBeNull();
        const radius = Math.hypot(item.p[0], item.p[2]);
        if (radius > LINE.potDiscRadius && outside < 0) outside = tick;
        if (outside >= 0 && !item.heldBy && radius <= LINE.potDiscRadius && home < 0) home = tick;
        expect(worthOf(pot)).toBe(4);
        expect(worthOf(moneyOf(w.things, "You"))).toBe(19);
        expect(w.game.view!.potDollars).toBe(40);
        expect(w.game.view!.seats.You.dollars).toBe(190);
      }
    }
    console.log(JSON.stringify({ phase, begin, target, input, wrist, worst, stride, travel, held, gap, lean: dist(seat, w.hands.head.p), paid, facts, lines, outside, home, pending: w.game.pending }));
    expect.soft(input).toBeLessThanOrEqual(arm);
    expect.soft(wrist).toBeLessThanOrEqual(arm);
    expect.soft(stride).toBeLessThanOrEqual(2.2 / hz);
    expect.soft(travel).toBeLessThanOrEqual(MOUSE_LEAN.mPerSecond / hz + 1e-7);
    expect.soft(gap).toBeLessThan(1e-6);
    if (phase === "retreat") expect(held).toBe(ticks);
  }
  function point(p: Vec3) {
    const dest = mouse.screenOf(p)!;
    expect(dest.every(a => Math.abs(a) < 1)).toBe(true);
    const x0 = x, y0 = y;
    for (let j = 1; j <= 28; j++) {
      x = x0 + (dest[0] - x0) * j / 28;
      y = y0 + (dest[1] - y0) * j / 28;
      mouse.push(w.tick + j - 1, { type: "move", x, y });
    }
    run(46, "aim");
  }
  while (w.tick < 4800 && w.game.pending?.actor !== "You") engine.step(1);
  run(120, "settle");
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  point(tablePort.shape(w, "stack.You.14")!.p);
  press("down"); run(90, "own");
  expect(w.hands.left.holds).toBe("stack.You.14");
  point([0.115, config.seat.tableHeightM, 0.19]);
  point([-0.04, config.seat.tableHeightM, 0.09]);
  press("up"); run(360, "pay");
  expect(paid).toBe(1);
  expect(w.game.pending).toEqual({ actor: "Sal", what: "deal" });
  const top = potOf(w.things).sort((a, b) => b.p[1] - a.p[1] || b.p[2] - a.p[2])[0];
  target = top.id;
  const side = top.p[0] < 0 ? "left" : "right";
  if (mouse.active() !== side) { key("Tab", true); key("Tab", false); }
  point(top.p);
  key("KeyE", true); run(hz, "lean");
  point(top.p);
  press("down"); run(hz, "grab");
  // The mouse can choose the nearer free hand on the actual press.
  const holder = mouse.active();
  expect(w.hands[holder].holds).toBe(target);
  key("KeyE", false); run(hz, "retreat");
  expect(dist(w.hands.head.p, seat)).toBeLessThan(1e-7);
  press("up"); run(hz, "open");
  run(hz * 10, "recovery");
  expect(grips).toBe(1);
  expect(w.hands[holder].holds).toBeNull();
  expect(outside).toBeGreaterThan(0);
  expect(home).toBeGreaterThan(outside);
  expect(facts).toHaveLength(1);
  expect(facts[0]).toBeGreaterThan(0);
  expect(lines).toEqual(facts);
  expect(paid).toBe(1);
  expect(w.game.pending).toEqual({ actor: "You", what: "turn" });
});

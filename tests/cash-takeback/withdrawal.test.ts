// One uninterrupted cash drag. A second press is a new pickup, not a
// cancellation of the pending wager: only real contact can take it back.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3, World } from "../../src/core/world";
import { handsBench } from "../../src/hands/bench";
import { sub } from "../../src/hands/math";
import type { TablePort } from "../../src/hands/port";
import { mouseHands, type MouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

const deadline = Math.round(config.game.commitSeconds * config.clock.tickHz);
function gesture(w: World, port: TablePort, mouse: MouseHands, tick: () => void, id: string) {
  let x = 0, y = -.2;
  const bets: number[] = [], grips = new Set<string>();
  const run = (n: number) => {
    for (let i = 0; i < n; ++i) {
      tick();
      if (w.hands.left.holds) grips.add(w.hands.left.holds);
      if (w.hands.right.holds) throw Error("Other hand took " + w.hands.right.holds);
      for (const m of w.hands.moves) if (m.do === "push_stacks") {
        expect(m.stacks).toBe(1);
        bets.push(w.tick - 1);
      }
    }
  };
  const button = (type: "up" | "down" | "cancel") => { mouse.push(w.tick, { type }); run(1); };
  const move = (target: Vec3 | string, n = 1) => {
    const x0 = x, y0 = y;
    for (let i = 1; i <= n; ++i) {
      const p = typeof target === "string" ? port.shape(w, target)!.p : target;
      const [u, v] = mouse.screenOf(p)!, t = i / n, smooth = t * t * (3 - 2 * t);
      x = x0 + (u - x0) * smooth; y = y0 + (v - y0) * smooth;
      mouse.push(w.tick, { type: "move", x, y }); run(1);
    }
  };
  const release = () => {
    button("up");
    for (let i = 0; i < 240 && w.hands.left.holds; ++i) run(1);
    expect(w.hands.left.holds).toBeNull();
    grips.clear();
    return w.tick - 1;
  };
  move(id, 24); run(15); button("down");
  for (let i = 0; i < 240 && w.hands.left.holds !== id; ++i) run(1);
  expect(w.hands.left.holds).toBe(id);
  run(30); move([-.03, config.seat.tableHeightM, .08], 42); run(30);
  return { run, button, move, release, grips, bets };
}

it.each(["retake", "cancel", "pause", "early up", "no click", "late", "hold", "empty tap"])(
  "the first withdrawal tick: %s", action => {
    // The same public fixture as hands.mouse's fumble. This table settles
    // the stack on release, before the very next mouse event.
    const b = handsBench({ seed: 5 }), w = b.world, id = "stack.You.1";
    b.table.setMoney(w, 8);
    w.ui.screen = "seated";
    const mouse = mouseHands(config, b.table.port);
    b.engine.setSource(mouse);
    const d = gesture(w, b.table.port, mouse, b.tick, id);
    if (action === "hold") {
      d.run(deadline + 20);
      expect(w.hands.left.holds).toBe(id);
      expect(d.bets).toEqual([]);
      return;
    }
    const due = d.release() + deadline;
    expect(b.table.port.playerMoney(w).find(m => m.id === id)?.pastLine).toBe(true);
    expect(w.hands.reading.find(m => m.input.do === "push_stacks")?.commitTick).toBe(due);
    if (action === "late") d.run(deadline + 1);
    if (action === "empty tap") d.move([.26, config.seat.tableHeightM, .35]);
    if (action !== "no click") d.button("down");
    if (action === "retake") {
      expect(w.hands.left.holds).toBeNull();
      while (w.tick < due && !w.hands.left.holds) d.run(1);
      expect(w.hands.left.holds).toBe(id);
      expect(w.tick).toBeLessThan(due);
      expect([...d.grips]).toEqual([id]);
      d.move([-.2, config.seat.tableHeightM, .35], 42); d.run(30); d.release();
      d.run(deadline + 60);
      expect(d.bets).toEqual([]);
      expect(b.table.port.playerMoney(w).find(m => m.id === id)?.pastLine).toBe(false);
    } else {
      if (action === "cancel" || action === "pause") {
        d.run(2);
        // Blur cancels the pointer. A hidden tab may queue the lost
        // pointer and its stale up at the same simulation tick.
        if (action === "pause") mouse.push(w.tick, { type: "cancel" });
        else d.button("cancel");
        d.button("up");
      }
      if (action === "early up" || action === "empty tap") d.button("up");
      d.run(deadline + 60);
      expect([...d.grips]).toEqual([]);
      expect(d.bets).toEqual([due]);
      if (action === "cancel" || action === "pause") {
        const { s } = mouse.save() as { s: { left: object } };
        expect(s).toMatchObject({ button: false, looking: false, left: { mode: "free", holds: null } });
        expect(s).not.toHaveProperty("stackReturn");
        expect(s.left).not.toHaveProperty("stackEye");
      }
    }
  },
);

it.each(["air", "card", "settled stack"])("live second press: %s", action => {
  const n = startNight({ preset: "night.first", mode: "live", seed: 96, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world, v = gameViews["room.v1"], id = "stack.You.14";
  const mouse = mouseHands(config, tablePort, {
    aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(v.aim, v.from),
  });
  n.setSource(mouse);
  while (w.tick < 4800 && w.game.pending?.actor !== "You") engine.step(1);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  const d = gesture(w, tablePort, mouse, () => engine.step(1), id);
  d.release();
  expect(tablePort.shape(w, id)?.where).toBe("air");
  expect(tablePort.playerMoney(w).some(m => m.id === id)).toBe(false);
  if (action !== "air") {
    d.run(2);
    expect(tablePort.playerMoney(w).find(m => m.id === id)?.pastLine).toBe(true);
    d.move(action === "card" ? "ranking_card" : id);
  }
  d.button("down");
  expect(w.hands.left.holds).toBeNull();
  d.run(120);
  // The unchanged pointer at release is over the ranking card in the
  // leaned view. Never keep a claim on the money while it is in flight.
  const recovered = action === "settled stack";
  expect([...d.grips]).toEqual([recovered ? id : "ranking_card"]);
  expect(w.hands.left.holds).toBe(recovered ? id : "ranking_card");
  expect(d.bets).toHaveLength(recovered ? 0 : 1);
  expect(w.game.view!.seats.You.dollars).toBe(recovered ? 200 : 190);
}, 60000);

import { expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { clearances } from "../src/hands/bench";
import { dist, sub } from "../src/hands/math";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

it("returns from the felt for a second card without speeding up or delaying the draw", async () => {
  await readTheList();
  const n = startNight({ preset: "night.first", mode: "live", seed: 2, byHands: true, autoplay: false });
  const w = n.engine.world, { aim, from } = gameViews["room.v1"], aspect = 16 / 9;
  const m = mouseHands(config, tablePort, { aspect, ahead: sub(aim, from), fovDegrees: eyesFovDegrees(config, aspect) });
  n.setSource(m);
  const trades: unknown[] = [], swaps: number[] = [];
  const step = (count: number) => {
    for (let i = 0; i < count; i++) {
      n.engine.step(1);
      for (const move of w.hands.moves) if (move.do === "cards_past_line") trades.push([w.tick, move.cards]);
      for (const e of w.game.happenings) {
        if (e.kind === "move_refused") throw Error("refused at " + w.tick);
        if (e.kind === "cards_swapped" && e.seat === "You") swaps.push(e.count);
      }
    }
  };
  const wait = (what: string) => {
    while (w.game.pending?.actor !== "You" || w.game.pending.what !== what) {
      if (w.tick > 6000) throw Error("missed " + what);
      step(1);
    }
  };
  const at = (p: Vec3) => {
    const xy = m.screenOf(p);
    if (!xy || !xy.every(x => Math.abs(x) < 1)) throw Error("off screen");
    m.push(w.tick, { type: "move", x: xy[0], y: xy[1] });
  };
  const button = (type: "down" | "up") => m.push(w.tick, { type });
  const key = (code: string) => {
    for (const down of [true, false]) m.push(w.tick, { type: "key", code, down });
    step(6);
  };
  const take = (p: Vec3) => { at(p); step(32); button("down"); step(110); };
  wait("ante");
  const stack = w.things.list.filter(t => t.kind === "stack" && t.owner === "You" && t.where === "table" && t.data.spot === "pile")
    .sort((a, b) => b.p[1] - a.p[1] || b.p[0] - a.p[0])[0];
  take(stack.p); at([0, .74, .1]); step(135); button("up");
  wait("turn"); key("Space"); wait("draw");
  const ids = () => tablePort.playerCards(w).sort((a, b) => a.place - b.place).map(c => c.id);
  const old = ids(), card = (i: number) => w.things.list.find(t => t.id === old[i])!.p;
  key("Tab"); step(5); key("Tab"); step(5);
  take(card(2)); key("KeyF"); step(70); key("Tab"); button("up"); step(12);
  take(card(0)); at([-.07, .74, .085]); step(60); button("up"); step(18);
  at(card(3)); step(25); button("down");
  let speed = 0, picked = 0;
  for (let i = 0; i < 110; i++) {
    const raw = n.engine.lastInputs!.hands.right.wrist.p, solved = w.hands.right.wrist.p;
    step(1);
    speed = Math.max(speed, 60 * dist(raw, n.engine.lastInputs!.hands.right.wrist.p), 60 * dist(solved, w.hands.right.wrist.p));
    expect(clearances(w).hands).toBeGreaterThan(0);
    expect(w.hands.left.holds).toBe("fan.You");
    if (w.hands.right.holds === old[3]) picked ||= w.tick;
  }
  expect(speed).toBeLessThanOrEqual(2.2);
  expect(picked).toBe(6308);
  at([-.025, .74, .085]); step(60); button("up"); at([0, .74, .1]); step(650);
  expect(trades).toEqual([[6570, [0, 3]]]);
  expect(swaps).toEqual([2]);
  expect(ids()).toEqual(["card.9", old[1], old[2], "card.36", old[4]]);
}, 60_000);

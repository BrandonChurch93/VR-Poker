// Seed 1987 at 1280x720. Replay the visit up to the $20 call, including
// the two discards. The watch variant takes the SAME second ten later,
// with the other hand. Do not aim at recomputed object positions.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { sub } from "../src/hands/math";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { cardId, cardsOf, handOf } from "../src/scenes/table/cards";
import { yawOf } from "../src/scenes/table/kinds";
import { footprintHolds, halfOf, stacksMeet } from "../src/scenes/table/things";
import { readTheList } from "../src/sound/testing/listread";
import visit from "./fixtures/two-tens-mouse.json";

beforeAll(async () => { await readTheList(); });

for (const watch of [false, true]) {
  const side = watch ? "right" : "left";
  const accepted = watch ? 7919 : 7918;
  it("lays the second ten across the edge of the first without an early call: " + side, () => {
    const n = startNight({ preset: "night.first", seed: 1987, mode: "live", byHands: true, autoplay: false });
    const w = n.engine.world, v = gameViews["room.v1"], aspect = 1280 / 720;
    const mouse = mouseHands(config, tablePort, { ahead: sub(v.aim, v.from), aspect, fovDegrees: eyesFovDegrees(config, aspect) });
    n.setSource(mouse);
    const moves: unknown[] = [];
    let i = 0, tookAnte = 0, tookFirst = 0, tookSecond = 0, letGo = 0, settled = 0;
    const first = "stack.You.12", second = "stack.You.13";
    const grabAt = (tick: number) => watch && tick === 7691 ? 7710 : tick;
    while (w.tick < 7990) {
      const t = w.tick;
      if (watch && (t === 7490 || t === 7493)) mouse.push(t, { type: "key", code: "KeyW", down: t === 7490 });
      while (i < visit.length && grabAt(Number(visit[i][0])) === t) {
        const [, type, x, y] = visit[i++];
        if (type === "keydown" || type === "keyup") {
          mouse.push(t, { type: "key", code: String(x), down: type === "keydown" });
        } else {
          mouse.push(t, { type: "move", x: Number(x) / 640 - 1, y: 1 - Number(y) / 360 });
          if (type === "pointerdown") mouse.push(t, { type: "down" });
          else if (type === "pointerup") mouse.push(t, { type: "up" });
          else expect(type).toBe("pointermove");
        }
      }
      n.engine.step(1);
      const k = w.tick, view = w.game.view!;
      const deck = cardsOf(w.things);
      if (deck.length !== 52 || new Set(deck.map(card => card.id)).size !== 52 ||
          deck.some(card => !Number.isInteger(card.data.index) || Number(card.data.index) < 0 ||
            Number(card.data.index) >= 52 || card.id !== cardId(Number(card.data.index)))) {
        throw Error("lost, doubled or mislabelled card at " + k);
      }
      if (w.hands.left.holds === "stack.You.14") tookAnte ||= k;
      if (k < 7490) continue;
      for (const e of w.game.happenings) {
        if (e.kind === "move" && e.seat === "You") moves.push([k, e.move, e.stacks, e.dollars]);
        if (e.kind === "move_refused") moves.push([k, e.kind, e.tried]);
      }
      const a = w.things.list.find(b => b.id === first)!;
      const b = w.things.list.find(b => b.id === second)!;
      const owner = k < accepted ? "You" : null;
      const spot = k < accepted ? "pile" : "pot";
      expect([a.owner, a.data.spot, b.owner, b.data.spot], "ownership at " + k).toEqual([owner, spot, owner, spot]);
      expect(a.heldBy === null || a.heldBy === side, "first ten at " + k).toBe(true);
      expect(b.heldBy === null || b.heldBy === side, "second ten at " + k).toBe(true);
      if (k >= accepted) expect([a.heldBy, b.heldBy], "transfer at " + k).toEqual([null, null]);
      const mine = handOf(w.things, "You");
      expect(mine, "five after the exchange at " + k).toHaveLength(5);
      expect(mine.every(card => card.owner === "You"), "kept cards at " + k).toBe(true);
      if (a.heldBy === side) tookFirst ||= k;
      if (b.heldBy === side) tookSecond ||= k;
      if (tookSecond && !b.heldBy) letGo ||= k;
      if (letGo && b.asleep && b.where === "table" && !b.data.path) settled ||= k;
      expect([view.seats.You.dollars, view.potDollars, view.totalDollars], "balance at " + k)
        .toEqual(k < accepted ? [190, 60, 800] : [170, 80, 800]);
      if (k < 7835) continue;
      // Both centres miss. The outlines meet, so the second stack has
      // to rest ON the first. Check on the way down and after transfer.
      expect(stacksMeet(a.p[0], a.p[2], yawOf(a.q), b.p[0], b.p[2], yawOf(b.q))).toBe(true);
      expect(footprintHolds(a, b.p[0], b.p[2]) || footprintHolds(b, a.p[0], a.p[2])).toBe(false);
      const clearance = b.p[1] - a.p[1] - halfOf(a) - halfOf(b);
      expect(clearance, "penetration at " + k).toBeGreaterThanOrEqual(-1e-9);
      if (k === 7841) {
        expect(b.where).toBe(watch ? "air" : "table");
        if (watch) expect(clearance).toBeGreaterThan(0);
      }
      if (k >= 7842) expect(clearance, "support at " + k).toBeCloseTo(0, 9);
    }
    expect(i).toBe(visit.length);
    expect([tookAnte, tookFirst, tookSecond]).toEqual([4034, watch ? 7551 : 7552, watch ? 7741 : 7719]);
    expect([letGo, settled]).toEqual([7841, watch ? 7847 : 7846]);
    expect(moves).toEqual([[accepted, "call", 2, 20]]);
  }, 180_000);
}

import assert from "node:assert/strict";
import { it } from "vitest";
import type { Vec3 } from "../src/core/world";
import { handsBench } from "../src/hands/bench";
import { mouseHands } from "../src/hands/sources/mouse";

// Switch on either side of contact, while the pickup is still playing.
// Pointer-up is sent to the canvas even after the keyboard changed hands.
for (const side of ["left", "right"] as const) {
  const other = side === "left" ? "right" : "left";
  const code = side === "left" ? "Tab" : "KeyQ";
  for (const contacted of [false, true]) {
    it(code + " during a " + side + " pickup " + (contacted ? "parks only the acquired roll" : "cancels before contact"), () => {
      const { engine, table, world: w, tick, config } = handsBench({ seed: 5 });
      const m = mouseHands(config, table.port);
      const sign = side === "left" ? -1 : 1;
      const roll = table.put(w, "roll", sign * .27, .36, { units: 5 }, "You");
      w.ui.screen = "seated";
      engine.setSource(m);
      let checking = false;
      const step = (count = 1) => {
        for (let i = 0; i < count; i++) {
          tick();
          assert.equal(w.hands[other].holds, null);
          assert.equal(w.hands.moves.length, 0);
          assert.equal(w.hands.presses.length, 0);
          if (checking) {
            assert.equal(w.hands[side].holds, contacted ? roll.id : null, String(w.tick));
            assert.equal(roll.heldBy, contacted ? side : null, String(w.tick));
          }
        }
      };
      const point = (p: Vec3) => {
        const q = m.screenOf(p);
        assert(q && q.every(v => Math.abs(v) <= 1));
        m.push(w.tick, { type: "move", x: q[0], y: q[1] });
      };
      const swap = () => {
        for (const down of [true, false]) m.push(w.tick, { type: "key", code, down });
        step(2);
      };
      if (m.active() !== side) swap();
      point(roll.p); step(30);
      assert.equal(m.active(), side);
      m.push(w.tick, { type: "down" }); step(2);
      if (contacted) for (let i = 0; i < 120 && !roll.heldBy; i++) step();
      assert.equal(roll.heldBy, contacted ? side : null);
      checking = true;
      swap();
      assert.equal(m.active(), other);
      point(roll.p);
      m.push(w.tick, { type: "up" }); step(90);
      const parked = [...roll.p];
      swap();
      assert.equal(m.active(), side);
      point([0, config.seat.tableHeightM, .09]); step(25);
      // A second, unmatched up must neither release nor finish the old reach.
      m.push(w.tick, { type: "up" }); step(45);
      assert.deepEqual(roll.p, parked);
      checking = false;
      point(roll.p); step(20);
      m.push(w.tick, { type: "down" }); step(90);
      assert.equal(roll.heldBy, side);
      point([sign * .18, config.seat.tableHeightM, .31]); step(60);
      m.push(w.tick, { type: "up" }); step(100);
      assert.equal(roll.heldBy, null);
      assert.equal(roll.where, "table");
      assert.notDeepEqual(roll.p, parked);
    });
  }
}

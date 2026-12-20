import assert from "node:assert/strict";
import { it } from "vitest";
import type { Vec3 } from "../src/core/world";
import { handsBench } from "../src/hands/bench";
import { add, dist, sub } from "../src/hands/math";
import { shoulderOf } from "../src/hands/sleeve";
import { mouseHands, pastHisLine } from "../src/hands/sources/mouse";

// His own roll, dragged with the button held: every real move of the pointer names the place on the felt the screen
// shows under it at that move, however far his head has leaned since the move before. Let go 60 ticks after the last
// move at a place 2, 5 or 10 mm inside his line: no move and no press goes to the game and the roll never crosses his
// line. Let go the same way 70 mm across his line: one move goes to the game and the roll rests across his line.
// With no move at all, or one move before his fingers have it: nothing goes to the game (own-side places).
// One summary line a case (LATERROW).
type Aim = { name: string; ux: number; uz: number; marginM: number; across?: true };
const dirs: [string, number, number][] = [["ahead", .11, .994], ["diagonal", .68, .733], ["wide", .96, .28]];
const AIMS: Aim[] = [
  ...[.002, .005, .01].flatMap(marginM => dirs.map(([d, ux, uz]): Aim => ({ name: (marginM * 1000) + " mm inside his line, " + d, ux, uz, marginM }))),
  ...dirs.map(([d, ux, uz]): Aim => ({ name: "ACROSS his line by 70 mm, " + d + "", ux, uz, marginM: -.07, across: true })),
];
const TIMINGS = ["no move", "one move before the grip", "one carry move", "two carry moves", "three carry moves"] as const;
const CARRY: Record<string, number> = { "one carry move": 1, "two carry moves": 2, "three carry moves": 3 };
for (const side of ["left", "right"] as const) {
  const code = side === "left" ? "Tab" : "KeyQ";
  for (const aim of AIMS) for (const timing of TIMINGS) for (const hold of [60]) {
    it(side + " roll, " + aim.name + ", " + timing + ", up " + hold + " ticks on", () => {
      const { engine, table, world: w, tick, config } = handsBench({ seed: 5 });
      const m = mouseHands(config, table.port);
      const sign = side === "left" ? -1 : 1, y = config.seat.tableHeightM;
      const roll = table.put(w, "roll", sign * .27, .36, { units: 5 }, "You");
      w.ui.screen = "seated";
      engine.setSource(m);
      const line = table.port.layout(w).lineRadius;
      const n = Math.hypot(aim.ux, aim.uz), far = line + aim.marginM;
      const to: Vec3 = [sign * aim.ux / n * far, y, aim.uz / n * far];
      assert.equal(pastHisLine(line, to[0], to[2]), !!aim.across);
      const seat: Vec3 = [...w.hands.head.p];
      let moves = 0, presses = 0, past = 0, least = Infinity, reach = 0, offTable = 0;
      const step = (count = 1) => {
        for (let i = 0; i < count; i++) {
          tick();
          moves += w.hands.moves.length; presses += w.hands.presses.length;
          if (pastHisLine(line, roll.p[0], roll.p[2])) past++;
          if (roll.where !== "table") offTable++;
          least = Math.min(least, Math.hypot(roll.p[0], roll.p[2]));
          reach = Math.max(reach, dist(w.hands[side].wrist.p, add(shoulderOf(side, config), sub(w.hands.head.p, seat))));
        }
      };
      const point = (p: Vec3): boolean => {
        const q = m.screenOf(p);
        if (!q || !q.every(v => Math.abs(v) <= 1)) return false;
        m.push(w.tick, { type: "move", x: q[0], y: q[1] });
        return true;
      };
      const grip = () => { for (let i = 0; i < 120 && !roll.heldBy; i++) step(); assert.equal(roll.heldBy, side); };
      if (m.active() !== side) {
        for (const down of [true, false]) m.push(w.tick, { type: "key", code, down });
        step(2);
      }
      const start: Vec3 = [...roll.p];
      assert(point(start)); step(30);
      let seen = true;
      m.push(w.tick, { type: "down" });
      // (a move 5 ticks after the grip comes while the pickup still plays: it is not a carry move)
      const via: Vec3[] = [[sign * .13, y, .23], [sign * .12, y, .22], [sign * .16, y, .2]];
      if (timing === "no move") { step(2); grip(); }
      else if (timing === "one move before the grip") { step(2); seen = point(to); grip(); }
      else {
        step(2); grip(); step(5);
        for (let k = 0; k < CARRY[timing]; k++) { assert(point(via[k])); step(30); }
        seen = point(to);
      }
      step(hold); m.push(w.tick, { type: "up" });
      step(200);
      const r3 = (v: number) => +v.toFixed(4);
      console.log("LATERROW " + JSON.stringify({ side, aim: aim.name, timing, hold, across: !!aim.across, pointerOnScreen: seen, line: r3(line), aimRadius: r3(Math.hypot(to[0], to[2])), moves, presses, ticksPastLine: past, ticksOffTable: offTable, leastRadius: r3(least), maxReachMm: +(reach * 1000).toFixed(3), rest: roll.p.map(r3), restRadius: r3(Math.hypot(roll.p[0], roll.p[2])), heldEnd: roll.heldBy, whereEnd: roll.where, owner: roll.owner }));
      if (aim.across && CARRY[timing]) {
        assert.equal(moves, 1, "one move to the game from a place across his line");
        assert(pastHisLine(line, roll.p[0], roll.p[2]), "the roll rests across his line");
        return;
      }
      if (aim.across) return;
      assert.equal(moves, 0, "moves to the game");
      assert.equal(presses, 0, "presses to the game");
      assert.equal(past, 0, "ticks with the roll past his line");
      assert.equal(roll.heldBy, null);
      assert.equal(roll.where, "table");
      assert.equal(roll.owner, "You");
    });
  }
}

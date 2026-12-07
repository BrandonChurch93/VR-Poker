// NO CALL OF THE TABLE'S FREE PLACE INSIDE A TICK PASSES A MARGIN OR ASKS FOR A FAN (the lead's B1768, 3, Dec 6,
// 2026: "add a row on your branch that no call of the free place inside a tick passes a margin or asks for a fan,
// until those forms meet 2.0 ms"). STATED by the table's builder (1:12 PM MT, Node alone, median of 300, a dealt
// table of 137 things): with three arguments 1.35 to 1.57 ms; with a margin of 10 mm the keys 2.32, a stack 4.78
// and the house card 5.22 ms; the fan with a margin about 3,000 ms.
//
// How it is read. Every call the hands make of the table's free place goes through the port's freePlace
// (src/hands/table-port.ts), which hands the table three things: the world's things, the thing's name and the place.
//   - The port's freePlace is stood in for by itself with a count, and the hands are run: the mouse's hand lays a
//     stack and the keys by his glass and sends the keys past its bound; the made-up player plays hand.whole on
//     seeds 5 and 9 past his bets, his fan in his hand. Every call counted is made inside a tick (the row itself
//     makes none). Each has three arguments and none names the fan.
//   - The mouse's two places that ask (src/hands/sources/mouse.ts) are read: the last stroke asks only for what
//     goes by stroke (goesByStroke: not a fan), and the laying at release gives up for a fan before it asks.
//   - The port's own file is read as text: each call of the table's freePlaceNear there has three arguments, and
//     no other file of src/hands names the table's call.
// A table without the call: the port offers none and no call is counted.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { TablePort } from "../src/hands/port";
import { BOUND, HOVER, goesByStroke } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { FAN_ID } from "../src/scenes/table";
import { readTheList } from "../src/sound/testing/listread";
import { bench, ownThings } from "./hands.mouse-reach.bench";

const seen: { id: string; args: number }[] = [];
const filesOf = (dir: string): string[] => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? filesOf(join(dir, f)) : f.endsWith(".ts") ? [join(dir, f)] : []));

const NIGHT_TICKS = 7100;
/** The row of one call a tick: the made-up player's four seeds and how far each is played, ticks. */
const ONE_SEEDS = [1987, 2, 5, 9];
const ONE_TICKS = 9300;

describe("the hands' calls of the table's free place (the lead's B1768, 3)", () => {
  it(
    "no call made inside a tick passes a margin or asks for the fan: each has three arguments and names a thing that is not the fan",
    { timeout: 600_000 },
    async () => {
      const read = await readTheList();
      console.log(`list read: ${read.said}`);
      const own = tablePort.freePlace;
      const port = tablePort as { freePlace?: TablePort["freePlace"] };
      if (own)
        port.freePlace = (...a: Parameters<NonNullable<TablePort["freePlace"]>>) => {
          seen.push({ id: a[1], args: (a as unknown[]).length });
          return own(...a);
        };
      const was = HOVER.onArm;
      const wasBound = BOUND.on;
      HOVER.onArm = true;
      BOUND.on = true;
      const by: Record<string, number> = {};
      try {
        const feltY = config.seat.tableHeightM;
        const rows: [string, number, number][] = [
          ["stack", 0.2, 0.3],
          ["keys", 0.2, 0.3],
          ["keys", 0, -0.15],
        ];
        for (const [what, px, pz] of rows) {
          const before = seen.length;
          const b = bench("left");
          const id = what === "keys" ? tablePort.all(b.world).find((s) => s.kind === "keys")!.id : ownThings(b)[0]!;
          expect(b.take(id), `${what}: taken`).toBe("left");
          b.mark();
          b.to([px, feltY, pz], 0.0001);
          b.step(90);
          b.mouse.push(b.world.tick, { type: "up" });
          b.step(200);
          by[`the mouse, ${what} to (${px}, ${pz})`] = seen.length - before;
        }
        for (const seed of [5, 9]) {
          const before = seen.length;
          const night = startNight({ preset: "hand.whole", seed });
          night.engine.step(NIGHT_TICKS);
          by[`the made-up player, seed ${seed}`] = seen.length - before;
        }
      } finally {
        HOVER.onArm = was;
        BOUND.on = wasBound;
        if (own) port.freePlace = own;
      }
      // the port's own file, and the other files of the hands
      const files = filesOf("src/hands");
      const calls = [...readFileSync("src/hands/table-port.ts", "utf8").matchAll(/tableFreePlaceNear\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g)].map((m) => m[1]!.split(",").length);
      const others = files.filter((f) => !f.endsWith("table-port.ts") && /\bfreePlaceNear\s*\(/.test(readFileSync(f, "utf8")));
      console.log(`[freeplace-calls] the port ${own ? "offers" : "does not offer"} the free place; calls counted: ${Object.entries(by).map(([k, n]) => `${k}: ${n}`).join("; ")}; calls of the table's in the port's file: ${calls.length}, with ${calls.join(", ")} arguments; other files of src/hands that call it: ${others.length}`);
      if (own) expect(seen.length, "calls counted").toBeGreaterThan(0);
      else expect(seen.length, "calls counted on a table without the call").toBe(0);
      expect(seen.filter((c) => c.args !== 3).map((c) => `${c.id} with ${c.args} arguments`), "calls that pass more than a world, a thing and a place").toEqual([]);
      expect(seen.filter((c) => c.id === FAN_ID).length, "calls that ask for the fan").toBe(0);
      expect(goesByStroke({ kind: "fan" } as Parameters<typeof goesByStroke>[0]), "a fan goes by the last stroke").toBe(false);
      const mouse = readFileSync("src/hands/sources/mouse.ts", "utf8");
      const asks = [...mouse.matchAll(/port\.freePlace\??\.?\(/g)].map((m) => m.index);
      expect(asks.length, "places in the mouse's file that ask the free place").toBe(2);
      const laying = mouse.lastIndexOf("const laidAtFree = ", asks[0]);
      expect(laying >= 0 && /shape\.kind === "fan"\) return null;/.test(mouse.slice(laying, asks[0])), "the laying at release gives up for a fan before it asks").toBe(true);
      expect(/if \(strokes\(world, h\)\) \{/.test(mouse.slice(asks[0], asks[1])), "the second asking stands under the last stroke's own test").toBe(true);
      expect(calls.length, "calls of the table's freePlaceNear in the port's file").toBeGreaterThan(0);
      expect(calls.filter((n) => n !== 3), "calls of the table's freePlaceNear in the port's file that pass a margin").toEqual([]);
      expect(others, "other files of src/hands that call the table's freePlaceNear").toEqual([]);
    },
  );
  // NO TICK MAKES MORE THAN ONE CALL (the lead's B1849, 3, Dec 6, 2026: "2.0 ms binds EACH CALL ... The hands'
  // builder brings the hand to ONE such call a tick (tick 3796 makes two), row first in his own tests: no tick of
  // the four seeds makes more than one."). MEASURED before the mend, a scratch merge with the table's 0e33b7f5: the
  // keys in the mouse's left hand sent to (0.44, 0) made two calls on tick 3796, the laying's and the stroke's.
  // How it is read: the port's freePlace is stood in for by itself with a count that keeps each call's world and
  // tick. The mouse's hand lays and sends as in the row above and sends the keys and a stack to (0.44, 0) too; the
  // made-up player plays hand.whole on seeds 1987, 2, 5 and 9. Each run has its own world, and no tick of a run
  // has more than one call.
  it(
    "no tick makes more than one call of the table's free place: the mouse's hand laying and sending, and the made-up player on seeds 1987, 2, 5 and 9",
    { timeout: 600_000 },
    async () => {
      const read = await readTheList();
      console.log(`list read: ${read.said}`);
      const own = tablePort.freePlace;
      const port = tablePort as { freePlace?: TablePort["freePlace"] };
      const calls: { run: string; tick: number; id: string }[] = [];
      let run = "";
      if (own)
        port.freePlace = (...a: Parameters<NonNullable<TablePort["freePlace"]>>) => {
          calls.push({ run, tick: a[0].tick, id: a[1] });
          return own(...a);
        };
      const was = HOVER.onArm;
      const wasBound = BOUND.on;
      HOVER.onArm = true;
      BOUND.on = true;
      try {
        const feltY = config.seat.tableHeightM;
        const rows: [string, number, number][] = [
          ["stack", 0.2, 0.3],
          ["keys", 0.2, 0.3],
          ["keys", 0, -0.15],
          ["keys", 0.44, 0],
          ["stack", 0.44, 0],
        ];
        for (const [what, px, pz] of rows) {
          run = `the mouse, ${what} to (${px}, ${pz})`;
          const b = bench("left");
          const id = what === "keys" ? tablePort.all(b.world).find((s) => s.kind === "keys")!.id : ownThings(b)[0]!;
          expect(b.take(id), `${what}: taken`).toBe("left");
          b.mark();
          b.to([px, feltY, pz], 0.0001);
          b.step(90);
          b.mouse.push(b.world.tick, { type: "up" });
          b.step(200);
        }
        for (const seed of ONE_SEEDS) {
          run = `the made-up player, seed ${seed}`;
          const night = startNight({ preset: "hand.whole", seed });
          night.engine.step(ONE_TICKS);
        }
      } finally {
        HOVER.onArm = was;
        BOUND.on = wasBound;
        if (own) port.freePlace = own;
      }
      const by = new Map<string, { run: string; tick: number; ids: string[] }>();
      for (const k of calls) {
        const key = `${k.run}|${k.tick}`;
        const row = by.get(key);
        if (row) row.ids.push(k.id);
        else by.set(key, { run: k.run, tick: k.tick, ids: [k.id] });
      }
      const runs = new Map<string, number>();
      for (const k of calls) runs.set(k.run, (runs.get(k.run) ?? 0) + 1);
      const many = [...by.values()].filter((r) => r.ids.length > 1);
      console.log(
        `[freeplace-calls] one call a tick: the port ${own ? "offers" : "does not offer"} the free place; calls by run: ${[...runs].map(([k, n]) => `${k}: ${n}`).join("; ") || "none"}; ticks with a call ${by.size}, with more than one ${many.length}${many.length > 0 ? `: ${many.map((r) => `${r.run} tick ${r.tick} (${r.ids.length}: ${r.ids.join(", ")})`).join("; ")}` : ""}`,
      );
      if (own) expect(calls.length, "calls counted").toBeGreaterThan(0);
      else expect(calls.length, "calls counted on a table without the call").toBe(0);
      expect(
        many.map((r) => `${r.run} tick ${r.tick}: ${r.ids.length} calls`),
        "ticks on which the hands call the table's free place more than once",
      ).toEqual([]);
    },
  );
});

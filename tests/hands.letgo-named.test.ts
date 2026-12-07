// THE LET-GO WITH A NAMED PLACE, THE HANDS' SIDE (the lead's B1908, 2: "the table's let-go takes the place the hand
// names (the free-place answer already given) and brings the thing there on a computed way ... the hand makes its
// stroke at a set speed and asks nothing of the table inside a tick").
//
// The seam, agreed with the table's builder (5:11 PM MT, Dec 6): on the tick a hand lets a thing go by the last
// stroke, world.hands.more[side].sentTo = { id, at: [x, z], tick } (src/hands/state.ts); absent on every other tick
// and on every let-go that is not a stroke. A table that takes a place says so by LET_GO_TAKES_PLACE
// (src/scenes/table), which the port carries as letGoTakesPlace.
//
// `at` IS THE POINTER'S PLACE, BARE (the lead's B1950, 1: "the hand names the pointer's place bare and makes no
// freePlace call; the table's let-go finds the free place"). It was the answer the table's freePlace gave at the
// button's up; that one call took 2.54 to 3.50 ms inside the tick (bar 2.0). So this row reads the place named
// against the pointer's own place, counts the hand's calls of the port's freePlace (bar 0) and prints the table's
// answer for the place named, which the bench asks for itself (tests/hands.mouse-reach.bench.ts, readNamed).
//
// This row reads the hands' side alone, on any tree: the port here is the real table's with letGoTakesPlace said
// true, so on a tree whose table does not yet take a place the thing still falls as before; where it rests is the
// table's row and the rows of tests/hands.mouse-freeplace and tests/hands.mouse-reach-two on a merge. Both flags
// are on, as the mouse's rows set them; the game's flag stays OFF.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { TablePort } from "../src/hands/port";
import { BOUND, HOVER, STROKE } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import * as tableQueries from "../src/scenes/table/queries";
import { readTheList } from "../src/sound/testing/listread";
import { bench, ownThings } from "./hands.mouse-reach.bench";

/** The stroke's set speed, metres a second (src/hands/sources/mouse.ts, STROKE.setSpeed). */
const SET_SPEED = 2.0;
const ROWS: [string, number, number][] = [
  ["stack", 0.44, 0],
  ["keys", 0.44, 0],
  ["keys", 0.3, -0.33],
  ["stack", 0, -0.3],
];

describe("the let-go with a named place, the hands' side (the lead's B1908, 2)", () => {
  it(
    "a stack and the keys sent past the bound on a table that takes a place: the stroke is made at the set speed, the table's play is asked nothing, and on the tick of the let-go the hands' slice names the thing and the pointer's place bare, with no call of the table's free place from the hand (B1950, 1); a thing laid within the reach names no place",
    { timeout: 300_000 },
    async () => {
      const read = await readTheList();
      console.log(`list read: ${read.said}`);
      expect
        .soft(
          (STROKE as { setSpeed?: number }).setSpeed,
          "the stroke's set speed, metres a second",
        )
        .toBe(SET_SPEED);
      const hz = config.clock.tickHz;
      const calls: string[] = [];
      let run = "";
      /** Calls of the port's freePlace in the run (the hand's, and the bench's own where the table has no letGoPlace). */
      let freeCalls = 0;
      const benchAsksThePort =
        typeof (tableQueries as { letGoPlace?: unknown }).letGoPlace !==
        "function";
      const naming: TablePort = {
        ...tablePort,
        letGoTakesPlace: true,
        ...(tablePort.freePlace
          ? {
              freePlace: (
                ...a: Parameters<NonNullable<TablePort["freePlace"]>>
              ) => {
                freeCalls++;
                return tablePort.freePlace!(...a);
              },
            }
          : {}),
        ...(tablePort.restOf
          ? {
              restOf: (...a: Parameters<NonNullable<TablePort["restOf"]>>) => {
                calls.push(`${run}: restOf at tick ${a[0].tick}`);
                return tablePort.restOf!(...a);
              },
            }
          : {}),
        ...(tablePort.letGoAhead
          ? {
              letGoAhead: (
                ...a: Parameters<NonNullable<TablePort["letGoAhead"]>>
              ) => {
                calls.push(`${run}: letGoAhead at tick ${a[0].tick}`);
                return tablePort.letGoAhead!(...a);
              },
            }
          : {}),
      } as TablePort;
      const was = HOVER.onArm;
      const wasBound = BOUND.on;
      HOVER.onArm = true;
      BOUND.on = true;
      try {
        const feltY = config.seat.tableHeightM;
        const sentOf = (b: ReturnType<typeof bench>) =>
          (
            b.world.hands.more.left as {
              sentTo?: { id: string; at: [number, number]; tick: number };
            }
          ).sentTo;
        for (const [what, px, pz] of ROWS) {
          run = `${what} sent to (${px}, ${pz})`;
          freeCalls = 0;
          const b = bench("left", naming);
          const id =
            what === "keys"
              ? tablePort.all(b.world).find((s) => s.kind === "keys")!.id
              : ownThings(b)[0]!;
          expect(b.take(id), `${run}: taken`).toBe("left");
          b.mark();
          b.to([px, feltY, pz], 0.0001);
          const named: { tick: number; id: string; at: [number, number] }[] =
            [];
          let letGoTick = -1;
          const steps: number[] = [];
          let pressSeen = 0;
          let strayTicks = 0;
          const go = (n: number) => {
            for (let i = 0; i < n; i++) {
              const held = b.world.hands.left.holds;
              const before = b.world.hands.left.wrist.p;
              const tick = b.world.tick;
              b.step(1);
              const after = b.world.hands.left.wrist.p;
              steps.push(
                Math.hypot(
                  after[0] - before[0],
                  after[1] - before[1],
                  after[2] - before[2],
                ),
              );
              if (steps.length > STROKE.ticks + 1) steps.shift();
              if (b.world.hands.presses.some((p) => p.startsWith("letgo.to:")))
                pressSeen++;
              const s = sentOf(b);
              const gone = held === id && b.world.hands.left.holds === null;
              if (gone) letGoTick = tick;
              if (s && s.tick === tick && gone)
                named.push({ tick, id: s.id, at: s.at });
              else if (s) strayTicks++;
              if (gone) {
                // the stroke's own steps: the last STROKE.ticks + 1 steps of the wrist before and on the let-go
                const strokeSteps = steps.map((d) => d * 1000);
                const want = (SET_SPEED / hz) * 1000;
                console.log(
                  `${run}: let go at tick ${tick}; the wrist's last ${strokeSteps.length} steps, mm: ${strokeSteps.map((d) => d.toFixed(2)).join(", ")} (a step at the set speed: ${want.toFixed(2)})`,
                );
                for (const d of strokeSteps)
                  expect
                    .soft(
                      Math.abs(d - want),
                      `${run}: a step of the stroke, off the set speed's step, mm`,
                    )
                    .toBeLessThanOrEqual(0.05);
              }
            }
          };
          go(90);
          b.mouse.push(b.world.tick, { type: "up" });
          go(200);
          const ans = b.answer(id);
          console.log(
            `${run}: the table's answer ${ans ? `(${ans.map((v) => v.toFixed(4)).join(", ")})` : "none"}; named on the let-go's tick: ${named.map((n) => `tick ${n.tick} ${n.id} (${n.at.map((v) => v.toFixed(4)).join(", ")})`).join("; ") || "nothing"}; ticks with a place named at any other time: ${strayTicks}; ticks on which the press was left in world.hands.presses: ${pressSeen}`,
          );
          expect
            .soft(letGoTick, `${run}: the tick of the let-go`)
            .toBeGreaterThan(0);
          expect
            .soft(named.length, `${run}: let-goes that name a place`)
            .toBe(1);
          expect.soft(named[0]?.id, `${run}: the thing named`).toBe(id);
          // (a tree whose table has no freePlace gives no answer: the place named is then the pointer's own)
          if (tablePort.freePlace)
            expect.soft(ans, `${run}: the table gave an answer`).not.toBeNull();
          if (named[0])
            expect
              .soft(
                Math.hypot(named[0].at[0] - px, named[0].at[1] - pz) * 1000,
                `${run}: the place named, off the pointer's place, mm`,
              )
              .toBeLessThanOrEqual(0.001);
          const handCalls = freeCalls - (benchAsksThePort ? named.length : 0);
          console.log(
            `${run}: calls of the port's freePlace from the hand ${handCalls}; the table's answer lies ${ans ? (Math.hypot(ans[0] - px, ans[1] - pz) * 1000).toFixed(1) : "?"} mm from the place named`,
          );
          expect
            .soft(
              handCalls,
              `${run}: calls of the port's freePlace from the hand (B1950, 1)`,
            )
            .toBe(0);
          expect
            .soft(
              strayTicks,
              `${run}: ticks with a place named at any other time`,
            )
            .toBe(0);
          expect
            .soft(
              pressSeen,
              `${run}: ticks on which the press is left for other systems`,
            )
            .toBe(0);
        }
        // A THING LAID WITHIN THE REACH NAMES NO PLACE
        run = "a stack laid at (0.1, 0.3), within the reach";
        const b = bench("left", naming);
        const id = ownThings(b)[0]!;
        expect(b.take(id), `${run}: taken`).toBe("left");
        b.to([0.1, feltY, 0.3], 0.0001);
        let namedTicks = 0;
        let gone = false;
        const go = (n: number) => {
          for (let i = 0; i < n; i++) {
            b.step(1);
            if (b.world.hands.left.holds === null) gone = true;
            if (
              (b.world.hands.more.left as { sentTo?: unknown }).sentTo !==
              undefined
            )
              namedTicks++;
          }
        };
        go(90);
        b.mouse.push(b.world.tick, { type: "up" });
        go(200);
        console.log(
          `${run}: let go ${gone}; ticks with a place named: ${namedTicks}`,
        );
        expect.soft(gone, `${run}: let go`).toBe(true);
        expect.soft(namedTicks, `${run}: ticks with a place named`).toBe(0);
      } finally {
        HOVER.onArm = was;
        BOUND.on = wasBound;
      }
      console.log(
        `calls of the table's play inside a tick: ${calls.length}${calls.length ? ` (the first: ${calls[0]})` : ""}`,
      );
      expect
        .soft(calls.length, "calls of the table's play (restOf, letGoAhead)")
        .toBe(0);
    },
  );
  it(
    "the made-up player on seeds 1987, 2, 5 and 9, the bound's flag on, on a table that takes a place: his last stroke asks the table's play nothing, is made at the set speed, and names the thing and its place on the tick he lets it go",
    { timeout: 300_000 },
    async () => {
      const read = await readTheList();
      console.log(`list read: ${read.said}`);
      const hz = config.clock.tickHz;
      // the night's own port is the table's: it is made to say it takes a place for this row, and put back after
      const port = tablePort as TablePort;
      const ownRest = port.restOf;
      const ownAhead = port.letGoAhead;
      const ownTakes = port.letGoTakesPlace;
      const calls: string[] = [];
      let run = "";
      const wasBound = BOUND.on;
      BOUND.on = true;
      port.letGoTakesPlace = true;
      if (ownRest)
        port.restOf = (...a: Parameters<NonNullable<TablePort["restOf"]>>) => {
          calls.push(`${run}: restOf at tick ${a[0].tick}`);
          return ownRest(...a);
        };
      if (ownAhead)
        port.letGoAhead = (
          ...a: Parameters<NonNullable<TablePort["letGoAhead"]>>
        ) => {
          calls.push(`${run}: letGoAhead at tick ${a[0].tick}`);
          return ownAhead(...a);
        };
      try {
        for (const seed of [1987, 2, 5, 9]) {
          run = `the made-up player, seed ${seed}`;
          const night = startNight({ preset: "hand.whole", seed });
          const w = night.engine.world;
          const last: Record<"left" | "right", number[][]> = {
            left: [],
            right: [],
          };
          const said: string[] = [];
          let named = 0;
          let offSpeed = 0;
          let stillHeld = 0;
          let pressSeen = 0;
          for (let i = 0; i < 9300; i++) {
            // (the tick the engine steps is the world's tick as the step begins: src/core/engine.ts)
            const tick = w.tick;
            night.engine.step(1);
            if (w.hands.presses.some((n) => n.startsWith("letgo.to:")))
              pressSeen++;
            for (const side of ["left", "right"] as const) {
              const p = w.hands[side].wrist.p;
              last[side].push([p[0], p[1], p[2]]);
              if (last[side].length > 6) last[side].shift();
              const to = (
                w.hands.more[side] as {
                  sentTo?: { id: string; at: [number, number]; tick: number };
                }
              ).sentTo;
              if (!to) continue;
              named++;
              if (w.hands[side].holds !== null || to.tick !== tick) stillHeld++;
              const L = last[side];
              const steps = L.slice(1).map(
                (q, k) =>
                  Math.hypot(q[0] - L[k][0], q[1] - L[k][1], q[2] - L[k][2]) *
                  1000,
              );
              if (
                steps.some((d) => Math.abs(d - (SET_SPEED / hz) * 1000) > 0.01)
              )
                offSpeed++;
              said.push(
                `tick ${to.tick} ${side} ${to.id} to (${to.at[0].toFixed(4)}, ${to.at[1].toFixed(4)}), the wrist's last 5 steps, mm: ${steps.map((d) => d.toFixed(2)).join(", ")}`,
              );
            }
          }
          console.log(
            `${run}: let-goes that name a place: ${named}${named ? `: ${said.join("; ")}` : ""}; of them with a step off the set speed: ${offSpeed}; with the thing still held or another tick named: ${stillHeld}; ticks on which the press was left in world.hands.presses: ${pressSeen}`,
          );
          expect
            .soft(named, `${run}: let-goes that name a place`)
            .toBeGreaterThan(0);
          expect
            .soft(
              offSpeed,
              `${run}: named let-goes with a step off the set speed`,
            )
            .toBe(0);
          expect
            .soft(
              stillHeld,
              `${run}: named let-goes with the thing still held or another tick named`,
            )
            .toBe(0);
          expect
            .soft(
              pressSeen,
              `${run}: ticks on which the press is left for other systems`,
            )
            .toBe(0);
        }
      } finally {
        BOUND.on = wasBound;
        if (ownTakes === undefined) delete port.letGoTakesPlace;
        else port.letGoTakesPlace = ownTakes;
        if (ownRest) port.restOf = ownRest;
        if (ownAhead) port.letGoAhead = ownAhead;
      }
      console.log(
        `the made-up player: calls of the table's play inside a tick: ${calls.length}${calls.length ? ` (the first: ${calls[0]})` : ""}`,
      );
      expect
        .soft(
          calls.length,
          "the made-up player: calls of the table's play (restOf, letGoAhead)",
        )
        .toBe(0);
    },
  );
});

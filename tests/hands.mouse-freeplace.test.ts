// A THING LAID DOWN WHERE ANOTHER STANDS IS LAID AT THE NEAREST FREE PLACE BESIDE IT (the lead's B1545, 3: "A thing
// laid down where another stands is laid at the nearest free place beside it, and the standing thing moves 0 mm: the
// keys sent to (0.2, 0.3) come to lie clear of the glass by 5 mm or more and the glass stays where it stood.").
//
// THE LINE BETWEEN THE TWO BUILDERS (agreed with the table's builder, 7:58 AM MT, Dec 6, 2026). The hands': the hand
// asks at release and lays the thing at the answer; the hand does not come away across a standing thing. The
// table's: where a thing may lie, and that it stays there, by its call freePlaceNear(things, id, at).
//
// THE CALL ASKED. Where this tree's table has its call (freePlaceNear, the table's 5014ca3f and after) the port given
// to the mouse asks the table itself, and the rows read the real table: the hands' side and the table's together.
// Where it has not (the hands' own line of commits before a merge), the port is the real table's port with a
// STAND-IN for that one call (standIn, below): the asked place itself where no thing that stands is nearer than
// CLEAR_M by the two radii, else the place pushed straight out of each such thing. The stand-in is not the table's
// rule and proves the hands' side only. The line printed for each row says which was asked.
// (MEASURED: the stand-in's answers are not free places by the table of 3b5b7123, which lays a thing let go by its
// own rule: there a stack laid at the stand-in's answer for (0.2, 0.3) lay 49.2 mm from it.)
//
// MEASURED before the hand asked (the hands' 4fc65bc2, this tree's table, seed 2, the bound on, the left hand): a
// stack laid at (0.2, 0.3), 47 mm from his glass's axis, moved the glass 7.00 mm; a stack laid at (0.3, 0.2),
// 28 mm from the whiskey bottle's axis, moved the bottle 6.0 mm.
import { afterEach, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Vec3, World } from "../src/core/world";
import { dist } from "../src/hands/math";
import type { TablePort } from "../src/hands/port";
import { BOUND, HOVER } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";
import { LONG, bench, hz, ownThings } from "./hands.mouse-reach.bench";

/** The top step of a wrist's reach (2.2 m/s), mm a tick. */
const REACH_STEP_MM = (2.2 / hz) * 1000;
/** The stroke's own bar, as in the far place's rows (tests/hands.mouse-reach-two.test.ts), mm a tick. */
const STROKE_STEP_MM = 55;
/** The ruling's own bar: the laid thing lies clear of the standing thing by this or more, metres. */
const CLEAR_M = 0.005;
/** A thing that stands (a glass, the bottle, the lighter): taller over the felt than this, metres. */
const STANDS_M = 0.06;

const standing = (world: Readonly<World>, but: string) =>
  tablePort
    .all(world)
    .filter(
      (o) =>
        o.id !== but &&
        o.where === "table" &&
        o.p[1] + o.halfHeight - config.seat.tableHeightM > STANDS_M,
    );

describe("a thing laid by the mouse where another stands (the lead's B1545, 3)", () => {
  const was = HOVER.onArm;
  const wasBound = BOUND.on;
  afterEach(() => {
    HOVER.onArm = was;
    BOUND.on = wasBound;
  });

  it(
    "the hand asks the table's free place at release and lays the thing there: it lies within 1 mm of the answer, 5 mm or more clear of what stands, and no standing thing moves",
    async () => {
      const read = await readTheList();
      console.log(`list read: ${read.said}`);
      HOVER.onArm = true;
      BOUND.on = true;
      const feltY = config.seat.tableHeightM;
      const rows: [string, number, number, string][] = [
        ["stack", 0.2, 0.3, "glass.You"],
        ["keys", 0.2, 0.3, "glass.You"],
        ["stack", 0.3, 0.2, "whiskey_bottle"],
        ["keys", 0.3, 0.2, "whiskey_bottle"],
        // past the bound, sent by the last stroke (the lead's B1603, 5: read from the table's answer). No thing
        // stands by (0, -0.15); (0.44, 0) is a man's place on the table of 3b5b7123 and after (his roll 25 mm from
        // it, five of his stacks 86 to 100 mm from it).
        ["keys", 0, -0.15, ""],
        ["keys", 0.44, 0, ""],
        ["stack", 0.44, 0, ""],
      ];
      for (const [what, px, pz, by] of rows) {
        const asked: {
          id: string;
          at: [number, number];
          gave: [number, number];
        }[] = [];
        const standIn: TablePort = {
          ...tablePort,
          freePlace: (world, id, at) => {
            if (tablePort.freePlace) {
              const g = tablePort.freePlace(world, id, at);
              if (g) asked.push({ id, at: [at[0], at[1]], gave: g });
              return g;
            }
            const me = tablePort.shape(world, id)!;
            let p: [number, number] = [at[0], at[1]];
            for (let pass = 0; pass < 8; pass++) {
              let moved = false;
              for (const o of standing(world, id)) {
                const need = o.radius + me.radius + CLEAR_M + 0.0005;
                const d = Math.hypot(p[0] - o.p[0], p[1] - o.p[2]);
                if (d >= need) continue;
                const u =
                  d > 1e-9
                    ? [(p[0] - o.p[0]) / d, (p[1] - o.p[2]) / d]
                    : [0, 1];
                p = [o.p[0] + u[0] * need, o.p[2] + u[1] * need];
                moved = true;
              }
              if (!moved) break;
            }
            asked.push({ id, at: [at[0], at[1]], gave: p });
            return p;
          },
        };
        const b = bench("left", standIn);
        const id =
          what === "keys"
            ? tablePort.all(b.world).find((s) => s.kind === "keys")!.id
            : ownThings(b)[0];
        const say = `${id} in the left hand, ${by ? `laid at (${px}, ${pz}) by ${by}` : `sent to (${px}, ${pz})`}`;
        expect(b.take(id), `${say}: taken`).toBe("left");
        b.mark();
        const stood = new Map(
          standing(b.world, id).map((o) => [o.id, [...o.p] as Vec3]),
        );
        if (by) expect(stood.has(by), `${say}: ${by} stands`).toBe(true);
        expect(
          b.to([px, feltY, pz], 0.0001),
          `${say}: the place is in the frame`,
        ).toBe(true);
        b.step(90);
        expect(b.holder(id), `${say}: held`).toBe("left");
        b.mouse.push(b.world.tick, { type: "up" });
        // where the thing first lies still in no hand (the keys go home when the commit's seconds end)
        let rest: Vec3 | null = null;
        let was = [...tablePort.shape(b.world, id)!.p] as Vec3;
        let still = 0;
        // ON THE WAY NO TICK PUTS THE THING INSIDE A STANDING THING (the lead's B1603, 3). Inside: seen from above its
        // circle over the standing thing's, and its underside lower than that thing's top; how deep, by the two
        // radii. Read on every tick from the button's up. A thing HELD at a pointer's place that is itself inside a
        // standing thing is inside before its way begins (MEASURED: the stack held at (0.3, 0.2) is 49.30 mm inside
        // the whiskey bottle's outline at the button's up; that is the carry's, NOT HELD here and printed): the bar
        // read here is that on no tick of the way it is deeper inside than on the tick before.
        const deepIn = (): { mm: number; what: string } => {
          const at = tablePort.shape(b.world, id)!;
          let mm = 0;
          let what = "";
          for (const o of standing(b.world, id)) {
            const deep =
              (o.radius +
                at.radius -
                Math.hypot(at.p[0] - o.p[0], at.p[2] - o.p[2])) *
              1000;
            if (
              deep > mm &&
              at.p[1] - at.halfHeight < o.p[1] + o.halfHeight - 1e-6
            ) {
              mm = deep;
              what = o.id;
            }
          }
          return { mm, what };
        };
        const insideAtUp = deepIn();
        let insideWas = insideAtUp.mm;
        let insideTicks = 0;
        let insideMost = insideAtUp.mm;
        let insideWhat = insideAtUp.what;
        let deeperTicks = 0;
        const every = new Map(
          tablePort
            .all(b.world)
            .filter((o) => o.id !== id && o.where === "table")
            .map((o) => [o.id, [...o.p] as Vec3]),
        );
        for (let i = 0; i < 200; i++) {
          b.step(1);
          const now = [...tablePort.shape(b.world, id)!.p] as Vec3;
          const inside = deepIn();
          if (inside.mm > 0) insideTicks++;
          if (inside.mm > insideWas + 1e-6) deeperTicks++;
          if (inside.mm > insideMost) {
            insideMost = inside.mm;
            insideWhat = inside.what;
          }
          insideWas = inside.mm;
          still =
            b.holder(id) === null && dist(now, was) < 1e-9 ? still + 1 : 0;
          was = now;
          if (rest === null && still === 3) rest = now;
        }
        expect(b.holder(id), `${say}: let go`).toBeNull();
        expect(rest, `${say}: it came to lie still`).not.toBeNull();
        expect(
          asked.length,
          `${say}: the hand asked the table's free place`,
        ).toBeGreaterThan(0);
        const last = asked[asked.length - 1];
        expect(last.id, `${say}: asked for the thing it holds`).toBe(id);
        const askedOff = Math.hypot(last.at[0] - px, last.at[1] - pz) * 1000;
        const off =
          Math.hypot(rest![0] - last.gave[0], rest![2] - last.gave[1]) * 1000;
        const me = tablePort.shape(b.world, id)!;
        let gap = Infinity;
        let movedMost = 0;
        let movedWhat = "";
        for (const o of standing(b.world, id)) {
          gap = Math.min(
            gap,
            (Math.hypot(rest![0] - o.p[0], rest![2] - o.p[2]) -
              o.radius -
              me.radius) *
              1000,
          );
          const m = stood.has(o.id) ? dist(o.p, stood.get(o.id)!) * 1000 : 0;
          if (m > movedMost) {
            movedMost = m;
            movedWhat = o.id;
          }
        }
        // every other thing on the table, of any kind: the one moved most, and the nearest to where the thing lies
        let anyMost = 0;
        let anyWhat = "";
        let nearGap = Infinity;
        let nearWhat = "";
        let nearMoved = 0;
        for (const o of tablePort.all(b.world)) {
          if (o.id === id || !every.has(o.id) || o.where !== "table") continue;
          const m = dist(o.p, every.get(o.id)!) * 1000;
          if (m > anyMost) {
            anyMost = m;
            anyWhat = o.id;
          }
          const g =
            (Math.hypot(rest![0] - o.p[0], rest![2] - o.p[2]) -
              o.radius -
              me.radius) *
            1000;
          if (g < nearGap) {
            nearGap = g;
            nearWhat = o.id;
            nearMoved = m;
          }
        }
        const answerOff =
          Math.hypot(last.gave[0] - last.at[0], last.gave[1] - last.at[1]) *
          1000;
        const big = b.bigStep();
        console.log(
          `${say} (${tablePort.freePlace ? "the table's own call" : "the stand-in"}): asked ${asked.length} times, the last ${askedOff.toFixed(1)} mm from the pointer's place, answered (${last.gave.map((v) => v.toFixed(4)).join(", ")}), ${answerOff.toFixed(2)} mm from the asked place; first still at (${rest!.map((v) => v.toFixed(4)).join(", ")}), ${off.toFixed(2)} mm from the answer, ${gap.toFixed(2)} mm clear of the nearest standing thing; the standing thing moved most ${movedMost.toFixed(3)} mm ${movedWhat}; his glass ${b.glassPushedMm().toFixed(2)} mm; the largest step of a wrist ${big.mm.toFixed(2)} mm, of the stroke ${b.strokeStep().toFixed(2)} mm; inside a standing thing at the button's up ${insideAtUp.mm.toFixed(2)} mm ${insideAtUp.what}, then on ${insideTicks} ticks, deepest ${insideMost.toFixed(2)} mm ${insideWhat}, deeper than the tick before on ${deeperTicks} ticks; nearest other thing of any kind ${nearWhat}, ${nearGap.toFixed(2)} mm by the two radii, moved ${nearMoved.toFixed(3)} mm; any other thing moved most ${anyMost.toFixed(3)} mm ${anyWhat}`,
        );
        expect(
          askedOff,
          `${say}: the place asked, from the pointer's place, mm`,
        ).toBeLessThanOrEqual(10);
        // (a thing laid: 1 mm; a thing sent by the stroke: the far place's own bar, 10 mm, from the table's answer)
        expect(
          off,
          `${say}: how far from the answer it lies, mm`,
        ).toBeLessThanOrEqual(by ? 1 : 10);
        expect(
          deeperTicks,
          `${say}: ticks of the way on which it was deeper inside a standing thing than the tick before (deepest ${insideMost.toFixed(2)} mm, ${insideWhat})`,
        ).toBe(0);
        expect(
          gap,
          `${say}: clear of the nearest standing thing, mm`,
        ).toBeGreaterThanOrEqual(CLEAR_M * 1000);
        expect(
          movedMost,
          `${say}: a standing thing moved (${movedWhat}), mm`,
        ).toBe(0);
        expect(
          b.glassPushedMm(),
          `${say}: his glass moved with no hand closed on it, mm`,
        ).toBe(0);
        expect(
          big.mm,
          `${say}: the largest step of a wrist, mm (the ${big.side} wrist at tick ${big.tick}, in it ${big.holds})`,
        ).toBeLessThanOrEqual(REACH_STEP_MM + 0.01);
        expect(
          b.strokeStep(),
          `${say}: the largest step of a wrist in the last stroke, mm`,
        ).toBeLessThanOrEqual(STROKE_STEP_MM);
      }
    },
    LONG,
  );
});

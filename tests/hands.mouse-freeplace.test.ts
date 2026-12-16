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
import type { InputSource, Vec3, World } from "../src/core/world";
import { dist } from "../src/hands/math";
import type { TablePort } from "../src/hands/port";
import { BOUND, HOVER } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { cardsAt } from "../src/scenes/table/cards";
import { ROWS } from "../src/scenes/table/layout";
import * as tableQueries from "../src/scenes/table/queries";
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
        // THE CARRY TOO (the lead's B1649, 2: "a held stack stands 49.48 mm inside the bottle's outline for 6
        // ticks"): read on every tick from the pointer's move to the button's up.
        let carryTicks = 0;
        let carryMost = 0;
        let carryWhat = "";
        const carried = () => {
          const inside = deepIn();
          if (inside.mm > 0) carryTicks++;
          if (inside.mm > carryMost) {
            carryMost = inside.mm;
            carryWhat = inside.what;
          }
        };
        expect(
          b.to([px, feltY, pz], 0.0001),
          `${say}: the place is in the frame`,
        ).toBe(true);
        carried();
        for (let i = 0; i < 90; i++) {
          b.step(1);
          carried();
        }
        expect(b.holder(id), `${say}: held`).toBe("left");
        b.mouse.push(b.world.tick, { type: "up" });
        // where the thing first lies still in no hand (the keys go home when the commit's seconds end)
        let rest: Vec3 | null = null;
        let was = [...tablePort.shape(b.world, id)!.p] as Vec3;
        let still = 0;
        const insideAtUp = deepIn();
        let insideWas = insideAtUp.mm;
        let insideTicks = 0;
        let insideMost = insideAtUp.mm;
        let insideWhat = insideAtUp.what;
        let deeperTicks = 0;
        // the place the hands' slice names on the tick of a let-go by the stroke (more[side].sentTo; B1908, 2)
        let named: { id: string; at: [number, number] } | null = null;
        const every = new Map(
          tablePort
            .all(b.world)
            .filter((o) => o.id !== id && o.where === "table")
            .map((o) => [o.id, [...o.p] as Vec3]),
        );
        for (let i = 0; i < 200; i++) {
          b.step(1);
          const sentTo = (
            b.world.hands.more.left as {
              sentTo?: { id: string; at: [number, number] } | null;
            }
          ).sentTo;
          if (sentTo && named === null)
            named = { id: sentTo.id, at: [sentTo.at[0], sentTo.at[1]] };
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
        // WHO ASKS (the lead's B1950, 1: "the hand names the pointer's place bare and makes no freePlace call; the
        // table's let-go finds the free place"; B1979, 2: "a laying inside the bound keeps asking the table once on
        // its tick"). On a table whose let-go takes the place the hand names, a thing that went by the stroke was
        // asked for by nobody inside the tick: the hand named a place, and the answer this row reads is the bench's
        // own asking of the table on that tick (tests/hands.mouse-reach.bench.ts, readNamed: the table's letGoPlace
        // where it has one, and then no call of the port's freePlace is the bench's). Every other thing is laid by
        // the hand, which asks the table as before. A thing let go in neither way (thrown, no place named and no
        // place asked) meets neither and fails here.
        const sentBare = tablePort.letGoTakesPlace === true && named !== null;
        const benchAsks =
          sentBare &&
          typeof (tableQueries as { letGoPlace?: unknown }).letGoPlace !==
            "function"
            ? 1
            : 0;
        const handAsked = asked.length - benchAsks;
        if (sentBare) {
          expect(
            handAsked,
            `${say}: sent by the stroke with a place named: calls of the table's free place from the hand (B1950, 1)`,
          ).toBe(0);
          expect(named!.id, `${say}: the thing named`).toBe(id);
          const gave = b.answer(id);
          expect(
            gave,
            `${say}: the table's answer for the place named`,
          ).not.toBeNull();
          asked.push({ id, at: named!.at, gave: gave! });
        } else
          expect(
            handAsked,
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
        // THE RULE THAT SENT IT HOME, IF ONE DID (the lead's B1865, 2: "the let-go's result carries the name of the
        // rule that sends a thing home and the row prints it"; the table's 40811bae: data.letGoRule, kept from the
        // tick a way takes the thing until its next let-go). Read 200 ticks after the button's up; "none" on a
        // table that does not say, or where no way took it.
        const ruleRead = b.world.things.list.find((t) => t.id === id)?.data
          .letGoRule;
        const rule = typeof ruleRead === "string" ? ruleRead : "none";
        const big = b.bigStep();
        console.log(
          `${say}: the table's rule that sent it on by a way: ${rule}`,
        );
        console.log(
          `${say} (${tablePort.freePlace ? "the table's own call" : "the stand-in"}): ${sentBare ? `sent by the stroke, the pointer's place named bare, the hand asked ${handAsked} times, the table asked by the bench at the place named` : `laid, the hand asked ${handAsked} times, the last`} ${askedOff.toFixed(1)} mm from the pointer's place, answered (${last.gave.map((v) => v.toFixed(4)).join(", ")}), ${answerOff.toFixed(2)} mm from the asked place; first still at (${rest!.map((v) => v.toFixed(4)).join(", ")}), ${off.toFixed(2)} mm from the answer, ${gap.toFixed(2)} mm clear of the nearest standing thing; the standing thing moved most ${movedMost.toFixed(3)} mm ${movedWhat}; his glass ${b.glassPushedMm().toFixed(2)} mm; the largest step of a wrist ${big.mm.toFixed(2)} mm, of the stroke ${b.strokeStep().toFixed(2)} mm; inside a standing thing at the button's up ${insideAtUp.mm.toFixed(2)} mm ${insideAtUp.what}, then on ${insideTicks} ticks, deepest ${insideMost.toFixed(2)} mm ${insideWhat}, deeper than the tick before on ${deeperTicks} ticks; nearest other thing of any kind ${nearWhat}, ${nearGap.toFixed(2)} mm by the two radii, moved ${nearMoved.toFixed(3)} mm; any other thing moved most ${anyMost.toFixed(3)} mm ${anyWhat}`,
        );
        // (each row's bars are read softly, so every row is played and printed and each bar not met is said)
        // A CHEAPER ASK ON THE HANDS' SIDE, MEASURED Dec 6, 2026 on a merge with the table's 0e33b7f5 and NOT KEPT: the
        // hand read the room about the sent thing itself (10 mm from every thing that stands and every stack, by the
        // port's shapes) and asked the table from the nearest place with that room, 3 arguments, one call. The keys
        // sent to (0.44, 0) were then asked 80.0 mm from the pointer's place and a stack 115.0 mm (the bar below:
        // 10 mm), and the table answered the keys the same place again, (0.3789, -0.0007), 123.00 mm from the place
        // asked: they ended at home, 794.64 mm from it. So the two bars below bind the table's answer to the
        // pointer's own place; a place asked elsewhere by the hand meets neither.
        expect
          .soft(
            askedOff,
            `${say}: the place asked, from the pointer's place, mm`,
          )
          .toBeLessThanOrEqual(10);
        // (a thing laid: 1 mm; a thing sent by the stroke: the far place's own bar, 10 mm, from the table's answer)
        expect
          .soft(
            off,
            `${say}: how far from the answer it lies, mm (the table's rule that sent it on: ${rule})`,
          )
          .toBeLessThanOrEqual(by ? 1 : 10);
        expect
          .soft(
            deeperTicks,
            `${say}: ticks of the way on which it was deeper inside a standing thing than the tick before (deepest ${insideMost.toFixed(2)} mm, ${insideWhat})`,
          )
          .toBe(0);
        expect
          .soft(
            carryTicks,
            `${say}: ticks of the carry on which the held thing was inside a standing thing (deepest ${carryMost.toFixed(2)} mm, ${carryWhat})`,
          )
          .toBe(0);
        expect
          .soft(
            insideTicks,
            `${say}: ticks from the button's up on which it was inside a standing thing (deepest ${insideMost.toFixed(2)} mm, ${insideWhat})`,
          )
          .toBe(0);
        expect
          .soft(gap, `${say}: clear of the nearest standing thing, mm`)
          .toBeGreaterThanOrEqual(CLEAR_M * 1000);
        expect
          .soft(movedMost, `${say}: a standing thing moved (${movedWhat}), mm`)
          .toBe(0);
        expect
          .soft(
            b.glassPushedMm(),
            `${say}: his glass moved with no hand closed on it, mm`,
          )
          .toBe(0);
        expect
          .soft(
            big.mm,
            `${say}: the largest step of a wrist, mm (the ${big.side} wrist at tick ${big.tick}, in it ${big.holds})`,
          )
          .toBeLessThanOrEqual(REACH_STEP_MM + 0.01);
        expect
          .soft(
            b.strokeStep(),
            `${say}: the largest step of a wrist in the last stroke, mm`,
          )
          .toBeLessThanOrEqual(STROKE_STEP_MM);
      }
    },
    LONG,
  );

  it(
    "a glass let go over his row is laid outside it, and the fan then lies in its row 0.0 mm from its place (the lead's B1603, 4)",
    async () => {
      const read = await readTheList();
      console.log(`list read: ${read.said}`);
      HOVER.onArm = true;
      BOUND.on = true;
      const feltY = config.seat.tableHeightM;
      // the night goes on from his ante to his turn, his five cards dealt into his row by the game
      const dealt = (b: ReturnType<typeof bench>) => {
        const pressed: string[] = [];
        const source: InputSource = {
          name: b.mouse.name,
          at: (tick, w) => {
            const from = b.mouse.at(tick, w);
            return pressed.length
              ? { ...from, presses: [...from.presses, ...pressed.splice(0)] }
              : from;
          },
        };
        b.engine.setSource(source);
        pressed.push(
          `move:${JSON.stringify({ do: "push_stacks", stacks: config.game.anteStacks })}`,
        );
        for (
          let i = 0;
          i < 400 &&
          !(
            b.world.game.pending?.actor === "You" &&
            b.world.game.pending.what === "turn"
          );
          i++
        )
          b.step(30);
        expect(b.world.game.pending?.what).toBe("turn");
        return cardsAt(b.world.things, "row", "You").map(
          (t) => [...t.p] as Vec3,
        );
      };
      // THE FAN'S PLACE: his row on the same night with no hand's doing before the deal
      const plain = dealt(bench("right"));
      expect(plain.length).toBe(5);
      // the row's outline: the five cards as they lie (0.0635 m by 0.089 m each, src/scenes/table/kinds.ts)
      const x0 = Math.min(...plain.map((c) => c[0])) - 0.0635 / 2;
      const x1 = Math.max(...plain.map((c) => c[0])) + 0.0635 / 2;
      const z0 = Math.min(...plain.map((c) => c[2])) - 0.089 / 2;
      const z1 = Math.max(...plain.map((c) => c[2])) + 0.089 / 2;
      const asked: {
        id: string;
        at: [number, number];
        gave: [number, number] | null;
      }[] = [];
      const port: TablePort = tablePort.freePlace
        ? {
            ...tablePort,
            freePlace: (world, id, at) => {
              const gave = tablePort.freePlace!(world, id, at);
              asked.push({ id, at: [at[0], at[1]], gave });
              return gave;
            },
          }
        : tablePort;
      const b = bench("right", port);
      const glass = "glass.You";
      const stoodAt = [...tablePort.shape(b.world, glass)!.p] as Vec3;
      expect(b.take(glass), "his glass: taken").not.toBeNull();
      const at = ROWS.You.at;
      expect(
        b.to([at[0], feltY, at[1]], 0.0001),
        "the middle of his row is in the frame",
      ).toBe(true);
      b.step(90);
      expect(b.holder(glass), "his glass: held over his row").not.toBeNull();
      const heldAt = [...tablePort.shape(b.world, glass)!.p] as Vec3;
      b.mouse.push(b.world.tick, { type: "up" });
      // where the glass first stands still in no hand, and at which tick from the button's up
      let first: Vec3 | null = null;
      let firstTick = -1;
      let was = heldAt;
      let still = 0;
      for (let i = 1; i <= 300; i++) {
        b.step(1);
        const now = [...tablePort.shape(b.world, glass)!.p] as Vec3;
        still =
          b.holder(glass) === null && dist(now, was) < 1e-6 ? still + 1 : 0;
        if (first === null && still >= 5) {
          first = now;
          firstTick = i - 4;
        }
        was = now;
      }
      const ask = asked.filter((a) => a.id === glass).pop();
      const g = tablePort.shape(b.world, glass)!;
      const laid = [...g.p] as Vec3;
      const dx = Math.max(x0 - laid[0], 0, laid[0] - x1);
      const dz = Math.max(z0 - laid[2], 0, laid[2] - z1);
      const out = (Math.hypot(dx, dz) - g.radius) * 1000;
      const answerOut = ask?.gave
        ? (Math.hypot(
            Math.max(x0 - ask.gave[0], 0, ask.gave[0] - x1),
            Math.max(z0 - ask.gave[1], 0, ask.gave[1] - z1),
          ) -
            g.radius) *
          1000
        : null;
      const cards = dealt(b);
      const offs = cards.map((c, i) => dist(c, plain[i]) * 1000);
      const glassThen = [...tablePort.shape(b.world, glass)!.p] as Vec3;
      // the fan taken up by the pointer on its first card, held, and let go by the hand at rest
      const s = b.mouse.screenOf(cards[0])!;
      b.mouse.push(b.world.tick, { type: "move", x: s[0], y: s[1] });
      b.step(20);
      b.mouse.push(b.world.tick, { type: "down" });
      b.step(120);
      const held = [b.world.hands.left.holds, b.world.hands.right.holds];
      b.mouse.push(b.world.tick, { type: "up" });
      b.step(120);
      const again = cardsAt(b.world.things, "row", "You").map(
        (t) => [...t.p] as Vec3,
      );
      const offsAgain = again.map((c, i) => dist(c, plain[i]) * 1000);
      const glassLast = [...tablePort.shape(b.world, glass)!.p] as Vec3;
      console.log(
        `his glass (stood at (${stoodAt[0].toFixed(4)}, ${stoodAt[2].toFixed(4)})) held at (${heldAt.map((v) => v.toFixed(4)).join(", ")}) and let go over the middle of his row (${at[0]}, ${at[1]}) (${tablePort.freePlace ? `the table's own call: asked at (${ask ? ask.at.map((v) => v.toFixed(4)).join(", ") : "nothing"}), answered (${ask?.gave ? ask.gave.map((v) => v.toFixed(4)).join(", ") : "no place"}), the answer's outline ${answerOut === null ? "none" : answerOut.toFixed(2)} mm from the row's outline` : "no call of the table's in this tree"}): first stood still at (${first ? first.map((v) => v.toFixed(4)).join(", ") : "nowhere"}) ${firstTick} ticks after the button's up; 300 ticks after it lies at (${laid[0].toFixed(4)}, ${laid[1].toFixed(4)}, ${laid[2].toFixed(4)}), its outline ${out.toFixed(2)} mm from the row's outline (x ${x0.toFixed(4)} to ${x1.toFixed(4)}, z ${z0.toFixed(4)} to ${z1.toFixed(4)}; under 0 is inside it); his cards dealt after: ${cards.length} in his row, from the fan's place ${offs.map((v) => v.toFixed(2)).join(", ")} mm, the glass moved by the deal ${(dist(glassThen, laid) * 1000).toFixed(3)} mm; the fan taken up (in the hands: ${held.join(", ")}) and let go at rest: ${again.length} in his row, from the fan's place ${offsAgain.map((v) => v.toFixed(2)).join(", ")} mm, the glass moved ${(dist(glassLast, glassThen) * 1000).toFixed(3)} mm`,
      );
      expect(
        out,
        "his glass's outline from his row's outline, mm",
      ).toBeGreaterThanOrEqual(CLEAR_M * 1000);
      // (the table's side of the row: its call answers no place inside the fan's row, with the 5 mm around it)
      if (tablePort.freePlace)
        expect(
          answerOut,
          "the table's answer for the glass, its outline from his row's outline, mm",
        ).toBeGreaterThanOrEqual(CLEAR_M * 1000);
      expect(cards.length, "his cards dealt into his row").toBe(5);
      expect(
        Math.max(...offs),
        "a dealt card from the fan's place, mm",
      ).toBeLessThanOrEqual(0.05);
      expect(held, "the fan in a hand").toContain("fan.You");
      expect(again.length, "his cards laid in his row again").toBe(5);
      expect(
        Math.max(...offsAgain),
        "a card of the fan let go at rest from the fan's place, mm",
      ).toBeLessThanOrEqual(0.05);
    },
    LONG,
  );

  // A TAKE MOVES NO OTHER THING. MEASURED before this row, seed 2 at his ante: the left hand, empty, sent for the
  // ranking card, moved the ashtray 35.14 mm onto the card's own place before it closed (ticks 3668 to 3674), and
  // the table's call then read that place not free. The bar is the bet's (the lead's B1382, 6): 5 mm.
  it(
    "the take of each of his own things moves no other thing on the table over 5 mm",
    async () => {
      const read = await readTheList();
      console.log(`list read: ${read.said}`);
      HOVER.onArm = true;
      BOUND.on = true;
      for (const side of ["left"] as const)
        for (const what of [
          "ranking_card",
          "house_card",
          "keys",
          "roll",
          "glass.You",
          "stack",
        ]) {
          const b = bench(side);
          const all = tablePort.all(b.world);
          const id =
            what === "stack"
              ? ownThings(b)[0]
              : what === "roll"
                ? all.find((s) => s.id.startsWith("roll.You"))!.id
                : (all.find((s) => s.id === what) ??
                    all.find((s) => s.kind === what))!.id;
          const lay = new Map(
            all
              .filter((o) => o.id !== id && o.where === "table")
              .map((o) => [o.id, [...o.p] as Vec3]),
          );
          const by = b.take(id);
          expect(by, `${id}, the ${side} hand first: taken`).not.toBeNull();
          b.step(30);
          let most = 0;
          let which = "";
          for (const [o, p] of lay) {
            const now = tablePort.shape(b.world, o);
            if (!now || now.where !== "table") continue;
            const m = Math.hypot(now.p[0] - p[0], now.p[2] - p[2]) * 1000;
            if (m > most) {
              most = m;
              which = o;
            }
          }
          console.log(
            `${id} taken by the ${by} hand (the ${side} hand first): the most another thing moved ${most.toFixed(2)} mm (${which || "none"})`,
          );
          expect
            .soft(
              most,
              `${id} taken by the ${by} hand (the ${side} hand first): the most another thing moved (${which}), mm`,
            )
            .toBeLessThanOrEqual(5);
        }
    },
    LONG,
  );

  // A PLACE JUST PAST THE BOUND (the hands' dfdfc77e: a place past the bound by less than one step of the stroke,
  // 33.3 mm, is a laying, which asks the table once on its tick, the lead's B1979, 2). Where the table's answer is
  // itself past the bound the hand cannot lay the thing there: it sends it by the stroke and names the answer.
  // MEASURED by a probe before this row stood (a scratch merge of the join 81685149 with 6e144ba9 reverted, the
  // table's 1e041168 and the hands' 3c9413ca; the left hand): the stack to (-0.1, 0.04) and the keys to (-0.1, 0.07)
  // lay 0.0 mm from the place the table's let-go takes; the stack to (-0.4, 0.06), by a man's money, was answered
  // the place itself by freePlace, named there, and lay 157.0 mm from it and 0.0 mm from the let-go's own place
  // (the table's builder, Dec 6, on his 1e041168: "for a stack or a card near a man's money the two differ").
  //
  // THE TABLE'S f6183c21 (the lead's B2061: "one function gives both answers"; B2100, 4) tells the hand the place
  // the let-go takes. MEASURED on a scratch merge with it (next21's 7585d666, the hands' 26fc2091, f6183c21): the
  // stack let go at (-0.4, 0.06) is told (-0.2435, 0.0730), 157.0 mm from the pointer's place and inside the bound;
  // the hand lays it there itself and names no place, and it lies 0.00 mm from the place the let-go takes, where it
  // lay before. So the row reads what the table told the hand. Told a place past the bound (the first two places on
  // either table; the third on a table before f6183c21, which tells the pointer's place itself): the hand names
  // what it was told, as before. Told a place it can reach (the third on a table with f6183c21): it names none and
  // the thing lies within 1 mm of what the hand was told, the laying's own bar (the first row of this file). Which
  // of the two the third place is, the row reads from the table's answer: the pointer's place itself, or another.
  it(
    "a thing let go over a place just past the bound, where the table's answer is past the bound too: the hand asks once, names the answer, and the thing lies within 10 mm of the place the table's let-go takes",
    async () => {
      const read = await readTheList();
      console.log(`list read: ${read.said}`);
      if (!tablePort.freePlace || tablePort.letGoTakesPlace !== true) {
        console.log(
          "NOT READ on this tree: its table has no let-go that takes a named place (the row is read on a merge with the table's)",
        );
        return;
      }
      HOVER.onArm = true;
      BOUND.on = true;
      const feltY = config.seat.tableHeightM;
      const rows: [string, number, number][] = [
        ["stack", -0.1, 0.04],
        ["keys", -0.1, 0.07],
        ["stack", -0.4, 0.06],
      ];
      for (const [what, px, pz] of rows) {
        let handAsked = 0;
        let told: [number, number] | null = null;
        const counting: TablePort = {
          ...tablePort,
          freePlace: (world, id, at) => {
            handAsked++;
            const gave = tablePort.freePlace!(world, id, at);
            if (gave) told = [gave[0], gave[1]];
            return gave;
          },
        };
        const b = bench("left", counting);
        const id =
          what === "keys"
            ? tablePort.all(b.world).find((s) => s.kind === "keys")!.id
            : ownThings(b)[0];
        const say = `${id} in the left hand, let go at (${px}, ${pz})`;
        expect(b.take(id), `${say}: taken`).toBe("left");
        b.mark();
        expect(
          b.to([px, feltY, pz], 0.0001),
          `${say}: the place is in the frame`,
        ).toBe(true);
        for (let i = 0; i < 90; i++) b.step(1);
        expect(b.holder(id), `${say}: held`).toBe("left");
        const before = handAsked;
        b.mouse.push(b.world.tick, { type: "up" });
        let rest: Vec3 | null = null;
        let was = [...tablePort.shape(b.world, id)!.p] as Vec3;
        let still = 0;
        let named: [number, number] | null = null;
        let askedOnUp = -1;
        for (let i = 0; i < 200; i++) {
          b.step(1);
          if (i === 0) askedOnUp = handAsked - before;
          const sentTo = (
            b.world.hands.more.left as {
              sentTo?: { id: string; at: [number, number] } | null;
            }
          ).sentTo;
          if (sentTo && named === null) named = [sentTo.at[0], sentTo.at[1]];
          const now = [...tablePort.shape(b.world, id)!.p] as Vec3;
          still =
            b.holder(id) === null && dist(now, was) < 1e-9 ? still + 1 : 0;
          was = now;
          if (rest === null && still === 3) rest = now;
        }
        // (the bench, not the hand, asks the table for the place its let-go takes on the naming tick: b.answer)
        const takes = b.answer(id);
        const off =
          rest && takes
            ? Math.hypot(rest[0] - takes[0], rest[2] - takes[1]) * 1000
            : Infinity;
        const big = b.bigStep();
        console.log(
          `${say}: the hand asked the table ${handAsked - before} times, ${askedOnUp} of them on the tick of the button's up; it named ${named ? `(${named[0].toFixed(4)}, ${named[1].toFixed(4)}), ${(Math.hypot(named[0] - px, named[1] - pz) * 1000).toFixed(1)} mm from the pointer's place` : "no place"}; the table's let-go takes ${takes ? `(${takes[0].toFixed(4)}, ${takes[1].toFixed(4)})` : "no place"}; it lies ${rest ? `(${rest[0].toFixed(4)}, ${rest[2].toFixed(4)}), ${off.toFixed(2)} mm from that place and ${(Math.hypot(rest[0] - px, rest[2] - pz) * 1000).toFixed(1)} mm from the pointer's` : "not still"}; the largest step of a wrist ${big.mm.toFixed(2)} mm; his glass moved ${b.glassPushedMm().toFixed(2)} mm`,
        );
        expect
          .soft(
            handAsked - before,
            `${say}: calls of the table's free place from the hand (the laying's one, B1979, 2)`,
          )
          .toBe(1);
        expect
          .soft(askedOnUp, `${say}: of them on the tick of the button's up`)
          .toBe(1);
        // (what the table told the hand: the pointer's place itself, or another)
        const toldAt = told as [number, number] | null;
        const toldOffMm = toldAt
          ? Math.hypot(toldAt[0] - px, toldAt[1] - pz) * 1000
          : Infinity;
        // the third place on a table that tells the hand the let-go's own place (f6183c21): a place it can reach.
        // RESTATED Dec 15 (the lead's B8045: the table's first builder owns the reach and the free place with the
        // hands' reader). The row read "a place it can reach" from the asked x alone. Since the men's piles moved
        // (the table's 64e7e5ea83) Vince's first pile stands at the third place: the table tells (-0.3013, -0.0530),
        // 150.0 mm off and past the bound, the hand names it as this row's first rule asks, and the thing lies
        // 0.00 mm from the place the let-go takes. Whether a told place is past the bound is the hand's own
        // reckoning (the wrist's place for it against the leaned shoulder), so the row reads from the hand which
        // of the two it did, and holds each to its own bar as before: a place named is the place told to
        // 0.001 mm; no place named and the thing lies within 1 mm of the place told. Told the pointer's place
        // itself (the first two), the hand must name it, as before. No bar is changed.
        const laidByHand = toldOffMm > 1 && named === null;
        console.log(
          `${say}: the table told the hand ${toldAt ? `(${toldAt[0].toFixed(4)}, ${toldAt[1].toFixed(4)}), ${toldOffMm.toFixed(1)} mm from the pointer's place` : "no place"}; read as ${laidByHand ? "a laying at the place told (no place named)" : "a stroke to the place told (the place named)"}; the farthest a wrist stood from its shoulder ${b.farthest().toFixed(4)} m`,
        );
        expect
          .soft(toldAt, `${say}: the table told the hand a place`)
          .not.toBeNull();
        if (laidByHand) {
          expect
            .soft(
              named,
              `${say}: told a place inside the bound, the hand names none`,
            )
            .toBeNull();
          expect
            .soft(
              rest && toldAt
                ? Math.hypot(rest[0] - toldAt[0], rest[2] - toldAt[1]) * 1000
                : Infinity,
              `${say}: how far from the place the hand was told it lies, mm (a laying)`,
            )
            .toBeLessThanOrEqual(1);
        } else {
          expect.soft(named, `${say}: a place named`).not.toBeNull();
          expect
            .soft(
              named && toldAt
                ? Math.hypot(named[0] - toldAt[0], named[1] - toldAt[1]) * 1000
                : Infinity,
              `${say}: how far the place named is from the place the hand was told, mm`,
            )
            .toBeLessThanOrEqual(0.001);
        }
        expect.soft(b.holder(id), `${say}: let go`).toBeNull();
        expect.soft(rest, `${say}: it came to lie still`).not.toBeNull();
        expect
          .soft(
            off,
            `${say}: how far from the place the table's let-go takes it lies, mm`,
          )
          .toBeLessThanOrEqual(10);
        expect
          .soft(
            b.glassPushedMm(),
            `${say}: his glass moved with no hand closed on it, mm`,
          )
          .toBe(0);
        expect
          .soft(
            big.mm,
            `${say}: the largest step of a wrist, mm (the ${big.side} wrist at tick ${big.tick})`,
          )
          .toBeLessThanOrEqual(REACH_STEP_MM + 0.01);
      }
    },
    LONG,
  );
});

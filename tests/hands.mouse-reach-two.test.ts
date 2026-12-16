// THE PLAYER'S REACH BY THE MOUSE, THE SECOND PART (the lead's B1494, 1). The bars and the rulings are told at the head
// of tests/hands.mouse-reach.test.ts; the bench is tests/hands.mouse-reach.bench.ts. Every case and bar here stands
// word for word as it stood in the one file.
import { afterEach, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { HAND_SIDES } from "../src/core/world";
import { add, dist, rot } from "../src/hands/math";
import type { ThingShape } from "../src/hands/port";
import { BOUND, HOVER, PUSH, mouseKeys } from "../src/hands/sources/mouse";
import { HAND } from "../src/scenes/table/queries";
import { sharedArea } from "../src/scenes/table/potheap";
import { supportOf } from "../src/scenes/table/things";
import { tablePort } from "../src/hands/table-port";
import {
  LONG,
  hz,
  BOUND_M,
  LEAN_M,
  other,
  bench,
  ownThings,
  topStacks,
  farPlace,
  CARD_PLACES,
} from "./hands.mouse-reach.bench";

// Clip the four rotated corners, independently of the table's stacksMeet test.
const corners = (s: ThingShape): [number, number][] => {
  const [x, z] = s.flatHalf!;
  return [[x, z], [x, -z], [-x, -z], [-x, z]].map(([u, v]) => {
    const p = add(s.p, rot(s.q, [u, 0, v]));
    return [p[0], p[2]];
  });
};

describe("the player's reach by the mouse: the nearer hand, and the bound of 0.71 m (rulings B1286, B1295)", () => {
  const was = HOVER.onArm;
  const wasBound = BOUND.on;
  afterEach(() => {
    HOVER.onArm = was;
    BOUND.on = wasBound;
  });

  it(
    "a far place (the lead's B1455, 2): a stack and the keys sent by the last stroke to places across the felt lie within 10 mm of the place, the stack still a stack lying flat, no step of the stroke over 55 mm and no other step over 36.67 mm",
    () => {
      HOVER.onArm = true;
      BOUND.on = true;
      const feltY = config.seat.tableHeightM;
      // MEASURED before the stroke's speed went by the way left to go (its most 2.2 m/s), how far from the place
      // each lay, mm, in this order: 250.5, 195.2, 101.5, 111.2, 37.9, 0.0 (a stack); 120.7, 5.5, 75.2, 0.0, 0.0
      // (the keys). And with the faster stroke, before it rose over what would put the thing aside: the keys sent
      // to (0, -0.44) and (0, -0.3) lay 35.7 and 42.5 mm from the place, put 42 mm aside by the ashtray.
      // NOT HELD: the keys sent to (-0.3, -0.33) lie 2.9 mm from the place and 42 mm over the felt, on what lies
      // there (191.3 mm from the place before).
      const places: [string, number, number][] = [
        ["stack", 0, -0.44],
        ["stack", 0.3, -0.33],
        ["stack", -0.3, -0.33],
        ["stack", 0, -0.3],
        ["stack", 0.2, -0.2],
        ["stack", 0, -0.15],
        ["stack", 0, -0.17], // B9128: 20 mm farther, clear of Donnie's ante
        ["keys", 0, -0.44],
        ["keys", 0, -0.3],
        ["keys", 0.3, -0.33],
        ["keys", 0.2, -0.2],
        ["keys", 0, -0.15],
      ];
      let offMost = 0;
      let ansMost = 0;
      let strokeMost = 0;
      for (const [what, px, pz] of places) {
        const b = bench("left");
        const id =
          what === "keys"
            ? tablePort.all(b.world).find((s) => s.kind === "keys")!.id
            : ownThings(b)[0];
        const lay = [...tablePort.shape(b.world, id)!.p] as Vec3;
        const overAnte = what === "stack" && px === 0 && pz === -0.15;
        const bareControl = what === "stack" && px === 0 && pz === -0.17;
        const anteId = "stack.Donnie.14";
        const before = overAnte || bareControl
          ? structuredClone(tablePort.shape(b.world, anteId)!)
          : null;
        const by = b.take(id);
        const say = `${id} in the ${by} hand, sent to (${px}, ${pz})`;
        expect(by, `${say}: taken`).not.toBeNull();
        b.mark();
        expect(
          b.to([px, feltY, pz], 0.0001),
          `${say}: the place is in the frame`,
        ).toBe(true);
        b.step(90);
        b.mouse.push(b.world.tick, { type: "up" });
        // WHERE IT FIRST LIES STILL (the lead's B1572, 4). The table's 9f6e5ece (B1370, 1) sends his keys that lie
        // past his line home when game.commitSeconds are over, so 240 ticks after the button's up the keys are
        // no longer where the stroke sent them. The place is read on the first of three ticks on which the thing
        // lies still in no hand; the bar of 10 mm is as it was. Where it lies at the end is read after.
        let rest: Vec3 | null = null;
        let restAfter = -1;
        let was = [...tablePort.shape(b.world, id)!.p] as Vec3;
        let still = 0;
        for (let i = 1; i <= 240; i++) {
          b.step(1);
          if (before) {
            const lower = tablePort.shape(b.world, anteId)!;
            expect(lower.p, `${say}: ante did not slide`).toEqual(before.p);
            expect(lower.q, `${say}: ante did not turn`).toEqual(before.q);
          }
          const now = [...tablePort.shape(b.world, id)!.p] as Vec3;
          still =
            b.holder(id) === null && dist(now, was) < 1e-9 ? still + 1 : 0;
          was = now;
          if (rest === null && still === 3) {
            rest = now;
            restAfter = i - 2;
          }
        }
        expect(b.holder(id), `${say}: let go`).toBeNull();
        expect(rest, `${say}: lies still inside 240 ticks`).not.toBeNull();
        const shape = tablePort.shape(b.world, id)!;
        // (read from the table's answer, where the hand asked and the table gave a place: the lead's B1603, 5)
        const ans = b.answer(id) ?? [px, pz];
        const ansOff = Math.hypot(ans[0] - px, ans[1] - pz) * 1000;
        const off = Math.hypot(rest![0] - ans[0], rest![2] - ans[1]) * 1000;
        ansMost = Math.max(ansMost, ansOff);
        if (process.env.REACH_ROWS)
          console.log(
            `${say}: first still ${restAfter} ticks after the button's up at (${rest!.map((v) => v.toFixed(4)).join(", ")}); 240 ticks after it ${(dist(shape.p, rest!) * 1000).toFixed(1)} mm from there and ${(dist(shape.p, lay) * 1000).toFixed(1)} mm from where it lay before he took it`,
          );
        offMost = Math.max(offMost, off);
        strokeMost = Math.max(strokeMost, b.strokeStep());
        if (process.env.REACH_ROWS)
          console.log(
            `${say}: lies ${off.toFixed(1)} mm from the table's answer (${ans.map((v) => v.toFixed(4)).join(", ")}), which is ${ansOff.toFixed(1)} mm from the asked place, at (${shape.p.map((v) => v.toFixed(4)).join(", ")}), the stroke's largest step ${b.strokeStep().toFixed(2)} mm, the largest other ${b.bigStep().mm.toFixed(2)} mm`,
          );
        expect(
          off,
          `${say}: how far it lies from the table's answer (${ansOff.toFixed(1)} mm from the asked place), mm`,
        ).toBeLessThanOrEqual(10);
        expect(shape.kind, `${say}: what it is at rest`).toBe(what);
        expect(shape.where, `${say}: where it is at rest`).toBe("table");
        // B9128: only the original (0, -0.15) stack overlaps Donnie's ante.
        // The game keeps stacks flat even for this tiny corner (~1.57 mm²).
        // Contact under that rule is not evidence of real-world stability.
        let floorY = feltY;
        if (before) {
          const list = b.world.things.list;
          const top = list.find(t => t.id === id)!;
          const ante = list.find(t => t.id === anteId)!;
          expect([ante.kind, ante.where, ante.data.spot]).toEqual(["stack", "table", "pot"]);
          const outline = corners(shape);
          const under = list.filter(t =>
            t !== top && t.kind === "stack" && t.where === "table" &&
            sharedArea(outline, corners(tablePort.shape(b.world, t.id)!)) > 0
          );
          expect(under.map(t => t.id), say).toEqual(overAnte ? [anteId] : []);
          expect(Math.abs(supportOf(list.filter(t => t !== ante), top) - feltY) * 1000).toBeLessThanOrEqual(0.5);
          if (overAnte) {
            floorY = ante.p[1] + before.halfHeight;
            expect(Math.abs((floorY - feltY) * 1000 - 6)).toBeLessThanOrEqual(0.5);
          }
          expect(Math.abs(supportOf(list, top) - floorY) * 1000).toBeLessThanOrEqual(0.5);
        }
        expect(
          Math.abs(shape.p[1] - floorY - shape.halfHeight) * 1000,
          `${say}: underside to ${overAnte ? anteId : "felt"}, mm`,
        ).toBeLessThanOrEqual(0.5);
        expect(
          b.strokeStep(),
          `${say}: the largest step of a wrist in the last stroke, mm`,
        ).toBeLessThanOrEqual(STROKE_STEP_MM);
        const big = b.bigStep();
        expect(
          big.mm,
          `${say}: the largest other step of a wrist, mm (the ${big.side} wrist at tick ${big.tick}, in it ${big.holds})`,
        ).toBeLessThanOrEqual(REACH_STEP_MM + 0.01);
      }
      console.log(
        `a far place, MEASURED: ${places.length} rows, the farthest from the table's answer ${offMost.toFixed(1)} mm (an answer ${ansMost.toFixed(1)} mm from the asked place at the most), the stroke's largest step ${strokeMost.toFixed(2)} mm, no other step over ${REACH_STEP_MM.toFixed(2)} mm`,
      );
    },
    LONG,
  );
  it(
    "a carry across the other hand (the lead's B1382, 7): a stack and the keys carried by the left hand to a place on the right hand's side, held there, let go and the hand back: no wrist steps over 36.67 mm in any tick",
    () => {
      HOVER.onArm = true;
      BOUND.on = true;
      const feltY = config.seat.tableHeightM;
      // MEASURED before the round way (src/hands/sources/mouse.ts, roundTo), the largest step of a wrist in these
      // rows, in this order: 169.0, 169.5, 166.9, 322.7 and 122.7 mm
      // AND WHERE THE THING ENDS (the lead's B1455, 3 d), for the two places no standing thing stands at. MEASURED
      // before the stroke's line kept clear (mouse.ts, STROKE_TURNS_DEG): the keys sent to (0.44, 0) were let go
      // 0.25 m over the felt, 0.2 m over the other wrist, into the whiskey bottle, and lay 499.0 mm from the place.
      // (0.3, 0.2) is 28 mm from the bottle's axis and (0.2, 0.3) 47 mm from his glass's: no end is held there.
      // NOT HELD on a merge with the table's let-go (next14 + 3b5b7123, MEASURED at 2466fdd5): there (0.44, 0) is
      // 25 mm from the axis of a man's roll (roll.Donnie.0 at (0.462, -0.012), 54 mm tall) and 86 to 100 mm from
      // five of his stacks; the keys lie at (0.222, 0.153), 266.5 mm from the place, and from no place on a grid of
      // 50 mm across the felt does the table's play bring them nearer than 70 mm. The place is not free: its row
      // waits for the table's freePlaceNear (the lead's B1545, 3).
      // THE KEYS' ROW AT (0.44, 0) ON THE TABLE'S FREE PLACE (01f7a29e), MEASURED Dec 6, 2026 on a merge with it: the
      // table answers (0.3970, 0.0404); the stroke is made on the tick after the button's up, from where the keys
      // are, (-0.0409, 0.3360), on a line 92.7 mm from the whiskey bottle's axis (the two radii 91 mm). The table's
      // own play ahead and the keys' real way agree: at 1.875 m/s they lie at (0.2395, 0.1467), 0.338 m of the
      // 0.530 m, and no speed from 0.125 to 3.25 m/s is read farther than 0.342 m (the table lets a thing go with a
      // share of the hand's speed that keeps it 2 mm off every standing thing: letgo.ts, LET_GO.shares). So the
      // fault is the line, the hands', not the table's reading. NOT MET: 190.07 mm from the answer.
      const places: [string, number, number, boolean][] = [
        ["stack", 0.44, 0, true],
        ["keys", 0.44, 0, true],
        ["stack", 0.3, 0.2, false],
        ["keys", 0.2, 0.3, false],
        ["stack", 0.15, 0.45, false],
      ];
      // AND THE OTHER HAND, WHICH IS EMPTY (the lead's B1455, 3 a, b and c). MEASURED before the empty hand kept off
      // the other wrist across the felt (mouse.ts, aside): an empty wrist stood 1.0939 m high (two empty hands rose
      // over each other, each tick a little more), the wrists came within 0.1837 m, and the right hand ended 85 mm
      // over where it had stood. (0.2, 0.3) is his own glass's place: its row is read apart.
      const APART_M = 0.2;
      let offMost = 0;
      let ansMost = 0;
      let emptyTop = 0;
      let nearest = Infinity;
      let nearestAtHisGlass = Infinity;
      let endedOffMost = 0;
      let endedOffAtHisGlass = 0;
      let glassAtHisGlass = 0;
      for (const side of HAND_SIDES) {
        for (const [what, px, pz, ends] of places) {
          const b = bench(side);
          const id =
            what === "keys"
              ? tablePort.all(b.world).find((s) => s.kind === "keys")!.id
              : ownThings(b)[0];
          const by = b.take(id);
          const say = `mouse on the ${side} hand, ${id} in the ${by} hand, across to (${px}, ${pz})`;
          expect(by, `${say}: taken`).toBe("left");
          b.mark();
          const atHisGlass = px === 0.2 && pz === 0.3;
          const stood = [...b.world.hands.right.wrist.p] as Vec3;
          let rowNearest = Infinity;
          const apart = () => {
            rowNearest = Math.min(
              rowNearest,
              dist(b.world.hands.left.wrist.p, b.world.hands.right.wrist.p),
            );
          };
          expect(
            b.to([px, feltY, pz], 0.0001),
            `${say}: the place is in the frame`,
          ).toBe(true);
          for (let i = 0; i < 90; i++) {
            b.step(1);
            apart();
          }
          b.mouse.push(b.world.tick, { type: "up" });
          // where the thing first lies still in no hand (as in the far place's rows, above)
          let rest: Vec3 | null = null;
          let was = [...tablePort.shape(b.world, id)!.p] as Vec3;
          let still = 0;
          for (let i = 0; i < 200; i++) {
            b.step(1);
            apart();
            const now = [...tablePort.shape(b.world, id)!.p] as Vec3;
            still =
              b.holder(id) === null && dist(now, was) < 1e-9 ? still + 1 : 0;
            was = now;
            if (rest === null && still === 3) rest = now;
          }
          expect(b.holder(id), `${say}: let go`).toBeNull();
          const big = b.bigStep();
          expect(
            big.mm,
            `${say}: the largest step of a wrist, mm (the ${big.side} wrist at tick ${big.tick}, in it ${big.holds})`,
          ).toBeLessThanOrEqual(REACH_STEP_MM + 0.01);
          expect(
            b.strokeStep(),
            `${say}: the largest step of a wrist in the last stroke, mm`,
          ).toBeLessThanOrEqual(STROKE_STEP_MM);
          // THE STANDING THING MOVES 0 MM (the lead's B1545, 3). MEASURED before the hand rose over what stands
          // where it has laid a thing down (mouse.ts, release): the keys let go at (0.2, 0.3), 47 mm from his
          // glass's axis, and the empty hand, coming away, took the glass 48.8 mm with it.
          if (process.env.REACH_ROWS)
            console.log(
              `${say}: his glass moved ${b.glassPushedMm().toFixed(2)} mm with no hand closed on it`,
            );
          expect(
            b.glassPushedMm(),
            `${say}: his glass moved with no hand closed on it, mm`,
          ).toBe(0);
          emptyTop = Math.max(emptyTop, b.emptyTop());
          expect(
            b.emptyTop(),
            `${say}: the highest an empty hand's wrist stood, metres`,
          ).toBeLessThanOrEqual(EMPTY_TOP_M);
          const endedOff = dist(b.world.hands.right.wrist.p, stood) * 1000;
          if (process.env.REACH_ROWS)
            console.log(
              `${say}: an empty wrist's highest ${b.emptyTop().toFixed(4)} m, the wrists' nearest ${rowNearest.toFixed(4)} m, the right hand ends ${endedOff.toFixed(1)} mm from where it stood`,
            );
          if (atHisGlass) {
            nearestAtHisGlass = Math.min(nearestAtHisGlass, rowNearest);
            endedOffAtHisGlass = Math.max(endedOffAtHisGlass, endedOff);
            glassAtHisGlass = Math.max(glassAtHisGlass, b.glassPushedMm());
          } else {
            nearest = Math.min(nearest, rowNearest);
            endedOffMost = Math.max(endedOffMost, endedOff);
            expect(
              rowNearest,
              `${say}: the nearest the two wrists came, metres`,
            ).toBeGreaterThanOrEqual(APART_M);
            expect(
              endedOff,
              `${say}: the right hand ends this far from where it stood, mm`,
            ).toBeLessThanOrEqual(2);
          }
          if (ends) {
            expect(rest, `${say}: lies still inside 200 ticks`).not.toBeNull();
            const at = rest!;
            // (read from the table's answer, where the hand asked and the table gave a place: the lead's B1603, 5)
            const ans = b.answer(id) ?? [px, pz];
            const ansOff = Math.hypot(ans[0] - px, ans[1] - pz) * 1000;
            const off = Math.hypot(at[0] - ans[0], at[2] - ans[1]) * 1000;
            ansMost = Math.max(ansMost, ansOff);
            // (the table's rule that sent it on by a way, if one did: the lead's B1865, 2; the table's 40811bae)
            const ruleRead = b.world.things.list.find((t) => t.id === id)?.data
              .letGoRule;
            const rule = typeof ruleRead === "string" ? ruleRead : "none";
            if (process.env.REACH_ROWS)
              console.log(
                `${say}: first still at (${at.map((v) => v.toFixed(4)).join(", ")}), ${off.toFixed(1)} mm from the table's answer (${ans.map((v) => v.toFixed(4)).join(", ")}), which is ${ansOff.toFixed(1)} mm from the asked place; 200 ticks after the button's up it lies (${tablePort
                  .shape(b.world, id)!
                  .p.map((v) => v.toFixed(4))
                  .join(", ")})`,
              );
            offMost = Math.max(offMost, off);
            expect(
              off,
              `${say}: how far it lies from the table's answer (${ansOff.toFixed(1)} mm from the asked place), mm (the table's rule that sent it on: ${rule})`,
            ).toBeLessThanOrEqual(10);
          }
        }
      }
      console.log(
        `a carry across the other hand, MEASURED: ${HAND_SIDES.length * places.length} rows, no wrist step over ${REACH_STEP_MM.toFixed(2)} mm, a stack and the keys sent to (0.44, 0) lie ${offMost.toFixed(1)} mm from the table's answer at the most (an answer ${ansMost.toFixed(1)} mm from the asked place at the most); an empty wrist stood as high as ${emptyTop.toFixed(4)} m, the wrists came as near as ${nearest.toFixed(4)} m and the right hand ended ${endedOffMost.toFixed(1)} mm from where it stood at the most; NOT HELD, at his own glass's place (0.2, 0.3): the wrists came as near as ${nearestAtHisGlass.toFixed(4)} m, the right hand ended ${endedOffAtHisGlass.toFixed(1)} mm from where it stood, and his glass, no hand closed on it, moved ${glassAtHisGlass.toFixed(1)} mm`,
      );
    },
    LONG,
  );

  it(
    "the last stroke, a card (B1319, 2 c): a card of his held fan, taken by the other hand and let go over a place past the bound, comes to rest within 10 mm of the pointer's place; the fan's hand brings the card within the taking hand's reach, and no wrist goes past the bound",
    () => {
      HOVER.onArm = true;
      BOUND.on = true;
      const feltY = config.seat.tableHeightM;
      const key = (b: ReturnType<typeof bench>, what: "turn" | "switch") => {
        const code = mouseKeys.keys.find((k) => k.do === what)!.codes[0];
        b.mouse.push(b.world.tick, { type: "key", code, down: true });
        b.step(3);
        b.mouse.push(b.world.tick, { type: "key", code, down: false });
        b.step(18);
      };
      for (const [place, px, pz] of CARD_PLACES) {
        const b = bench("right");
        // the ante by a stack laid past the line, and the deal
        const stack = ownThings(b)[0];
        expect(b.take(stack), "the ante's stack: taken").not.toBeNull();
        expect(b.to([0, feltY, 0.09], 0.7)).toBe(true);
        b.step(30);
        b.up();
        for (
          let i = 0;
          i < hz * 90 &&
          !(
            tablePort.shape(b.world, "fan.You") &&
            tablePort.playerCards(b.world).length === 5 &&
            b.world.game.pending?.actor === "You"
          );
          i++
        )
          b.step(1);
        expect(
          tablePort.playerCards(b.world).length,
          "his five cards are dealt",
        ).toBe(5);
        // the fan into the right hand, its faces to his eyes; the mouse to the left hand
        if (b.mouse.active() !== "right") key(b, "switch");
        expect(b.take("fan.You"), "the fan: taken").toBe("right");
        key(b, "turn");
        b.step(Math.round(0.8 * hz));
        key(b, "switch");
        b.up();
        expect(b.mouse.active()).toBe("left");
        expect(
          b.world.hands.right.holds,
          "the fan stays in the right hand",
        ).toBe("fan.You");
        const card = tablePort
          .playerCards(b.world)
          .find((k) => k.place === place)!;
        const by = b.take(card.id);
        const say = `the card at place ${place} of the fan (${card.id}), to (${px}, ${pz})`;
        expect(by, `${say}: taken by the left hand`).toBe("left");
        expect(
          b.to([px, feltY, pz], 0.7),
          `${say}: the place is in the frame`,
        ).toBe(true);
        b.step(30);
        expect(b.holder(card.id), `${say}: in the hand, the button held`).toBe(
          "left",
        );
        // let go, and read where the card first lies still (the game takes a card slid over the line away after)
        b.mouse.push(b.world.tick, { type: "up" });
        const lies = () => [...tablePort.shape(b.world, card.id)!.p] as Vec3;
        let was = lies();
        let still = 0;
        // THE TABLE'S OWN ANSWER (the lead's B1347, 2): where the table's own steps, played on a copy
        // (TablePort.restOf), bring this card to rest from where the hand has it and as fast as it is going, read
        // at each tick of the stroke; the last one before the hand lets go is kept. Where nothing is in the way
        // that is the pointer's place; where the table lets no thing lie it is short of it or beside it.
        let told: Vec3 | null = null;
        for (let i = 0; i < 150 && still < 6; i++) {
          b.step(1);
          const now = lies();
          if (b.holder(card.id) !== null)
            told = tablePort.restOf!(
              b.world,
              card.id,
              now,
              now.map((v, k) => (v - was[k]) * hz) as Vec3,
            );
          still =
            b.holder(card.id) === null && dist(now, was) < 1e-9 ? still + 1 : 0;
          was = now;
        }
        expect(b.holder(card.id), `${say}: let go`).toBeNull();
        expect(still, `${say}: the card lies still`).toBe(6);
        const rest = was;
        // (on a table whose let-go takes the place the hand names, the lead's B1908, 2 and B1950, 1, the table's
        // own answer is its free place for the named place, not where a slide would end: the bench asks it on the
        // tick the place is named)
        const given = tablePort.letGoTakesPlace ? b.answer(card.id) : null;
        if (given) told = [given[0], rest[1], given[1]];
        const offMm = Math.hypot(rest[0] - px, rest[2] - pz) * 1000;
        if (process.env.REACH_ROWS)
          console.log(
            `${say}: rest ${rest.map((v) => v.toFixed(4)).join(" ")} off ${offMm.toFixed(2)} mm, farthest wrist ${b.farthest().toFixed(4)}, lean ${b.leanMost().toFixed(4)}, fastest wrist ${b.fastest().toFixed(3)} m/s`,
          );
        // within 10 mm of the pointer's place; where the table's own slide ends farther from it than that, within
        // 10 mm of the place the table gives
        const toldOffMm = told
          ? Math.hypot(told[0] - px, told[2] - pz) * 1000
          : 0;
        const fromToldMm =
          told && toldOffMm > 10
            ? Math.hypot(rest[0] - told[0], rest[2] - told[2]) * 1000
            : offMm;
        if (process.env.REACH_ROWS)
          console.log(
            `${say}: the table's own answer at the let-go ${told ? told.map((v) => v.toFixed(4)).join(" ") : "none"} (${toldOffMm.toFixed(2)} mm from the pointer's place); the rest from it ${fromToldMm.toFixed(2)} mm`,
          );
        expect(
          fromToldMm,
          toldOffMm > 10
            ? `${say}: from the place the table gives (its slide ends ${toldOffMm.toFixed(1)} mm from the pointer's place), mm`
            : `${say}: from the pointer's place at rest, mm`,
        ).toBeLessThanOrEqual(10);
        expect(
          b.farthest(),
          `${say}: the farthest a wrist stood from its shoulder, metres`,
        ).toBeLessThanOrEqual(BOUND_M + 1e-6);
        expect(
          b.leanMost(),
          "the farthest a shoulder leaned, metres",
        ).toBeLessThanOrEqual(LEAN_M + 1e-6);
        expect(
          b.glassPushedMm(),
          `${say}: his glass moved with no hand closed on it, mm`,
        ).toBe(0);
      }
    },
    LONG,
  );

  it(
    "a card's take-back (the lead's B1382, 8; B1347, 1): a card of his fan stroked to a place past the bound and pressed again inside game.commitSeconds comes back to a hand that waits inside the bound; the game has not taken it, and no wrist goes past the bound",
    () => {
      HOVER.onArm = true;
      BOUND.on = true;
      const feltY = config.seat.tableHeightM;
      const commitTicks = Math.round(config.game.commitSeconds * hz);
      const slides = typeof tablePort.slideBack === "function";
      const key = (b: ReturnType<typeof bench>, what: "turn" | "switch") => {
        const code = mouseKeys.keys.find((k) => k.do === what)!.codes[0];
        b.mouse.push(b.world.tick, { type: "key", code, down: true });
        b.step(3);
        b.mouse.push(b.world.tick, { type: "key", code, down: false });
        b.step(18);
      };
      const rows: string[] = [];
      let inHand = 0;
      let busy = 0;
      for (const [place, px, pz] of CARD_PLACES) {
        const b = bench("right");
        const stack = ownThings(b)[0];
        expect(b.take(stack), "the ante's stack: taken").not.toBeNull();
        expect(b.to([0, feltY, 0.09], 0.7)).toBe(true);
        b.step(30);
        b.up();
        for (
          let i = 0;
          i < hz * 90 &&
          !(
            tablePort.shape(b.world, "fan.You") &&
            tablePort.playerCards(b.world).length === 5 &&
            b.world.game.pending?.actor === "You"
          );
          i++
        )
          b.step(1);
        expect(
          tablePort.playerCards(b.world).length,
          "his five cards are dealt",
        ).toBe(5);
        if (b.mouse.active() !== "right") key(b, "switch");
        expect(b.take("fan.You"), "the fan: taken").toBe("right");
        key(b, "turn");
        b.step(Math.round(0.8 * hz));
        key(b, "switch");
        b.up();
        const card = tablePort
          .playerCards(b.world)
          .find((k) => k.place === place)!;
        const by = b.take(card.id);
        const say = `the card at place ${place} of the fan (${card.id}), to (${px}, ${pz})`;
        expect(by, `${say}: taken by the left hand`).toBe("left");
        expect(b.to([px, feltY, pz], 0.7)).toBe(true);
        b.step(30);
        b.mouse.push(b.world.tick, { type: "up" });
        const lies = () =>
          [...(tablePort.shape(b.world, card.id)?.p ?? [9, 9, 9])] as Vec3;
        let was = lies();
        let still = 0;
        let stroke = 0;
        for (; stroke < 150 && still < 3; stroke++) {
          b.step(1);
          const now = lies();
          still =
            b.holder(card.id) === null && dist(now, was) < 1e-9 ? still + 1 : 0;
          was = now;
        }
        expect(still, `${say}: lies still`).toBe(3);
        const rest = lies();
        // the first of the three ticks it lay still
        const restTick = b.world.tick - 2;
        const past = HAND_SIDES.map((hand) => b.from(hand, card.id));
        // the button down on it again, inside game.commitSeconds of its rest
        if (Math.hypot(rest[0] - px, rest[2] - pz) > 0.01) b.to(rest, 0.2);
        b.mark();
        // the wrists' nearest from the press on (the lead's B1548, 2: "the wrists' nearest of 0.2 m holds")
        let nearest = Infinity;
        const go = (n: number) => {
          for (let i = 0; i < n; i++) {
            b.step(1);
            nearest = Math.min(
              nearest,
              dist(b.world.hands.left.wrist.p, b.world.hands.right.wrist.p),
            );
          }
        };
        const busyHolds = b.world.hands.right.holds;
        b.mouse.push(b.world.tick, { type: "down" });
        let after = 0;
        for (; after < commitTicks - 3 && b.holder(card.id) === null; after++)
          go(1);
        const back = b.holder(card.id);
        // read as the hand has it: `sinceRest` ticks after it came to rest, before game.commitSeconds can end
        const sinceRest = b.world.tick - restTick;
        const still0 = tablePort
          .playerCards(b.world)
          .some((k) => k.id === card.id);
        const out = b.bigStep();
        b.mark();
        go(4);
        const came = b.bigStep();
        b.mark();
        go(16);
        const later = b.bigStep();
        const asked =
          HAND_SIDES.map((x) => b.world.hands.more[x].slide).find(
            (sl) => sl && sl.id === card.id,
          ) ?? null;
        const now = lies();
        const still1 = tablePort
          .playerCards(b.world)
          .some((k) => k.id === card.id);
        const line = `${say}: rest ${rest.map((v) => v.toFixed(4)).join(" ")}, from the shoulders ${past.map((v) => v.toFixed(4)).join(" and ")} m; at rest ${stroke} ticks after the button is up; ${back === null ? "in no hand" : `in the ${back} hand ${after} ticks after the press`}; the table ${slides ? (asked ? `asked, its slide ${asked.arrives ? "arrives" : "ends short"} at (${asked.ends[0].toFixed(3)}, ${asked.ends[1].toFixed(3)})` : "not asked") : "has no slide"}; lies ${now.map((v) => v.toFixed(4)).join(" ")}; largest wrist step to the hold ${out.mm.toFixed(2)} mm, in the 4 ticks after ${came.mm.toFixed(2)} mm, in the 16 after those ${later.mm.toFixed(2)} mm; farthest wrist ${b.farthest().toFixed(4)} m; still one of his cards ${still1}; pending ${JSON.stringify(b.world.game.pending)}; the wrists nearest ${nearest.toFixed(4)} m from the press on; ${sinceRest} ticks from its rest to the hold or the wait's end, still his then ${still0}`;
        rows.push(line);
        if (process.env.REACH_ROWS) console.log(line);
        expect(
          b.farthest(),
          `${say}: the farthest a wrist stood from its shoulder, metres`,
        ).toBeLessThanOrEqual(BOUND_M + 1e-6);
        expect(still1, `${say}: still a card of his`).toBe(true);
        expect(
          b.glassPushedMm(),
          `${say}: his glass moved with no hand closed on it, mm`,
        ).toBe(0);
        // WITHIN THE REACH OF THE HAND THAT HOLDS THE FAN AND PAST THE OTHER'S (the lead's B1548, 2 and 3): the free
        // hand takes it, and it is still a card of his when that hand has it, before game.commitSeconds can end.
        // (Before this such a card was not reached for and did not move; on the table's 3b5b7123 the card of place
        // 4 lies so, 0.7879 m from the right shoulder, and the game took it.)
        if (
          past[0] > BOUND_M + LEAN_M &&
          past[1] <= BOUND_M + LEAN_M &&
          busyHolds === "fan.You"
        ) {
          busy++;
          expect(
            back,
            `${say}: within the busy hand's reach: back in the free hand`,
          ).toBe("left");
        }
        if (back !== null) {
          expect(
            sinceRest,
            `${say}: ticks from its rest to the hand's hold, under game.commitSeconds`,
          ).toBeLessThan(commitTicks);
          expect(
            still0,
            `${say}: still a card of his as the hand has it, ${sinceRest} ticks after its rest`,
          ).toBe(true);
          expect(
            nearest,
            `${say}: the wrists' nearest from the press to 20 ticks after the hold, metres`,
          ).toBeGreaterThanOrEqual(0.2 - 1e-6);
          inHand++;
          expect(
            Math.max(came.mm, later.mm),
            `${say}: the wrist's largest step in one tick in the 20 ticks after the hold, mm`,
          ).toBeLessThanOrEqual(5);
        } else if (asked)
          expect(
            Math.hypot(now[0] - asked.ends[0], now[2] - asked.ends[1]),
            `${say}: lies where the table's slide ended, metres`,
          ).toBeLessThanOrEqual(0.001);
        else
          expect(
            back,
            `${say}: neither in a hand nor asked back of the table`,
          ).not.toBeNull();
        b.up();
      }
      console.log(
        `a card's take-back, MEASURED on this tree's table: ${CARD_PLACES.length} rows, ${inHand} back in a hand, ${busy} of them from within the reach of the hand that holds the fan, ${CARD_PLACES.length - inHand} asked back of the table and ended short in no hand`,
      );
    },
    LONG,
  );

  it.each([false, true])(
    "his own glass is not pushed (B1286, 5): 0 mm by the idle hand that follows the pointer onto it, and 0 mm by the take, with the mouse on either hand (the bound's flag on: %s)",
    (bound) => {
      HOVER.onArm = true;
      BOUND.on = bound;
      // the numbers the hover keeps clear by are the table's own
      expect(PUSH.grip).toEqual(HAND.gripOffset);
      expect(PUSH.radiusM).toBe(HAND.pushRadiusM);
      expect(PUSH.belowM).toBe(HAND.palmBelowM);
      for (const side of HAND_SIDES) {
        const b = bench(side);
        const lay = [...tablePort.shape(b.world, "glass.You")!.p] as Vec3;
        const movedMm = () =>
          dist(tablePort.shape(b.world, "glass.You")!.p, lay) * 1000;
        // the pointer onto the glass, across it and back, and round it
        for (const [dx, dz] of [
          [0, 0],
          [0.12, -0.1],
          [-0.12, 0.1],
          [0, -0.12],
          [0.1, 0.08],
          [0, 0],
        ]) {
          b.to([lay[0] + dx, lay[1], lay[2] + dz], 0.25);
          b.step(20);
        }
        expect(
          movedMm(),
          `mouse on the ${side} hand: the glass moved by the idle hand, mm`,
        ).toBe(0);
        // the button down on it: the glass has not moved across the felt on the tick a hand has it
        b.aim("glass.You");
        expect(
          movedMm(),
          `mouse on the ${side} hand: the glass moved by the pointer put on it again, mm`,
        ).toBe(0);
        b.mouse.push(b.world.tick, { type: "down" });
        for (let i = 0; i < 300 && b.holder("glass.You") === null; i++) {
          b.step(1);
          if (b.holder("glass.You") === null)
            expect(
              movedMm(),
              `mouse on the ${side} hand: the glass moved before a hand had it, mm`,
            ).toBe(0);
        }
        expect(
          b.holder("glass.You"),
          `mouse on the ${side} hand: the glass taken by`,
        ).toBe("right");
        b.step(30);
        b.up();
        expect(b.holder("glass.You")).toBeNull();
        expect(b.farthest()).toBeLessThanOrEqual(BOUND_M + 1e-6);
        expect(
          b.leanMost(),
          "the farthest a shoulder leaned, metres",
        ).toBeLessThanOrEqual(LEAN_M + 1e-6);
        expect(
          b.glassPushedMm(),
          "his glass moved with no hand closed on it, mm",
        ).toBe(0);
      }
    },
    LONG,
  );

  it(
    "the way back (?handsHover=0): with the flag off a carried thing goes where the pointer goes, as it did",
    () => {
      HOVER.onArm = false;
      const b = bench("left");
      const roll = tablePort
        .playerMoney(b.world)
        .find((m) => m.id.startsWith("roll."))!.id;
      expect(b.take(roll)).toBe("left");
      b.to(farPlace(b), 0.4);
      b.step(2 * hz);
      expect(b.holder(roll)).toBe("left");
      expect(b.farthest()).toBeGreaterThan(1.0);
      expect(
        b.glassPushedMm(),
        "his glass moved with no hand closed on it, mm",
      ).toBe(0);
    },
    LONG,
  );

  it(
    "with the bound's flag off, as the page runs it: a carried stack goes to the pot in the hand, as it did",
    () => {
      HOVER.onArm = true;
      BOUND.on = false;
      const b = bench("left");
      // a stack a press can take: none of his over it (B4132; before it the first of his stacks, a lower one of a pile)
      const stack = topStacks(b.world)[0]!;
      expect(b.take(stack)).toBe("left");
      b.to(farPlace(b), 0.4);
      b.step(2 * hz);
      expect(b.holder(stack)).toBe("left");
      expect(b.farthest()).toBeGreaterThan(BOUND_M);
      expect(
        b.glassPushedMm(),
        "his glass moved with no hand closed on it, mm",
      ).toBe(0);
    },
    LONG,
  );
  // DIFFERENCE 3 (the lead's B1382, 7). MEASURED before the mend: the empty right hand, free again beside the whiskey
  // bottle after a put-down at the far place, was put over the bottle's top, the wrist from 0.805 m to 1.065 m in
  // one tick (the shoulder is at 1.04 m), and stood there; and a hand free again beside a glass was put over it in
  // one tick, 58.6 to 129.6 mm. Now a thing taller than a glass is gone round, and the hand rises where it is.
  // THE BARS, on each of his six things carried to the far place by the mouse on each hand, held there 2 s, let go,
  // and 200 ticks more: no wrist steps farther in one tick than the reach's own largest (2.2 m/s: 36.67 mm), and an
  // empty hand's wrist stands no higher than 0.90 m. With the bound's flag on a stack and the keys leave by the
  // last stroke (B1319, 2 c and d): MEASURED before the lead's B1401 (3) its five steps were 75.0 mm (a stack) and
  // 53.5 mm (the keys), four of them with the thing in the hand; the stroke's most is now the reach's own speed
  // (src/hands/sources/mouse.ts, STROKE) and those rows are held to the same bar.
  const REACH_STEP_MM = (2.2 / hz) * 1000;
  // (the lead's B1455, 2: the last stroke's own five steps, kept apart in the bench, are 55 mm or under)
  const STROKE_STEP_MM = 55;
  const EMPTY_TOP_M = 0.9;
  // Each case walks three nights to the first ante (a row is a night of its own), so that a slow machine keeps it
  // inside the limit: 24 rows in 8 cases.
  for (const on of [true, false])
    for (const side of HAND_SIDES)
      for (const group of [0, 1])
        it(
          `an empty hand that waits stays low and no wrist is put anywhere in one tick: the bound's flag ${on ? "on" : "off"}, the mouse on the ${side} hand, ${group === 0 ? "his stack, roll and keys" : "the house card, the ranking card and his glass"}`,
          () => {
            HOVER.onArm = true;
            BOUND.on = on;
            let first: ReturnType<typeof bench> | null = bench(side);
            const ids = ownThings(first).slice(group * 3, group * 3 + 3);
            for (const id of ids) {
              const b = first ?? bench(side);
              first = null;
              const bottle = [
                ...tablePort.shape(b.world, "whiskey_bottle")!.p,
              ] as Vec3;
              const by = b.take(id);
              const say = `the flag ${on ? "on" : "off"}, mouse on the ${side} hand, ${id} in the ${by} hand`;
              expect(by, `${say}: taken`).not.toBeNull();
              b.mark();
              expect(
                b.to(farPlace(b), 1.4),
                `${say}: the far place is in the frame`,
              ).toBe(true);
              b.step(2 * hz);
              b.mouse.push(b.world.tick, { type: "up" });
              b.step(200);
              const big = b.bigStep();
              if (process.env.REACH_ROWS)
                console.log(
                  `${say}: largest step ${big.mm.toFixed(2)} mm (${big.side}, holds ${big.holds}, tick ${big.tick}), an empty wrist's highest ${b.emptyTop().toFixed(4)} m, the bottle moved ${(dist(tablePort.shape(b.world, "whiskey_bottle")!.p, bottle) * 1000).toFixed(2)} mm, his glass pushed ${b.glassPushedMm().toFixed(2)} mm`,
                );
              expect(
                big.mm,
                `${say}: the largest step of a wrist in one tick, mm (the ${big.side} wrist, holding ${big.holds})`,
              ).toBeLessThanOrEqual(REACH_STEP_MM + 0.01);
              expect(
                b.strokeStep(),
                `${say}: the largest step of a wrist in the last stroke, mm`,
              ).toBeLessThanOrEqual(STROKE_STEP_MM);
              expect(
                b.emptyTop(),
                `${say}: the highest an empty hand's wrist stood, metres`,
              ).toBeLessThanOrEqual(EMPTY_TOP_M);
              expect(
                dist(tablePort.shape(b.world, "whiskey_bottle")!.p, bottle) *
                  1000,
                `${say}: the bottle moved, mm`,
              ).toBe(0);
              expect(
                b.glassPushedMm(),
                `${say}: his glass moved with no hand closed on it, mm`,
              ).toBe(0);
            }
          },
          LONG,
        );
});

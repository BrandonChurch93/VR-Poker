// THE PLAYER'S REACH BY THE MOUSE (the lead's rulings B1286 and B1295 (3) (i), Dec 5, 2026).
// The arm as drawn is 0.56 m (SLEEVE.upperArmM + SLEEVE.forearmM). Past it the shoulder nearer the reach leans
// toward the wrist by up to 0.08 m, the eyes still, and the wrist's bound is 0.71 m from the shoulder so leaned
// (ruling B1319, 2 a; src/hands/reach.ts, BOUND and boundLean; the sleeve runs to the leaned shoulder, shoulderFor).
// With the bound's flag on every distance here is from the leaned shoulder. The bar, in the world's numbers, on
// the real engine and the real table, with the mouse on the right hand and on the left:
//   1. his own things on the table (his stacks, his roll, the keys, the house card, the ranking card, his own
//      glass) are taken by the hand whose grasp is the nearer, when that hand is free; and at no tick of the press
//      is either wrist past the bound;
//   2. with the nearer hand busy, a thing whose grasp lies past the bound for the hand the mouse is on is not
//      reached for, and does not move;
//   3. a carried thing with no way of its own (the roll, the keys, the house card, his own glass) is not let go by
//      the bound: with the pointer far across the table and the button held, the wrist stays at the bound with the
//      thing in the hand; a carried stack, which has a way, is let go there; at no tick is a wrist past the bound;
//   4. put down with the pointer far across the table, the thing is laid no farther than the bound allows;
//   5. his own glass is not pushed (B1286, 5): not by the idle hand that follows the pointer onto it, and not by
//      the hand sent for it;
//   6. the way back (?handsHover=0, HOVER.onArm false): a carry goes where it went.
// 2, 3 and 4 are behind the bound's flag (BOUND.on, `?handsBound=1`), which is OFF in the page: with it on, the
// moves of kit/02 that end past the line fail (tests/hands.mouse.test.ts and two more), and the lead rules. 1 and 5
// hold with the flag off and on, and are run both ways here. With the flag off a carried stack goes past the line
// in the hand, as it did (the last case).
// THE FILE IS IN TWO PARTS ON ONE BENCH (the lead's B1494, 1; tests/hands.mouse-reach.bench.ts): the cases from "a far
// place" and "a carry across the other hand" on, 5 and 6 among them, are in tests/hands.mouse-reach-two.test.ts,
// word for word.
import { afterEach, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { HandSide, Vec3 } from "../src/core/world";
import { HAND_SIDES } from "../src/core/world";
import { dist } from "../src/hands/math";
import { shoulderFor } from "../src/hands/sleeve";
import { BOUND, HOVER } from "../src/hands/sources/mouse";
import { isPastLineOf } from "../src/scenes/table";
import { tablePort } from "../src/hands/table-port";
import {
  LONG,
  hz,
  BOUND_M,
  LEAN_M,
  shoulderNow,
  switchCode,
  other,
  bench,
  ownThings,
  topStacks,
  farPlace,
  STROKE_PLACES,
} from "./hands.mouse-reach.bench";
describe("the player's reach by the mouse: the nearer hand, and the bound of 0.71 m (rulings B1286, B1295)", () => {
  const was = HOVER.onArm;
  const wasBound = BOUND.on;
  afterEach(() => {
    HOVER.onArm = was;
    BOUND.on = wasBound;
  });

  it.each([false, true])(
    "each of his own things is taken by the hand nearer it, and no wrist goes past the bound (the bound's flag on: %s)",
    (bound) => {
      HOVER.onArm = true;
      BOUND.on = bound;
      for (const side of HAND_SIDES) {
        const ids = ownThings(bench(side));
        expect(ids.length).toBe(6);
        for (const id of ids) {
          const b = bench(side);
          const o = other(side);
          const want: HandSide =
            b.from(o, id) < b.from(side, id) - 1e-9 ? o : side;
          const nearM = b.from(want, id);
          const say = `mouse on the ${side} hand, ${id} (grasp left ${b.from("left", id).toFixed(3)} m, right ${b.from("right", id).toFixed(3)} m)`;
          expect(nearM, `${say}: the nearer grasp, metres`).toBeLessThanOrEqual(
            BOUND_M,
          );
          const by = b.take(id);
          if (process.env.REACH_ROWS)
            console.log(
              `${say} taken by ${by} farthest ${b.farthest().toFixed(4)}`,
            );
          expect(by, `${say}: taken by`).toBe(want);
          expect(
            b.mouse.active(),
            `${say}: the hand the mouse then moves`,
          ).toBe(want);
          b.up();
          expect(b.holder(id), `${say}: put down again`).toBeNull();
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
            "his glass moved with no hand closed on it, mm",
          ).toBe(0);
        }
      }
    },
    LONG,
  );

  it(
    "the nearer hand busy: a thing past the bound for the mouse's hand is not reached for and does not move",
    () => {
      HOVER.onArm = true;
      BOUND.on = true;
      const b = bench("left");
      const keys = tablePort.all(b.world).find((s) => s.kind === "keys")!.id;
      expect(
        b.from("right", keys),
        "the keys from the right shoulder, metres",
      ).toBeGreaterThan(BOUND_M + LEAN_M);
      // a stack a press can take: none of his over it (B4132; before it the first of his stacks, a lower one of a pile)
      const stack = topStacks(b.world)[0]!;
      expect(b.take(stack)).toBe("left");
      // the mouse goes over to the right hand; the left keeps the stack
      b.mouse.push(b.world.tick, { type: "key", code: switchCode, down: true });
      b.step(3);
      b.mouse.push(b.world.tick, {
        type: "key",
        code: switchCode,
        down: false,
      });
      b.mouse.push(b.world.tick, { type: "up" });
      b.step(30);
      expect(b.mouse.active()).toBe("right");
      expect(b.world.hands.left.holds).toBe(stack);
      b.aim(keys);
      const lay = [...tablePort.shape(b.world, keys)!.p] as Vec3;
      b.mouse.push(b.world.tick, { type: "down" });
      b.step(200);
      expect(b.holder(keys), "the keys taken by").toBeNull();
      expect(b.world.hands.left.holds).toBe(stack);
      b.mouse.push(b.world.tick, { type: "up" });
      b.step(60);
      expect(
        dist(tablePort.shape(b.world, keys)!.p, lay) * 1000,
        "the keys moved, mm",
      ).toBe(0);
      expect(
        b.farthest(),
        "the farthest a wrist stood from its shoulder, metres",
      ).toBeLessThanOrEqual(BOUND_M + 1e-6);
      expect(
        b.leanMost(),
        "the farthest a shoulder leaned, metres",
      ).toBeLessThanOrEqual(LEAN_M + 1e-6);
      expect(
        b.glassPushedMm(),
        "his glass moved with no hand closed on it, mm",
      ).toBe(0);
    },
    LONG,
  );

  it(
    "carried far across the table: a thing with no way of its own stays in the hand at the bound; a stack and the keys wait in the hand and leave by the stroke when the button comes up",
    () => {
      HOVER.onArm = true;
      BOUND.on = true;
      for (const side of HAND_SIDES) {
        const ids = ownThings(bench(side));
        for (const id of ids) {
          const b = bench(side);
          const lay = [...tablePort.shape(b.world, id)!.p] as Vec3;
          const by = b.take(id);
          const say = `mouse on the ${side} hand, ${id} in the ${by} hand`;
          expect(by, `${say}: taken`).not.toBeNull();
          // the pointer far across the table in 0.4 s, the button held 2 s more
          expect(
            b.to(farPlace(b), 0.4),
            `${say}: the far place is in the frame`,
          ).toBe(true);
          // where the hand let the thing go, on the first tick no hand has it: how far from where it lay, seen
          // from above. Where it lies after that is the table's own answer (the lead's B1347, 2), not read here.
          let letGoFromLayM: number | null = null;
          for (let i = 0; i < 2 * hz; i++) {
            b.step(1);
            if (letGoFromLayM === null && b.holder(id) === null) {
              const at = tablePort.shape(b.world, id)!.p;
              letGoFromLayM = Math.hypot(at[0] - lay[0], at[2] - lay[2]);
            }
          }
          const wristM = dist(
            b.world.hands[by!].wrist.p,
            shoulderNow(by!, b.world.hands[by!].wrist),
          );
          // a stack and the keys go by the last stroke when the button comes up (B1319, 2 c and d): while it is
          // held they wait in the hand, inside the bound
          const waits = id.startsWith("stack.") || id === "keys";
          if (process.env.REACH_ROWS)
            console.log(
              `${say}: farthest ${b.farthest().toFixed(4)} wrist now ${wristM.toFixed(4)} holds ${b.holder(id)} thing moved ${(dist(tablePort.shape(b.world, id)!.p, lay) * 1000).toFixed(0)} mm`,
            );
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
            "his glass moved with no hand closed on it, mm",
          ).toBe(0);
          if (waits) {
            expect(
              b.holder(id),
              `${say}: in the hand while the button is held`,
            ).toBe(by);
          } else if (id === "ranking_card" && b.holder(id) === null) {
            // the ranking card has a way home from no farther than 0.15 m from its place (B1295, 3): let go at
            // the bound, it was let go that near where it lay
            expect(
              letGoFromLayM,
              `${say}: let go this far from where it lay, metres`,
            ).toBeLessThanOrEqual(0.15);
          } else {
            expect(b.holder(id), `${say}: not let go by the bound`).toBe(by);
            // not held back short of the bound either: the hand went as far as the arm and the lean go
            expect(
              wristM,
              `${say}: the wrist at the bound, metres`,
            ).toBeGreaterThan(BOUND_M - 0.005);
          }
          // put down from there: laid no farther than the bound allows, the hand empty (a stack and the keys
          // leave by the stroke, which takes its ticks)
          b.up();
          if (waits) b.step(hz);
          expect(b.holder(id), `${say}: put down`).toBeNull();
          expect(
            b.world.hands.left.holds ?? b.world.hands.right.holds,
            `${say}: the hands empty`,
          ).toBeNull();
          expect(
            b.farthest(),
            `${say}: the farthest a wrist stood from its shoulder after the put-down, metres`,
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
      }
    },
    LONG,
  );

  it(
    "the last stroke (B1319, 2 c and d): a stack and the keys let go over a place past the bound come to rest within 10 mm of the pointer's place, and no wrist goes past the bound",
    () => {
      HOVER.onArm = true;
      BOUND.on = true;
      const feltY = config.seat.tableHeightM;
      const commitTicks = Math.round(config.game.commitSeconds * hz);
      for (const side of HAND_SIDES) {
        for (const [what, px, pz] of STROKE_PLACES) {
          const b = bench(side);
          const id =
            what === "keys"
              ? tablePort.all(b.world).find((s) => s.kind === "keys")!.id
              : ownThings(b)[0];
          const by = b.take(id);
          const say = `mouse on the ${side} hand, ${id} in the ${by} hand, to (${px}, ${pz})`;
          expect(by, `${say}: taken`).not.toBeNull();
          expect(
            b.to([px, feltY, pz], 0.7),
            `${say}: the place is in the frame`,
          ).toBe(true);
          b.step(30);
          // while the button is held the thing stays in the hand, inside the bound
          expect(b.holder(id), `${say}: in the hand, the button held`).toBe(by);
          // THE TWO READINGS (the lead's B1408, 2). The first at the first tick the thing lies at rest after the
          // button is up, which must come before game.commitSeconds have passed: there it lies within 10 mm of
          // the pointer's place. The second 160 ticks after the button is up, below.
          const upAt = b.world.tick;
          b.mouse.push(b.world.tick, { type: "up" });
          const lies = () => [...tablePort.shape(b.world, id)!.p] as Vec3;
          let was = lies();
          let still = 0;
          for (let i = 0; i < commitTicks + 2 && still < 3; i++) {
            b.step(1);
            const now = lies();
            still =
              b.holder(id) === null && dist(now, was) < 1e-9 ? still + 1 : 0;
            was = now;
          }
          const restTick = b.world.tick - upAt - 3;
          expect(b.holder(id), `${say}: let go`).toBeNull();
          expect(still, `${say}: lies at rest`).toBe(3);
          expect(
            restTick,
            `${say}: the first tick at rest after the button is up`,
          ).toBeLessThan(commitTicks);
          const rest = lies();
          // (read from the table's answer, where the hand asked and the table gave a place: the lead's B1603, 5.
          // MEASURED read from the pointer's place, the table of 01f7a29e: the stack sent to (-0.05, 0.08) lay
          // 11.00 mm from it.)
          const ans = b.answer(id) ?? [px, pz];
          const ansOffMm = Math.hypot(ans[0] - px, ans[1] - pz) * 1000;
          const offMm = Math.hypot(rest[0] - ans[0], rest[2] - ans[1]) * 1000;
          if (process.env.REACH_ROWS)
            console.log(
              `${say}: rest ${rest.map((v) => v.toFixed(4)).join(" ")} off ${offMm.toFixed(2)} mm from the table's answer (${ans.map((v) => v.toFixed(4)).join(", ")}), which is ${ansOffMm.toFixed(2)} mm from the asked place, farthest wrist ${b.farthest().toFixed(4)}, lean ${b.leanMost().toFixed(4)}, fastest wrist ${b.fastest().toFixed(3)} m/s`,
            );
          expect(
            offMm,
            `${say}: from the table's answer at rest (the answer ${ansOffMm.toFixed(1)} mm from the asked place), mm`,
          ).toBeLessThanOrEqual(10);
          // THE SECOND READING, 160 ticks after the button is up. A stack lies where it lay. The keys: the game
          // has refused them by then (his ante is owed) and a table that sends refused keys home (the lead's
          // B1370, 1; tests/table.refusedhome.test.ts) has them at their home, on his side of his line; a table
          // that does not leaves them where they lay.
          b.step(Math.max(0, upAt + 160 - b.world.tick));
          const late = lies();
          const lateMm = Math.hypot(late[0] - ans[0], late[2] - ans[1]) * 1000;
          const data = b.world.things.list.find((t) => t.id === id)!.data;
          const homeMm =
            Math.hypot(
              late[0] - Number(data.homeX),
              late[2] - Number(data.homeZ),
            ) * 1000;
          const home =
            what === "keys" &&
            homeMm <= 0.001 &&
            !isPastLineOf("You", [late[0], late[2]]);
          if (process.env.REACH_ROWS)
            console.log(
              `${say}: at rest ${restTick} ticks after the button is up, ${offMm.toFixed(2)} mm off; 160 ticks after: ${lateMm.toFixed(2)} mm off, ${homeMm.toFixed(3)} mm from its home, at home ${home}`,
            );
          expect(
            home || lateMm <= 10,
            `${say}: 160 ticks after the button is up it lies ${lateMm.toFixed(2)} mm from the table's answer (${ansOffMm.toFixed(1)} mm from the asked place) and ${homeMm.toFixed(3)} mm from its home`,
          ).toBe(true);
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
      }
    },
    LONG,
  );

  it(
    "the stroke in reverse (the lead's B1347, 1): a stack or the keys stroked to a place past the reach and pressed again inside game.commitSeconds comes back to the hand, which waits inside the bound; nothing is committed, and no wrist goes past the bound",
    () => {
      HOVER.onArm = true;
      BOUND.on = true;
      const feltY = config.seat.tableHeightM;
      const commitTicks = Math.round(config.game.commitSeconds * hz);
      let pastBoth = 0;
      /** Whether the table in this tree has the slide played backward (src/hands/port.ts, slideBack). */
      const slides = typeof tablePort.slideBack === "function";
      const slid: string[] = [];
      let short = 0;
      let near = 0;
      for (const side of HAND_SIDES) {
        for (const [what, px, pz] of STROKE_PLACES) {
          const b = bench(side);
          const id =
            what === "keys"
              ? tablePort.all(b.world).find((s) => s.kind === "keys")!.id
              : ownThings(b)[0];
          const lay = [...tablePort.shape(b.world, id)!.p] as Vec3;
          const by = b.take(id);
          const say = `mouse on the ${side} hand, ${id} in the ${by} hand, to (${px}, ${pz})`;
          expect(by, `${say}: taken`).not.toBeNull();
          expect(b.to([px, feltY, pz], 0.7)).toBe(true);
          b.step(30);
          b.mouse.push(b.world.tick, { type: "up" });
          // to where it lies still past the reach
          const lies = () => [...tablePort.shape(b.world, id)!.p] as Vec3;
          let was = lies();
          let still = 0;
          for (let i = 0; i < 200 && still < 3; i++) {
            b.step(1);
            const now = lies();
            still =
              b.holder(id) === null && dist(now, was) < 1e-9 ? still + 1 : 0;
            was = now;
          }
          expect(still, `${say}: lies still`).toBe(3);
          const rest = lies();
          // past both hands' reach it comes back by the stroke in reverse; within one hand's reach that hand
          // goes out to it as before
          const past = HAND_SIDES.every(
            (hand) => b.from(hand, id) > BOUND_M + LEAN_M,
          );
          if (past) pastBoth++;
          // the button down on it again, the pointer on it (where it was, or where the table's own way left the
          // thing): inside game.commitSeconds
          if (Math.hypot(rest[0] - px, rest[2] - pz) > 0.01) b.to(rest, 0.2);
          b.mark();
          const pressedAt = b.world.tick;
          b.mouse.push(b.world.tick, { type: "down" });
          let after = 0;
          for (; after < commitTicks - 3 && b.holder(id) === null; after++)
            b.step(1);
          const back = b.holder(id);
          const heldAt = b.world.tick;
          const out = b.bigStep();
          b.mark();
          b.step(4);
          const came = b.bigStep();
          b.mark();
          b.step(8);
          const home12 = b.bigStep();
          b.mark();
          b.step(8);
          const later = b.bigStep();
          if (process.env.REACH_ROWS)
            console.log(
              `${say}: the wrist's largest step in one tick, out to the hold ${out.mm.toFixed(2)} mm (${out.side}, tick ${out.tick - pressedAt} of ${heldAt - pressedAt}); in the stroke's 4 ticks after the hold ${came.mm.toFixed(2)} mm (${came.side}); in the 8 ticks after those ${home12.mm.toFixed(2)} mm (${home12.side}, tick ${home12.tick - heldAt}); in the 8 after those ${later.mm.toFixed(2)} mm (${later.side}, tick ${later.tick - heldAt})`,
            );
          // THE SLIDE PLAYED BACKWARD (the lead's B1366, 3), on a tree whose table has the call: the hands ask the
          // table, and the hold is given at the slide's end. Where something stands between, the table's slide
          // ends short and passes through nothing: the thing then lies where the table left it, in no hand, and
          // the row is named with what stopped it.
          if (past && slides) {
            const asked =
              HAND_SIDES.map((x) => b.world.hands.more[x].slide).find(
                (sl) => sl && sl.id === id,
              ) ?? null;
            // A thing that lies within the waiting hand's own catch is taken as any thing is, and no slide is
            // asked (MEASURED on a merge with the table's let-go: the keys, stroked slowly from near the bound,
            // lay 64 mm from where the hand stood and were in it 13 ticks after the press).
            if (asked === null) {
              near++;
              expect(
                back,
                `${say}: neither asked back of the table nor in a hand`,
              ).not.toBeNull();
            }
            if (asked !== null) {
              const now = lies();
              const line = `${say}: the table's slide ${asked!.arrives ? "arrives" : "ends short"} at (${asked!.ends[0].toFixed(3)}, ${asked!.ends[1].toFixed(3)}), ${(Math.hypot(asked!.ends[0] - rest[0], asked!.ends[1] - rest[2]) * 1000).toFixed(1)} mm from where it lay; ${back === null ? "in no hand" : `in the ${back} hand ${after} ticks after the press`}`;
              slid.push(line);
              if (process.env.REACH_ROWS) console.log(line);
              if (back === null) {
                expect(
                  Math.hypot(now[0] - asked!.ends[0], now[2] - asked!.ends[1]),
                  `${say}: lies where the table's slide ended, metres`,
                ).toBeLessThanOrEqual(0.001);
                expect(
                  b.farthest(),
                  `${say}: the farthest a wrist stood from its shoulder, metres`,
                ).toBeLessThanOrEqual(BOUND_M + 1e-6);
                expect(
                  b.glassPushedMm(),
                  `${say}: his glass moved with no hand closed on it, mm`,
                ).toBe(0);
                b.up();
                short++;
                continue;
              }
            }
          }
          expect(
            back,
            `${say}: back in a hand inside game.commitSeconds of its rest (${after + 3} of ${commitTicks} ticks)`,
          ).not.toBeNull();
          // by the stroke the hand comes up evenly as the thing comes (the lead's B1366, 4): MEASURED 3.59 mm a tick
          // where it was put up 20.23 mm in one
          expect(
            came.mm,
            `${say}: the wrist's largest step in one tick in the 4 ticks after the hold, mm`,
          ).toBeLessThanOrEqual(5);
          // and the hand that takes a thing it can reach (the lead's B1382, 7): MEASURED 13.01 mm in one tick 2 ticks
          // after the hold and 8.69 mm 14 ticks after it, before the fingers' closing was kept to the hand's rise
          // (the keys' carry began with a step of 5.18 mm 19 ticks after the hold; the carry now begins evenly,
          // src/hands/sources/mouse.ts, CARRY_EASE_TICKS, and the keys are held to the same bar: the lead's B1417, 3)
          expect(
            Math.max(home12.mm, later.mm),
            `${say}: the wrist's largest step in one tick in the 16 ticks after those, mm`,
          ).toBeLessThanOrEqual(5);
          // the pointer home, the thing laid where it was taken from
          expect(b.to([lay[0], feltY, lay[2]], 0.6)).toBe(true);
          b.step(20);
          b.up();
          b.step(commitTicks + 30);
          const home = lies();
          if (process.env.REACH_ROWS)
            console.log(
              `${say}: rest ${rest.map((v) => v.toFixed(4)).join(" ")} (past both hands' reach: ${past}), back in the ${back} hand ${after} ticks after the press, laid ${(Math.hypot(home[0] - lay[0], home[2] - lay[2]) * 1000).toFixed(1)} mm from where it was taken, farthest wrist ${b.farthest().toFixed(4)}, lean ${b.leanMost().toFixed(4)}, pending ${JSON.stringify(b.world.game.pending)}`,
            );
          expect(b.holder(id), `${say}: laid down again`).toBeNull();
          expect(
            Math.hypot(home[0] - lay[0], home[2] - lay[2]),
            `${say}: laid this far from where it was first taken, metres`,
          ).toBeLessThanOrEqual(0.05);
          // nothing is committed: the ante is still asked of him
          expect(b.world.game.pending, `${say}: no bet`).toEqual({
            actor: "You",
            what: "ante",
          });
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
      }
      expect(
        pastBoth,
        "rows whose thing lay past both hands' reach",
      ).toBeGreaterThanOrEqual(6);
      if (slides)
        console.log(
          `the slide played backward, MEASURED on this tree's table: ${slid.length} rows asked of the table, ${slid.length - short} ended in a hand, ${short} ended short and in no hand; ${near} rows past both hands' reach were taken by the waiting hand's own catch, no slide asked\n${slid.join("\n")}`,
        );
    },
    LONG,
  );
});

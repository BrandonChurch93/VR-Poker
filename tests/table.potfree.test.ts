/**
 * THE HEAP'S PLACES ARE FREE OF WHAT LIES IN THE PLAYER'S RING (the lead's B1829 (1), Dec 6, 2026: "The men's
 * stacks on the player's pile: the whole mend is the table's. toPot and potPlace take heap places that are free
 * of what lies in the player's ring.").
 *
 * Before, `toPot` sent each piece to potPlace(n), the n-th place of the heap, whatever lay there: a man's stack
 * came to lie into a stack the player had laid past his line.
 * What is read here: a table is set up; one stack of the player's is laid at rest inside the ring, at (0, 0.090)
 * and at (0.110, 0.045), where the hands' made-up player lays his pile (tests/hands.betpile-men, MEASURED there);
 * the three men each push five stacks; the table steps until every piece lies. Each piece's outline, as it
 * lies, is then read against the player's stack's. The same with the stack taken by the game where it lies
 * (owner null, spot "pot": the pot's, and not at a place of the heap).
 * Row 1 says what does not change: with nothing of the kind in the ring, each piece goes to potPlace(n).
 */
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type World } from "../src/core/world";
import type { SeatName } from "../src/game/events";
import { REST_CLEAR_M, SEAT_NAMES, footprintOf, gapBetween, groundAt, halfOf, isPastTheLine, potOf, potPlace, pushToPot, qLying, stacksWorth, system, takeWhereItLies } from "../src/scenes/table";

const clock = clockNumbers();
const MEN = (SEAT_NAMES as readonly SeatName[]).filter((s) => s !== "You");
const setUp = (seed: number) => {
  const world: World = emptyWorld(config, seed);
  const ctx: Ctx = { config, random: createRandom(seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
    }
  };
  return { world, things: world.things, step, tick: () => tick };
};
/** The men push five stacks each; the destinations as sent; then the table steps until every piece lies. */
const push = (n: ReturnType<typeof setUp>) => {
  const sent: Thing[] = [];
  for (const man of MEN) sent.push(...pushToPot(n.things, man, 5, n.tick(), clock));
  const to = sent.map((t): [number, number] => [Number(t.data.toX), Number(t.data.toZ)]);
  for (let i = 0; i < 600 && sent.some((t) => t.data.path === true); i++) n.step();
  expect(sent.some((t) => t.data.path === true), "a piece still on its way after 600 ticks").toBe(false);
  return { sent, to };
};
/** One stack of the player's laid at rest at (x, z), turned by `yaw`. */
const layHis = (n: ReturnType<typeof setUp>, x: number, z: number, yaw: number): Thing => {
  const his = n.things.list.filter((t) => t.kind === "stack" && t.owner === "You" && t.where === "table").sort((a, b) => b.p[1] - a.p[1] || (a.id < b.id ? -1 : 1))[0]!;
  his.q = qLying(yaw);
  his.p = [x, groundAt(x, z).y + halfOf(his), z];
  his.v = [0, 0, 0];
  his.w = [0, 0, 0];
  return his;
};
const mm = (m: number) => (m * 1000).toFixed(1);

describe("the heap's places are free of what lies in the player's ring (the lead's B1829, 1)", () => {
  it("with nothing of the player's in the ring each piece goes to potPlace(n), as before", () => {
    const n = setUp(7);
    n.step(5);
    const n0 = potOf(n.things).length;
    const { sent, to } = push(n);
    expect(sent.length).toBe(15);
    to.forEach((at, k) => {
      const place = potPlace(n0 + k).at;
      expect(Math.hypot(at[0] - place[0], at[1] - place[1]), `piece ${k} (${sent[k]!.id}) from potPlace(${n0 + k})`).toBeLessThan(1e-9);
    });
  });

  for (const [x, z] of [[0, 0.09], [0.11, 0.045]] as const)
    for (const taken of [false, true])
    it(`no man's stack comes to lie into a stack of the player's that lies in the ring at (${x}, ${z})${taken ? " and is the pot's where it lies" : ""}`, () => {
      const n = setUp(7);
      n.step(5);
      const his = layHis(n, x, z, 0);
      expect(isPastTheLine([his.p[0], his.p[2]]), "his stack lies inside the ring").toBe(true);
      if (taken) expect(takeWhereItLies(n.things, "You", stacksWorth(his)), "his stack taken where it lies").toBe(stacksWorth(his));
      const at = [...his.p];
      const { sent, to } = push(n);
      expect(sent.length).toBe(15);
      n.step(30);
      expect(Math.hypot(his.p[0] - at[0]!, his.p[1] - at[1]!, his.p[2] - at[2]!), "his stack moved, metres").toBeLessThan(1e-9);
      const outline = footprintOf(his);
      const gaps = sent.map((t) => gapBetween(footprintOf(t), outline));
      const said = sent.map((t, k) => `${t.id} ${mm(gaps[k]!)}`).join(", ");
      console.log(`[potfree] ${taken ? "taken where it lies" : "his own"}: his ${his.id} at (${mm(his.p[0])}, ${mm(his.p[2])}) mm; each piece's outline from his, mm: ${said}`);
      expect(Math.min(...gaps), `the least gap from a piece's outline to his stack's, metres (${said})`).toBeGreaterThanOrEqual(REST_CLEAR_M - 1e-9);
      // each piece was sent to a place of the heap, and no two to one place
      const places = Array.from({ length: 140 }, (_, i) => potPlace(i).at);
      to.forEach((at, k) => {
        expect(places.some((p) => Math.hypot(p[0] - at[0], p[1] - at[1]) < 1e-9), `${sent[k]!.id} was sent to a place of the heap`).toBe(true);
        to.slice(k + 1).forEach((other, j) => expect(Math.hypot(other[0] - at[0], other[1] - at[1]), `${sent[k]!.id} and ${sent[k + 1 + j]!.id} sent to one place`).toBeGreaterThan(1e-4));
      });
    });
});

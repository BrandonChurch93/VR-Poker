// The table from above as the let-go's own call reads it, for one thing in the player's hand and one named
// place (the lead's B1979 (3), Dec 6, 2026: "send me a still from above with the named place, the answer and
// the piles drawn, because then the pile's keep-out is what is wide").
//   npx tsx pipeline/look/bench/table_nearest/plan.ts <out.json>
// Writes, for a stack and for the keys named (0.44, 0) on seed 1987: every thing on the table with the outline
// the call reads (footprintOf), the fan's row, the answer (letGoPlace), and for each place of a 5 mm grid about
// them whether it is free (the call's answer for that place is that place). plan.py draws it.
// This is a drawing of outlines, not a picture of the room: no light, no cloth, no man.
import { writeFileSync } from "node:fs";
import { clockNumbers, config } from "../../../../src/core/config";
import { createRandom } from "../../../../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Quat, type Vec3, type World } from "../../../../src/core/world";
import type { Card, SeatName } from "../../../../src/game/events";
import { HAND, SEAT_NAMES, TABLE, cardOfThing, dealHands, deckCards, fanRowOutline, footprintOf, groundAt, halfOf, hasKind, letGoPlace, system, thingById } from "../../../../src/scenes/table";

const clock = clockNumbers();
const SEED = 1987;
const NAMED: [number, number] = [0.44, 0];
const GRID_M = 0.005;
const BOX = { x0: 0.15, x1: 0.53, z0: -0.25, z1: 0.13 };
/** The stroke of tests/table.namedplace: ticks, metres a tick, how far over the felt. */
const STROKE = { ticks: 5, stepM: 2.0 / 60, overM: 0.03 };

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
  step(5);
  const deck = deckCards(world.things).reverse().map(cardOfThing);
  const hands = Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, [0, 1, 2, 3, 4].map((k) => deck[k * SEAT_NAMES.length + s])])) as Record<SeatName, Card[]>;
  step(dealHands(world.things, hands, SEAT_NAMES, 0, clock, 1 / clock.tickHz) + 2);
  return { world, things: world.things, step };
};
const panel = (what: "a stack" | "the keys") => {
  const n = setUp(SEED);
  const id = what === "the keys" ? "keys" : n.things.list.find((g) => g.kind === "stack" && g.owner === "You" && g.where === "table")!.id;
  const t = thingById(n.things, id)!;
  const y = TABLE.feltY + STROKE.overM + halfOf(t);
  const seat: [number, number] = [0, 0.3];
  const far = Math.hypot(NAMED[0] - seat[0], NAMED[1] - seat[1]);
  const u: [number, number] = [(NAMED[0] - seat[0]) / far, (NAMED[1] - seat[1]) / far];
  const at = (k: number): Vec3 => [seat[0] + u[0] * (0.02 + k * STROKE.stepM), y, seat[1] + u[1] * (0.02 + k * STROKE.stepM)];
  const gripAt = (p: Vec3) => {
    const o = HAND.gripOffset;
    n.world.hands.right.wrist = { p: [p[0] - o[0], p[1] - o[1], p[2] - o[2]], q: [0, 0, 0, 1] as Quat };
  };
  gripAt(at(0));
  n.world.hands.right.holds = id;
  n.step(12);
  if (t.heldBy !== "right") throw new Error(`${what} is not in his right hand`);
  for (let k = 1; k < STROKE.ticks; k++) { gripAt(at(k)); n.step(); }
  const answer = letGoPlace(n.things, id, NAMED);
  const free: [number, number][] = [];
  let asked = 0;
  for (let ix = Math.round(BOX.x0 / GRID_M); ix <= Math.round(BOX.x1 / GRID_M); ix++) for (let iz = Math.round(BOX.z0 / GRID_M); iz <= Math.round(BOX.z1 / GRID_M); iz++) {
    const p: [number, number] = [ix * GRID_M, iz * GRID_M];
    asked++;
    const a = letGoPlace(n.things, id, p);
    if (a && Math.hypot(a[0] - p[0], a[1] - p[1]) <= 1e-6) free.push(p);
  }
  const things = n.things.list
    .filter((g) => g && g.id !== id && hasKind(g.kind) && g.where === "table" && g.heldBy === null)
    .map((g) => ({ id: g.id, kind: g.kind, owner: g.owner ?? (typeof g.data.seat === "string" ? g.data.seat : null), spot: typeof g.data.spot === "string" ? g.data.spot : null, at: [g.p[0], g.p[2]], topMm: (g.p[1] + halfOf(g) - groundAt(g.p[0], g.p[2]).y) * 1000, outline: footprintOf(g) }));
  const own = footprintOf({ ...t, p: [answer ? answer[0] : NAMED[0], t.p[1], answer ? answer[1] : NAMED[1]] });
  return { what, id, named: NAMED, answer, offMm: answer ? Math.hypot(answer[0] - NAMED[0], answer[1] - NAMED[1]) * 1000 : null, ownOutlineAtAnswer: own, asked, free, things };
};
const out = { seed: SEED, feltRadius: TABLE.feltRadius, gridM: GRID_M, box: BOX, fanRow: fanRowOutline(), panels: [panel("a stack"), panel("the keys")] };
writeFileSync(process.argv[2]!, JSON.stringify(out));
for (const p of out.panels) console.log(`${p.what} (${p.id}) named (${NAMED[0]}, ${NAMED[1]}): the answer ${p.answer ? `(${p.answer[0].toFixed(4)}, ${p.answer[1].toFixed(4)})` : "none"}, ${p.offMm?.toFixed(1)} mm off; ${p.free.length} of ${p.asked} places of the grid free; ${p.things.length} things on the table`);

// The hands' builder: the sleeve's middle line against the things that stand on the felt, through a take.
// Found by eye in from_over_strip_2 (the rim of glass.You drawn over the right forearm's sleeve); this reads it.
// For each order, each hand, ten seeds: the take is played as the tree plays it; on each tick the line from the
// world's wrist toward the elbow (sleeve.ts elbowFor), SLEEVE.endM long, is set against each thing that stands on
// the table, is not flat and is not of the order: the least distance from the line to the thing's round outline
// below its top (0 or less: the line is inside the outline, under the top). A thing is read only while it has
// not moved 0.1 mm from where it lay at the take's start. Read-only; no src line changed.
// The line is the SOLVED sleeve's (elbowFor of the wrist of that tick), not the drawn one (sleeveAimDrawn eases it);
// the sleeve's own half width at a station is NOT read here.
//   npx tsx /tmp/wp/fo8/sleeve.print.ts > /tmp/wp/fo8/sleeve.<tree>.txt
// THIS FILE (turn.print.ts): right hand only. At the tick where the line is deepest under glass.You's top it prints
// whether the wrist is within the two bones' reach of the shoulder, and the least turn of the line ABOUT THE WRIST
// (toward the hand's own side, toward the table's middle, and upward) that takes the 520 mm middle line out of
// glass.You's outline or over its top, with the wrist's bend before and after. It moves nothing in the game.
//   npx tsx /tmp/wp/fo9/turn.print.ts > /tmp/wp/fo9/turn.<tree>.txt
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import { config } from "/home/user/workspace/VR-Poker/src/core/config";
import type { HandSide, Inputs, InputSource, Vec3, World } from "/home/user/workspace/VR-Poker/src/core/world";
import { clearances, skinDepth, thumbFromSeat, underFelt } from "/home/user/workspace/VR-Poker/src/hands/bench";
import type { FakeTable } from "/home/user/workspace/VR-Poker/src/hands/fake-table";
import { add, norm, rot, scale, sub } from "/home/user/workspace/VR-Poker/src/hands/math";
import { HAND, handPoints } from "/home/user/workspace/VR-Poker/src/hands/skeleton";
import { scriptedHands } from "/home/user/workspace/VR-Poker/src/hands/sources/scripted";
import { moreOf } from "/home/user/workspace/VR-Poker/src/hands/system";
import { SLEEVE, elbowFor, shoulderFor, shoulderOf } from "/home/user/workspace/VR-Poker/src/hands/sleeve";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";

const hz = config.clock.tickHz;
const checks = config.hands.checks;
const AFTER_TICKS = Math.round(4.5 * hz);
const SERVE_TICKS = 40 * hz;
const SEEDS = [1987, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const ORDERS: [string, number][] = [["bottle_rocket", 1], ["dice", 2], ["darts", 3], ["quarters", 1], ["flare", 1]];
const fake = { port: tablePort } as unknown as FakeTable;
const mm = (v: number): string => (v * 1000).toFixed(2);

const begin = (order: string, count: number, seed: number) => {
  const night = startNight({ preset: "night.later", seed });
  const world: World = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  night.setSource({ name: "scripted", gripBlend: 1, at(tick: number, w: World): Inputs { const i = hands.at(tick, w); if (n === Math.round(hz / 2)) i.presses.push(`shop.buy:${order}`); n++; return i; } } as unknown as InputSource);
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < SERVE_TICKS && id === null; i++) {
    night.engine.step(1);
    const got = world.things.list.filter((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (got.length >= count && got.every((x) => x.asleep)) id = got.map((x) => x.id).sort()[0]!;
  }
  if (id !== null) for (let i = 0; i < 2 * hz; i++) night.engine.step(1);
  return { night, world, hands, id };
};

type Row = { reach: number; lifted: number; out: number; inn: number; up: number; bend: number; bendOut: number; bendIn: number; bendUp: number; sideOut: number; sideIn: number };
const deg = (r: number): number => (r * 180) / Math.PI;
const ang = (a: Vec3, b: Vec3): number => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
/** Is the line from p along dir, SLEEVE.endM long, inside the round outline under its top anywhere? */
const inside = (p: Vec3, dir: Vec3, g: { p: Vec3; radius: number; halfHeight: number }): boolean => {
  const top = g.p[1] + g.halfHeight;
  for (let s = 0; s <= SLEEVE.endM + 1e-9; s += 0.005) {
    const q = add(p, scale(dir, s));
    if (Math.hypot(q[0] - g.p[0], q[2] - g.p[2]) <= g.radius && top - q[1] > 0) return true;
  }
  return false;
};
/** dir turned about the world's up by a radians (positive: toward +x at the far end for a line running toward +z). */
const yaw = (d: Vec3, a: number): Vec3 => [d[0] * Math.cos(a) + d[2] * Math.sin(a), d[1], -d[0] * Math.sin(a) + d[2] * Math.cos(a)];
/** dir raised by a radians, its heading on the felt kept. */
const raise = (d: Vec3, a: number): Vec3 => {
  const flat = Math.hypot(d[0], d[2]);
  const el = Math.atan2(d[1], flat) + a;
  return flat > 1e-9 ? [(d[0] / flat) * Math.cos(el), Math.sin(el), (d[2] / flat) * Math.cos(el)] : d;
};
const STEP = (0.25 * Math.PI) / 180;
const least = (p: Vec3, d: Vec3, g: { p: Vec3; radius: number; halfHeight: number }, turn: (d: Vec3, a: number) => Vec3, sign: number): { a: number; d: Vec3 } | null => {
  for (let k = 1; k <= 360; k++) { const t = turn(d, sign * k * STEP); if (!inside(p, t, g)) return { a: k * STEP, d: t }; }
  return null;
};

const one = (name: string, order: string, count: number, hand: HandSide, seed: number): Row | null => {
  const b = begin(order, count, seed);
  if (b.id === null) { console.log(`TURN ${name} ${seed}: NOT SERVED`); return null; }
  const id = b.id; const world = b.world;
  const g0 = tablePort.all(world).find((o) => o.id === "glass.You");
  if (!g0) { console.log(`TURN ${name} ${seed}: no glass.You on the table`); return null; }
  const at: Vec3 = [g0.p[0], g0.p[1], g0.p[2]];
  const glass = { p: at, radius: g0.radius, halfHeight: g0.halfHeight };
  b.hands.add([{ do: "take", hand, thing: id }]);
  let holdTick = -1; let moved = -1; let deep = -Infinity; let deepTick = 0;
  let wp: Vec3 = [0, 0, 0]; let wq: [number, number, number, number] = [0, 0, 0, 1];
  for (let i = 1; i <= AFTER_TICKS; i++) {
    b.night.engine.step(1);
    const g = tablePort.all(world).find((o) => o.id === "glass.You");
    if (moved < 0 && (!g || Math.hypot(g.p[0] - at[0], g.p[1] - at[1], g.p[2] - at[2]) > 0.0001)) moved = i;
    if (moved < 0 && g) {
      const w = world.hands[hand].wrist;
      const line = norm(sub(elbowFor(hand, w).elbow, w.p));
      const top = g.p[1] + g.halfHeight;
      for (let s = 0; s <= SLEEVE.endM + 1e-9; s += 0.005) {
        const p = add(w.p, scale(line, s));
        if (Math.hypot(p[0] - g.p[0], p[2] - g.p[2]) > g.radius) continue;
        const under = top - p[1];
        if (under > deep && under > 0) { deep = under; deepTick = i; wp = [w.p[0], w.p[1], w.p[2]]; wq = [w.q[0], w.q[1], w.q[2], w.q[3]]; }
      }
    }
    if (holdTick < 0 && world.hands[hand].holds === id) holdTick = i;
    if (holdTick >= 0 && i >= holdTick + 2 * hz) break;
  }
  if (deepTick === 0) { console.log(`TURN ${name} ${seed}: the line never inside glass.You while it stood${moved >= 0 ? ` (it moved on tick ${moved})` : ""}`); return null; }
  const wrist = { p: wp, q: wq };
  const solved = elbowFor(hand, wrist);
  const d0 = norm(sub(solved.elbow, wp));
  const reach = Math.hypot(...sub(shoulderOf(hand), wp));
  const reachFor = Math.hypot(...sub(shoulderFor(hand, wrist), wp));
  const handZ = rot(wq, [0, 0, 1]); const handX = rot(wq, [1, 0, 0]);
  const bendOf = (d: Vec3): number => deg(ang(handZ, d));
  const sideOf = (d: Vec3): number => deg(Math.abs(Math.asin(Math.max(-1, Math.min(1, handX[0] * d[0] + handX[1] * d[1] + handX[2] * d[2])))));
  // "out": the far end of the line goes toward the right hand's own side (+x); "in": toward the table's middle
  const sgn = yaw(d0, STEP)[0] > d0[0] ? 1 : -1;
  const out = least(wp, d0, glass, yaw, sgn); const inn = least(wp, d0, glass, yaw, -sgn); const up = least(wp, d0, glass, raise, 1);
  const f = (v: number): string => v.toFixed(2);
  const part = (label: string, r: { a: number; d: Vec3 } | null): string => (r ? `${label} ${f(deg(r.a))} deg (the wrist's bend then ${f(bendOf(r.d))} deg, sideways ${f(sideOf(r.d))} deg, the point a forearm's length along the line moved ${mm(Math.hypot(...sub(r.d, d0)) * SLEEVE.forearmM)} mm)` : `${label}: none within 90 deg`);
  console.log(`TURN ${name} ${seed}: deepest on tick ${deepTick}${holdTick >= 0 ? `, held on tick ${holdTick}` : ", never held"}; wrist at (${mm(wp[0])}, ${mm(wp[1] - 0.74)} over the felt, ${mm(wp[2])}) mm; from shoulderOf ${mm(reach)} mm, from shoulderFor ${mm(reachFor)} mm, the two bones ${mm(SLEEVE.upperArmM + SLEEVE.forearmM)} mm; lifted ${f(solved.lifted)}, swivel ${solved.swivel === null ? "none" : f(deg(solved.swivel))}; the wrist's bend now ${f(bendOf(d0))} deg, sideways ${f(sideOf(d0))} deg; least turn of the line about the wrist that clears: ${part("out", out)}; ${part("in", inn)}; ${part("up", up)}`);
  return { reach: reachFor, lifted: solved.lifted, out: out ? deg(out.a) : NaN, inn: inn ? deg(inn.a) : NaN, up: up ? deg(up.a) : NaN, bend: bendOf(d0), bendOut: out ? bendOf(out.d) : NaN, bendIn: inn ? bendOf(inn.d) : NaN, bendUp: up ? bendOf(up.d) : NaN, sideOut: out ? sideOf(out.d) : NaN, sideIn: inn ? sideOf(inn.d) : NaN };
};
const all: Row[] = [];
for (const [order, count] of ORDERS) {
  const rows: Row[] = [];
  for (const seed of SEEDS) { const r = one(`${order} right`, order, count, "right", seed); if (r) rows.push(r); }
  all.push(...rows);
  const rng = (v: number[]): string => { const w = v.filter(Number.isFinite); return w.length ? `${Math.min(...w).toFixed(2)} to ${Math.max(...w).toFixed(2)}` : "none"; };
  console.log(`TURN SUM ${order} right: ${rows.length} starts read; past the two bones from shoulderFor in ${rows.filter((r) => r.reach > SLEEVE.upperArmM + SLEEVE.forearmM).length}; lifted under 1 in ${rows.filter((r) => r.lifted < 1).length}; least turn out ${rng(rows.map((r) => r.out))} deg, in ${rng(rows.map((r) => r.inn))} deg, up ${rng(rows.map((r) => r.up))} deg; the wrist's bend now ${rng(rows.map((r) => r.bend))} deg`);
}
const bar = SLEEVE.wristBendMostDeg; const sideBar = (SLEEVE.sideBarRad * 180) / Math.PI;
const lesser = all.map((r) => Math.min(Number.isFinite(r.out) ? r.out : Infinity, Number.isFinite(r.inn) ? r.inn : Infinity));
console.log(`TURN TOTAL: ${all.length} starts read; past the two bones from shoulderFor in ${all.filter((r) => r.reach > SLEEVE.upperArmM + SLEEVE.forearmM).length}; lifted under 1 in ${all.filter((r) => r.lifted < 1).length}; the lesser sideways turn 5 to 30 deg in ${lesser.filter((v) => v >= 5 && v <= 30).length}, under 5 in ${lesser.filter((v) => v < 5).length}, over 30 or none in ${lesser.filter((v) => v > 30).length}; the upward turn 10 to 40 deg in ${all.filter((r) => r.up >= 10 && r.up <= 40).length}, under 10 in ${all.filter((r) => r.up < 10).length}, over 40 or none in ${all.filter((r) => !(r.up <= 40)).length}; the wrist's bend now over ${bar} deg in ${all.filter((r) => r.bend > bar).length}; after the turn out over ${bar} in ${all.filter((r) => r.bendOut > bar).length}, in over ${bar} in ${all.filter((r) => r.bendIn > bar).length}, up over ${bar} in ${all.filter((r) => r.bendUp > bar).length}; sideways after out over ${sideBar.toFixed(0)} deg in ${all.filter((r) => r.sideOut > sideBar).length}, after in over ${sideBar.toFixed(0)} in ${all.filter((r) => r.sideIn > sideBar).length}`);

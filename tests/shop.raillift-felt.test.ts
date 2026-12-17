// A bought boombox let go by a hand at rest is laid in no thing that stands on the table (the lead's B10765, B10793, B10800).
//
// MEASURED before the fix (Dec 17, 2026, the stock boombox 0.45 x 0.298 x 0.164 m, night.later, seed 1987, buys on source calls 30
// and 40, the lead's 8edcedb23 with the floor return's turn, deed967e1): a throw left the box on the rail at (0.049, 0.541); taken
// again, held 600 ticks over the felt and let go, the table had no free place on the felt for it, the hand lowered it where the
// pointer had it, and it lay with its outline 43.4 mm in his glass, 30.7 in the bottle, 15 in each die, 13 in the lighter; his glass
// was moved 31 mm. This file was red there, 1 of 1.
//
// The whole game, the mouse, no setting from outside, every limit in ticks. Three cases:
//   A. thrown onto the table (the first button held 92 ticks; at a size whose throw then comes down by the chair, the first of
//      240, 270 and 300 that leaves it on the table), taken again, held 600 ticks, let go at rest;
//   B. thrown onto the table, taken again, and thrown again (92 ticks, the pointer swept over the last 3 to a place within the
//      arm): a throw stays a throw. MEASURED on the tree before the fix: out of the hand the tick after the up, 25.3 mm a tick;
//   C. lifted from the floor, the pointer brought over the felt and stood still, let go at rest.
// Asked of A and C, from the button's up to rest:
//   1. the box comes out of the hand and to rest;
//   2. at rest its true outline as it is turned meets the outline of no thing of the table where their heights meet (1 mm);
//   3. no thing of the table that stood still is moved 1 mm or more;
//   4. on no tick in the hand does its outline meet a thing of the table where their heights meet (1 mm);
//   5. on no tick is the wrist farther from the shoulder than the arm is long;
//   6. the way is smooth: the box's middle no more than 55 mm a tick and its turn under 3.05 degrees a tick.
// Asked of B: the box leaves the hand moving (over 5 mm a tick) within 3 ticks of the button's up.
// Where the box comes to rest is printed and not asked: it differs with the box's size (the place it lay, a place on the rail, the
// table's own free place on the felt). What this file does not ask: the floor return (tests/shop.floorlift-turn.test.ts and
// tests/shop.floorlift-place.test.ts), the chair, the place of an order.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { Quat, Thing, Vec3 } from "../src/core/world";
import { shoulderOf, SLEEVE } from "../src/hands/sleeve";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { footprintOf, kindOf } from "../src/scenes/table";

type Poly = readonly (readonly number[])[];
const DEG = 180 / Math.PI;
/** The turn about the upright: where the thing's own x axis points, seen from above. */
const yawOf = (q: Quat): number => { const [x, y, z, w] = q; return Math.atan2(-(2 * (x * z - w * y)), 1 - 2 * (y * y + z * z)); };
const turnBetween = (a: number, b: number): number => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; else if (d <= -Math.PI) d += 2 * Math.PI; return Math.abs(d); };
/** How far two outlines are in each other (over 0) or apart (0 or less): the least overlap over every side's normal. */
const sat = (P: Poly, Q: Poly): number => {
  let least = Infinity;
  for (const R of [P, Q]) for (let k = 0; k < R.length; k++) {
    const a = R[k]!, b = R[(k + 1) % R.length]!, ex = b[0]! - a[0]!, ez = b[1]! - a[1]!, len = Math.hypot(ex, ez);
    if (len < 1e-9) continue;
    const nx = -ez / len, nz = ex / len;
    const over = (S: Poly) => { const d = S.map((c) => c[0]! * nx + c[1]! * nz); return [Math.min(...d), Math.max(...d)] as const; };
    const [p0, p1] = over(P), [q0, q1] = over(Q);
    least = Math.min(least, Math.min(p1, q1) - Math.max(p0, q0));
  }
  return least;
};
const heights = (o: Thing): [number, number] => {
  const h = kindOf(o.kind).size, [qx, qy, qz, qw] = o.q;
  const up = (ax: Vec3) => { const tx = 2 * (qy * ax[2] - qz * ax[1]), ty = 2 * (qz * ax[0] - qx * ax[2]), tz = 2 * (qx * ax[1] - qy * ax[0]); return Math.abs(ax[1] + qw * ty + (qz * tx - qx * tz)); };
  const hy = (up([1, 0, 0]) * h[0]! + up([0, 1, 0]) * h[1]! + up([0, 0, 1]) * h[2]!) / 2;
  return [o.p[1] - hy, o.p[1] + hy];
};



type Way = "rest" | "throw" | "floor";
describe("a boombox let go by a hand at rest is laid in no standing thing", () => {
  const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
  const ARM = SLEEVE.upperArmM + SLEEVE.forearmM;
  /** How long the first button is held before the throw, ticks: the first of these whose throw leaves the box on the table (92 at the stock size; a smaller box thrown that soon comes down by the chair). */
  const HOLDS = [92, 240, 270, 300];
  let holdFound: number | null = null;
  const run = (way: Way, hold = 92) => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world;
    const v1 = gameViews["room.v1"];
    const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
    const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
    let n = 0;
    night.setSource({ name: mouse.name, at(tick, w) { const i = mouse.at(tick, w); if (n === 30 || n === 40) i.presses.push("shop.buy:boombox"); n++; return i; } });
    const things = () => world.things.list as Thing[];
    const bought = () => things().filter((t) => typeof t.data?.bought === "string");
    let x = -0.9, y = 0.95;
    const step = (k: number) => night.engine.step(k);
    const go = (tx: number, ty: number, ticks: number) => { const x0 = x, y0 = y; for (let i = 1; i <= ticks; i++) { x = x0 + ((tx - x0) * i) / ticks; y = y0 + ((ty - y0) * i) / ticks; mouse.push(world.tick, { type: "move", x, y }); step(1); } };
    const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
    // the first bought box that lies on the floor (at the stock size the first order; at a size the table serves onto the felt first, the first it serves by the floor)
    const onFloor = () => bought().find((t) => t.asleep && t.heldBy === null && t.where === "floor");
    while (world.tick < 9000 && !onFloor()) step(1);
    step(60);
    const b = onFloor()!;
    expect(b !== undefined, "a bought box lies on the floor").toBe(true);
    const lay: Vec3 = [b.p[0], b.p[1], b.p[2]];
    const holds = () => world.hands.right.holds === b.id || world.hands.left.holds === b.id;
    const top = (): Vec3 => [b.p[0], b.p[1] + kindOf(b.kind).size[1] / 2, b.p[2]];
    const press = (look: boolean) => {
      const sd = b.p[0] < 0 ? -1 : 1;
      if (look) { go(-0.9 * sd, 0.95, 5); mouse.push(world.tick, { type: "down" }); step(2); go(0.9 * sd, -0.95, 20); mouse.push(world.tick, { type: "up" }); step(5); }
      const s = mouse.screenOf(top()); if (s) { go(s[0], s[1], 20); step(10); }
      key("lean", true); step(60);
      const l2 = mouse.screenOf(top()); if (l2) go(l2[0], l2[1], 6);
      step(20);
      mouse.push(world.tick, { type: "down" });
    };
    const rest = () => { for (let i = 0; i < 2400 && !(b.asleep && !holds() && b.heldBy === null && bought().every((t) => t.where !== "away" && t.asleep)); i++) step(1); step(120); };
    /** The things of the table the box's true outline is in where their heights meet, 1 mm or more. */
    const meetsNow = (): string[] => {
      const out: string[] = [], [b0, b1] = heights(b), foot = footprintOf(b) as unknown as Poly;
      for (const t of things()) {
        if (t.id === b.id || t.where !== "table" || t.heldBy !== null) continue;
        const [t0, t1] = heights(t);
        const deep = Math.min(sat(foot, footprintOf(t) as unknown as Poly), Math.min(b1, t1) - Math.max(b0, t0));
        if (deep > 0.001) out.push(`${t.id} ${(deep * 1000).toFixed(1)} mm`);
      }
      return out;
    };
    // the first press: the box is lifted from the floor
    press(true);
    const down1 = world.tick;
    let took1 = false, speedOut = 0, outTick = -1;
    const watch = () => { const was: Vec3 = [b.p[0], b.p[1], b.p[2]]; const h0 = holds(); step(1); if (h0 && !holds()) { outTick = world.tick; speedOut = Math.hypot(b.p[0] - was[0], b.p[1] - was[1], b.p[2] - was[2]); } };
    let thrown = { p: lay, where: "floor", yaw: yawOf(b.q) };
    if (way !== "floor") {
      // thrown: the pointer swept toward the felt over the last 8 ticks of the hold, the button let go (a hold over 120 ticks: he
      // sits back on tick 120 of it, as on the second press)
      for (let i = 0; i < hold; i++) { if (i === 120) key("lean", false); if (i >= hold - 8) { const to = mouse.screenOf([0, 0.745, 0.32])!; go(x + (to[0] - x) / (hold - i), y + (to[1] - y) / (hold - i), 1); } else step(1); took1 = took1 || holds(); }
      mouse.push(world.tick, { type: "up" }); watch(); key("lean", false);
      for (let i = 0; i < 600 && outTick < 0; i++) watch();
      rest();
      thrown = { p: [b.p[0], b.p[1], b.p[2]] as Vec3, where: b.where, yaw: yawOf(b.q) };
      if (thrown.where !== "table") { console.log(`MEASURED ${way}: box ${kindOf(b.kind).size.join(" x ")} m, the button held ${hold} ticks: thrown, at rest ${thrown.where} at (${thrown.p.map((v) => v.toFixed(3)).join(", ")}); not on the table`); return null; }
      // taken again from where it rests: held 600 ticks; or, the throw, 92 ticks with the pointer swept over the last 3 to a place
      // over the felt before his right shoulder (the pointer's place within the arm: a served thing asked past the arm is laid)
      press(false);
      if (way === "throw") for (let i = 0; i < 92; i++) { if (i >= 89) { const to = mouse.screenOf([0.3, 0.745, 0.45])!; go(x + (to[0] - x) / (92 - i), y + (to[1] - y) / (92 - i), 1); } else step(1); }
      else for (let i = 0; i < 600; i++) { if (i === 120) key("lean", false); step(1); }
    } else {
      // held, he sits back, and the pointer is brought over the felt before him and stands still there
      for (let i = 0; i < 200; i++) { if (i === 120) key("lean", false); step(1); took1 = took1 || holds(); }
      const to = mouse.screenOf([0.15, 0.745, 0.3])!;
      go(to[0], to[1], 60);
      step(340);
    }
    const stood = new Map(things().filter((t) => t.id !== b.id && t.where === "table" && t.heldBy === null && t.asleep).map((t) => [t.id, [t.p[0], t.p[1], t.p[2]] as Vec3]));
    const heldAtUp = holds(), over = world.game.view?.nightOver === true, up = world.tick, atUp = { p: [b.p[0], b.p[1], b.p[2]] as Vec3, yaw: yawOf(b.q) };
    const side = world.hands.right.holds === b.id ? "right" : "left";
    mouse.push(world.tick, { type: "up" });
    // the way from the up to the tick it is out of the hand
    const wayIn = { ticks: 0, step: 0, stepTick: 0, turn: 0, turnTick: 0, arm: 0, armTick: 0, met: [] as string[], out: -1, speed: 0 };
    for (let i = 0; i < 2400 && wayIn.out < 0; i++) {
      const was = { p: [b.p[0], b.p[1], b.p[2]] as Vec3, yaw: yawOf(b.q) };
      step(1);
      if (i === 0) key("lean", false);
      const far = Math.hypot(b.p[0] - was.p[0], b.p[1] - was.p[1], b.p[2] - was.p[2]), turn = turnBetween(yawOf(b.q), was.yaw);
      if (!holds()) { wayIn.out = world.tick; wayIn.speed = far; break; }
      wayIn.ticks++;
      if (far > wayIn.step) { wayIn.step = far; wayIn.stepTick = world.tick; }
      if (turn > wayIn.turn) { wayIn.turn = turn; wayIn.turnTick = world.tick; }
      // the wrist from the shoulder as the head carries it (the seat's shoulder moved by the lean)
      const hd = world.hands.head.p, S = shoulderOf(side, config), w = world.hands[side].wrist.p;
      const arm = Math.hypot(w[0] - S[0] - hd[0], w[1] - S[1] - hd[1] + config.seat.eyeHeightM, w[2] - S[2] - hd[2] + config.seat.tableDiameterM / 2 + 0.3);
      if (arm > wayIn.arm) { wayIn.arm = arm; wayIn.armTick = world.tick; }
      const m = meetsNow();
      if (m.length > 0 && wayIn.met.length < 6) wayIn.met.push(`tick ${world.tick}: ${m.join(", ")}`);
    }
    rest();
    const meets = meetsNow();
    const moved: string[] = [];
    for (const t of things()) { const p = stood.get(t.id); if (!p || t.where !== "table") continue; const far = Math.hypot(t.p[0] - p[0], t.p[1] - p[1], t.p[2] - p[2]); if (far >= 0.001) moved.push(`${t.id} ${(far * 1000).toFixed(0)} mm`); }
    const at = (p: Vec3) => `(${p.map((v) => v.toFixed(3)).join(", ")})`;
    console.log(`MEASURED ${way}, the first button held ${hold} ticks: box ${kindOf(b.kind).size.join(" x ")} m lay at ${at(lay)}; first button down ${down1}, taken ${took1}${way === "floor" ? "" : `, out of the hand on tick ${outTick} going ${(speedOut * 1000).toFixed(1)} mm a tick; at rest ${thrown.where} at ${at(thrown.p)} turned ${(thrown.yaw * DEG).toFixed(1)} deg`}\n  button up ${up} (in the hand ${heldAtUp}, the night over ${over}), the box at ${at(atUp.p)} turned ${(atUp.yaw * DEG).toFixed(1)} deg; out of the hand on tick ${wayIn.out} going ${(wayIn.speed * 1000).toFixed(1)} mm a tick, ${wayIn.ticks} ticks in the hand\n  in the hand: most ${(wayIn.step * 1000).toFixed(1)} mm a tick (tick ${wayIn.stepTick}), ${(wayIn.turn * DEG).toFixed(2)} deg a tick (tick ${wayIn.turnTick}), wrist from the shoulder ${(wayIn.arm * 1000).toFixed(1)} mm (tick ${wayIn.armTick}); met: ${wayIn.met.join("; ") || "none"}\n  at rest ${b.where} at ${at(b.p)} turned ${(yawOf(b.q) * DEG).toFixed(1)} deg, asleep ${b.asleep}, ${(Math.hypot(b.p[0] - thrown.p[0], b.p[2] - thrown.p[2]) * 1000).toFixed(1)} mm and ${(turnBetween(yawOf(b.q), thrown.yaw) * DEG).toFixed(2)} deg from where it lay before the press\n  at rest its outline meets: ${meets.join("; ") || "none"}\n  things of the table that stood still, moved 1 mm or more since the button's up: ${moved.join("; ") || "none"}`);
    return { took1, speedOut, thrown, heldAtUp, over, up, wayIn, meets, moved, holds: holds(), asleep: b.asleep, where: b.where };
  };
  /** The night with the first hold length whose throw leaves the box on the table. */
  const thrownOnTable = (way: Way) => {
    for (const hold of holdFound !== null ? [holdFound] : HOLDS) { const r = run(way, hold); if (r) { holdFound = hold; return r; } }
    throw new Error(`no throw of ${HOLDS.join(", ")} ticks left the box on the table`);
  };
  const laid = (r: NonNullable<ReturnType<typeof run>>) => {
    expect(r.heldAtUp, "the box was in the hand at the button's up").toBe(true);
    expect(r.over, "the night was still on at the button's up").toBe(false);
    expect(r.holds, "the box is out of the hand at the end").toBe(false);
    expect(r.asleep, "the box is at rest at the end").toBe(true);
    expect(r.meets, "things of the table the box's true outline meets at rest").toEqual([]);
    expect(r.moved, "things of the table moved since the button's up").toEqual([]);
    expect(r.wayIn.met, "ticks in the hand on which the box's outline met a thing of the table").toEqual([]);
    expect(r.wayIn.arm, "the wrist no farther from the shoulder than the arm is long").toBeLessThanOrEqual(ARM + 1e-6);
    expect(r.wayIn.step * 1000, "the most the box's middle moves in one tick in the hand, mm").toBeLessThanOrEqual(55);
    expect(r.wayIn.turn * DEG, "the most the box turns in one tick in the hand, degrees").toBeLessThan(3.05);
  };
  it("A. thrown onto the table, taken again, held 600 ticks, let go at rest", { timeout: 300_000 }, () => {
    const r = thrownOnTable("rest");
    expect(r.took1, "the hand took the box from the floor").toBe(true);
    expect(r.speedOut * 1000, "the box left the hand moving, mm a tick").toBeGreaterThan(5);
    expect(r.thrown.where, "the throw left it on the table").toBe("table");
    laid(r);
  });
  it("B. thrown onto the table, taken again, the pointer swept as the button is let go 92 ticks on: thrown", { timeout: 300_000 }, () => {
    const r = thrownOnTable("throw");
    expect(r.thrown.where, "the first throw left it on the table").toBe("table");
    expect(r.heldAtUp, "the box was in the hand at the button's up").toBe(true);
    expect(r.wayIn.out - r.up, "ticks from the button's up to the box out of the hand").toBeLessThanOrEqual(3);
    expect(r.wayIn.speed * 1000, "the box left the hand moving, mm a tick").toBeGreaterThan(5);
  });
  it("C. lifted from the floor, the pointer stood still over the felt, let go at rest", { timeout: 300_000 }, () => {
    const r = run("floor")!;
    expect(r.took1, "the hand took the box from the floor").toBe(true);
    laid(r);
    // (B10811: a support he reaches comes before the floor)
    expect(r.where, "where the box is at rest").toBe("table");
  });
});

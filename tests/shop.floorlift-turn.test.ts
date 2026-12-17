// A bought boombox lifted from the floor is brought back in the TURN it lay in, not only to the point (the lead's B10752).
//
// MEASURED before (Dec 17, 2026, the stock boombox, night.later, seed 1987, buys on source calls 30 and 40): a throw left the first
// box at (0.140, 0.149, 0.739) turned 75.75 degrees. It was lifted again; the next order was placed 13 mm clear of the outline it
// lay in; the hand brought the box back to the same point turned 70.89 degrees, and its outline stood 2.4 mm in that order from
// tick 2820 (still in the hand) to the end of the night. Lifted from where it was served (turned 90.00) it came back turned 171.51.
//
// The whole game, the mouse, no setting from outside, every limit in ticks. Two lifts of the first bought box that lies on the floor:
// from where it was served, and from where a throw left it. A further order is bought on the button; the button is held till that
// order is made and 60 ticks more. Asked:
//   1. at rest the box is turned as it lay (0.05 degrees) at the point it lay (1 mm);
//   2. from the button's up to the tick it leaves the hand the box is carried, never set: no tick turns it over 3.05 degrees
//      (the hand's own top speed for this turn is half a turn a second, 3 degrees a tick) or moves its middle over 55 mm (the
//      bar tests/hands.mouse-boombox-top.test.ts holds a carried boombox to); from one tick to the next the step changes by no
//      more than 10 mm and the turn by no more than 0.5 degrees, and once the box has begun to fall it rises by no more than
//      0.5 mm (these three are this file's own bars). MEASURED on the stock box, Dec 17, 2026: before the turn was given back
//      the step was 34.3 and 34.5 mm at the most and changed by 5.2 and 7.1 mm, the turn 0; with it 34.6 and 34.5 mm, changes
//      3.2 and 7.1 mm, the turn 3.00 and 0.75 degrees a tick at the most, changes 0.18 and 0.19 degrees, no rise;
//   3. the wrist is never farther from the shoulder than the arm is long;
//   4. at rest no two bought things' true outlines (as turned) meet where their heights do;
//   5. the same box is then taken again from where it was brought back to (no further order), held and let go: taken, and
//      at rest as in 1 and 4. Asked where the night is still on at that button's up, which the two cases of two orders
//      must be (MEASURED: with the fourth order bought he has no dollars and the night ends by its own course,
//      "kept_keys", by tick 3886; the game takes the hands then, and a box in one is set down where it is held).
// The served lift is run twice: with two orders lying (calls 30 and 40) and with three (30, 40, 50), where the order made
// while the box is held is the fourth. NOT RUN HERE, MEASURED: with all four bought before the lift (calls 30, 40, 50, 60)
// the shop's cap has taken the first away and the fourth lies in its place, and the night is over by tick 3411, before a
// lift's button can come up: no return is left to ask (run(false, [30, 40, 50, 60], false) reads it).
// What this file does not ask: the place the table gives (tests/shop.floorlift-place.test.ts), the chair, the lift up.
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

describe("a boombox lifted from the floor comes back as it lay", () => {
  const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
  const ARM = SLEEVE.upperArmM + SLEEVE.forearmM;
  const run = (thrown: boolean, calls: readonly number[] = [30, 40], order = true) => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world;
    const v1 = gameViews["room.v1"];
    const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
    const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
    let n = 0, buyNow = false;
    night.setSource({ name: mouse.name, at(tick, w) { const i = mouse.at(tick, w); if (calls.includes(n) || buyNow) { i.presses.push("shop.buy:boombox"); buyNow = false; } n++; return i; } });
    /** Every bought thing the table made; and those of them not taken away before the lift (past its cap the shop takes the oldest out of view away). */
    const everMade = () => (world.things.list as Thing[]).filter((t) => typeof t.data?.bought === "string");
    const taken0 = new Set<string>();
    const bought = () => everMade().filter((t) => !taken0.has(t.id));
    const over = () => world.game.view?.nightOver === true;
    let x = -0.9, y = 0.95;
    // the return, read on every tick from the button's last up while the box is in a hand
    let box: Thing | undefined, reading = false, before: { p: Vec3; yaw: number } | null = null;
    const ret = { ticks: 0, turn: 0, turnTick: -1, step: 0, stepTick: -1, arm: 0, armTick: -1, stepUp: 0, stepUpTick: -1, turnUp: 0, turnUpTick: -1, rise: 0, riseTick: -1, way: [] as string[] };
    let last: { turn: number; far: number } | null = null, falling = false;
    const step = (k: number) => { for (let i = 0; i < k; i++) {
      night.engine.step(1);
      if (!reading || !box) continue;
      const side = world.hands.right.holds === box.id ? "right" : world.hands.left.holds === box.id ? "left" : null;
      if (!side) { before = null; last = null; continue; }
      const now = { p: [box.p[0], box.p[1], box.p[2]] as Vec3, yaw: yawOf(box.q) };
      if (before) {
        ret.ticks++;
        const turn = turnBetween(now.yaw, before.yaw), far = Math.hypot(now.p[0] - before.p[0], now.p[1] - before.p[1], now.p[2] - before.p[2]);
        if (turn > ret.turn) { ret.turn = turn; ret.turnTick = world.tick; }
        if (far > ret.step) { ret.step = far; ret.stepTick = world.tick; }
        // how evenly: the most a tick's step and a tick's turn grow or shrink from the tick before; and, once the box has begun to fall, the most it rises again
        if (last) {
          if (Math.abs(far - last.far) > ret.stepUp) { ret.stepUp = Math.abs(far - last.far); ret.stepUpTick = world.tick; }
          if (Math.abs(turn - last.turn) > ret.turnUp) { ret.turnUp = Math.abs(turn - last.turn); ret.turnUpTick = world.tick; }
        }
        const up = now.p[1] - before.p[1];
        if (up < -0.001) falling = true;
        if (falling && up > ret.rise) { ret.rise = up; ret.riseTick = world.tick; }
        last = { turn, far };
        ret.way.push(`${(far * 1000).toFixed(0)}/${(turn * DEG).toFixed(1)}/${(now.p[1] * 1000).toFixed(0)}`);
      }
      before = now;
      // the wrist from the shoulder as the head carries it (the seat's shoulder moved by the lean)
      const hd = world.hands.head.p, S = shoulderOf(side, config), w = world.hands[side].wrist.p;
      const arm = Math.hypot(w[0] - S[0] - hd[0], w[1] - S[1] - hd[1] + config.seat.eyeHeightM, w[2] - S[2] - hd[2] + config.seat.tableDiameterM / 2 + 0.3);
      if (arm > ret.arm) { ret.arm = arm; ret.armTick = world.tick; }
    } };
    const go = (tx: number, ty: number, ticks: number) => { const x0 = x, y0 = y; for (let i = 1; i <= ticks; i++) { x = x0 + ((tx - x0) * i) / ticks; y = y0 + ((ty - y0) * i) / ticks; mouse.push(world.tick, { type: "move", x, y }); step(1); } };
    const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
    // every order made, the newest at rest where it was served, every other at rest or taken away
    const lies = (t: Thing) => t.asleep && t.heldBy === null && (t.where === "floor" || t.where === "table");
    while (world.tick < 9000 && !(world.shop.bought.length === calls.length && everMade().length === calls.length && lies(everMade()[calls.length - 1]!) && everMade().every((t) => lies(t) || t.where === "away"))) step(1);
    step(60);
    for (const t of everMade()) if (t.where === "away") taken0.add(t.id);
    const lying = bought().map((t) => `${t.id} ${t.where} (${t.p.map((v) => v.toFixed(3)).join(", ")}) ${(yawOf(t.q) * DEG).toFixed(1)} deg`).join("; ");
    // the box lying where the first was served (at the cap that is the newest; the first has been taken away)
    box = bought().filter((t) => t.where === "floor").sort((a, c) => Math.hypot(a.p[0] - 0.352, a.p[2] - 0.86) - Math.hypot(c.p[0] - 0.352, c.p[2] - 0.86))[0];
    expect(box, "one of the bought boxes lies on the floor").toBeDefined();
    const b = box!;
    const holds = () => world.hands.right.holds === b.id || world.hands.left.holds === b.id;
    const top = (): Vec3 => [b.p[0], b.p[1] + kindOf(b.kind).size[1] / 2, b.p[2]];
    /** The look to its side, the pointer on its top, the lean, the button: the hand's own floor lift (tests/hands.mouse-boombox-legs.test.ts). */
    const press = (look: boolean) => {
      const sd = b.p[0] < 0 ? -1 : 1;
      if (look) { go(-0.9 * sd, 0.95, 5); mouse.push(world.tick, { type: "down" }); step(2); go(0.9 * sd, -0.95, 20); mouse.push(world.tick, { type: "up" }); step(5); }
      const s = mouse.screenOf(top()); if (s) { go(s[0], s[1], 20); step(10); }
      key("lean", true); step(60);
      const l2 = mouse.screenOf(top()); if (l2) go(l2[0], l2[1], 6);
      step(20);
      mouse.push(world.tick, { type: "down" });
    };
    if (thrown) {
      press(true);
      for (let i = 0; i < 80; i++) { if (i >= 72) { const to = mouse.screenOf([0, 0.745, 0.32])!; go(x + (to[0] - x) / (80 - i), y + (to[1] - y) / (80 - i), 1); } else step(1); }
      mouse.push(world.tick, { type: "up" }); step(1); key("lean", false);
      for (let i = 0; i < 1500 && !(b.asleep && !holds() && b.heldBy === null); i++) step(1);
      step(120);
      expect(b.asleep && b.heldBy === null && b.where === "floor", "the thrown box came to rest on the floor").toBe(true);
    }
    const lay = { p: [b.p[0], b.p[1], b.p[2]] as Vec3, yaw: yawOf(b.q) };
    press(!thrown);
    buyNow = order;
    const known = new Set(bought().map((t) => t.id));
    let made = false, taken = false;
    // held till the order is made and 60 ticks more; with no order, till the hand has it and 30 ticks more (the night is short by then)
    let since = 0;
    for (let i = 0; i < (order ? 1500 : 300) && !made && since < 30; i++) { if (i === 120) key("lean", false); step(1); taken = taken || holds(); made = bought().some((t) => !known.has(t.id)); if (!order && taken) since++; }
    if (order) step(60);
    const overAtUp = over(), upTick = world.tick;
    const heldAtUp = holds(), turnAtUp = turnBetween(yawOf(b.q), lay.yaw);
    reading = true;
    mouse.push(world.tick, { type: "up" }); step(1); key("lean", false);
    for (let i = 0; i < 2400 && (holds() || bought().some((t) => t.where === "away" || !t.asleep)); i++) step(1);
    step(120);
    const all = bought();
    const meets: string[] = [];
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const A = all[i]!, B = all[j]!, [a0, a1] = heights(A), [b0, b1] = heights(B);
      const deep = Math.min(sat(footprintOf(A) as unknown as Poly, footprintOf(B) as unknown as Poly), Math.min(a1, b1) - Math.max(a0, b0));
      if (deep > 0.001) meets.push(`${A.id} and ${B.id} by ${(deep * 1000).toFixed(1)} mm`);
    }
    const end = { p: [b.p[0], b.p[1], b.p[2]] as Vec3, yaw: yawOf(b.q), where: b.where, asleep: b.asleep, held: holds() };
    // THE SAME BOX IS TAKEN AGAIN from where it was brought back to (no further order), held, let go, and read once more.
    reading = false;
    press(false);
    let again = false;
    for (let i = 0; i < 300; i++) { if (i === 120) key("lean", false); step(1); again = again || holds(); }
    const turnAgain = turnBetween(yawOf(b.q), lay.yaw);
    // the night may end by its own course while the button is down (the game takes the hands then): the second taking is asked only of a night still on
    const asked = !over(), againTick = world.tick;
    mouse.push(world.tick, { type: "up" }); step(1); key("lean", false);
    for (let i = 0; i < 2400 && (holds() || bought().some((t) => t.where === "away" || !t.asleep)); i++) step(1);
    step(120);
    const meets2: string[] = [];
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const A = all[i]!, B = all[j]!, [a0, a1] = heights(A), [b0, b1] = heights(B);
      const deep = Math.min(sat(footprintOf(A) as unknown as Poly, footprintOf(B) as unknown as Poly), Math.min(a1, b1) - Math.max(a0, b0));
      if (deep > 0.001) meets2.push(`${A.id} and ${B.id} by ${(deep * 1000).toFixed(1)} mm`);
    }
    const second = { asked, againTick, again, turnAgain: turnAgain * DEG, p: [b.p[0], b.p[1], b.p[2]] as Vec3, yaw: yawOf(b.q), where: b.where, asleep: b.asleep, held: holds(), meets: meets2 };
    const out = { second, order, overAtUp, upTick, made, taken, heldAtUp, turnAtUp: turnAtUp * DEG, lay, end, ret, meets, boxes: all.length };
    console.log(`MEASURED ${thrown ? "second lift after a throw" : "lifted from where it was served"}, box ${kindOf(b.kind).size.join(" x ")} m: lay at (${lay.p.map((v) => v.toFixed(3)).join(", ")}) turned ${(lay.yaw * DEG).toFixed(2)} deg; at the button's up in the hand ${heldAtUp}, ${out.turnAtUp.toFixed(2)} deg off that turn; at rest ${out.end.where} at (${out.end.p.map((v) => v.toFixed(3)).join(", ")}) turned ${(out.end.yaw * DEG).toFixed(2)} deg; the return: ${ret.ticks} ticks in the hand, most turn in a tick ${(ret.turn * DEG).toFixed(2)} deg (tick ${ret.turnTick}), most step ${(ret.step * 1000).toFixed(1)} mm (tick ${ret.stepTick}), wrist from shoulder at most ${(ret.arm * 1000).toFixed(1)} mm (tick ${ret.armTick}), the arm ${(ARM * 1000).toFixed(1)}; from one tick to the next the step changes at most ${(ret.stepUp * 1000).toFixed(1)} mm (tick ${ret.stepUpTick}) and the turn ${(ret.turnUp * DEG).toFixed(2)} deg (tick ${ret.turnUpTick}); once falling it rises at most ${(ret.rise * 1000).toFixed(1)} mm (tick ${ret.riseTick}); meets: ${meets.join("; ") || "none"}\n  button up on tick ${upTick}, the night over then ${overAtUp}; taken again ${again} (button up on tick ${againTick}, asked ${asked}), ${second.turnAgain.toFixed(2)} deg off in the hand; at rest ${second.where} at (${second.p.map((v) => v.toFixed(3)).join(", ")}) turned ${(second.yaw * DEG).toFixed(2)} deg; meets: ${meets2.join("; ") || "none"}; orders ${all.length}\n  lying before the lift: ${lying}\n  at the end: ${all.map((t) => `${t.id} ${t.where} (${t.p.map((v) => v.toFixed(3)).join(", ")}) ${(yawOf(t.q) * DEG).toFixed(1)} deg`).join("; ")}\n  every tick of the return, step mm / turn deg / height mm: ${ret.way.join(" ")}`);
    return out;
  };
  const ask = (r: ReturnType<typeof run>) => {
    expect(r.taken, "the hand took the box").toBe(true);
    expect(r.overAtUp, "the night was still on at the button's up").toBe(false);
    expect(r.made, "an order was made while the button was down").toBe(r.order);
    expect(r.heldAtUp, "the box was in the hand at the button's up").toBe(true);
    expect(r.end.held, "the box is out of the hand at the end").toBe(false);
    expect(r.end.asleep && r.end.where === "floor", "the box is at rest on the floor").toBe(true);
    expect(Math.hypot(r.end.p[0] - r.lay.p[0], r.end.p[2] - r.lay.p[2]) * 1000, "how far from the point it lay, mm").toBeLessThan(1);
    expect(turnBetween(r.end.yaw, r.lay.yaw) * DEG, "how far off the turn it lay in, degrees").toBeLessThan(0.05);
    expect(r.ret.ticks, "the return was read in the hand").toBeGreaterThan(0);
    expect(r.ret.turn * DEG, "the most the box turns in one tick of the return, degrees").toBeLessThan(3.05);
    expect(r.ret.step * 1000, "the most the box's middle moves in one tick of the return, mm").toBeLessThanOrEqual(55);
    expect(r.ret.stepUp * 1000, "the most a tick's step changes from the tick before, mm").toBeLessThanOrEqual(10);
    expect(r.ret.turnUp * DEG, "the most a tick's turn changes from the tick before, degrees").toBeLessThanOrEqual(0.5);
    expect(r.ret.rise * 1000, "the most the box rises again once it has begun to fall, mm").toBeLessThanOrEqual(0.5);
    expect(r.ret.arm, "the wrist no farther from the shoulder than the arm is long").toBeLessThanOrEqual(ARM + 1e-6);
    expect(r.meets, "bought things whose true outlines meet at rest").toEqual([]);
    if (!r.second.asked) return;
    expect(r.second.again, "the hand took the box again from where it was brought back to").toBe(true);
    expect(r.second.held, "the box is out of the hand at the end, taken again").toBe(false);
    expect(r.second.asleep && r.second.where === "floor", "taken again, the box is at rest on the floor").toBe(true);
    expect(Math.hypot(r.second.p[0] - r.lay.p[0], r.second.p[2] - r.lay.p[2]) * 1000, "taken again: how far from the point it lay, mm").toBeLessThan(1);
    expect(turnBetween(r.second.yaw, r.lay.yaw) * DEG, "taken again: how far off the turn it lay in, degrees").toBeLessThan(0.05);
    expect(r.second.meets, "taken again: bought things whose true outlines meet at rest").toEqual([]);
  };
  it("lifted from where it was served", { timeout: 300_000 }, () => { const r = run(false); ask(r); expect(r.second.asked, "the second taking was asked").toBe(true); });
  it("with three orders lying, the fourth made while it is held", { timeout: 300_000 }, () => { ask(run(false, [30, 40, 50])); });
  it("the second lift, from where a throw left it turned", { timeout: 300_000 }, () => {
    const r = run(true);
    expect(turnBetween(r.lay.yaw, Math.PI / 2) * DEG, "the throw left it turned off the served turn, degrees").toBeGreaterThan(1);
    ask(r);
    expect(r.second.asked, "the second taking was asked").toBe(true);
  });
});

// TWO LIGHTERS BY CONTROLLERS: ONE FLAME, ON THE LIGHTER THE SHOP NAMES, DOWN WHEN THAT ONE LEAVES THE HAND (the lead's
// B11022 and B11027, Dec 17, 2026). night.later, seed 1987; nothing but controller frames through the headset's own source
// (src/core/headset.ts: a grip pose, a trigger and a squeeze for each hand) and one buy press for the second lighter on source
// call 30. No field of world.shop is written by this file and no script is used. The frames are made here: they stand in for a
// controller. A real headset is UNKNOWN. By ticks, never by seconds.
// On every tick from the first flick on: a flame means an owner (world.shop.lighterThing), that owner in a hand, and the flame
// shown (src/shop/uses.ts, litLighterOf) on that same lighter; no flame means no owner.
//   BOTH  both triggers on one frame, the bought lighter in the left hand, then in the right: one strike, the LEFT hand's
//         lighter owns the flame; that hand opens: flame and owner gone on that tick and no flame in the next 60; the other
//         hand then flicks alone and owns its own flame; its controller is lost: hold, flame and owner gone on that tick.
//   USE   the stock lighter lit alone, mirrored. CONTROL: the unlit one carried to Donnie and its trigger pulled there: no
//         use, the flame and its owner unchanged. Then the lit one carried to Donnie: use.lighter.flame.donnie, once. The
//         holder opens: flame and owner gone on that tick.
// Needs the shop to write the owner on a flick (the lead's src/shop/hears.ts d0452157 and system.ts db32e57b): without it
// every row fails at its first owner line.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource } from "../src/core/headset";
import { stillInputs, type HandSide, type Pose, type Thing, type Vec3 } from "../src/core/world";
import { add, dist, qSlerp, rot, sub } from "../src/hands/math";
import { carryPose, graspPose } from "../src/hands/poses";
import { GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { tablePort } from "../src/hands/table-port";
import { eyesOf } from "../src/scenes/table/layout";
import { manAt } from "../src/shop/hears";
import { flameAtOf, litLighterOf } from "../src/shop/uses";
import { workingEnd } from "../src/shop/things";

const other = (s: HandSide): HandSide => (s === "left" ? "right" : "left");
const SIDES = ["left", "right"] as const;
type Row = { tick: number; lit: boolean; owner: string | undefined; L: string | null; R: string | null; flame: string | undefined; uses: string[] };

const play = (boughtSide: HandSide) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const w = night.engine.world;
  const first = stillInputs(0, config);
  const head = first.head;
  const rest = (s: HandSide): Pose => ({ p: [s === "left" ? -0.3 : 0.3, 0.95, 0.6], q: [0, 0, 0, 1] });
  const wrist: Record<HandSide, Pose> = { left: rest("left"), right: rest("right") };
  const squeeze = { left: 0, right: 0 }, trigger = { left: 0, right: 0 }, lost = { left: false, right: false };
  const hand = (s: HandSide) => ({ joints: null, grip: lost[s] ? null : { p: sub(wrist[s].p, rot(wrist[s].q, GRIP_TO_WRIST)), q: wrist[s].q }, squeeze: squeeze[s], trigger: trigger[s] });
  const xr = headsetSource(() => ({ head, left: hand("left"), right: hand("right") }), first);
  let calls = 0;
  night.setSource({ get name() { return xr.name; }, at(tick: number, world: typeof w) { const i = xr.at(tick, world); if (calls === 30) i.presses.push("shop.buy:lighter"); calls++; return i; } } as never);
  const rows: Row[] = [];
  let watch = false;
  const bad: string[] = [];
  const step = (n: number) => {
    for (let i = 0; i < n; i++) {
      night.engine.step(1);
      const shop = w.shop as { lighterLit?: boolean; lighterThing?: string };
      const lit = shop.lighterLit === true, owner = shop.lighterThing, L = w.hands.left.holds, R = w.hands.right.holds;
      const uses = (w.game.happenings as { kind: string; name?: string }[]).filter((e) => e.kind === "thing_done" && (e.name ?? "").startsWith("use.lighter")).map((e) => e.name!);
      const row = { tick: w.tick, lit, owner, L, R, flame: litLighterOf(w)?.id, uses };
      rows.push(row);
      if (!watch) continue;
      if (lit && owner === undefined) bad.push(`${w.tick} lit with no owner`);
      if (lit && owner !== undefined && owner !== L && owner !== R) bad.push(`${w.tick} lit, owner ${owner} in no hand`);
      if (!lit && owner !== undefined) bad.push(`${w.tick} owner ${owner} with no flame`);
      if (lit && row.flame !== owner) bad.push(`${w.tick} the flame is on ${row.flame}, the owner ${owner}`);
    }
  };
  const move = (s: HandSide, to: Pose, n: number) => {
    const from = wrist[s];
    for (let i = 1; i <= n; i++) {
      const k = i / n;
      wrist[s] = { p: [0, 1, 2].map((j) => from.p[j]! + (to.p[j]! - from.p[j]!) * k) as Vec3, q: qSlerp(from.q, to.q, k) };
      step(1);
    }
  };
  const take = (s: HandSide, id: string) => {
    const g = graspPose(s, config, tablePort.shape(w, id)!);
    move(s, { p: add(g.p, [0, 0.12, 0]), q: g.q }, 30);
    move(s, { p: g.p, q: g.q }, 20);
    squeeze[s] = 1;
    step(15);
    return w.hands[s].holds === id;
  };
  /** The held thing's middle carried to `at`. */
  const carry = (s: HandSide, id: string, at: Vec3, n: number) => move(s, (({ p, q }) => ({ p, q }))(carryPose(s, config, tablePort.shape(w, id)!, at)), n);
  let bought: Thing | undefined;
  for (let i = 0; i < 2400 && !bought; i++) { step(1); bought = w.things.list.find((t) => t.kind === "lighter" && t.id.startsWith("bought") && t.asleep && t.heldBy === null && t.where === "table"); }
  const stock = w.things.list.find((t) => t.kind === "lighter" && t.id !== bought?.id && t.where === "table")!;
  const tookBought = bought ? take(boughtSide, bought.id) : false;
  if (bought) carry(boughtSide, bought.id, [boughtSide === "left" ? -0.3 : 0.3, 1.0, 0.55], 40);
  const tookStock = take(other(boughtSide), stock.id);
  carry(other(boughtSide), stock.id, [boughtSide === "left" ? 0.3 : -0.3, 1.0, 0.55], 40);
  /** The trigger pulled for one frame and let go. */
  const flick = (sides: readonly HandSide[]) => { for (const s of sides) trigger[s] = 1; step(1); for (const s of sides) trigger[s] = 0; };
  const now = () => { const s = w.shop as { lighterLit?: boolean; lighterThing?: string }; return { lit: s.lighterLit === true, owner: s.lighterThing }; };
  return { w, rows, bad, step, carry, flick, squeeze, lost, now, bought: bought!, stock, tookBought, tookStock, watchOn: () => { watch = true; }, stockSide: other(boughtSide), boughtSide };
};
const SEAT: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const home = (s: HandSide): Vec3 => [s === "left" ? -0.3 : 0.3, 1.0, 0.55];

describe("two lighters by controllers: one flame, on the lighter the shop names", () => {
  for (const boughtSide of SIDES) it(`BOTH triggers on one frame, the bought one in the ${boughtSide} hand: the left hand's lighter owns the one flame`, () => {
    const n = play(boughtSide);
    expect(n.tookBought && n.tookStock, "both lighters are in hands by the squeeze").toBe(true);
    const leftHas = n.w.hands.left.holds!, rightHas = n.w.hands.right.holds!;
    n.watchOn();
    n.flick(SIDES);
    expect(n.now(), "one flame, the left hand's").toEqual({ lit: true, owner: leftHas });
    n.step(12);
    expect(n.now(), "12 ticks on").toEqual({ lit: true, owner: leftHas });
    expect(n.w.sound.events.filter((e) => e.id === "lighter.strike"), "one strike").toHaveLength(1);
    n.squeeze.left = 0;
    n.step(1);
    expect(n.w.hands.left.holds, "the left hand opened").toBeNull();
    expect(n.now(), "flame and owner gone on the tick it leaves the hand").toEqual({ lit: false, owner: undefined });
    const t0 = n.w.tick;
    n.step(60);
    expect(n.rows.filter((r) => r.tick > t0 && r.lit), "no flame in the next 60 ticks: the right's flick of that frame lights nothing late").toEqual([]);
    n.flick(["right"]);
    n.step(12);
    expect(n.now(), "the right hand then owns its own flame").toEqual({ lit: true, owner: rightHas });
    n.lost.right = true;
    n.step(1);
    expect(n.w.hands.right.holds, "the lost controller's hold is gone").toBeNull();
    expect(n.now(), "flame and owner gone on the tick the controller is lost").toEqual({ lit: false, owner: undefined });
    n.step(90);
    expect(n.now(), "90 ticks on").toEqual({ lit: false, owner: undefined });
    expect(n.bad, "ticks with a flame and no owner, an owner in no hand, the flame on another lighter, or an owner and no flame").toEqual([]);
  }, 60000);

  for (const boughtSide of SIDES) it(`USE, the unlit bought one in the ${boughtSide} hand: only the lit lighter is a flame at a man`, () => {
    const n = play(boughtSide);
    expect(n.tookBought && n.tookStock, "both lighters are in hands by the squeeze").toBe(true);
    const X = other(boughtSide), Y = boughtSide;
    n.watchOn();
    n.flick([X]);
    n.step(12);
    expect(n.now(), "the stock lighter is lit and named").toEqual({ lit: true, owner: n.stock.id });
    expect(dist(flameAtOf(n.w)!, workingEnd(n.stock)!.at), "the flame stands on its working end").toBeLessThan(0.001);
    const e = eyesOf("Donnie"), u = sub(SEAT, e), len = Math.hypot(...u);
    const at: Vec3 = [e[0] + (u[0] / len) * 0.2, e[1] + (u[1] / len) * 0.2, e[2] + (u[2] / len) * 0.2];
    const usesSince = (t0: number) => n.rows.filter((r) => r.tick > t0).flatMap((r) => r.uses);
    // CONTROL: the unlit one to Donnie, its trigger pulled there
    let t0 = n.w.tick;
    n.carry(Y, n.bought.id, at, 60);
    expect(manAt(n.w, n.bought.p), "the unlit lighter is at Donnie").toBe("Donnie");
    n.flick([Y]);
    n.step(30);
    expect(usesSince(t0), "the unlit lighter at Donnie is no use").toEqual([]);
    expect(n.now(), "the flame and its owner are unchanged").toEqual({ lit: true, owner: n.stock.id });
    n.carry(Y, n.bought.id, home(Y), 60);
    // the lit one to Donnie
    t0 = n.w.tick;
    n.carry(X, n.stock.id, at, 60);
    expect(manAt(n.w, n.stock.p), "the lit lighter is at Donnie").toBe("Donnie");
    n.step(30);
    expect(usesSince(t0), "the lit lighter at Donnie is the use, once").toEqual(["use.lighter.flame.donnie"]);
    expect(n.now()).toEqual({ lit: true, owner: n.stock.id });
    n.carry(X, n.stock.id, home(X), 60);
    n.squeeze[X] = 0;
    n.step(1);
    expect(n.w.hands[X].holds, "the holder opened").toBeNull();
    expect(n.now(), "flame and owner gone on the tick it leaves the hand").toEqual({ lit: false, owner: undefined });
    n.step(60);
    expect(n.now(), "60 ticks on").toEqual({ lit: false, owner: undefined });
    expect(n.bad, "ticks with a flame and no owner, an owner in no hand, the flame on another lighter, or an owner and no flame").toEqual([]);
  }, 60000);
});

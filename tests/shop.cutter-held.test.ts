// SAL'S FINE WHILE THE CIGAR CUTTER IS HELD STILL (the lead's, Dec 17, 2026, 7:21 PM MT: "pin Sal's recurring fine
// while held as a separate test: one uninterrupted touch must not count as new player intent unless kit explicitly
// says so").
//
// THE RULE (kit/13-SHOP.md, section 6): "The cigar cutter closes on the player's own cigar and on nothing else: held
// to a man's finger, cigar or toothpick it stays open, and he pulls back or pushes it away. Each counts toward his
// temper like any other row." script/shop_events.json, hands.cutter.sal: "The player holds the cigar cutter to Sal's
// finger, cigar or toothpick", temper 1. The kit names no second count for a cutter that is kept where it is.
//
// WHAT IS MEASURED (Dec 17, 2026, 7:15 PM MT, night.later, seed 1987): Sal's right hand comes over the felt for his
// fine, the last step of his temper, to (-0.127, 0.879, 0.025). A cutter the player holds there, his wrist not moved,
// is heard at Sal's hand each time that hand comes (src/shop/hears.ts, cutterHeard: his hand going away ends the
// touch, his hand coming back half a second later is a new one), and each hearing, at the top of his temper, is a
// new fine: hands.cutter.sal on ticks 1132 and 1540, temper.sal.3 on ticks 1141 and 1549, one stack each.
//
// The night is played by the hands' own scripted source; no field of the world is written. Counts are of ticks.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Vec3, World } from "../src/core/world";
import { rot } from "../src/hands/math";
import { scriptedHands } from "../src/hands/sources/scripted";
import { CUTTER_REACH_M, TOUCH_AGAIN_SECONDS, cutterHeard, newWorkMemory } from "../src/shop/hears";
import { tablePort } from "../src/hands/table-port";

/** A night whose inputs are the hands' own scripted source; a press given is pressed once, on the next tick; a path given leads one wrist. */
const nightByHands = () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  const presses: string[] = [];
  let path: { side: HandSide; at: Vec3[]; k: number; pinchFrom: number; pinchTo: number; closeFrom: number; closeTo: number } | null = null;
  let path2: { side: HandSide; at: Vec3[]; k: number } | null = null;
  const source = {
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      while (presses.length > 0) inputs.presses.push(presses.shift()!);
      if (path && path.k < path.at.length) {
        const hand = inputs.hands[path.side];
        hand.wrist = { p: path.at[path.k]!, q: hand.wrist.q };
        if (path.k >= path.pinchFrom && path.k < path.pinchTo) hand.pinch = 1;
        if (path.k >= path.closeFrom && path.k < path.closeTo) {
          hand.curl = [1, 1, 1, 1, 1];
          hand.pinch = 1;
        }
        path.k++;
      }
      if (path2 && path2.k < path2.at.length) {
        const hand = inputs.hands[path2.side];
        hand.wrist = { p: path2.at[path2.k]!, q: hand.wrist.q };
        path2.k++;
      }
      return inputs;
    },
  } as unknown as InputSource;
  night.setSource(source);
  return {
    night,
    world,
    hands,
    press: (p: string) => presses.push(p),
    /**
     * One wrist led from where it is through the places given, `ticks[i]` ticks to the i-th at one speed, the turn
     * of the wrist left as the source has it. `pinch`: the index finger closed on the ticks [from, to) of the path.
     */
    lead: (side: HandSide, through: readonly Vec3[], ticks: readonly number[], pinch: readonly [number, number] = [0, 0], close: readonly [number, number] = [0, 0]) => {
      const at: Vec3[] = [];
      let a: Vec3 = world.hands[side].wrist.p;
      through.forEach((b, i) => {
        for (let k = 1; k <= ticks[i]!; k++) at.push([a[0] + ((b[0] - a[0]) * k) / ticks[i]!, a[1] + ((b[1] - a[1]) * k) / ticks[i]!, a[2] + ((b[2] - a[2]) * k) / ticks[i]!]);
        a = b;
      });
      path = { side, at, k: 0, pinchFrom: pinch[0], pinchTo: pinch[1], closeFrom: close[0], closeTo: close[1] };
      return at.length;
    },
    /** The other wrist led at the same time, as `lead` leads one: an open hand, no finger closed. */
    also: (side: HandSide, through: readonly Vec3[], ticks: readonly number[]) => {
      const at: Vec3[] = [];
      let a: Vec3 = world.hands[side].wrist.p;
      through.forEach((b, i) => {
        for (let k = 1; k <= ticks[i]!; k++) at.push([a[0] + ((b[0] - a[0]) * k) / ticks[i]!, a[1] + ((b[1] - a[1]) * k) / ticks[i]!, a[2] + ((b[2] - a[2]) * k) / ticks[i]!]);
        a = b;
      });
      path2 = { side, at, k: 0 };
      return at.length;
    },
  };
};

const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const mm = (p: readonly number[]) => `(${p.map((v) => v.toFixed(3)).join(", ")})`;
/** Where Sal's right hand comes for his fine (MEASURED, above), 0.01 m over it and 0.02 m nearer the player. */
const WHERE_HIS_HAND_COMES: Vec3 = [-0.127, 0.889, 0.045];
/** The ticks the cutter is kept there after the first hearing: five of the 408 ticks from one fine to the next (MEASURED) and a rest. */
const KEPT_TICKS = 2400;

type Night = ReturnType<typeof nightByHands>;
/** One tick played: the events the shop raised on it, each with its tick, added to `heard`. */
const tickOf = (n: Night, heard: string[], seen: { n: number }) => {
  n.night.engine.step(1);
  const all = n.night.set.shop.dispatchedEvents();
  for (; seen.n < all.length; seen.n++) heard.push(`${all[seen.n]!.event} on tick ${n.world.tick}`);
};
const realOf = (world: World, side: HandSide) => (world.hands.more as unknown as Record<HandSide, { real?: { p: Vec3 }; thing?: { p: Vec3 } }>)[side];
/** The wrist's place for which the thing the hand holds stands at `to`. */
const wristFor = (world: World, side: HandSide, to: Vec3): Vec3 => {
  const m = realOf(world, side);
  return [to[0] - (m.thing!.p[0] - m.real!.p[0]), to[1] - (m.thing!.p[1] - m.real!.p[1]), to[2] - (m.thing!.p[2] - m.real!.p[2])];
};

/**
 * The night of the pin: the cutter taken by the left hand and held out where Sal's hand comes; three slaps by the
 * right hand. After the first hearing: "still", it is kept there; "carried", it is led home (over the felt, 0.3 m up
 * at the half of the way) and back to the same place, 60 ticks each way and 60 at home, before his hand comes again.
 */
const salsFine = (after: "still" | "carried") => {
  const n = nightByHands();
  const { night, world } = n;
  night.engine.step(30);
  n.hands.add([{ do: "take", hand: "left", thing: "cigar_cutter" }]);
  night.engine.step(240);
  expect(world.hands.left.holds, "the left hand holds the cigar cutter 240 ticks after the take was asked").toBe("cigar_cutter");
  const at = wristFor(world, "left", WHERE_HIS_HAND_COMES);
  const home: Vec3 = [...world.hands.left.wrist.p];
  const over: Vec3 = [(home[0] + at[0]) / 2, Math.max(home[1], at[1]) + 0.3, (home[2] + at[2]) / 2];
  n.lead("left", [over, at, at], [30, 30, 90 + 3 * 258 + KEPT_TICKS + 600]);
  const heard: string[] = [];
  const seen = { n: night.set.shop.dispatchedEvents().length };
  let held = 0;
  let ticks = 0;
  let firstOn = -1;
  let wristAtFirst: Vec3 | null = null;
  let wristMoved = 0;
  let farthest = 0;
  const dollars = () => (world.shop as unknown as { card?: { dollars?: number } }).card?.dollars ?? NaN;
  const balanceChanges: { tick: number; delta: number }[] = [];
  const one = () => {
    const before = dollars();
    tickOf(n, heard, seen);
    if (dollars() !== before) balanceChanges.push({ tick: world.tick, delta: dollars() - before });
    ticks++;
    if (world.hands.left.holds === "cigar_cutter") held++;
    if (firstOn < 0 && heard.some((e) => e.startsWith("hands.cutter.sal "))) {
      firstOn = world.tick;
      wristAtFirst = [...realOf(world, "left").real!.p] as Vec3;
    }
    if (wristAtFirst) wristMoved = Math.max(wristMoved, far(realOf(world, "left").real!.p, wristAtFirst));
    if (firstOn >= 0) farthest = Math.max(farthest, far(world.things.list.find((t) => t.id === "cigar_cutter")!.p, WHERE_HIS_HAND_COMES));
  };
  for (let i = 0; i < 90; i++) one();
  const dollarsBefore = dollars();
  for (let k = 0; k < 3; k++) {
    const h = world.men.Sal.headDrawn!;
    const f = rot(h.q, [0, -0.04, h.halfM[2] + 0.02]);
    const cheek: Vec3 = [h.p[0] + f[0], h.p[1] + f[1], h.p[2] + f[2]];
    const back: Vec3 = [...world.hands.right.wrist.p];
    n.also("right", [cheek, cheek, back], [8, 2, 8]);
    for (let i = 0; i < 258; i++) one();
  }
  expect(firstOn, `hands.cutter.sal was not heard while he came for his fine; the shop heard: ${heard.join(", ") || "nothing"}`).toBeGreaterThan(0);
  if (after === "carried") n.lead("left", [over, home, home, over, at, at], [30, 30, 60, 30, 30, KEPT_TICKS + 600]);
  while (world.tick < firstOn + KEPT_TICKS) one();
  const cutters = heard.filter((e) => e.startsWith("hands.cutter.sal "));
  const fines = heard.filter((e) => e.startsWith("temper.sal.3 "));
  const c = world.things.list.find((t) => t.id === "cigar_cutter")!;
  const told = `the cutter held ${held} of ${ticks} ticks, at the end at ${mm(c.p)}; from the first hearing (tick ${firstOn}) the left hand's real wrist moved at most ${(wristMoved * 1000).toFixed(2)} mm and the cutter stood at most ${farthest.toFixed(3)} m from the place in ${KEPT_TICKS} ticks; hands.cutter.sal ${cutters.length} times, temper.sal.3 ${fines.length} times; the player's dollars not in the pot ${dollarsBefore} before the slaps, ${dollars()} at the end; the shop heard: ${heard.join(", ") || "nothing"}`;
  console.log(`MEASURED ${after}: ${told}; wallet changes ${JSON.stringify(balanceChanges)}`);
  const fine = config.shop.fineStacks * config.game.stackValue;
  expect(heard.filter(e => e.startsWith("hands.slap.sal ")), told).toHaveLength(3);
  expect(dollarsBefore, told).toBeGreaterThan(fine * 3);
  expect(balanceChanges.map(b => b.delta), told).toEqual(Array(after === "still" ? 2 : 3).fill(-fine));
  expect(balanceChanges[0]!.tick, told).toBeLessThan(firstOn);
  expect(balanceChanges[1]!.tick, told).toBeGreaterThanOrEqual(firstOn);
  return { held, ticks, wristMoved, farthest, cutters, fines, told };
};

describe("the cigar cutter kept still where Sal's hand comes for his fine (kit/13-SHOP.md, section 6; script/shop_events.json, hands.cutter.sal)", () => {
  it(`the cutter is held out over the felt and not moved; three slaps bring Sal's hand for his fine: hands.cutter.sal is heard once, and kept there ${KEPT_TICKS} ticks more, the wrist not moved 1 mm, it is not heard again and he fines no more than twice (the slaps' fine and the cutter's one count)`, () => {
    const got = salsFine("still");
    expect(got.held, got.told).toBe(got.ticks);
    expect(got.wristMoved, got.told).toBeLessThan(0.001);
    expect(got.cutters.length, got.told).toBe(1);
    expect(got.fines.length, got.told).toBeLessThanOrEqual(2);
  });

  it(`A FRESH APPROACH COUNTS: the same night, but after the first hearing the cutter is led home and back to the same place before his hand comes again: hands.cutter.sal is heard a second time when it comes, and kept there after that, not a third (three fines at most: the slaps', and one for each of the two approaches)`, () => {
    const got = salsFine("carried");
    expect(got.held, got.told).toBe(got.ticks);
    expect(got.farthest, got.told).toBeGreaterThan(CUTTER_REACH_M);
    expect(got.cutters.length, got.told).toBe(2);
    expect(got.fines.length, got.told).toBeLessThanOrEqual(3);
  });
});

describe("the cutter at Donnie's hand at rest, by the hands (a man whose hand does not come and go)", () => {
  it("led to his nearer hand: hands.cutter.donnie once; kept there 600 ticks: not again; led home and back: a second time; let go at home by the hands' own drop, taken again and led to his hand: a third time", () => {
    const n = nightByHands();
    const { night, world } = n;
    night.engine.step(30);
    n.hands.add([{ do: "take", hand: "left", thing: "cigar_cutter" }]);
    night.engine.step(240);
    expect(world.hands.left.holds, "the left hand holds the cigar cutter").toBe("cigar_cutter");
    const me = world.hands.head.p;
    const hand = [world.men.Donnie.handL, world.men.Donnie.handR].filter((p): p is Vec3 => Array.isArray(p)).reduce((a, b) => (far(b, me) < far(a, me) ? b : a));
    const to: Vec3 = [hand[0], hand[1] + 0.03, hand[2]];
    const heard: string[] = [];
    const seen = { n: night.set.shop.dispatchedEvents().length };
    const play = (ticks: number) => {
      for (let i = 0; i < ticks; i++) tickOf(n, heard, seen);
    };
    const count = () => heard.filter((e) => e.startsWith("hands.cutter.donnie ")).length;
    const home: Vec3 = [...world.hands.left.wrist.p];
    const goAndStay = (stay: number) => {
      const at = wristFor(world, "left", to);
      const over: Vec3 = [(home[0] + at[0]) / 2, Math.max(home[1], at[1]) + 0.3, (home[2] + at[2]) / 2];
      play(n.lead("left", [over, at, at], [30, 30, stay]));
      return over;
    };
    const over = goAndStay(60);
    const first = count();
    play(n.lead("left", [wristFor(world, "left", to), wristFor(world, "left", to)], [1, 600]));
    const kept = count();
    play(n.lead("left", [over, home, home], [30, 30, 60]));
    goAndStay(60);
    const second = count();
    play(n.lead("left", [over, home, home], [30, 30, 30]));
    n.hands.add([{ do: "drop", hand: "left" }]);
    play(120);
    const letGo = world.hands.left.holds;
    n.hands.add([{ do: "take", hand: "left", thing: "cigar_cutter" }]);
    play(240);
    const again = world.hands.left.holds;
    goAndStay(60);
    const third = count();
    const told = `hands.cutter.donnie heard ${first} times when it came, ${kept} after 600 ticks kept, ${second} after home and back, ${third} after let go (the hand then held ${letGo ?? "nothing"}), taken again (${again ?? "nothing"}) and led back; the shop heard: ${heard.join(", ") || "nothing"}`;
    console.log(`MEASURED ${told}`);
    expect([first, kept, second, third], told).toEqual([1, 1, 2, 3]);
    expect(letGo, told).toBeNull();
    expect(again, told).toBe("cigar_cutter");
  });
});

describe("cutterHeard, the function, on a world of its own fields alone (src/shop/hears.ts): what is a new touch", () => {
  const hz = config.clock.tickHz;
  const C: Vec3 = [0, 0.9, 0];
  const AT: Vec3 = [0.02, 0.9, 0];
  const FAR: Vec3 = [0, 0.9, -0.5];
  const worldOf = () => ({ hands: { left: { holds: "c" as string | null }, right: { holds: null as string | null } }, things: { list: [{ id: "c", kind: "cigar_cutter", p: [...C] as Vec3 }] }, men: { Sal: { handR: [...FAR] as Vec3 }, Vince: { handL: [...FAR] as Vec3 }, Donnie: {} } });
  /** Plays ticks [from, to): who was heard, with the tick. */
  const run = (w: ReturnType<typeof worldOf>, mem: ReturnType<typeof newWorkMemory>, from: number, to: number) => {
    const out: string[] = [];
    for (let t = from; t < to; t++) for (const a of cutterHeard(w as unknown as World, t, hz, mem)) out.push(`${a.man}@${t}`);
    return out;
  };
  /** Sal's hand comes to the cutter's place for 20 ticks from `t`, then is away to `t + 400`. */
  const salComes = (w: ReturnType<typeof worldOf>, mem: ReturnType<typeof newWorkMemory>, t: number) => {
    w.men.Sal.handR = [...AT] as Vec3;
    const out = run(w, mem, t, t + 20);
    w.men.Sal.handR = [...FAR] as Vec3;
    return [...out, ...run(w, mem, t + 20, t + 400)];
  };

  it("NO NEW HOLD WHILE STATIONARY: his hand comes to the still cutter six times, 400 ticks apart: heard the first time and no other", () => {
    const w = worldOf();
    const mem = newWorkMemory();
    const out: string[] = [];
    for (let k = 0; k < 6; k++) out.push(...salComes(w, mem, k * 400));
    expect(out).toEqual(["Sal@0"]);
  });

  it(`a cutter that trembles ${(CUTTER_REACH_M * 500).toFixed(0)} mm each way where it is held is still kept: heard once in six comings`, () => {
    const w = worldOf();
    const mem = newWorkMemory();
    const out: string[] = [];
    for (let k = 0; k < 6; k++) {
      w.things.list[0]!.p = [C[0] + (k % 2 === 0 ? 1 : -1) * CUTTER_REACH_M * 0.5, C[1], C[2]];
      out.push(...salComes(w, mem, k * 400));
    }
    expect(out).toEqual(["Sal@0"]);
  });

  it("A FRESH APPROACH: carried farther than CUTTER_REACH_M from where it was heard and brought back, it is heard when his hand comes again; kept there, not after that", () => {
    const w = worldOf();
    const mem = newWorkMemory();
    const out = salComes(w, mem, 0);
    w.things.list[0]!.p = [C[0], C[1], C[2] + CUTTER_REACH_M + 0.01];
    out.push(...run(w, mem, 400, 401));
    w.things.list[0]!.p = [...C] as Vec3;
    out.push(...salComes(w, mem, 401), ...salComes(w, mem, 801));
    expect(out).toEqual(["Sal@0", "Sal@401"]);
  });

  it("A FRESH APPROACH BY THE PLAYER TO A HAND AT REST: his hand stays, the cutter is led 0.3 m away and back after half a second: heard again; back within half a second: not (the bar TOUCH_AGAIN_SECONDS, as before)", () => {
    const w = worldOf();
    const mem = newWorkMemory();
    w.men.Sal.handR = [...AT] as Vec3;
    const out = run(w, mem, 0, 10);
    w.things.list[0]!.p = [C[0], C[1], C[2] + 0.3];
    out.push(...run(w, mem, 10, 10 + TOUCH_AGAIN_SECONDS * hz - 5));
    w.things.list[0]!.p = [...C] as Vec3;
    out.push(...run(w, mem, 10 + TOUCH_AGAIN_SECONDS * hz - 5, 200));
    w.things.list[0]!.p = [C[0], C[1], C[2] + 0.3];
    out.push(...run(w, mem, 200, 200 + TOUCH_AGAIN_SECONDS * hz));
    w.things.list[0]!.p = [...C] as Vec3;
    out.push(...run(w, mem, 200 + TOUCH_AGAIN_SECONDS * hz, 400));
    expect(out).toEqual(["Sal@0", `Sal@${200 + TOUCH_AGAIN_SECONDS * hz}`]);
  });

  it("A RE-GRAB: let go for one tick and held again at the same place, it is heard when his hand comes again; the other hand's hold of it is a new hold too", () => {
    const w = worldOf();
    const mem = newWorkMemory();
    const out = salComes(w, mem, 0);
    w.hands.left.holds = null;
    out.push(...run(w, mem, 400, 401));
    w.hands.left.holds = "c";
    out.push(...salComes(w, mem, 401), ...salComes(w, mem, 801));
    w.hands.left.holds = null;
    w.hands.right.holds = "c";
    out.push(...salComes(w, mem, 1201), ...salComes(w, mem, 1601));
    expect(out).toEqual(["Sal@0", "Sal@401", "Sal@1201"]);
  });

  it("ANOTHER MAN: Vince's hand comes to the cutter kept where Sal was heard: Vince is heard, once; Sal's hand back there is not heard, and Vince's a second time is not", () => {
    const w = worldOf();
    const mem = newWorkMemory();
    const out = salComes(w, mem, 0);
    const vinceComes = (t: number) => {
      w.men.Vince.handL = [...AT] as Vec3;
      const got = run(w, mem, t, t + 20);
      w.men.Vince.handL = [...FAR] as Vec3;
      return [...got, ...run(w, mem, t + 20, t + 400)];
    };
    out.push(...vinceComes(400), ...salComes(w, mem, 800), ...vinceComes(1200));
    expect(out).toEqual(["Sal@0", "Vince@400"]);
  });
});

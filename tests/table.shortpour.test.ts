// A SHORT POUR AND A CRACKED SHELL (the lead's B8124, Dec 15, 2026: "Own the real short pour and one shell
// crack event too, coordinate the ids with sound"; the list's pour.short, "a short pour", and peanut.crack,
// "a shell is cracked", "the peanut in the fingers").
//
// WHAT IS ASKED:
//   1. A pour by hand that puts 0.003 l or more into a glass and stops before it is named (under 0.03 l) says one
//      row {what:"activity", cue:"pour.short"} on the glass's owner, POUR.shortSeconds after the last of it went
//      in, and no "pour.own"; nothing more is said while the bottle stands. The pour is then over: a pour begun
//      after it is a new one and is named "pour.own" when 0.03 l of ITS drink is in, and says no "pour.short".
//   2. Not a short pour: two ticks of drink (under 0.003 l); a long pour that stops for less than
//      POUR.shortSeconds and goes on (one "pour.own", no "pour.short"); a stream that misses every glass.
//   3. A peanut in the player's hand says one row {what:"activity", cue:"peanut.crack"} on "You" on the first
//      tick it is within CRACK.nearM of his mouth, before the "eaten" row, and never a second; a peanut held far
//      from his mouth, and one thrown past his mouth out of his hand, say none.
//
// WHAT THIS DOES NOT SHOW: any sound (the sound's unit has the lines); a hand of the hands' own system (the
// hand is set as tests/table.pour.test.ts and tests/table.peanut.test.ts set it). The table's own step in Node;
// ticks are asserted, nothing is timed. MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import { HAND, POUR, litresOf, mouthPointOf, rimOf, system, thingById } from "../src/scenes/table";
import { CRACK } from "../src/scenes/table/crack";
import { PEANUT, mouthOf, peanutsOf } from "../src/scenes/table/peanut";

const clock = clockNumbers();
const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const rows: { tick: number; h: World["things"]["happened"][number] }[] = [];
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
      for (const h of world.things.happened) rows.push({ tick, h });
    }
  };
  return { world, rows, step, now: () => tick };
};
type Night = ReturnType<typeof night>;
const lean = (rad: number): Quat => [Math.sin(rad / 2), 0, 0, Math.cos(rad / 2)];
/** The right hand holds `id` with its grip point at `at`, turned by `q` (as tests/table.pour.test.ts). */
const hold = (n: Night, id: string, at: Vec3, q: Quat): void => {
  const o = HAND.gripOffset;
  const x = q[0], w = q[3];
  const oy = o[1] * (1 - 2 * x * x) - o[2] * 2 * x * w;
  const oz = o[1] * 2 * x * w + o[2] * (1 - 2 * x * x);
  n.world.hands.right.wrist = { p: [at[0] - o[0], at[1] - oy, at[2] - oz], q };
  n.world.hands.right.pinch = 1;
  n.world.hands.right.holds = id;
};
const OVER_RIM_M = 0.08;
const HIGH: Vec3 = [0.0, 1.25, 0.75];
const LEAN = (-82 * Math.PI) / 180;
/** Where the grip point must be for the bottle's mouth to stand at `mouth` at the lean: read off a night of its own. */
const gripFor = (mouth: Vec3): Vec3 => {
  const n = night();
  n.step(2);
  const t = thingById(n.world.things, "whiskey_bottle")!;
  t.data.fill = 0;
  hold(n, t.id, HIGH, lean(0));
  n.step(20);
  hold(n, t.id, HIGH, lean(LEAN));
  n.step(3);
  const m = mouthPointOf(t);
  return [HIGH[0] + mouth[0] - m[0], HIGH[1] + mouth[1] - m[1], HIGH[2] + mouth[2] - m[2]];
};
/** A night with the whiskey bottle in the right hand, upright and high, and the grip that has its mouth over his glass (or `aside` of it). */
const overGlass = (aside: Vec3 = [0, 0, 0]) => {
  const n = night();
  n.step(2);
  const bottle = thingById(n.world.things, "whiskey_bottle")!;
  const glass = thingById(n.world.things, "glass.You")!;
  const rim = rimOf(glass);
  const grip = gripFor([rim[0] + aside[0], rim[1] + OVER_RIM_M + aside[1], rim[2] + aside[2]]);
  hold(n, bottle.id, HIGH, lean(0));
  n.step(20);
  const litres = () => Number(glass.data.fill) * litresOf(glass.kind);
  /** Leant until `l` litres more are in the glass (or `most` ticks), then stood up high. The tick the last went in. */
  const pour = (l: number, most = 600): number => {
    const was = litres();
    hold(n, bottle.id, grip, lean(LEAN));
    for (let i = 0; i < most && litres() - was < l - 1e-9; i++) n.step(1);
    hold(n, bottle.id, HIGH, lean(0));
    return Number(bottle.data.pourInTick);
  };
  return { n, bottle, glass, grip, litres, pour };
};
const acts = (n: Night, cue: string) => n.rows.filter((r) => r.h.what === "activity" && r.h.cue === cue);
const shortTicks = Math.round(POUR.shortSeconds * clock.tickHz);

describe("a short pour and a cracked shell (B8124)", () => {
  it("a splash of under 0.03 l by hand says one pour.short, POUR.shortSeconds after the last of it, and no pour.own; the pour after it is a new one, named pour.own by its own 0.03 l", () => {
    const { n, bottle, glass, litres, pour } = overGlass();
    const was = litres();
    const lastIn = pour(0.01);
    const in1 = litres() - was;
    n.step(180);
    const shorts = acts(n, "pour.short");
    expect(in1, "litres the splash put in").toBeGreaterThanOrEqual(0.01 - 1e-9);
    expect(in1, "litres the splash put in").toBeLessThan(POUR.saidAtL);
    expect(shorts.length, "pour.short rows of the splash").toBe(1);
    expect(shorts[0]!.tick - lastIn, "ticks from the last drink in to the row").toBe(shortTicks);
    expect([shorts[0]!.h.id, shorts[0]!.h.on], "the row's vessel and whose glass").toEqual([bottle.id, "You"]);
    const rim = rimOf(glass);
    expect(Math.hypot(shorts[0]!.h.at[0] - rim[0], shorts[0]!.h.at[1] - rim[1], shorts[0]!.h.at[2] - rim[2]), "the row is at the glass's rim, metres").toBeLessThan(1e-6);
    expect(acts(n, "pour.own").length, "pour.own rows of the splash").toBe(0);
    // The pour after it: named by its own drink, and not short.
    const was2 = litres();
    pour(0.05);
    n.step(180);
    const owns = acts(n, "pour.own");
    expect(owns.length, "pour.own rows of the second pour").toBe(1);
    expect(acts(n, "pour.short").length, "pour.short rows after the second pour").toBe(1);
    expect(litres() - was2, "litres the second pour put in").toBeGreaterThanOrEqual(0.05 - 1e-9);
    console.log(`MEASURED a short pour: ${(in1 * 1000).toFixed(1)} ml in, last on tick ${lastIn}, "pour.short" on tick ${shorts[0]!.tick} (+${shorts[0]!.tick - lastIn}); the pour after: "pour.own" on tick ${owns[0]!.tick}, no second "pour.short"`);
  });

  it("not a short pour: two ticks of drink; a long pour that stops for less than POUR.shortSeconds and goes on; a stream that misses every glass", () => {
    {
      const { n, litres, pour } = overGlass();
      const was = litres();
      pour(0.002);
      n.step(180);
      expect(litres() - was, "litres of the drip").toBeLessThan(POUR.shortLeastL);
      expect(litres() - was, "litres of the drip").toBeGreaterThan(0);
      expect([acts(n, "pour.short").length, acts(n, "pour.own").length], "rows of a drip: short, own").toEqual([0, 0]);
    }
    {
      const { n, litres, pour } = overGlass();
      const was = litres();
      pour(0.015);
      n.step(shortTicks - 6);
      pour(0.03);
      n.step(180);
      expect(litres() - was, "litres of the pour with a stop in it").toBeGreaterThanOrEqual(0.045 - 1e-9);
      expect([acts(n, "pour.short").length, acts(n, "pour.own").length], "rows of a pour that stops briefly: short, own").toEqual([0, 1]);
    }
    {
      const { n, bottle, litres, pour } = overGlass([0.15, 0, 0]);
      const was = litres();
      const full = Number(bottle.data.fill);
      pour(1, 30);
      n.step(180);
      expect(Number(bottle.data.fill), "the bottle lost drink").toBeLessThan(full);
      expect(litres() - was, "litres in his glass from a stream beside it").toBe(0);
      expect([acts(n, "pour.short").length, acts(n, "pour.own").length], "rows of a miss: short, own").toEqual([0, 0]);
    }
  });

  it("a peanut in his hand is cracked once on the first tick it is within CRACK.nearM of his mouth, before it is eaten; held far or thrown past his mouth it is not", () => {
    const n = night();
    n.step(2);
    const handAt = (at: Vec3): void => {
      const o = HAND.gripOffset;
      n.world.hands.right.wrist = { p: [at[0] - o[0], at[1] - o[1], at[2] - o[2]], q: [0, 0, 0, 1] };
    };
    const take = (): Thing => {
      const bowl = n.world.things.list.find((t) => t.kind === "peanut_bowl")!;
      n.world.hands.right.pinch = 0;
      n.world.hands.right.holds = null;
      handAt([bowl.p[0], bowl.p[1] + 0.03, bowl.p[2]]);
      n.step(2);
      const had = new Set(peanutsOf(n.world.things).map((t) => t.id));
      n.world.hands.right.pinch = 1;
      n.step(1);
      const made = peanutsOf(n.world.things).filter((t) => !had.has(t.id));
      expect(made.length, "peanuts made by one closing in the bowl").toBe(1);
      n.world.hands.right.holds = made[0]!.id;
      n.step(1);
      return made[0]!;
    };
    const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const mouth = mouthOf(n.world);
    // Held far: none.
    const p = take();
    const from: Vec3 = [mouth[0] + 0.1, mouth[1] - 0.4, mouth[2] - 0.3];
    handAt(from);
    n.step(60);
    expect(far(p.p, mouth), "the peanut held far from his mouth, metres").toBeGreaterThan(CRACK.nearM);
    expect(acts(n, "peanut.crack").length, "crack rows of a peanut held far").toBe(0);
    // Brought to his mouth over 40 ticks.
    let firstNear = -1;
    for (let i = 1; i <= 40 && p.where !== "away"; i++) {
      const u = i / 40;
      handAt([from[0] + (mouth[0] - from[0]) * u, from[1] + (mouth[1] - from[1]) * u, from[2] + (mouth[2] - from[2]) * u]);
      n.step(1);
      if (firstNear < 0 && far(p.p, mouth) <= CRACK.nearM) firstNear = n.now() - 1;
    }
    n.step(30);
    const cracks = acts(n, "peanut.crack");
    const eaten = n.rows.filter((r) => r.h.what === "eaten" && r.h.id === p.id);
    expect(cracks.length, "crack rows of the peanut brought to his mouth").toBe(1);
    expect([cracks[0]!.h.id, cracks[0]!.h.on, cracks[0]!.tick], "the row's peanut, whose, and its tick").toEqual([p.id, "You", firstNear]);
    expect(p.data.cracked, "the peanut keeps the tick").toBe(firstNear);
    expect(eaten.length, "eaten rows").toBe(1);
    expect(eaten[0]!.tick, "it is eaten after it is cracked").toBeGreaterThan(cracks[0]!.tick);
    expect(n.rows.indexOf(cracks[0]!), "the crack's row is before the eaten row").toBeLessThan(n.rows.indexOf(eaten[0]!));
    // Thrown past his mouth out of his hand: none more.
    const q = take();
    handAt([mouth[0], mouth[1] - 0.45, mouth[2] - 0.2]);
    n.step(20);
    n.world.hands.right.pinch = 0;
    n.world.hands.right.holds = null;
    n.step(1);
    q.p = [mouth[0] + 0.05, mouth[1] - 0.12, mouth[2] - 0.12];
    q.v = [0, 2.5, 0.5];
    let nearest = Infinity;
    for (let i = 0; i < 90; i++) {
      n.step(1);
      nearest = Math.min(nearest, far(q.p, mouth));
    }
    expect(q.heldBy, "the thrown peanut is in no hand").toBeNull();
    expect(nearest, "how near his mouth the thrown peanut passed, metres").toBeLessThan(CRACK.nearM);
    expect(acts(n, "peanut.crack").length, "crack rows after a peanut is thrown past his mouth").toBe(1);
    console.log(`MEASURED a cracked shell: "peanut.crack" on tick ${cracks[0]!.tick}, ${(far(cracks[0]!.h.at as Vec3, mouth) * 1000).toFixed(0)} mm from his mouth (within ${CRACK.nearM * 1000}); "eaten" on tick ${eaten[0]!.tick} (within ${PEANUT.mouthM * 1000}); a thrown one passed ${(nearest * 1000).toFixed(0)} mm from his mouth: no row`);
  });
});

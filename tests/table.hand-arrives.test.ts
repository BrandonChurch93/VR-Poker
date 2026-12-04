// A hand that jumps, and where the house card rests (the lead's ruling of Dec 4, 2026, 3:41 PM MT, on the
// whole-game join's meeting point at tests/hands.vr-and-perf.test.ts line 404).
//
// A tracked hand can move any distance in one tick in a headset. Before this, a push gave a thing the
// hand's step times the tick rate, clamped to SIM.maxSpeed (18 m/s): the hands' own test stepped a hand
// 0.085 m onto the house card (5.07 m/s) and later 0.96 m onto it where it lay on the rail (17.84 m/s),
// and the card left the table. The rules checked here:
//   1. a hand that was not at a thing a tick ago and is inside it now eases it out: at most the speed
//      that clears the overlap in HAND.easeTicks ticks, at most HAND.easeMostSpeed, and it tips nothing;
//   2. nothing a hand meets leaves faster than HAND.pushMostSpeed, whatever the hand does; a thing that
//      a pushed thing then strikes leaves by the solver's own knock rule (pushApart: 1.3 times the
//      closing speed, shared by weight), so at most 1.3 times that from one strike;
//   3. the house card rests lying on the felt on the player's side (kit/13-SHOP.md, line 29: "a stiff
//      laminated card the size of a diner menu that lies on the player's side of the table"), never on
//      the rail: let go there, it slides onto the felt at SIM.railSlipSpeed.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Thing, type Vec3, type World } from "../src/core/world";
import { HAND, SIM, TABLE, halfOf, hold, isFlat, isFree, kindOf, layAt, letFly, makeThing, placeOf, qLying, qTurn, radiusOf, release, slipOffRail, system, thingById, tipped } from "../src/scenes/table";

const clock = clockNumbers();

const makeWorld = (seed = config.seed) => {
  const world = emptyWorld(config, seed);
  const ctx: Ctx = { config, random: createRandom(seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
    }
  };
  return { world, things: world.things, ctx, step };
};

/** Puts the grip point of an empty hand at a place. */
const setHand = (world: World, side: HandSide, grip: Vec3) => {
  const o = HAND.gripOffset;
  world.hands[side].wrist = { p: [grip[0] - o[0], grip[1] - o[1], grip[2] - o[2]], q: [0, 0, 0, 1] };
  world.hands[side].holds = null;
};

const flatSpeed = (t: Thing) => Math.hypot(t.v[0], t.v[2]);
const reachOf = (t: Thing) => HAND.pushRadiusM + (isFlat(t) ? Math.min(kindOf(t.kind).size[0], kindOf(t.kind).size[2]) / 2 : radiusOf(t));
const fastest = (world: World) => Math.max(0, ...world.things.list.filter((t) => isFree(t) && t.where === "table").map(flatSpeed));
const STEPS_M = [0.05, 0.085, 0.3, 0.96, 2.5];
const WAYS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i * Math.PI) / 4 + 0.2);
const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[2] - b[2]);
/** How far a flat thing reaches from its middle toward the rail, as it is turned. */
const reachToRail = (t: Thing) => {
  const d = Math.hypot(t.p[0], t.p[2]);
  const n = [t.p[0] / d, t.p[2] / d];
  const size = kindOf(t.kind).size;
  const ax = qTurn(t.q, [1, 0, 0]);
  const az = qTurn(t.q, [0, 0, 1]);
  return (Math.abs(n[0] * ax[0] + n[1] * ax[2]) * size[0] + Math.abs(n[0] * az[0] + n[1] * az[2]) * size[2]) / 2;
};

describe("a hand that arrives inside a loose thing", () => {
  it("states its numbers: the ease is slower than a tip, the push cap is far under a throw", () => {
    expect(HAND.pushMostSpeed).toBe(3);
    expect(HAND.easeMostSpeed).toBe(1);
    expect(HAND.easeTicks).toBe(6);
    expect(HAND.easeMostSpeed).toBeLessThan(HAND.tipPushSpeed);
    expect(HAND.easeMostSpeed).toBeLessThanOrEqual(HAND.pushMostSpeed);
    expect(HAND.pushMostSpeed).toBeLessThan(SIM.maxSpeed);
  });

  it("eases each kind of thing out over several ticks, whatever the length of the hand's one-tick step, and tips nothing", () => {
    // One thing of each kind that lies on the table at the start.
    const first = makeWorld();
    const ids: string[] = [];
    const kinds = new Set<string>();
    for (const t of first.things.list) {
      if (!isFree(t) || t.where !== "table" || kinds.has(t.kind)) continue;
      kinds.add(t.kind);
      ids.push(t.id);
    }
    expect(ids.length).toBeGreaterThanOrEqual(8);
    expect(ids).toContain("house_card");

    const bad: string[] = [];
    let runs = 0;
    let fastestSeen = 0;
    let earliestClear = Infinity;
    for (const id of ids) {
      for (const stepM of STEPS_M) {
        for (const way of WAYS) {
          const { world, things, step } = makeWorld();
          const t = thingById(things, id)!;
          const start: Vec3 = [t.p[0], t.p[1], t.p[2]];
          const reach = reachOf(t);
          const y = t.p[1] + halfOf(t) + 0.005;
          // The hand comes to rest a third of its reach short of the thing's middle, from stepM away.
          const at: Vec3 = [start[0] - Math.cos(way) * reach * 0.33, y, start[2] - Math.sin(way) * reach * 0.33];
          const from: Vec3 = [at[0] - Math.cos(way) * stepM, y, at[2] - Math.sin(way) * stepM];
          setHand(world, "left", [1.5, 1.2, 1.5]);
          setHand(world, "right", from);
          step(1);
          const others = things.list.filter((o) => o !== t && isFree(o) && o.where === "table").map((o) => [o.p[0], o.p[2]]);
          // Only a hand that was not at the thing a tick ago is an arrival (a 0.05 m step may start at it).
          if (far(from, start) <= reach + 1e-3) continue;
          runs++;
          setHand(world, "right", at);
          let clear: number | null = null;
          for (let k = 0; k < 40; k++) {
            step(1);
            const label = `${id} step ${stepM} way ${way.toFixed(2)} tick ${k}`;
            const s = flatSpeed(t);
            fastestSeen = Math.max(fastestSeen, s);
            if (k === 0) {
              // The speed that clears the whole reach in easeTicks ticks is the most an arrival can give.
              if (s > HAND.easeMostSpeed + 1e-9) bad.push(`${label}: ${s} m/s over the ease cap`);
              if (s > (reach * clock.tickHz) / HAND.easeTicks + 1e-9) bad.push(`${label}: ${s} m/s clears the overlap in under ${HAND.easeTicks} ticks`);
              if (far(t.p, start) > reach / HAND.easeTicks + 1e-9) bad.push(`${label}: moved ${far(t.p, start)} m in the first tick`);
            }
            if (fastest(world) > HAND.pushMostSpeed + 1e-9) bad.push(`${label}: something at ${fastest(world)} m/s`);
            if (t.where !== "table") bad.push(`${label}: where ${t.where}`);
            if (tipped(t)) bad.push(`${label}: tipped`);
            if (clear === null && far(t.p, at) > reach) clear = k + 1;
          }
          if (clear !== null) {
            earliestClear = Math.min(earliestClear, clear);
            if (clear < HAND.easeTicks) bad.push(`${id} step ${stepM} way ${way.toFixed(2)}: clear of the hand after ${clear} ticks`);
          }
          // It ends at rest, on the table, no farther off than an eased thing slides (0.25 m).
          if (!t.asleep) bad.push(`${id} step ${stepM} way ${way.toFixed(2)}: not at rest after 40 ticks`);
          if (far(t.p, start) > 0.25) bad.push(`${id} step ${stepM} way ${way.toFixed(2)}: ended ${far(t.p, start)} m away`);
          // And nothing else was thrown about: every other thing within a hand's breadth of where it lay.
          things.list.filter((o) => o !== t && isFree(o) && o.where === "table").forEach((o, i) => {
            if (others[i] && Math.hypot(o.p[0] - others[i][0], o.p[2] - others[i][1]) > 0.25) bad.push(`${id} step ${stepM}: ${o.id} ended far from where it lay`);
          });
        }
      }
    }
    expect(bad.slice(0, 12)).toEqual([]);
    expect(runs).toBeGreaterThan(250);
    expect(fastestSeen).toBeGreaterThan(0.1);
    expect(fastestSeen).toBeLessThanOrEqual(HAND.easeMostSpeed + 1e-9);
    expect(earliestClear).toBeGreaterThanOrEqual(HAND.easeTicks);
  });

  it("nothing a hand meets leaves faster than HAND.pushMostSpeed: a hand that chases the thing, and a hand that sweeps on", () => {
    const bad: string[] = [];
    let fastestSeen = 0;
    let fastestStruck = 0;
    for (const id of ["house_card", "glass.You", "ashtray", "lighter"]) {
      for (const stepM of STEPS_M) {
        for (const how of ["chase", "sweep"] as const) {
          const { world, things, step } = makeWorld();
          const t = thingById(things, id)!;
          expect(t, id).toBeDefined();
          const y = t.p[1] + halfOf(t) + 0.005;
          setHand(world, "left", [1.5, 1.2, 1.5]);
          let hand: Vec3 = [t.p[0] + stepM * 0.6, y, t.p[2] + stepM * 0.8];
          setHand(world, "right", hand);
          step(1);
          for (let k = 0; k < 60; k++) {
            // Chase: the hand is put on the thing's own place every tick (what the hands' test does).
            // Sweep: the hand goes on by the same step every tick, toward and past the thing.
            hand = how === "chase" ? [t.p[0], y, t.p[2]] : [hand[0] - stepM * 0.6, y, hand[2] - stepM * 0.8];
            setHand(world, "right", hand);
            step(1);
            const s = flatSpeed(t);
            fastestSeen = Math.max(fastestSeen, s);
            if (s > HAND.pushMostSpeed + 1e-9) bad.push(`${id} ${how} step ${stepM} tick ${k}: ${s} m/s`);
            // What the pushed thing strikes on its way (a roll struck by the ashtray): one strike of the solver.
            const all = fastest(world);
            fastestStruck = Math.max(fastestStruck, all);
            if (all > 1.3 * HAND.pushMostSpeed + 1e-9) bad.push(`${id} ${how} step ${stepM} tick ${k}: something at ${all} m/s`);
          }
        }
      }
    }
    expect(bad.slice(0, 12)).toEqual([]);
    // The cap is reached, so it is the cap that holds the speed down and not a hand that pushed nothing.
    expect(fastestSeen).toBeGreaterThan(HAND.pushMostSpeed - 0.2);
    expect(fastestSeen).toBeLessThanOrEqual(HAND.pushMostSpeed);
    // MEASURED here: 3.42 m/s, the roll at Vince's place struck by the ashtray.
    expect(fastestStruck).toBeLessThan(3.5);
  });

  it("a hand already at a thing still pushes it at the hand's own speed, under the cap", () => {
    const { world, things, step } = makeWorld();
    const t = thingById(things, "house_card")!;
    const y = t.p[1] + halfOf(t) + 0.005;
    const speed = 0.5;
    let x = t.p[0] + 0.2;
    setHand(world, "left", [1.5, 1.2, 1.5]);
    setHand(world, "right", [x, y, t.p[2]]);
    step(1);
    let most = 0;
    for (let k = 0; k < 30; k++) {
      x -= speed / clock.tickHz;
      setHand(world, "right", [x, y, t.p[2]]);
      step(1);
      most = Math.max(most, flatSpeed(t));
    }
    // Pushed at the hand's speed (read after the tick, so less one tick of the felt's drag), never faster.
    expect(most).toBeGreaterThan(speed - (kindOf(t.kind).drag * SIM.gravity) / clock.tickHz - 1e-9);
    expect(most).toBeLessThanOrEqual(speed + 1e-9);
    expect(t.p[0]).toBeLessThan(placeOf("house_card").at[0] - 0.02);
  });
});

describe("the house card and the hands' two one-tick steps", () => {
  it("step 1 of the hands' test: a hand at rest above the table is on the card 0.085 m away a tick later, which gave 5.07 m/s; now it is eased and stays near its place", () => {
    const { world, things, step } = makeWorld();
    const t = thingById(things, "house_card")!;
    const home = placeOf("house_card").at;
    const y = t.p[1] + halfOf(t) + 0.005;
    setHand(world, "left", [1.5, 1.2, 1.5]);
    setHand(world, "right", [home[0] + 0.083, y + 0.1, home[1] + 0.016]);
    step(1);
    setHand(world, "right", [home[0] + 0.02, y, home[1] + 0.004]);
    step(1);
    expect(flatSpeed(t)).toBeGreaterThan(0.1);
    expect(flatSpeed(t)).toBeLessThanOrEqual(HAND.easeMostSpeed);
    step(60);
    expect(t.asleep).toBe(true);
    expect(t.where).toBe("table");
    expect(t.data.on).toBe("felt");
    expect(Math.hypot(t.p[0] - home[0], t.p[2] - home[1])).toBeLessThan(0.12);
  });

  it("step 2 of the hands' test: 0.96 m onto the card lying on the far rail gave 17.84 m/s and sent it to the wall; now it stays on the table", () => {
    const { world, things, step } = makeWorld();
    const t = thingById(things, "house_card")!;
    // Where the card lay at tick 199 of the hands' test on the join: on the rail by Sal, asleep.
    layAt(things, t, -0.341, -0.407, qLying(0.4, true));
    expect(t.data.on).toBe("rail");
    const y = t.p[1] + halfOf(t) + 0.005;
    setHand(world, "left", [1.5, 1.2, 1.5]);
    setHand(world, "right", [0.239 - 0.07, y, 0.515 - 0.09]);
    step(1);
    setHand(world, "right", [-0.341 + 0.02, y, -0.407 + 0.025]);
    let most = 0;
    let mostFlat = 0;
    for (let k = 0; k < 120; k++) {
      step(1);
      most = Math.max(most, Math.hypot(t.v[0], t.v[1], t.v[2]));
      mostFlat = Math.max(mostFlat, flatSpeed(t));
      expect(t.where === "table" || t.where === "air", `tick ${k}: ${t.where}`).toBe(true);
      expect(Math.hypot(t.p[0], t.p[2]), `tick ${k}`).toBeLessThanOrEqual(TABLE.radius);
    }
    expect(mostFlat).toBeGreaterThan(0.1);
    expect(mostFlat).toBeLessThanOrEqual(HAND.easeMostSpeed);
    // With the 12 mm drop from the rail onto the felt.
    expect(most).toBeLessThanOrEqual(HAND.easeMostSpeed + 0.5);
    expect(t.asleep).toBe(true);
    expect(t.where).toBe("table");
    expect(t.data.on).toBe("felt");
  });
});

describe("where the house card rests", () => {
  it("lies at the start on the felt on the player's side, where the layout puts it (kit/13-SHOP.md, line 29)", () => {
    const { things } = makeWorld();
    const t = thingById(things, "house_card")!;
    const home = placeOf("house_card");
    expect(home.on).toBe("felt");
    expect(home.seat).toBe("You");
    expect(home.at[1]).toBeGreaterThan(0);
    expect([t.p[0], t.p[2]]).toEqual(home.at);
    expect(t.p[1]).toBeCloseTo(TABLE.feltY + halfOf(t), 9);
    expect(t.data.on).toBe("felt");
    expect(Math.hypot(t.p[0], t.p[2]) + reachToRail(t)).toBeLessThanOrEqual(TABLE.feltRadius);
    // It is wider than the rail, which is why it cannot lie on it.
    const size = kindOf("house_card").size;
    expect(Math.min(size[0], size[2])).toBeGreaterThan(TABLE.radius - TABLE.feltRadius);
  });

  it("let go anywhere over the rail, it slides onto the felt at SIM.railSlipSpeed and rests lying flat, the whole of it on the felt", () => {
    expect(SIM.railSlipSpeed).toBe(0.3);
    const bad: string[] = [];
    let runs = 0;
    let longestSlide = 0;
    for (const radius of [TABLE.feltRadius + 0.001, 0.52, 0.55, 0.58, TABLE.radius - 0.001]) {
      for (const angle of [0.3, 1.2, 2.2, 3.6, 4.4, 5.5]) {
        for (const yaw of [0, 0.7, Math.PI / 2]) {
          for (const height of [0, 0.15]) {
            const { things, step } = makeWorld();
            const t = thingById(things, "house_card")!;
            const label = `radius ${radius} angle ${angle} yaw ${yaw} height ${height}`;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;
            // Clear of the men: a man is a solid of his own, and the card is put down beside him, not in him.
            hold(things, "house_card", "right", { p: [x, TABLE.feltY + TABLE.railRise + halfOf(t) + height, z], q: qLying(yaw, true) });
            t.p = [x, TABLE.feltY + TABLE.railRise + halfOf(t) + height, z];
            t.q = qLying(yaw, true);
            release(things, "house_card", [0, 0, 0]);
            runs++;
            let was: Vec3 = [t.p[0], t.p[1], t.p[2]];
            let ticks = 0;
            for (; ticks < 240 && !t.asleep; ticks++) {
              step(1);
              // It slides; it is not put somewhere: no tick moves it farther than the slip speed allows.
              if (far(t.p, was) > SIM.railSlipSpeed / clock.tickHz + 1e-6) bad.push(`${label}: moved ${far(t.p, was)} m in tick ${ticks}`);
              if (flatSpeed(t) > SIM.railSlipSpeed + 1e-9) bad.push(`${label}: ${flatSpeed(t)} m/s at tick ${ticks}`);
              if (t.where !== "table" && t.where !== "air") bad.push(`${label}: where ${t.where} at tick ${ticks}`);
              was = [t.p[0], t.p[1], t.p[2]];
            }
            longestSlide = Math.max(longestSlide, far(t.p, [x, 0, z]));
            if (!t.asleep) bad.push(`${label}: not at rest after 240 ticks`);
            if (t.data.on !== "felt") bad.push(`${label}: rests on ${String(t.data.on)}`);
            if (Math.abs(t.p[1] - (TABLE.feltY + halfOf(t))) > 1e-9) bad.push(`${label}: rests at height ${t.p[1]}`);
            if (Math.hypot(t.p[0], t.p[2]) + reachToRail(t) > TABLE.feltRadius + 1e-6) bad.push(`${label}: reaches ${Math.hypot(t.p[0], t.p[2]) + reachToRail(t)} m from the middle`);
            if (qTurn(t.q, [0, 1, 0])[1] < 0.999) bad.push(`${label}: not lying flat`);
            if (slipOffRail(t, kindOf(t.kind)) !== null) bad.push(`${label}: still to slip`);
          }
        }
      }
    }
    expect(bad.slice(0, 12)).toEqual([]);
    expect(runs).toBe(180);
    // From the rail's outer edge it has the rail's width and its own reach to go.
    expect(longestSlide).toBeGreaterThan(TABLE.radius - TABLE.feltRadius);
    expect(longestSlide).toBeLessThan(TABLE.radius - TABLE.feltRadius + 0.13);
  });

  it("thrown at the rail it still ends lying on the felt, and a playing card, narrower than the rail, may lie on the rail as before", () => {
    const { things, step } = makeWorld();
    const t = thingById(things, "house_card")!;
    t.p = [0.1, TABLE.feltY + 0.2, 0.3];
    letFly(t, [1.2, 0.5, 1.4], [0, 2, 0]);
    step(400);
    expect(t.asleep).toBe(true);
    if (t.where === "table") {
      expect(t.data.on).toBe("felt");
      expect(Math.hypot(t.p[0], t.p[2]) + reachToRail(t)).toBeLessThanOrEqual(TABLE.feltRadius + 1e-6);
    } else {
      // Past the rail it is on the floor, and comes back like the rest of shop.alwaysComeBack.
      expect(["floor", "man"]).toContain(t.where);
    }

    const card = makeThing(things, "card", [0, 0, 0], { id: "card.on-rail" });
    layAt(things, card, 0, 0.56, qLying(0, false));
    expect(card.data.on).toBe("rail");
    expect(slipOffRail(card, kindOf("card"))).toBeNull();
    card.asleep = false;
    step(60);
    expect(card.data.on).toBe("rail");
    expect([card.p[0], card.p[2]]).toEqual([0, 0.56]);
  });
});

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
//
// TWO ROWS ARE MIRRORED, AND WHY (the lead's B1829 (2a), Dec 6, 2026: "the mirrored rows of
// tests/table.hand-arrives stand as they are, with the reason said in the file's head"). The rows "a hand
// already at a thing still pushes it at the hand's own speed, under the cap" and "step 1 of the hands' test"
// push the house card. Since the card lies at (0.010, 0.29) (the lead's B1768, 4) a push to its left is
// stopped by the ashtray after 3.1 mm (B1342, 3: the card shoved stops at what lies beside it; B357: it
// pushes nothing), where to its right it has 90.2 mm free. So in these two rows the hand comes from the
// card's left and pushes it to the right: the same hand, the same steps, the same bars, mirrored across the
// card's middle. No bar was changed. MEASURED with the hand from the right, as the rows had it: 0.00015 m/s
// against the bar of more than 0.1 m/s. The push that stops at the ashtray has a row of its own
// (tests/table.cardstop.test.ts).
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { checkSettledGuide } from "./helpers/guide-return";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Thing, type Vec3, type World } from "../src/core/world";
import { HAND, SIM, TABLE, footprintOf, gapBetween, halfOf, hold, isFlat, isFree, kindOf, layAt, letFly, makeThing, placeOf, qLying, qTurn, radiusOf, release, slipOffRail, system, thingById, tipped } from "../src/scenes/table";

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
    // The hand comes from the card's left and pushes it to the right, where the felt beside it is free: since the
    // card lies at (0.010, 0.29) (the lead's B1768, 4, Dec 6, 2026) the ashtray stops the card 3.1 mm into a push to
    // the left (the card shoved stops at what lies beside it, B1342, 3); to the right 90.2 mm are free. MEASURED
    // with the push to the left as this row had it: the most the card went was 0 m/s.
    let x = t.p[0] - 0.2;
    setHand(world, "left", [1.5, 1.2, 1.5]);
    setHand(world, "right", [x, y, t.p[2]]);
    step(1);
    let most = 0;
    for (let k = 0; k < 30; k++) {
      x += speed / clock.tickHz;
      setHand(world, "right", [x, y, t.p[2]]);
      step(1);
      most = Math.max(most, flatSpeed(t));
    }
    // Pushed at the hand's speed (read after the tick, so less one tick of the felt's drag), never faster.
    expect(most).toBeGreaterThan(speed - (kindOf(t.kind).drag * SIM.gravity) / clock.tickHz - 1e-9);
    expect(most).toBeLessThanOrEqual(speed + 1e-9);
    expect(t.p[0]).toBeGreaterThan(placeOf("house_card").at[0] + 0.02);
  });
});

describe("the house card and the hands' two one-tick steps", () => {
  it("step 1 of the hands' test: a hand at rest above the table is on the card 0.085 m away a tick later, which gave 5.07 m/s; now it is eased and stays near its place", () => {
    const { world, things, step } = makeWorld();
    const t = thingById(things, "house_card")!;
    const home = placeOf("house_card").at;
    const y = t.p[1] + halfOf(t) + 0.005;
    setHand(world, "left", [1.5, 1.2, 1.5]);
    // The hand comes onto the card from its left (mirrored across the card's middle since the card lies at
    // (0.010, 0.29), B1768, 4: to its left the ashtray stops the card after 3.1 mm, B1342, 3; MEASURED with the
    // hand from the right as this row had it: 0.00015 m/s).
    setHand(world, "right", [home[0] - 0.083, y + 0.1, home[1] + 0.016]);
    step(1);
    setHand(world, "right", [home[0] - 0.02, y, home[1] + 0.004]);
    step(1);
    expect(flatSpeed(t)).toBeGreaterThan(0.1);
    expect(flatSpeed(t)).toBeLessThanOrEqual(HAND.easeMostSpeed);
    step(60);
    expect(t.asleep).toBe(true);
    expect(t.where).toBe("table");
    expect(t.data.on).toBe("felt");
    expect(Math.hypot(t.p[0] - home[0], t.p[2] - home[1])).toBeLessThan(0.12);
  });

  it("step 2 of the hands' test: 0.96 m onto the far rail card, not a 17.84 m/s launch; it settles on the felt before coming back", () => {
    const { world, things, step } = makeWorld();
    const t = thingById(things, "house_card")!;
    // Prime the previous hand pose while the card is still at home. Otherwise
    // the far card is already in a man's hand on the intended contact tick.
    const y = TABLE.feltY + TABLE.railRise + 2 * halfOf(t) + 0.005;
    setHand(world, "left", [1.5, 1.2, 1.5]);
    setHand(world, "right", [0.239 - 0.07, y, 0.515 - 0.09]);
    step(1);
    // Where the card lay at tick 199 of the hands' test on the join: on the rail by Sal, asleep.
    // No rule lays it there any more (layAt keeps it on the felt, see below), so it is set there by hand.
    layAt(things, t, -0.341, -0.407, qLying(0.4, true));
    t.p = [-0.341, TABLE.feltY + TABLE.railRise + halfOf(t), -0.407];
    t.data.on = "rail";
    expect(t.asleep).toBe(true);
    setHand(world, "right", [-0.341 + 0.02, y, -0.407 + 0.025]);
    let most = 0;
    let mostFlat = 0;
    for (let k = 0; k < 120; k++) {
      step(1);
      if (k === 0) expect(flatSpeed(t), "the hand actually pushed the loose guide").toBeGreaterThan(0.1);
      expect(things.happened.some(e => e.id === t.id && e.what === "came_back"), `pickup before rest at ${k}`).toBe(false);
      most = Math.max(most, Math.hypot(t.v[0], t.v[1], t.v[2]));
      mostFlat = Math.max(mostFlat, flatSpeed(t));
      expect(t.where === "table" || t.where === "air", `tick ${k}: ${t.where}`).toBe(true);
      expect(Math.hypot(t.p[0], t.p[2]), `tick ${k}`).toBeLessThanOrEqual(TABLE.radius);
      if (t.asleep) break;
    }
    expect(mostFlat).toBeGreaterThan(0.1);
    expect(mostFlat).toBeLessThanOrEqual(HAND.easeMostSpeed);
    // With the 12 mm drop from the rail onto the felt.
    expect(most).toBeLessThanOrEqual(HAND.easeMostSpeed + 0.5);
    expect(t.asleep).toBe(true);
    expect(t.where).toBe("table");
    expect(t.data.on).toBe("felt");
    const returned = checkSettledGuide(things, t, step);
    expect(returned.back).toBe(1);
    console.log("Far rail contact and return", { mostFlat, most, ...returned });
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
    // A run in which the card comes to lie over a thing and slips off it (the house card lies low and ends over
    // or under no thing: the lead's B1461, 5) is read by its own bars (the lead's B1480, 3: "under 0.213 m for
    // runs that meet nothing. For a run that comes to lie over a thing: no step over 5 mm a tick; at rest
    // clear of every thing by 3.0 mm, wholly on the felt, within 100 ticks; the longest printed.").
    // The 100 ticks are read from the tick the card comes to lie over the thing; the ticks from the let-go (the
    // fall and the slide over the rail before it) are printed beside them.
    const met = { runs: 0, longestSlide: 0, mostTicks: 0, mostTicksFromLetGo: 0, leastGapMm: Infinity };
    // Each place twice. "fly": dropped by the table's physics alone (things.ts, letFly), every run held to the slip
    // speed as before. "release": let go by the player's hand (queries.ts, release), which since B1295, 3 does not
    // let the card come down on a lying thing or beside a standing one: where its slide would, it goes a computed
    // way instead (letgo.ts), held here to 60 mm a tick; where it slides, to the slip speed as before.
    const byHand = { slid: 0, way: 0 };
    for (const via of ["fly", "release"] as const)
    for (const radius of [TABLE.feltRadius + 0.001, 0.52, 0.55, 0.58, TABLE.radius - 0.001]) {
      for (const angle of [0.3, 1.2, 2.2, 3.6, 4.4, 5.5]) {
        for (const yaw of [0, 0.7, Math.PI / 2]) {
          for (const height of [0, 0.15]) {
            const { things, step } = makeWorld();
            const t = thingById(things, "house_card")!;
            const label = `${via}: radius ${radius} angle ${angle} yaw ${yaw} height ${height}`;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;
            // Clear of the men: a man is a solid of his own, and the card is put down beside him, not in him.
            hold(things, "house_card", "right", { p: [x, TABLE.feltY + TABLE.railRise + halfOf(t) + height, z], q: qLying(yaw, true) });
            t.p = [x, TABLE.feltY + TABLE.railRise + halfOf(t) + height, z];
            t.q = qLying(yaw, true);
            if (via === "fly") letFly(t, [0, 0, 0]);
            else release(things, "house_card", [0, 0, 0]);
            const onAWay = (t.data.path as unknown) === true;
            if (via === "fly" && onAWay) bad.push(`${label}: on a computed way`);
            if (via === "release") byHand[onAWay ? "way" : "slid"]++;
            runs++;
            let was: Vec3 = [t.p[0], t.p[1], t.p[2]];
            let ticks = 0;
            let overAThing = false;
            let overAt = 0;
            for (; ticks < 240 && !t.asleep; ticks++) {
              step(1);
              if (typeof t.data.offX === "number" && !overAThing) {
                overAThing = true;
                overAt = ticks;
              }
              // It slides; it is not put somewhere: no tick moves it farther than the slip speed allows.
              if (onAWay) {
                if (far(t.p, was) > 0.06) bad.push(`${label}: on its computed way it moved ${far(t.p, was)} m in tick ${ticks}`);
                was = [t.p[0], t.p[1], t.p[2]];
                continue;
              }
              if (far(t.p, was) > SIM.railSlipSpeed / clock.tickHz + 1e-6) bad.push(`${label}: moved ${far(t.p, was)} m in tick ${ticks}`);
              if (flatSpeed(t) > SIM.railSlipSpeed + 1e-9) bad.push(`${label}: ${flatSpeed(t)} m/s at tick ${ticks}`);
              if (t.where !== "table" && t.where !== "air") bad.push(`${label}: where ${t.where} at tick ${ticks}`);
              was = [t.p[0], t.p[1], t.p[2]];
            }
            if (!onAWay && !overAThing) longestSlide = Math.max(longestSlide, far(t.p, [x, 0, z]));
            if (!onAWay && overAThing) {
              met.runs++;
              met.longestSlide = Math.max(met.longestSlide, far(t.p, [x, 0, z]));
              met.mostTicks = Math.max(met.mostTicks, ticks - overAt);
              met.mostTicksFromLetGo = Math.max(met.mostTicksFromLetGo, ticks);
              if (ticks - overAt > 100) bad.push(`${label}: came to lie over a thing and was not at rest within 100 ticks of it (${ticks - overAt})`);
              const own = footprintOf(t);
              for (const g of things.list) {
                if (g === t || g.where !== "table" || g.heldBy !== null || Math.hypot(g.p[0], g.p[2]) > TABLE.radius) continue;
                const gapMm = gapBetween(own, footprintOf(g)) * 1000;
                met.leastGapMm = Math.min(met.leastGapMm, gapMm);
                if (gapMm < 3 - 1e-3) bad.push(`${label}: at rest ${gapMm.toFixed(2)} mm from ${g.id}`);
              }
            }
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
    expect(runs).toBe(360);
    expect(byHand.slid + byHand.way).toBe(180);
    expect(byHand.slid, "let-goes by the hand that slid at the slip speed").toBeGreaterThan(0);
    console.log(`MEASURED the house card let go over the rail by the player's hand, 180 let-goes: ${byHand.slid} slid onto the felt at the slip speed, ${byHand.way} went a computed way (B1295, 3)`);
    // From the rail's outer edge it has the rail's width and its own reach to go.
    expect(longestSlide).toBeGreaterThan(TABLE.radius - TABLE.feltRadius);
    expect(longestSlide).toBeLessThan(TABLE.radius - TABLE.feltRadius + 0.13);
    console.log(`MEASURED the house card let go over the rail, 360 let-goes: the longest slide of a run that met nothing ${longestSlide.toFixed(3)} m; ${met.runs} runs came to lie over a thing and slipped off it: the longest ${met.longestSlide.toFixed(3)} m, at rest within ${met.mostTicks} ticks of coming to lie over it (${met.mostTicksFromLetGo} ticks from the let-go at the most, the fall and the rail's slide in them), the least gap to a thing at rest ${met.leastGapMm.toFixed(2)} mm`);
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

describe("laid by rule, the house card is laid on the felt (ruling B356)", () => {
  it("layAt asked for the rail, or for the felt's edge, lays the whole of it on the felt, asleep; every sleeper of that kind is off the rail", () => {
    const { things } = makeWorld();
    const t = thingById(things, "house_card")!;
    let moved = 0;
    for (const radius of [0.3, 0.42, 0.46, 0.5, TABLE.feltRadius, 0.53, 0.56, TABLE.radius]) {
      for (const angle of [0, 0.3, 1.2, 2.2, 3.6, 4.4, 5.5]) {
        for (const yaw of [0, 0.4, 0.7, Math.PI / 2, 2.5]) {
          const x = Math.cos(angle) * radius;
          const z = Math.sin(angle) * radius;
          layAt(things, t, x, z, qLying(yaw, true));
          const label = `radius ${radius} angle ${angle} yaw ${yaw}`;
          expect(t.asleep, label).toBe(true);
          expect(t.where, label).toBe("table");
          expect(t.data.on, label).toBe("felt");
          // On the felt, or on what lies on the felt there.
          expect(t.p[1], label).toBeGreaterThanOrEqual(TABLE.feltY + halfOf(t) - 1e-9);
          const d = Math.hypot(t.p[0], t.p[2]);
          expect(d + reachToRail(t), label).toBeLessThanOrEqual(TABLE.feltRadius);
          expect(slipOffRail(t, kindOf("house_card")), label).toBeNull();
          // Along the same line from the middle of the table, and no farther in than it must be.
          expect(Math.abs(t.p[0] * z - t.p[2] * x), label).toBeLessThan(1e-9);
          if (d < radius - 1e-9) { moved++; expect(d + reachToRail(t), label).toBeGreaterThan(TABLE.feltRadius - 1e-5); }
          else expect([t.p[0], t.p[2]], label).toEqual([x, z]);
        }
      }
    }
    expect(moved).toBeGreaterThan(100);
    // Off the table it is laid where it was asked for: the floor is not the rail.
    layAt(things, t, 1.4, 0.2, qLying(0, true));
    expect([t.p[0], t.p[2]]).toEqual([1.4, 0.2]);
    expect(t.where).toBe("floor");
  });

  it("thrown to the floor it comes back to its own spot on the felt, and at no tick of the way does it sleep on the rail", () => {
    const { things, step } = makeWorld();
    const t = thingById(things, "house_card")!;
    const home = placeOf("house_card");
    t.p = [0.3, TABLE.feltY + 0.3, 0.5];
    letFly(t, [2.5, 1, 3], [0, 3, 0]);
    let left = false;
    let back = -1;
    for (let k = 0; k < 60 * 60 && back < 0; k++) {
      step(1);
      if (t.where === "floor" || t.where === "man") left = true;
      if (t.asleep && t.where === "table") expect(t.data.on, `tick ${k}`).toBe("felt");
      if (left && t.asleep && t.where === "table") back = k;
    }
    expect(left).toBe(true);
    expect(back).toBeGreaterThan(0);
    expect(far(t.p, [home.at[0], 0, home.at[1]])).toBeLessThan(1e-6);
    expect(Math.hypot(t.p[0], t.p[2]) + reachToRail(t)).toBeLessThanOrEqual(TABLE.feltRadius);
  });
});

describe("what a hand lets go (ruling B356): the hand's last few ticks, and a jump is no throw", () => {
  const Y = TABLE.feltY + 0.35;
  /** Takes the lighter in the right hand over the middle of the table and holds it still for ten ticks. */
  const taken = (at: Vec3 = [0, Y, 0.1]) => {
    const n = makeWorld();
    const t = thingById(n.things, "lighter")!;
    setHand(n.world, "left", [1.5, 1.2, 1.5]);
    const put = (grip: Vec3, holds: string | null) => { setHand(n.world, "right", grip); n.world.hands.right.holds = holds; };
    put(at, null);
    n.step(1);
    put(at, t.id);
    n.step(10);
    expect(t.heldBy).toBe("right");
    return { ...n, t, at, put };
  };
  const speedOf = (t: Thing) => Math.hypot(t.v[0], t.v[1], t.v[2]);

  it("states its numbers", () => {
    expect(HAND.throwTicks).toBe(4);
    expect(HAND.jumpSpeed).toBe(18);
    expect(HAND.jumpSpeed).toBe(SIM.maxSpeed);
    // A jump is a step of more than 0.30 m in one tick.
    expect(HAND.jumpSpeed / clock.tickHz).toBeCloseTo(0.3, 9);
  });

  it("a steady sweep of four ticks or more leaves with the hand's own speed", () => {
    // Toward the player's own side, where no man sits: from Sal's side of the table to the player's.
    for (const speed of [0.5, 2, 4, 6]) {
      const { t, at, put, step } = taken([0, Y, -0.25]);
      const stepM = speed / clock.tickHz;
      let z = at[2];
      for (let k = 0; k < 4; k++) { z += stepM; put([0, Y, z], t.id); step(1); }
      z += stepM;
      put([0, Y, z], null);
      step(1);
      expect(t.heldBy, `${speed} m/s`).toBeNull();
      // One tick of the air's drag is in it already.
      expect(t.v[2], `${speed} m/s`).toBeGreaterThan(speed * 0.99);
      expect(t.v[2], `${speed} m/s`).toBeLessThanOrEqual(speed + 1e-6);
      expect(Math.abs(t.v[0]), `${speed} m/s`).toBeLessThan(1e-6);
    }
  });

  it("one fast tick after a still hand is a quarter of a throw, not a whole one (it was the whole: 15 m/s)", () => {
    const { t, at, put, step } = taken();
    put([at[0] - 0.25, Y, at[2]], null);
    step(1);
    expect(t.heldBy).toBeNull();
    expect(speedOf(t)).toBeGreaterThan(3.5);
    expect(speedOf(t)).toBeLessThan(4);
    expect(-t.v[0]).toBeCloseTo(15 / 4, 1);
  });

  it("a hand that jumps as it lets go gives no speed: 0.31 m, 0.96 m and 2.5 m in the tick (they gave 18 m/s)", () => {
    for (const jump of [0.31, 0.96, 2.5]) {
      const { t, at, put, step } = taken();
      put([at[0] - jump * 0.6, Y + jump * 0.3, at[2] - jump * 0.742], null);
      step(1);
      expect(t.heldBy, `${jump} m`).toBeNull();
      // Nothing but one tick of falling.
      expect(Math.hypot(t.v[0], t.v[2]), `${jump} m`).toBe(0);
      expect(Math.abs(t.v[1]), `${jump} m`).toBeLessThan(0.5);
      expect(Math.hypot(t.w[0], t.w[1], t.w[2]), `${jump} m`).toBe(0);
    }
  });

  it("a jump forgets what came before it, and the ticks after it count from standing still", () => {
    const { t, at, put, step } = taken();
    let x = at[0];
    // A fast sweep, 6 m/s for six ticks ...
    for (let k = 0; k < 6; k++) { x -= 0.1; put([x, Y, at[2]], t.id); step(1); }
    // ... then the tracking jumps 0.5 m to the side, the thing still held ...
    put([x, Y, at[2] + 0.5], t.id);
    step(1);
    // ... then two ticks at 1.2 m/s, and the hand lets go on the second.
    put([x - 0.02, Y, at[2] + 0.5], t.id);
    step(1);
    put([x - 0.04, Y, at[2] + 0.5], null);
    step(1);
    expect(t.heldBy).toBeNull();
    expect(-t.v[0]).toBeCloseTo((1.2 * 2) / 4, 2);
    expect(Math.abs(t.v[2])).toBeLessThan(1e-6);
  });

  it("the hands unit's own word of the real hand's speed (world.hands.more) is read the same way", () => {
    const { world, t, at, step } = taken();
    world.hands.more.right.thing = { p: at, q: [0, 0, 0, 1] };
    step(2);
    // The real hand at 3 m/s for four ticks, then it lets go.
    world.hands.more.right.v = [0, 0, -3];
    step(3);
    world.hands.right.holds = null;
    world.hands.more.right.thing = null;
    step(1);
    expect(t.heldBy).toBeNull();
    expect(t.v[2]).toBeCloseTo(-3, 2);
    // And a reading no hand can make is a jump.
    const again = taken();
    again.world.hands.more.right.thing = { p: again.at, q: [0, 0, 0, 1] };
    again.step(2);
    again.world.hands.more.right.v = [0, 0, -57.6];
    again.world.hands.right.holds = null;
    again.world.hands.more.right.thing = null;
    again.step(1);
    expect(again.t.heldBy).toBeNull();
    expect(Math.hypot(again.t.v[0], again.t.v[2])).toBe(0);
  });
});

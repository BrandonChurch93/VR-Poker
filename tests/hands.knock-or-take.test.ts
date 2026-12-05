// A knock or a take (ruling B357, part B; kit/02-SUBJECT.md, Check: the player "knocks on the table with knuckles or
// fingertips"; kit/03-METHOD.md: "A move is forgiving"). A fist that comes down on the felt beside a thing is a knock
// and takes nothing; a hand that closes on a thing takes it. Both hold at the same spot, 28 mm from the edge of the
// player's own glass, and beside his cards, the house card and his roll. The hand is brought in over real ticks at a
// reach's own speed. The whole grid of spots is measured by pipeline/look/bench/hands_tools/knock_grid.ts.
// Seed: the engine 14. No random stream is read.
import { describe, expect, it } from "vitest";
import { setPictureTOnce } from "./hands.helpers";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { stillInputs, type FiveFingers, type HandInput, type HandSide, type Inputs, type InputSource, type Pose, type Vec3 } from "../src/core/world";
import { gripFor } from "../src/hands/grips";
import { dist, lerp, lerp3, qSlerp, rot, sub } from "../src/hands/math";
import { CURLS, closedFor, graspPose, knockPose, restPose, type HandPose } from "../src/hands/poses";
import { controllerHand, GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { handsSystem, moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { FAN_ID, system as tableSystem } from "../src/scenes/table";
import { TABLE } from "../src/scenes/table/layout";

const HEAD: Pose = { p: [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3], q: [0, 0, 0, 1] };
const HZ = config.clock.tickHz;
const SECONDS_PER_METRE = (config.hands.motion.reachSecondsPerMetre[0] + config.hands.motion.reachSecondsPerMetre[1]) / 2;
/** The spot tests/hands.twohand.test.ts knocks on: 67 mm from the middle of the player's glass, 28 mm from its edge. */
const BESIDE_GLASS: Vec3 = [0.18, TABLE.feltY, 0.36];
/** That spot and two more beside the glass (36 and 32 mm from its edge) where the rule before B357 took the glass in every way of making the fist. */
const BESIDE_GLASS_SPOTS: Vec3[] = [BESIDE_GLASS, [0.17, TABLE.feltY, 0.36], [0.19, TABLE.feltY, 0.38]];
const HOVER = 0.06;
const INTO = -0.01;
const STRIKE_TICKS = 5;
const CLOSE_TICKS = 6;

const toInput = (hp: HandPose): HandInput => ({ tracked: true, wrist: { p: [hp.p[0], hp.p[1], hp.p[2]], q: [hp.q[0], hp.q[1], hp.q[2], hp.q[3]] }, pinch: hp.pinch, curl: [...hp.curl] as FiveFingers, joints: null });
const mix = (a: FiveFingers, b: FiveFingers, t: number) => a.map((c, i) => lerp(c, b[i]!, t)) as FiveFingers;
const smooth = (t: number) => t * t * (3 - 2 * t);
const ticksFor = (a: Vec3, b: Vec3) => Math.max(8, Math.ceil(dist(a, b) * SECONDS_PER_METRE * HZ));

/** One hand at the table of picture T, the other at rest; the hand is given tick by tick. */
const seat = (side: HandSide, give: (hp: HandPose) => HandInput = toInput) => {
  const other: HandSide = side === "left" ? "right" : "left";
  const still = toInput(restPose(other, config));
  let mine = give(restPose(side, config));
  const base = stillInputs(0, config);
  const source: InputSource = { name: "scripted", at: (tick: number): Inputs => ({ ...base, tick, head: HEAD, hands: side === "left" ? { left: mine, right: still } : { left: still, right: mine }, presses: [] }) };
  const engine = createEngine({ seed: 14, config, systems: [handsSystem(tablePort), tableSystem], source });
  setPictureTOnce(engine.world);
  let knocks = 0;
  const held = new Set<string>();
  const step = (hp: HandPose) => {
    mine = give(hp);
    engine.step(1);
    for (const k of moreOf(engine.world).knocks) if (k.side === side) knocks++;
    const h = engine.world.hands[side].holds;
    if (h !== null) held.add(h);
  };
  /** Carries the hand from one pose to another over real ticks, eased at both ends; the fingers as `fingers` gives them. */
  const carry = (a: HandPose, b: HandPose, fingers: (i: number, n: number) => { pinch: number; curl: FiveFingers }, eased = true, n = ticksFor(a.p, b.p)) => {
    for (let i = 1; i <= n; i++) {
      const t = eased ? smooth(i / n) : i / n;
      step({ p: lerp3(a.p, b.p, t), q: qSlerp(a.q, b.q, t), ...fingers(i, n) });
    }
    return n;
  };
  return { engine, step, carry, knocks: () => knocks, held: () => [...held], holds: () => engine.world.hands[side].holds };
};

const OPEN = { pinch: 0, curl: CURLS.rest };
const FIST = { pinch: 0, curl: CURLS.knock };

/** A fist knock at a spot: `when` is where the fist is made. Returns the knocks heard and everything the hand ever held. */
const knockAt = (side: HandSide, spot: Vec3, when: "before" | "at" | "during", give?: (hp: HandPose) => HandInput) => {
  const s = seat(side, give);
  const rest = restPose(side, config);
  const above = knockPose(side, config, spot, HOVER);
  const hit = knockPose(side, config, spot, INTO);
  for (let i = 0; i < 12; i++) s.step(rest);
  if (when === "before") for (let i = 1; i <= CLOSE_TICKS; i++) s.step({ ...rest, curl: mix(CURLS.rest, CURLS.knock, i / CLOSE_TICKS) });
  // on a low arc, the wrist turned to the knock two thirds of the way there (as the grid's measure carries it)
  const carried = ticksFor(rest.p, above.p);
  for (let i = 1; i <= carried; i++) {
    const p = lerp3(rest.p, above.p, smooth(i / carried));
    s.step({ p: [p[0], p[1] + 0.03 * Math.sin(Math.PI * (i / carried)), p[2]], q: qSlerp(rest.q, above.q, smooth(Math.min(1, (i / carried) * 1.5))), ...(when === "before" ? FIST : OPEN) });
  }
  if (when === "at") for (let i = 1; i <= CLOSE_TICKS; i++) s.step({ ...above, curl: mix(CURLS.rest, CURLS.knock, i / CLOSE_TICKS) });
  // 7 cm in 5 ticks: 0.84 m/s
  s.carry({ ...above }, { ...hit }, (i, n) => (when === "during" ? { pinch: 0, curl: mix(CURLS.rest, CURLS.knock, i / n) } : FIST), false, STRIKE_TICKS);
  for (let i = 0; i < 6; i++) s.step({ ...hit, ...FIST });
  return { knocks: s.knocks(), held: s.held(), carried };
};

/** A take on purpose from over a spot: up, across to over the thing, down to the wrist that takes it, and closed on it. */
const takeFrom = (side: HandSide, spot: Vec3, id: string, how: "stopThenClose" | "closeArriving" | "closeAsItLands") => {
  const s = seat(side);
  const rest = restPose(side, config);
  const above: HandPose = { ...knockPose(side, config, spot, HOVER), ...OPEN };
  for (let i = 0; i < 12; i++) s.step(rest);
  s.carry({ ...rest }, above, () => OPEN);
  const shape = tablePort.shape(s.engine.world, id)!;
  const grasp = graspPose(side, config, shape);
  const shut = closedFor(gripFor(side, shape));
  const closing = (t: number) => ({ pinch: lerp(0, shut.pinch, t), curl: mix(CURLS.rest, shut.curl, t) });
  const over: HandPose = { ...grasp, ...OPEN, p: [grasp.p[0], grasp.p[1] + 0.14, grasp.p[2]] };
  const up: HandPose = { ...above, p: [above.p[0], Math.max(above.p[1], over.p[1]), above.p[2]] };
  s.carry(above, up, () => OPEN);
  s.carry(up, over, () => OPEN);
  if (how === "stopThenClose") {
    s.carry(over, grasp, () => OPEN);
    for (let i = 0; i < 2; i++) s.step({ ...grasp, ...OPEN });
    for (let i = 1; i <= CLOSE_TICKS; i++) s.step({ ...grasp, ...closing(i / CLOSE_TICKS) });
  } else if (how === "closeArriving") {
    s.carry(over, grasp, (i, n) => closing(Math.max(0, (i - (n - CLOSE_TICKS)) / CLOSE_TICKS)));
  } else {
    // down at the knock's own speed without slowing, and shut in one tick as it stops
    s.carry(over, grasp, (i, n) => (i < n ? OPEN : shut), false, 10);
  }
  for (let i = 0; i < 20; i++) s.step({ ...grasp, ...shut });
  return { holds: s.holds(), held: s.held() };
};

describe("a knock or a take", () => {
  it("the table of picture T is set once: one of each thing", () => {
    const s = seat("right");
    const ids = s.engine.world.things.list.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(s.engine.world.things.list.filter((t) => t.id === "glass.You").length).toBe(1);
  });

  it("a fist brought down on the felt beside the player's glass knocks and takes nothing, however the fist is made", () => {
    const glass = tablePort.shape(seat("right").engine.world, "glass.You")!;
    for (const spot of BESIDE_GLASS_SPOTS) {
      const gap = Math.hypot(glass.p[0] - spot[0], glass.p[2] - spot[2]) - glass.radius;
      expect(gap, "the spot is beside the glass, inside a hand's reach of it").toBeGreaterThan(0.02);
      expect(gap).toBeLessThan(0.042);
      for (const when of ["before", "at", "during"] as const) {
        const label = `${when} at ${spot[0]}, ${spot[2]}`;
        const k = knockAt("right", spot, when);
        expect(k.carried, `${label}: the hand is carried over real ticks`).toBeGreaterThanOrEqual(8);
        expect(k.held, `${label}: the fist took nothing on the way or at the spot`).toEqual([]);
        expect(k.knocks, `${label}: one knock`).toBe(1);
      }
    }
  });

  it("a controller's grip squeezed as the hand comes down beside the glass is a knock too", () => {
    // the squeeze curls the last three fingers and the index with them; no trigger
    const give = (hp: HandPose): HandInput => {
      const squeeze = Math.max(0, Math.min(1, ((hp.curl[2] + hp.curl[3] + hp.curl[4]) / 3 - 0.3) / 0.55));
      // the controller's grip place that gives this wrist
      const grip: Pose = { p: sub(hp.p, rot(hp.q, GRIP_TO_WRIST)), q: hp.q };
      return controllerHand("right", { grip, trigger: 0, squeeze }, toInput(hp));
    };
    const k = knockAt("right", BESIDE_GLASS, "during", give);
    expect(k.held).toEqual([]);
    expect(k.knocks).toBe(1);
  });

  it("a hand that closes on the glass from over the same spots takes it, stopped or still arriving", () => {
    for (const spot of BESIDE_GLASS_SPOTS) {
      for (const how of ["stopThenClose", "closeArriving", "closeAsItLands"] as const) {
        const label = `${how} from ${spot[0]}, ${spot[2]}`;
        const t = takeFrom("right", spot, "glass.You", how);
        expect(t.holds, `${label}: the hand holds the glass`).toBe("glass.You");
        expect(t.held, `${label}: and never held anything else`).toEqual(["glass.You"]);
      }
    }
  });

  it("beside the player's cards, the house card and his roll: the fist knocks, the hand that closes on the thing takes it", () => {
    const cases: Array<{ side: HandSide; spot: Vec3; id: string }> = [
      { side: "right", spot: [0.09, TABLE.feltY, 0.46], id: FAN_ID },
      { side: "left", spot: [-0.09, TABLE.feltY, 0.46], id: FAN_ID },
      { side: "right", spot: [0.09, TABLE.feltY, 0.34], id: "house_card" },
      { side: "left", spot: [-0.13, TABLE.feltY, 0.32], id: "roll.You.0" },
    ];
    for (const c of cases) {
      for (const when of ["before", "at", "during"] as const) {
        const k = knockAt(c.side, c.spot, when);
        expect(k.held, `${c.id} ${c.side} ${when}: the fist took nothing`).toEqual([]);
        expect(k.knocks, `${c.id} ${c.side} ${when}: one knock`).toBe(1);
      }
      for (const how of ["stopThenClose", "closeArriving", "closeAsItLands"] as const) {
        const t = takeFrom(c.side, c.spot, c.id, how);
        expect(t.holds, `${c.id} ${c.side} ${how}: the hand holds it`).toBe(c.id);
      }
    }
  });

  it("a fist that has struck the felt is spent: lifted and brought to the glass still shut, it takes nothing until it opens and closes", () => {
    const s = seat("right");
    const rest = restPose("right", config);
    const above = knockPose("right", config, BESIDE_GLASS, HOVER);
    const hit = knockPose("right", config, BESIDE_GLASS, INTO);
    for (let i = 0; i < 12; i++) s.step(rest);
    s.carry({ ...rest }, { ...above }, () => OPEN);
    s.carry({ ...above }, { ...hit }, () => FIST, false, STRIKE_TICKS);
    expect(s.knocks()).toBe(1);
    const glass = tablePort.shape(s.engine.world, "glass.You")!;
    const grasp = graspPose("right", config, glass);
    const over: HandPose = { ...grasp, ...FIST, p: [grasp.p[0], grasp.p[1] + 0.14, grasp.p[2]] };
    // within the quarter second in which a hand that has just closed may still take
    s.carry({ ...hit, ...FIST }, over, () => FIST, true, 5);
    s.carry(over, { ...grasp, ...FIST }, () => FIST, true, 6);
    for (let i = 0; i < 6; i++) s.step({ ...grasp, ...FIST });
    expect(s.held(), "the spent fist took nothing").toEqual([]);
    // opened and closed again on the glass where it now is
    for (let i = 0; i < 8; i++) s.step({ ...grasp, pinch: 0, curl: CURLS.open });
    const now = graspPose("right", config, tablePort.shape(s.engine.world, "glass.You")!);
    s.carry({ ...grasp, pinch: 0, curl: CURLS.open }, { ...now, pinch: 0, curl: CURLS.open }, () => ({ pinch: 0, curl: CURLS.open }));
    for (let i = 1; i <= CLOSE_TICKS; i++) s.step({ ...now, pinch: 0, curl: mix(CURLS.open, CURLS.fist, i / CLOSE_TICKS) });
    for (let i = 0; i < 10; i++) s.step({ ...now, pinch: 0, curl: CURLS.fist });
    expect(s.holds()).toBe("glass.You");
  });
});

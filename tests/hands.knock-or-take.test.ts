// A knock or a take (ruling B357, part B; kit/02-SUBJECT.md, Check: the player "knocks on the table with knuckles or
// fingertips"; kit/03-METHOD.md: "A move is forgiving"). A fist that comes down on the felt beside a thing is a knock
// and takes nothing; a hand that closes on a thing takes it. Both hold at the same spot, 28 mm from the edge of the
// player's own glass, and beside his cards, the house card and his roll. The hand is brought in over real ticks at a
// reach's own speed. The whole grid of spots is measured by pipeline/look/bench/hands_tools/knock_grid.ts.
//
// And the knock that is the player's MOVE (ruling B360, point 3; src/core/CONTRACT.md, the move reader): a fist's
// strike is his knock on the tick it lands; an open hand's only on bare felt, a quarter second later, and not when the
// hand then closes. A hand reaching for his chips, his cards or his glass sends no knock, whatever it does to the felt.
// Seed: the engine 14. No random stream is read.
import { describe, expect, it } from "vitest";
import { setPictureTOnce } from "./hands.helpers";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { stillInputs, type FiveFingers, type HandInput, type HandSide, type Inputs, type InputSource, type Pose, type Vec3 } from "../src/core/world";
import { gripFor } from "../src/hands/grips";
import { dist, lerp, lerp3, qSlerp, rot, sub } from "../src/hands/math";
import { movesSystem } from "../src/hands/moves";
import { CURLS, closedFor, graspPose, knockPose, reachTurn, restPose, type HandPose } from "../src/hands/poses";
import { HAND, handPoints } from "../src/hands/skeleton";
import { controllerHand, GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { handsSystem, moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { FAN_ID, system as tableSystem } from "../src/scenes/table";
import { handsTuning } from "../src/hands/tuning";
import { LINE, TABLE } from "../src/scenes/table/layout";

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
/** Kept still this long at the end of a run, longer than the open hand's wait, so a late move is counted. */
const AFTER_TICKS = 30;
const TAP_WAIT_TICKS = Math.max(1, Math.round(handsTuning.tapWaitSeconds * HZ));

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
  const engine = createEngine({ seed: 14, config, systems: [handsSystem(tablePort), movesSystem(tablePort), tableSystem], source });
  setPictureTOnce(engine.world);
  let knocks = 0;
  let tick = 0;
  /** The ticks (counted from the first step) on which the hand struck the felt, and on which the reader told a knock move. */
  const struckAt: number[] = [];
  const movesAt: number[] = [];
  const held = new Set<string>();
  const step = (hp: HandPose) => {
    mine = give(hp);
    engine.step(1);
    tick++;
    for (const k of moreOf(engine.world).knocks) {
      if (k.side !== side) continue;
      knocks++;
      struckAt.push(tick);
    }
    for (const m of engine.world.hands.moves) if (m.do === "knock") movesAt.push(tick);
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
  return { engine, step, carry, knocks: () => knocks, struckAt, movesAt, held: () => [...held], holds: () => engine.world.hands[side].holds };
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
  // lifted and kept there, so a move that came late would be counted too
  s.carry({ ...hit, ...FIST }, { ...above, ...FIST }, () => FIST, true, 8);
  for (let i = 0; i < AFTER_TICKS; i++) s.step({ ...above, ...FIST });
  return { knocks: s.knocks(), held: s.held(), carried, struckAt: s.struckAt, movesAt: s.movesAt };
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
        expect(k.movesAt, `${label}: one knock move, on the tick of the strike`).toEqual(k.struckAt);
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
        expect(k.movesAt, `${c.id} ${c.side} ${when}: one knock move, on the tick of the strike`).toEqual(k.struckAt);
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

// ---- the knock that is the player's move (ruling B360, point 3) ----

/** An open hand over a spot of the felt, its lowest fingertip or knuckle `above` metres over it (negative: pressed into it). */
const tapPose = (side: HandSide, at: Vec3, above: number): HandPose => {
  const q = reachTurn(side, config, at, "down", 0.15);
  const pts = handPoints(side, { p: [0, 0, 0], q }, 0, CURLS.rest);
  let low = pts.tips[1]!;
  for (const p of [...pts.tips.slice(1), ...pts.knuckles]) if (p[1] < low[1]) low = p;
  return { p: [at[0] - low[0], TABLE.feltY + above + HAND.tipRadius - low[1], at[2] - low[2]], q, pinch: 0, curl: CURLS.rest };
};

/** An open hand tapped on a spot at the knock's own speed and lifted again; `then` is given the hand over the spot afterwards. */
const tapAt = (side: HandSide, spot: Vec3, then: "stays open" | "closes at once" = "stays open") => {
  const s = seat(side);
  const rest = restPose(side, config);
  const above = tapPose(side, spot, HOVER);
  const hit = tapPose(side, spot, INTO);
  for (let i = 0; i < 12; i++) s.step(rest);
  s.carry({ ...rest }, above, () => OPEN);
  s.carry(above, hit, () => OPEN, false, STRIKE_TICKS);
  if (then === "closes at once") for (let i = 1; i <= CLOSE_TICKS; i++) s.step({ ...hit, curl: mix(CURLS.rest, CURLS.fist, i / CLOSE_TICKS) });
  else for (let i = 0; i < 3; i++) s.step(hit);
  const fingers = then === "closes at once" ? { pinch: 0, curl: CURLS.fist } : OPEN;
  s.carry({ ...hit, ...fingers }, { ...above, ...fingers }, () => fingers, true, 8);
  for (let i = 0; i < AFTER_TICKS; i++) s.step({ ...above, ...fingers });
  return { knocks: s.knocks(), struckAt: s.struckAt, movesAt: s.movesAt, held: s.held() };
};

/**
 * A reach at the knock's own speed for the thing nearest a spot: the open hand is carried over the spot, rises, goes
 * over the thing, comes down open without slowing (0.84 m/s), stops two ticks and closes on it.
 */
const reachFor = (side: HandSide, spot: Vec3) => {
  const s = seat(side);
  const rest = restPose(side, config);
  let near: { id: string; gap: number } | null = null;
  for (const t of tablePort.near(s.engine.world, spot, 0.3, side)) {
    const gap = Math.hypot(t.p[0] - spot[0], t.p[2] - spot[2]) - t.radius;
    if (!near || gap < near.gap) near = { id: t.id, gap };
  }
  if (!near) return null;
  const above: HandPose = { ...knockPose(side, config, spot, HOVER), ...OPEN };
  for (let i = 0; i < 12; i++) s.step(rest);
  s.carry({ ...rest }, above, () => OPEN);
  const shape = tablePort.shape(s.engine.world, near.id);
  if (!shape) return null;
  const grasp = graspPose(side, config, shape);
  const shut = closedFor(gripFor(side, shape));
  const over: HandPose = { ...grasp, ...OPEN, p: [grasp.p[0], grasp.p[1] + 0.14, grasp.p[2]] };
  const up: HandPose = { ...above, p: [above.p[0], Math.max(above.p[1], over.p[1]), above.p[2]] };
  s.carry(above, up, () => OPEN);
  s.carry(up, over, () => OPEN);
  s.carry(over, { ...grasp, ...OPEN }, () => OPEN, false, 10);
  for (let i = 0; i < 2; i++) s.step({ ...grasp, ...OPEN });
  for (let i = 1; i <= CLOSE_TICKS; i++) s.step({ ...grasp, pinch: lerp(0, shut.pinch, i / CLOSE_TICKS), curl: mix(CURLS.rest, shut.curl, i / CLOSE_TICKS) });
  for (let i = 0; i < AFTER_TICKS; i++) s.step({ ...grasp, ...shut });
  return { thing: shape.id, kind: shape.kind, holds: s.holds(), knocks: s.knocks(), moves: s.movesAt.length };
};

/** The grid of pipeline/look/bench/hands_tools/knock_grid.ts: his two resting boxes, a spot every 2 cm, 128 a box. */
const GRID_X = [0.07, 0.09, 0.11, 0.13, 0.15, 0.17, 0.19, 0.21];
const GRID_Z = [0.3, 0.32, 0.34, 0.36, 0.38, 0.4, 0.42, 0.44, 0.46, 0.48, 0.5, 0.52, 0.54, 0.56, 0.58, 0.6];
/** A spot of bare felt in each resting box: on the felt (0.479 m from the middle, the felt ends at 0.517), 7 cm and more from every thing. */
const BARE_FELT: Record<HandSide, Vec3> = { left: [-0.19, TABLE.feltY, 0.44], right: [0.19, TABLE.feltY, 0.44] };

describe("the knock that is the player's move", () => {
  // The grid in four parts, so no part is near the test's time limit.
  for (const side of ["left", "right"] as const) {
    for (const [name, zs] of [["the near half", GRID_Z.slice(8)], ["the far half", GRID_Z.slice(0, 8)]] as const) {
      it(`an open hand reaching at the knock's speed for the thing nearest each spot sends no knock move: ${side} box, ${name}`, () => {
        const kinds = new Set<string>();
        let struck = 0;
        let spots = 0;
        for (const x of GRID_X) {
          for (const z of zs) {
            const r = reachFor(side, [side === "left" ? -x : x, TABLE.feltY, z]);
            if (!r) continue;
            spots++;
            kinds.add(r.kind);
            if (r.knocks > 0) struck++;
            expect(r.moves, `${side} ${x}, ${z}: reaching for ${r.thing} sent no knock move`).toBe(0);
          }
        }
        expect(spots).toBe(64);
        // the test stands for something: in these reaches the open hand does strike the felt on its way to the thing
        expect(struck, "reaches in which the hand struck the felt").toBeGreaterThan(10);
        expect(kinds.has("fan"), "his cards are among the things reached for").toBe(true);
      });
    }
  }

  it("a reach at the knock's speed for a stack of his, his cards, the house card, his roll and his glass sends no knock move", () => {
    // each thing is found where this table has it, so the test holds however the table is laid
    const look = seat("right").engine.world;
    const things = tablePort.near(look, [0, TABLE.feltY, 0.4], 0.6, "right");
    for (const kind of ["stack", "fan", "house_card", "roll", "glass"]) {
      const thing = things.find((t) => t.kind === kind);
      expect(thing, `a ${kind} of his is on the table`).toBeDefined();
      const r = reachFor(thing!.p[0] < 0 ? "left" : "right", [thing!.p[0], TABLE.feltY, thing!.p[2]])!;
      expect(r.kind, `the reach was for a ${kind}`).toBe(kind);
      expect(r.moves, `${r.thing}: no knock move`).toBe(0);
    }
  });

  it("an open hand tapped on bare felt sends exactly one knock move, a quarter second after the strike", () => {
    for (const side of ["left", "right"] as const) {
      const spot = BARE_FELT[side];
      expect(Math.hypot(spot[0], spot[2]), "the spot is on the felt").toBeLessThan(TABLE.feltRadius);
      const t = tapAt(side, spot);
      expect(t.held).toEqual([]);
      expect(t.struckAt.length, `${side}: one strike`).toBe(1);
      expect(t.movesAt, `${side}: one knock move, the wait after the strike`).toEqual([t.struckAt[0]! + TAP_WAIT_TICKS]);
    }
  });

  it("a fist rapped on the same bare felt sends exactly one, on the tick of the strike", () => {
    for (const side of ["left", "right"] as const) {
      for (const when of ["before", "at", "during"] as const) {
        const k = knockAt(side, BARE_FELT[side], when);
        expect(k.struckAt.length, `${side} ${when}: one strike`).toBe(1);
        expect(k.movesAt, `${side} ${when}: one knock move, on the strike`).toEqual(k.struckAt);
      }
    }
  });

  it("an open hand that strikes bare felt and closes within the wait was reaching: no knock move", () => {
    for (const side of ["left", "right"] as const) {
      const t = tapAt(side, BARE_FELT[side], "closes at once");
      expect(t.struckAt.length, `${side}: the felt was struck`).toBe(1);
      expect(t.movesAt, `${side}: no knock move`).toEqual([]);
    }
  });

  it("an open hand tapped beside his glass strikes the felt and sends no knock move; a fist there sends one", () => {
    const t = tapAt("right", BESIDE_GLASS);
    expect(t.struckAt.length, "the strike is there for the table and the sound").toBe(1);
    expect(t.movesAt).toEqual([]);
    expect(knockAt("right", BESIDE_GLASS, "at").movesAt.length).toBe(1);
  });

  it("a touch on a card of his where it lies, or a slide of it past the line, sends no knock move (at the draw it would keep all five)", () => {
    const look = seat("right").engine.world;
    const cards = tablePort.playerCards(look).filter((c) => c.onFelt && c.heldBy === null).map((c) => c.id);
    expect(cards.length).toBe(5);
    let struck = 0;
    for (const side of ["left", "right"] as const) {
      for (const card of cards) {
        for (const what of ["touch", "slide"] as const) {
          for (const speed of ["fast", "slow"] as const) {
            const s = seat(side);
            const at = tablePort.shape(s.engine.world, card)!.p;
            const spot: Vec3 = [at[0], TABLE.feltY, at[2]];
            const rest = restPose(side, config);
            const above = tapPose(side, spot, HOVER);
            // a fingertip pressed on a card is read some millimetres into the felt by a tracked hand
            const on = tapPose(side, spot, -0.005);
            for (let i = 0; i < 12; i++) s.step(rest);
            s.carry({ ...rest }, above, () => OPEN);
            if (speed === "fast") s.carry(above, on, () => OPEN, false, STRIKE_TICKS);
            else s.carry(above, on, () => OPEN);
            for (let i = 0; i < 6; i++) s.step(on);
            let last = on;
            if (what === "slide") {
              // straight toward the middle of the table, to 6 cm inside the line
              const k = (LINE.radius - 0.06) / Math.hypot(spot[0], spot[2]);
              const there: HandPose = { ...on, p: [on.p[0] + spot[0] * (k - 1), on.p[1], on.p[2] + spot[2] * (k - 1)] };
              s.carry(on, there, () => OPEN);
              for (let i = 0; i < 6; i++) s.step(there);
              last = there;
            }
            s.carry(last, { ...last, p: [last.p[0], last.p[1] + HOVER, last.p[2]] }, () => OPEN, true, 8);
            for (let i = 0; i < AFTER_TICKS; i++) s.step({ ...last, p: [last.p[0], last.p[1] + HOVER, last.p[2]] });
            struck += s.struckAt.length;
            expect(s.movesAt, `${side} ${card} ${what} ${speed}: no knock move`).toEqual([]);
          }
        }
      }
    }
    expect(struck, "the fingertips did strike the felt in these touches").toBeGreaterThanOrEqual(40);
  });
});

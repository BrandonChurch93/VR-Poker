// Player Hands Pass 14 regression suite:
// 1. Simultaneous same-prop contention on the exact same tick across chip stack, loose card, fan, and house card
//    (both natural pinch/fist and explicit input.holds): at most one owner, zero duplicate ownership or corrupted hold state.
// 2. Independent two-hand play: left hand holds the card fan while right hand grabs/tosses a chip stack, knocks the felt,
//    and taps the wrist watch (and watch tap also works cleanly when left hand is empty).
// 3. Rapid left <-> right prop handoffs (both same-tick and next-tick release+pinch) over 120 ticks with zero NaN,
//    zero felt/rail clipping, zero false felt knocks, no stuck props, and two-run bit-exact determinism.
import { describe, expect, it } from "vitest";
import { setPictureTOnce } from "./hands.helpers";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { stillInputs, type FiveFingers, type HandInput, type HandSide, type Inputs, type InputSource, type Pose, type Vec3, type World } from "../src/core/world";
import { DRAWN } from "../src/hands/draw";
import { add, dist, qSlerp, rot } from "../src/hands/math";
import { CURLS, carryPose, graspPose, knockPose, pressPose, restPose, watchPose, type HandPose } from "../src/hands/poses";
import { HAND, handPoints } from "../src/hands/skeleton";
import { handsSystem, moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { FAN_ID, system as tableSystem } from "../src/scenes/table";
import { TABLE } from "../src/scenes/table/layout";

const HEAD_POSE: Pose = { p: [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3], q: [0, 0, 0, 1] };

const tableSurfaceAt = (x: number, z: number): { y: number; surface: "felt" | "rail" } | null => {
  const r = Math.hypot(x, z);
  if (r <= TABLE.feltRadius) return { y: TABLE.feltY, surface: "felt" };
  if (r <= TABLE.radius) return { y: TABLE.feltY + TABLE.railRise, surface: "rail" };
  return null;
};

const assertHandFinite = (label: string, world: Readonly<World>, side: HandSide) => {
  const h = world.hands[side];
  const m = moreOf(world)[side];
  for (const n of [...h.wrist.p, ...h.wrist.q, h.pinch, ...h.curl, h.gripBlend, ...m.v, ...m.w, ...m.real.p, ...m.real.q, m.lag]) {
    expect(Number.isFinite(n), `${label} ${side} finite`).toBe(true);
  }
  if (m.thing) {
    for (const n of [...m.thing.p, ...m.thing.q]) {
      expect(Number.isFinite(n), `${label} ${side} thing finite`).toBe(true);
    }
  }
  const ql = Math.hypot(h.wrist.q[0], h.wrist.q[1], h.wrist.q[2], h.wrist.q[3]);
  expect(Math.abs(ql - 1), `${label} ${side} unit quat`).toBeLessThan(1e-5);
};

const assertHandClearsTable = (label: string, side: HandSide, wrist: Pose, pinch: number, curl: FiveFingers) => {
  const local = handPoints(side, { p: [0, 0, 0], q: wrist.q }, pinch, curl);
  const parts: Array<{ name: string; d: Vec3; r: number }> = [
    { name: "wrist", d: [0, 0, 0], r: HAND.wristRadius },
    { name: "palm-collider", d: rot(wrist.q, HAND.palmCollider), r: HAND.palmRadius },
    { name: "palm-box", d: rot(wrist.q, [DRAWN.palmAtM[0], DRAWN.palmAtM[1], DRAWN.palmAtM[2]]), r: DRAWN.palmM[1] * 0.5 },
    ...local.tips.map((d, i) => ({ name: `tip[${i}]`, d, r: HAND.tipRadius })),
    ...local.knuckles.map((d, i) => ({ name: `knuckle[${i}]`, d, r: HAND.knuckleRadius })),
  ];
  if (side === "left") {
    parts.push({ name: "watch-drawn", d: rot(wrist.q, [DRAWN.watchAtM[0], DRAWN.watchAtM[1], DRAWN.watchAtM[2]]), r: DRAWN.watchM[1] * 0.5 });
    for (let i = 0; i < HAND.watchColliders.length; i++) {
      const wc = HAND.watchColliders[i];
      parts.push({ name: `watch[${i}]`, d: rot(wrist.q, wc.at), r: wc.r });
    }
  }
  for (const part of parts) {
    const c = add(wrist.p, part.d);
    for (const n of c) expect(Number.isFinite(n), `${label} ${part.name} finite`).toBe(true);
    const surf = tableSurfaceAt(c[0], c[2]);
    if (!surf) continue;
    const clearanceMm = (c[1] - part.r - surf.y) * 1000;
    expect(clearanceMm, `${label} ${part.name} clips ${surf.surface} by ${(-clearanceMm).toFixed(2)} mm`).toBeGreaterThanOrEqual(-0.05);
  }
};

const assertNoDuplicateOwnership = (label: string, world: Readonly<World>) => {
  const lh = world.hands.left.holds;
  const rh = world.hands.right.holds;
  if (lh !== null && rh !== null) {
    expect(lh, `${label}: both hands hold ${lh}`).not.toBe(rh);
  }
};

const toHandInput = (hp: HandPose, holds?: string | null): HandInput => ({
  tracked: true,
  wrist: { p: [hp.p[0], hp.p[1], hp.p[2]], q: [hp.q[0], hp.q[1], hp.q[2], hp.q[3]] },
  pinch: hp.pinch,
  curl: [hp.curl[0], hp.curl[1], hp.curl[2], hp.curl[3], hp.curl[4]],
  joints: null,
  ...(holds !== undefined ? { holds } : {}),
});

const directSource = (fn: (tick: number) => { left: HandInput; right: HandInput; head?: Pose }): InputSource => {
  const base = stillInputs(0, config);
  return {
    name: "scripted",
    at(tick: number): Inputs {
      const s = fn(tick);
      return {
        ...base,
        tick,
        head: s.head ?? HEAD_POSE,
        hands: { left: s.left, right: s.right },
        presses: [],
      };
    },
  };
};

const topChipStackId = (world: Readonly<World>): string =>
  [...tablePort.playerMoney(world)].sort((a, b) => b.p[1] - a.p[1])[0]!.id;

/** Where the loose card of the first row is laid: on the felt, on no other thing. */
const LOOSE_AT: [number, number] = [0.21, 0.14];

describe("Simultaneous same-prop contention", () => {
  it("grants at most one owner when both hands pinch the exact same chip stack, fan, house card, or loose card on the same tick", () => {
    const cases = ["chip", "fan", "house_card", "loose_card"] as const;

    for (const kind of cases) {
      let leftIn: HandInput = toHandInput(restPose("left", config));
      let rightIn: HandInput = toHandInput(restPose("right", config));

      const engine = createEngine({
        seed: 14,
        config,
        systems: [handsSystem(tablePort), tableSystem],
        source: directSource(() => ({ left: leftIn, right: rightIn })),
      });
      setPictureTOnce(engine.world);

      let targetId: string;
      if (kind === "chip") {
        targetId = topChipStackId(engine.world);
      } else if (kind === "fan") {
        targetId = FAN_ID;
      } else if (kind === "house_card") {
        targetId = "house_card";
      } else {
        // Place one player card loose on the felt at a clear spot in front of the player. (The spot was (0.02, 0.30),
        // which lies on the house card, 0.19 by 0.125 m at (0.055, 0.290). MEASURED on the table's 3b5b7123, by which
        // no thing ends on the house card: the card slid off it at 0.3 m/s, 82.5 mm in the 18 ticks before the
        // pinch, the left hand closed on the house card and the right on nothing. The spot was then (-0.085, 0.31),
        // 13 mm clear of the house card where it lay. The table's 0e33b7f5 lays the house card at (0.010, 0.29),
        // 45 mm left (the lead's B1749, 1: "the card moves, the hands' rest does not"; B1768, 4). MEASURED on a
        // merge with it: (-0.085, 0.31) is 31.7 mm inside the card's new outline and the loose card lay 34.75 mm
        // from where it was laid when the hands closed. Between the card's new left edge (-0.085) and his roll
        // (its right edge -0.145) a card 63.5 mm wide has no room. LOOSE_AT is the place clearest of every thing
        // with the house card at EITHER place, on a 5 mm grid: 39.2 mm (the nearest a die), the square about each
        // round thing read. The row below reads that the card has not moved when the hands close.)
        const card = engine.world.things.list.find((t) => t.kind === "card" && t.data.seat === "You")!;
        card.data.spot = "loose";
        card.heldBy = null;
        card.where = "table";
        card.p = [LOOSE_AT[0], TABLE.feltY + 0.0005, LOOSE_AT[1]];
        card.q = [0, 0, 0, 1];
        card.v = [0, 0, 0];
        card.w = [0, 0, 0];
        card.asleep = true;
        targetId = card.id;
      }

      const shape = tablePort.shape(engine.world, targetId);
      expect(shape, `${kind} shape exists`).not.toBeNull();

      // Approach from above with both hands open so neither sweeps the prop before the simultaneous pinch
      const leftGrasp = graspPose("left", config, shape!);
      const rightGrasp = graspPose("right", config, shape!);
      leftIn = toHandInput({ ...leftGrasp, p: [leftGrasp.p[0], leftGrasp.p[1] + 0.14, leftGrasp.p[2]], pinch: 0, curl: CURLS.open });
      rightIn = toHandInput({ ...rightGrasp, p: [rightGrasp.p[0], rightGrasp.p[1] + 0.14, rightGrasp.p[2]], pinch: 0, curl: CURLS.open });
      engine.step(10);

      leftIn = toHandInput({ ...leftGrasp, pinch: 0, curl: CURLS.open });
      rightIn = toHandInput({ ...rightGrasp, pinch: 0, curl: CURLS.open });
      engine.step(8);
      expect(engine.world.hands.left.holds).toBeNull();
      expect(engine.world.hands.right.holds).toBeNull();
      if (kind === "loose_card") {
        // the thing both hands close on is where it was laid: the open hands' coming down has not moved it
        const lies = engine.world.things.list.find((t) => t.id === targetId)!;
        expect(Math.hypot(lies.p[0] - LOOSE_AT[0], lies.p[2] - LOOSE_AT[1]), "the loose card lies where it was laid when the hands close").toBeLessThan(0.0005);
      }

      // Exact same tick: both hands pinch closed simultaneously on the exact same prop
      leftIn = toHandInput({ ...leftGrasp, pinch: 1, curl: CURLS.pinchRest });
      rightIn = toHandInput({ ...rightGrasp, pinch: 1, curl: CURLS.pinchRest });

      for (let i = 0; i < 15; i++) {
        engine.step(1);
        assertNoDuplicateOwnership(`${kind} pinch tick ${i}`, engine.world);
        assertHandFinite(`${kind} pinch tick ${i}`, engine.world, "left");
        assertHandFinite(`${kind} pinch tick ${i}`, engine.world, "right");
        assertHandClearsTable(`${kind} pinch tick ${i} left`, "left", engine.world.hands.left.wrist, engine.world.hands.left.pinch, engine.world.hands.left.curl);
        assertHandClearsTable(`${kind} pinch tick ${i} right`, "right", engine.world.hands.right.wrist, engine.world.hands.right.pinch, engine.world.hands.right.curl);
      }

      const leftHolds = engine.world.hands.left.holds;
      const rightHolds = engine.world.hands.right.holds;
      const owners = (["left", "right"] as const).filter((s) => engine.world.hands[s].holds === targetId);
      if (kind === "chip") {
        // Chip stacks sit in a cluster: at least one hand owns a stack, and never the same stack
        expect(leftHolds !== null || rightHolds !== null, "chip grabbed by a hand").toBe(true);
        assertNoDuplicateOwnership("chip final", engine.world);
      } else {
        expect(owners.length, `${kind} has exactly one owner`).toBe(1);
      }

      const owner: HandSide = owners[0] ?? (leftHolds !== null ? "left" : "right");
      const heldId = engine.world.hands[owner].holds!;
      expect(moreOf(engine.world)[owner].thing, `${kind} owner has thing pose`).not.toBeNull();
      if (heldId !== FAN_ID) {
        const thing = engine.world.things.list.find((t) => t.id === heldId)!;
        expect(thing.heldBy, `${kind} table agrees on owner`).toBe(owner);
      }

      // Clean release: open both hands and verify prop is not stuck
      leftIn = toHandInput({ ...leftGrasp, p: [leftGrasp.p[0], leftGrasp.p[1] + 0.12, leftGrasp.p[2]], pinch: 0, curl: CURLS.open });
      rightIn = toHandInput({ ...rightGrasp, p: [rightGrasp.p[0], rightGrasp.p[1] + 0.12, rightGrasp.p[2]], pinch: 0, curl: CURLS.open });
      engine.step(20);
      expect(engine.world.hands.left.holds).toBeNull();
      expect(engine.world.hands.right.holds).toBeNull();
      if (heldId !== FAN_ID) {
        const thing = engine.world.things.list.find((t) => t.id === heldId)!;
        expect(thing.heldBy).toBeNull();
      }
    }
  });

  it("blocks duplicate ownership when both hands explicitly request the same prop via input.holds on the same tick", () => {
    let leftIn: HandInput = toHandInput(restPose("left", config));
    let rightIn: HandInput = toHandInput(restPose("right", config));

    const engine = createEngine({
      seed: 14,
      config,
      systems: [handsSystem(tablePort), tableSystem],
      source: directSource(() => ({ left: leftIn, right: rightIn })),
    });
    setPictureTOnce(engine.world);

    const targetId = "house_card";
    const shape = tablePort.shape(engine.world, targetId)!;
    const leftGrasp = graspPose("left", config, shape);
    const rightGrasp = graspPose("right", config, shape);

    leftIn = toHandInput({ ...leftGrasp, p: [leftGrasp.p[0], leftGrasp.p[1] + 0.14, leftGrasp.p[2]] }, null);
    rightIn = toHandInput({ ...rightGrasp, p: [rightGrasp.p[0], rightGrasp.p[1] + 0.14, rightGrasp.p[2]] }, null);
    engine.step(10);
    leftIn = toHandInput(leftGrasp, null);
    rightIn = toHandInput(rightGrasp, null);
    engine.step(8);

    // Both hands simultaneously pass explicit holds = "house_card"
    leftIn = toHandInput({ ...leftGrasp, pinch: 1, curl: CURLS.pinchRest }, targetId);
    rightIn = toHandInput({ ...rightGrasp, pinch: 1, curl: CURLS.pinchRest }, targetId);
    for (let i = 0; i < 10; i++) {
      engine.step(1);
      assertNoDuplicateOwnership(`explicit holds tick ${i}`, engine.world);
    }
    expect(engine.world.hands.left.holds).toBe(targetId);
    expect(engine.world.hands.right.holds).toBeNull();
    expect(engine.world.things.list.find((t) => t.id === targetId)!.heldBy).toBe("left");
  });
});

describe("Independent two-hand play", () => {
  it("keeps left hand holding the card fan undisturbed while right hand grabs/tosses chips, knocks felt, and taps the wrist watch (held fan and empty left)", () => {
    let leftIn: HandInput = toHandInput(restPose("left", config));
    let rightIn: HandInput = toHandInput(restPose("right", config));

    const engine = createEngine({
      seed: 14,
      config,
      systems: [handsSystem(tablePort), tableSystem],
      source: directSource(() => ({ left: leftIn, right: rightIn })),
    });
    setPictureTOnce(engine.world);

    // 1. Left hand grabs the card fan and lifts it to a comfortable hold pose
    const fanShape = tablePort.shape(engine.world, FAN_ID)!;
    const fanGrasp = graspPose("left", config, fanShape);
    leftIn = toHandInput({ ...fanGrasp, p: [fanGrasp.p[0], fanGrasp.p[1] + 0.14, fanGrasp.p[2]], pinch: 0, curl: CURLS.open });
    engine.step(8);
    leftIn = toHandInput(fanGrasp);
    engine.step(6);
    leftIn = toHandInput({ ...fanGrasp, pinch: 1, curl: CURLS.pinchRest });
    engine.step(12);
    expect(engine.world.hands.left.holds).toBe(FAN_ID);

    const fanHoldPos: Vec3 = [-0.14, TABLE.feltY + 0.18, 0.44];
    const leftFanHold: HandPose = { ...fanGrasp, p: fanHoldPos, pinch: 1, curl: CURLS.pinchRest };
    leftIn = toHandInput(leftFanHold);
    engine.step(10);
    expect(engine.world.hands.left.holds).toBe(FAN_ID);

    // 2. While left holds the fan, right hand grabs a chip stack and tosses it forward
    const stackId = topChipStackId(engine.world);
    const stackShape = tablePort.shape(engine.world, stackId)!;
    const stackStart: Vec3 = [...stackShape.p];
    const stackGrasp = graspPose("right", config, stackShape);
    rightIn = toHandInput({ ...stackGrasp, p: [stackGrasp.p[0], stackGrasp.p[1] + 0.14, stackGrasp.p[2]], pinch: 0, curl: CURLS.open });
    engine.step(8);
    rightIn = toHandInput(stackGrasp);
    engine.step(6);
    rightIn = toHandInput({ ...stackGrasp, pinch: 1, curl: CURLS.pinchRest });
    engine.step(8);

    const rightGrabbed = engine.world.hands.right.holds;
    expect(rightGrabbed, "right grabbed chip stack").not.toBeNull();
    expect(rightGrabbed).toMatch(/^stack\.You\./);
    expect(engine.world.hands.left.holds, "left still holds fan while right grabs stack").toBe(FAN_ID);

    // Swing right hand forward and release to toss the chip stack
    for (let i = 1; i <= 6; i++) {
      const p: Vec3 = [stackGrasp.p[0] + i * 0.015, stackGrasp.p[1] + 0.08, stackGrasp.p[2] - i * 0.025];
      rightIn = toHandInput({ ...stackGrasp, p, pinch: 1, curl: CURLS.pinchRest });
      engine.step(1);
      expect(engine.world.hands.left.holds).toBe(FAN_ID);
      assertNoDuplicateOwnership(`toss swing ${i}`, engine.world);
    }
    const tossReleaseP: Vec3 = [stackGrasp.p[0] + 7 * 0.015, stackGrasp.p[1] + 0.08, stackGrasp.p[2] - 7 * 0.025];
    rightIn = toHandInput({ ...stackGrasp, p: tossReleaseP, pinch: 0, curl: CURLS.open });
    engine.step(1);
    expect(engine.world.hands.right.holds).toBeNull();
    expect(engine.world.hands.left.holds, "left still holds fan on right toss release").toBe(FAN_ID);
    const thrownThing = engine.world.things.list.find((t) => t.id === rightGrabbed)!;
    expect(thrownThing.heldBy).toBeNull();
    expect(Math.hypot(thrownThing.v[0], thrownThing.v[1], thrownThing.v[2]), "tossed stack has non-zero speed").toBeGreaterThan(0.5);

    // Let stack travel and settle
    engine.step(30);
    expect(dist(thrownThing.p, stackStart), "tossed stack moved away from start").toBeGreaterThan(0.05);
    expect(engine.world.hands.left.holds, "left still holds fan after toss settles").toBe(FAN_ID);

    // 3. While left STILL holds the fan, right hand knocks the felt
    const knockSpot: Vec3 = [0.18, TABLE.feltY, 0.36];
    const aboveKnock = knockPose("right", config, knockSpot, 0.06);
    const hitKnock = knockPose("right", config, knockSpot, -0.01);
    // The fist is brought over the spot as a player brings it (ruling B357): made as the hand sets off from where it
    // let the stack go, and carried over real ticks at a reach's own speed (hands.motion.reachSecondsPerMetre, its
    // middle), eased at both ends. Not set there in one tick. The spot is 28 mm from the edge of the player's glass.
    const fromToss: HandPose = { ...stackGrasp, p: tossReleaseP, pinch: 0, curl: CURLS.open };
    const secondsPerMetre = (config.hands.motion.reachSecondsPerMetre[0] + config.hands.motion.reachSecondsPerMetre[1]) / 2;
    const carryTicks = Math.ceil(dist(fromToss.p, aboveKnock.p) * secondsPerMetre * config.clock.tickHz);
    expect(carryTicks, "the carry to the knock takes real ticks").toBeGreaterThanOrEqual(8);
    for (let i = 1; i <= carryTicks; i++) {
      const t = i / carryTicks;
      const e = t * t * (3 - 2 * t);
      const made = Math.min(1, i / 6);
      rightIn = toHandInput({
        p: [fromToss.p[0] + (aboveKnock.p[0] - fromToss.p[0]) * e, fromToss.p[1] + (aboveKnock.p[1] - fromToss.p[1]) * e, fromToss.p[2] + (aboveKnock.p[2] - fromToss.p[2]) * e],
        q: qSlerp(fromToss.q, aboveKnock.q, e),
        pinch: 0,
        curl: [0, 1, 2, 3, 4].map((f) => fromToss.curl[f]! + (aboveKnock.curl[f]! - fromToss.curl[f]!) * made) as FiveFingers,
      });
      engine.step(1);
      expect(engine.world.hands.left.holds, "left still holds fan while right carries its fist").toBe(FAN_ID);
    }
    rightIn = toHandInput(aboveKnock);
    engine.step(12);
    expect(engine.world.hands.right.holds, "a fist carried to the felt beside the glass took nothing").toBeNull();
    let rightKnocks = 0;
    let leftKnocks = 0;
    for (let i = 1; i <= 5; i++) {
      const t = i / 5;
      const p: Vec3 = [
        aboveKnock.p[0] + (hitKnock.p[0] - aboveKnock.p[0]) * t,
        aboveKnock.p[1] + (hitKnock.p[1] - aboveKnock.p[1]) * t,
        aboveKnock.p[2] + (hitKnock.p[2] - aboveKnock.p[2]) * t,
      ];
      rightIn = toHandInput({ ...hitKnock, p });
      engine.step(1);
      for (const k of moreOf(engine.world).knocks) {
        if (k.side === "right") rightKnocks++;
        if (k.side === "left") leftKnocks++;
      }
      expect(engine.world.hands.left.holds, "left still holds fan during right knock").toBe(FAN_ID);
    }
    expect(rightKnocks, "right hand registered a felt knock").toBeGreaterThanOrEqual(1);
    expect(engine.world.hands.right.holds, "the knocking fist took nothing").toBeNull();
    expect(leftKnocks, "left hand produced zero false knocks").toBe(0);

    // 4. While left STILL holds the fan, raise left wrist to watch pose and tap watch with right index finger
    const wPose = watchPose(config, HEAD_POSE.p);
    leftIn = toHandInput({ ...wPose, pinch: 1, curl: CURLS.pinchRest });
    rightIn = toHandInput(restPose("right", config));
    engine.step(10);
    expect(engine.world.hands.left.holds, "left still holds fan in watch pose").toBe(FAN_ID);
    expect(moreOf(engine.world).watch.up, "watch is up while holding fan").toBe(true);

    const tapPoseHeld = pressPose(config, engine.world.hands.left.wrist, "watch", 0);
    rightIn = toHandInput(tapPoseHeld);
    let watchPressesWhileHolding = 0;
    for (let i = 0; i < 6; i++) {
      engine.step(1);
      if (engine.world.hands.presses.includes("watch.help")) watchPressesWhileHolding++;
      assertHandFinite(`watch tap held ${i}`, engine.world, "left");
      assertHandFinite(`watch tap held ${i}`, engine.world, "right");
    }
    expect(watchPressesWhileHolding, "watch tap fired while left holds fan").toBe(1);
    expect(engine.world.hands.left.holds, "left still holds fan after watch tap").toBe(FAN_ID);
    expect(engine.world.hands.right.holds, "right did not accidentally grab a card while tapping watch").toBeNull();

    // 5. Release the fan cleanly, then verify watch tap ALSO works when left hand is empty
    rightIn = toHandInput(restPose("right", config));
    leftIn = toHandInput({ ...wPose, pinch: 0, curl: CURLS.open });
    engine.step(10);
    expect(engine.world.hands.left.holds).toBeNull();
    expect(moreOf(engine.world).watch.up, "watch is still up when left is empty").toBe(true);

    const tapPoseEmpty = pressPose(config, engine.world.hands.left.wrist, "watch", 0);
    rightIn = toHandInput(tapPoseEmpty);
    let watchPressesWhileEmpty = 0;
    for (let i = 0; i < 6; i++) {
      engine.step(1);
      if (engine.world.hands.presses.includes("watch.help")) watchPressesWhileEmpty++;
    }
    expect(watchPressesWhileEmpty, "watch tap fired while left is empty").toBe(1);
  });
});

describe("Rapid left <-> right prop handoffs & bit-exact determinism", () => {
  interface HandoffSnapshot {
    left: World["hands"]["left"];
    right: World["hands"]["right"];
    head: World["hands"]["head"];
    presses: string[];
    moreLeft: ReturnType<typeof moreOf>["left"];
    moreRight: ReturnType<typeof moreOf>["right"];
    watch: ReturnType<typeof moreOf>["watch"];
    knocks: ReturnType<typeof moreOf>["knocks"];
    things: Array<{ id: string; p: Vec3; q: World["things"]["list"][number]["q"]; v: Vec3; heldBy: HandSide | null; where: string }>;
  }

  const runRapidHandoff = (propKind: "chip" | "house_card"): {
    snapshots: HandoffSnapshot[];
    lrTransfers: number;
    rlTransfers: number;
    falseKnocks: number;
    propId: string;
  } => {
    let leftIn: HandInput = toHandInput(restPose("left", config));
    let rightIn: HandInput = toHandInput(restPose("right", config));

    const engine = createEngine({
      seed: 14,
      config,
      systems: [handsSystem(tablePort), tableSystem],
      source: directSource(() => ({ left: leftIn, right: rightIn })),
    });
    setPictureTOnce(engine.world);

    const targetId = propKind === "house_card" ? "house_card" : topChipStackId(engine.world);
    const shape = tablePort.shape(engine.world, targetId)!;

    // Warm-up: left hand picks up the prop and lifts it to the mid-air handoff zone
    const leftGrasp = graspPose("left", config, shape);
    leftIn = toHandInput({ ...leftGrasp, p: [leftGrasp.p[0], leftGrasp.p[1] + 0.14, leftGrasp.p[2]], pinch: 0, curl: CURLS.open });
    rightIn = toHandInput(restPose("right", config));
    engine.step(10);
    leftIn = toHandInput(leftGrasp);
    engine.step(6);
    leftIn = toHandInput({ ...leftGrasp, pinch: 1, curl: CURLS.pinchRest });
    engine.step(8);

    const propId = engine.world.hands.left.holds!;
    expect(propId, `${propKind} initial grab by left`).not.toBeNull();

    const handoffPos: Vec3 = [0.0, TABLE.feltY + 0.18, 0.32];
    const leftCarry = carryPose("left", config, shape, handoffPos);
    const rightCarry = carryPose("right", config, shape, handoffPos);
    const leftStandby: HandPose = { ...leftCarry, p: [leftCarry.p[0] - 0.14, leftCarry.p[1], leftCarry.p[2]], pinch: 0, curl: CURLS.open };
    const rightStandby: HandPose = { ...rightCarry, p: [rightCarry.p[0] + 0.14, rightCarry.p[1], rightCarry.p[2]], pinch: 0, curl: CURLS.open };

    leftIn = toHandInput(leftCarry);
    rightIn = toHandInput(rightStandby);
    engine.step(10);
    expect(engine.world.hands.left.holds).toBe(propId);

    // 120-tick rapid handoff loop: 6 phases of 20 ticks each, alternating L->R and R->L,
    // mixing same-tick release+pinch (even phases) and next-tick release then pinch (odd phases).
    const snapshots: HandoffSnapshot[] = [];
    let lrTransfers = 0;
    let rlTransfers = 0;
    let falseKnocks = 0;
    let lastOwner: HandSide = "left";

    for (let t = 0; t < 120; t++) {
      const phase = Math.floor(t / 20);
      const local = t % 20;
      const fromSide: HandSide = phase % 2 === 0 ? "left" : "right";
      const sameTickHandoff = phase % 2 === 0;

      // Compute fresh carry pose at the prop's current position when approaching so catch is exact
      const currentProp = engine.world.things.list.find((x) => x.id === propId)!;
      const currentShape = tablePort.shape(engine.world, propId)!;
      const catchAt: Vec3 = [currentProp.p[0], currentProp.p[1], currentProp.p[2]];

      if (fromSide === "left") {
        const rightAtProp = carryPose("right", config, currentShape, catchAt);
        if (local < 6) {
          // Right approaches open while left holds steady
          leftIn = toHandInput(leftCarry);
          rightIn = toHandInput({ ...rightAtProp, pinch: 0, curl: CURLS.open });
        } else if (local === 6) {
          // Left releases; right pinches on same tick (even phase) or waits for next tick (odd phase)
          leftIn = toHandInput({ ...leftCarry, pinch: 0, curl: CURLS.open });
          rightIn = toHandInput({ ...rightAtProp, pinch: sameTickHandoff ? 1 : 0, curl: sameTickHandoff ? CURLS.pinchRest : CURLS.open });
        } else if (local < 12) {
          // Right closes/holds; left backs off open
          leftIn = toHandInput(leftStandby);
          rightIn = toHandInput({ ...rightAtProp, pinch: 1, curl: CURLS.pinchRest });
        } else {
          // Right carries cleanly at handoffPos while left rests at standby
          leftIn = toHandInput(leftStandby);
          rightIn = toHandInput(rightCarry);
        }
      } else {
        const leftAtProp = carryPose("left", config, currentShape, catchAt);
        if (local < 6) {
          // Left approaches open while right holds steady
          rightIn = toHandInput(rightCarry);
          leftIn = toHandInput({ ...leftAtProp, pinch: 0, curl: CURLS.open });
        } else if (local === 6) {
          // Right releases; left pinches on same tick (even phase) or waits for next tick (odd phase)
          rightIn = toHandInput({ ...rightCarry, pinch: 0, curl: CURLS.open });
          leftIn = toHandInput({ ...leftAtProp, pinch: sameTickHandoff ? 1 : 0, curl: sameTickHandoff ? CURLS.pinchRest : CURLS.open });
        } else if (local < 12) {
          // Left closes/holds; right backs off open
          rightIn = toHandInput(rightStandby);
          leftIn = toHandInput({ ...leftAtProp, pinch: 1, curl: CURLS.pinchRest });
        } else {
          // Left carries cleanly at handoffPos while right rests at standby
          rightIn = toHandInput(rightStandby);
          leftIn = toHandInput(leftCarry);
        }
      }

      engine.step(1);

      // Invariants on EVERY tick
      assertNoDuplicateOwnership(`${propKind} handoff t=${t}`, engine.world);
      assertHandFinite(`${propKind} handoff t=${t}`, engine.world, "left");
      assertHandFinite(`${propKind} handoff t=${t}`, engine.world, "right");
      assertHandClearsTable(`${propKind} handoff t=${t} left`, "left", engine.world.hands.left.wrist, engine.world.hands.left.pinch, engine.world.hands.left.curl);
      assertHandClearsTable(`${propKind} handoff t=${t} right`, "right", engine.world.hands.right.wrist, engine.world.hands.right.pinch, engine.world.hands.right.curl);

      const propNow = engine.world.things.list.find((x) => x.id === propId)!;
      for (const n of [...propNow.p, ...propNow.q, ...propNow.v, ...propNow.w]) {
        expect(Number.isFinite(n), `${propKind} prop finite at t=${t}`).toBe(true);
      }

      if (moreOf(engine.world).knocks.length > 0) falseKnocks += moreOf(engine.world).knocks.length;

      const curOwner: HandSide | null =
        engine.world.hands.left.holds === propId ? "left" : engine.world.hands.right.holds === propId ? "right" : null;
      if (curOwner !== null && curOwner !== lastOwner) {
        if (lastOwner === "left" && curOwner === "right") lrTransfers++;
        if (lastOwner === "right" && curOwner === "left") rlTransfers++;
        lastOwner = curOwner;
      }

      const m = moreOf(engine.world);
      snapshots.push(
        structuredClone({
          left: engine.world.hands.left,
          right: engine.world.hands.right,
          head: engine.world.hands.head,
          presses: engine.world.hands.presses,
          moreLeft: m.left,
          moreRight: m.right,
          watch: m.watch,
          knocks: m.knocks,
          things: engine.world.things.list.map((x) => ({ id: x.id, p: x.p, q: x.q, v: x.v, heldBy: x.heldBy, where: x.where })),
        }),
      );
    }

    // Final release: verify prop is not stuck in either hand and settles cleanly
    leftIn = toHandInput(leftStandby);
    rightIn = toHandInput(rightStandby);
    engine.step(30);
    expect(engine.world.hands.left.holds).toBeNull();
    expect(engine.world.hands.right.holds).toBeNull();
    const finalProp = engine.world.things.list.find((x) => x.id === propId)!;
    expect(finalProp.heldBy).toBeNull();
    for (const n of [...finalProp.p, ...finalProp.q, ...finalProp.v]) {
      expect(Number.isFinite(n)).toBe(true);
    }

    return { snapshots, lrTransfers, rlTransfers, falseKnocks, propId };
  };

  it("completes rapid left <-> right chip-stack handoffs over 120 ticks with zero NaN, zero clipping, zero false knocks, and bit-exact determinism", () => {
    const runA = runRapidHandoff("chip");
    const runB = runRapidHandoff("chip");

    expect(runA.lrTransfers, "left -> right chip handoffs completed").toBeGreaterThanOrEqual(3);
    expect(runA.rlTransfers, "right -> left chip handoffs completed").toBeGreaterThanOrEqual(3);
    expect(runA.falseKnocks, "zero false felt knocks during handoffs").toBe(0);
    expect(runA.snapshots.length).toBe(120);
    expect(runB.snapshots).toEqual(runA.snapshots);
  });

  it("completes rapid left <-> right house-card handoffs over 120 ticks with zero NaN, zero clipping, zero false knocks, and bit-exact determinism", () => {
    const runA = runRapidHandoff("house_card");
    const runB = runRapidHandoff("house_card");

    expect(runA.lrTransfers, "left -> right house_card handoffs completed").toBeGreaterThanOrEqual(3);
    expect(runA.rlTransfers, "right -> left house_card handoffs completed").toBeGreaterThanOrEqual(3);
    expect(runA.falseKnocks, "zero false felt knocks during handoffs").toBe(0);
    expect(runA.snapshots.length).toBe(120);
    expect(runB.snapshots).toEqual(runA.snapshots);
  });
});

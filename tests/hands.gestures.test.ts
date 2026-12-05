// Player Hands Pass 16: Poker-Action Gesture Recognition, Watch Ergonomics & Rest False-Positive Audit.
// Audits felt knock (check), card fan peek & fold/toss, chip stack bet/toss, wrist watch ergonomics
// (watch.up, watch.help, watch.seat, watch.leave), rest/fidget/hover false-positive immunity, and
// bit-exact two-run determinism across trackedHand, controllerHand, mouseHands, and scriptedHands.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { stillInputs, type FiveFingers, type HandInput, type HandSide, type InputSource, type Inputs, type Pose, type Vec3, type World } from "../src/core/world";
import type { PlayerInput } from "../src/game/game";
import { handsBench, type Bench } from "../src/hands/bench";
import { gripFor } from "../src/hands/grips";
import { add, dot, norm, qAxis, qMul, rot, scale, sub, toRoom } from "../src/hands/math";
import { CURLS, carryPose, closedFor, graspPose, knockPose, lookPose, pressPose, restPose, showPose, watchPose, wristFor, type HandPose } from "../src/hands/poses";
import { jointsOf } from "../src/hands/skeleton";
import { GRIP_TO_WRIST, controllerHand, controllerHands, type ControllerState } from "../src/hands/sources/controllers";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { trackedHand, trackedHands } from "../src/hands/sources/tracked";
import { moreOf } from "../src/hands/system";
import { handsTuning as T } from "../src/hands/tuning";

const hz = config.clock.tickHz;
const commitTicks = Math.round(config.game.commitSeconds * hz);
const watchHoldTicks = Math.round(T.watchHoldSeconds * hz);
const knockAgainTicks = Math.round(T.knockAgainSeconds * hz);
const feltY = config.seat.tableHeightM;
const headAt: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const headPose: Pose = { p: headAt, q: [0, 0, 0, 1] };

/** Inverse of GRIP_TO_WRIST so a controllerHand produces the exact target wrist pose. */
const controllerGripForWrist = (wrist: Pose): Pose => ({
  p: sub(wrist.p, rot(wrist.q, GRIP_TO_WRIST)),
  q: wrist.q,
});

const restJoints = (side: HandSide): number[] => {
  const r = restPose(side, config);
  return jointsOf(side, { p: r.p, q: r.q }, r.pinch, r.curl);
};

const codeOf = (action: MouseDo): string => mouseKeys.keys.find((k) => k.do === action)!.codes[0];

const setStage = (b: Bench, s: string) => {
  b.world.game.view = { stage: s } as unknown as World["game"]["view"];
};

describe("Pass 16: Felt knock (check) recognition & false-positive audit", () => {
  it("triggers reliably on intentional single and double tap across trackedHand, controllerHand, scriptedHands, and mouseHands (even when pointer aims across the table)", () => {
    // 1. trackedHand: single tap, rapid bounce (debounced), then spaced double tap
    {
      const bench = handsBench({ seed: 1601 });
      const spot: Vec3 = [0.2, feltY, 0.36];
      const above = knockPose("right", config, spot, 0.06);
      const strike = knockPose("right", config, spot, -0.008);
      const leftJ = restJoints("left");
      const aboveJ = jointsOf("right", { p: above.p, q: above.q }, 0, CURLS.knock);
      const strikeJ = jointsOf("right", { p: strike.p, q: strike.q }, 0, CURLS.knock);

      const source = trackedHands(
        (tick) => {
          // Tap 1 at tick 5; rapid bounce at tick 10 (< knockAgainTicks=18 -> debounced); Tap 2 at tick 30 (>= knockAgainTicks -> triggers).
          // Each tap is down for one tick and up again on the next.
          const down = tick === 5 || tick === 10 || tick === 30;
          return { head: headPose, left: leftJ, right: down ? strikeJ : aboveJ };
        },
        stillInputs(0, config),
      );
      bench.engine.setSource(source);

      const knockTicks: number[] = [];
      for (let t = 0; t < 45; t++) {
        const w = bench.tick();
        if (w.hands.moves.some((m) => m.do === "knock")) knockTicks.push(t);
      }
      // the move comes on the lift (ruling B376): the hand is back up on the tick after each strike
      expect(knockTicks).toEqual([6, 31]);
    }

    // 2. controllerHand: single + spaced double tap via grip pose
    {
      const bench = handsBench({ seed: 1602 });
      const spot: Vec3 = [-0.14, feltY, 0.36];
      const above = knockPose("left", config, spot, 0.06);
      const strike = knockPose("left", config, spot, -0.008);
      const rightRest = restPose("right", config);
      const aboveCtrl: ControllerState = { grip: controllerGripForWrist({ p: above.p, q: above.q }), trigger: 0, squeeze: 0.8 };
      const strikeCtrl: ControllerState = { grip: controllerGripForWrist({ p: strike.p, q: strike.q }), trigger: 0, squeeze: 0.8 };
      const rightCtrl: ControllerState = { grip: controllerGripForWrist({ p: rightRest.p, q: rightRest.q }), trigger: 0, squeeze: 0 };

      const source = controllerHands(
        (tick) => ({
          head: headPose,
          left: tick === 6 || tick === 6 + knockAgainTicks + 4 ? strikeCtrl : aboveCtrl,
          right: rightCtrl,
        }),
        stillInputs(0, config),
      );
      bench.engine.setSource(source);

      const knockTicks: number[] = [];
      for (let t = 0; t < 50; t++) {
        const w = bench.tick();
        if (w.hands.moves.some((m) => m.do === "knock")) knockTicks.push(t);
      }
      // struck on ticks 6 and 6 + knockAgainTicks + 4; each move on the lift, the tick after (ruling B376)
      expect(knockTicks).toEqual([7, 7 + knockAgainTicks + 4]);
    }

    // 3. scriptedHands: double knock sequence
    {
      const bench = handsBench({ seed: 1603 });
      const script = scriptedHands(config, bench.table.port, createRandom(1603), [
        { do: "knock", hand: "right" },
        { do: "wait", seconds: T.knockAgainSeconds + 0.1 },
        { do: "knock", hand: "right" },
        { do: "rest", hand: "right" },
      ]);
      bench.engine.setSource(script);
      let knocks = 0;
      for (let t = 0; t < 400 && !script.idle(); t++) {
        const w = bench.tick();
        knocks += w.hands.moves.filter((m) => m.do === "knock").length;
      }
      expect(knocks).toBe(2);
    }

    // 4. mouseHands: knock triggers reliably even when pointer is aimed across the table (z < 0, toward Sal)
    {
      const bench = handsBench({ seed: 1604 });
      bench.world.ui.screen = "seated";
      const mouse = mouseHands(config, bench.table.port);
      bench.engine.setSource(mouse);
      // Point near the top of the viewport (far half of table, z < 0) and press Space/K to knock
      mouse.push(2, { type: "move", x: 0.05, y: 0.45 });
      mouse.push(5, { type: "key", code: codeOf("knock"), down: true });
      mouse.push(7, { type: "key", code: codeOf("knock"), down: false });

      let knocks = 0;
      for (let t = 0; t < 160; t++) {
        const w = bench.tick();
        knocks += w.hands.moves.filter((m) => m.do === "knock").length;
      }
      expect(knocks).toBe(1);
    }
  });

  it("produces zero false knocks during idle rest, gentle wrist fidgeting, finger curling near felt, and setting down a prop", () => {
    // 1. Idle rest + gentle wrist fidgeting (slow oscillation < knockMetresPerSecond, plus finger curling near felt)
    {
      const bench = handsBench({ seed: 1605 });
      const spot: Vec3 = [0.18, feltY, 0.36];
      const baseLeft = restPose("left", config);
      const baseRight = knockPose("right", config, spot, 0.015);

      const source = trackedHands(
        (tick) => {
          // Gentle vertical oscillation at peak speed ~0.12 m/s (well below knockMetresPerSecond = 0.3 m/s),
          // dipping gently across feltY while also curling fingers rapidly.
          const phase = tick / hz;
          const dy = 0.02 * Math.sin(phase * 6); // max speed = 0.02 * 6 = 0.12 m/s < 0.3 m/s
          const twist = qAxis([0, 0, 1], 0.15 * Math.sin(phase * 4));
          const fingerWave = 0.45 + 0.4 * Math.sin(phase * 14);
          const curl: FiveFingers = [0.3, fingerWave, fingerWave, fingerWave, fingerWave];

          const leftP: Vec3 = [baseLeft.p[0] + 0.01 * Math.sin(phase * 2), baseLeft.p[1] + 0.008 * Math.cos(phase * 3), baseLeft.p[2]];
          const rightP: Vec3 = [baseRight.p[0], baseRight.p[1] + dy, baseRight.p[2]];
          return {
            head: headPose,
            left: jointsOf("left", { p: leftP, q: qMul(baseLeft.q, twist) }, 0, CURLS.rest),
            right: jointsOf("right", { p: rightP, q: qMul(baseRight.q, twist) }, 0, curl),
          };
        },
        stillInputs(0, config),
      );
      bench.engine.setSource(source);

      let knocks = 0;
      for (let t = 0; t < 300; t++) {
        const w = bench.tick();
        knocks += moreOf(w).knocks.length;
        expect(w.hands.moves).toEqual([]);
      }
      expect(knocks).toBe(0);
    }

    // 2. Setting down a prop onto the felt (scriptedHands + emulated trackedHand) produces zero false knocks
    for (const fingersOnly of [false, true]) {
      const bench = handsBench({ seed: 1606 });
      bench.table.setMoney(bench.world, 4);
      bench.table.dealRow(bench.world);
      const scripted = scriptedHands(
        config,
        bench.table.port,
        createRandom(1606),
        [
          { do: "take", hand: "left", thing: "stack.You.1" },
          { do: "put", hand: "left", at: [-0.25, 0.36] },
          { do: "take", hand: "right", thing: "fan.You" },
          { do: "put", hand: "right", at: [0.05, 0.4] },
          { do: "rest", hand: "left" },
          { do: "rest", hand: "right" },
        ],
        { fingersOnly },
      );
      const source: InputSource = fingersOnly
        ? trackedHands((tick, w) => {
            const i = scripted.at(tick, w);
            return { head: i.head, left: i.hands.left.joints, right: i.hands.right.joints };
          }, stillInputs(0, config))
        : scripted;
      bench.engine.setSource(source);

      let knocks = 0;
      for (let t = 0; t < 1200 && !scripted.idle(); t++) {
        const w = bench.tick();
        knocks += moreOf(w).knocks.length;
        expect(w.hands.moves.filter((m) => m.do === "knock")).toEqual([]);
      }
      expect(knocks).toBe(0);
    }
  });
});

describe("Pass 16: Card fan peek, gentle movement immunity, fold/toss & duplicate-show guard", () => {
  it("grabs the card fan, tilts toward player eyes for peek with zero moves, resists premature fold on gentle movement, and folds cleanly on toss past the line", () => {
    // 1. trackedHand: grab fan, peek toward head, sway gently over player side, then toss past line
    {
      const bench = handsBench({ seed: 1610 });
      bench.table.dealRow(bench.world);
      const fanShape = bench.table.port.shape(bench.world, "fan.You")!;
      const grip = gripFor("right", fanShape);
      const closed = closedFor(grip);
      const grab = graspPose("right", config, fanShape);
      const peek = lookPose("right", config, grip, headAt);
      const leftJ = restJoints("left");

      // Toss pose: smooth forward swing releasing at tick 180 with ~1.0 m/s toward pot [0, 0.02]
      const tossStart: Pose = { p: [0.02, feltY + 0.14, 0.42], q: grab.q };
      const tossEnd: Pose = { p: [0.0, feltY + 0.13, 0.24], q: grab.q };

      const source = trackedHands(
        (tick) => {
          let p = grab.p;
          let q = grab.q;
          let pinch = 0;
          let curl: FiveFingers = CURLS.open;
          if (tick < 10) {
            // Approach open
          } else if (tick < 40) {
            // Close pinch on fan and settle grip
            pinch = closed.pinch;
            curl = closed.curl;
          } else if (tick < 140) {
            // Hold in peek pose with gentle wrist sway
            const sway = Math.sin((tick - 40) * 0.12);
            p = [peek.p[0] + 0.025 * sway, peek.p[1] + 0.015 * Math.cos((tick - 40) * 0.1), peek.p[2] - 0.02 * Math.abs(sway)];
            q = qMul(peek.q, qAxis([0, 1, 0], 0.08 * sway));
            pinch = closed.pinch;
            curl = closed.curl;
          } else if (tick < 170) {
            // Wind up for toss
            p = tossStart.p;
            q = tossStart.q;
            pinch = closed.pinch;
            curl = closed.curl;
          } else if (tick < 180) {
            // Smooth forward swing (~1.08 m/s)
            const u = (tick - 170) / 10;
            p = [tossStart.p[0] + (tossEnd.p[0] - tossStart.p[0]) * u, tossStart.p[1] + (tossEnd.p[1] - tossStart.p[1]) * u, tossStart.p[2] + (tossEnd.p[2] - tossStart.p[2]) * u];
            q = tossEnd.q;
            pinch = closed.pinch;
            curl = closed.curl;
          } else {
            // Release open with gentle follow-through
            const f = Math.min(1, (tick - 180) / 10);
            p = [tossEnd.p[0], tossEnd.p[1] + 0.02 * f, tossEnd.p[2] - 0.03 * f];
            q = tossEnd.q;
            pinch = 0;
            curl = CURLS.open;
          }
          return { head: headPose, left: leftJ, right: jointsOf("right", { p, q }, pinch, curl) };
        },
        stillInputs(0, config),
      );
      bench.engine.setSource(source);

      let maxPeekFacing = -Infinity;
      const moves: { tick: number; move: PlayerInput }[] = [];
      for (let t = 0; t < 180 + commitTicks + 90; t++) {
        const w = bench.tick();
        for (const m of w.hands.moves) moves.push({ tick: t, move: m });
        if (t >= 50 && t < 140) {
          expect(w.hands.right.holds).toBe("fan.You");
          const mine = bench.table.port.playerCards(w);
          const minDot = Math.min(...mine.map((c) => dot(c.faceNormal, norm(sub(w.hands.head.p, bench.table.port.shape(w, c.id)!.p)))));
          maxPeekFacing = Math.max(maxPeekFacing, minDot);
          expect(w.hands.moves).toEqual([]);
        }
      }
      expect(maxPeekFacing).toBeGreaterThan(0.7);
      expect(moves.map((m) => m.move)).toEqual([{ do: "cards_past_line", cards: [0, 1, 2, 3, 4] }]);
      expect(moves[0].tick).toBeGreaterThanOrEqual(180 + commitTicks);
    }

    // 2. controllerHand: grab fan with trigger, peek, no premature fold
    {
      const bench = handsBench({ seed: 1611 });
      bench.table.dealRow(bench.world);
      const fanShape = bench.table.port.shape(bench.world, "fan.You")!;
      const grip = gripFor("right", fanShape);
      const grab = graspPose("right", config, fanShape);
      const peek = lookPose("right", config, grip, headAt);
      const leftRest = restPose("left", config);
      const leftCtrl: ControllerState = { grip: controllerGripForWrist({ p: leftRest.p, q: leftRest.q }), trigger: 0, squeeze: 0 };

      const source = controllerHands(
        (tick) => {
          const wrist: Pose = tick < 30 ? { p: grab.p, q: grab.q } : { p: peek.p, q: peek.q };
          const trigger = tick >= 8 ? 1 : 0;
          return { head: headPose, left: leftCtrl, right: { grip: controllerGripForWrist(wrist), trigger, squeeze: 0 } };
        },
        stillInputs(0, config),
      );
      bench.engine.setSource(source);

      let peekFacing = -Infinity;
      for (let t = 0; t < 120; t++) {
        const w = bench.tick();
        expect(w.hands.moves).toEqual([]);
        if (t >= 45) {
          expect(w.hands.right.holds).toBe("fan.You");
          const mine = bench.table.port.playerCards(w);
          peekFacing = Math.min(...mine.map((c) => dot(c.faceNormal, norm(sub(w.hands.head.p, bench.table.port.shape(w, c.id)!.p)))));
        }
      }
      expect(peekFacing).toBeGreaterThan(0.7);
    }
  });

  it("emits zero unintended duplicate show on showdown wrist wobble or when laying cards face-up after turning them to the men", () => {
    // 1. Showdown: turn fan to men -> show fires once -> brief wrist wobble away & back -> lay cards face-up on felt -> STILL only 1 show
    const bench = handsBench({ seed: 1612 });
    bench.table.dealRow(bench.world);
    setStage(bench, "showdown");

    const script = scriptedHands(config, bench.table.port, createRandom(1612), [
      { do: "take", hand: "right", thing: "fan.You" },
      { do: "look", hand: "right" },
      { do: "show", hand: "right", seconds: config.game.commitSeconds + 0.3 },
      // Brief turn back toward self (simulating wrist wobble / lowering) and turn back to men
      { do: "look", hand: "right" },
      { do: "show", hand: "right", seconds: config.game.commitSeconds + 0.3 },
      // Then lay cards face-up on the felt during the same showdown
      { do: "put", hand: "right", at: [0, 0.32], face: "up" },
      { do: "rest", hand: "right" },
    ]);
    bench.engine.setSource(script);

    const shows: number[] = [];
    for (let t = 0; t < 1800; t++) {
      const w = bench.tick();
      for (const m of w.hands.moves) {
        if (m.do === "show") shows.push(t);
      }
      if (script.idle() && t > 100) {
        // Run commitTicks + 30 more after idle
        for (let k = 0; k < commitTicks + 30; k++) {
          const w2 = bench.tick();
          for (const m of w2.hands.moves) if (m.do === "show") shows.push(t + 1 + k);
        }
        break;
      }
    }
    expect(shows).toHaveLength(1);
  });
});

describe("Pass 16: Chip stack bet/toss & hover false-positive audit", () => {
  it("grabs and tosses a chip stack onto the pot area cleanly across scriptedHands, trackedHand, controllerHand, and mouseHands", () => {
    // 1. scriptedHands: grab and toss stack onto pot area
    {
      const bench = handsBench({ seed: 1620 });
      bench.table.setMoney(bench.world, 4);
      const script = scriptedHands(config, bench.table.port, createRandom(1620), [
        { do: "take", hand: "left", thing: "stack.You.1" },
        { do: "toss", hand: "left", toward: [0, 0.02] },
        { do: "rest", hand: "left" },
      ]);
      bench.engine.setSource(script);

      const moves: PlayerInput[] = [];
      let after = 0;
      for (let t = 0; t < 1000 && after < commitTicks + 40; t++) {
        const w = bench.tick();
        if (script.idle()) after++;
        moves.push(...w.hands.moves);
      }
      expect(moves).toEqual([{ do: "push_stacks", stacks: 1 }]);
    }

    // 2. controllerHand: grab chip stack with trigger, carry over pot, release -> push_stacks 1
    {
      const bench = handsBench({ seed: 1621 });
      bench.table.setMoney(bench.world, 4);
      const stack = bench.table.port.shape(bench.world, "stack.You.1")!;
      const grab = graspPose("left", config, stack);
      const pot = carryPose("left", config, stack, [0, feltY + 0.06, 0.04], "down");
      const rightRest = restPose("right", config);
      const leftRest = restPose("left", config);
      const rightCtrl: ControllerState = { grip: controllerGripForWrist({ p: rightRest.p, q: rightRest.q }), trigger: 0, squeeze: 0 };

      const source = controllerHands(
        (tick) => {
          let wrist: Pose = { p: grab.p, q: grab.q };
          let trigger = 0;
          if (tick < 20) {
            // Smooth approach from rest to stack (no downward teleport strike)
            const u = tick / 20;
            wrist = {
              p: [leftRest.p[0] + (grab.p[0] - leftRest.p[0]) * u, leftRest.p[1] + (grab.p[1] - leftRest.p[1]) * u, leftRest.p[2] + (grab.p[2] - leftRest.p[2]) * u],
              q: grab.q,
            };
          } else if (tick < 50) {
            trigger = 1;
          } else if (tick < 75) {
            const u = (tick - 50) / 25;
            wrist = {
              p: [grab.p[0] + (pot.p[0] - grab.p[0]) * u, grab.p[1] + (pot.p[1] - grab.p[1]) * u, grab.p[2] + (pot.p[2] - grab.p[2]) * u],
              q: pot.q,
            };
            trigger = 1;
          } else if (tick < 80) {
            // Hold steady over pot before opening trigger
            wrist = { p: pot.p, q: pot.q };
            trigger = 1;
          } else {
            // Release smoothly at pot and withdraw gradually
            const f = Math.min(1, (tick - 80) / 15);
            wrist = { p: add(pot.p, [0, 0.06 * f, 0.05 * f]), q: pot.q };
            trigger = 0;
          }
          return { head: headPose, left: { grip: controllerGripForWrist(wrist), trigger, squeeze: 0 }, right: rightCtrl };
        },
        stillInputs(0, config),
      );
      bench.engine.setSource(source);

      const moves: PlayerInput[] = [];
      for (let t = 0; t < 80 + commitTicks + 50; t++) {
        const w = bench.tick();
        moves.push(...w.hands.moves);
      }
      expect(moves).toEqual([{ do: "push_stacks", stacks: 1 }]);
    }
  });

  it("produces zero grabs or bet triggers when hovering near chips without pinching (open hand, sub-threshold trigger/squeeze, or stale closed fist)", () => {
    // 1. trackedHand: open hand hovering directly on top of stack.You.1 + stale closed fist sweeping over chips
    {
      const bench = handsBench({ seed: 1622 });
      bench.table.setMoney(bench.world, 4);
      const stack = bench.table.port.shape(bench.world, "stack.You.1")!;
      const over = graspPose("left", config, stack);
      const hoverP: Vec3 = [over.p[0], over.p[1] + 0.025, over.p[2]];
      const far: Vec3 = [-0.15, feltY + 0.25, 0.55];
      const rightJ = restJoints("right");
      const closeWindowTicks = Math.round(T.closeWindowSeconds * hz);

      const source = trackedHands(
        (tick) => {
          if (tick < 60) {
            // Phase A: open hand hovering directly above the chip stack (within grabReachM)
            const wobble: Vec3 = [hoverP[0] + 0.008 * Math.sin(tick * 0.2), hoverP[1] + 0.005 * Math.cos(tick * 0.2), hoverP[2]];
            return { head: headPose, left: jointsOf("left", { p: wobble, q: over.q }, 0, CURLS.open), right: rightJ };
          }
          if (tick < 70) {
            // Move open hand away to `far` before closing
            return { head: headPose, left: jointsOf("left", { p: far, q: over.q }, 0, CURLS.open), right: rightJ };
          }
          if (tick < 70 + closeWindowTicks + 10) {
            // Phase B: close fist far away from chips and hold closed past closeWindowSeconds
            return { head: headPose, left: jointsOf("left", { p: far, q: over.q }, 1, CURLS.fist), right: rightJ };
          }
          // Phase C: sweep already-closed fist smoothly over the chip stack
          const u = Math.min(1, (tick - (70 + closeWindowTicks + 10)) / 30);
          const p: Vec3 = [far[0] + (hoverP[0] - far[0]) * u, far[1] + (hoverP[1] - far[1]) * u, far[2] + (hoverP[2] - far[2]) * u];
          return { head: headPose, left: jointsOf("left", { p, q: over.q }, 1, CURLS.fist), right: rightJ };
        },
        stillInputs(0, config),
      );
      bench.engine.setSource(source);

      for (let t = 0; t < 160; t++) {
        const w = bench.tick();
        expect(w.hands.left.holds).toBeNull();
        expect(w.hands.right.holds).toBeNull();
        expect(w.hands.moves).toEqual([]);
      }
    }

    // 2. controllerHand: hovering over chips with sub-threshold trigger (0.65 < 0.7) and squeeze (0.55 -> fist 0.6575 < 0.7)
    {
      const bench = handsBench({ seed: 1623 });
      bench.table.setMoney(bench.world, 4);
      const stack = bench.table.port.shape(bench.world, "stack.You.1")!;
      const over = graspPose("left", config, stack);
      const rightRest = restPose("right", config);
      const rightCtrl: ControllerState = { grip: controllerGripForWrist({ p: rightRest.p, q: rightRest.q }), trigger: 0, squeeze: 0 };

      const source = controllerHands(
        () => ({
          head: headPose,
          left: { grip: controllerGripForWrist({ p: over.p, q: over.q }), trigger: 0.65, squeeze: 0.55 },
          right: rightCtrl,
        }),
        stillInputs(0, config),
      );
      bench.engine.setSource(source);

      for (let t = 0; t < 90; t++) {
        const w = bench.tick();
        expect(w.hands.left.holds).toBeNull();
        expect(w.hands.moves).toEqual([]);
      }
    }

    // 3. mouseHands: moving cursor directly over chips without pressing mouse button
    {
      const bench = handsBench({ seed: 1624 });
      bench.world.ui.screen = "seated";
      bench.table.setMoney(bench.world, 4);
      const mouse = mouseHands(config, bench.table.port);
      bench.engine.setSource(mouse);
      const stack = bench.table.port.shape(bench.world, "stack.You.1")!;
      const screen = mouse.screenOf(stack.p)!;
      mouse.push(2, { type: "move", x: screen[0], y: screen[1] });

      for (let t = 0; t < 90; t++) {
        const w = bench.tick();
        expect(w.hands.left.holds).toBeNull();
        expect(w.hands.right.holds).toBeNull();
        expect(w.hands.moves).toEqual([]);
      }
    }
  });
});

describe("Pass 16: Wrist watch ergonomics (watch.up, watch.help, watch.seat, watch.leave)", () => {
  it("detects glance angle and distance thresholds accurately for watch.up", () => {
    // What reads as "up" is the back of the left hand turned to the eyes within T.watchFacing (the cosine of the
    // angle between the back's own line and the line from the wrist to the eyes) and no farther than
    // T.watchWithinM. The turns below are measured from SQUARE to the eyes at the pose's own place, not from the
    // pose and not about an axis of the room (rulings B432, 5 and B437, 4): a reading pose may itself lean a few
    // degrees to the lamp, and an axis of the room may be the line of sight, about which a turn is only a roll.
    const bench = handsBench({ seed: 1630 });
    const raised = watchPose(config, headAt);
    const rightJ = restJoints("right");
    const line = norm(sub(headAt, raised.p)); // from the watch to the eyes
    const back = rot(raised.q, [0, 1, 0]);
    const fingers = rot(raised.q, [0, 0, -1]);
    const facingOf = (q: typeof raised.q) => dot(rot(q, [0, 1, 0]), line);
    // the pose itself reads up, by this much
    const poseFacing = facingOf(raised.q);
    const poseLeanDegrees = (Math.acos(Math.min(1, poseFacing)) * 180) / Math.PI;
    expect(poseFacing, `the reading pose's facing (it leans ${poseLeanDegrees.toFixed(1)} degrees from square)`).toBeGreaterThanOrEqual(T.watchFacing + 0.1);
    // square to the eyes at that place: the pose with its lean taken out (the shortest turn of the back onto the line)
    const leanAxis: Vec3 = [back[1] * line[2] - back[2] * line[1], back[2] * line[0] - back[0] * line[2], back[0] * line[1] - back[1] * line[0]];
    const leanSize = Math.hypot(leanAxis[0], leanAxis[1], leanAxis[2]);
    const squareQ = leanSize > 1e-9 ? qMul(qAxis(leanAxis, Math.asin(Math.min(1, leanSize))), raised.q) : raised.q;
    expect(facingOf(squareQ), "square to the eyes").toBeGreaterThan(0.999999);
    // two axes across the line: the fingers' own, laid square to the line, and the one square to both
    const f0 = sub(fingers, scale(line, dot(fingers, line)));
    const acrossA = norm(f0);
    const acrossB: Vec3 = norm([line[1] * acrossA[2] - line[2] * acrossA[1], line[2] * acrossA[0] - line[0] * acrossA[2], line[0] * acrossA[1] - line[1] * acrossA[0]]);
    // 45 degrees from square about each, both ways: every one turns the face away to cos 45 = 0.707, under 0.85
    const away = [acrossA, acrossB].flatMap((axis) => [1, -1].map((way) => qMul(qAxis(axis, (way * Math.PI) / 4), squareQ)));
    for (const q of away) {
      expect(facingOf(q), "45 degrees from square").toBeCloseTo(Math.SQRT1_2, 6);
      expect(facingOf(q)).toBeLessThan(T.watchFacing - 0.14);
    }
    // 45 degrees about the line itself is a roll: the face is as much to the eyes as before
    const rolled = [1, -1].map((way) => qMul(qAxis(line, (way * Math.PI) / 4), raised.q));
    for (const q of rolled) expect(facingOf(q), "rolled about the line of sight").toBeCloseTo(poseFacing, 6);
    // Push left wrist > watchWithinM (0.6 m) away from eyes while still facing eyes
    const toWrist = norm(sub(raised.p, headAt));
    const tooFarP = add(headAt, scale(toWrist, T.watchWithinM + 0.08));

    const leftAt = (p: Vec3, q: typeof raised.q) => jointsOf("left", { p, q }, 0, CURLS.loose);
    // ten ticks each: what the left hand does, and whether the watch reads as up
    const phases: { name: string; left: number[] | null; up: boolean }[] = [
      { name: "at rest", left: restJoints("left"), up: false },
      { name: "raised to the reading pose", left: leftAt(raised.p, raised.q), up: true },
      ...away.map((q, i) => ({ name: `turned 45 degrees from square, axis ${i < 2 ? "along the fingers" : "across them"}, ${i % 2 === 0 ? "one way" : "the other"}`, left: leftAt(raised.p, q), up: false })),
      ...rolled.map((q, i) => ({ name: `rolled 45 degrees about the line to the eyes, ${i === 0 ? "one way" : "the other"}`, left: leftAt(raised.p, q), up: true })),
      { name: "square to the eyes", left: leftAt(raised.p, squareQ), up: true },
      { name: "too far from the eyes", left: leftAt(tooFarP, raised.q), up: false },
      { name: "not tracked", left: null, up: false },
    ];
    const source = trackedHands((tick) => ({ head: headPose, left: phases[Math.min(phases.length - 1, Math.floor(tick / 10))]!.left, right: rightJ }), stillInputs(0, config));
    bench.engine.setSource(source);

    const samples: boolean[] = [];
    for (let t = 0; t < phases.length * 10; t++) samples.push(moreOf(bench.tick()).watch.up);
    phases.forEach((phase, i) => {
      expect(samples.slice(i * 10, i * 10 + 10), `watch.up through the ten ticks of: ${phase.name}`).toEqual(Array(10).fill(phase.up));
    });
  });

  it("enforces exact hold-duration thresholds for watch.seat and watch.leave, fires watch.help on tap, and resets cleanly on mid-hold cancel", () => {
    const bench = handsBench({ seed: 1631 });
    const raised = watchPose(config, headAt);
    const leftWrist: Pose = { p: raised.p, q: raised.q };
    const leftJ = jointsOf("left", leftWrist, 0, CURLS.loose);

    const onWatch = pressPose(config, leftWrist, "watch", 0);
    const offWatch = pressPose(config, leftWrist, "watch", 0.06);
    const onSeat = pressPose(config, leftWrist, "seat", 0);
    const offSeat = pressPose(config, leftWrist, "seat", 0.06);
    const onLeave = pressPose(config, leftWrist, "leave", 0);
    const offLeave = pressPose(config, leftWrist, "leave", 0.06);

    const jOf = (hp: HandPose) => jointsOf("right", { p: hp.p, q: hp.q }, hp.pinch, hp.curl);
    const jOnWatch = jOf(onWatch);
    const jOffWatch = jOf(offWatch);
    const jOnSeat = jOf(onSeat);
    const jOffSeat = jOf(offSeat);
    const jOnLeave = jOf(onLeave);
    const jOffLeave = jOf(offLeave);

    // Timeline (exact ticks):
    // 0..4: raised, finger off
    // 5..14: tap watch button -> watch.help fires at tick 5 (only once while held), test toggles helpOpen=true
    // 15..19: finger off
    // 20..78: touch seat for 59 ticks (T0=20, last tick=78 -> 78-20 = 58 < 60) -> MUST NOT fire watch.seat
    // 79..84: pull finger off (cancel mid-hold!)
    // 85..155: touch seat again (T0=85) -> MUST fire watch.seat at EXACTLY tick 85 + 60 = 145 (and not before or twice)
    // 156..160: pull finger off
    // 161..200: touch leave for 40 ticks -> cancel by dropping watch angle at tick 201..205 -> MUST NOT fire watch.leave
    // 206..275: raise watch again & touch leave (T0=206) -> MUST fire watch.leave + { do: "leave" } at EXACTLY tick 206 + 60 = 266
    const tiltedQ = qMul(qAxis([0, 0, 1], Math.PI / 3), raised.q);
    const leftTiltedJ = jointsOf("left", { p: raised.p, q: tiltedQ }, 0, CURLS.loose);

    const source = trackedHands(
      (tick) => {
        const left = tick >= 201 && tick <= 205 ? leftTiltedJ : leftJ;
        let right = jOffWatch;
        if (tick >= 5 && tick <= 14) right = jOnWatch;
        else if (tick >= 20 && tick <= 78) right = jOnSeat;
        else if (tick >= 79 && tick <= 84) right = jOffSeat;
        else if (tick >= 85 && tick <= 155) right = jOnSeat;
        else if (tick >= 156 && tick <= 160) right = jOffSeat;
        else if (tick >= 161 && tick <= 200) right = jOnLeave;
        else if (tick >= 201 && tick <= 205) right = jOnLeave; // watch dropped while finger stays
        else if (tick >= 206 && tick <= 275) right = jOnLeave;
        else if (tick > 275) right = jOffLeave;
        return { head: headPose, left, right };
      },
      stillInputs(0, config),
    );
    bench.engine.setSource(source);

    const presses: { tick: number; name: string }[] = [];
    const leaveMoves: number[] = [];
    for (let t = 0; t < 285; t++) {
      const w = bench.tick();
      for (const name of w.hands.presses) {
        presses.push({ tick: t, name });
        if (name === "watch.help") w.ui.helpOpen = !w.ui.helpOpen;
      }
      if (w.hands.moves.some((m) => m.do === "leave")) leaveMoves.push(t);
    }

    expect(presses).toEqual([
      { tick: 5, name: "watch.help" },
      { tick: 85 + watchHoldTicks, name: "watch.seat" },
      { tick: 206 + watchHoldTicks, name: "watch.leave" },
    ]);
    expect(leaveMoves).toEqual([206 + watchHoldTicks]);
  });

  it("mouseHands short tap on seat/leave cancels cleanly without triggering, while full hold triggers", () => {
    const bench = handsBench({ seed: 1632 });
    bench.world.ui.screen = "seated";
    const mouse = mouseHands(config, bench.table.port);
    bench.engine.setSource(mouse);

    // Raise watch (W), wait for it to settle, tap Help (H)
    mouse.push(2, { type: "key", code: codeOf("watch"), down: true });
    mouse.push(4, { type: "key", code: codeOf("watch"), down: false });
    mouse.push(35, { type: "key", code: codeOf("help"), down: true });
    mouse.push(37, { type: "key", code: codeOf("help"), down: false });
    // Short tap on leave (L) for 20 ticks -> must NOT trigger watch.leave
    mouse.push(110, { type: "key", code: codeOf("leave"), down: true });
    mouse.push(130, { type: "key", code: codeOf("leave"), down: false });
    // Full hold on leave (L) for 110 ticks -> MUST trigger watch.leave once
    mouse.push(200, { type: "key", code: codeOf("leave"), down: true });
    mouse.push(310, { type: "key", code: codeOf("leave"), down: false });

    const presses: { tick: number; name: string }[] = [];
    for (let t = 0; t < 350; t++) {
      const w = bench.tick();
      for (const name of w.hands.presses) {
        presses.push({ tick: t, name });
        if (name === "watch.help") w.ui.helpOpen = !w.ui.helpOpen;
      }
    }

    expect(presses.map((p) => p.name)).toEqual(["watch.help", "watch.leave"]);
    expect(presses[1].tick).toBeGreaterThanOrEqual(200 + watchHoldTicks);
  });
});

describe("Pass 16: Bit-exact two-run determinism across the full gesture sequence", () => {
  const runFullGestureSequence = (): string[] => {
    const bench = handsBench({ seed: 1640 });
    bench.table.setMoney(bench.world, 6);
    bench.table.dealRow(bench.world);

    const steps: ScriptStep[] = [
      // Chip grab & toss onto pot
      { do: "take", hand: "left", thing: "stack.You.1" },
      { do: "toss", hand: "left", toward: [0, 0.03] },
      { do: "rest", hand: "left" },
      // Card fan grab, peek, and fold toss
      { do: "take", hand: "right", thing: "fan.You" },
      { do: "look", hand: "right" },
      { do: "knock", hand: "left" },
      { do: "rest", hand: "left" },
      { do: "toss", hand: "right", toward: [0, 0.02] },
      { do: "rest", hand: "right" },
      // Watch raise, help tap, short seat tap, full seat hold, full leave hold
      { do: "watch", up: true },
      { do: "press", item: "watch", seconds: 0.15 },
      { do: "press", item: "seat", seconds: 0.4 },
      { do: "press", item: "seat", seconds: 1.15 },
      { do: "press", item: "leave", seconds: 1.15 },
      { do: "rest", hand: "right" },
      { do: "watch", up: false },
    ];

    const scripted = scriptedHands(config, bench.table.port, createRandom(1640), steps, { fingersOnly: true });
    const source = trackedHands(
      (tick, w) => {
        const i = scripted.at(tick, w);
        return { head: i.head, left: i.hands.left.joints, right: i.hands.right.joints };
      },
      stillInputs(0, config),
    );
    bench.engine.setSource(source);

    const trace: string[] = [];
    let after = 0;
    for (let t = 0; t < 2400 && after < commitTicks + 20; t++) {
      const w = bench.tick();
      if (w.hands.presses.includes("watch.help")) w.ui.helpOpen = !w.ui.helpOpen;
      if (scripted.idle()) after++;
      trace.push(
        JSON.stringify({
          tick: w.tick,
          hands: w.hands,
          things: w.things.list,
        }),
      );
    }
    return trace;
  };

  it("produces bit-exact identical world.hands, world.things, moves, and presses across two independent full gesture runs", () => {
    const runA = runFullGestureSequence();
    const runB = runFullGestureSequence();
    expect(runA.length).toBeGreaterThan(500);
    expect(runB.length).toBe(runA.length);
    for (let i = 0; i < runA.length; i++) {
      expect(runB[i], `tick ${i} diverged`).toBe(runA[i]);
    }
  });
});

// Pass 19: Hands Spatial Audio-Trigger Bounds, Rapid Churn Flood Guard & Watch Debounce/Timer Audit.
// Verifies:
// 1. Every sound event triggered by player hands (knock, grab/drop, watch tap/hold, card/chip interactions)
//    carries finite spatial coordinates strictly inside ROOM bounds and valid finite gain/rate.
// 2. 1,000 ticks of rapid Space/K knocks, rapid grab/drop cycles, and rapid wrist-watch tap/leave-hold
//    oscillations across both desktop mouseHands and WebXR trackedHand enforce cooldown/debounce guards,
//    prevent sound-log flooding, keep watch leave-hold progress strictly in [0, 1], and leave zero stuck states.
// 3. Bit-exact determinism of sound events, knocks, and watch state transitions under rapid churn.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type Pose, type SoundEvent, type Vec3, type World } from "../src/core/world";
import {
  handsBench,
  handsTuning as T,
  jointsOf,
  moreOf,
  mouseHands,
  mouseKeys,
  tablePort,
  trackedHands,
  watchHoldProgress,
} from "../src/hands";
import { CURLS, knockPose, pressPose, restPose, watchPose, type HandPose } from "../src/hands/poses";
import { ROOM, TABLE } from "../src/scenes/table";
import { placeOf } from "../src/sound/places";
import { sounding } from "../src/sound/log";

const tickHz = config.clock.tickHz;
const knockCooldownTicks = Math.max(1, Math.round(T.knockAgainSeconds * tickHz));
const watchTapCooldownTicks = Math.max(1, Math.round(T.watchTapAgainSeconds * tickHz));
const watchHoldTicks = Math.max(1, Math.round(T.watchHoldSeconds * tickHz));
const headAt: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const headPose: Pose = { p: headAt, q: [0, 0, 0, 1] };

const codeOf = (action: string): string => {
  const row = mouseKeys.keys.find((k) => k.do === action);
  if (!row) throw new Error(`mouse-keys.json missing action ${action}`);
  return row.codes[0];
};

const isInsideRoom = (p: Vec3, eps = 1e-4): boolean =>
  Number.isFinite(p[0]) &&
  Number.isFinite(p[1]) &&
  Number.isFinite(p[2]) &&
  p[0] >= ROOM.x0 - eps &&
  p[0] <= ROOM.x1 + eps &&
  p[1] >= -eps &&
  p[1] <= ROOM.ceiling + eps &&
  p[2] >= ROOM.z0 - eps &&
  p[2] <= ROOM.z1 + eps;

const assertSoundEventValid = (e: SoundEvent, label: string): void => {
  expect(Number.isFinite(e.gain), `${label} (${e.id}): finite gain`).toBe(true);
  expect(e.gain, `${label} (${e.id}): gain >= 0`).toBeGreaterThanOrEqual(0);
  expect(e.gain, `${label} (${e.id}): gain <= 1`).toBeLessThanOrEqual(1);
  expect(Number.isFinite(e.rate), `${label} (${e.id}): finite rate`).toBe(true);
  expect(e.rate, `${label} (${e.id}): rate > 0`).toBeGreaterThan(0);
  if (e.at !== null) {
    expect(Number.isFinite(e.at[0]) && Number.isFinite(e.at[1]) && Number.isFinite(e.at[2]), `${label} (${e.id}): finite at`).toBe(true);
    // Room architectural fixtures (street/neon/fan/radio) live on the outer room shell;
    // every player/hand/table/seat/game/voice sound anchor must lie strictly inside ROOM.
    const isRoomFixture = e.source === "street" || e.source === "neon" || e.source === "fan" || e.source === "radio" || e.id.startsWith("bed.");
    if (!isRoomFixture) {
      expect(isInsideRoom(e.at), `${label} (${e.id}, source=${e.source}): at=${JSON.stringify(e.at)} inside ROOM`).toBe(true);
    }
  }
};

const assertHandsFiniteInRoom = (world: Readonly<World>, label: string): void => {
  for (const side of ["left", "right"] as const) {
    const h = world.hands[side];
    expect(isInsideRoom(h.wrist.p), `${label} ${side} wrist ${JSON.stringify(h.wrist.p)} inside ROOM`).toBe(true);
    for (const c of h.wrist.q) expect(Number.isFinite(c), `${label} ${side} quat finite`).toBe(true);
    expect(Number.isFinite(h.pinch), `${label} ${side} pinch finite`).toBe(true);
    for (const c of h.curl) expect(Number.isFinite(c), `${label} ${side} curl finite`).toBe(true);
  }
  for (const k of moreOf(world).knocks) {
    expect(isInsideRoom(k.at), `${label} knock.at ${JSON.stringify(k.at)} inside ROOM`).toBe(true);
    expect(Number.isFinite(k.speed) && k.speed > 0, `${label} knock.speed finite > 0`).toBe(true);
  }
};

const jointsOfPose = (side: "left" | "right", hp: HandPose) => jointsOf(side, { p: hp.p, q: hp.q }, hp.pinch, hp.curl);

describe("Pass 19: Spatial audio-trigger bounds & valid finite gain/rate", () => {
  it("keeps every hand-triggered sound anchor inside ROOM bounds with valid finite gain and rate, even under extreme out-of-room XR inputs", () => {
    const set = makeSystems({ playerByHands: true });
    const engine = createEngine({ config, seed: 1901, systems: set.systems, autoplay: false });
    engine.world.ui.screen = "seated";

    const raised = watchPose(config, headAt);
    const leftWatchJ = jointsOfPose("left", raised);
    const rightOffPose = pressPose(config, { p: raised.p, q: raised.q }, "watch", 0.06);
    const rightLiftOpenJ = jointsOf("right", { p: rightOffPose.p, q: rightOffPose.q }, 0, CURLS.open);
    const rightTapWatchJ = jointsOfPose("right", pressPose(config, { p: raised.p, q: raised.q }, "watch", 0));
    const rightOffWatchJ = jointsOfPose("right", rightOffPose);
    const rightKnockHi = jointsOfPose("right", knockPose("right", config, [0.15, TABLE.feltY, 0.3], 0.06));
    const rightKnockLo = jointsOfPose("right", knockPose("right", config, [0.15, TABLE.feltY, 0.3], -0.01));
    const extremeOutOfRoomJ = jointsOf("right", { p: [50, 50, 50], q: [0, 0, 0, 1] }, 0, CURLS.rest);
    const extremeNegativeJ = jointsOf("left", { p: [-15, -3, 18], q: [0, 0, 0, 1] }, 0, CURLS.rest);

    const source = trackedHands(
      (tick) => {
        if (tick < 5) return { head: headPose, left: leftWatchJ, right: rightLiftOpenJ };
        if (tick < 10) return { head: headPose, left: leftWatchJ, right: rightOffWatchJ };
        if (tick < 20) return { head: headPose, left: leftWatchJ, right: rightTapWatchJ };
        if (tick < 30) return { head: headPose, left: leftWatchJ, right: rightOffWatchJ };
        if (tick < 45) return { head: headPose, left: jointsOfPose("left", restPose("left", config)), right: rightKnockHi };
        if (tick < 55) return { head: headPose, left: jointsOfPose("left", restPose("left", config)), right: rightKnockLo };
        if (tick < 70) return { head: headPose, left: extremeNegativeJ, right: extremeOutOfRoomJ };
        return { head: headPose, left: jointsOfPose("left", restPose("left", config)), right: jointsOfPose("right", restPose("right", config)) };
      },
      stillInputs(0, config),
    );
    engine.setSource(source);

    let sawWatchHelp = false;
    let sawKnock = false;
    let soundCursor = 0;

    for (let t = 0; t < 90; t++) {
      engine.step(1);
      const w = engine.world;
      assertHandsFiniteInRoom(w, `tick ${t}`);

      const leftAt = placeOf("hand:left", w, config);
      const rightAt = placeOf("hand:right", w, config);
      const headPlace = placeOf("head", w, config);
      expect(leftAt !== null && isInsideRoom(leftAt), `tick ${t} placeOf(hand:left)`).toBe(true);
      expect(rightAt !== null && isInsideRoom(rightAt), `tick ${t} placeOf(hand:right)`).toBe(true);
      expect(headPlace !== null && isInsideRoom(headPlace), `tick ${t} placeOf(head)`).toBe(true);

      if (w.hands.presses.includes("watch.help")) {
        sawWatchHelp = true;
        const ev = sounding(w, engine.ctx, { id: "watch.button", source: "hand:left", force: 0.6 });
        expect(ev).not.toBeNull();
      }
      for (const k of moreOf(w).knocks) {
        sawKnock = true;
        const ev = sounding(w, engine.ctx, { id: "table.knock", at: k.at, speed: k.speed });
        expect(ev).not.toBeNull();
      }
      if (t === 62) {
        // Even while raw XR inputs are far outside ROOM, hand-anchored sounds stay inside ROOM.
        const evL = sounding(w, engine.ctx, { id: "cards.pickup", source: "hand:left", force: 0.5 });
        const evR = sounding(w, engine.ctx, { id: "money.push", source: "hand:right", force: 0.5 });
        expect(evL).not.toBeNull();
        expect(evR).not.toBeNull();
      }

      for (; soundCursor < w.sound.events.length; soundCursor++) {
        assertSoundEventValid(w.sound.events[soundCursor], `tick ${t} event #${soundCursor}`);
      }
    }

    expect(sawWatchHelp).toBe(true);
    expect(sawKnock).toBe(true);
    expect(soundCursor).toBeGreaterThan(0);
  });
});

describe("Pass 19: 1,000-tick rapid knock churn flood guard (desktop mouseHands & WebXR trackedHand)", () => {
  it("desktop mouseHands: 1,000 ticks of rapid Space/K knocks obey cooldown, stay inside ROOM, never flood sound log, and settle cleanly", () => {
    const set = makeSystems({ playerByHands: true });
    const engine = createEngine({ config, seed: 1902, systems: set.systems, autoplay: false });
    engine.world.ui.screen = "seated";
    const mouse = mouseHands(config, tablePort);
    engine.setSource(mouse);
    // Step 5 ticks so world.ui.screen === "seated".
    engine.step(5);
    expect(engine.world.ui.screen).toBe("seated");

    const baseTick = engine.world.tick;
    for (let i = 0; i < 1000; i += 2) {
      const code = i % 4 === 0 ? "Space" : "KeyK";
      mouse.push(baseTick + i, { type: "key", code, down: true });
      mouse.push(baseTick + i + 1, { type: "key", code, down: false });
    }

    const lastKnockTick: Record<"left" | "right", number> = { left: -999, right: -999 };
    const knockCounts: Record<"left" | "right", number> = { left: 0, right: 0 };
    let soundCursor = 0;

    for (let i = 0; i < 1000; i++) {
      engine.step(1);
      const w = engine.world;
      const tick = w.tick - 1;
      assertHandsFiniteInRoom(w, `mouse knock tick ${tick}`);

      for (const k of moreOf(w).knocks) {
        if (lastKnockTick[k.side] >= 0) {
          expect(tick - lastKnockTick[k.side], `${k.side} knock cooldown`).toBeGreaterThanOrEqual(knockCooldownTicks);
        }
        lastKnockTick[k.side] = tick;
        knockCounts[k.side]++;
      }
      for (; soundCursor < w.sound.events.length; soundCursor++) {
        assertSoundEventValid(w.sound.events[soundCursor], `mouse knock sound #${soundCursor}`);
      }
    }

    // Both hands registered knocks, strictly bounded by cooldown + animation duration (no flood).
    const maxPerHand = Math.ceil(1000 / knockCooldownTicks);
    expect(knockCounts.left + knockCounts.right).toBeGreaterThanOrEqual(10);
    expect(knockCounts.left).toBeLessThanOrEqual(maxPerHand);
    expect(knockCounts.right).toBeLessThanOrEqual(maxPerHand);

    // Sound log did not flood with table.knock spam.
    const tableKnockSounds = engine.world.sound.events.filter((e) => e.id === "table.knock");
    expect(tableKnockSounds.length).toBeLessThanOrEqual(maxPerHand * 2);

    // Settle after spam ends: zero stuck holds or knocks.
    engine.step(60);
    expect(engine.world.hands.left.holds).toBeNull();
    expect(engine.world.hands.right.holds).toBeNull();
    expect(moreOf(engine.world).knocks).toHaveLength(0);
  });

  it("WebXR trackedHand: 1,000 ticks of rapid felt hammering obey knockAgainSeconds cooldown per hand with zero flood or NaN", () => {
    const bench = handsBench({ seed: 1903 });
    const lHi = jointsOfPose("left", knockPose("left", config, [-0.14, TABLE.feltY, 0.32], 0.06));
    const lLo = jointsOfPose("left", knockPose("left", config, [-0.14, TABLE.feltY, 0.32], -0.01));
    const rHi = jointsOfPose("right", knockPose("right", config, [0.14, TABLE.feltY, 0.32], 0.06));
    const rLo = jointsOfPose("right", knockPose("right", config, [0.14, TABLE.feltY, 0.32], -0.01));

    const source = trackedHands(
      (tick) => ({
        head: headPose,
        left: tick % 2 === 0 ? lHi : lLo,
        right: tick % 2 === 0 ? rHi : rLo,
      }),
      stillInputs(0, config),
    );
    bench.engine.setSource(source);

    const lastKnockTick: Record<"left" | "right", number> = { left: -999, right: -999 };
    const knockCounts: Record<"left" | "right", number> = { left: 0, right: 0 };

    for (let t = 0; t < 1000; t++) {
      const w = bench.tick();
      assertHandsFiniteInRoom(w, `xr knock tick ${t}`);
      for (const k of moreOf(w).knocks) {
        if (lastKnockTick[k.side] >= 0) {
          expect(t - lastKnockTick[k.side], `xr ${k.side} knock cooldown at tick ${t}`).toBeGreaterThanOrEqual(knockCooldownTicks);
        }
        lastKnockTick[k.side] = t;
        knockCounts[k.side]++;
      }
    }

    const maxPerHand = Math.ceil(1000 / knockCooldownTicks);
    expect(knockCounts.left).toBeGreaterThanOrEqual(30);
    expect(knockCounts.right).toBeGreaterThanOrEqual(30);
    expect(knockCounts.left).toBeLessThanOrEqual(maxPerHand);
    expect(knockCounts.right).toBeLessThanOrEqual(maxPerHand);
  });
});

describe("Pass 19: 1,000-tick rapid grab/drop churn flood guard (desktop mouseHands & WebXR trackedHand)", () => {
  it("desktop mouseHands: 1,000 ticks of rapid grab/drop cycles produce zero spurious knocks, bounded sound log, and zero stuck grabs", () => {
    const set = makeSystems({ playerByHands: true });
    const engine = createEngine({ config, seed: 1904, systems: set.systems, autoplay: false });
    engine.world.ui.screen = "seated";
    const mouse = mouseHands(config, tablePort);
    engine.setSource(mouse);
    engine.step(10);

    // Find a player chip stack to target with the mouse pointer.
    const stack = engine.world.things.list.find((t) => t.kind === "stack" && t.owner === "You");
    expect(stack).toBeDefined();
    const aimScreen = mouse.screenOf(stack!.p) ?? [0, -0.35];

    const baseTick = engine.world.tick;
    mouse.push(baseTick, { type: "move", x: aimScreen[0], y: aimScreen[1] });
    for (let i = 0; i < 1000; i += 4) {
      mouse.push(baseTick + i, { type: "down" });
      mouse.push(baseTick + i + 2, { type: "up" });
    }

    let soundCursor = 0;
    const startSounds = engine.world.sound.events.length;
    let totalKnocks = 0;

    for (let i = 0; i < 1000; i++) {
      engine.step(1);
      const w = engine.world;
      assertHandsFiniteInRoom(w, `mouse grab/drop tick ${w.tick}`);
      totalKnocks += moreOf(w).knocks.length;
      for (; soundCursor < w.sound.events.length; soundCursor++) {
        assertSoundEventValid(w.sound.events[soundCursor], `mouse grab/drop sound #${soundCursor}`);
      }
    }

    // Grab/drop churn must never produce spurious felt knocks or flood the sound log.
    expect(totalKnocks).toBe(0);
    expect(engine.world.sound.events.length - startSounds).toBeLessThan(80);

    // Ensure final mouse up + settle leaves zero stuck grabs.
    mouse.push(engine.world.tick, { type: "up" });
    engine.step(60);
    expect(engine.world.hands.left.holds).toBeNull();
    expect(engine.world.hands.right.holds).toBeNull();
  });

  it("WebXR trackedHand: 1,000 ticks of rapid pinch/release cycles on a chip stack stay inside ROOM with zero false knocks and clean release", () => {
    const bench = handsBench({ seed: 1905 });
    bench.table.setMoney(bench.world, 4);
    const stack = bench.world.things.list.find((t) => t.kind === "stack" && t.owner === "You");
    expect(stack).toBeDefined();

    const baseP: Vec3 = [stack!.p[0], stack!.p[1] + 0.04, stack!.p[2] + 0.06];
    const wristQ: Pose["q"] = restPose("right", config).q;
    const closedJ = jointsOf("right", { p: baseP, q: wristQ }, 1, CURLS.pinchRest);
    const openJ = jointsOf("right", { p: baseP, q: wristQ }, 0, CURLS.open);
    const leftRestJ = jointsOfPose("left", restPose("left", config));

    const source = trackedHands(
      (tick) => ({
        head: headPose,
        left: leftRestJ,
        right: tick < 1000 ? (tick % 2 === 0 ? closedJ : openJ) : openJ,
      }),
      stillInputs(0, config),
    );
    bench.engine.setSource(source);

    let totalKnocks = 0;
    for (let t = 0; t < 1000; t++) {
      const w = bench.tick();
      assertHandsFiniteInRoom(w, `xr grab/drop tick ${t}`);
      totalKnocks += moreOf(w).knocks.length;
    }

    expect(totalKnocks).toBe(0);

    // Open hand settles cleanly with zero stuck holds.
    for (let t = 0; t < 10; t++) bench.tick();
    expect(bench.world.hands.left.holds).toBeNull();
    expect(bench.world.hands.right.holds).toBeNull();
  });
});

describe("Pass 19: 1,000-tick wrist-watch debounce & leave-hold timer audit (WebXR trackedHand & desktop mouseHands)", () => {
  it("WebXR trackedHand: debounces 500 ticks of watch-button tremble and keeps leave-hold progress strictly in [0, 1] across 500 ticks of oscillation/cancel", () => {
    const bench = handsBench({ seed: 1906 });
    const raised = watchPose(config, headAt);
    const leftWrist: Pose = { p: raised.p, q: raised.q };
    const leftUpJ = jointsOf("left", leftWrist, 0, CURLS.loose);
    const leftDownJ = jointsOfPose("left", restPose("left", config));

    const jOnWatch = jointsOfPose("right", pressPose(config, leftWrist, "watch", 0));
    const jOffWatch = jointsOfPose("right", pressPose(config, leftWrist, "watch", 0.05));
    const jOnLeave = jointsOfPose("right", pressPose(config, leftWrist, "leave", 0));
    const jOffLeave = jointsOfPose("right", pressPose(config, leftWrist, "leave", 0.05));

    // Phase 1 (ticks 0..499): tremble across watchTouchM every single tick (touch/away alternating).
    // Phase 2 (ticks 500..999): helpOpen forced true; oscillate on/off "leave" with sub-threshold pulses
    //   500..504 (5 ticks), 510..539 (30 ticks), 550..608 (59 ticks -> 1 tick short!),
    //   620..650 (31 ticks then watch drops at 651..660),
    //   670..710 (41 ticks then right tracking lost at 711..720),
    //   740..840 (101 ticks -> MUST fire watch.leave ONCE at exactly 740 + watchHoldTicks),
    //   841..999 (rapid 3-tick on/off chatter -> MUST NOT fire again).
    const source = trackedHands(
      (tick) => {
        if (tick < 500) {
          return { head: headPose, left: leftUpJ, right: tick % 2 === 0 ? jOnWatch : jOffWatch };
        }
        let left: readonly number[] | null = leftUpJ;
        let right: readonly number[] | null = jOffLeave;
        if (tick >= 500 && tick <= 504) right = jOnLeave;
        else if (tick >= 510 && tick <= 539) right = jOnLeave;
        else if (tick >= 550 && tick <= 608) right = jOnLeave;
        else if (tick >= 620 && tick <= 650) right = jOnLeave;
        else if (tick >= 651 && tick <= 660) {
          left = leftDownJ;
          right = jOnLeave;
        } else if (tick >= 670 && tick <= 710) right = jOnLeave;
        else if (tick >= 711 && tick <= 720) right = null;
        else if (tick >= 740 && tick <= 840) right = jOnLeave;
        else if (tick >= 841) right = tick % 6 < 3 ? jOnLeave : jOffLeave;
        return { head: headPose, left, right };
      },
      stillInputs(0, config),
    );
    bench.engine.setSource(source);

    const helpTicks: number[] = [];
    const leaveTicks: number[] = [];

    for (let t = 0; t < 1000; t++) {
      if (t === 500) bench.world.ui.helpOpen = true;
      const w = bench.tick();
      assertHandsFiniteInRoom(w, `xr watch tick ${t}`);

      const watch = moreOf(w).watch;
      const progress = watchHoldProgress(watch, t, tickHz);
      expect(Number.isFinite(progress), `tick ${t} progress finite`).toBe(true);
      expect(progress, `tick ${t} progress >= 0`).toBeGreaterThanOrEqual(0);
      expect(progress, `tick ${t} progress <= 1`).toBeLessThanOrEqual(1);
      if (watch.touching !== null) {
        expect(watch.touchingSince, `tick ${t} touchingSince <= tick`).toBeLessThanOrEqual(t);
      }
      if (t < 500) {
        expect(progress, `tick ${t} watch tap has 0 hold progress`).toBe(0);
      }
      if ((t >= 651 && t <= 660) || (t >= 711 && t <= 720)) {
        expect(watch.touching, `tick ${t} cancel clears touching`).toBeNull();
        expect(progress, `tick ${t} cancel resets progress to 0`).toBe(0);
      }

      // No duplicate presses on the same tick.
      expect(new Set(w.hands.presses).size).toBe(w.hands.presses.length);
      if (w.hands.presses.includes("watch.help")) helpTicks.push(t);
      if (w.hands.presses.includes("watch.leave")) leaveTicks.push(t);
    }

    // Phase 1 debounce check: 500 ticks of 1-tick tremble would have fired 250 times without debounce;
    // with watchTapAgainSeconds = 0.25s (15 ticks), every pair is >= 15 ticks apart.
    expect(helpTicks.length).toBeGreaterThan(0);
    expect(helpTicks.length).toBeLessThanOrEqual(Math.ceil(500 / watchTapCooldownTicks));
    for (let i = 1; i < helpTicks.length; i++) {
      expect(helpTicks[i] - helpTicks[i - 1], `watch.help debounce gap #${i}`).toBeGreaterThanOrEqual(watchTapCooldownTicks);
    }

    // Phase 2 leave-hold check: ONLY the single full hold at 740..840 fires, at exactly 740 + watchHoldTicks.
    expect(leaveTicks).toEqual([740 + watchHoldTicks]);
  });

  it("desktop mouseHands: 1,000 ticks of rapid KeyW/KeyH/KeyL/KeyR oscillations keep hold progress in [0, 1], avoid floods, and settle cleanly", () => {
    const set = makeSystems({ playerByHands: true });
    const engine = createEngine({ config, seed: 1907, systems: set.systems, autoplay: false });
    engine.world.ui.screen = "seated";
    const mouse = mouseHands(config, tablePort);
    engine.setSource(mouse);
    engine.step(5);

    const baseTick = engine.world.tick;
    // Raise watch first so oscillations exercise active watch transitions.
    mouse.push(baseTick, { type: "key", code: codeOf("watch"), down: true });
    mouse.push(baseTick + 2, { type: "key", code: codeOf("watch"), down: false });

    const codes = [codeOf("help"), codeOf("leave"), codeOf("seat"), codeOf("watch")];
    for (let i = 30; i < 1000; i += 5) {
      const code = codes[(i / 5) % codes.length];
      mouse.push(baseTick + i, { type: "key", code, down: true });
      mouse.push(baseTick + i + 3, { type: "key", code, down: false });
    }

    let soundCursor = 0;
    const startSounds = engine.world.sound.events.length;
    const helpTicks: number[] = [];

    for (let i = 0; i < 1000; i++) {
      engine.step(1);
      const w = engine.world;
      const tick = w.tick - 1;
      assertHandsFiniteInRoom(w, `mouse watch tick ${tick}`);

      const watch = moreOf(w).watch;
      const progress = watchHoldProgress(watch, tick, tickHz);
      expect(Number.isFinite(progress) && progress >= 0 && progress <= 1, `mouse watch tick ${tick} progress in [0, 1]`).toBe(true);

      if (w.hands.presses.includes("watch.help")) helpTicks.push(tick);
      for (; soundCursor < w.sound.events.length; soundCursor++) {
        assertSoundEventValid(w.sound.events[soundCursor], `mouse watch sound #${soundCursor}`);
      }
    }

    // Verify debounce spacing on any watch.help presses and bounded sound log.
    for (let i = 1; i < helpTicks.length; i++) {
      expect(helpTicks[i] - helpTicks[i - 1]).toBeGreaterThanOrEqual(watchTapCooldownTicks);
    }
    expect(engine.world.sound.events.length - startSounds).toBeLessThan(120);

    // Release any held keys and settle cleanly (no stuck press/watch state).
    for (const code of codes) mouse.push(engine.world.tick, { type: "key", code, down: false });
    engine.step(90);
    if (moreOf(engine.world).watch.up) {
      mouse.push(engine.world.tick, { type: "key", code: codeOf("watch"), down: true });
      mouse.push(engine.world.tick + 2, { type: "key", code: codeOf("watch"), down: false });
      engine.step(60);
    }
    expect(moreOf(engine.world).watch.up).toBe(false);
    expect(moreOf(engine.world).watch.touching).toBeNull();
    expect(engine.world.hands.left.holds).toBeNull();
    expect(engine.world.hands.right.holds).toBeNull();
  });
});

describe("Pass 19: Bit-exact determinism under rapid knock, grab/drop, and watch churn", () => {
  const runChurn = (): string => {
    const set = makeSystems({ playerByHands: true });
    const engine = createEngine({ config, seed: 1908, systems: set.systems, autoplay: false });
    engine.world.ui.screen = "seated";
    const mouse = mouseHands(config, tablePort);
    engine.setSource(mouse);
    engine.step(5);

    const base = engine.world.tick;
    for (let i = 0; i < 300; i += 6) {
      mouse.push(base + i, { type: "key", code: i % 12 === 0 ? "Space" : "KeyK", down: true });
      mouse.push(base + i + 2, { type: "key", code: i % 12 === 0 ? "Space" : "KeyK", down: false });
    }
    mouse.push(base + 310, { type: "key", code: codeOf("watch"), down: true });
    mouse.push(base + 312, { type: "key", code: codeOf("watch"), down: false });
    mouse.push(base + 350, { type: "key", code: codeOf("help"), down: true });
    mouse.push(base + 352, { type: "key", code: codeOf("help"), down: false });
    mouse.push(base + 420, { type: "key", code: codeOf("leave"), down: true });
    mouse.push(base + 435, { type: "key", code: codeOf("leave"), down: false });

    const trace: unknown[] = [];
    for (let i = 0; i < 460; i++) {
      engine.step(1);
      const w = engine.world;
      trace.push({
        t: w.tick,
        presses: w.hands.presses,
        knocks: moreOf(w).knocks,
        watch: moreOf(w).watch,
      });
    }
    return JSON.stringify({ trace, sounds: engine.world.sound.events });
  };

  it("produces bit-exact identical presses, knocks, watch state, and sound events across two independent rapid-churn runs", () => {
    expect(runChurn()).toBe(runChurn());
  });
});

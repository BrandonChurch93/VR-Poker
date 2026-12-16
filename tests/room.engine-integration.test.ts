// Room Pass 16 Multi-Night Full-Engine Room Integration & Determinism Audit:
// - End-to-end 2-night playthrough through the real createEngine / makeSystems stack
//   (room alongside table, hands, moves, game, men, talk, sound, ui)
// - Room state finiteness & range invariants across lamp, neon, beads, fan, radio across both nights
// - Room interactions (lamp pull-chain off/on, lamp knock, bead stir, fan toggle, radio mute/unmute/track change)
//   propagating cleanly into engine events and sound logs without throwing or poisoning other systems
// - night_started rollover cleanly resetting transient room motion and sound cooldowns
// - Bit-exact 2-night determinism across two independent runs with the same seed
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { createEngine, stillSource } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { GameEvent } from "../src/game/events";
import type { InputSource, Inputs, RoomSlice, SoundEvent, World } from "../src/core/world";
import {
  PRESS,
  SOUND,
  bedGain,
  fanTurnTicks,
  lampPlaces,
  lampState,
  stepRoom,
  ticksOf,
  timing,
} from "../src/scenes/room";
import { norm, qNorm, sub } from "../src/hands/math";
import { neonAt } from "../src/scenes/room/room";
import { createBench } from "../src/talk/bench";
import { RADIO_KEY, STATIC_KEY } from "../src/sound/system";

const LONG = 120_000;
vi.setConfig({ testTimeout: LONG });

const TAU = Math.PI * 2;
const RADIO_IDS = new Set(config.music.radio.map((p) => p.id));

const scriptedPressSource = (schedule: ReadonlyMap<number, readonly string[]>): InputSource => {
  const base = stillSource(config);
  return {
    name: "scripted",
    at(tick: number, world: Readonly<World>): Inputs {
      const input = base.at(tick, world);
      const presses = schedule.get(tick);
      if (!presses || presses.length === 0) return input;
      return { ...input, presses: [...input.presses, ...presses] };
    },
  };
};

const assertRoomInvariants = (room: RoomSlice, hz: number, label: string, allowInfiniteNextAt = false): void => {
  const turnTicks = fanTurnTicks(hz);

  // Lamp
  const l = room.lamp;
  expect(typeof l.on, `${label}: lamp.on`).toBe("boolean");
  expect(Number.isFinite(l.level), `${label}: lamp.level finite`).toBe(true);
  expect(l.level, `${label}: lamp.level >= 0`).toBeGreaterThanOrEqual(0);
  expect(l.level, `${label}: lamp.level <= 1`).toBeLessThanOrEqual(1);
  expect(Number.isFinite(l.swing), `${label}: lamp.swing finite`).toBe(true);
  expect(Number.isFinite(l.swingSpeed), `${label}: lamp.swingSpeed finite`).toBe(true);
  expect(Number.isFinite(l.swingZ), `${label}: lamp.swingZ finite`).toBe(true);
  expect(Number.isFinite(l.swingZSpeed), `${label}: lamp.swingZSpeed finite`).toBe(true);
  expect(Math.abs(l.swing), `${label}: lamp.swing <= maxSwing`).toBeLessThanOrEqual(timing.lamp.maxSwing + 1e-9);
  expect(Math.abs(l.swingZ), `${label}: lamp.swingZ <= maxSwing`).toBeLessThanOrEqual(timing.lamp.maxSwing + 1e-9);
  expect(Number.isFinite(l.chainPull), `${label}: lamp.chainPull finite`).toBe(true);
  expect(l.chainPull, `${label}: lamp.chainPull >= 0`).toBeGreaterThanOrEqual(0);
  expect(l.chainPull, `${label}: lamp.chainPull <= maxPullM`).toBeLessThanOrEqual(timing.lamp.maxPullM + 1e-9);
  expect(Number.isFinite(l.chainGrabY), `${label}: lamp.chainGrabY finite`).toBe(true);
  expect(Number.isInteger(l.pulls) && l.pulls >= 0, `${label}: lamp.pulls non-negative int`).toBe(true);
  expect(Number.isFinite(l.changedAt), `${label}: lamp.changedAt finite`).toBe(true);

  // Fan
  const f = room.fan;
  expect(typeof f.on, `${label}: fan.on`).toBe("boolean");
  expect(Number.isFinite(f.angle), `${label}: fan.angle finite`).toBe(true);
  expect(f.angle, `${label}: fan.angle >= 0`).toBeGreaterThanOrEqual(0);
  expect(f.angle, `${label}: fan.angle < 2pi`).toBeLessThan(TAU + 1e-9);
  expect(Number.isFinite(f.speed) && f.speed >= 0, `${label}: fan.speed finite >= 0`).toBe(true);
  expect(Number.isInteger(f.phase) && f.phase >= 0 && f.phase < turnTicks, `${label}: fan.phase in [0, turnTicks)`).toBe(true);
  expect(Number.isInteger(f.turns) && f.turns >= 0, `${label}: fan.turns non-negative int`).toBe(true);

  // Beads
  const b = room.beads;
  expect(Number.isFinite(b.swing), `${label}: beads.swing finite`).toBe(true);
  expect(Number.isFinite(b.swingSpeed), `${label}: beads.swingSpeed finite`).toBe(true);
  expect(Math.abs(b.swing), `${label}: beads.swing <= maxSwing`).toBeLessThanOrEqual(timing.beads.maxSwing + 1e-9);
  expect(Number.isFinite(b.nextStirAt), `${label}: beads.nextStirAt finite`).toBe(true);

  // Neon
  const n = room.neon;
  expect(typeof n.on, `${label}: neon.on`).toBe("boolean");
  expect(Number.isFinite(n.level), `${label}: neon.level finite`).toBe(true);
  expect(n.level, `${label}: neon.level >= 0`).toBeGreaterThanOrEqual(0);
  expect(n.level, `${label}: neon.level <= 1`).toBeLessThanOrEqual(1);
  expect(Number.isFinite(n.flickerFrom), `${label}: neon.flickerFrom finite`).toBe(true);
  expect(Number.isFinite(n.flickerUntil), `${label}: neon.flickerUntil finite`).toBe(true);
  expect(Number.isFinite(n.nextFlickerAt), `${label}: neon.nextFlickerAt finite`).toBe(true);

  // Radio
  const r = room.radio;
  const q = room.radioQueue;
  if (r.pieceId !== null) {
    expect(RADIO_IDS.has(r.pieceId), `${label}: radio.pieceId valid (${r.pieceId})`).toBe(true);
  }
  expect(Number.isFinite(r.since), `${label}: radio.since finite`).toBe(true);
  expect(q.order.length, `${label}: radioQueue.order non-empty`).toBe(config.music.radio.length);
  for (const id of q.order) {
    expect(RADIO_IDS.has(id), `${label}: radioQueue.order id valid (${id})`).toBe(true);
  }
  expect(Number.isInteger(q.index) && q.index >= -1 && q.index < q.order.length, `${label}: radioQueue.index valid`).toBe(true);
  expect(Number.isFinite(q.offsetTicks) && q.offsetTicks >= 0, `${label}: radioQueue.offsetTicks finite >= 0`).toBe(true);
  expect(Number.isFinite(q.endsAt), `${label}: radioQueue.endsAt finite`).toBe(true);
  if (allowInfiniteNextAt) {
    expect(!Number.isNaN(q.nextAt), `${label}: radioQueue.nextAt not NaN`).toBe(true);
  } else {
    expect(Number.isFinite(q.nextAt), `${label}: radioQueue.nextAt finite`).toBe(true);
  }

  // Hands memory
  for (const side of ["left", "right"] as const) {
    for (const c of room.handsWas[side]) {
      expect(Number.isFinite(c), `${label}: handsWas.${side} finite`).toBe(true);
    }
  }
};

const assertSoundLogValid = (events: readonly SoundEvent[], label: string): void => {
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    if (i > 0) {
      expect(e.tick, `${label}: sound event ${i} monotonic tick`).toBeGreaterThanOrEqual(events[i - 1].tick);
    }
    expect(Number.isFinite(e.gain), `${label}: sound[${i}](${e.id}).gain finite`).toBe(true);
    expect(e.gain, `${label}: sound[${i}](${e.id}).gain >= 0`).toBeGreaterThanOrEqual(0);
    expect(Number.isFinite(e.rate) && e.rate > 0, `${label}: sound[${i}](${e.id}).rate > 0`).toBe(true);
    expect(Number.isFinite(e.offsetTicks) && e.offsetTicks >= 0, `${label}: sound[${i}](${e.id}).offsetTicks >= 0`).toBe(true);
    expect(Number.isFinite(e.fadeTicks) && e.fadeTicks >= 0, `${label}: sound[${i}](${e.id}).fadeTicks >= 0`).toBe(true);
    if (e.at !== null) {
      for (const coord of e.at) {
        expect(Number.isFinite(coord), `${label}: sound[${i}](${e.id}).at finite`).toBe(true);
      }
    }
  }
};

const runSingleNight = (opts: {
  seed: number;
  memory?: World["talk"]["memory"];
  schedule: ReadonlyMap<number, readonly string[]>;
  minHands?: number;
  maxTicks?: number;
}) => {
  const set = makeSystems();
  const engine = createEngine({
    seed: opts.seed,
    mode: "capture",
    preset: opts.memory && opts.memory.nightsPlayed > 0 ? "night.later" : "night.first",
    config,
    systems: set.systems,
    autoplay: true,
    source: scriptedPressSource(opts.schedule),
    before: opts.memory
      ? (w) => {
          w.talk.memory = structuredClone(opts.memory!);
        }
      : undefined,
  });

  const hz = engine.ctx.clock.tickHz;
  const maxTicks = opts.maxTicks ?? 18_000;
  const minHands = opts.minHands ?? 2;
  const gameEvents: GameEvent[] = [];
  let handsEnded = 0;

  assertRoomInvariants(engine.world.room, hz, `seed=${opts.seed}:init`);

  while (engine.world.tick < maxTicks && !engine.world.game.over) {
    engine.step(1);
    for (const e of engine.world.game.happenings) {
      gameEvents.push(e);
      if (e.kind === "hand_ended") handsEnded += 1;
    }
    if (engine.world.tick % 60 === 0 || engine.world.tick <= 10) {
      assertRoomInvariants(engine.world.room, hz, `seed=${opts.seed}:tick=${engine.world.tick}`);
    }
    if (handsEnded >= minHands && engine.world.tick >= 2400) break;
  }

  assertRoomInvariants(engine.world.room, hz, `seed=${opts.seed}:end`);
  assertSoundLogValid(engine.world.sound.events, `seed=${opts.seed}`);

  return { engine, set, gameEvents, handsEnded };
};

const pokerSequenceWithoutTicks = (events: readonly GameEvent[]) =>
  events
    .filter((e) => e.kind !== "thing_done" && e.kind !== "line_said")
    .map(({ tick: _tick, ...rest }) => rest);

const lampThingEvents = (events: readonly GameEvent[]) =>
  events
    .filter((e): e is Extract<GameEvent, { kind: "thing_done" }> => e.kind === "thing_done")
    .map((e) => `${e.name}@${e.happenedTick}`);

const lampTalkMoments = (events: readonly GameEvent[]) =>
  [...new Set(
    events
      .filter((e): e is Extract<GameEvent, { kind: "line_said" }> =>
        e.kind === "line_said" && typeof e.line.momentId === "string" && /^(C8|E5)\./.test(e.line.momentId))
      .map((e) => e.line.momentId as string),
  )];

describe("room Pass 16: multi-night full-engine integration & determinism audit", () => {
  it("runs a 2-night playthrough through createEngine / makeSystems with finite bounded room state and healthy cross-system rollover", () => {
    const night1Schedule = new Map<number, readonly string[]>([
      [60, [PRESS.chain]], // lamp off
      [120, [PRESS.knock]], // knock shade
      [180, [PRESS.beads]], // stir beads
      [300, [PRESS.chain]], // lamp back on
      [900, [PRESS.knock, PRESS.beads]],
    ]);
    const night2Schedule = new Map<number, readonly string[]>([
      [90, [PRESS.beads]],
      [150, [PRESS.chain]], // lamp off
      [210, [PRESS.knock]],
      [420, [PRESS.chain]], // lamp back on
    ]);

    // Night 1
    const n1 = runSingleNight({ seed: 2, schedule: night1Schedule, minHands: 2, maxTicks: 18_000 });
    const n1Baseline = runSingleNight({ seed: 2, schedule: new Map(), minHands: 2, maxTicks: 18_000 });
    const n1Start = n1.gameEvents.find((e) => e.kind === "night_started");
    expect(n1Start, "Night 1 emitted night_started").toBeDefined();
    if (n1Start?.kind === "night_started") {
      expect(n1Start.nightNumber).toBe(1);
    }
    expect(n1.handsEnded).toBeGreaterThanOrEqual(2);
    // Lamp pulls intentionally emit lamp.out/lamp.on thing_done events and C8 talk lines
    // (which shift subsequent talk-paced ticks), while leaving the entire poker event sequence identical.
    // On Night 1 (lamp.out@60, lamp.on@300), the intro holds the floor past tick 300, so lamp.on
    // expires pending dark-only C8.m01 cleanly and only C8.m02 plays once the floor opens.
    expect(lampThingEvents(n1.gameEvents), "Night 1 emits lamp.out and lamp.on at the pull ticks").toEqual([
      "lamp.out@60",
      "lamp.on@300",
    ]);
    expect(lampTalkMoments(n1.gameEvents), "Night 1 expires pending C8.m01 on lamp.on and plays C8.m02").toEqual([
      "C8.m02",
    ]);
    expect(
      JSON.stringify(pokerSequenceWithoutTicks(n1.gameEvents)),
      "Night 1 room interactions do not alter the poker event sequence",
    ).toBe(JSON.stringify(pokerSequenceWithoutTicks(n1Baseline.gameEvents)));
    expect(n1.engine.world.things.list.filter((t) => t.kind === "card").length).toBeGreaterThanOrEqual(52);
    expect(n1.engine.world.talk.said).toBeGreaterThan(0);
    expect(n1.engine.world.room.lamp.pulls).toBe(2);
    expect(n1.engine.world.room.lamp.on).toBe(true);
    expect(n1.engine.world.room.fan.turns).toBeGreaterThan(0);
    expect(n1.engine.world.room.radio.pieceId === null || RADIO_IDS.has(n1.engine.world.room.radio.pieceId)).toBe(true);

    // Rollover memory into Night 2
    const carryoverMemory = {
      ...structuredClone(n1.engine.world.talk.memory),
      nightsPlayed: Math.max(1, n1.engine.world.talk.memory.nightsPlayed),
    };

    const n2 = runSingleNight({
      seed: 3,
      memory: carryoverMemory,
      schedule: night2Schedule,
      minHands: 2,
      maxTicks: 18_000,
    });
    const n2Baseline = runSingleNight({
      seed: 3,
      memory: carryoverMemory,
      schedule: new Map(),
      minHands: 2,
      maxTicks: 18_000,
    });
    const n2Start = n2.gameEvents.find((e) => e.kind === "night_started");
    expect(n2Start, "Night 2 emitted night_started").toBeDefined();
    if (n2Start?.kind === "night_started") {
      expect(n2Start.nightNumber).toBe(carryoverMemory.nightsPlayed + 1);
    }
    expect(n2.handsEnded).toBeGreaterThanOrEqual(2);
    expect(lampThingEvents(n2.gameEvents), "Night 2 emits lamp.out and lamp.on at the pull ticks").toEqual([
      "lamp.out@150",
      "lamp.on@420",
    ]);
    expect(lampTalkMoments(n2.gameEvents), "Night 2 fires C8.m01 and C8.m02 lamp talk moments").toEqual([
      "C8.m01",
      "C8.m02",
    ]);
    expect(
      JSON.stringify(pokerSequenceWithoutTicks(n2.gameEvents)),
      "Night 2 room interactions do not alter the poker event sequence",
    ).toBe(JSON.stringify(pokerSequenceWithoutTicks(n2Baseline.gameEvents)));
    expect(n2.engine.world.things.list.filter((t) => t.kind === "card").length).toBeGreaterThanOrEqual(52);
    expect(n2.engine.world.talk.said).toBeGreaterThan(0);
    expect(n2.engine.world.room.lamp.pulls).toBe(2);
    expect(n2.engine.world.room.lamp.on).toBe(true);
    expect(n2.engine.world.room.fan.turns).toBeGreaterThan(0);
  });

  it("drives chain approach (lamp.reach / E5.m02), blackout (C8.m01 / C8.m03), and relight (C8.m02) cleanly on a second night across restart", () => {
    // Night 1: blackout + relight so carryoverMemory has already seen C8.m01/C8.m02
    const n1 = runSingleNight({
      seed: 2,
      schedule: new Map<number, readonly string[]>([
        [60, [PRESS.chain]],
        [300, [PRESS.chain]],
      ]),
      minHands: 1,
      maxTicks: 5_000,
    });
    const carryoverMemory = {
      ...structuredClone(n1.engine.world.talk.memory),
      nightsPlayed: Math.max(1, n1.engine.world.talk.memory.nightsPlayed),
    };

    // Night 2 across restart:
    // - ticks 40..50: hand approaches chain BEFORE Night 2's first blackout -> lamp.reach, no premature E5.m02
    // - tick 150: blackout #1 -> lamp.out, level decays to 0, C8.m01
    // - tick 420: relight #1 -> lamp.on, level ramps to 1, C8.m02
    // - ticks 1100..1120: hand approaches chain AFTER Night 2's blackout -> lamp.reach, E5.m02
    // - tick 1500: blackout #2 -> lamp.out, level decays to 0, C8.m03
    // - tick 1800: relight #2 -> lamp.on, level ramps to 1
    const still = stillSource(config);
    const set = makeSystems();
    const n2 = createEngine({
      seed: 3,
      mode: "capture",
      preset: "night.later",
      config,
      systems: set.systems,
      autoplay: true,
      before: (w) => {
        w.talk.memory = structuredClone(carryoverMemory);
      },
      source: {
        name: "scripted",
        at(tick, world) {
          const base = still.at(tick, world);
          const handle = lampPlaces(world.room).handle;
          if ((tick >= 40 && tick <= 50) || (tick >= 1100 && tick <= 1120)) {
            return {
              ...base,
              hands: {
                ...base.hands,
                right: {
                  ...base.hands.right,
                  tracked: true,
                  pinch: 0,
                  wrist: { ...base.hands.right.wrist, p: [handle[0], handle[1], handle[2] + 0.04] },
                },
              },
            };
          }
          if (tick === 150 || tick === 420 || tick === 1500 || tick === 1800) {
            return { ...base, presses: [PRESS.chain] };
          }
          return base;
        },
      },
    });

    const events: GameEvent[] = [];
    let levelAfterBlackout1 = -1;
    let levelAfterRelight1 = -1;
    let levelAfterBlackout2 = -1;
    let levelAfterRelight2 = -1;
    let e5BeforeFirstBlackout = false;

    for (let t = 0; t < 2200; t++) {
      n2.step(1);
      for (const e of n2.world.game.happenings) {
        events.push(e);
        if (n2.world.tick < 150 && e.kind === "line_said" && e.line.momentId === "E5.m02") {
          e5BeforeFirstBlackout = true;
        }
      }
      if (n2.world.tick === 260) levelAfterBlackout1 = n2.world.room.lamp.level;
      if (n2.world.tick === 520) levelAfterRelight1 = n2.world.room.lamp.level;
      if (n2.world.tick === 1620) levelAfterBlackout2 = n2.world.room.lamp.level;
      if (n2.world.tick === 1920) levelAfterRelight2 = n2.world.room.lamp.level;
    }

    expect(e5BeforeFirstBlackout, "Night 2 chain approach before first blackout does not prematurely fire E5.m02").toBe(false);
    expect(levelAfterBlackout1, "Night 2 blackout #1 dims lamp to 0").toBe(0);
    expect(levelAfterRelight1, "Night 2 relight #1 restores lamp to 1").toBe(1);
    expect(levelAfterBlackout2, "Night 2 blackout #2 dims lamp to 0").toBe(0);
    expect(levelAfterRelight2, "Night 2 relight #2 restores lamp to 1").toBe(1);
    expect(n2.world.room.lamp.on).toBe(true);
    expect(n2.world.room.lamp.pulls).toBe(4);
    expect(n2.world.room.lamp.darkSince).toBe(1500);
    expect(lampThingEvents(events)).toEqual([
      "lamp.reach@50",
      "lamp.out@150",
      "lamp.on@420",
      "lamp.reach@1110",
      "lamp.out@1500",
      "lamp.on@1800",
    ]);
    expect(lampTalkMoments(events)).toEqual(["C8.m01", "C8.m02", "E5.m02", "C8.m03"]);
  });

  it("expires pending dark-only lines on lamp.on and pending relight lines (including wordless cue C8.r01) on a second blackout without cutting active speech or altering poker outcomes", () => {
    const n1 = runSingleNight({
      seed: 2,
      schedule: new Map<number, readonly string[]>([
        [60, [PRESS.chain]],
        [300, [PRESS.chain]],
      ]),
      minHands: 1,
      maxTicks: 5_000,
    });
    const carryoverMemory = {
      ...structuredClone(n1.engine.world.talk.memory),
      nightsPlayed: Math.max(1, n1.engine.world.talk.memory.nightsPlayed),
    };

    const runLampProbe = (schedule: ReadonlyMap<number, readonly string[]>) => {
      const set = makeSystems();
      const engine = createEngine({
        seed: 3,
        mode: "capture",
        preset: "night.later",
        config,
        systems: set.systems,
        autoplay: true,
        before: (w) => {
          w.talk.memory = structuredClone(carryoverMemory);
        },
        source: scriptedPressSource(schedule),
      });
      const events: GameEvent[] = [];
      const lampLines: Array<{ lineId: string; momentId: string; tick: number; lampOn: boolean }> = [];
      const cutLineIds = new Set<string>();
      const activeAtPull = new Map<number, string[]>();
      let handsEnded = 0;
      for (let t = 0; t < 18_000 && handsEnded < 2; t++) {
        engine.step(1);
        for (const spoken of engine.world.talk.speaking) {
          if (spoken.cutTick !== null) cutLineIds.add(spoken.lineId);
        }
        if (schedule.has(engine.world.tick)) {
          activeAtPull.set(engine.world.tick, engine.world.talk.speaking.map((s) => s.lineId));
        }
        for (const e of engine.world.game.happenings) {
          events.push(e);
          if (e.kind === "hand_ended") handsEnded++;
          if (e.kind === "line_said" && typeof e.line.momentId === "string" && e.line.momentId.startsWith("C8.")) {
            lampLines.push({
              lineId: e.line.lineId,
              momentId: e.line.momentId,
              tick: engine.world.tick,
              lampOn: engine.world.room.lamp.on,
            });
          }
        }
      }
      return { events, lampLines, cutLineIds, activeAtPull, handsEnded };
    };

    const baseline = runLampProbe(new Map());

    // 1. lamp.on at 420 while C8.02 is already speaking: C8.01 and C8.02 start in dark,
    //    C8.03 is dropped before starting in light, and C8.m02 (C8.04, C8.05, wordless C8.r01) starts in light.
    const darkExpiry = runLampProbe(
      new Map<number, readonly string[]>([
        [150, [PRESS.chain]],
        [420, [PRESS.chain]],
      ]),
    );
    expect(darkExpiry.lampLines.map((l) => l.lineId)).toEqual(["C8.01", "C8.02", "C8.04", "C8.05", "C8.r01"]);
    expect(darkExpiry.activeAtPull.get(420), "C8.02 is still speaking on tick 420 when lamp.on fires").toContain("C8.02");
    expect(darkExpiry.cutLineIds.has("C8.02"), "already-speaking C8.02 is not cut on lamp.on").toBe(false);
    expect(
      darkExpiry.lampLines.filter((l) => l.momentId === "C8.m01" || l.momentId === "C8.m03").every((l) => !l.lampOn),
      "no dark-only line starts after lamp.on",
    ).toBe(true);
    expect(
      darkExpiry.lampLines.filter((l) => l.momentId === "C8.m02").every((l) => l.lampOn),
      "all relight lines start with lamp on",
    ).toBe(true);
    expect(
      JSON.stringify(pokerSequenceWithoutTicks(darkExpiry.events)),
      "dark-line expiry preserves exact poker outcomes",
    ).toBe(JSON.stringify(pokerSequenceWithoutTicks(baseline.events)));

    // 2. Reverse A: second blackout at 500 before queued C8.m02 begins (C8.02 still speaking).
    //    C8.02 finishes uncut; queued C8.m02 (C8.04, C8.05, wordless C8.r01) is dropped; C8.07 fires in darkness.
    const reverseBeforeRelight = runLampProbe(
      new Map<number, readonly string[]>([
        [150, [PRESS.chain]],
        [420, [PRESS.chain]],
        [500, [PRESS.chain]],
      ]),
    );
    expect(reverseBeforeRelight.lampLines.map((l) => l.lineId)).toEqual(["C8.01", "C8.02", "C8.07"]);
    expect(
      reverseBeforeRelight.lampLines.some((l) => l.momentId === "C8.m02"),
      "queued C8.m02 (including C8.r01) never starts in darkness",
    ).toBe(false);
    expect(
      reverseBeforeRelight.lampLines.filter((l) => l.momentId === "C8.m01" || l.momentId === "C8.m03").every((l) => !l.lampOn),
      "dark lines start only in darkness",
    ).toBe(true);
    expect(
      JSON.stringify(pokerSequenceWithoutTicks(reverseBeforeRelight.events)),
      "reverse A preserves exact poker outcomes",
    ).toBe(JSON.stringify(pokerSequenceWithoutTicks(baseline.events)));

    // 3. Reverse B: second blackout at 700 mid-C8.m02 (after C8.05 starts at 671, before wordless cue C8.r01 at 763).
    //    C8.05 finishes uncut; pending wordless cue C8.r01 is dropped; C8.07 fires in darkness.
    const reverseBeforeWordless = runLampProbe(
      new Map<number, readonly string[]>([
        [150, [PRESS.chain]],
        [420, [PRESS.chain]],
        [700, [PRESS.chain]],
      ]),
    );
    expect(reverseBeforeWordless.lampLines.map((l) => l.lineId)).toEqual(["C8.01", "C8.02", "C8.04", "C8.05", "C8.07"]);
    expect(reverseBeforeWordless.activeAtPull.get(700), "C8.05 is still speaking on tick 700 when lamp.out fires").toContain("C8.05");
    expect(reverseBeforeWordless.cutLineIds.has("C8.05"), "already-speaking C8.05 is not cut on second blackout").toBe(false);
    expect(
      reverseBeforeWordless.lampLines.some((l) => l.lineId === "C8.r01"),
      "wordless cue C8.r01 is dropped before starting in darkness",
    ).toBe(false);
    expect(
      reverseBeforeWordless.lampLines.filter((l) => l.momentId === "C8.m02").every((l) => l.lampOn),
      "started C8.m02 lines only began while lamp was on",
    ).toBe(true);
    expect(
      JSON.stringify(pokerSequenceWithoutTicks(reverseBeforeWordless.events)),
      "reverse B preserves exact poker outcomes",
    ).toBe(JSON.stringify(pokerSequenceWithoutTicks(baseline.events)));
  });

  it("propagates lamp pull-chain, lamp knock, bead stir, fan toggle, and radio mute/unmute/track change cleanly into engine sound logs without poisoning other systems", () => {
    const schedule = new Map<number, readonly string[]>([
      [20, [PRESS.chain]], // lamp OFF
      [200, [PRESS.chain]], // lamp back ON
      [260, [PRESS.knock]], // lamp shade knock
      [300, [PRESS.beads]], // bead curtain stir
    ]);
    const set = makeSystems();
    const engine = createEngine({
      seed: 1987,
      mode: "capture",
      preset: "night.first",
      config,
      systems: set.systems,
      autoplay: true,
      source: scriptedPressSource(schedule),
    });
    const hz = engine.ctx.clock.tickHz;

    // Tick 0..1: beds and initial radio piece start cleanly
    engine.step(2);
    const eventsAtStart = engine.world.sound.events;
    for (const bedId of [SOUND.roomTone, SOUND.fanBed, SOUND.neonBed, SOUND.streetBed]) {
      expect(eventsAtStart.some((e) => e.id === bedId && e.action === "play"), `initial bed ${bedId}`).toBe(true);
    }
    const firstRadioPlay = eventsAtStart.find((e) => e.kind === "music" && e.key === RADIO_KEY && e.action === "play");
    expect(firstRadioPlay, "initial radio track started").toBeDefined();
    expect(firstRadioPlay?.id).toBe(engine.world.room.radio.pieceId);

    // Step to tick 21 (lamp pulled OFF at tick 20)
    engine.step(21 - engine.world.tick);
    expect(engine.world.room.lamp.on).toBe(false);
    expect(engine.world.room.lamp.pulls).toBe(1);
    expect(engine.world.sound.events.some((e) => e.id === SOUND.lampChain && e.tick === 20)).toBe(true);
    expect(engine.world.sound.events.some((e) => e.id === SOUND.lampSwing && e.tick === 20)).toBe(true);
    const neonSetOff = engine.world.sound.events.find((e) => e.id === SOUND.neonBed && e.action === "set" && e.tick === 20);
    expect(neonSetOff, "sound system raises bed.neon gain when lamp turns off").toBeDefined();

    // Step until lamp is fully dimmed and verify neon bed gain & lampState
    const dimTicks = ticksOf(timing.lamp.dimSeconds, hz) + 5;
    engine.step(dimTicks);
    expect(engine.world.room.lamp.level).toBe(0);
    expect(lampState(engine.world.room).light).toBe("off");
    expect(bedGain(SOUND.neonBed, engine.world.room)).toBeCloseTo(1, 9);

    // Step to tick 201 (lamp pulled back ON at tick 200)
    engine.step(201 - engine.world.tick);
    expect(engine.world.room.lamp.on).toBe(true);
    expect(engine.world.room.lamp.pulls).toBe(2);
    const neonSetOn = engine.world.sound.events.find((e) => e.id === SOUND.neonBed && e.action === "set" && e.tick === 200);
    expect(neonSetOn, "sound system lowers bed.neon gain when lamp turns on").toBeDefined();
    expect(neonSetOn!.gain).toBeLessThan(neonSetOff!.gain);

    // Step through brightenSeconds + knock at 260 + beads at 300
    engine.step(305 - engine.world.tick);
    expect(engine.world.room.lamp.level).toBe(1);
    expect(engine.world.sound.events.some((e) => e.id === SOUND.lampSwing && e.tick === 260)).toBe(true);
    expect(engine.world.sound.events.some((e) => e.id === SOUND.beadsClick && e.tick === 300)).toBe(true);
    expect(engine.world.room.beads.swing).not.toBe(0);

    // Verify fan.tick has been emitted by the sound system in lockstep with room.fan turns
    expect(engine.world.room.fan.turns).toBeGreaterThanOrEqual(1);
    expect(engine.world.sound.events.some((e) => e.id === SOUND.fanTick && e.action === "play")).toBe(true);

    // --- Radio mute -> unmute -> natural track change ---
    const playingBeforeMute = engine.world.room.radio.pieceId;
    expect(playingBeforeMute).not.toBeNull();
    const soundCountBeforeMute = engine.world.sound.events.length;

    // Mute radio: clear pieceId and defer nextAt indefinitely
    engine.world.room.radio.pieceId = null;
    engine.world.room.radioQueue.nextAt = Number.POSITIVE_INFINITY;
    engine.step(10);
    assertRoomInvariants(engine.world.room, hz, "radio-muted", true);
    expect(engine.world.room.radio.pieceId).toBeNull();
    const muteRows = engine.world.sound.events.slice(soundCountBeforeMute);
    expect(muteRows.some((e) => e.kind === "music" && e.key === RADIO_KEY && e.action === "stop"), "radio stop logged on mute").toBe(true);

    // Unmute radio: set nextAt to current tick -> next track starts cleanly
    const soundCountBeforeUnmute = engine.world.sound.events.length;
    engine.world.room.radioQueue.nextAt = engine.world.tick;
    engine.step(5);
    assertRoomInvariants(engine.world.room, hz, "radio-unmuted");
    const playingAfterUnmute = engine.world.room.radio.pieceId;
    expect(playingAfterUnmute).not.toBeNull();
    expect(playingAfterUnmute).not.toBe(playingBeforeMute);
    const unmuteRows = engine.world.sound.events.slice(soundCountBeforeUnmute);
    expect(
      unmuteRows.some((e) => e.kind === "music" && e.key === RADIO_KEY && e.action === "play" && e.id === playingAfterUnmute),
      "radio play logged on unmute",
    ).toBe(true);

    // Natural track change: bring endsAt to current tick -> static gap -> next track
    const soundCountBeforeTrackChange = engine.world.sound.events.length;
    engine.world.room.radioQueue.endsAt = engine.world.tick;
    const maxGapTicks = ticksOf(timing.radio.gapSeconds[1], hz) + 15;
    let sawGap = false;
    let nextTrackId: string | null = null;
    for (let i = 0; i < maxGapTicks; i++) {
      engine.step(1);
      if (engine.world.room.radio.pieceId === null) sawGap = true;
      else if (sawGap && engine.world.room.radio.pieceId !== null) {
        nextTrackId = engine.world.room.radio.pieceId;
        break;
      }
    }
    expect(sawGap, "radio entered static gap on track end").toBe(true);
    expect(nextTrackId, "radio advanced to next track after static gap").not.toBeNull();
    expect(nextTrackId).not.toBe(playingAfterUnmute);
    const changeRows = engine.world.sound.events.slice(soundCountBeforeTrackChange);
    expect(changeRows.some((e) => e.kind === "music" && e.key === RADIO_KEY && e.action === "stop"), "old track stopped").toBe(true);
    expect(changeRows.some((e) => e.id === STATIC_KEY && e.action === "play"), "static bed came up in gap").toBe(true);
    expect(changeRows.some((e) => e.id === STATIC_KEY && e.action === "stop"), "static bed stopped before next track").toBe(true);
    expect(
      changeRows.some((e) => e.kind === "music" && e.key === RADIO_KEY && e.action === "play" && e.id === nextTrackId),
      "next track started",
    ).toBe(true);

    // Verify other systems kept progressing cleanly (zero poisoning)
    let handEnded = false;
    let ticks = 0;
    while (!handEnded && ticks++ < 15_000) {
      engine.step(1);
      if (engine.world.game.happenings.some((e) => e.kind === "hand_ended")) handEnded = true;
    }
    expect(handEnded, "poker hand still completes cleanly after room interactions").toBe(true);
    assertRoomInvariants(engine.world.room, hz, "post-interactions");
    assertSoundLogValid(engine.world.sound.events, "post-interactions");
  });

  it("resets transient room motion and sound cooldowns cleanly when night_started fires", () => {
    const set = makeSystems();
    const engine = createEngine({
      seed: 42,
      mode: "capture",
      preset: "night.first",
      config,
      systems: set.systems,
      autoplay: true,
    });
    const hz = engine.ctx.clock.tickHz;

    // Step a few ticks, then inject intense transient motion + hot sound cooldowns on tick 10
    engine.step(10);
    const tick = engine.world.tick;
    const baseInput = stillSource(config).at(tick, engine.world);
    stepRoom(engine.world, { ...baseInput, presses: [PRESS.chain, PRESS.knock, PRESS.beads] }, tick, engine.ctx, "seen");
    engine.world.room.lamp.chainHeldBy = "right";
    engine.world.room.lamp.chainPull = 0.04;
    engine.world.room.lamp.chainArmed = false;
    engine.world.room.lamp.touched = true;
    engine.world.room.beads.touched = true;

    expect(engine.world.room.lamp.swingSpeed).not.toBe(0);
    expect(engine.world.room.beads.swingSpeed).not.toBe(0);

    // 1. Without night_started on the very next tick, cooldown blocks immediate lamp.chain & beads.click re-emit
    const blockedCountBefore = engine.world.sound.events.length;
    engine.world.game.happenings = [];
    stepRoom(engine.world, { ...baseInput, tick: tick + 1, presses: [PRESS.chain, PRESS.beads] }, tick + 1, engine.ctx, "seen");
    const blockedRows = engine.world.sound.events.slice(blockedCountBefore);
    expect(blockedRows.some((e) => e.id === SOUND.lampChain), "cooldown active before night_started").toBe(false);
    expect(blockedRows.some((e) => e.id === SOUND.beadsClick), "beads cooldown active before night_started").toBe(false);

    // 2. With night_started in world.game.happenings on the very next tick (no presses):
    //    all transient motion and chain hold state reset cleanly to rest
    engine.world.room.lamp.swing = 0.15;
    engine.world.room.lamp.swingSpeed = 0.8;
    engine.world.room.lamp.swingZ = -0.12;
    engine.world.room.lamp.swingZSpeed = -0.5;
    engine.world.room.lamp.chainHeldBy = "left";
    engine.world.room.lamp.chainPull = 0.05;
    engine.world.room.lamp.chainArmed = false;
    engine.world.room.lamp.touched = true;
    engine.world.room.beads.swing = 0.2;
    engine.world.room.beads.swingSpeed = 0.9;
    engine.world.room.beads.touched = true;
    engine.world.room.beads.nextStirAt = tick + 10_000;

    engine.world.game.happenings = [
      { kind: "night_started", tick: tick + 2, hand: 0, seed: 42, nightNumber: 2, lastNightBust: false, startDollars: config.game.startMoney },
    ];
    stepRoom(engine.world, { ...baseInput, tick: tick + 2, presses: [] }, tick + 2, engine.ctx, "seen");

    expect(engine.world.room.lamp.swing).toBe(0);
    expect(engine.world.room.lamp.swingSpeed).toBe(0);
    expect(engine.world.room.lamp.swingZ).toBe(0);
    expect(engine.world.room.lamp.swingZSpeed).toBe(0);
    expect(engine.world.room.lamp.chainHeldBy).toBeNull();
    expect(engine.world.room.lamp.chainPull).toBe(0);
    expect(engine.world.room.lamp.chainArmed).toBe(true);
    expect(engine.world.room.lamp.touched).toBe(false);
    expect(engine.world.room.beads.swing).toBe(0);
    expect(engine.world.room.beads.swingSpeed).toBe(0);
    expect(engine.world.room.beads.touched).toBe(false);

    // 3. Because night_started cleared sound cooldowns, lamp.chain and beads.click emit immediately on tick + 3
    const clearedCountBefore = engine.world.sound.events.length;
    engine.world.game.happenings = [];
    stepRoom(engine.world, { ...baseInput, tick: tick + 3, presses: [PRESS.chain, PRESS.beads] }, tick + 3, engine.ctx, "seen");
    const clearedRows = engine.world.sound.events.slice(clearedCountBefore);
    expect(clearedRows.some((e) => e.id === SOUND.lampChain), "lamp.chain cooldown cleared by night_started").toBe(true);
    expect(clearedRows.some((e) => e.id === SOUND.beadsClick), "beads.click cooldown cleared by night_started").toBe(true);

    assertRoomInvariants(engine.world.room, hz, "after-night-started-reset");
  });

  it("produces bit-exact identical 2-night room state, game events, and sound logs across two independent runs with the same seed", () => {
    const schedule1 = new Map<number, readonly string[]>([
      [45, [PRESS.chain]],
      [110, [PRESS.knock]],
      [175, [PRESS.beads]],
      [260, [PRESS.chain]],
    ]);
    const schedule2 = new Map<number, readonly string[]>([
      [60, [PRESS.beads]],
      [140, [PRESS.chain]],
      [210, [PRESS.knock]],
      [350, [PRESS.chain]],
    ]);

    const runTwoNights = (seed1: number, seed2: number) => {
      const n1 = runSingleNight({ seed: seed1, schedule: schedule1, minHands: 1, maxTicks: 6000 });
      const mem = {
        ...structuredClone(n1.engine.world.talk.memory),
        nightsPlayed: Math.max(1, n1.engine.world.talk.memory.nightsPlayed),
      };
      const n2 = runSingleNight({ seed: seed2, memory: mem, schedule: schedule2, minHands: 1, maxTicks: 6000 });
      return {
        n1Room: JSON.stringify(n1.engine.world.room),
        n1Sound: JSON.stringify(n1.engine.world.sound.events),
        n1Game: JSON.stringify(n1.gameEvents),
        n2Room: JSON.stringify(n2.engine.world.room),
        n2Sound: JSON.stringify(n2.engine.world.sound.events),
        n2Game: JSON.stringify(n2.gameEvents),
      };
    };

    const runA = runTwoNights(2, 3);
    const runB = runTwoNights(2, 3);

    expect(runB.n1Room, "Night 1 room state bit-exact").toBe(runA.n1Room);
    expect(runB.n1Sound, "Night 1 sound event log bit-exact").toBe(runA.n1Sound);
    expect(runB.n1Game, "Night 1 game event log bit-exact").toBe(runA.n1Game);
    expect(runB.n2Room, "Night 2 room state bit-exact").toBe(runA.n2Room);
    expect(runB.n2Sound, "Night 2 sound event log bit-exact").toBe(runA.n2Sound);
    expect(runB.n2Game, "Night 2 game event log bit-exact").toBe(runA.n2Game);

    // Different seed produces distinct seeded room state
    const runC = runTwoNights(1987, 1988);
    expect(runC.n1Room).not.toBe(runA.n1Room);
    expect(runC.n2Room).not.toBe(runA.n2Room);
  });
});

describe("pink light C12.m02 gaze expiry", () => {
  it("expires queued C12.m02 on sustained look-away while keeping active C12.m02 uncut and leaving a story in progress unchanged", () => {
    // 1. Queued C12.m02 while C8.m01 (level 2) is speaking is dropped on look.pink_light.end.
    const b1 = createBench({ seed: 2 });
    b1.dealHand(1);
    b1.run(0.2);
    b1.tell("lamp.out");
    b1.run(0.3);
    b1.tell("look.pink_light");
    b1.run(0.1);
    b1.tell("look.pink_light.end");
    b1.run(20);
    expect(b1.said.filter((s) => s.moment === "C12.m02")).toEqual([]);

    // 2. Active C12.m02 clip finishes uncut when look.pink_light.end arrives mid-clip.
    const b2 = createBench({ seed: 2 });
    b2.dealHand(1);
    b2.run(3);
    b2.tell("look.pink_light");
    b2.run(0.5);
    expect(b2.said.some((s) => s.moment === "C12.m02")).toBe(true);
    b2.tell("look.pink_light.end");
    b2.run(10);
    const activeC12 = b2.said.filter((s) => s.moment === "C12.m02");
    expect(activeC12.length).toBeGreaterThanOrEqual(1);
    expect(activeC12.every((s) => s.what !== "stop")).toBe(true);

    // 3. Story in progress (D2) is completely unchanged when queued C12.m02 expires on look.pink_light.end.
    const runStory = (withExpiredPink: boolean) => {
      const b = createBench({ seed: 2 });
      let triggered = false;
      for (let h = 1; h <= 10 && !triggered; h++) {
        b.dealHand(h);
        for (let s = 0; s < 20 && !triggered; s++) {
          b.run(0.5);
          if (b.said.some((x) => x.moment.startsWith("D2."))) {
            triggered = true;
            if (withExpiredPink) {
              // Hold the floor with a level-2 line, queue C12.m02 behind it, then expire it on look-away.
              b.tell("lamp.out");
              b.run(0.2);
              b.tell("look.pink_light");
              b.run(0.1);
              b.tell("look.pink_light.end");
            } else {
              b.tell("lamp.out");
              b.run(0.3);
            }
          }
        }
        if (!triggered) b.endHand({ winners: ["Sal"] });
      }
      b.run(60);
      return b;
    };

    const baseStory = runStory(false);
    const withExpiredPink = runStory(true);
    const storyLines = (b: ReturnType<typeof createBench>) =>
      b.said.filter((s) => s.moment.startsWith("D2.")).map((s) => [s.lineId, s.what, s.tick, s.endTick]);
    expect(storyLines(baseStory).length).toBeGreaterThan(0);
    expect(withExpiredPink.said.filter((s) => s.moment === "C12.m02")).toEqual([]);
    expect(storyLines(withExpiredPink)).toEqual(storyLines(baseStory));
  });

  it("full engine: brief glance away (< 0.5 s) preserves queued C12.m02 while sustained look away (>= 0.5 s) expires it", () => {
    const hz = config.clock.tickHz;
    const eye: [number, number, number] = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const sight = (p: [number, number, number], target: [number, number, number]) => {
      const [x, y, z] = norm(sub(target, p));
      return { p, q: z === 1 ? ([0, 1, 0, 0] as [number, number, number, number]) : qNorm([y, -x, 0, 1 - z]) };
    };
    const atNeon = sight(eye, neonAt);
    const atTable = sight(eye, [0, 0.75, 0]);

    const runGazeCase = (lookAwayTicks: number) => {
      const base = stillSource(config);
      const eng = createEngine({
        seed: 2,
        mode: "capture",
        preset: "night.first",
        config,
        systems: makeSystems().systems,
        autoplay: true,
        source: {
          name: "scripted",
          at(tick, world) {
            const inp = base.at(tick, world);
            // Staring at pink light from tick 5..140 triggers look.pink_light at ~125 while intro speaks.
            // Then glance away for lookAwayTicks, then look back (for brief glance) or stay away.
            const looking =
              (tick >= 5 && tick < 140) ||
              (lookAwayTicks < Math.round(hz / 2) && tick >= 140 + lookAwayTicks);
            return {
              ...inp,
              head: looking ? atNeon : atTable,
            };
          },
        },
      });
      const c12: Array<{ id: string; tick: number }> = [];
      for (let t = 0; t < 4500; t++) {
        eng.step(1);
        for (const l of eng.world.talk.started) {
          if (l.lineId.startsWith("C12.")) c12.push({ id: l.lineId, tick: l.startTick });
        }
      }
      return c12;
    };

    const briefGlance = runGazeCase(15);
    const sustainedAway = runGazeCase(60);
    expect(briefGlance.length).toBeGreaterThanOrEqual(1);
    expect(sustainedAway).toEqual([]);
  });

  it("ends active stare on blackout, blocks stare in pitch darkness, drops queued table talk on watch.leave, and re-enters next night cleanly", () => {
    const eye: [number, number, number] = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const sight = (p: [number, number, number], target: [number, number, number]) => {
      const [x, y, z] = norm(sub(target, p));
      return { p, q: z === 1 ? ([0, 1, 0, 0] as [number, number, number, number]) : qNorm([y, -x, 0, 1 - z]) };
    };
    const returningMem = () => ({ nightsPlayed: 1, lastNightBust: false, heard: [] as string[] });

    // 1. Staring at Sal before blackout emits stare.end when lamp goes out and suppresses C11 in the dark.
    {
      const base = stillSource(config);
      const eng = createEngine({
        seed: 2,
        mode: "capture",
        preset: "night.later",
        config,
        systems: makeSystems().systems,
        autoplay: true,
        before: (w) => {
          w.talk.memory = returningMem();
        },
        source: {
          name: "scripted",
          at(t, w) {
            const inp = base.at(t, w);
            const salHead = w.men.Sal.headDrawn?.p ?? w.men.Sal.head;
            const head = t >= 100 && salHead ? sight(eye, salHead) : inp.head;
            const presses = t === 200 ? [...inp.presses, PRESS.chain] : inp.presses;
            return { ...inp, head, presses };
          },
        },
      });
      const stares: Array<[number, string]> = [];
      const c11: Array<[number, string]> = [];
      for (let t = 0; t < 1200; t++) {
        eng.step(1);
        for (const e of eng.world.game.happenings) {
          if (e.kind === "thing_done" && (e.name === "stare.start" || e.name === "stare.end")) {
            stares.push([t, `${e.name}:${e.man ?? ""}`]);
          }
        }
        for (const s of eng.world.talk.started) {
          if (s.lineId.startsWith("C11.")) c11.push([t, s.lineId]);
        }
      }
      expect(stares).toContainEqual([expect.any(Number), "stare.start:Sal"]);
      expect(stares).toContainEqual([expect.any(Number), "stare.end:Sal"]);
      expect(c11).toEqual([]);
    }

    // 2. Mid-hand watch.leave during blackout drops queued table talk (no post-E9 A1/C8/C12 lines) and Night 2 re-enters cleanly.
    {
      const base = stillSource(config);
      const set = makeSystems({ playerByHands: true });
      let lampOffAt = -1;
      let leaveSentAt = -1;
      const eng = createEngine({
        seed: 2,
        mode: "capture",
        preset: "night.later",
        config,
        systems: set.systems,
        before: (w) => {
          w.talk.memory = returningMem();
        },
        source: {
          name: "scripted",
          at(t, w) {
            const inp = base.at(t, w);
            const presses = [...inp.presses];
            if (t > 400 && w.game.waitingSince !== null && lampOffAt < 0) {
              lampOffAt = t;
              presses.push(PRESS.chain);
            }
            if (lampOffAt >= 0 && t === lampOffAt + 30 && leaveSentAt < 0) {
              leaveSentAt = t;
              presses.push("watch.leave");
            }
            return { ...inp, presses };
          },
        },
      });
      const afterLeave: Array<{ tick: number; moment: string; lineId: string }> = [];
      for (let t = 0; t < 4000; t++) {
        eng.step(1);
        if (leaveSentAt >= 0) {
          for (const s of eng.world.talk.started) {
            afterLeave.push({ tick: t, moment: s.momentId ?? "", lineId: s.lineId });
          }
        }
        if (eng.world.game.over) break;
      }
      expect(eng.world.game.over).toBe(true);
      expect(afterLeave.some((l) => l.moment.startsWith("E9."))).toBe(true);
      const firstE9 = afterLeave.findIndex((l) => l.moment.startsWith("E9."));
      const afterFirstE9 = afterLeave.slice(firstE9);
      expect(afterFirstE9.every((l) => l.moment.startsWith("E9."))).toBe(true);

      // Night 2 re-entry with saved memory starts with lamp ON and zero stale C8/C12/E9 talk.
      const mem2 = structuredClone(eng.world.talk.memory);
      const eng2 = createEngine({
        seed: 3,
        mode: "capture",
        preset: "night.later",
        config,
        systems: makeSystems({ playerByHands: true }).systems,
        before: (w) => {
          w.talk.memory = mem2;
        },
      });
      const night2Stale: string[] = [];
      for (let t = 0; t < 600; t++) {
        eng2.step(1);
        for (const s of eng2.world.talk.started) {
          const m = s.momentId ?? "";
          if (m.startsWith("C8.") || m.startsWith("C12.") || m.startsWith("E9.")) {
            night2Stale.push(s.lineId);
          }
        }
      }
      expect(eng2.world.room.lamp.on).toBe(true);
      expect(eng2.world.room.lamp.level).toBe(1);
      expect(night2Stale).toEqual([]);
    }
  });

  it("B8347: player.leaves plays E9 once and in order, never clips an active line or goodbye, and delivers night.end", () => {
    // 1. Direct talk proof: E9 with money > startMoney plays [E9.01, E9.03, E9.04, E9.05] once and in order,
    //    and night.end is delivered (not swallowed by nightLeaving), closing inNight cleanly.
    {
      const b = createBench({ seed: 2 });
      b.dealHand(1);
      b.run(1);
      b.tell("player.leaves", { money: config.game.startMoney + 100 });
      b.tell("player.leaves", { money: config.game.startMoney + 100 }); // duplicate ignored
      b.run(30);
      const e9 = b.said.filter((s) => s.lineId?.startsWith("E9.")).map((s) => s.lineId);
      expect(e9).toEqual(["E9.01", "E9.03", "E9.04", "E9.05"]);
      b.tell("night.end", { money: config.game.startMoney + 100 });
      const countAfterEnd = b.said.length;
      b.tell("lamp.out");
      b.run(5);
      expect(b.said.length).toBe(countAfterEnd);
    }

    // 2. Full engine: rapid duplicate watch.leave plays E9 once and in order with timely return to lobby
    {
      const base = stillSource(config);
      const eng = createEngine({
        seed: 2,
        mode: "capture",
        preset: "night.later",
        config,
        systems: makeSystems({ playerByHands: true }).systems,
        before: (w) => {
          w.talk.memory.nightsPlayed = 2;
        },
        source: {
          name: "scripted",
          at(t, w) {
            const inp = base.at(t, w);
            const presses = [...inp.presses];
            if (t === 450 || t === 460) presses.push("watch.leave");
            return { ...inp, presses };
          },
        },
      });
      const e9: string[] = [];
      let nonE9AfterLeave = 0;
      let overTick = -1;
      let lastE9EndTick = -1;
      let nightEndedSeen = false;
      for (let t = 0; t < 4000; t++) {
        eng.step(1);
        for (const s of eng.world.talk.started) {
          if (s.lineId.startsWith("E9.")) {
            e9.push(s.lineId);
            lastE9EndTick = Math.max(lastE9EndTick, s.endTick);
          } else if (t >= 450 && s.lineId !== "A1.06") {
            nonE9AfterLeave++;
          }
        }
        if (eng.world.game.happenings.some((e) => e.kind === "night_ended")) nightEndedSeen = true;
        if (eng.world.game.over) {
          overTick = t;
          break;
        }
      }
      expect(e9).toEqual(["E9.03", "E9.04", "E9.05"]);
      expect(nonE9AfterLeave).toBe(0);
      expect(nightEndedSeen).toBe(true);
      expect(overTick).toBeGreaterThanOrEqual(lastE9EndTick);
      expect(overTick - lastE9EndTick).toBeLessThanOrEqual(1);
      expect(eng.world.talk.speaking.length).toBe(0);
      expect(eng.world.talk.coming.length).toBe(0);
    }

    // 3. Abrupt watch.leave mid-line: active line finishes uncut, E9 plays uncut, timely return to lobby
    {
      const base = stillSource(config);
      let leaveTick = -1;
      let activeLineId = "";
      let activeLineEnd = -1;
      const eng = createEngine({
        seed: 2,
        mode: "capture",
        preset: "night.later",
        config,
        systems: makeSystems({ playerByHands: true }).systems,
        before: (w) => {
          w.talk.memory.nightsPlayed = 2;
        },
        source: {
          name: "scripted",
          at(t, w) {
            const inp = base.at(t, w);
            const presses = [...inp.presses];
            if (leaveTick < 0 && w.talk.speaking.length > 0) {
              leaveTick = t;
              activeLineId = w.talk.speaking[0].lineId;
              activeLineEnd = w.talk.speaking[0].endTick;
              presses.push("watch.leave");
            }
            return { ...inp, presses };
          },
        },
      });
      let activeFinishedAt = -1;
      const e9: Array<{ id: string; start: number; end: number }> = [];
      let overTick = -1;
      for (let t = 0; t < 4000; t++) {
        eng.step(1);
        for (const s of eng.world.talk.started) {
          if (s.lineId.startsWith("E9.")) e9.push({ id: s.lineId, start: t, end: s.endTick });
        }
        if (leaveTick >= 0 && activeFinishedAt < 0 && !eng.world.talk.speaking.some((s) => s.lineId === activeLineId)) {
          activeFinishedAt = t;
        }
        if (eng.world.game.over) {
          overTick = t;
          break;
        }
      }
      expect(leaveTick).toBeGreaterThan(0);
      expect(activeFinishedAt).toBe(activeLineEnd);
      expect(e9.map((x) => x.id)).toEqual(["E9.03", "E9.04", "E9.05"]);
      expect(e9[0].start).toBeGreaterThanOrEqual(activeLineEnd);
      expect(overTick).toBe(e9[e9.length - 1].end);
      expect(eng.world.talk.speaking.length).toBe(0);
    }
  });

  it("B8347: first-night watch.help toggles helpOpen cleanly and fires B11.05 once", () => {
    const base = stillSource(config);
    const eng = createEngine({
      seed: 2,
      mode: "capture",
      preset: "night.first",
      config,
      systems: makeSystems().systems,
      autoplay: true,
      source: {
        name: "scripted",
        at(t, w) {
          const inp = base.at(t, w);
          const presses = [...inp.presses];
          if (t === 200 || t === 500 || t === 4000) presses.push("watch.help");
          return { ...inp, presses };
        },
      },
    });
    const b11: string[] = [];
    const openStates: boolean[] = [];
    for (let t = 0; t < 4500; t++) {
      eng.step(1);
      if (t === 199 || t === 200 || t === 500 || t === 4000) openStates.push(eng.world.ui.helpOpen);
      for (const s of eng.world.talk.started) {
        if (s.lineId === "B11.05") b11.push(s.lineId);
      }
    }
    expect(openStates).toEqual([false, true, false, true]);
    expect(b11).toEqual(["B11.05"]);
  });

  it("B8365: late departure plays E9 with E9.01, saves memory, and returns cleanly on night.later", () => {
    const base = stillSource(config);
    let leaveAt = -1;
    let handsStarted = 0;
    const eng1 = createEngine({
      seed: 2,
      mode: "capture",
      preset: "night.first",
      config,
      systems: makeSystems().systems,
      autoplay: true,
      source: {
        name: "scripted",
        at(t, w) {
          const inp = base.at(t, w);
          const presses = [...inp.presses];
          if (leaveAt < 0 && handsStarted >= 9) {
            leaveAt = t;
            presses.push("watch.leave");
          }
          return { ...inp, presses };
        },
      },
    });
    const e9Night1: string[] = [];
    for (let t = 0; t < 70000; t++) {
      eng1.step(1);
      for (const e of eng1.world.game.happenings) if (e.kind === "hand_started") handsStarted++;
      for (const s of eng1.world.talk.started) if (s.lineId.startsWith("E9.")) e9Night1.push(s.lineId);
      if (eng1.world.game.over) break;
    }
    expect(leaveAt).toBeGreaterThan(0);
    expect(eng1.world.game.over).toBe(true);
    expect(e9Night1).toEqual(["E9.01", "E9.03", "E9.04", "E9.05"]);
    expect(eng1.world.talk.speaking.length).toBe(0);
    expect(eng1.world.talk.memory.nightsPlayed).toBe(1);

    const savedMem = structuredClone(eng1.world.talk.memory);
    const eng2 = createEngine({
      seed: 3,
      mode: "capture",
      preset: "night.later",
      config,
      systems: makeSystems().systems,
      autoplay: true,
      before: (w) => {
        w.talk.memory = savedMem;
      },
    });
    eng2.step(1);
    expect(eng2.world.room.lamp.on).toBe(true);
    expect(eng2.world.room.lamp.level).toBe(1);
    let handsEnded2 = 0;
    const stale2: string[] = [];
    for (let t = 0; t < 15000 && handsEnded2 < 1; t++) {
      eng2.step(1);
      for (const e of eng2.world.game.happenings) if (e.kind === "hand_ended") handsEnded2++;
      for (const s of eng2.world.talk.started) if (s.lineId.startsWith("E9.")) stale2.push(s.lineId);
    }
    expect(handsEnded2).toBe(1);
    expect(stale2).toEqual([]);
  });
});

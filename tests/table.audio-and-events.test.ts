// Pass 18: Table & Props Spatial Audio Placement, Gain/Rate Bounds & Sound Flood Audit.
// Audits every sound event and table happening emitted by src/scenes/table/ (and routed through
// src/sound/) across multi-hand real gameplay and 1,000-tick rapid physics/knock/drop/stray-return
// churn, verifying:
//   1. Finite in-room spatial coordinates (within ROOM bounds, never NaN/Infinity/out-of-room).
//   2. Valid finite gain, rate, and impact speed bounds.
//   3. Zero unbounded sound/event floods under rapid repeated collisions, rail scrapes, knocks,
//      and floor bounces, with cooldown state stored cleanly inside world.things (no side WeakMap)
//      and zero dropped real game-state transitions.
//   4. Bit-exact determinism of sound events and table happenings across independent identical-seed runs.
import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, noTurn, stillInputs, type Ctx, type SoundEvent, type ThingHappening, type Vec3, type World } from "../src/core/world";
import { cardOf } from "../src/game/cards";
import type { GameEvent } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { createSoundSystem } from "../src/sound/system";
import {
  ROOM,
  SIM,
  TABLE,
  comeBack,
  dealCard,
  hold,
  knockAt,
  layAt,
  release,
  setTable,
  system as tableSystem,
  thingById,
  tipOver,
} from "../src/scenes/table";
import { qLying } from "../src/scenes/table/kinds";
import { stepLiquids } from "../src/scenes/table/glass";
import { freeTopsOf, oweOf, stepOwed, supplyOwedReach } from "../src/scenes/table/owed";

const EPS = 1e-6;
const ROOM_EPS = 1e-4;

const isFiniteVec3 = (v: readonly number[]): boolean =>
  Array.isArray(v) && v.length === 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);

const isInRoom = (at: readonly number[]): boolean =>
  isFiniteVec3(at) &&
  at[0] >= ROOM.x0 - ROOM_EPS &&
  at[0] <= ROOM.x1 + ROOM_EPS &&
  at[1] >= -ROOM_EPS &&
  at[1] <= ROOM.ceiling + ROOM_EPS &&
  at[2] >= ROOM.z0 - ROOM_EPS &&
  at[2] <= ROOM.z1 + ROOM_EPS;

const isTableSoundId = (id: string): boolean =>
  id.startsWith("cards.") ||
  id.startsWith("money.") ||
  id.startsWith("table.") ||
  id.startsWith("keys.");

const assertValidHappening = (h: ThingHappening, context: string): void => {
  expect(isInRoom(h.at), `${context}: happening ${h.what} (${h.id}) has out-of-room/non-finite at=${JSON.stringify(h.at)}`).toBe(true);
  expect(Number.isFinite(h.speed), `${context}: happening ${h.what} (${h.id}) has non-finite speed=${h.speed}`).toBe(true);
  expect(h.speed, `${context}: happening ${h.what} (${h.id}) has negative speed=${h.speed}`).toBeGreaterThanOrEqual(0);
  expect(h.speed, `${context}: happening ${h.what} (${h.id}) exceeds SIM.maxSpeed (${h.speed})`).toBeLessThanOrEqual(SIM.maxSpeed + EPS);
  expect(typeof h.id === "string" && h.id.length > 0, `${context}: happening ${h.what} missing id`).toBe(true);
  expect(typeof h.on === "string" && h.on.length > 0, `${context}: happening ${h.what} missing on`).toBe(true);
};

const assertValidSoundEvent = (e: SoundEvent, context: string): void => {
  if (isTableSoundId(e.id)) {
    expect(e.at !== null && isInRoom(e.at), `${context}: table sound ${e.id} has non-finite or out-of-room at=${JSON.stringify(e.at)}`).toBe(true);
  } else if (e.at !== null) {
    expect(isFiniteVec3(e.at), `${context}: sound ${e.id} has non-finite at=${JSON.stringify(e.at)}`).toBe(true);
  }
  expect(Number.isFinite(e.gain), `${context}: sound ${e.id} has non-finite gain=${e.gain}`).toBe(true);
  expect(e.gain, `${context}: sound ${e.id} has gain < 0 (${e.gain})`).toBeGreaterThanOrEqual(0);
  expect(e.gain, `${context}: sound ${e.id} has gain > 1 (${e.gain})`).toBeLessThanOrEqual(1 + EPS);
  expect(Number.isFinite(e.rate), `${context}: sound ${e.id} has non-finite rate=${e.rate}`).toBe(true);
  expect(e.rate, `${context}: sound ${e.id} has non-positive rate=${e.rate}`).toBeGreaterThan(0);
  expect(e.rate, `${context}: sound ${e.id} has extreme rate=${e.rate}`).toBeLessThanOrEqual(4);
};

interface RecordedTick {
  tick: number;
  happened: ThingHappening[];
  sounds: SoundEvent[];
}

const cloneSound = (s: SoundEvent): SoundEvent => ({ ...s, at: s.at ? ([...s.at] as Vec3) : null });

const makeCtx = (seed: number): Ctx => ({
  config,
  random: createRandom(seed),
  clock: clockNumbers(),
});

const runChurn = (seed: number, ticks: number) => {
  const ctx = makeCtx(seed);
  const clock = ctx.clock;
  const world: World = emptyWorld(config, seed);
  setTable(world.things);
  const soundSys = createSoundSystem();
  soundSys.init(world, ctx);

  // Pick one live prop of every distinct kind on the table (glass, lighter, ashtray, key, die, cig, coaster, bottle, stack, bill, cards).
  const seenKinds = new Set<string>();
  const propIds: string[] = [];
  for (const t of world.things.list) {
    if (!seenKinds.has(t.kind)) {
      seenKinds.add(t.kind);
      propIds.push(t.id);
    }
  }
  const glassProp = world.things.list.find((t) => t.kind === "glass");
  const keyProp = world.things.list.find((t) => t.kind === "key") ?? world.things.list.find((t) => t.kind === "lighter");
  const dieProp = world.things.list.find((t) => t.kind === "die") ?? world.things.list.find((t) => t.kind === "lighter");

  const allHappened: { tick: number; h: ThingHappening }[] = [];
  const allSounds: { tick: number; s: SoundEvent }[] = [];
  const log: RecordedTick[] = [];
  const maxImpactPerKeyPerTick = new Map<string, number>();
  const lastImpactTickByKey = new Map<string, number>();
  let cooldownViolation = 0;
  let maxEventsPerTick = 0;
  let seenSoundIdx = 0;

  for (let tick = 0; tick < ticks; tick++) {
    world.tick = tick;

    // 1. Rapid drops, high-speed throws, rail scrapes, and stray floor launches (before physics step).
    if (tick % 10 === 0) {
      const id = propIds[(tick / 10) % propIds.length];
      const t = thingById(world.things, id);
      if (t) {
        const angle = ((tick * 37) % 360) * (Math.PI / 180);
        const r = tick % 30 === 0 ? TABLE.radius + 0.35 : TABLE.feltRadius - 0.04;
        const speed = tick % 20 === 0 ? 18 : 6;
        hold(world.things, t.id, "right", { p: [Math.cos(angle) * r, TABLE.feltY + 0.14, Math.sin(angle) * r], q: noTurn() });
        if (tick % 40 === 0) {
          release(world.things, t.id, [Math.cos(angle) * 0.4, -1.5, Math.sin(angle) * 0.4]);
        } else {
          release(world.things, t.id, [Math.cos(angle) * speed, 0.8, Math.sin(angle) * speed]);
        }
      }
    }

    // 2. High-speed rail scrape with a die/prop every 50 ticks.
    if (tick % 50 === 5 && dieProp) {
      hold(world.things, dieProp.id, "left", { p: [TABLE.feltRadius - 0.01, TABLE.feltY + 0.02, 0], q: noTurn() });
      release(world.things, dieProp.id, [16, -2, 8]);
    }

    const inputs = stillInputs(tick, config);
    tableSystem.step(world, inputs, tick, ctx);

    // 3. Repeated knocks including valid felt, rail, out-of-room, and NaN/Infinity stress inputs.
    if (tick % 15 === 3) {
      const at: Vec3 =
        tick % 90 === 3
          ? [100, 0, -50]
          : tick % 90 === 33
            ? [Number.NaN, Number.POSITIVE_INFINITY, -99]
            : [0.2 * Math.cos(tick), TABLE.feltY, 0.2 * Math.sin(tick)];
      const spd = tick % 90 === 3 ? 999 : tick % 90 === 33 ? Number.NaN : 1.4;
      knockAt(world.things, tick % 2 === 0 ? "right" : "left", at, spd);
    }

    // 4. Glass tipping and liquid spilling (including out-of-room position clamping).
    if (tick % 60 === 12 && glassProp) {
      glassProp.data.fill = 0.8;
      if (tick % 180 === 12) glassProp.p = [50, -3, 100];
      tipOver(world.things, glassProp);
      stepLiquids(world.things);
    }

    // 5. Out-of-room layAt and stray comeBack with corrupted/out-of-room positions.
    if (tick % 45 === 20 && keyProp) {
      if (tick % 90 === 20) {
        layAt(world.things, keyProp, 100, -100, qLying(0, true));
      } else {
        keyProp.p = [Number.NaN, -5, 99];
        comeBack(world.things, keyProp, tick, clock);
      }
    }

    // 6. Real card deal transition mid-churn to verify game-state events are never suppressed.
    if (tick === 200 || tick === 600) {
      dealCard(world.things, cardOf(tick === 200 ? 2 : 3), "You", tick === 200 ? 0 : 1, tick, clock);
    }

    soundSys.step(world, inputs, tick, ctx);

    const happened = world.things.happened.map((h) => ({ ...h, at: [...h.at] as Vec3 }));
    const sounds: SoundEvent[] = [];
    for (; seenSoundIdx < world.sound.events.length; seenSoundIdx++) {
      sounds.push(cloneSound(world.sound.events[seenSoundIdx]));
    }

    if (happened.length > maxEventsPerTick) maxEventsPerTick = happened.length;

    const tickImpactCounts = new Map<string, number>();
    for (const h of happened) {
      assertValidHappening(h, `churn tick ${tick}`);
      allHappened.push({ tick, h });
      if (h.what === "hit" || (h.what === "landed" && h.speed > 0)) {
        const key = `${h.id}|${h.what}|${h.on}`;
        const nextCount = (tickImpactCounts.get(key) ?? 0) + 1;
        tickImpactCounts.set(key, nextCount);
        const prevMax = maxImpactPerKeyPerTick.get(key) ?? 0;
        if (nextCount > prevMax) maxImpactPerKeyPerTick.set(key, nextCount);
        const prevTick = lastImpactTickByKey.get(key);
        if (prevTick !== undefined && tick - prevTick < SIM.impactCooldownTicks) {
          cooldownViolation++;
        }
        lastImpactTickByKey.set(key, tick);
      }
    }

    for (const s of sounds) {
      assertValidSoundEvent(s, `churn tick ${tick}`);
      allSounds.push({ tick, s });
    }

    if (happened.length > 0 || sounds.length > 0) {
      log.push({ tick, happened, sounds });
    }
  }

  return {
    world,
    allHappened,
    allSounds,
    log,
    maxImpactPerKeyPerTick,
    cooldownViolation,
    maxEventsPerTick,
  };
};

describe("Pass 18: Table & Props spatial audio placement, gain/rate bounds & sound flood audit", () => {
  it("a dealer's reach is a per-night geometry query, not a hidden cooldown or payment", () => {
    const setup = () => {
      const w = emptyWorld(config, 11);
      setTable(w.things);
      const debt = oweOf(w.things, { to: "house", stacks: 1, what: "glass" }, 1)!;
      return { w, debt };
    };
    const a = setup(), b = setup(), repeat = setup();
    const tops = freeTopsOf(a.w.things);
    expect(tops.length).toBeGreaterThan(1);
    const [first, second] = [tops[0]!, tops[1]!];
    const only = (point: Readonly<Vec3>) => (p: Readonly<Vec3>) => p.every((v, i) => v === point[i]);
    const original = structuredClone(a.w.things);
    supplyOwedReach(a.w.things, "Sal", only(first.p));
    supplyOwedReach(b.w.things, "Sal", only(second.p));
    supplyOwedReach(repeat.w.things, "Sal", only(first.p));
    // A different man's query cannot overwrite Sal's. Registrations are not game state.
    supplyOwedReach(a.w.things, "Vince", only(second.p));
    expect(structuredClone(a.w.things)).toEqual(original);
    const clock = clockNumbers();
    for (const { w, debt } of [b, a, repeat]) {
      const sound = structuredClone(w.sound);
      const expected = structuredClone(w.things);
      stepOwed(w, 1, clock);
      expect(debt.aim).not.toBeNull();
      expected.owed![0]!.aim = structuredClone(debt.aim);
      expect(w.things).toEqual(expected);
      expect(w.sound).toEqual(sound);
    }
    expect([a.debt.aim!.thing, b.debt.aim!.thing]).toEqual([first.id, second.id]);
    expect(JSON.stringify(a.w.things)).toEqual(JSON.stringify(repeat.w.things));
    supplyOwedReach(a.w.things, "Sal", only(second.p));
    stepOwed(a.w, 2, clock);
    stepOwed(repeat.w, 2, clock);
    expect(a.w.things).toEqual(b.w.things);
    expect(repeat.debt.aim!.thing).toBe(first.id);
  });

  it("normal multi-hand gameplay (night.first, seed 2): all table happenings and sound events are finite, in-room, bounded, flood-free, and drop zero transitions", () => {
    const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const world: World = night.engine.world;

    let handsEnded = 0;
    let totalHappenings = 0;
    let totalSoundEvents = 0;
    let tableSoundEvents = 0;
    let dealtHappenings = 0;
    let dealSoundEvents = 0;
    let seenSoundIdx = 0;
    const soundIds = new Set<string>();
    const happeningKinds = new Set<string>();
    let maxHappeningsInSingleTick = 0;

    for (let i = 0; i < 60000 && handsEnded < 3; i++) {
      night.engine.step(1);
      const tick = world.tick - 1;

      for (const e of world.game.happenings as GameEvent[]) {
        if (e.kind === "hand_ended") handsEnded++;
      }

      if (world.things.happened.length > maxHappeningsInSingleTick) {
        maxHappeningsInSingleTick = world.things.happened.length;
      }

      for (const h of world.things.happened) {
        assertValidHappening(h, `gameplay tick ${tick}`);
        totalHappenings++;
        happeningKinds.add(h.what);
        if (h.what === "dealt") dealtHappenings++;
      }

      for (; seenSoundIdx < world.sound.events.length; seenSoundIdx++) {
        const s = world.sound.events[seenSoundIdx];
        assertValidSoundEvent(s, `gameplay tick ${tick}`);
        totalSoundEvents++;
        soundIds.add(s.id);
        if (isTableSoundId(s.id)) tableSoundEvents++;
        if (s.id === "cards.deal") dealSoundEvents++;
      }
    }

    expect(handsEnded).toBe(3);
    expect(totalHappenings).toBeGreaterThan(100);
    expect(totalSoundEvents).toBeGreaterThan(100);
    expect(tableSoundEvents).toBeGreaterThan(50);

    // Every dealt card row produces a 1-to-1 cards.deal sound event (zero dropped transitions).
    expect(dealtHappenings).toBeGreaterThanOrEqual(60);
    expect(dealSoundEvents).toBe(dealtHappenings);

    // Core table sound families must be exercised across 3 hands.
    expect(soundIds.has("cards.riffle")).toBe(true);
    expect(soundIds.has("cards.deal")).toBe(true);
    expect(soundIds.has("cards.flip")).toBe(true);
    expect(soundIds.has("money.push")).toBe(true);
    expect(soundIds.has("money.rake")).toBe(true);

    // Real table happening transitions must be present.
    expect(happeningKinds.has("dealt")).toBe(true);
    expect(happeningKinds.has("landed")).toBe(true);

    // Bounded per-tick event volume during gameplay (no collision floods).
    expect(maxHappeningsInSingleTick).toBeLessThanOrEqual(40);
  }, 30_000);

  it("1,000-tick rapid physics, knock, drop, rail-scrape, tip/spill & stray-return churn: finite in-room coordinates, valid bounds, zero impact/bounce floods, world-owned cooldown state, and zero dropped transitions", () => {
    const res = runChurn(77, 1000);

    // All happenings & sound events were validated per-tick inside runChurn.
    expect(res.allHappened.length).toBeGreaterThan(50);

    // No substep/piece hit flood: <= 1 impact per (id, what, on) per tick.
    for (const [key, maxCount] of res.maxImpactPerKeyPerTick) {
      expect(maxCount, `per-tick flood on ${key}`).toBeLessThanOrEqual(1);
    }

    // Cross-tick impact cooldown strictly respected for identical (id, what, on).
    expect(res.cooldownViolation).toBe(0);

    // No floor micro-bounce left_table flood: bounded well below raw bounce count.
    const leftTableCount = res.allHappened.filter((x) => x.h.what === "left_table").length;
    expect(leftTableCount).toBeLessThanOrEqual(80);

    // Real game-state transitions were never dropped during churn.
    const dealtRows = res.allHappened.filter((x) => x.h.what === "dealt");
    const dealSounds = res.allSounds.filter((x) => x.s.id === "cards.deal");
    expect(dealtRows.length).toBe(2);
    expect(dealSounds.length).toBe(2);
    expect(res.allHappened.some((x) => x.h.what === "knock")).toBe(true);
    expect(res.allHappened.some((x) => x.h.what === "tipped")).toBe(true);
    expect(res.allHappened.some((x) => x.h.what === "spill")).toBe(true);
    expect(res.allHappened.some((x) => x.h.what === "came_back")).toBe(true);

    // Cooldown state lives inside world.things (t.data) and is cleanly JSON-serializable.
    const hasWorldCooldownState = res.world.things.list.some(
      (t) => typeof t.data.lastHitTick === "number" || typeof t.data.lastLandTick === "number",
    );
    expect(hasWorldCooldownState).toBe(true);
    expect(() => JSON.stringify(res.world.things)).not.toThrow();

    // Verify src/scenes/table/ introduces zero side-WeakMap cooldown/audio state (kit/03-METHOD.md).
    // A WeakMap is allowed only by name, and only made once when its module loads (a line that starts
    // in column 0 with `const <name> = new WeakMap`), never inside a function (per call, per build or
    // per frame). The names: the table's own read-only `seen` cache in things.ts, and Sal's
    // `grabHoldCache` in draw.ts (his hold pose at the grab row, kept per built Sal; ruled by the lead
    // on Dec 4, 2026, 3:47 PM MT). `seen` must be there; `grabHoldCache` is there only on a tree
    // that carries Sal's scene.
    // `servePlans` of bought.ts stood here from ruling B371, 2 until ruling B371, 4: the search for a
    // landing place in slices is gone, the table keeps nothing between the ticks of a serve, and the name
    // is taken out of the list.
    // `thenHoldCache` in draw.ts (the lead's B960 (2), Dec 5, 2026): a built man's left hold as his slice and a
    // tick gone by give it, kept per built man under the whole of that question as its key (48 at the most),
    // for a card that has left his fan; no cooldown and no sound is in it.
    // `keptOutlines` in landing.ts (the lead's B1881 (1), Dec 6, 2026: "The kept outlines: ALLOWED, one map by
    // name ... No second map without a ruling."): a thing's outline seen from above, kept per thing under its
    // kind, its id, its place and its turn; no cooldown and no sound is in it. Its rows: tests/table.keptoutlines.
    // B11779: only the per-night reach readings registered by the men's scenes (B10736,
    // B10743). The debt, choice of stack, ticks and cooldowns must stay in the world.
    const ALLOWED_WEAKMAPS: Record<string, string> = { seen: "things.ts", grabHoldCache: "draw.ts", thenHoldCache: "draw.ts", keptOutlines: "landing.ts", reaches: "owed.ts" };
    const tableDir = join(process.cwd(), "src", "scenes", "table");
    const tsFiles = readdirSync(tableDir).filter((f) => f.endsWith(".ts")).sort();
    const weakMapDecls: string[] = [];
    const notAllowed: string[] = [];
    for (const file of tsFiles) {
      const src = readFileSync(join(tableDir, file), "utf8");
      src.split("\n").forEach((line, i) => {
        if (!/new\s+WeakMap\b/.test(line)) return;
        const atModuleLevel = /^(?:export\s+)?const\s+([A-Za-z_$][\w$]*)\s*=\s*new\s+WeakMap\b/.exec(line);
        const name = atModuleLevel?.[1];
        if (name !== undefined && ALLOWED_WEAKMAPS[name] === file) weakMapDecls.push(`${file}:${name}`);
        else notAllowed.push(`${file}:${i + 1}:${line.trim()}`);
      });
    }
    expect(notAllowed, "a WeakMap in src/scenes/table/ that is not a named, module-level one").toEqual([]);
    expect(weakMapDecls).toContain("things.ts:seen");
    expect(weakMapDecls).toContain("owed.ts:reaches");
    expect(readFileSync(join(tableDir, "owed.ts"), "utf8")).toMatch(/^const reaches = new WeakMap<ThingsSlice, Map<ManName, OwedReach>>\(\);$/m);
    expect(new Set(weakMapDecls).size, "each named map made once").toBe(weakMapDecls.length);
  });

  it("distinct collision targets are not suppressed by per-surface cooldown and floor left_table resets when prop returns to table", () => {
    const ctx = makeCtx(11);
    const world = emptyWorld(config, 11);
    setTable(world.things);
    const things = world.things;
    const prop = things.list.find((t) => t.kind === "die") ?? things.list.find((t) => t.kind === "lighter")!;
    expect(prop).toBeDefined();

    // Throw prop high-speed into rail: should emit at most 1 rail hit on the first tick, never 12.
    hold(things, prop.id, "right", { p: [TABLE.feltRadius - 0.01, TABLE.feltY + 0.02, 0], q: noTurn() });
    release(things, prop.id, [16, -2, 8]);
    world.tick = 1;
    tableSystem.step(world, stillInputs(1, config), 1, ctx);
    const railHitsTick1 = things.happened.filter((h) => h.id === prop.id && h.what === "hit" && h.on === "rail");
    expect(railHitsTick1.length).toBeLessThanOrEqual(1);

    // Launch prop off the table onto the floor and step 180 ticks: left_table should fire once, not on every floor bounce.
    hold(things, prop.id, "right", { p: [TABLE.radius + 0.4, TABLE.feltY + 0.3, 0], q: noTurn() });
    release(things, prop.id, [0.5, 0, 0]);
    let leftCount = 0;
    for (let tick = 2; tick < 182; tick++) {
      world.tick = tick;
      tableSystem.step(world, stillInputs(tick, config), tick, ctx);
      leftCount += things.happened.filter((h) => h.id === prop.id && h.what === "left_table").length;
    }
    expect(leftCount).toBe(1);

    // Return prop to table, then drop off table again: left_table fires once more.
    layAt(things, prop, 0, 0, noTurn());
    hold(things, prop.id, "right", { p: [TABLE.radius + 0.4, TABLE.feltY + 0.3, 0], q: noTurn() });
    release(things, prop.id, [0.5, 0, 0]);
    let secondLeftCount = 0;
    for (let tick = 182; tick < 362; tick++) {
      world.tick = tick;
      tableSystem.step(world, stillInputs(tick, config), tick, ctx);
      secondLeftCount += things.happened.filter((h) => h.id === prop.id && h.what === "left_table").length;
    }
    expect(secondLeftCount).toBe(1);
  });

  it("bit-exact determinism of sound events and table happenings across two independent runs (normal gameplay and 1,000-tick churn)", () => {
    // 1. Two independent runs of real gameplay (2 full hands).
    const recordGameplay = (seed: number): RecordedTick[] => {
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = night.engine.world;
      const out: RecordedTick[] = [];
      let handsEnded = 0;
      let seenSoundIdx = 0;
      for (let i = 0; i < 45000 && handsEnded < 2; i++) {
        night.engine.step(1);
        const tick = world.tick - 1;
        for (const e of world.game.happenings as GameEvent[]) {
          if (e.kind === "hand_ended") handsEnded++;
        }
        const newSounds: SoundEvent[] = [];
        for (; seenSoundIdx < world.sound.events.length; seenSoundIdx++) {
          newSounds.push(cloneSound(world.sound.events[seenSoundIdx]));
        }
        if (world.things.happened.length > 0 || newSounds.length > 0) {
          out.push({
            tick,
            happened: world.things.happened.map((h) => ({ ...h, at: [...h.at] as Vec3 })),
            sounds: newSounds,
          });
        }
      }
      expect(handsEnded).toBe(2);
      return out;
    };

    const playA = recordGameplay(2);
    const playB = recordGameplay(2);
    expect(playA.length).toBeGreaterThan(50);
    expect(playA).toEqual(playB);

    // 2. Two independent runs of the 1,000-tick rapid physics/knock/drop/stray-return churn.
    const churnA = runChurn(77, 1000);
    const churnB = runChurn(77, 1000);
    expect(churnA.log.length).toBeGreaterThan(30);
    expect(churnA.log).toEqual(churnB.log);
  }, 30_000);
});

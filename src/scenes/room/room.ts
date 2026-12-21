// What moves in the room, stepped at the tick (kit/03, Determinism): the fan, the lamp and its chain, the beads,
// the neon and the radio. Everything here is a function of the tick, the seed and what was done to the room:
// the hands of world.hands, the loose things of world.things, and the presses of that tick.
// No drawing and no three.js here: this file runs in Node, in the tests and the takes (CONTRACT.md, C).
// Nothing plays a sound: a sound is a row in the log (addSound), with its id and the place it sounds from.
import soundList from "../../../sound/sounds.json";
import { valueAt } from "../../core/random";
import { addSound, HAND_SIDES, type Ctx, type HandSide, type Inputs, type RoomSlice, type Vec3, type World } from "../../core/world";
import { beads, door, fan, lamp, neon, places, shell, timing } from "./layout";

// ---- ids ----
/** The room's sounds, by their ids in sound/sounds.json. tests/room.test.ts checks every one is on the list. */
export const SOUND = {
  fanTick: "fan.tick",
  fanBed: "bed.fan_motor",
  neonBed: "bed.neon",
  neonFlicker: "neon.flicker",
  streetBed: "bed.street",
  streetCar: "street.car_pass",
  streetHorn: "street.horn_far",
  streetSiren: "street.siren_pass",
  radioBed: "bed.radio_static",
  roomTone: "bed.room_tone",
  lampChain: "lamp.chain",
  lampSwing: "lamp.swing",
  beadsClick: "beads.click",
} as const;
/** The key of the radio's music in the sound log: one piece plays at a time under it. */
export const RADIO_KEY = "radio";
/**
 * Which rows of the sound log the room writes.
 * "seen": only what the room alone sees happen: the chain's click, the lamp's swing, the beads, the neon's stutter. The sound
 * system (src/sound/system.ts) writes what follows from world.room alone: the beds, the fan's tick from fan.angle, the neon's
 * hum from lamp.on, the radio's piece from radio.pieceId and radio.since.
 * "all": those three kinds too (fan.tick, the `set` of bed.neon, the radio's play and stop), for a build with no sound system.
 * Never register both writers: each turn would tick twice.
 */
export type RoomRows = "seen" | "all";
/** The named source of the radio (CONTRACT.md, E). */
export const RADIO_SOURCE = "radio";
/** What a hand holds when the hands system says it holds the lamp's pull chain (config.hands.coreGrips, "lamp chain"). */
export const CHAIN_THING = "lamp.chain";
/** Presses a script may give (Inputs.presses) to do what a hand would: one pull of the chain, a knock, a stir of the beads. */
export const PRESS = { chain: "lamp.chain", knock: "lamp.knock", beads: "beads.pass" } as const;

const gravity = 9.81;
const turn = Math.PI * 2;
const kept = new Map<string, number>((soundList.sounds as { id: string; keep?: number }[]).map((s) => [s.id, Math.max(1, s.keep ?? 1)]));
/** How many takes of a sound are kept; the room picks one by the seed each time. */
export const takesOf = (id: string) => kept.get(id) ?? 1;

export const ticksOf = (seconds: number, tickHz: number) => Math.max(1, Math.round(seconds * tickHz));
/** Ticks one turn of the fan takes: a whole number, so its tick sounds are evenly spaced. */
export const fanTurnTicks = (tickHz: number) => ticksOf(1 / fan.turnsPerSecond, tickHz);

/** Minimum intervals (in seconds) between repeated interactive room sound triggers to prevent audio-log flooding. */
export const SOUND_COOLDOWN_SECONDS = {
  lampChain: 0.15,
  lampSwing: 0.25,
  beadsClick: 0.2,
  neonBedSet: 0.15,
} as const;

/** Smoke disturbance & night-thickening constants (room simulation; no three.js). */
export const SMOKE_DISTURB = {
  maxSwirls: 4,
  lifetimeSeconds: 3.0,
  handMinSpeed: 0.35,
  thingMinSpeed: 0.5,
  fullSpeed: 3.0,
  layerRadiusM: 0.85,
  minY: 0.8,
  maxY: 1.85,
  mergeM: 0.22,
  handRadiusM: 0.34,
  thingRadiusM: 0.28,
  fullNightSeconds: 900,
  fullNightHands: 12,
} as const;

export interface SmokeSwirl {
  at: Vec3;
  dir: Vec3;
  strength: number;
  radius: number;
  tick: number;
}

export interface SmokeRoomState {
  swirls: SmokeSwirl[];
  nightThick: number;
}

type RoomWithSmoke = RoomSlice & { smoke?: SmokeRoomState };

/** Reads (or returns a clean default for) the room's smoke state on world.room. */
export const smokeStateOf = (room: Pick<RoomSlice, "lamp"> | undefined): SmokeRoomState => {
  const s = (room as RoomWithSmoke | undefined)?.smoke;
  if (!s || !Array.isArray(s.swirls)) return { swirls: [], nightThick: 0 };
  return s;
};

const canEmitSound = (room: RoomSlice, key: string, tick: number, cooldownSeconds: number, hz: number): boolean => {
  if (!room.soundLastAt) room.soundLastAt = {};
  const last = room.soundLastAt[key];
  const cooldownTicks = ticksOf(cooldownSeconds, hz);
  if (last !== undefined && Number.isFinite(last) && tick >= last && tick - last < cooldownTicks) return false;
  room.soundLastAt[key] = tick;
  return true;
};

// ---- places that move ----
const placeOf = (id: string) => {
  const row = places.find((p) => p.id === id);
  if (!row) throw new Error(`room: no place named ${id}`);
  return row;
};
const finiteOr = (v: number, fallback: number): number => (Number.isFinite(v) ? v : fallback);
const isFiniteVec3 = (v: Readonly<Vec3>): boolean => Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);
const clamp = (v: number, low: number, high: number, fallback = low): number => (Number.isNaN(v) ? fallback : Math.min(high, Math.max(low, v)));
const safeTickOf = (tick: number): number => (Number.isFinite(tick) ? clamp(tick, -1e12, 1e12, 0) : 0);

/** A point of the hanging lamp, given where it is under the pivot when the lamp hangs straight. */
const swung = (room: Pick<RoomSlice, "lamp">, below: Vec3): Vec3 => {
  const a = finiteOr(room.lamp.swing, 0);
  const b = finiteOr(room.lamp.swingZ, 0);
  // Turn about z by a (toward +x), then about x by -b (toward +z): the same turn the drawn lamp gets.
  const x = below[0] * Math.cos(a) - below[1] * Math.sin(a);
  const y = below[0] * Math.sin(a) + below[1] * Math.cos(a);
  const z = below[2];
  return [lamp.pivot[0] + x, lamp.pivot[1] + y * Math.cos(b) + z * Math.sin(b), lamp.pivot[2] - y * Math.sin(b) + z * Math.cos(b)];
};
const restBelow = {
  rim: [0, lamp.rimY - lamp.pivot[1], 0] as Vec3,
  shade: [0, lamp.rimY + lamp.shadeHigh / 2 - lamp.pivot[1], 0] as Vec3,
  bulb: [0, lamp.rimY + lamp.bulbAboveRim - lamp.pivot[1], 0] as Vec3,
  pullTop: [lamp.pull.x, lamp.rimY - lamp.pivot[1], lamp.pull.z] as Vec3,
};

export interface LampPlaces {
  /** Where the chain is fixed to the ceiling. */
  pivot: Vec3;
  /** The middle of the shade, the bulb (where the lamp's light comes from), and the middle of the rim. */
  shade: Vec3;
  bulb: Vec3;
  rim: Vec3;
  /** The top of the pull chain, under the shade, and its handle (where a hand takes it), drawn down by the hand that holds it. */
  pullTop: Vec3;
  handle: Vec3;
}
/** Where the lamp is now, from the state alone. With no state: where it hangs at rest. */
export const lampPlaces = (room?: Pick<RoomSlice, "lamp">): LampPlaces => {
  const r = room ?? { lamp: { swing: 0, swingZ: 0, chainPull: 0 } as RoomSlice["lamp"] };
  const pullTop = swung(r, restBelow.pullTop);
  return {
    pivot: [...lamp.pivot] as Vec3,
    shade: swung(r, restBelow.shade),
    bulb: swung(r, restBelow.bulb),
    rim: swung(r, restBelow.rim),
    pullTop,
    // The chain hangs straight down from its top whatever the shade does.
    handle: [pullTop[0], pullTop[1] - lamp.pull.below - clamp(r.lamp.chainPull, 0, timing.lamp.maxPullM, 0), pullTop[2]],
  };
};

export type LampLight = "on" | "dimming" | "off" | "brightening";
/** The lamp as the light groups of Phase 3 read it: its light from 0 to 1, what it is doing, where the bulb is, whether it swings. */
export const lampState = (room: Pick<RoomSlice, "lamp">) => {
  const l = room.lamp;
  const level = clamp(l.level, 0, 1, l.on ? 1 : 0);
  const light: LampLight = l.on ? (level >= 1 ? "on" : "brightening") : level <= 0 ? "off" : "dimming";
  return {
    light,
    level,
    on: l.on,
    swinging: finiteOr(l.swing, 0) !== 0 || finiteOr(l.swingZ, 0) !== 0 || finiteOr(l.swingSpeed, 0) !== 0 || finiteOr(l.swingZSpeed, 0) !== 0,
    bulb: lampPlaces(room).bulb,
    pulls: l.pulls,
  };
};

const radioRow = placeOf("radio");
const beadsRow = placeOf("beads");
/** Where the radio is: its sound, the static under it, and the music all come from here. */
export const radioAt: Vec3 = [...radioRow.at] as Vec3;
export const fanAt: Vec3 = [...fan.hub] as Vec3;
export const neonAt: Vec3 = [...neon.at] as Vec3;
export const beadsAt: Vec3 = [beadsRow.at[0], beadsRow.at[1], beadsRow.at[2]];
/** The street is heard through the outside wall: its middle, and the line a passing car or siren moves along, outside it. */
export const streetAt: Vec3 = [0, 1.2, shell.zOutside + shell.wallThick];
export const streetPath: { from: Vec3; to: Vec3 } = { from: [shell.xLeft - 6, 1, shell.zOutside + 3], to: [shell.xRight + 6, 1, shell.zOutside + 3] };

/**
 * Where a sound of the room sounds from (kit/12, section 8): the beds and the room's own sounds, by id.
 * null: it has no place (the room tone is everywhere). undefined: not a sound of the room.
 */
export const soundPlace = (id: string, room?: Pick<RoomSlice, "lamp">): Vec3 | null | undefined => {
  switch (id) {
    case SOUND.roomTone:
      return null;
    case SOUND.fanBed:
    case SOUND.fanTick:
      return [...fanAt] as Vec3;
    case SOUND.neonBed:
    case SOUND.neonFlicker:
      return [...neonAt] as Vec3;
    case SOUND.streetBed:
    case SOUND.streetCar:
    case SOUND.streetHorn:
    case SOUND.streetSiren:
      return [...streetAt] as Vec3;
    case SOUND.radioBed:
    case RADIO_KEY:
    case RADIO_SOURCE:
      return [...radioAt] as Vec3;
    case SOUND.lampChain:
      return lampPlaces(room).handle;
    case SOUND.lampSwing:
      return lampPlaces(room).shade;
    case SOUND.beadsClick:
      return [...beadsAt] as Vec3;
    default:
      return undefined;
  }
};
/** How loud a bed is, 0 to 1, before the mix's own levels. The neon's hum is louder when the lamp is off (sound/sounds.json, bed.neon). */
export const bedGain = (id: string, room: Pick<RoomSlice, "lamp">): number =>
  id === SOUND.neonBed ? 0.6 + 0.4 * (1 - clamp(room.lamp.level, 0, 1, room.lamp.on ? 1 : 0)) : 1;

/** How far the radio is into its piece's file at a tick, in ticks; null in the gap of static. */
export const radioPlaceInPiece = (room: Pick<RoomSlice, "radio">, tick: number): number | null => (room.radio.pieceId === null ? null : tick - room.radio.since);

// ---- the night begins ----
const shuffled = (ids: readonly string[], pick: (n: number) => number, notFirst: string | null): string[] => {
  const order = [...ids];
  for (let i = order.length - 1; i > 0; i--) {
    const j = pick(i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  // The piece that has just played does not open the next round.
  if (notFirst !== null && order.length > 1 && order[0] === notFirst) [order[0], order[1]] = [order[1], order[0]];
  return order;
};
const span = (ctx: Ctx, stream: string, [low, high]: readonly [number, number]) => ctx.random.stream(stream).range(low, high);
const pieceTicks = (ctx: Ctx, id: string) => ticksOf(ctx.config.music.radio.find((p) => p.id === id)?.seconds ?? 0, ctx.clock.tickHz);

/** Fills world.room for a fresh night. */
export const initRoom = (world: World, ctx: Ctx): void => {
  const hz = ctx.clock.tickHz;
  const order = shuffled(
    ctx.config.music.radio.map((p) => p.id),
    (n) => ctx.random.stream("room.radio").int(n),
    null,
  );
  world.room = {
    lamp: { on: true, swing: 0, swingSpeed: 0, pulls: 0, swingZ: 0, swingZSpeed: 0, level: 1, changedAt: -1, chainHeldBy: null, chainGrabY: 0, chainPull: 0, chainArmed: true, touched: false },
    fan: { on: true, angle: 0, speed: (turn * hz) / fanTurnTicks(hz), phase: 0, turns: 0 },
    beads: { swing: 0, swingSpeed: 0, touched: false, nextStirAt: ticksOf(span(ctx, "room.beads", timing.beads.stirEverySeconds) / 2, hz) },
    neon: { on: true, flickerFrom: 0, flickerUntil: 0, level: 1, nextFlickerAt: ticksOf(span(ctx, "room.neon", timing.neon.flickerEverySeconds) / 4, hz) },
    // The radio is already playing when the player sits down: the first piece starts part way through.
    radio: { pieceId: null, since: 0 },
    radioQueue: { order, index: -1, offsetTicks: Math.floor(pieceTicks(ctx, order[0]) * span(ctx, "room.radio", timing.radio.startShare)), endsAt: 0, nextAt: 0 },
    marks: [],
    handsWas: {
      left: isFiniteVec3(world.hands.left.wrist.p) ? ([...world.hands.left.wrist.p] as Vec3) : [0, 0, 0],
      right: isFiniteVec3(world.hands.right.wrist.p) ? ([...world.hands.right.wrist.p] as Vec3) : [0, 0, 0],
    },
    soundLastAt: {},
  };
  (world.room as RoomWithSmoke).smoke = { swirls: [], nightThick: 0 };
};

// ---- one tick ----
const distance = (a: Readonly<Vec3>, b: Readonly<Vec3>) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const pickTake = (ctx: Ctx, stream: string, id: string) => (takesOf(id) > 1 ? ctx.random.stream(stream).int(takesOf(id)) : 0);

const stepFan = (world: World, ctx: Ctx, rows: RoomRows) => {
  const f = world.room.fan;
  if (!Number.isFinite(f.phase) || f.phase < 0) f.phase = 0;
  if (!Number.isFinite(f.turns) || f.turns < 0) f.turns = 0;
  if (!Number.isFinite(f.angle)) f.angle = 0;
  if (!f.on) return;
  const turnTicks = fanTurnTicks(ctx.clock.tickHz);
  f.phase += 1;
  if (f.phase >= turnTicks) {
    f.phase = 0;
    f.turns += 1;
    // Once on every turn, as the blade that wobbles comes round (sound/sounds.json, fan.tick).
    if (rows === "all") addSound(world, { id: SOUND.fanTick, at: [...fanAt] as Vec3, take: pickTake(ctx, "room.fan", SOUND.fanTick), gain: 1 });
  }
  f.angle = (turn * f.phase) / turnTicks;
};

/** One pull of the chain: the lamp is asked to go out, or to come on. The light follows over the ticks after. */
const pullChain = (world: World, tick: number, ctx: Ctx, rows: RoomRows): boolean => {
  const hz = ctx.clock.tickHz;
  // Gate the switch itself on the lamp.chain cooldown so no pull changes the light without writing its click,
  // and on the room-alone path the neon hum's last set always matches the lamp's last state (M163 1d).
  if (!canEmitSound(world.room, SOUND.lampChain, tick, SOUND_COOLDOWN_SECONDS.lampChain, hz)) return false;
  const l = world.room.lamp;
  l.on = !l.on;
  l.pulls += 1;
  l.changedAt = tick;
  if (!l.on) l.darkSince = tick;
  addSound(world, { id: SOUND.lampChain, at: lampPlaces(world.room).handle, take: chainTake(world, ctx) });
  // The neon's hum comes up as the lamp goes out, and back down as it comes on, over the same ticks as the light.
  if (rows === "all") {
    addSound(world, {
      action: "set",
      id: SOUND.neonBed,
      key: SOUND.neonBed,
      at: [...neonAt] as Vec3,
      gain: bedGain(SOUND.neonBed, { lamp: { ...l, level: l.on ? 1 : 0 } }),
      fadeTicks: ticksOf(l.on ? timing.lamp.brightenSeconds : timing.lamp.dimSeconds, hz),
    });
  }
  return true;
};
const chainLetGo = (world: World, tick: number, ctx: Ctx) => {
  const l = world.room.lamp;
  l.chainHeldBy = null;
  l.chainPull = 0;
  l.chainArmed = true;
  // After a pull the chain swings, and the lamp with it a little (sound/sounds.json, lamp.swing).
  l.swingSpeed += timing.lamp.pullKick * (ctx.random.stream("room.lamp").chance(0.5) ? 1 : -1);
  if (canEmitSound(world.room, SOUND.lampSwing, tick, SOUND_COOLDOWN_SECONDS.lampSwing, ctx.clock.tickHz)) {
    addSound(world, { id: SOUND.lampSwing, at: lampPlaces(world.room).handle, gain: 0.6 });
  }
};

const stepLamp = (world: World, inputs: Inputs, tick: number, ctx: Ctx, rows: RoomRows) => {
  const room = world.room;
  const l = room.lamp;
  const hz = ctx.clock.tickHz;
  const T = timing.lamp;
  const presses = [...inputs.presses, ...world.hands.presses];

  if (!Number.isFinite(l.swing)) l.swing = 0;
  if (!Number.isFinite(l.swingSpeed)) l.swingSpeed = 0;
  if (!Number.isFinite(l.swingZ)) l.swingZ = 0;
  if (!Number.isFinite(l.swingZSpeed)) l.swingZSpeed = 0;
  if (!Number.isFinite(l.chainGrabY)) l.chainGrabY = 0;
  l.chainPull = clamp(l.chainPull, 0, T.maxPullM, 0);
  l.level = clamp(l.level, 0, 1, l.on ? 1 : 0);

  // The chain. A hand has hold of it when the hands system says so, or when it pinches at the handle.
  const holdsChain = (side: HandSide) => world.hands[side].holds === CHAIN_THING;
  const canPull = (side: HandSide) => {
    const m = world.hands.more[side];
    return world.hands[side].tracked && !m.recoveryStep && !m.recovering && !m.awaitingOpen;
  };
  if (l.chainHeldBy === null) {
    const handle = lampPlaces(room).handle;
    for (const side of HAND_SIDES) {
      const h = world.hands[side];
      if (!canPull(side) || !isFiniteVec3(h.wrist.p)) continue;
      const pinchOk = Number.isFinite(h.pinch) && h.pinch >= T.pinchOn;
      if (holdsChain(side) || (h.holds === null && pinchOk && distance(h.wrist.p, handle) <= T.grabM)) {
        l.chainHeldBy = side;
        l.chainGrabY = h.wrist.p[1];
        l.chainPull = 0;
        break;
      }
    }
  } else if (!canPull(l.chainHeldBy)) {
    // Wrist correction isn't a stroke or a deliberate release. Cancel without a swing or sound.
    l.chainHeldBy = null;
    l.chainGrabY = 0;
    l.chainPull = 0;
    l.chainArmed = true;
  } else {
    const h = world.hands[l.chainHeldBy];
    if (!holdsChain(l.chainHeldBy) && (!Number.isFinite(h.pinch) || h.pinch < T.pinchOff)) chainLetGo(world, tick, ctx);
    else if (isFiniteVec3(h.wrist.p)) {
      l.chainPull = clamp(l.chainGrabY - h.wrist.p[1], 0, T.maxPullM, 0);
      if (l.chainArmed && l.chainPull >= T.pullM) {
        if (pullChain(world, tick, ctx, rows)) l.chainArmed = false;
      } else if (!l.chainArmed && l.chainPull <= T.rearmM) l.chainArmed = true;
    }
  }
  if (presses.includes(PRESS.chain)) {
    pullChain(world, tick, ctx, rows);
    l.swingSpeed += T.pullKick;
    if (canEmitSound(room, SOUND.lampSwing, tick, SOUND_COOLDOWN_SECONDS.lampSwing, hz)) {
      addSound(world, { id: SOUND.lampSwing, at: lampPlaces(room).handle, gain: 0.6 });
    }
  }

  // Knocks: a hand or a thrown thing at the shade gives the lamp some of its sideways speed.
  const shade = lampPlaces(room).shade;
  let touching = false;
  let pushX = 0;
  let pushZ = 0;
  for (const side of HAND_SIDES) {
    const p = world.hands[side].wrist.p;
    if (!isFiniteVec3(p) || !isFiniteVec3(room.handsWas[side]) || distance(p, shade) > T.knockM) continue;
    touching = true;
    const dx = T.handPush * (p[0] - room.handsWas[side][0]) * hz;
    const dz = T.handPush * (p[2] - room.handsWas[side][2]) * hz;
    if (Number.isFinite(dx)) pushX += dx;
    if (Number.isFinite(dz)) pushZ += dz;
  }
  for (const thing of world.things.list) {
    if (thing.heldBy !== null || thing.asleep || !isFiniteVec3(thing.p) || !isFiniteVec3(thing.v) || distance(thing.p, shade) > T.knockM) continue;
    touching = true;
    const vx = T.thingPush * thing.v[0];
    const vz = T.thingPush * thing.v[2];
    if (Number.isFinite(vx)) pushX += vx;
    if (Number.isFinite(vz)) pushZ += vz;
  }
  if (presses.includes(PRESS.knock)) {
    touching = true;
    pushX += 0.5;
  }
  if (Number.isFinite(pushX)) l.swingSpeed += pushX / lamp.swingLength;
  if (Number.isFinite(pushZ)) l.swingZSpeed += pushZ / lamp.swingLength;
  const struck = Math.hypot(pushX, pushZ);
  if (touching && !l.touched && Number.isFinite(struck) && struck > 0.02 && canEmitSound(room, SOUND.lampSwing, tick, SOUND_COOLDOWN_SECONDS.lampSwing, hz)) {
    addSound(world, { id: SOUND.lampSwing, at: shade, gain: clamp(0.3 + struck, 0, 1) });
  }
  l.touched = touching;

  // The swing: a pendulum on its chain, dying away.
  const dt = 1 / hz;
  const w2 = gravity / lamp.swingLength;
  const stepAxis = (angle: number, speed: number): [number, number] => {
    if (!Number.isFinite(angle) || !Number.isFinite(speed)) return [0, 0];
    speed += (-w2 * Math.sin(angle) - T.damping * speed) * dt;
    angle += speed * dt;
    if (!Number.isFinite(angle) || !Number.isFinite(speed)) return [0, 0];
    return [angle, speed];
  };
  [l.swing, l.swingSpeed] = stepAxis(l.swing, l.swingSpeed);
  [l.swingZ, l.swingZSpeed] = stepAxis(l.swingZ, l.swingZSpeed);
  // Hold the whole 2D swing, both axes together, to maxSwing (M167 pt 2).
  const swingMag = Math.hypot(l.swing, l.swingZ);
  if (swingMag > T.maxSwing) {
    const nx = l.swing / swingMag;
    const nz = l.swingZ / swingMag;
    l.swing = nx * T.maxSwing;
    l.swingZ = nz * T.maxSwing;
    const outward = l.swingSpeed * nx + l.swingZSpeed * nz;
    if (outward > 0) {
      l.swingSpeed -= outward * nx;
      l.swingZSpeed -= outward * nz;
    }
  }
  const restSpeed = T.restSwing * Math.sqrt(w2);
  if (Math.abs(l.swing) < T.restSwing && Math.abs(l.swingSpeed) < restSpeed) [l.swing, l.swingSpeed] = [0, 0];
  if (Math.abs(l.swingZ) < T.restSwing && Math.abs(l.swingZSpeed) < restSpeed) [l.swingZ, l.swingZSpeed] = [0, 0];

  // The light: it never jumps. It ramps to dark after a pull, and back up after the next (kit/02, Comfort).
  if (l.on && l.level < 1) l.level += 1 / ticksOf(T.brightenSeconds, hz);
  else if (!l.on && l.level > 0) l.level -= 1 / ticksOf(T.dimSeconds, hz);
  if (l.level > 1 - 1e-9) l.level = 1;
  if (l.level < 1e-9) l.level = 0;
  l.level = clamp(l.level, 0, 1, l.on ? 1 : 0);
};

const beadsHalfWide = door.width / 2 + 0.05;
const stepBeads = (world: World, inputs: Inputs, tick: number, ctx: Ctx) => {
  const b = world.room.beads;
  const hz = ctx.clock.tickHz;
  const T = timing.beads;
  if (!Number.isFinite(b.swing)) b.swing = 0;
  if (!Number.isFinite(b.swingSpeed)) b.swingSpeed = 0;
  if (!Number.isFinite(b.nextStirAt)) b.nextStirAt = tick;
  // Something passes: a loose thing in the opening sways the strands the way it goes.
  let touching = false;
  let push = 0;
  for (const thing of world.things.list) {
    if (thing.heldBy !== null || thing.asleep || !isFiniteVec3(thing.p) || !isFiniteVec3(thing.v)) continue;
    const [x, y, z] = thing.p;
    if (Math.abs(x - beadsAt[0]) > beadsHalfWide || y > door.height || y < 0 || Math.abs(z - beadsAt[2]) > 0.12) continue;
    touching = true;
    const vz = T.thingPush * thing.v[2];
    if (Number.isFinite(vz)) push += vz;
  }
  if (inputs.presses.includes(PRESS.beads) || world.hands.presses.includes(PRESS.beads)) {
    touching = true;
    push -= 0.4;
  }
  if (Number.isFinite(push)) b.swingSpeed += push / beads.swingLength;
  if (touching && !b.touched && canEmitSound(world.room, SOUND.beadsClick, tick, SOUND_COOLDOWN_SECONDS.beadsClick, hz)) {
    addSound(world, { id: SOUND.beadsClick, at: [...beadsAt] as Vec3, take: pickTake(ctx, "room.beads", SOUND.beadsClick), gain: clamp(0.4 + Math.abs(push) * 2, 0, 1) });
  }
  b.touched = touching;
  // A draught stirs them now and then.
  if (tick >= b.nextStirAt) {
    const s = ctx.random.stream("room.beads");
    b.swingSpeed += s.range(T.stirKick[0], T.stirKick[1]) * (s.chance(0.5) ? 1 : -1);
    b.nextStirAt = tick + ticksOf(s.range(T.stirEverySeconds[0], T.stirEverySeconds[1]), hz);
    if (canEmitSound(world.room, SOUND.beadsClick, tick, SOUND_COOLDOWN_SECONDS.beadsClick, hz)) {
      addSound(world, { id: SOUND.beadsClick, at: [...beadsAt] as Vec3, take: pickTake(ctx, "room.beads", SOUND.beadsClick), gain: 0.35 });
    }
  }
  const dt = 1 / hz;
  const w2 = gravity / beads.swingLength;
  b.swingSpeed += (-w2 * Math.sin(b.swing) - T.damping * b.swingSpeed) * dt;
  b.swing += b.swingSpeed * dt;
  if (!Number.isFinite(b.swing) || !Number.isFinite(b.swingSpeed)) {
    b.swing = 0;
    b.swingSpeed = 0;
  } else if (Math.abs(b.swing) > T.maxSwing) {
    b.swing = Math.sign(b.swing) * T.maxSwing;
    b.swingSpeed = 0;
  } else if (Math.abs(b.swing) < T.restSwing && Math.abs(b.swingSpeed) < T.restSwing * Math.sqrt(w2)) {
    b.swing = 0;
    b.swingSpeed = 0;
  }
};

/**
 * Whether the neon's light is dropped at a tick of a stutter that began at `from`: short drops, never closer than
 * timing.neon.dropEverySeconds, the first always, the rest by the seed. No state but the stutter's first tick.
 */
export const neonStutter = (seed: number, from: number, tick: number, hz: number): boolean => {
  if (!Number.isFinite(seed) || !Number.isFinite(from) || !Number.isFinite(tick) || !Number.isFinite(hz) || hz <= 0) return false;
  const T = timing.neon;
  const every = ticksOf(T.dropEverySeconds, hz);
  const since = tick - from;
  if (since < 0 || since % every >= ticksOf(T.dropSeconds, hz)) return false;
  const drop = Math.floor(since / every);
  return drop === 0 || valueAt(seed, 0x6e656f6e, from, drop) < T.dropShare;
};

const stepNeon = (world: World, tick: number, ctx: Ctx) => {
  const n = world.room.neon;
  const l = world.room.lamp;
  const hz = ctx.clock.tickHz;
  const T = timing.neon;
  if (!Number.isFinite(n.flickerFrom)) n.flickerFrom = tick;
  if (!Number.isFinite(n.flickerUntil)) n.flickerUntil = tick;
  if (!Number.isFinite(n.nextFlickerAt)) n.nextFlickerAt = tick;
  const lampLvl = clamp(l.level, 0, 1, l.on ? 1 : 0);
  // A stutter starts only under the full lamp: with the lamp out the neon lights the whole room, and nothing may flash the whole view (kit/02, Comfort).
  if (n.on && tick >= n.nextFlickerAt && tick >= n.flickerUntil && l.on && lampLvl >= 1) {
    const s = ctx.random.stream("room.neon");
    n.flickerFrom = tick + 1;
    n.flickerUntil = tick + ticksOf(s.range(T.flickerSeconds[0], T.flickerSeconds[1]), hz);
    n.nextFlickerAt = n.flickerUntil + ticksOf(s.range(T.flickerEverySeconds[0], T.flickerEverySeconds[1]), hz);
    addSound(world, { id: SOUND.neonFlicker, at: [...neonAt] as Vec3, take: pickTake(ctx, "room.neon", SOUND.neonFlicker) });
  }
  // If the lamp is pulled in the middle of a stutter, the stutter fades with the lamp's light.
  const raw = !n.on ? 0 : tick + 1 < n.flickerUntil && neonStutter(world.seed, n.flickerFrom, tick + 1, hz) ? 1 - T.depth * lampLvl : 1;
  n.level = clamp(raw, 0, 1, n.on ? 1 : 0);
};

const stepRadio = (world: World, tick: number, ctx: Ctx, rows: RoomRows) => {
  const r = world.room.radio;
  const q = world.room.radioQueue;
  const hz = ctx.clock.tickHz;
  const ids = ctx.config.music.radio.map((p) => p.id);
  if (ids.length === 0) return;
  if (Number.isNaN(q.offsetTicks) || !Number.isFinite(q.offsetTicks) || q.offsetTicks < 0) q.offsetTicks = 0;
  if (Number.isNaN(q.endsAt)) q.endsAt = tick;
  if (Number.isNaN(q.nextAt)) q.nextAt = tick;
  if (!Number.isFinite(q.index) || q.index < -1) q.index = -1;
  if (!Number.isFinite(r.since)) r.since = tick;
  if (world.shop.boomboxPlaying) {
    // kit/13-SHOP.md:69 ("While it plays the radio is down") & kit/12-SOUND.md:86:
    // drop the current piece while Donnie's tape plays so the radio returns with its next piece when the tape stops or is ejected.
    if (r.pieceId !== null) {
      if (rows === "all") addSound(world, { action: "stop", id: r.pieceId, kind: "music", key: RADIO_KEY, at: [...radioAt] as Vec3, source: RADIO_SOURCE, fadeTicks: ticksOf(timing.radio.stopFadeSeconds, hz) });
      r.pieceId = null;
    }
    q.nextAt = tick;
    return;
  }
  if (r.pieceId !== null && tick >= q.endsAt) {
    // The piece is over: a short gap of static (bed.radio_static sounds only in this gap, never under a piece: M57), then the next.
    if (rows === "all") addSound(world, { action: "stop", id: r.pieceId, kind: "music", key: RADIO_KEY, at: [...radioAt] as Vec3, source: RADIO_SOURCE, fadeTicks: ticksOf(timing.radio.stopFadeSeconds, hz) });
    q.nextAt = tick + ticksOf(span(ctx, "room.radio", timing.radio.gapSeconds), hz);
    r.pieceId = null;
  }
  if (r.pieceId === null && tick >= q.nextAt) {
    q.index += 1;
    if (q.index > 0) q.offsetTicks = 0;
    if (q.index >= q.order.length) {
      q.order = shuffled(ids, (n) => ctx.random.stream("room.radio").int(n), q.order[q.order.length - 1] ?? null);
      q.index = 0;
    }
    r.pieceId = q.order[q.index];
    // `since` is the tick the piece's first sample sounded, or would have: the first piece of the night began before the
    // player sat down, so its `since` lies before tick 0 and `tick - since` is the place in the piece for any reader.
    r.since = tick - q.offsetTicks;
    q.endsAt = tick + Math.max(1, pieceTicks(ctx, r.pieceId) - q.offsetTicks);
    if (rows === "all") addSound(world, { id: r.pieceId, kind: "music", key: RADIO_KEY, at: [...radioAt] as Vec3, source: RADIO_SOURCE, gain: 1, offsetTicks: q.offsetTicks });
  }
};

const inSmokeVolume = (p: Readonly<Vec3>): boolean => {
  if (!isFiniteVec3(p)) return false;
  if (p[1] < SMOKE_DISTURB.minY || p[1] > SMOKE_DISTURB.maxY) return false;
  return Math.hypot(p[0] - lamp.pivot[0], p[2] - lamp.pivot[2]) <= SMOKE_DISTURB.layerRadiusM;
};

const pushSmokeSwirl = (swirls: SmokeSwirl[], swirl: SmokeSwirl): void => {
  for (let i = swirls.length - 1; i >= 0; i--) {
    const existing = swirls[i]!;
    if (distance(existing.at, swirl.at) <= SMOKE_DISTURB.mergeM) {
      swirls[i] = swirl;
      return;
    }
  }
  swirls.push(swirl);
  if (swirls.length > SMOKE_DISTURB.maxSwirls) swirls.splice(0, swirls.length - SMOKE_DISTURB.maxSwirls);
};

const stepSmoke = (world: World, tick: number, ctx: Ctx): void => {
  const room = world.room as RoomWithSmoke;
  if (!room.smoke || !Array.isArray(room.smoke.swirls)) room.smoke = { swirls: [], nightThick: 0 };
  const s = room.smoke;
  const hz = Number.isFinite(ctx.clock.tickHz) && ctx.clock.tickHz > 0 ? ctx.clock.tickHz : 60;
  const lifeTicks = ticksOf(SMOKE_DISTURB.lifetimeSeconds, hz);

  // Drop expired disturbances deterministically by tick count.
  s.swirls = s.swirls.filter((sw) => Number.isFinite(sw.tick) && tick >= sw.tick && tick - sw.tick < lifeTicks);

  // Hands moving through the smoke layer or rising threads.
  for (const side of HAND_SIDES) {
    const p = world.hands[side].wrist.p;
    const was = room.handsWas[side];
    if (!inSmokeVolume(p) || !isFiniteVec3(was)) continue;
    const vx = (p[0] - was[0]) * hz;
    const vy = (p[1] - was[1]) * hz;
    const vz = (p[2] - was[2]) * hz;
    const speed = Math.hypot(vx, vy, vz);
    if (!Number.isFinite(speed) || speed < SMOKE_DISTURB.handMinSpeed) continue;
    const strength = clamp((speed - SMOKE_DISTURB.handMinSpeed) / (SMOKE_DISTURB.fullSpeed - SMOKE_DISTURB.handMinSpeed), 0.15, 1, 0.15);
    pushSmokeSwirl(s.swirls, {
      at: [p[0], p[1], p[2]],
      dir: [vx / speed, vy / speed, vz / speed],
      strength,
      radius: SMOKE_DISTURB.handRadiusM,
      tick,
    });
  }

  // Thrown or moving loose things passing through the smoke volume.
  for (const thing of world.things.list) {
    if (thing.heldBy !== null || thing.asleep || !inSmokeVolume(thing.p) || !isFiniteVec3(thing.v)) continue;
    const speed = Math.hypot(thing.v[0], thing.v[1], thing.v[2]);
    if (!Number.isFinite(speed) || speed < SMOKE_DISTURB.thingMinSpeed) continue;
    const strength = clamp((speed - SMOKE_DISTURB.thingMinSpeed) / (SMOKE_DISTURB.fullSpeed - SMOKE_DISTURB.thingMinSpeed), 0.2, 1, 0.2);
    pushSmokeSwirl(s.swirls, {
      at: [thing.p[0], thing.p[1], thing.p[2]],
      dir: [thing.v[0] / speed, thing.v[1] / speed, thing.v[2] / speed],
      strength,
      radius: SMOKE_DISTURB.thingRadiusM,
      tick,
    });
  }

  // Night-long thickening: 0 at tick 0 / hand 1, rising smoothly to 1 over the night.
  const sec = Math.max(0, tick / hz);
  const byTime = Math.min(1, sec / SMOKE_DISTURB.fullNightSeconds);
  const hand = Number.isFinite(world.game?.view?.handNumber) ? Math.max(0, (world.game.view?.handNumber ?? 0) - 1) : 0;
  const byHand = Math.min(1, hand / SMOKE_DISTURB.fullNightHands);
  s.nightThick = clamp(Math.max(byTime, byHand), 0, 1, 0);
};

export interface PlayerCigarState {
  readonly thing: string;
  readonly cut: boolean;
  readonly lit: boolean;
  readonly litTick: number | null;
  readonly drawTick: number | null;
}

/**
 * World-space ember tip of the player's own cigar, or null when no player cigar is lit.
 * Reads optional world.shop.cigar ({ thing, cut, lit, litTick, drawTick } | null, B8064)
 * and follows that exact thing in world.things.list.
 */
export const playerLitCigarTip = (world: Readonly<World>): Vec3 | null => {
  const cigar = (world.shop as { readonly cigar?: PlayerCigarState | null } | undefined)?.cigar;
  if (!cigar || !cigar.lit || !cigar.thing) return null;
  const list = world.things?.list;
  if (!list) return null;
  const thing = list.find((t) => t.id === cigar.thing);
  if (!thing || thing.where === "away") return null;
  const p = thing.p;
  if (!isFiniteVec3(p)) return null;
  const q = thing.q;
  if (q && Number.isFinite(q[0]) && Number.isFinite(q[1]) && Number.isFinite(q[2]) && Number.isFinite(q[3])) {
    const [qx, qy, qz, qw] = q;
    const oz = 0.065;
    const dx = 2 * (qx * qz + qw * qy) * oz;
    const dy = 2 * (qy * qz - qw * qx) * oz;
    const dz = (1 - 2 * (qx * qx + qy * qy)) * oz;
    return [p[0] + dx, p[1] + dy, p[2] + dz];
  }
  return [p[0], p[1], p[2] + 0.065];
};

const dimmedAtNightEnd = new WeakSet<World>();

const resetTransientOnNightStart = (world: World): void => {
  const r = world.room;
  const l = r.lamp;
  if (dimmedAtNightEnd.delete(world)) {
    l.on = true;
    l.level = 1;
    l.changedAt = -1;
    delete l.darkSince;
  }
  l.swing = 0;
  l.swingSpeed = 0;
  l.swingZ = 0;
  l.swingZSpeed = 0;
  l.chainHeldBy = null;
  l.chainGrabY = 0;
  l.chainPull = 0;
  l.chainArmed = true;
  l.touched = false;
  r.beads.swing = 0;
  r.beads.swingSpeed = 0;
  r.beads.touched = false;
  r.marks = [];
  r.soundLastAt = {};
  (r as RoomWithSmoke).smoke = { swirls: [], nightThick: 0 };
};

/** Steps world.room from the state at `tick` to the state at `tick + 1`. */
export const stepRoom = (world: World, inputs: Inputs, tick: number, ctx: Ctx, rows: RoomRows = "seen"): void => {
  const safeTick = safeTickOf(tick);
  const happenings = world.game?.happenings;
  if (happenings?.some((e) => e.kind === "night_started")) {
    resetTransientOnNightStart(world);
  }
  // End of night (kit/02-SUBJECT.md): the lamp goes down smoothly without a fake chain pull.
  if (happenings?.some((e) => e.kind === "night_ended")) {
    dimmedAtNightEnd.add(world);
    if (world.room.lamp.on) {
      world.room.lamp.on = false;
      world.room.lamp.changedAt = safeTick;
    }
  }
  stepFan(world, ctx, rows);
  stepLamp(world, inputs, safeTick, ctx, rows);
  stepBeads(world, inputs, safeTick, ctx);
  stepNeon(world, safeTick, ctx);
  stepRadio(world, safeTick, ctx, rows);
  stepSmoke(world, safeTick, ctx);
  world.room.handsWas = {
    left: isFiniteVec3(world.hands.left.wrist.p) ? ([...world.hands.left.wrist.p] as Vec3) : world.room.handsWas.left,
    right: isFiniteVec3(world.hands.right.wrist.p) ? ([...world.hands.right.wrist.p] as Vec3) : world.room.handsWas.right,
  };
};

// The release kick shares this stream. Keep the single draw; only move a repeat
// to the next piece. The log survives a restore without a second history here.
const chainTake = (world: World, ctx: Ctx): number => {
  const id = SOUND.lampChain;
  const take = pickTake(ctx, "room.lamp", id);
  const log = world.sound.events;
  for (let i = log.length - 1; i >= 0; --i) {
    const row = log[i];
    if (row.id === id && row.kind === "sound" && row.action === "play")
      return row.take === take ? (take + 1) % takesOf(id) : take;
  }
  return take;
};

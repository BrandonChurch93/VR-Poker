// The sound system (slot "sound", after the talk): it writes the rows that follow from the state of
// the world alone. Everything else in the log is added by the system that sees it happen, through
// `sounding` (src/sound/log.ts). It steps the same in live, in autopilot and in capture; whether
// anything is heard is no business of this file.
//
// What it derives:
//   the beds        bed.room_tone, bed.fan_motor, bed.neon, bed.street from tick 0 (kit/12, section 8)
//   the fan's tick  fan.tick once on every turn of world.room.fan
//   the neon        bed.neon is louder while the lamp is off
//   the radio       the piece of world.room.radio, with bed.radio_static under it
//   the talk        every row of world.talk.started from the man's mouth; a stop when a line is cut
//   the game        the plain sound of each of world.game.happenings (cards, money, the keys), at the
//                   seat it happened at. FOR NOW: when the things of the table are real and sound for
//                   themselves by their own speed (`sounding`), this is turned off (`gameSounds: false`).
import type { GameEvent } from "../game/events";
import { addSound, type Ctx, type Inputs, type System, type World } from "../core/world";
import { musicIds, SOUND } from "./book";
import { indexOf, quiet, resound, sounding } from "./log";
import { placeOf } from "./places";
import { TUNING } from "./tuning";

export const RADIO_KEY = "radio";
export const STATIC_KEY = "bed.radio_static";
export const lineKey = (speaker: string) => `line:${speaker}`;

/** A bed and the named source it sounds from; "room" is everywhere. */
const BEDS: readonly (readonly [id: string, source: string])[] = [
  ["bed.room_tone", "room"],
  ["bed.fan_motor", "fan"],
  ["bed.neon", "neon"],
  ["bed.street", "street"],
];

/** The lines this system started and has not seen end, by the log they are in. A help for telling a
 *  cut from an end; lost, nothing breaks: a line then ends by its own length. */
const lineEnds = new WeakMap<object, Map<string, { lineId: string; endTick: number }>>();
const endsOf = (world: World) => {
  let m = lineEnds.get(world.sound.events);
  if (!m) lineEnds.set(world.sound.events, (m = new Map()));
  return m;
};

const startBed = (world: World, ctx: Ctx, id: string, source: string, gain = 1) => {
  if (!SOUND.has(id)) return;
  addSound(world, { id, kind: "sound", source, at: placeOf(source, world, ctx.config), loop: true, key: id, gain, fadeTicks: Math.round(TUNING.bedFadeSeconds * ctx.clock.tickHz) });
};

const neonGain = (world: Readonly<World>) => (world.room.lamp.on ? TUNING.neonGainLampOn : 1);

const stepBeds = (world: World, ctx: Ctx) => {
  const open = indexOf(world).open;
  for (const [id, source] of BEDS) {
    const wanted = id === "bed.fan_motor" ? world.room.fan.on : id === "bed.neon" ? world.room.neon.on : true;
    if (wanted && !open.has(id)) startBed(world, ctx, id, source, id === "bed.neon" ? neonGain(world) : 1);
    else if (!wanted && open.has(id)) quiet(world, ctx, id, TUNING.bedFadeSeconds);
  }
  const neon = indexOf(world).open.get("bed.neon");
  if (neon && neon.gain !== neonGain(world)) resound(world, ctx, "bed.neon", { gain: neonGain(world), source: "neon", fadeSeconds: TUNING.bedFadeSeconds });
};

const stepFan = (world: World, ctx: Ctx) => {
  const fan = world.room.fan;
  if (!fan.on || !(fan.speed > 0)) return;
  const turn = Math.PI * 2;
  // One tick of the clock ago the blade stood one step back; a turn has ended when the count of whole
  // turns moved on. Works for an angle that runs on and for one kept inside a turn. Both are read
  // half a step on, so that an angle a hair short of the whole turn (the remainder of a division)
  // is not counted a tick late or missed.
  const step = fan.speed / ctx.clock.tickHz;
  const turnsAt = (angle: number) => Math.floor((angle + step / 2) / turn);
  if (turnsAt(fan.angle) !== turnsAt(fan.angle - step)) sounding(world, ctx, { id: "fan.tick", source: "fan", force: TUNING.fanTickForce });
};

const stepRadio = (world: World, ctx: Ctx, tick: number) => {
  const ix = indexOf(world);
  const wanted = world.room.radio.pieceId;
  const playing = ix.open.get(RADIO_KEY);
  if (playing && playing.id !== wanted) quiet(world, ctx, RADIO_KEY);
  if (wanted && playing?.id !== wanted && musicIds(ctx.config).includes(wanted)) {
    if (!indexOf(world).open.has(STATIC_KEY)) startBed(world, ctx, STATIC_KEY, RADIO_KEY);
    addSound(world, { id: wanted, kind: "music", source: RADIO_KEY, at: placeOf(RADIO_KEY, world, ctx.config), key: RADIO_KEY, offsetTicks: Math.max(0, tick - world.room.radio.since) });
  }
  // Static stays through the short gap between two pieces and stops when the radio has been off a while.
  const after = indexOf(world);
  const stopped = after.stoppedAt.get(RADIO_KEY);
  if (!after.open.has(RADIO_KEY) && after.open.has(STATIC_KEY) && stopped !== undefined && tick - stopped >= Math.round(TUNING.radioStaticAfterSeconds * ctx.clock.tickHz))
    quiet(world, ctx, STATIC_KEY, TUNING.bedFadeSeconds);
};

const stepTalk = (world: World, ctx: Ctx, tick: number) => {
  const ends = endsOf(world);
  const cutFade = Math.max(1, Math.round(TUNING.lineCutFadeSeconds * ctx.clock.tickHz));
  const stop = (key: string, lineId: string) => addSound(world, { id: lineId, kind: "line", action: "stop", key, gain: 0, fadeTicks: cutFade });
  // A line that was cut off, or that is gone well before its own end, stops (src/core/CONTRACT.md, section E).
  // A line that ran to its end gets no row: nothing is left to stop.
  for (const [key, mine] of [...ends]) {
    const still = [...world.talk.speaking, ...world.talk.started].find((l) => lineKey(l.speaker) === key && l.lineId === mine.lineId);
    const cut = still ? still.cutTick !== null && still.cutTick <= tick : tick < mine.endTick - 1;
    if (cut) stop(key, mine.lineId);
    if (cut || !still || tick >= mine.endTick) ends.delete(key);
  }
  for (const line of world.talk.started) {
    if (line.cutTick !== null && line.cutTick <= tick) continue;
    const source = `${line.speaker}.mouth`;
    const key = lineKey(line.speaker);
    // A man says one thing at a time: what he was still saying under this key ends as the new row starts.
    const before = ends.get(key);
    if (before && before.lineId !== line.lineId) stop(key, before.lineId);
    if (before?.lineId === line.lineId) continue;
    addSound(world, { id: line.lineId, kind: "line", source, at: placeOf(source, world, ctx.config), key });
    ends.set(key, { lineId: line.lineId, endTick: line.endTick });
  }
};

/** Which sound a happening of the game makes, at whose place, and how hard (0 to 1) by rule. */
export const soundOfHappening = (e: GameEvent): { id: string; source: string; force: number } | null => {
  // Money sounds harder the more stacks move at once.
  const money = (stacks: number) => Math.min(1, Math.max(0, stacks) / TUNING.moneyStacksAtFullForce);
  switch (e.kind) {
    case "shuffle_started":
      return { id: "cards.riffle", source: "seat:Sal", force: TUNING.plainForce };
    case "deal_started":
      return { id: "cards.deal", source: "seat:Sal", force: TUNING.plainForce };
    case "ante_paid":
      return { id: "money.push", source: `seat:${e.seat}`, force: money(e.stacks) };
    case "move":
      if (e.move === "check") return { id: "table.knock", source: `seat:${e.seat}`, force: TUNING.plainForce };
      if (e.move === "fold") return { id: "cards.toss", source: `seat:${e.seat}`, force: TUNING.plainForce };
      return { id: "money.push", source: `seat:${e.seat}`, force: money(e.stacks) };
    case "cards_swapped":
      return { id: "cards.slide", source: `seat:${e.seat}`, force: TUNING.plainForce };
    case "hand_shown":
      return { id: "cards.flip", source: `seat:${e.seat}`, force: TUNING.plainForce };
    case "pot_pushed":
      return { id: "money.rake", source: "table", force: TUNING.plainForce };
    case "keys_staked":
      return { id: "keys.drop", source: "seat:You", force: TUNING.plainForce };
    default:
      return null;
  }
};

const stepGame = (world: World, ctx: Ctx) => {
  for (const e of world.game.happenings) {
    const s = soundOfHappening(e);
    if (s) sounding(world, ctx, s);
  }
};

export interface SoundSystemOptions {
  /** The plain sounds of the game's happenings. On unless turned off: see the head of this file. */
  gameSounds?: boolean;
  /** Called before a live night is started; throws when the page must take the failed start
   *  (addendum 005: no game runs without its sound). Left out in tests and in capture. */
  guard?: (world: Readonly<World>) => void;
}

export const createSoundSystem = (options: SoundSystemOptions = {}): System => ({
  name: "sound",
  slot: "sound",
  init(world: World, ctx: Ctx) {
    options.guard?.(world);
    world.sound = { events: [] };
    stepBeds(world, ctx);
  },
  step(world: World, _inputs: Inputs, tick: number, ctx: Ctx) {
    stepBeds(world, ctx);
    stepFan(world, ctx);
    stepRadio(world, ctx, tick);
    if (options.gameSounds !== false) stepGame(world, ctx);
    stepTalk(world, ctx, tick);
  },
});

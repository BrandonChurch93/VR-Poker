// THE STREET OUTSIDE (the manager's calls M54 and M69; kit/addenda/014): when a car passes, when a horn sounds far
// off, from when a siren is due, and the rows of the three sounds in the sound log.
//
// The schedule is a function of the seed: no clock, no Math.random. Only derived gap boundaries are cached.
// The same seed gives the same night, every run. It runs in Node, with no three.js, like room.ts.
//
// WHO ASKS WHOM (014, section 3.2; the door is the engine's owner's, src/talk/system.ts):
//   - the room says FROM WHEN a siren is due: `sirenDue(world)`, once, on the tick the due hand starts;
//   - the talk says WHEN it starts (the first calm table in a hand where no exchange or story has started);
//   - the room reads `sirensOf(world)` each tick and writes the row of `street.siren_pass` on the tick a siren starts.
// The room steps after the game and before the talk's own system (src/core/systems.ts), and the talk's clock
// stands at the world's tick once the game has stepped, so a siren that starts on tick T gets its row on tick T.
//
// THE DOOR IS HANDED IN, NOT IMPORTED (Dec 7, 2026, when the street was laid on the scratch). The two calls are the
// talk's own `sirenDue` and `sirensOf`, as above; `streetDoor` receives them from the one list that joins the systems
// (src/core/systems.ts, `makeSystems`, beside `setPlaces`). Why: the sound reads the room's places from the room's
// index, and the talk reads the sound (src/talk/system.ts, since Dec 5), so a room file that imports the talk closes
// a ring of sound, room, talk, sound. MEASURED with the import in this file: one ring of 12 files, and 24 of the
// sound's test files failed that pass without the street. In a world whose systems no `makeSystems` made (the room
// stepped alone) there is no talk and no door: no siren is due there, and the car and the horn come as written.
//
// THE SIREN IS DUE BY THE HAND, THE CAR AND THE HORN COME BY THE TICK. Why: the talk's `phase` is counted in hands
// (config game.phases), and D1.m15 needs the middle of the night. A siren due at a tick would fall in the middle for
// one speed of play and outside it for another; a siren due from the start of a hand falls in the same phase for a
// slow and a fast player alike. A car and a horn ask nothing of the table, and their `when` is in minutes.
import soundList from "../../../sound/sounds.json";
import { valueAt } from "../../core/random";
import { addSound, type Ctx, type Vec3, type World } from "../../core/world";
import { SOUND, streetAt, streetPath, takesOf, ticksOf } from "./room";

// ---- the talk's door, handed in ----
/** The two calls of the talk the street makes (src/talk/system.ts, "THE DOOR BETWEEN THE ROOM AND THE TALK"). */
export interface StreetDoor {
  /** A siren is due from this tick on; false while one is due or passing, or where the world has no talk. */
  sirenDue(world: World): boolean;
  /** The sirens of this world's night that have started, in order. The street reads the tick each started on. */
  sirensOf(world: World): readonly { readonly startTick: number; readonly hand?: number }[];
}
let door: StreetDoor | null = null;
/** Hands the talk's door to the street. Called by src/core/systems.ts; the calls are keyed by the world, so one door serves every night. */
export const streetDoor = (given: StreetDoor | null): void => void (door = given);
const sirenDue = (world: World): boolean => door?.sirenDue(world) ?? false;
const sirensOf = (world: World): readonly { readonly startTick: number; readonly hand?: number }[] => door?.sirensOf(world) ?? [];

// ---- the numbers, each with how it was read ----
/**
 * The numbers of the schedule. Starting numbers, the room's owner's (M54: "The numbers are the room's owner's,
 * logged"). Nobody in the build has heard them; Brandon may move any of them.
 */
export const STREET = {
  siren: {
    /**
     * Siren 1 is due in every night. Its hand is drawn evenly from the first half of the middle phase.
     * `firstHalfOfMiddle` reads it from config game.phases.middleHands (5 to 12 today: hands 5, 6, 7, 8).
     * Why every night: the row's `when` is "once or twice a night", so no night has none.
     * Why the middle: D1.m15 needs `phase=middle` (script/moments.json), so every night has its one chance of it.
     * Why the first half: a due siren waits for the talk's calm table (014, section 3.2). The second half of the
     * middle is left for that wait, so a siren that is held a hand or two still starts in the middle.
     */
    firstInMiddleShare: 0.5,
    /**
     * Siren 2 is due in half of the nights: "once or twice", and the kit weighs neither word, so evenly.
     */
    secondShare: 0.5,
    /**
     * Siren 2's hand is drawn evenly from the first hands of the late phase (config game.phases.lateFromHand, 13
     * today: hands 13, 14, 15, 16), as many hands as siren 1's window has.
     * Why late and not early: it then comes at least five hands after siren 1 (hand 8 to hand 13), which keeps to
     * "on occasion" (Brandon, Dec 2, 2026) and to the row's own "once or twice a night". Outside the middle it has
     * the same start and the same quiet and no exchange (014, section 3.6). No new sentence, sound or level.
     * A night that ends before that hand has one siren. MEASURED on the paper nights of seeds 1 to 300 (the made-up
     * player, `runNight`, Dec 2, 2026): 291 reach hand 5, 251 reach hand 8, 200 reach hand 13, 179 reach hand 16.
     */
    secondLateHands: 4,
  },
  car: {
    /**
     * Seconds from one car to the next, drawn evenly. The row's `when`: "now and then, every few minutes".
     * "A few" is read as two to five minutes. The first car comes one drawn gap after tick 0.
     */
    gapSeconds: [120, 300] as readonly [number, number],
  },
  horn: {
    /**
     * Seconds from one far horn to the next, drawn evenly. The row's `when`: "rarely". Read as: far less often
     * than a car, ten to twenty-five minutes, so a night of twenty minutes has none or one and a long night two.
     */
    gapSeconds: [600, 1500] as readonly [number, number],
  },
  /**
   * A passing car or siren moves along `streetPath` (room.ts) from its `from` to its `to` over the seconds of its
   * own file (sound/sounds.json, `seconds`). The siren is then at the middle of the line 6.0 s into its 12 s; the
   * manager measured its loudest slice at 6.10 s (014, section 2). The car's row says "left to right": the line
   * runs from the player's left to his right (the seat faces -z; `from` is at -x).
   * Its place is written again every `moveEveryTicks` ticks as a `set` row on its key (0.1 s at 60 ticks a second).
   * By arithmetic, at the seat (4.1 m from the line at its nearest): the car moves 0.20 m and at most 2.8 degrees
   * between two rows, the siren 0.13 m and at most 1.8 degrees. What a step of that size sounds like is UNKNOWN.
   */
  moveEveryTicks: 6,
} as const;

// Streams of `valueAt`, one for each thing drawn, so that a new draw in one does not shift another.
const STREAM = { sirenFirst: 0x73697231, sirenSecond: 0x73697232, sirenSecondHand: 0x73697233, car: 0x63617231, horn: 0x686f726e, take: 0x74616b65 } as const;

type Phases = { readonly middleHands: readonly number[]; readonly lateFromHand: number };
const secondsOfFile = new Map<string, number>((soundList.sounds as { id: string; seconds?: number }[]).map((s) => [s.id, s.seconds ?? 0]));
/** The length of a sound's file in seconds, by sound/sounds.json. */
export const fileSeconds = (id: string): number => secondsOfFile.get(id) ?? 0;

// ---- the schedule, by the seed alone ----
/** The hands of the first half of the middle phase: where siren 1 is due. */
export const firstHalfOfMiddle = (phases: Phases): readonly [number, number] => {
  const [from, to] = phases.middleHands;
  const hands = Math.max(1, Math.floor((to - from + 1) * STREET.siren.firstInMiddleShare));
  return [from, from + hands - 1];
};
/**
 * The hands from whose start a siren is due in the night of this seed: one or two, in order.
 * A siren that is due starts when the talk lets it (014, section 3.2); a night that ends before a hand has no siren from it.
 */
export const sirenHands = (seed: number, phases: Phases): number[] => {
  const [from, to] = firstHalfOfMiddle(phases);
  const first = from + Math.floor(valueAt(seed, STREAM.sirenFirst) * (to - from + 1));
  if (valueAt(seed, STREAM.sirenSecond) >= STREET.siren.secondShare) return [first];
  return [first, phases.lateFromHand + Math.floor(valueAt(seed, STREAM.sirenSecondHand) * STREET.siren.secondLateHands)];
};

/** The tick the `index`th event of a stream starts on (from 0): the sum of its drawn gaps. */
const startsUpTo = (seed: number, stream: number, [low, high]: readonly [number, number], untilTick: number, hz: number): number[] => {
  const out: number[] = [];
  let tick = 0;
  for (let i = 0; ; i++) {
    tick += ticksOf(low + (high - low) * valueAt(seed, stream, i), hz);
    if (tick > untilTick) return out;
    out.push(tick);
  }
};
/** The ticks a car is due to pass on, up to and with `untilTick`. A function of the seed alone. */
export const carTicks = (seed: number, untilTick: number, hz: number): number[] => startsUpTo(seed, STREAM.car, STREET.car.gapSeconds, untilTick, hz);
/** The ticks a far horn is due on, up to and with `untilTick`. A function of the seed alone. */
export const hornTicks = (seed: number, untilTick: number, hz: number): number[] => startsUpTo(seed, STREAM.horn, STREET.horn.gapSeconds, untilTick, hz);

// Same rounded sums as startsUpTo. Keep just the interval bracketing the query:
// a rewind inside it is still exact; before it, start again from gap zero.
type Interval = {
  seed: number; hz: number; low: number; high: number;
  last: number | null; next: number; index: number;
};
const cars = new WeakMap<World, Interval>();
const horns = new WeakMap<World, Interval>();
const lastStart = (world: World, seed: number, stream: number, gap: readonly [number, number], tick: number, hz: number): number | null => {
  const cache = stream === STREAM.car ? cars : horns;
  const low = gap[0], high = gap[1];
  let at = cache.get(world);
  if (!at || at.seed !== seed || at.hz !== hz || at.low !== low || at.high !== high ||
      (at.last !== null && tick < at.last)) {
    at = { seed, hz, low, high, last: null, next: ticksOf(low + (high - low) * valueAt(seed, stream, 0), hz), index: 1 };
    cache.set(world, at);
  }
  while (at.next <= tick) {
    at.last = at.next;
    at.next += ticksOf(low + (high - low) * valueAt(seed, stream, at.index++), hz);
  }
  return at.last;
};

// ---- the rows ----
/** The key of each street sound in the sound log: one of each sounds at a time, and its `set` rows move it. */
export const STREET_KEY = { siren: SOUND.streetSiren, car: SOUND.streetCar } as const;
const along = (share: number): Vec3 => {
  const { from, to } = streetPath;
  return [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share, from[2] + (to[2] - from[2]) * share];
};
/**
 * How many pieces a street sound has. The car is a one-off with two takes and `keep` 1, and both takes are shipped
 * (public/audio: street.car_pass.1 and .2): the sound's own book counts a one-off by its takes (src/sound/book.ts,
 * after kit/12-SOUND.md, section 4), where the room's `takesOf` counts `keep`. The larger of the two is taken here,
 * so both cars are heard. The live player wraps a take over the pieces it has.
 */
export const piecesOf = (id: string): number => {
  const r = (soundList.sounds as { id: string; kind?: string; takes?: number }[]).find((s) => s.id === id);
  return Math.max(takesOf(id), r?.kind === "one" ? (r.takes ?? 1) : 1);
};
const takeOf = (seed: number, id: string, startTick: number): number => (piecesOf(id) > 1 ? Math.floor(valueAt(seed, STREAM.take, startTick) * piecesOf(id)) : 0);

/**
 * The row of one pass that began on `startTick`, as it is on `tick`, or null where it has none on this tick: the
 * `play` on its first tick at the line's start, then a `set` of its place every `moveEveryTicks` ticks until its
 * file is over. No level is given: the row plays at its own level as the sound system reads it (gain 1, as the
 * room's other rows). The caller writes it with `addSound`, so that each of the three ids stands in its own call.
 */
const passRow = (seed: number, id: string, key: string, startTick: number, tick: number, hz: number): { key: string; action: "play" | "set"; at: Vec3; take: number } | null => {
  const lasts = ticksOf(fileSeconds(id), hz);
  const into = tick - startTick;
  if (into < 0 || into >= lasts) return null;
  if (into !== 0 && into % STREET.moveEveryTicks !== 0) return null;
  return { key, action: into === 0 ? "play" : "set", at: along(into / lasts), take: takeOf(seed, id, startTick) };
};

/** Is a siren's file playing on this tick, by the talk's own record of the night's sirens. */
export const sirenSoundsAt = (world: World, tick: number, hz: number): boolean => {
  const lasts = ticksOf(fileSeconds(SOUND.streetSiren), hz);
  return sirensOf(world).some((s) => s.startTick <= tick && tick < s.startTick + lasts);
};

/**
 * FOR TESTS ONLY: the worlds in which the street is switched off. A test that gives its own sirens (the talk's
 * tests/talk.siren.test.ts) or that holds a reading of a night with no street calls `streetOff(world)` once, before
 * the first tick. The game never calls it. It is not part of the night: nothing of it is saved.
 */
const off = new WeakSet<World>();
export const streetOff = (world: World): void => void off.add(world);

/**
 * One tick of the street. Called by the room's system after `stepRoom`, in every mode.
 * What is written on a tick is read from the seed, the tick, this tick's happenings
 * of the game, and the talk's record of the sirens that have started.
 */
export const stepStreet = (world: World, tick: number, ctx: Ctx): void => {
  if (off.has(world)) return;
  const hz = ctx.clock.tickHz;
  const seed = world.seed;

  // The siren: due from the start of its hand. The talk starts it; the door answers false while one is due or passing.
  // B8058: guard against duplicate starts (e.g. if a siren preset already started a siren in this hand or one is sounding).
  const due = sirenHands(seed, ctx.config.game.phases);
  const started = sirensOf(world);
  for (const e of world.game.happenings) {
    if (e.kind === "hand_started" && due.includes(e.hand) && !started.some((s) => s.hand === e.hand) && !sirenSoundsAt(world, tick, hz)) {
      sirenDue(world);
    }
  }
  // Its row, on the tick the talk starts it, and its place along the line while its file plays.
  const seenStarts = new Set<number>();
  for (const s of started) {
    if (seenStarts.has(s.startTick)) continue;
    seenStarts.add(s.startTick);
    const pass = passRow(seed, SOUND.streetSiren, STREET_KEY.siren, s.startTick, tick, hz);
    if (!pass) continue;
    const alreadyLogged = world.sound.events.some((row) => row.tick === tick && row.id === SOUND.streetSiren && (row.action ?? "play") === pass.action);
    if (!alreadyLogged) addSound(world, { id: SOUND.streetSiren, ...pass });
  }

  // A car, by the tick. One that comes due while a siren's file plays is left out, so that no car starts under the
  // siren or under the words said after its fall (the manager heard the room still after the fall: 014, "Where
  // its first line lands"). The rule is the room's owner's, not the kit's. A car that is already passing when a
  // siren starts goes on to its end.
  const car = lastStart(world, seed, STREAM.car, STREET.car.gapSeconds, tick, hz);
  const carPass = car !== null && !sirenSoundsAt(world, car, hz) ? passRow(seed, SOUND.streetCar, STREET_KEY.car, car, tick, hz) : null;
  if (carPass) addSound(world, { id: SOUND.streetCar, ...carPass });

  // A far horn, by the tick, from the outside wall's middle. It does not move. The same rule beside a siren.
  const horn = lastStart(world, seed, STREAM.horn, STREET.horn.gapSeconds, tick, hz);
  if (horn !== null && horn === tick && !sirenSoundsAt(world, horn, hz)) addSound(world, { id: SOUND.streetHorn, at: [...streetAt] as Vec3, take: takeOf(seed, SOUND.streetHorn, horn) });
};

// A LOOSE THING SOUNDS WHERE IT LANDS (the sound builder, Dec 15, 2026; the finishing order's rule k).
//
// The table already says what a loose thing did: one row of `world.things.happened` on the tick it
// happened (src/core/world.ts, ThingHappening: "landed", "hit", "tipped", "eaten", the thing, the place,
// the speed, what it met). Until this file only money said its landing (money.drop, the table's own call,
// src/scenes/table/moneydrop.ts). Here each row of THING_SOUNDS names one bought sound for one kind of
// happening; the sound system reads the table's rows on every tick, after the things (as it reads the
// `dealt` rows, src/sound/deal.ts), and writes the sound at the row's own place, its force from the row's
// own speed. Nothing is made on a tick with no such row, and nothing is kept between ticks: what is
// remembered is the log itself (`once`).
// One sound more is no row of the table's but the thing itself: a peanut made in the bowl on this tick
// (`takenFromTheBowl`, peanut.bowl: "fingers in the peanut bowl").
//
// WHAT IS NOT HERE, and why:
//   money on the felt      the table says it (money.drop). No row below names a roll, a stack or a bill.
//   a thing ON A MAN       the shop says it on its own road (src/shop/items.ts: peanut.land, hit.body,
//                          catch.palm). A second sound for the same hit is not written here. One thing
//                          is heard on a man by the sound's own line: a peanut on his head or jacket
//                          (peanut.head, peanut.leather), in src/sound/peanutman.ts, passed back by the
//                          shop's builder, Dec 15, 2026.
//   a thing that breaks    the table breaks nothing yet (bottle.smash, glass.smash, beer.smash wait).
//   the ranking card       MEASURED: let go over the felt it goes home by a way and the table says no row,
//                          so card.ranking ("picked up or put down") waits on a row of the table's.
//   the player's own glass MEASURED (tests/sound.things.test.ts): let go, it goes to its place by a way
//                          of the table and no row is said, so it stays silent here. A second glass, a
//                          man's glass that is knocked and every other loose thing fall free and are said.
//
// THE LIGHTER STRUCK (the same builder, the same day; `stepLighter` at the foot of this file). The shop says
// when the flame is up in one row of its own, `world.shop.lighterLit` (src/core/world.ts: "True while the
// lighter's flame is up"): true from the tick the player works the lighter in his hand, false again when the
// extinguisher puts it out (src/shop/items.ts), and the shop gives no sound to either. Here the wheel is
// struck on the tick the row turns true (lighter.strike: "the wheel is struck and the flame catches"), at the
// lighter itself, so that the mix follows it in the hand.
//
// THE FLAME AND THE LID SHUT (later that day, when the shop shut the lighter: its row turns false on the tick
// the hand that held the lighter lit lets go of it, the shop builder's ce8a77b9, src/shop/hears.ts). A loop
// is one looped voice with a key and a stop row when its source stops (the lead's B3535 (3);
// tests/livesound.looprows.test.ts holds every night of the shop's gags to a stop row), so:
//   lighter.flame ("while the lighter burns; very quiet"): started when the flame is up AND a hand holds that
//     lighter, at the lighter, under the key `lighter.flame`, at its file's own level (the file was made very
//     quiet; force 1, less the level's spread); stopped by a stop row on the first tick either is no longer
//     so. A flame a script raised with no hand on a lighter gets no loop: nothing would stop it (the shop
//     shuts only a lighter a hand held).
//   lighter.close ("the lid snaps shut"): on the tick the shop's row turns false, at the lighter that burned,
//     unless the extinguisher is blasting on that tick (world.shop.blast with no end yet): the blast puts the
//     flame out and shuts no lid.
// NOT HERE: lighter.open ("the lid flips open": the world has no tick for the lid ahead of the flame; the
// lighter is drawn with its lid open) and lighter.miss (every working of it lights it).
//
// MEASURED in Node with the table's own step (tests/sound.things.test.ts). How any of it sounds, and a
// headset: UNKNOWN.
import type { Ctx, SoundEvent, Thing, ThingHappening, Vec3, World } from "../core/world";
import { isSounding, quiet, sounding } from "./log";

export interface ThingSound {
  /** What happened to the thing (the table's word). */
  what: ThingHappening["what"];
  /** The kinds of thing it is the sound of (the table's kinds, src/scenes/table/kinds.ts). */
  kinds: readonly string[];
  /** What it met, by the table's name for it: "felt", "rail", "side table", "crate", "floor", "wall". Left out: anything. */
  on?: readonly string[];
  /** Or the kinds of the thing it met (the row's `on` is then that thing's id). A "hit" is read both ways round. */
  onKinds?: readonly string[];
  /** Only when the thing it met holds drink (its `data.fill` over 0). */
  drink?: true;
  /** Only while the thing stands (the table's `data.tip` is not true): a glass that lies is not "set down". */
  standing?: true;
  /** A sound id of sound/sounds.json. */
  id: string;
  /**
   * Not again within so many seconds of the last row of this sound: a thing that bounces lands several
   * times, two dice land within ticks of each other, and the bought piece already holds the whole of it
   * ("two dice tumbling", "bouncing on a wood floor and rolling off"). Left out: every row sounds.
   */
  once?: number;
}

const TOPS = ["felt", "rail", "side table", "crate"] as const;
const WOOD = ["rail", "side table", "crate"] as const;
/** The small metal things of the table (the list's own words: "the lighter, or another small metal thing"). */
const SMALL_METAL = ["lighter", "cigar_cutter", "bottle_opener"] as const;
/** The things heavy enough to shift the bottles of the beer case when they meet it (a peanut, a die, a card, a bill are not). */
const HEAVY = ["glass", "whiskey_bottle", "beer_bottle", "ashtray", "cigar_box", "peanut_bowl", "keys", "camera", "boombox"] as const;

export const THING_SOUNDS: readonly ThingSound[] = [
  // The peanut. "The player eats a peanut"; "a peanut lands in a glass of whiskey"; "a peanut lands in the
  // ashtray"; "a peanut lands on the felt or the floor".
  { what: "eaten", kinds: ["peanut"], id: "peanut.crunch" },
  { what: "landed", kinds: ["peanut"], onKinds: ["glass"], drink: true, id: "peanut.plop" },
  { what: "hit", kinds: ["peanut"], onKinds: ["ashtray"], id: "peanut.ashtray" },
  { what: "landed", kinds: ["peanut"], on: [...TOPS, "floor"], id: "peanut.land", once: 0.5 },
  // The dice. "Two dice rolled on the felt"; "a die leaves the table".
  { what: "landed", kinds: ["die"], on: ["felt"], id: "dice.roll", once: 1.5 },
  { what: "landed", kinds: ["die"], on: ["floor"], id: "dice.floor", once: 2 },
  // "Cards leave the table."
  { what: "landed", kinds: ["card"], on: ["floor"], id: "cards.floor", once: 1.5 },
  // A glass. "A tumbler set down on the felt"; "on the rail or the side table"; "a tumbler lands without
  // breaking" (the floor); "two glasses touch"; "a glass is knocked over" (two knocked over by one blow are one
  // sound: the piece is four seconds of a glass tipping, spilling and rolling).
  { what: "landed", kinds: ["glass"], on: ["felt"], standing: true, id: "glass.down_felt", once: 0.5 },
  { what: "landed", kinds: ["glass"], on: WOOD, standing: true, id: "glass.down_wood", once: 0.5 },
  { what: "landed", kinds: ["glass"], on: ["floor"], id: "glass.bounce", once: 2 },
  { what: "hit", kinds: ["glass"], onKinds: ["glass"], id: "glass.clink", once: 0.3 },
  { what: "tipped", kinds: ["glass"], id: "glass.tip", once: 0.3 },
  // The bottles. "The bottle set down"; "a beer bottle set down".
  { what: "landed", kinds: ["whiskey_bottle"], on: TOPS, standing: true, id: "bottle.down", once: 0.5 },
  { what: "landed", kinds: ["beer_bottle"], on: TOPS, standing: true, id: "beer.down", once: 0.5 },
  // The car keys. "Landing on paper money on felt"; "keys picked up, shaken or dropped on the floor".
  { what: "landed", kinds: ["keys"], on: ["felt"], id: "keys.drop", once: 0.5 },
  { what: "landed", kinds: ["keys"], on: ["floor"], id: "keys.handle", once: 1.5 },
  // The small hard things. "A small hard thing is dropped on the felt"; "the lighter, or another small metal
  // thing, hits the floor"; "a heavy plastic thing hits the floor (camera, tape player)"; "a thrown thing
  // hits the plaster wall".
  { what: "landed", kinds: SMALL_METAL, on: ["felt"], id: "drop.felt", once: 0.5 },
  { what: "landed", kinds: SMALL_METAL, on: ["floor"], id: "drop.metal_floor", once: 1.5 },
  { what: "landed", kinds: ["camera", "boombox"], on: ["floor"], id: "drop.plastic_floor", once: 1.5 },
  { what: "hit", kinds: [...SMALL_METAL, "keys", "die"], on: ["wall"], id: "drop.wall", once: 0.5 },
  // The beer case. "The case is bumped": a thing with some weight meets it (the table says the two either way
  // round), or the case itself comes down. One piece is three seconds of "full beer bottles shifting and
  // knocking glass on glass inside a wooden crate". (A bottle pulled from the case: the table pulls none.)
  { what: "hit", kinds: HEAVY, onKinds: ["beer_case"], id: "beer.crate", once: 1 },
  { what: "landed", kinds: ["beer_case"], id: "beer.crate", once: 1 },
];

/** A sound a loose thing makes on this tick: which row, where, and how fast it came (null: no speed was said). */
export interface ThingSounding {
  id: string;
  at: Vec3;
  speed: number | null;
}

const thingOf = (list: readonly Thing[], id: string): Thing | undefined => {
  for (let i = 0; i < list.length; i++) if (list[i] && list[i]!.id === id) return list[i];
  return undefined;
};

/** Does the log hold a row of this sound that started inside the last `ticks` ticks. Read from the end; the log is in tick order. */
const soundedWithin = (events: readonly SoundEvent[], id: string, tick: number, ticks: number): boolean => {
  for (let i = events.length - 1; i >= 0; i--) {
    const e = events[i]!;
    if (e.tick <= tick - ticks) return false;
    if (e.id === id && e.action === "play" && e.tick <= tick) return true;
  }
  return false;
};

/**
 * The sounds of this tick's rows of world.things.happened, by the table given. Pure: it reads the world and
 * writes nothing. A happening sounds at most once (the first row of the table that fits it), and a sound
 * with `once` at most once a tick and not inside its seconds of its last row in the log.
 */
export const soundsOfThings = (world: Readonly<World>, tickHz: number, table: readonly ThingSound[] = THING_SOUNDS): ThingSounding[] => {
  const out: ThingSounding[] = [];
  const rows = world.things?.happened;
  if (!table.length || !Array.isArray(rows) || !rows.length) return out;
  const list = world.things.list;
  for (let i = 0; i < rows.length; i++) {
    const h = rows[i]!;
    // A thing that comes to rest at the end of a way (a card dealt, a bet pushed) is said "landed" with speed 0: not a landing.
    if ((h.what === "landed" || h.what === "hit") && !(h.speed > 0)) continue;
    const thing = thingOf(list, h.id);
    if (!thing) continue;
    const met = thingOf(list, h.on);
    for (const row of table) {
      if (row.what !== h.what) continue;
      if (row.onKinds) {
        if (!met) continue;
        const straight = row.kinds.includes(thing.kind) && row.onKinds.includes(met.kind);
        const turned = h.what === "hit" && row.kinds.includes(met.kind) && row.onKinds.includes(thing.kind);
        if (!straight && !turned) continue;
        if (row.drink) {
          const glass = straight ? met : thing;
          if (!(typeof glass.data?.fill === "number" && glass.data.fill > 0)) continue;
        }
      } else {
        if (!row.kinds.includes(thing.kind)) continue;
        if (row.on && !row.on.includes(h.on)) continue;
        if (row.standing && thing.data?.tip === true) continue;
      }
      if (row.once !== undefined) {
        if (out.some((o) => o.id === row.id)) break;
        if (soundedWithin(world.sound.events, row.id, world.tick, Math.round(row.once * tickHz))) break;
      }
      out.push({ id: row.id, at: [h.at[0], h.at[1], h.at[2]], speed: h.speed > 0 ? h.speed : null });
      break;
    }
  }
  return out;
};

/**
 * "Fingers in the peanut bowl" (peanut.bowl). The table says a peanut taken not as a happening but as the
 * peanut itself: made on the tick an empty hand closes in the bowl, with the bowl and the tick written on it
 * (src/scenes/table/peanut.ts: `data: { from: bowl.id, madeAt: tick }`). One sound a peanut taken, at the
 * bowl. Pure: it reads the world and writes nothing.
 */
export const takenFromTheBowl = (world: Readonly<World>): ThingSounding[] => {
  const out: ThingSounding[] = [];
  const list = world.things?.list;
  if (!Array.isArray(list)) return out;
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (!t || t.kind !== "peanut" || t.data?.madeAt !== world.tick || typeof t.data.from !== "string") continue;
    const bowl = thingOf(list, t.data.from);
    if (!bowl || bowl.kind !== "peanut_bowl") continue;
    out.push({ id: "peanut.bowl", at: [bowl.p[0], bowl.p[1], bowl.p[2]], speed: null });
  }
  return out;
};

/** Called once a tick by the sound system, after the things have stepped. Returns the rows it wrote. */
export const stepThings = (world: World, ctx: Ctx, table: readonly ThingSound[] = THING_SOUNDS): SoundEvent[] => {
  const written: SoundEvent[] = [];
  for (const s of soundsOfThings(world, ctx.clock.tickHz, table)) {
    // No speed said (eaten, tipped at rest): the row has plain force, as any sound nobody gave a speed for.
    const row = sounding(world, ctx, s.speed === null ? { id: s.id, at: s.at } : { id: s.id, at: s.at, speed: s.speed });
    if (row) written.push(row);
  }
  // Only with the table's own rows: a made-up table (a test's) asks for its rows alone.
  if (table === THING_SOUNDS) {
    for (const s of takenFromTheBowl(world)) {
      const row = sounding(world, ctx, { id: "peanut.bowl", at: s.at });
      if (row) written.push(row);
    }
  }
  return written;
};

// ---- the lighter struck ----

/**
 * The lighter whose flame is up, as the shop shows it (`litLighterOf`, src/shop/uses.ts; tests/sound.lighter.test.ts
 * holds the two to one answer): the one a hand of the player holds, else the first in the room. Null when the
 * flame is down or no lighter is in the room. Pure.
 */
export const litLighter = (world: Readonly<World>): Thing | null => {
  if (world.shop?.lighterLit !== true) return null;
  const list = world.things?.list;
  if (!Array.isArray(list)) return null;
  let first: Thing | null = null;
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (!t || typeof t !== "object" || typeof t.id !== "string" || t.kind !== "lighter" || t.where === "away") continue;
    if (!Array.isArray(t.p) || t.p.length < 3 || !Number.isFinite(t.p[0]) || !Number.isFinite(t.p[1]) || !Number.isFinite(t.p[2])) continue;
    if (t.heldBy === "left" || t.heldBy === "right") return t;
    first ??= t;
  }
  return first;
};

/** Whether the flame was up at the last step, by the log the strike is written in. */
const flameWasUp = new WeakMap<object, boolean>();
/** The source the lighter's last row was written at, by the same log: where the lid shuts. */
const flameWasAt = new WeakMap<object, string>();

/** The flame's loop comes up and goes down over so many seconds (a starting number: the stop's own fade, src/sound/tuning.ts stopFadeSeconds). */
export const FLAME_FADE_SECONDS = 0.05;

/** The key of the flame's loop: one looped voice, stopped by a stop row under this key. */
export const FLAME_KEY = "lighter.flame";

const held = (t: Thing | null): t is Thing => !!t && (t.heldBy === "left" || t.heldBy === "right");

/**
 * Called once a tick by the sound system, after the shop has stepped. Returns the wheel's row when it was struck
 * on this tick, or null; the flame's loop, its stop row and the lid's shut are written into the log beside it.
 */
export const stepLighter = (world: World, ctx: Ctx): SoundEvent | null => {
  const log = world.sound.events;
  const lit = world.shop?.lighterLit === true;
  const was = flameWasUp.get(log) === true;
  if (lit !== was) flameWasUp.set(log, lit);
  const lighter = lit ? litLighter(world) : null;
  let struck: SoundEvent | null = null;
  if (lit && !was) {
    // With no lighter in the room (a made-up world) the wheel is struck at the player's place.
    const source = lighter ? `thing:${lighter.id}` : "seat:You";
    flameWasAt.set(log, source);
    struck = sounding(world, ctx, { id: "lighter.strike", source }) ?? null;
  }
  // The flame's loop: while the flame is up and a hand holds that lighter.
  const burning = isSounding(world, FLAME_KEY);
  if (!burning && held(lighter)) {
    const source = `thing:${lighter.id}`;
    flameWasAt.set(log, source);
    sounding(world, ctx, { id: "lighter.flame", key: FLAME_KEY, source, force: 1, fadeTicks: Math.max(1, Math.round(FLAME_FADE_SECONDS * ctx.clock.tickHz)) });
  } else if (burning && !held(lighter)) quiet(world, ctx, FLAME_KEY, FLAME_FADE_SECONDS);
  // The lid shut: the shop's row went false and the extinguisher is not what put the flame out.
  if (was && !lit) {
    const blast = world.shop?.blast;
    const blasting = !!blast && blast.until === null;
    if (!blasting) sounding(world, ctx, { id: "lighter.close", source: flameWasAt.get(log) ?? "seat:You" });
  }
  return struck;
};

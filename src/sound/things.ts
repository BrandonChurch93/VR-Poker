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
// NOT HERE, AND HEARD BELOW AS ACTIONS THE SHOP SAYS (ACTIVITY_SOUNDS): lighter.open ("the lid flips open", said on
// the tick the flame comes up) and lighter.miss ("the wheel is struck and it does not catch": a flick while the
// extinguisher blasts, the one working of it that does not light; no chance is in it; Dec 16, 2026).
//
// MEASURED in Node with the table's own step (tests/sound.things.test.ts). Hearing and headset: UNKNOWN.
import type { Ctx, SoundEvent, Thing, ThingHappening, Vec3, World } from "../core/world";
import { CIGAR, cigarEndsOf } from "../shop/cigar";
import { litLighterOf as litLighter } from "../shop/things";
import { observeFlame } from "./flame";
import { stepQuarterLandings } from "./quarter";
import { isSounding, quiet, resound, sounding } from "./log";
import { isPastLineOf } from "../scenes/table/money";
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
// A beer's cap (src/scenes/table/beer.ts makes one where the opener takes it off; three more lie by the case) is
// "another small metal thing" by the list's own words: where it comes down it sounds as the opener does.
const SMALL_METAL = ["lighter", "cigar_cutter", "bottle_opener", "cap"] as const;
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
  // A glass or a bottle in the player's hand brought down on the rail (the table's row "struck", on "rail":
  // src/scenes/table/queries.ts, readStruck; slower than its STRUCK.minSpeed the table says none). The same two
  // bodies meet as when that thing is set down on the rail, so it sounds as its coming down on the rail does, and
  // within `once` of it the set-down that follows is the same one sound. Every other kind struck there is silent
  // here (the roll of quarters is the shop's own: src/shop/hears.ts). The sound builder's call, Dec 15, 2026.
  { what: "struck", kinds: ["glass"], on: ["rail"], id: "glass.down_wood", once: 0.5 },
  { what: "struck", kinds: ["whiskey_bottle"], on: ["rail"], id: "bottle.down", once: 0.5 },
  { what: "struck", kinds: ["beer_bottle"], on: ["rail"], id: "beer.down", once: 0.5 },
  // A tumbler knocked over that rolls into the rail (the table's "hit" on "rail", MEASURED 0.38 and 0.68 m/s) stays
  // silent: "a lying glass is not set down" (tests/sound.things.test.ts), and the list has no other sound of it.
  // The car keys. "Landing on paper money on felt"; "keys picked up, shaken or dropped on the floor".
  { what: "landed", kinds: ["keys"], on: ["felt"], id: "keys.drop", once: 0.5 },
  { what: "landed", kinds: ["keys"], on: ["floor"], id: "keys.handle", once: 1.5 },
  // The small hard things. "A small hard thing is dropped on the felt"; "the lighter, or another small metal
  // thing, hits the floor"; "a heavy plastic thing hits the floor (camera, tape player)"; "a thrown thing
  // hits the plaster wall".
  { what: "landed", kinds: SMALL_METAL, on: ["felt"], id: "drop.felt", once: 0.5 },
  { what: "landed", kinds: SMALL_METAL, on: ["floor"], id: "drop.metal_floor", once: 1.5 },
  { what: "landed", kinds: ["camera", "boombox"], on: ["floor"], id: "drop.plastic_floor", once: 1.5 },
  // "A thrown thing hits the plaster wall" (the list's own `when`). A glass or a bottle that hits it and does not
  // break there is such a thing (MEASURED in the joined game: a beer bottle tossed meets the wall at 1.16 m/s, 21
  // ticks before it breaks on the floor; silent until Dec 16, 2026). One that breaks on that tick sounds its break
  // alone (soundsOfThings, `broke`). The lead's B8428 (a shipped sound for an uncovered trigger); the sound builder's call.
  { what: "hit", kinds: [...SMALL_METAL, "keys", "die", "glass", "whiskey_bottle", "beer_bottle"], on: ["wall"], id: "drop.wall", once: 0.5 },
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
const soundedWithin = (events: readonly SoundEvent[], id: string, tick: number, ticks: number, placedOnly: boolean | "stake" = false): boolean => {
  for (let i = events.length - 1; i >= 0; i--) {
    const e = events[i]!;
    if (e.tick <= tick - ticks) return false;
    if (e.id === id && e.action === "play" && e.tick <= tick && (!placedOnly || (e.source === null && e.at !== null)))
      return placedOnly !== "stake" || dropPastLine(e.at);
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
  let broke: Set<string> | null = null;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i] as { what?: unknown; cue?: unknown; id?: unknown };
    if (r.what === "activity" && typeof r.cue === "string" && r.cue.endsWith(".smash") && typeof r.id === "string") (broke ??= new Set()).add(r.id);
  }
  for (let i = 0; i < rows.length; i++) {
    const h = rows[i]!;
    // A thing that comes to rest at the end of a way (a card dealt, a bet pushed) is said "landed" with speed 0: not a landing.
    if ((h.what === "landed" || h.what === "hit") && !(h.speed > 0)) continue;
    // A thing the table says broke on this tick (an action whose cue ends ".smash": the lead's B8051) sounds its
    // break alone (stepActivities): its landing is not also "a tumbler lands without breaking".
    if (broke !== null && (broke.has(h.id) || broke.has(h.on))) continue;
    const thing = thingOf(list, h.id);
    if (!thing) continue;
    const met = thingOf(list, h.on);
    // What is left of a thing the table broke (`data.broken`, src/scenes/table/things.ts; whole again when it comes
    // back) is not a tumbler or a bottle that lands or is set down: the list holds no take of broken glass moving, so
    // it is silent, and so is a thing that meets it.
    if (thing.data?.broken === true || met?.data?.broken === true) continue;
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

// ---- the player's knuckles on the table ----

/**
 * THE PLAYER'S OWN KNOCK (the table's row "knock": src/scenes/table/queries.ts, knockAt; its id is the hand,
 * "hand:left" or "hand:right", its place the point struck, on "felt" or "rail"). The list's row table.knock is "the
 * player's or a man's knuckles ... on the table" (sound/sounds.json): the knuckles sound where and when they land,
 * whether or not the game takes the knock as a move. `once`: a kept piece holds its raps already, so a second strike
 * inside it starts no second one. `moveSeconds`: the game's own knock of the player's seat (a check, or keeping all
 * five) that comes this soon after his knuckles sounded is that same knock and sounds no second time (the move goes
 * out when the hand has come up again, within the hands' `tapLiftSeconds`, 0.5 s: src/hands/tuning.ts;
 * tests/sound.handknock.test.ts holds this number over theirs). The sound builder's call, Dec 15, 2026.
 */
export const HAND_KNOCK = { id: "table.knock", once: 0.5, moveSeconds: 0.6 } as const;

/** The player's knocks of this tick that sound, by HAND_KNOCK. Pure: it reads the world and writes nothing. */
export const knocksOfHands = (world: Readonly<World>, tickHz: number): ThingSounding[] => {
  const out: ThingSounding[] = [];
  const rows = world.things?.happened;
  if (!Array.isArray(rows)) return out;
  for (let i = 0; i < rows.length; i++) {
    const h = rows[i]!;
    if (h.what !== "knock" || typeof h.id !== "string" || !h.id.startsWith("hand:")) continue;
    if (out.length > 0 || soundedWithin(world.sound.events, HAND_KNOCK.id, world.tick, Math.round(HAND_KNOCK.once * tickHz), true)) break;
    out.push({ id: HAND_KNOCK.id, at: [h.at[0], h.at[1], h.at[2]], speed: h.speed > 0 ? h.speed : null });
  }
  return out;
};

/** Did the player's own knuckles sound (a row of knocksOfHands: a place and no named source) inside HAND_KNOCK.moveSeconds before this tick, or on it. */
export const handKnockHeard = (world: Readonly<World>, tickHz: number): boolean =>
  soundedWithin(world.sound.events, HAND_KNOCK.id, world.tick, Math.round(HAND_KNOCK.moveSeconds * tickHz) + 1, true);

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
    stepQuarterLandings(world, ctx, written);
    for (const s of takenFromTheBowl(world)) {
      const row = sounding(world, ctx, { id: "peanut.bowl", at: s.at });
      if (row) written.push(row);
    }
    for (const s of knocksOfHands(world, ctx.clock.tickHz)) {
      const row = sounding(world, ctx, s.speed === null ? { id: s.id, at: s.at } : { id: s.id, at: s.at, speed: s.speed });
      if (row) written.push(row);
    }
  }
  return written;
};

// ---- the lighter struck ----

// Keep the sound API, but use the same physical source as the flame and the lid.
export { litLighter };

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
  let start: SoundEvent | null = null;
  const burning = isSounding(world, FLAME_KEY);
  if (!burning && held(lighter)) {
    const source = `thing:${lighter.id}`;
    flameWasAt.set(log, source);
    start = sounding(world, ctx, { id: "lighter.flame", key: FLAME_KEY, source, force: 1, fadeTicks: Math.max(1, Math.round(FLAME_FADE_SECONDS * ctx.clock.tickHz)) });
  } else if (burning && !held(lighter)) quiet(world, ctx, FLAME_KEY, FLAME_FADE_SECONDS);
  if (burning || start) observeFlame(world, lighter, start);
  if (was && !lit) {
    const blast = world.shop?.blast;
    const blasting = !!blast && blast.until === null;
    if (!blasting) sounding(world, ctx, { id: "lighter.close", source: flameWasAt.get(log) ?? "seat:You" });
  }
  return struck;
};

// ---- the player's cigar put out in the ashtray ----

/** The player's cigar that was lit at the last step (its thing's id), by the log the row is written in. */
const cigarWasLit = new WeakMap<object, string | null>();

/** The row of the list: source "the ashtray", "ash tapped into the glass ashtray", "one short, soft, dry, papery hiss as the ash crumbles and sifts down". */
export const CIGAR_OUT_ID = "cigar.ash";

/**
 * THE PLAYER'S LIT CIGAR PRESSED OUT IN THE ASHTRAY (the lead's B8468, Dec 16, 2026: "keep all genuine ashtray
 * events"; the sound builder's call that this is one, his to rule). The shop puts the cigar out where its lit foot
 * comes within CIGAR.ashtrayM of an ashtray's middle (src/shop/cigar.ts, OUT) and says no cue for it. The sound
 * listens: world.shop.cigar was lit at the last step and is not now, and by the shop's own measure (its `cigarEndsOf`
 * and its number, read and not copied) the foot is at an ashtray: the ash is in the glass, one row of cigar.ash at
 * that ashtray. Put out by the extinguisher's blast, or gone while lit (dropped out of the world): no row of this.
 * Called once a tick by the sound system, after the shop has stepped. Returns the row it wrote, or null.
 */
export const stepCigarOut = (world: World, ctx: Ctx): SoundEvent | null => {
  const log = world.sound.events;
  const now = world.shop?.cigar;
  const lit = now && now.lit === true && typeof now.thing === "string" ? now.thing : null;
  const was = cigarWasLit.get(log) ?? null;
  if (lit !== was) cigarWasLit.set(log, lit);
  if (was === null || lit !== null) return null;
  const blast = world.shop?.blast;
  if (blast && blast.until === null) return null;
  const list = world.things?.list;
  if (!Array.isArray(list)) return null;
  const cigar = list.find((t) => t && t.id === was && t.where !== "away");
  const ends = cigar ? cigarEndsOf(world, cigar) : null;
  if (ends === null) return null;
  const place = (t: Thing): t is Thing & { p: Vec3 } => Array.isArray(t.p) && t.p.length >= 3 && Number.isFinite(t.p[0]) && Number.isFinite(t.p[1]) && Number.isFinite(t.p[2]);
  const tray = list.find((t) => t && t.kind === "ashtray" && t.where !== "away" && place(t) && Math.hypot(t.p[0] - ends.foot[0], t.p[1] - ends.foot[1], t.p[2] - ends.foot[2]) <= CIGAR.ashtrayM);
  if (!tray || !place(tray)) return null;
  return sounding(world, ctx, { id: CIGAR_OUT_ID, at: [tray.p[0], tray.p[1], tray.p[2]] }) ?? null;
};

// ---- the pour ----

/** The key of the stream's loop: one looped voice, stopped by a stop row under this key. */
export const POUR_KEY = "pour.stream";
/** The bottles that pour ("the bottle mouth"; a beer's drink is counted, poured and spilt as the whiskey's is: src/scenes/table/glass.ts). */
export const POURING_KINDS: readonly string[] = ["whiskey_bottle", "beer_bottle"];
/**
 * Starting numbers of the sound builder's (Dec 15, 2026), the lead's to move. `holdSeconds`: the stream runs on for
 * so long after the table's last "spill" row of the held bottle, so that a wrist that stops for a few ticks is one
 * pour (MEASURED: a bottle 0.4 full tipped over 4 s loses it in 27 rows on 27 ticks running). `fadeSeconds`: the
 * loop comes up and goes down over so long.
 */
export const POUR = { holdSeconds: 0.25, fadeSeconds: 0.05 } as const;

/** One stream per log. Keep the active bottle while both pour; release it when its stream closes. */
const pouredLast = new WeakMap<object, { tick: number; since: number | undefined; id: string; source: string }>();

/** Is the bottle at the player's mouth on this tick (the table's `data.sipTick`: what leaves it is drunk, not poured)? */
const drunkNow = (t: Thing, tick: number): boolean => t.data?.sipTick === tick;

const canPour = (t: Thing, tick: number) => POURING_KINDS.includes(t.kind) && held(t) && !drunkNow(t, tick);

/** A missed loader retry may join a live stream, not start one from its
 * hold tail. Draw sees the completed tick. SET moves the writer's owner
 * without moving the original play clock. */
export function activePour(row: SoundEvent, world: Readonly<World>): boolean {
  if (row.id !== POUR_KEY || row.key !== POUR_KEY || row.kind !== "sound" || row.action !== "play" ||
      !row.loop || !Number.isSafeInteger(row.tick) || row.tick < 0 || !Number.isSafeInteger(world.tick) ||
      world.tick <= row.tick || !Array.isArray(row.at) || row.at.length !== 3 || !row.at.every(Number.isFinite)) return false;
  const last = pouredLast.get(world.sound.events);
  const list = world.things?.list;
  if (!last || last.since !== row.tick || last.tick !== world.tick - 1 || !last.id ||
      row.source !== last.source || !Array.isArray(list)) return false;
  const matches = list.filter(t => t?.id === last.id);
  if (matches.length !== 1) return false;
  const t = matches[0]!;
  return t.where === "hand" && t.heldBy !== null && canPour(t, last.tick) &&
    world.hands?.[t.heldBy]?.holds === t.id && t.data?.pourTick === last.tick &&
    !t.data.sealed && !t.data.broken && Array.isArray(t.p) && t.p.length === 3 && t.p.every(Number.isFinite);
}

/** A spill marks the initial lean; pourTick marks continued flow even without another spill.
 * Keep the original first-spill then first-flow order unless the current owner is still pouring. */
export const pouringNow = (world: Readonly<World>, owner?: string): Thing | null => {
  const rows = world.things?.happened;
  const list = world.things?.list;
  if (!Array.isArray(rows) || !Array.isArray(list)) return null;
  let first: Thing | null = null;
  for (const row of rows) {
    if (!row || row.what !== "spill" || typeof row.id !== "string") continue;
    const t = thingOf(list, row.id);
    if (!t || !canPour(t, world.tick)) continue;
    if (owner === undefined || t.id === owner) return t;
    first ??= t;
  }
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (t?.data?.pourTick !== world.tick || !canPour(t, world.tick)) continue;
    if (owner === undefined || t.id === owner) return t;
    first ??= t;
  }
  return first;
};

/** Move the same loop without a restart or a new gain. The last bottle owns the end after
 * POUR.holdSeconds. stepActivities still plays glug, overflow and short cues at the glass. */
export const stepPour = (world: World, ctx: Ctx): void => {
  const log = world.sound.events;
  const open = isSounding(world, POUR_KEY);
  const last = open ? pouredLast.get(log) : undefined;
  const bottle = pouringNow(world, last?.id);
  if (bottle) {
    if (last && last.id === bottle.id) {
      last.tick = world.tick;
      return;
    }
    const source = `thing:${bottle.id}`;
    pouredLast.set(log, { tick: world.tick, since: open ? last?.since : world.tick, id: bottle.id, source });
    if (!open) sounding(world, ctx, { id: "pour.stream", key: POUR_KEY, source, force: 1, fadeTicks: Math.max(1, Math.round(POUR.fadeSeconds * ctx.clock.tickHz)) });
    else resound(world, ctx, POUR_KEY, { source });
    return;
  }
  if (!open) return;
  // A delayed short from the other bottle cannot stop this stream or replace its end.
  const rows = world.things?.happened;
  const short = Array.isArray(rows) && rows.some(h => cueOf(h) === "pour.short" && (!last || h.id === last.id));
  if (!short && last && world.tick - last.tick < Math.round(POUR.holdSeconds * ctx.clock.tickHz)) return;
  pouredLast.delete(log);
  quiet(world, ctx, POUR_KEY, POUR.fadeSeconds);
  if (!short) sounding(world, ctx, { id: "pour.end", source: last?.source ?? "seat:You" });
};

// ---- a thing taken up, and the dice shaken in the hand ----

/**
 * Starting numbers of the sound builder's (Dec 15, 2026), the lead's to move; the first three are the shop's for
 * its can (NOISE of src/shop/hears.ts). "Dice shaken in the hand": a die in a hand of the player turns back
 * `turns` times, each at `speedMps` or faster, within `windowSeconds`; not again for `restSeconds` (a piece is 1.2 s
 * of dice in a closed hand).
 */
export const DICE_SHAKE = { speedMps: 0.9, turns: 3, windowSeconds: 0.7, restSeconds: 1.2 } as const;

interface HandMemory {
  /** Only one real car ring. A new grip, hand or sound log starts a fresh gesture. */
  ring?: {
    item: Thing; side: "left" | "right"; tick: number; ready: number; p: Vec3;
    axis?: Vec3; first: number; last: number; travel: number; turns: number;
  };
  /** B15812: only a complete sleeping row can arm the very next tick. Reuse its five slots. */
  gather?: {
    cards: Thing[]; ids: string[]; tick: number; left: boolean; right: boolean;
    length: number; tail: SoundEvent | undefined;
  };
  /** Only the physical board can finish a laydown. A new sound log starts with no grip. */
  board?: {
    card: Thing; side: "left" | "right"; tick: number; released?: number; landed?: boolean;
    length: number; tail: SoundEvent | undefined;
  };
  /** Physical grips, including the ones that made no sound. A change of owner is not a new grip. */
  stacks: Set<string>;
  /** The ranking cards that are up: a hand took each and it has not come to rest on the table since. */
  cards: Set<string>;
  /** The glasses, bottles and car keys that are up: a hand of the player took each and nothing has sounded its coming down since. */
  vessels: Set<string>;
  /** Each die in a hand: where it was, the way it last went fast, the ticks of its turns. */
  dice: Map<string, { p: Vec3; way: Vec3 | null; turns: number[] }>;
  /** The tick the dice last sounded shaken. */
  shookAt: number;
  /** The things a man holds to toss back, or has tossed and that have not come to rest yet (TOSSED_BACK). */
  back: Set<string>;
}
const handMemory = new WeakMap<object, HandMemory>();

const canGather = (world: World, side: "left" | "right", holds: string | null): boolean => {
  const hand = world.hands?.[side], more = world.hands?.more?.[side];
  return !!hand?.tracked && hand.holds === holds && !!more && !more.recoveryStep && !more.recovering;
};

// B15799: “picked up from a table and laid back down” (sound/build_sounds.py:304–306).
// Shop owns pickup. Closing the grid is not a sound, and even a lost controller gives
// shop.card.put. Remember the last low grip, not the speed of the ensuing impact.
const boardDown = (world: World, ctx: Ctx, mem: HandMemory, card?: Thing): SoundEvent | null => {
  const prior = mem.board;
  if (prior) delete mem.board; // only consecutive, valid observations carry over
  if (!card || card.owner !== "You" || card.id !== "house_card" || !card.data || card.data.path ||
      world.game?.over || world.game?.view?.nightOver || !Array.isArray(card.p) ||
      card.p.length !== 3 || !card.p.every(Number.isFinite)) return null;
  const tick = world.tick;
  const log = world.sound.events;
  const side = card.heldBy ?? prior?.side;
  if (side !== "left" && side !== "right") return null;
  const hand = world.hands?.[side], more = world.hands?.more?.[side];
  if (!hand?.tracked || !more || more.recoveryStep || more.recovering) return null;
  if (card.where === "hand") {
    // The stock put aims 30 mm over felt; allow for clearance of the actual grip.
    const height = card.p[1] - ctx.config.seat.tableHeightM;
    if (card.heldBy === side && hand.holds === card.id && world.shop?.cardOpen && height >= 0 && height <= 0.06)
      mem.board = { card, side, tick, length: log.length, tail: log[log.length - 1] };
    return null;
  }
  if (!prior || prior.card !== card || prior.tick !== tick - 1 || card.heldBy !== null ||
      log.length < prior.length || log[prior.length - 1] !== prior.tail ||
      hand.holds !== null || world.shop?.cardOpen !== false || (card.where !== "air" && card.where !== "table")) return null;
  if (prior.released === undefined) {
    // The table can cap even a fast throw to a vertical drop. Require a quiet
    // wrist on every throw sample, including opening (table/index.ts:825–828).
    const motion = world.things.handWas?.[side]?.moved;
    if (more.lastHeld !== card.id || more.letGoAt !== tick || more.sentTo || !Array.isArray(motion) ||
        motion.length !== 4 || !motion.every(v => Array.isArray(v) && v.length === 3 && Math.hypot(...v) < 0.35)) return null;
    prior.released = tick;
  }
  if (tick - prior.released > ctx.clock.tickHz / 2 || !Array.isArray(world.things.happened)) return null;
  for (const h of world.things.happened) {
    if (h.id !== card.id && h.on !== card.id) continue;
    if (prior.landed || h.id !== card.id || h.what !== "landed" || h.on !== "felt" || !(h.speed > 0)) return null;
    prior.landed = true;
  }
  if (soundedWithin(log, "menu.pick", tick, tick - prior.released + 1)) return null;
  if (card.where === "table" && card.asleep && !card.data?.letGo) {
    if (!prior.landed || card.data?.on !== "felt") return null;
    return sounding(world, ctx, { id: "menu.pick", source: card.id, at: [...card.p] });
  }
  prior.tick = tick;
  prior.length = log.length;
  prior.tail = log[log.length - 1];
  mem.board = prior;
  return null;
};

/**
 * A GLASS OR A BOTTLE THE PLAYER'S HAND SETS DOWN (the lead's B8418, Dec 16, 2026: "fix missing triggers at
 * source"). The list's words are "a tumbler set down on the felt", "on the rail or the side table", "the bottle set
 * down", "a beer bottle set down". The table says "landed" only for a thing that FALLS faster than its
 * SIM.bounceMin (0.35 m/s): one a hand lets go at rest on a top (the scripted hand's "put", a real hand that lowers
 * it) gets no row, and the player's own glass let go anywhere is carried home along a path (MEASURED in the joined
 * game, night.later seed 1987: the bottle put at [0.1, 0.3] is on the table on the tick it is let go, no row; the
 * glass rides 8 to 13 ticks and is at its place, no row). So the sound listens for it as it does for the ranking
 * card: a glass or a bottle a hand of the player held, the first tick it is at rest on a top of the table, standing,
 * with no coming down said by the table since it left the hand. Plain force: nobody gave a speed. By the top's name
 * the table wrote on the thing (`data.on`). A thing that fell, was struck on the rail in the hand within `once`,
 * tipped, broke, left the table or went to a man sounds by its own row or not at all: never twice.
 */
const SET_DOWN: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  glass: { felt: "glass.down_felt", rail: "glass.down_wood", "side table": "glass.down_wood", crate: "glass.down_wood" },
  whiskey_bottle: { felt: "bottle.down", rail: "bottle.down", "side table": "bottle.down", crate: "bottle.down" },
  beer_bottle: { felt: "beer.down", rail: "beer.down", "side table": "beer.down", crate: "beer.down" },
  // The car keys the hand lays on the felt (the lead's B8428): the sound the table's own "landed" of them on the felt
  // already has (THING_SOUNDS). On bare wood the list has no sound of them: silent.
  keys: { felt: "keys.drop" },
};
/**
 * THE CAR KEYS IN THE PLAYER'S HAND (the lead's B8428, Dec 16, 2026). `id`, `once`: "keys picked up, shaken or
 * dropped on the floor" (keys.handle) on the tick a hand of the player takes them, not again within `once` (the
 * floor line's own). `stakeSeconds`: the game says `keys_staked` when the keys have lain past the line, let go, for
 * its commit time (config game.commitSeconds, 1.2 s; MEASURED at the keys offer, preset keys.offer: laid at tick
 * 129, staked at 206), and the sound played keys.drop for it THEN, at the seat. The keys' own coming down (a row
 * with a place and no named source: a landing, or the hand's laying them down) is that drop: the game's row that
 * comes this soon after it sounds no second time if laid past the line (tests/sound.realhands.test.ts).
 * A stake with no hand in it (a key, a script, keys that lay there from before) sounds at the seat as before.
 */
export const KEYS_HAND = { id: "keys.handle", once: 1.5, down: "keys.drop", stakeSeconds: 2.5 } as const;

// The ring must travel back and forth in one grip, not merely move fast on a
// reach. Count three reversals of strokes at least 4 cm long on the same axis.
// Ignore pickup motion entirely; a pause or jump loses the partial gesture.
function shakeKeys(world: World, ctx: Ctx, mem: HandMemory, t: Thing): SoundEvent | null {
  const side = t.heldBy, tick = world.tick, hz = ctx.clock.tickHz;
  if (!side || t.where !== "hand" || t.owner !== "You" || t.data?.path || t.data?.spot === "pot" ||
      !canGather(world, side, t.id) || world.hands[side].grip !== "fist" || world.hands[side].gripBlend !== 1 ||
      world.hands.more[side].awaitingOpen || world.hands[side === "left" ? "right" : "left"].holds === t.id ||
      !Array.isArray(t.p) || t.p.length !== 3 || !t.p.every(Number.isFinite) || saidOf(world, t.id)) return null;
  const r = mem.ring, pause = Math.round(KEYS_HAND.once * hz);
  if (!r || r.item !== t || r.side !== side || r.tick !== tick - 1) {
    mem.ring = { item: t, side, tick, ready: tick + pause, p: [...t.p], first: tick, last: tick, travel: 0, turns: 0 };
    return null;
  }
  r.tick = tick;
  const dx = t.p[0] - r.p[0], dy = t.p[1] - r.p[1], dz = t.p[2] - r.p[2];
  r.p[0] = t.p[0]; r.p[1] = t.p[1]; r.p[2] = t.p[2];
  if (tick < r.ready) return null;
  const d = Math.hypot(dx, dy, dz);
  if (tick - r.last > 0.12 * hz || tick - r.first > 0.7 * hz || d > 0.06) r.axis = undefined;
  if (d > 0.06 || d * hz < 0.9) return null;
  if (!r.axis) {
    r.axis = [dx / d, dy / d, dz / d];
    r.first = r.last = tick;
    r.turns = 0;
    r.travel = d;
    return null;
  }
  const along = dx * r.axis[0] + dy * r.axis[1] + dz * r.axis[2];
  if (Math.abs(along) * hz < 0.9) return null;
  r.last = tick;
  if (r.travel * along >= 0) {
    r.travel += along;
    return null;
  }
  r.turns = Math.abs(r.travel) >= 0.04 ? r.turns + 1 : 0;
  r.travel = along;
  if (r.turns < 3) return null;
  r.axis = undefined;
  r.ready = tick + pause;
  if (soundedWithin(world.sound.events, KEYS_HAND.id, tick, pause)) return null;
  return sounding(world, ctx, { id: KEYS_HAND.id, at: [...t.p] });
}

/** The latest placed drop within stakeSeconds decides: a home drop supersedes any older crossing. */
export const keysDownHeard = (world: Readonly<World>, tickHz: number, purpose?: "stake"): boolean =>
  soundedWithin(world.sound.events, KEYS_HAND.down, world.tick, Math.round(KEYS_HAND.stakeSeconds * tickHz) + 1, purpose ?? true);
/** THING_SOUNDS' own `once` of the four set-down sounds. */
const SET_DOWN_ONCE_SECONDS = 0.5;
/**
 * A THING A MAN TOSSES BACK TO ITS PLACE (the lead's B8537 and B8544, Dec 16, 2026: "coverage of visible actions with
 * available recordings"). The table puts a thing back by a man's hand (src/scenes/table/queries.ts, comeBack: the row
 * "came_back", on the man; the thing waits in his hand, flies a computed path and is at its place within
 * shop.returnSeconds): a glass or a bottle that broke comes back whole (acts.ts, stepBroken), the car keys and the
 * ranking card come back off the floor (queries.ts, bringBackStrays). It ends that path with "landed" at speed 0,
 * which is no landing to THING_SOUNDS (a card dealt and a bet pushed end the same way), so it came down silent
 * (MEASURED, night.later seed 1987: the bottle the player broke on the floor is back on the felt from Donnie's hand
 * 360 ticks later with no sound of it). Now: a thing of these kinds that came back sounds, on the first tick it is
 * at rest on a top of the table, standing, as it does when the player's hand sets it there (SET_DOWN: a tumbler, a
 * bottle "set down", the keys "landing on ... felt"), and the ranking card is "put down" (stepTaken's own card
 * line). Plain force: its speed there is 0. One the player's hand takes out of the air, one that is gone, and one
 * whose coming down the table says itself are left to their own lines. Every other kind that comes back (a card,
 * money) has no fitting sound in the list: silent.
 */
export const TOSSED_BACK: Readonly<Record<string, Readonly<Record<string, string>>>> = SET_DOWN;
/** Does the table say a coming down of this thing on this tick: a landing, a blow, a strike on the rail, a tip or a break. */
const saidOf = (world: Readonly<World>, id: string): boolean => {
  const rows = world.things?.happened;
  if (!Array.isArray(rows)) return false;
  for (let i = 0; i < rows.length; i++) {
    const h = rows[i] as { what?: unknown; id?: unknown; on?: unknown; speed?: unknown; cue?: unknown };
    if (h.id !== id && h.on !== id) continue;
    if ((h.what === "landed" || h.what === "hit" || h.what === "struck") && typeof h.speed === "number" && h.speed > 0) return true;
    if (h.what === "tipped") return true;
    if (h.what === "activity" && typeof h.cue === "string" && h.cue.endsWith(".smash")) return true;
  }
  return false;
};

/**
 * Called once a tick by the sound system, after the things have stepped. Writes "the worn ranking card picked up or
 * put down" (card.ranking) on the tick a hand of the player takes it and on the tick it is at rest on the table
 * again (the table says no "landed" for it: let go, it goes home along a path, MEASURED Dec 15, 2026; on the floor
 * it is not put down), and "dice shaken in the hand" (dice.shake) by DICE_SHAKE. Returns the rows it wrote.
 */
export const stepTaken = (world: World, ctx: Ctx): SoundEvent[] => {
  const written: SoundEvent[] = [];
  const log = world.sound.events;
  let mem = handMemory.get(log);
  if (!mem) handMemory.set(log, (mem = { stacks: new Set(), cards: new Set(), vessels: new Set(), dice: new Map(), shookAt: -Infinity, back: new Set() }));
  const list = world.things?.list;
  if (!Array.isArray(list)) {
    delete mem.ring;
    delete mem.board;
    delete mem.gather;
    mem.stacks.clear();
    return written;
  }
  const said = world.things?.happened;
  let potStack = false;
  if (Array.isArray(said)) for (let i = 0; i < said.length; i++) {
    const h = said[i] as { what?: unknown; id?: unknown };
    if (h.what === "came_back" && typeof h.id === "string") mem.back.add(h.id);
    if (cueOf(h) === "pot.take" && typeof h.id === "string" && thingOf(list, h.id)?.kind === "stack") potStack = true;
  }
  // At most two hands. Forget released or removed stacks even when the list changes.
  for (const id of mem.stacks) {
    const t = thingOf(list, id);
    if (!t || t.kind !== "stack" || t.where !== "hand" || !held(t)) mem.stacks.delete(id);
  }
  const hz = ctx.clock.tickHz;
  const dice = new Set<string>();
  let shaken: Thing | null = null;
  let board: Thing | undefined;
  let invalidBoard = false;
  // "Five cards picked up and squared into a fan" (sound/build_sounds.py:70–72).
  // Use the existing pass, not a fresh deck search. A seat mark is independent.
  const gather: NonNullable<HandMemory["gather"]> = mem.gather ??= {
    cards: [], ids: [], tick: -1, left: false, right: false, length: 0, tail: undefined,
  };
  const live = world.hands?.autoplay === false && !world.game?.over && !world.game?.view?.nightOver;
  const left = world.hands?.left?.holds === "fan.You", right = world.hands?.right?.holds === "fan.You";
  const side = left === right ? null : left ? "left" : "right";
  let resting = live && !left && !right;
  let lifting = live && !!side && gather[side] && gather.tick === world.tick - 1 &&
    log.length >= gather.length && log[gather.length - 1] === gather.tail && canGather(world, side, "fan.You");
  let slots = 0;
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (!t || typeof t !== "object" || typeof t.id !== "string") {
      invalidBoard = true;
      continue;
    }
    if (t.kind === "house_card") {
      if (board) invalidBoard = true;
      board = t;
    }
    if ((resting || lifting) && t.kind === "card" && t.data?.seat === "You") {
      const slot = t.data.slot;
      if (t.owner !== "You" || t.data.path || typeof slot !== "number" || !Number.isInteger(slot) ||
          slot < 0 || slot >= 5 || (slots & (1 << slot))) {
        resting = lifting = false;
      } else {
        slots |= 1 << slot;
        if (resting && t.data.spot === "row" && t.where === "table" && t.data.on === "felt" && t.asleep && t.heldBy === null) {
          gather.cards[slot] = t;
          gather.ids[slot] = t.id;
        } else resting = false;
        if (lifting && (t.data.spot !== "fan" || t.where !== "hand" || t.heldBy !== side ||
            gather.cards[slot] !== t || gather.ids[slot] !== t.id)) lifting = false;
      }
    }
    // B15732: the player's pile has no pot.take receipt. The receipt wins if
    // both hands lift together; a suppressed grip never sounds a tick later.
    if (t.kind === "stack" && t.where === "hand" && held(t) && !mem.stacks.has(t.id)) {
      mem.stacks.add(t.id);
      if (!potStack && t.owner === "You" && t.data?.spot === "pile" && t.data.path !== true &&
          Array.isArray(t.p) && Number.isFinite(t.p[0]) && Number.isFinite(t.p[1]) && Number.isFinite(t.p[2]) &&
          !soundedWithin(log, "money.handle", world.tick, Math.round(0.5 * hz))) {
        const row = sounding(world, ctx, { id: "money.handle", at: [t.p[0], t.p[1], t.p[2]] });
        if (row) written.push(row);
      }
    }
    if (t.kind === "ranking_card") {
      // One a man tosses back is up until it lies on the table again: "put down" there (TOSSED_BACK).
      if (mem.back.delete(t.id) && t.where !== "away") mem.cards.add(t.id);
      const up = mem.cards.has(t.id);
      const inHand = t.heldBy === "left" || t.heldBy === "right";
      const down = !inHand && t.where === "table" && t.data?.path !== true;
      if (t.where === "away") mem.cards.delete(t.id);
      else if ((inHand && !up) || (down && up)) {
        if (down) mem.cards.delete(t.id);
        else mem.cards.add(t.id);
        const row = sounding(world, ctx, { id: "card.ranking", source: `thing:${t.id}` });
        if (row) written.push(row);
      }
      continue;
    }
    if (mem.back.has(t.id)) {
      const tops = TOSSED_BACK[t.kind];
      // No sound of this kind, taken out of the air by the player, or gone: left to its own lines below.
      if (!tops || t.heldBy === "left" || t.heldBy === "right" || t.where === "away") mem.back.delete(t.id);
      else if (t.where === "man" || t.where === "air" || t.data?.path === true) {
        // In his hand or on its way. A coming down the table says of it meanwhile is that row's sound.
        if (saidOf(world, t.id)) mem.back.delete(t.id);
        continue;
      } else {
        mem.back.delete(t.id);
        mem.vessels.delete(t.id);
        const top = tops[String(t.data?.on)];
        const fits = t.where === "table" && t.heldBy == null && t.data?.tip !== true && t.data?.broken !== true && top !== undefined;
        if (fits && !saidOf(world, t.id) && !soundedWithin(log, top, world.tick, Math.round(SET_DOWN_ONCE_SECONDS * hz)) && Array.isArray(t.p) && Number.isFinite(t.p[0]) && Number.isFinite(t.p[1]) && Number.isFinite(t.p[2])) {
          const row = sounding(world, ctx, { id: top, at: [t.p[0], t.p[1], t.p[2]] });
          if (row) written.push(row);
        }
        continue;
      }
    }
    const setDown = SET_DOWN[t.kind];
    if (setDown) {
      if (held(t) && t.where !== "away") {
        // The keys taken up: "keys picked up" (KEYS_HAND), once a taking, at the keys.
        if (t.kind === "keys" && !mem.vessels.has(t.id) && !soundedWithin(log, KEYS_HAND.id, world.tick, Math.round(KEYS_HAND.once * hz)) && Array.isArray(t.p) && Number.isFinite(t.p[0]) && Number.isFinite(t.p[1]) && Number.isFinite(t.p[2])) {
          const row = sounding(world, ctx, { id: KEYS_HAND.id, at: [t.p[0], t.p[1], t.p[2]] });
          if (row) written.push(row);
        }
        mem.vessels.add(t.id);
        if (live && t.kind === "keys" && t.id === "keys") {
          const row = shakeKeys(world, ctx, mem, t);
          if (row) written.push(row);
        }
      } else if (mem.vessels.has(t.id)) {
        // Still on its way (falling, or carried home along a path): wait. Anywhere but at rest on the table it is
        // not "set down" (the floor, a man's hand, gone, lying, broken), and a coming down the table SAID on this
        // tick (landed, hit, struck, tipped, broke: soundsOfThings and stepActivities read it) is that row's sound.
        const going = t.where === "air" || t.data?.path === true;
        if (!going) {
          mem.vessels.delete(t.id);
          const top = setDown[String(t.data?.on)];
          const fits = t.where === "table" && t.heldBy == null && t.data?.tip !== true && t.data?.broken !== true && top !== undefined;
          if (fits && !saidOf(world, t.id) && !soundedWithin(log, top, world.tick, Math.round(SET_DOWN_ONCE_SECONDS * hz)) && Array.isArray(t.p) && Number.isFinite(t.p[0]) && Number.isFinite(t.p[1]) && Number.isFinite(t.p[2])) {
            const row = sounding(world, ctx, { id: top, at: [t.p[0], t.p[1], t.p[2]] });
            if (row) written.push(row);
          }
        } else if (saidOf(world, t.id)) mem.vessels.delete(t.id);
      }
      continue;
    }
    if (t.where === "away" || !held(t)) continue;
    if (!Array.isArray(t.p) || t.p.length < 3 || !Number.isFinite(t.p[0]) || !Number.isFinite(t.p[1]) || !Number.isFinite(t.p[2])) continue;
    if (t.kind === "die") {
      dice.add(t.id);
      const was = mem.dice.get(t.id);
      if (!was) {
        mem.dice.set(t.id, { p: [t.p[0], t.p[1], t.p[2]], way: null, turns: [] });
        continue;
      }
      const v: Vec3 = [(t.p[0] - was.p[0]) * hz, (t.p[1] - was.p[1]) * hz, (t.p[2] - was.p[2]) * hz];
      was.p = [t.p[0], t.p[1], t.p[2]];
      if (Math.hypot(v[0], v[1], v[2]) < DICE_SHAKE.speedMps) continue;
      if (was.way && v[0] * was.way[0] + v[1] * was.way[1] + v[2] * was.way[2] < 0) {
        was.turns.push(world.tick);
        while (was.turns.length > 0 && world.tick - was.turns[0]! > DICE_SHAKE.windowSeconds * hz) was.turns.shift();
        if (was.turns.length >= DICE_SHAKE.turns) {
          was.turns.length = 0;
          shaken ??= t;
        }
      }
      was.way = v;
    }
  }
  if (mem.ring && mem.ring.tick !== world.tick) delete mem.ring;
  // Missing, split, rejoined, transferred or already up: consume the old edge.
  const complete = !invalidBoard && slots === 0b11111;
  gather.left = complete && resting && canGather(world, "left", null);
  gather.right = complete && resting && canGather(world, "right", null);
  if (gather.left || gather.right) {
    gather.tick = world.tick;
    gather.length = log.length;
    gather.tail = log[log.length - 1];
  }
  if (complete && lifting && side) {
    const row = sounding(world, ctx, { id: "cards.pickup", source: `hand:${side}` });
    if (row) written.push(row);
  }
  const laid = boardDown(world, ctx, mem, invalidBoard ? undefined : board);
  if (laid) written.push(laid);
  for (const id of mem.dice.keys()) if (!dice.has(id)) mem.dice.delete(id);
  if (shaken && world.tick - mem.shookAt >= DICE_SHAKE.restSeconds * hz) {
    mem.shookAt = world.tick;
    const row = sounding(world, ctx, { id: "dice.shake", source: `thing:${shaken.id}` });
    if (row) written.push(row);
  }
  return written;
};

// ---- the table's actions (the lead's B8051, Dec 15, 2026; src/core/CONTRACT.md, "An action with a thing") ----
// The table may write `{ what: "activity", cue, id, at, on, speed }` to world.things.happened at the physical
// instant of an action, one row an action. The sound listens only: it reads the row on its tick and writes the
// bought sound ACTIVITY_SOUNDS names for the cue, at the row's place. It builds no action and writes nothing of
// the table's. `what` and `cue` are read BY NAME off the row, so that this file holds on a tree whose
// src/core/world.ts does not yet have them (the contract is the lead's edf502d7, on its own line).

/** One line of what an action of the table sounds like. */
export interface ActivitySound {
  cue: string;
  /** Only when the row's thing (`id`) is of one of these kinds. Left out: any thing. */
  kinds?: readonly string[];
  /** A sound id of sound/sounds.json: an existing take, none bought for this. */
  id: string;
  /** The row's `speed` is how fast two things met, in metres a second: the force is read from it. Else plain force. */
  bySpeed?: true;
  allPieces?: true;
  /** Not again within so many seconds of the last row of this sound in the log, whoever wrote it. */
  once?: number;
}

/**
 * The first line that fits sounds; a cue with no line is silent and is counted (`unheardActivities`).
 * The list's own `when` beside each:
 *   pour.glug       "over the stream, as air goes back into the bottle": once as real drink goes into a glass from a
 *                   bottle (the table says pour.own or pour.for when 0.03 l has gone in). The stream itself and its
 *                   end sound already, off the table's "spill" rows (stepPour): no second sound is laid on them.
 *   pour.overflow   "the glass runs over".
 *   glass.clink     "two glasses touch": the same sound the table's "hit" of two glasses has; `once` holds the two
 *                   to one when the table says both of one touch.
 *   glass.smash, bottle.smash, beer.smash   "a tumbler breaks", "the whiskey bottle breaks", "a beer bottle breaks":
 *                   a bottle's break is read by the kind of the thing that broke.
 *   beer.cap        "the cap comes off". beer.crate "a bottle is pulled from the case".
 *   cigar.cut, cigar.light, peanut.crack, chair.scrape, lighter.open, lighter.miss: the cue is the sound's own name,
 *                   for the unit that builds the action to say.
 */
export const ACTIVITY_SOUNDS: readonly ActivitySound[] = [
  { cue: "pour.own", kinds: POURING_KINDS, id: "pour.glug", allPieces: true },
  { cue: "pour.for", kinds: POURING_KINDS, id: "pour.glug", allPieces: true },
  { cue: "pour.overfill", id: "pour.overflow", once: 1 },
  { cue: "glass.clink", id: "glass.clink", bySpeed: true, once: 0.3 },
  { cue: "glass.smash", id: "glass.smash" },
  { cue: "bottle.smash", kinds: ["beer_bottle"], id: "beer.smash" },
  { cue: "bottle.smash", id: "bottle.smash" },
  { cue: "beer.smash", id: "beer.smash" },
  { cue: "beer.pop", id: "beer.cap" },
  { cue: "beer.take", id: "beer.crate", once: 1 },
  { cue: "cigar.cut", id: "cigar.cut" },
  { cue: "cigar.light", id: "cigar.light" },
  { cue: "peanut.crack", id: "peanut.crack", allPieces: true },
  // A short pour (src/scenes/table/pour.ts; the lead's B8124): the take is the pour's own end, so stepPour stops the
  // stream on that tick and writes no pour.end.
  { cue: "pour.short", id: "pour.short" },
  { cue: "chair.scrape", id: "chair.scrape" },
  // Vince's own bowl come down on the felt and pushed to the player (script E4.08; the lead's B8226; the table's
  // src/scenes/table/vincebowl.ts says the row once, on the tick it really slides, and not when he holds it out).
  // The list: "an object pushed across felt and let go: a soft drag and stop". The shop's own slide of a bought
  // thing (src/shop/buying.ts, source "Sal") is another event and is not this line.
  { cue: "shop.slide", id: "shop.slide" },
  { cue: "lighter.open", id: "lighter.open" },
  { cue: "lighter.miss", id: "lighter.miss" },
  // A man's hand takes what the player owes out of the player's pile (the table's src/scenes/table/owed.ts; the lead's
  // B8272): one row a take, on the tick the stacks leave the pile, at where the top one lay; a fine to a man, or the
  // house's price to the dealer. The list: "a stack picked up, counted or riffled with a thumb". No row, no sound: a
  // take that comes to nothing is silent. The landing in his pile is the table's own money landing.
  { cue: "money.fine", id: "money.handle" },
  { cue: "money.price", id: "money.handle" },
  // The player's own hand takes a stack off the pot (the table's src/scenes/table/acts.ts, sayTaken: one row a taking,
  // on the tick the hand has it, at the stack; the lead's B8537, Dec 16, 2026: "coverage of visible actions with
  // available recordings"). The list's words again: "a stack picked up", "the bills in a hand". Two hands that take
  // two stacks within `once` are one sound. The keys taken off the pot are "keys picked up" (KEYS_HAND): stepTaken
  // has sounded them on this tick, before this is read, and `once` (KEYS_HAND's own) holds the two to one. A roll
  // taken has no line: the list has a roll "set down or tossed in" and none taken up; it is counted unheard.
  { cue: "pot.take", kinds: ["stack"], id: "money.handle", once: 0.5 },
  { cue: "pot.take", kinds: ["keys"], id: "keys.handle", once: 1.5 },
];

/**
 * The cues the table has named that the list holds NO take for (sound/sounds.json, read Dec 15, 2026): silent, and
 * said so here, so that a silence is a known one. No take is bought and none is borrowed from another row.
 */
export const ACTIVITY_SILENT: Readonly<Record<string, string>> = {
  sip: "the list has no row of a man or the player drinking: no swallow, no sip",
  "drink.bottle": "the same: no row of drinking from the bottle",
  "beer.drink": "the same: no row of drinking a beer",
  "glass.up": "a glass raised touches nothing; the clink is its own cue",
  "beer.struggle": "the list has the cap coming off (beer.cap) and no row of a cap that will not",
  "bottle.pickup": "the list has a bottle set down (bottle.down, beer.down) and no row of one taken up",
  // The table's src/scenes/table/dice.ts says it once a throw, on the tick a thrown die comes to lie.
  "die.rest": "a die that has come to lie makes no sound: its roll and its landing are heard as it lands (dice.roll, dice.floor)",
};

/** The cues heard that no line and no silence names, by the log they would have been written in: for a test or a report to read. */
const unheard = new WeakMap<object, Map<string, number>>();
export const unheardActivities = (world: Readonly<World>): ReadonlyMap<string, number> => unheard.get(world.sound.events) ?? new Map();

/** The row's cue when the row is an action of the table, else null. Read by name (see the head of this part). */
export const cueOf = (row: unknown): string | null => {
  if (!row || typeof row !== "object") return null;
  const r = row as { what?: unknown; cue?: unknown };
  return r.what === "activity" && typeof r.cue === "string" && r.cue.length > 0 ? r.cue : null;
};

/** The line an action sounds by: the first of the table given whose cue and kinds fit. Pure. */
export const soundOfActivity = (cue: string, kind: string | undefined, table: readonly ActivitySound[] = ACTIVITY_SOUNDS): ActivitySound | null => {
  for (const line of table) if (line.cue === cue && (!line.kinds || (kind !== undefined && line.kinds.includes(kind)))) return line;
  return null;
};

/**
 * Called once a tick by the sound system, after stepThings (so that a touch the table said both ways is one
 * sound). Returns the rows it wrote.
 */
export const stepActivities = (world: World, ctx: Ctx, table: readonly ActivitySound[] = ACTIVITY_SOUNDS): SoundEvent[] => {
  const written: SoundEvent[] = [];
  const rows = world.things?.happened as readonly unknown[] | undefined;
  if (!Array.isArray(rows) || !rows.length) return written;
  const list = Array.isArray(world.things.list) ? world.things.list : [];
  for (let i = 0; i < rows.length; i++) {
    const cue = cueOf(rows[i]);
    if (cue === null) continue;
    const h = rows[i] as { id?: unknown; at?: unknown; speed?: unknown };
    const thing = typeof h.id === "string" ? thingOf(list, h.id) : undefined;
    const line = soundOfActivity(cue, thing?.kind, table);
    if (!line) {
      if (!(cue in ACTIVITY_SILENT)) {
        let seen = unheard.get(world.sound.events);
        if (!seen) unheard.set(world.sound.events, (seen = new Map()));
        seen.set(cue, (seen.get(cue) ?? 0) + 1);
      }
      continue;
    }
    if (line.once !== undefined && soundedWithin(world.sound.events, line.id, world.tick, Math.round(line.once * ctx.clock.tickHz))) continue;
    const at = h.at;
    const placed = Array.isArray(at) && at.length >= 3 && Number.isFinite(at[0]) && Number.isFinite(at[1]) && Number.isFinite(at[2]);
    // No place on the row (a made-up row): at the thing, else at the player's seat.
    const where = placed ? { at: [at[0], at[1], at[2]] as Vec3 } : { source: thing ? `thing:${thing.id}` : "seat:You" };
    const speed = line.bySpeed && typeof h.speed === "number" && h.speed > 0 ? { speed: h.speed } : { allPieces: line.allPieces };
    const row = sounding(world, ctx, { id: line.id, ...where, ...speed });
    if (row) written.push(row);
  }
  return written;
};

// ---- the chair as the player gets up (the lead's B8050, Dec 15, 2026: "chair scrape on actual leave or movement") ----

/**
 * Called once a tick by the sound system, after the game has stepped. The game says `player_left` on the tick the
 * player leaves the table ("Leave the table" on the watch): his chair goes back. The list: "a chair is shoved a few
 * inches". One row, at his seat, at plain force. (A chair that a unit moves says the action `chair.scrape` itself:
 * ACTIVITY_SOUNDS.) Returns the row it wrote, or null.
 */
export const stepLeft = (world: World, ctx: Ctx): SoundEvent | null => {
  const rows = world.game?.happenings as readonly { kind?: unknown }[] | undefined;
  if (!Array.isArray(rows)) return null;
  for (let i = 0; i < rows.length; i++) if (rows[i]?.kind === "player_left") return sounding(world, ctx, { id: "chair.scrape", source: "seat:You" }) ?? null;
  return null;
};

const dropPastLine = (at: Vec3 | null): boolean =>
  Array.isArray(at) && at.length === 3 && [at[0], at[1], at[2]].every(Number.isFinite) && isPastLineOf("You", [at[0], at[2]]);

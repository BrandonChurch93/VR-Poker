// The sound system (slot "sound", after the talk): it writes the rows that follow from the state of
// the world alone. Everything else in the log is added by the system that sees it happen, through
// `sounding` (src/sound/log.ts). It steps the same in live, in autopilot and in capture; whether
// anything is heard is no business of this file.
//
// What it derives:
//   the beds        bed.room_tone, bed.fan_motor, bed.neon, bed.street from tick 0 (kit/12, section 8),
//                   each at its own trim (config mix.trimDb, the manager's call M58)
//   the fan's tick  fan.tick once on every turn of world.room.fan, at its own trim (M58)
//   the neon        bed.neon is louder while the lamp is off, from its trimmed level
//   the radio       the piece of world.room.radio. bed.radio_static sounds only in the gap between two
//                   pieces, never under a piece (the manager's call M57, kit/addenda/012, section 3.3)
//   the talk        every row of world.talk.started from the man's mouth; a stop when a line is cut
//   the game        the plain sound of each of world.game.happenings (cards, money, the keys), at the
//                   seat it happened at. FOR NOW: when the things of the table are real and sound for
//                   themselves by their own speed (`sounding`), this is turned off (`gameSounds: false`).
//   the cards dealt every `dealt` row of world.things.happened: one piece of cards.deal a card, at
//                   the place the card comes to rest, timed to its landing (src/sound/deal.ts, M49).
//   a loose thing   the sound `THING_SOUNDS` names for a row of world.things.happened (a peanut, a die, a
//                   glass, a bottle, the keys, a small hard thing: landed, hit, tipped, eaten), at the row's
//                   own place, its force from the row's own speed (src/sound/things.ts, Dec 15, 2026).
//   the watch       watch.button on the tick the hands say the press of the watch's own button
//                   (world.hands.presses), at the left wrist (src/sound/watch.ts, Dec 15, 2026).
//   a business's mark  the sound `MARK_SOUNDS` names for a man's action, once on the tick of each of its
//                   marks, at his seat (the lead's mail B4173 (7), Dec 8, 2026). An id the list does not
//                   hold is asked for and stays silent (kit/12-SOUND.md, section 3).
import type { GameEvent, ManName } from "../game/events";
import { takeKeyOrigin } from "../core/key-payment";
import { addSound, type Ctx, type Inputs, type SoundEvent, type System, type Vec3, type World } from "../core/world";
import { bedGain } from "../scenes/room/index";
import { actionMarks, MEN } from "../scenes/sal/puppet/api";
import { hasGiver, isRefundAction, moveOf, placeOnMove } from "../scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../scenes/table/onmove";
import { cardIdOf, handOf, pathAt, pathEnd, rowCardPose } from "../scenes/table/cards";
import { placeOf as tablePlace, TABLE } from "../scenes/table/layout";
import { KEYS_ACTION, KEYS_TAKE, keysStepsOf } from "../scenes/sal/built/keys";
import { beatOfFileMark, performanceAt, TELL_ACTION, TELL_PERFORMANCE, VARIANT_PERFORMANCES } from "../scenes/sal/built/played";
import puffSteps from "../scenes/sal/built/puff.json";
import salSteps from "../scenes/sal/built/seconds.json";
import { FILE_NAMES as DONNIE_NAMES, performanceAt as donnieDrawnAt } from "../scenes/donnie/built/played";
import { FILE_NAMES as VINCE_NAMES, performanceAt as vinceDrawnAt } from "../scenes/vince/built/played";
import { TABLE_NEAR_ROWS } from "../scenes/men/tableguard.near";
import { tiltOf } from "../scenes/table/glass";
import { carriedGlassAt, GLASS_ID, mayCarryOn } from "../scenes/table/glasshold";
import { config as showcase } from "../core/config";
import { SOUND } from "./book";
import { takeDealt } from "./deal";
import { HAND_KNOCK, handKnockHeard, KEYS_HAND, keysDownHeard, stepActivities, stepCigarOut, stepLeft, stepLighter, stepPour, stepTaken, stepThings, type ThingSound } from "./things";
import { stepBrush } from "./brush";
import { stepCardFans } from "./card-fan";
import { placeDrawSlide } from "./draw-slide";
import { railTapAt } from "./rail-tap";
import { jacketGrabAt } from "./jacket";
import { stepGestures } from "./gesture";
import { stepPeanutsOnMen } from "./peanutman";
import { stepWatch } from "./watch";
import { trimGainOf } from "./levels";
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

/**
 * The spoken lines the talk cut at the end of a word ON THIS TICK, by the log they are in: the key and the line.
 * The talk steps before the sound and tells it here (src/core/systems.ts); `stepTalk` reads it for the stop row it
 * writes on that tick and empties it. Nothing of it is in the world. Lost, nothing breaks: the stop row is then
 * written with no mark, as before.
 */
const wordCutNotes = new WeakMap<object, { tick: number; key: string; lineId: string }[]>();
export const noteWordCut = (world: World, speaker: ManName, lineId: string): void => {
  const notes = wordCutNotes.get(world.sound.events) ?? [];
  notes.push({ tick: world.tick, key: lineKey(speaker), lineId });
  wordCutNotes.set(world.sound.events, notes);
};

/** A gain of the log: six places, as `sounding` writes them. */
const six = (gain: number) => Math.round(gain * 1e6) / 1e6;

/**
 * Starts a bed. `gain` is the bed's own level before its trim (1, or the neon's by the lamp); the row holds
 * that level times the bed's trim of config mix.trimDb (M57, M58), so both players play the trimmed level.
 */
const startBed = (world: World, ctx: Ctx, id: string, source: string, gain = 1, fadeSeconds: number = TUNING.bedFadeSeconds) => {
  if (!SOUND.has(id)) return;
  addSound(world, { id, kind: "sound", source, at: placeOf(source, world, ctx.config), loop: true, key: id, gain: six(gain * trimGainOf(id, ctx.config.mix)), fadeTicks: Math.round(fadeSeconds * ctx.clock.tickHz) });
};

// The neon's hum comes up when the lamp is out: the level is the room's own rule (src/scenes/room,
// bedGain), read for where the lamp is going, never repeated here.
const neonPlain = (world: Readonly<World>) => bedGain("bed.neon", { lamp: { ...world.room.lamp, level: world.room.lamp.on ? 1 : 0 } });
/** The level the neon's row holds: the room's rule times the neon's trim (M58: it still rises with the lamp off, from its new level). */
const neonGain = (world: Readonly<World>, ctx: Ctx) => six(neonPlain(world) * trimGainOf("bed.neon", ctx.config.mix));

const stepBeds = (world: World, ctx: Ctx) => {
  const open = indexOf(world).open;
  for (const [id, source] of BEDS) {
    const wanted = id === "bed.fan_motor" ? world.room.fan.on : id === "bed.neon" ? world.room.neon.on : true;
    if (wanted && !open.has(id)) startBed(world, ctx, id, source, id === "bed.neon" ? neonPlain(world) : 1);
    else if (!wanted && open.has(id)) quiet(world, ctx, id, TUNING.bedFadeSeconds);
  }
  // The hum's level follows the lamp, by the room's own rule. Where the room has written the row on a
  // pull of the chain (only a build with no sound system asks it to: `rows: "all"`), the log already
  // holds the room's level for this lamp and none is added: it is never set twice. That row of the
  // room's holds no trim.
  const neon = indexOf(world).open.get("bed.neon");
  if (neon && neon.gain !== neonGain(world, ctx) && neon.gain !== neonPlain(world)) resound(world, ctx, "bed.neon", { gain: neonGain(world, ctx), source: "neon", fadeSeconds: TUNING.bedFadeSeconds });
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
  // One tick a turn: where another system has written this turn's tick on this tick, none is added.
  if (indexOf(world).playedAt.get("fan.tick") === world.tick) return;
  if (turnsAt(fan.angle) !== turnsAt(fan.angle - step)) sounding(world, ctx, { id: "fan.tick", source: "fan", force: TUNING.fanTickForce });
};

/** The radio's music that sounds now, under whatever key its row was written. */
const radioOpen = (world: Readonly<World>, ctx: Ctx) => {
  const ids = ctx.config.music.radio.map((p) => p.id);
  return [...indexOf(world).open].filter(([, o]) => o.kind === "music" && ids.includes(o.id));
};

const stepRadio = (world: World, ctx: Ctx, tick: number) => {
  // kit/13-SHOP.md:69 ("While it plays the radio is down") & kit/12-SOUND.md:86:
  // while Donnie's tape plays, no radio piece is heard; when the tape stops or is ejected,
  // room.ts advances the queue and the radio returns with its next piece.
  const tapePlaying = world.shop.boomboxPlaying;
  const wanted = tapePlaying ? null : world.room.radio.pieceId;
  const mine = indexOf(world).open.get(RADIO_KEY);
  if (mine && mine.id !== wanted) quiet(world, ctx, RADIO_KEY);
  if (tapePlaying) {
    for (const [key] of radioOpen(world, ctx)) {
      if (key !== RADIO_KEY) quiet(world, ctx, key);
    }
  }
  // The radio's piece sounds once: where another system has written its row (the room, under a key of
  // its own), none is added. The piece starts where the radio is in it: the night's first, part way in.
  // THE ROW'S PLACE IS THE ROOM'S PLACE IN THE PIECE AND NOTHING MORE (the manager's call 191, M101,
  // Dec 2, 2026). The room sets `since` to the tick the piece's first sample sounded, or would have
  // (stepRadio of src/scenes/room/room.ts): the night's first piece began before the player sat down,
  // so its `since` lies before tick 0, and `tick - since` is the place in the piece. The queue's
  // `offsetTicks` is already inside `since`. Until this mend it was added a second time here, and the
  // night's first piece started at twice the room's place: past the file's end in some nights.
  const there = radioOpen(world, ctx).some(([, o]) => o.id === wanted);
  if (wanted && !there && ctx.config.music.radio.some((p) => p.id === wanted)) {
    const into = Math.max(0, tick - world.room.radio.since);
    addSound(world, { id: wanted, kind: "music", source: RADIO_KEY, at: placeOf(RADIO_KEY, world, ctx.config), key: RADIO_KEY, offsetTicks: into });
  }
  stepStatic(world, ctx, tick);
};

/**
 * THE RADIO'S STATIC (the manager's call M57; kit/addenda/012, section 3.3). It sounds only in the gap
 * between two pieces of the radio, never while a piece plays:
 *   - it comes up as the piece ends: a `play` row on that tick, with a fade in;
 *   - it is gone before the next piece's first sound: a `stop` row one fade before the tick the room
 *     has set for the next piece (world.room.radioQueue.nextAt), so the fade ends on that tick;
 *   - none before the night's first piece, none when no next piece is due (the radio is off), and
 *     none while music that is not the radio's plays (Donnie's tape).
 * The fade is config mix.radioStaticFadeSeconds; the level is the static's trim of config mix.trimDb.
 */
const stepStatic = (world: World, ctx: Ctx, tick: number) => {
  const ix = indexOf(world);
  const fade = Math.max(1, Math.round((ctx.config.mix.radioStaticFadeSeconds ?? TUNING.bedFadeSeconds) * ctx.clock.tickHz));
  const radioIds = ctx.config.music.radio.map((p) => p.id);
  const music = [...ix.open.values()].filter((o) => o.kind === "music");
  const piece = music.some((o) => radioIds.includes(o.id));
  const tape = world.shop.boomboxPlaying || music.some((o) => !radioIds.includes(o.id));
  const nextAt = world.room.radioQueue?.nextAt ?? 0;
  // In the gap: a piece has stopped, none plays, and the next is due later than one fade from now.
  const inGap = world.room.radio.pieceId === null && !piece && !tape && ix.musicStoppedAt >= 0 && tick < nextAt - fade;
  const open = ix.open.has(STATIC_KEY);
  if (inGap && !open) startBed(world, ctx, STATIC_KEY, RADIO_KEY, 1, fade / ctx.clock.tickHz);
  // Out of the gap it stops: over the whole fade where the next piece is due, at once where a piece already sounds.
  else if (!inGap && open) quiet(world, ctx, STATIC_KEY, piece || tape ? TUNING.stopFadeSeconds : Math.min(fade, Math.max(1, nextAt - tick)) / ctx.clock.tickHz);
};

const stepTalk = (world: World, ctx: Ctx, tick: number) => {
  const ends = endsOf(world);
  const cutFade = Math.max(1, Math.round(TUNING.lineCutFadeSeconds * ctx.clock.tickHz));
  // `atWord`: the talk named this line as cut at the end of the word being said, on this tick. Every other stop (a
  // line stopped at once, a line dropped from the talk, a wordless sound, a man's next line) has no mark, as before.
  const notes = wordCutNotes.get(world.sound.events);
  const atWord = (key: string, lineId: string) => notes?.some((n) => n.tick === tick && n.key === key && n.lineId === lineId) === true;
  const stop = (key: string, lineId: string, marked = false) => addSound(world, { id: lineId, kind: "line", action: "stop", key, gain: 0, fadeTicks: cutFade, ...(marked ? { atWord: true as const } : {}) });
  // A line that was cut off, or that is gone well before its own end, stops (src/core/CONTRACT.md, section E).
  // A line that ran to its end gets no row: nothing is left to stop.
  for (const [key, mine] of [...ends]) {
    const still = [...world.talk.speaking, ...world.talk.started].find((l) => lineKey(l.speaker) === key && l.lineId === mine.lineId);
    const cut = still ? still.cutTick !== null && still.cutTick <= tick : tick < mine.endTick - 1;
    if (cut) stop(key, mine.lineId, atWord(key, mine.lineId));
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
    addSound(world, { id: line.lineId, kind: "line", source, at: placeOf(source, world, ctx.config), key, ...(line.notLoaded ? { silent: true } : {}) });
    ends.set(key, { lineId: line.lineId, endTick: line.endTick });
  }
  if (notes) wordCutNotes.delete(world.sound.events);
};

/** Which sound a happening of the game makes, at whose place, and how hard (0 to 1) by rule. */
export const soundOfHappening = (e: GameEvent): { id: string; source: string; force: number } | null => {
  // Money sounds harder the more stacks move at once.
  const money = (stacks: number) => Math.min(1, Math.max(0, stacks) / TUNING.moneyStacksAtFullForce);
  switch (e.kind) {
    // The rule alone. In the game the row waits for Sal's hands and may be cards.overhand (stepShuffle, below).
    case "shuffle_started":
      return { id: "cards.riffle", source: "seat:Sal", force: TUNING.plainForce };
    // The deal itself has no sound of its own: every card dealt sounds for itself where it lands
    // (M49; `takeDealt`, src/sound/deal.ts). One sound a card, so none is added for the deal as a whole.
    case "ante_paid":
      return { id: "money.push", source: `seat:${e.seat}`, force: money(e.stacks) };
    case "move":
      if (e.move === "check") return { id: "table.knock", source: `seat:${e.seat}`, force: TUNING.plainForce };
      if (e.move === "fold") return { id: "cards.toss", source: `seat:${e.seat}`, force: TUNING.plainForce };
      return { id: "money.push", source: `seat:${e.seat}`, force: money(e.stacks) };
    case "cards_swapped":
      // Keeping all five moves no card (the table lays none on its way: src/scenes/table/index.ts, `e.count > 0`),
      // so no card slides. What the seat does is knock: the player's move for it is `{ do: "knock" }`
      // (src/game/game.ts, playerDraw), a man's "ask for cards" and the dealer's "dealer draws" with 0 are one key
      // marked "knock" (src/scenes/sal/puppet/actions.ts). The same knuckles on the same table as the check's.
      // The sound builder's call, Dec 15, 2026 (before: cards.slide with no card slid).
      if (e.count === 0) return { id: "table.knock", source: `seat:${e.seat}`, force: TUNING.plainForce };
      return { id: "cards.slide", source: `seat:${e.seat}`, force: TUNING.plainForce };
    case "hand_shown":
      return { id: "cards.flip", source: `seat:${e.seat}`, force: TUNING.plainForce };
    // The rule alone. In the game the row waits for the hand that moves the pot (stepRake, below).
    case "pot_pushed":
      return { id: "money.rake", source: "table", force: TUNING.plainForce };
    case "keys_staked":
      return { id: "keys.drop", source: "seat:You", force: TUNING.plainForce };
    // A man puts his stacks in the middle against the keys: the table pushes them to the pot as a call
    // (src/scenes/table/index.ts, `kind: "call"`). "A banded stack pushed over the line: bet, call or raise".
    // Silent until Dec 16, 2026 (the lead's B8433).
    case "keys_matched":
      return { id: "money.push", source: `seat:${e.man}`, force: money(e.stacks) };
    default:
      return null;
  }
};

// ---- the shuffle (Dec 15, 2026) ----
// The list holds two sounds for it: cards.riffle ("Sal shuffles before every deal") and cards.overhand ("now and then in
// place of the riffle"). Which of the two Sal's hands do is the men's: his `shuffle` has three variants (riffles,
// "overhand strips", two long cuts; src/scenes/sal/puppet/actions.ts), drawn on the puppet step the action starts. That
// step comes up to one puppet step after the game says `shuffle_started` (MEASURED: 0 to 3 ticks), so the sound waits
// for it and starts on the tick his hands start: cards.overhand for the strips, cards.riffle for the other two. Where
// no man takes up the shuffle within one puppet step (a world with no men's engine), the riffle is written then.
// The sound reads the men and writes nothing of theirs.

/** The variant of Sal's `shuffle` that strips the deck hand over hand (the men's actions, read). */
export const OVERHAND_VARIANT = 1;

/** The shuffle that was said and is not yet sounded, and the tick it was said, by the log it will be in. */
const shuffleSaid = new WeakMap<object, { tick: number; e: GameEvent }>();

/** Called once a tick, after the men have stepped. Returns the row it wrote, or null. */
export const stepShuffle = (world: World, ctx: Ctx): SoundEvent | null => {
  const log = world.sound.events;
  const now = world.game?.happenings?.find((e) => e.kind === "shuffle_started");
  if (now) shuffleSaid.set(log, { tick: world.tick, e: now });
  const waits = shuffleSaid.get(log);
  if (!waits) return null;
  const said = waits.tick;
  const sal = world.men?.Sal;
  const k = ctx.clock ? Math.max(1, Math.round(ctx.clock.tickHz / ctx.clock.puppetStepHz)) : 0;
  const his = !!sal && k > 0 && sal.action === "shuffle" && sal.actionSince >= said - k;
  // His hands have not started yet: wait, at most one puppet step.
  if (his ? sal.actionSince > world.tick : !!sal && k > 0 && world.tick < said + k) return null;
  shuffleSaid.delete(log);
  if (his && sal.variant === OVERHAND_VARIANT) return sounding(world, ctx, { id: "cards.overhand", source: "seat:Sal", force: TUNING.plainForce }) ?? null;
  // The riffle: the rule's own answer for the happening (soundOfHappening).
  const riffle = soundOfHappening(waits.e);
  return riffle ? (sounding(world, ctx, riffle) ?? null) : null;
};

// ---- the pot raked in (Dec 16, 2026; the lead's B8587: "an evidence-backed source keyed to the real grab"; B8609) ----
// The list: money.rake, "The pot raked in", from "the pot as it is pulled in". The game says `pot_pushed` on one tick;
// the table sends the pot's pieces on the next and writes on each whose hand moves it and by which action of his (the
// stamp: mvKind "pot", mvFirst, mvAction, mvSince, mvAlone, mvCut; src/scenes/table/handsteps.ts, `stampMen`). A piece
// is drawn standing until that hand's touch (`placeOnMove`), and the built dealer's touch is the step his clip's hands
// meet the pile, counted from the start of his action (src/scenes/sal/built/handsteps.ts, POT: `handsMeetThePile[0]`
// of the record, `touch = max(first, actionSince + step * k)`). MEASURED Dec 16, 2026, night.first of seeds 2, 5 and
// 1987 with the built dealer's giver, 53 pots: the first piece is touched 24 ticks after "pull in the pot" starts and
// 44 after "push the pot" starts, every pot, every variant, one hand and two; the row written on `pot_pushed` came
// 25 to 48 ticks before it. So the row waits and is written on the tick the pot is first moved:
//   a pot with a hand at it     the tick of the touch, by the stamp's own action and start
//   his action cut before it    the tick of the cut: the pieces go alone from that tick (`placeOnMove`, `cutAt`)
//   a pot with no hand at it    (`mvAlone`: he began no pot action within one puppet step) the tick the stamp was
//                               written, when the first piece leaves
//   a dealer drawn with no hand (B8609. Bodies are drawn, for another man has a giver of steps, and the dealer has
//                               none: his pieces are drawn where the world has them, src/scenes/table/onmove.ts
//                               `stepsOnMove`) the tick the first piece is first off its place: the tick after the
//                               least `pathT0` of the pieces, two after the pot is said
//   a pot shared                one `pot_pushed`, one action of his, one touch: one row
//   a pot of the rules alone    (no money lies in the middle on the tick it is said: no table, a made event) the row
//                               on that tick, as it always was; a real pot is never held for it. Money in the
//                               middle that no table then sends: the tick after
// One row a pot said, never two: the pot leaves the wait as its row is written, a later cut, a hand taken away or
// a seat left writes no other. A pot whose stamps are gone before the hand's tick (no night read does it) sounds on
// the tick they are gone, not after. A clock gone back under a waiting pot (the log of another night) drops it.
// WHERE NO BODY IS DRAWN AT ALL (no giver for any man: a night stepped in Node, a take) nothing tells this file which
// body will draw it; a take is drawn by the built dealer, so the hand's rule holds there, as the men's own bodiless
// take does (src/scenes/sal/puppet/system.ts, B8329): a take and the page write the same row. UNKNOWN: a page that
// draws no built man at all (the shipping page stops without the built dealer, src/scenes/sal/built/index.ts).
// The sound reads the table and the men and writes nothing of theirs. The steps are held against the body's record
// and against the built dealer's own answer by tests/sound.rake.test.ts.

/** The puppet step of his action on which the built dealer's hands meet the pile (the body's record, read). */
export const RAKE_TOUCH_STEPS: Readonly<Record<string, number>> = { "pull in the pot": 6, "push the pot": 11 };

/** The pot that was said and is not yet sounded: the tick it was said, by the log it will be in. */
const rakeSaid = new WeakMap<object, { tick: number; e: GameEvent }>();

type Piece = { kind?: string; data?: Record<string, unknown> };
const piecesOf = (world: Readonly<World>): readonly Piece[] => (world.things as { list?: readonly Piece[] } | undefined)?.list ?? [];
/** Bodies are drawn (some man has a giver of steps) and this seat has none: its pieces are drawn where the world has them. */
const drawnWithNoHand = (seat: string): boolean => !hasGiver(seat as ManName) && MEN.some((m) => hasGiver(m as ManName));

/**
 * The tick the pot said on `said` is first moved, as far as the world knows on this tick: a tick (this one or an
 * earlier one: write the row), a later one, or null (not known yet: wait).
 */
export const rakeDue = (world: Readonly<World>, ctx: Readonly<Pick<Ctx, "clock">>, said: number): number | null => {
  const k = ctx.clock ? Math.max(1, Math.round(ctx.clock.tickHz / ctx.clock.puppetStepHz)) : 0;
  if (!(k > 0)) return world.tick;
  const list = piecesOf(world);
  let due: number | null = null;
  let way: number | null = null;
  let unwritten = false;
  let seat = "";
  for (const t of list) {
    const d = t?.data;
    if (!d || d.mvKind !== "pot" || typeof d.mvSeat !== "string" || !(Number(d.mvFirst) > said)) continue;
    seat = d.mvSeat;
    const t0 = Number(d.pathT0);
    if (Number.isFinite(t0) && (way === null || t0 < way)) way = t0;
    if (typeof d.mvSince !== "number") {
      unwritten = true;
      continue;
    }
    const first = Number(d.mvFirst);
    const known = typeof d.mvKnown === "number" ? d.mvKnown : first;
    const step = RAKE_TOUCH_STEPS[String(d.mvAction)];
    let at: number;
    if (d.mvAlone === true || step === undefined) at = known;
    else {
      at = Math.max(first, d.mvSince + step * k);
      if (typeof d.mvCut === "number" && d.mvCut < at) at = d.mvCut;
    }
    if (due === null || at < due) due = at;
  }
  if (seat === "") {
    // No piece of it is on a move. After the tick it was said: the rule alone, now. On that tick: now, unless
    // money lies in the middle for the table to send on the next (src/scenes/table/money.ts, `potOf`).
    if (world.tick > said) return world.tick;
    return list.some((t) => (t?.kind === "stack" || t?.kind === "roll") && t.data?.spot === "pot") ? null : world.tick;
  }
  // Bodies are drawn and the dealer has no hand in it: the world's own way is what is seen, off its place one tick on.
  if (drawnWithNoHand(seat)) return way !== null ? Math.max(said + 1, way) + 1 : world.tick;
  // Sent and not yet written: the table waits one puppet step for his action.
  if (due === null) return unwritten && world.tick <= said + 1 + k ? null : world.tick;
  return due;
};

/** Called once a tick, after the table and the men have stepped. Returns the row it wrote, or null. */
export const stepRake = (world: World, ctx: Ctx): SoundEvent | null => {
  const log = world.sound.events;
  let waits = rakeSaid.get(log);
  // The clock went back under it (another night on this log): it is that night's no more.
  if (waits && world.tick < waits.tick) {
    rakeSaid.delete(log);
    waits = undefined;
  }
  const now = world.game?.happenings?.find((e) => e.kind === "pot_pushed");
  let out: SoundEvent | null = null;
  if (now) {
    // A pot said while another still waits (no night does it): the one that waited sounds now, not later.
    if (waits) {
      const s = soundOfHappening(waits.e);
      if (s) out = sounding(world, ctx, s) ?? null;
    }
    waits = { tick: world.tick, e: now };
    rakeSaid.set(log, waits);
  }
  if (!waits) return out;
  const due = rakeDue(world, ctx, waits.tick);
  if (due === null || world.tick < due) return out;
  rakeSaid.delete(log);
  const s = soundOfHappening(waits.e);
  return s ? (sounding(world, ctx, s) ?? out) : out;
};

// ---- a man's check, heard where the hand that is drawn lands (Dec 16, 2026; the lead's B9125, B9142, B9146) ----
// The game says a man's check (`move`, "check") on one tick; his action `knock` starts within a puppet step of it and
// the body drawn for it brings the knuckles down some steps on. MEASURED, night.first of seed 2: the row written on
// the `move` came before the hand was down, every check. The puppet's `knock` mark is not the drawn hand's either
// (Donnie's check.2 is down on step 6, the mark is at 11.5): it is not read here. The row waits, as the shuffle's and
// the pot's do, for THE BODY THAT IS DRAWN: the performance his own `performanceAt` gives on the tick, and the first
// step of it on which the men's table guard has the hand within its 12 mm of the top after a step further off
// (src/scenes/men/tableguard.near.ts, made by the men's tool from the body's file). Written once:
//   his check's performance drawn, on or past that step   that tick (the piece holds both raps)
//   his `knock` cut or ended before it, or never begun    NO ROW: a hand that never reached the table is not heard
// Sal's check has no row of the guard (he is the built man): his body's own record names the pose, `rap_down`, first
// held on step 7 of sal.action.check.1 (src/scenes/sal/built/record.seated.film.json, actions.performances; STATED by
// the men's builder, Dec 16, 1:33 PM MT). The number stands below and tests/sound.checkknock.test.ts holds it equal
// to the record. Held so: the three men, in a night with a clock. The player's check and a made seat's sound on the
// move, as they did (HAND_KNOCK).

/** Sal's performances that rap the table as a check, each with the first step his record holds the pose `rap_down` on. */
export const SAL_RAP_DOWN: Readonly<Record<string, number>> = { "sal.action.check.1": 7 };

/** The first step of a performance on which a hand comes down on the table's top (within the guard's 12 mm after a step further off); null: none known. */
export const landingStepOf = (name: string): number | null => {
  if (Object.hasOwn(SAL_RAP_DOWN, name)) return SAL_RAP_DOWN[name]!;
  const rows = Object.hasOwn(TABLE_NEAR_ROWS, name) ? (TABLE_NEAR_ROWS as Readonly<Record<string, Readonly<Record<string, readonly (readonly number[] | null)[]>>>>)[name]! : null;
  if (!rows) return null;
  let first: number | null = null;
  for (const steps of Object.values(rows)) {
    const at = steps.findIndex((near, step) => step > 0 && !!near && !steps[step - 1]);
    if (at > 0 && (first === null || at < first)) first = at;
  }
  return first;
};
/** The men whose check waits for the drawn hand: each man's own reader of what is drawn of him, and his check's performances. */
export const CHECK_DRAWN: Readonly<Record<string, { at: (s: Readonly<World["men"]["Sal"]>, tick: number, k: number, names: ReadonlySet<string>) => { name: string; step: number }; names: ReadonlySet<string>; clip: RegExp }>> = {
  Sal: { at: performanceAt, names: new Set(Object.keys(salSteps.steps)), clip: /^sal\.action\.check\.\d+$/ },
  Vince: { at: vinceDrawnAt, names: VINCE_NAMES, clip: /^vince\.action\.check\.\d+$/ },
  Donnie: { at: donnieDrawnAt, names: DONNIE_NAMES, clip: /^donnie\.action\.check\.\d+$/ },
};
/** The puppet step in ticks of this night's clock; 0 where the night has none (a made world: nothing is drawn). */
const stepTicksOf = (ctx: Ctx): number => (ctx.clock ? Math.max(1, Math.round(ctx.clock.tickHz / ctx.clock.puppetStepHz)) : 0);

/** The checks of men that were said and are not yet sounded, by seat, and the tick each was said; by the log. */
const knockSaid = new WeakMap<object, Map<string, { tick: number; e: GameEvent }>>();

/** Called once a tick, after the men have stepped. Returns the rows it wrote. */
export const stepKnock = (world: World, ctx: Ctx): SoundEvent[] => {
  const out: SoundEvent[] = [];
  const waits = knockSaid.get(world.sound.events);
  if (!waits?.size) return out;
  const k = stepTicksOf(ctx);
  for (const [seat, said] of [...waits]) {
    const man = world.men?.[seat as (typeof MEN)[number]];
    const drawn = CHECK_DRAWN[seat];
    // A clock gone back under a waiting check (the log of another night), or no man there now: dropped.
    if (world.tick < said.tick || !man || !drawn || k <= 0) {
      waits.delete(seat);
      continue;
    }
    if (man.action !== "knock" || man.actionSince < said.tick - k || world.tick >= man.actionUntil) {
      // One puppet step for his `knock` to begin; after it, or cut, his hand never came down: no row.
      if (world.tick > said.tick + k) waits.delete(seat);
      continue;
    }
    const now = drawn.at(man, world.tick, k, drawn.names);
    if (!drawn.clip.test(now.name)) continue;
    const lands = landingStepOf(now.name);
    if (lands === null) {
      waits.delete(seat);
      continue;
    }
    if (now.step < lands) continue;
    waits.delete(seat);
    const s = soundOfHappening(said.e);
    const row = s ? sounding(world, ctx, s) : null;
    if (row) out.push(row);
  }
  return out;
};

// One flutter per accepted player gesture. The table takes the fold NEXT tick,
// clearing each discarded card's seat. Remember the actual cards, not a slot or
// a guessed flight time. A new sound log starts with no pending fold.
type FoldSound = NonNullable<ReturnType<typeof soundOfHappening>>;
const folds = new WeakMap<object, { next: number; cards: ReturnType<typeof handOf>; sound: FoldSound }>();

function waitForFold(world: World, inputs: Inputs, sound: FoldSound) {
  const r = world.hands?.more?.reader;
  if (!r || !world.things?.list) return false;
  const whole = r.shortcutFoldTick === world.tick;
  const cards = handOf(world.things, "You").filter(c => whole || c.heldBy === null);
  if (!cards.length) return false;
  // A by-name fold (including a scripted move press) has no physical offer.
  if (!whole) {
    if (inputs?.presses?.some(p => p.startsWith("move:"))) return false;
    const offered = world.hands.moves.find(m => m.do === "cards_past_line");
    if (!offered?.cards.length || !offered.cards.every(slot =>
      cards.some(c => c.data.slot === slot && r.toldCards.includes(c.id)))) return false;
  }
  folds.set(world.sound.events, { next: world.tick + 1, cards, sound });
  return true;
}

function stepFold(world: World, ctx: Ctx) {
  const log = world.sound.events, wait = folds.get(log);
  if (!wait) return;
  const { cards, sound } = wait;
  if (world.tick !== wait.next || world.game.over || world.game.view?.nightOver ||
      world.game.happenings.some(e => e.kind === "player_left" || e.kind === "night_ended" ||
        e.kind === "hand_ended" || e.kind === "keys_hand_tied" || e.kind === "deal_started")) {
    folds.delete(log);
    return;
  }
  wait.next++;
  for (const h of world.things.happened) {
    if (h.what !== "landed" || h.on !== "felt" || h.speed !== 0) continue;
    if (!cards.some(c => c.id === h.id && c.data.spot === "discards" && !c.data.path && world.things.list.includes(c))) continue;
    folds.delete(log);
    sounding(world, ctx, { ...sound, at: [...h.at] });
    return;
  }
  // A gather or cancellation retires the path. Never follow the same card into a later hand.
  for (let i = cards.length - 1; i >= 0; i--) {
    const c = cards[i];
    if (c.data.spot !== "discards" || !c.data.path || !world.things.list.includes(c)) cards.splice(i, 1);
  }
  if (!cards.length) folds.delete(log);
}

// The table leaves a revealed fan in the player's grip. Only a committed
// turn of the whole fan by the fingers, not a named grip or shortcut. Copy
// the five centres on acceptance; the snap does not follow the wrist away.
function shownFan(w: World, ctx: Ctx, inputs: Inputs, e: Extract<GameEvent, { kind: "hand_shown" }>): Vec3 | null {
  const view = w.game.view, hands = w.hands, reader = hands?.more?.reader;
  if (e.tick !== w.tick || inputs?.tick !== w.tick || (w.mode !== "live" && w.mode !== "capture") ||
      w.game.over || view?.stage !== "showdown" || view.handNumber !== e.hand || !view.seats?.You?.inHand ||
      view.seats.You.cards?.length !== 5 || e.cards?.length !== 5 || !Array.isArray(w.things?.list) ||
      !reader || hands.autoplay || reader.shortcutShowTick === w.tick || !reader.showGiven ||
      reader.cardsHeldTick !== w.tick || reader.showSince < 0 ||
      w.tick - reader.showSince !== Math.max(1, Math.round(ctx.config.game.commitSeconds * ctx.clock.tickHz)) ||
      !hands.moves?.some(m => m.do === "show") || inputs.presses?.some(p => p.startsWith("move:") || p.startsWith("shortcut:"))) return null;
  const left = hands.left?.holds === "fan.You", right = hands.right?.holds === "fan.You";
  if (left === right) return null;
  const side = left ? "left" : "right", input = inputs.hands?.[side], more = hands.more[side];
  if (!input?.tracked || input.holds !== undefined || !hands[side].tracked || !more || more.recovering || more.recoveryStep) return null;
  const cards = handOf(w.things, "You");
  if (cards.length !== 5 || new Set(cards.map(t => t.id)).size !== 5) return null;
  const at: Vec3 = [0,0,0];
  for (const [i,t] of cards.entries()) {
    const card = e.cards[i], dealt = view.seats.You.cards[i];
    if (!card || !dealt || t.id !== cardIdOf(card) || dealt.rank !== card.rank || dealt.suit !== card.suit ||
        t.owner !== "You" || t.heldBy !== side || t.where !== "hand" || t.data.slot !== i || t.data.spot !== "fan" ||
        t.data.path || t.data.rank !== card.rank || t.data.suit !== card.suit ||
        !Array.isArray(t.p) || t.p.length !== 3 || !t.p.every(Number.isFinite)) return null;
    at[0] += t.p[0]; at[1] += t.p[1]; at[2] += t.p[2];
  }
  return at.every(Number.isFinite) ? [at[0]/5, at[1]/5, at[2]/5] : null;
}

const stepGame = (world: World, ctx: Ctx, inputs: Inputs) => {
  stepFold(world, ctx);
  for (const e of world.game.happenings) {
    // A man's check waits for the hand that is drawn (stepKnock, above). One wait a seat: a second check of his
    // before the first hand came down takes its place (the first never landed).
    if (e.kind === "move" && e.move === "check" && Object.hasOwn(CHECK_DRAWN, e.seat) && world.men?.[e.seat as (typeof MEN)[number]] && stepTicksOf(ctx) > 0) {
      const log = world.sound.events;
      const waits = knockSaid.get(log) ?? new Map<string, { tick: number; e: GameEvent }>();
      waits.set(e.seat, { tick: world.tick, e });
      knockSaid.set(log, waits);
      continue;
    }
    // The shuffle's sound waits for Sal's hands (stepShuffle, above).
    if (e.kind === "shuffle_started") continue;
    // The pot's sound waits for the hand that moves it (stepRake, above).
    if (e.kind === "pot_pushed") continue;
    // The accepted desktop show after a win lays the cards face up just like
    // a showdown (layPlayerShow). A wrist turned while still holding them need not.
    if (e.kind === "player_showed_after_win" && e.tick !== undefined && world.hands?.more?.reader?.shortcutShowTick === e.tick) {
      sounding(world, ctx, { id: "cards.flip", source: "seat:You", force: TUNING.plainForce });
      continue;
    }
    let s = placePayment(world, inputs, e, soundOfHappening(e));
    if (s && e.kind === "hand_shown" && e.seat === "You") {
      const at = shownFan(world, ctx, inputs, e);
      if (at) s = { ...s, at };
    }
    // Only a turn in place. A fan can still be coming down; Sal has his own delayed show.
    if (s && e.kind === "hand_shown" && (e.seat === "Donnie" || e.seat === "Vince") &&
        e.tick === world.tick && world.game.view?.stage === "showdown" && world.game.view.handNumber === e.hand &&
        world.game.view.seats[e.seat]?.inHand && e.cards?.length === 5 && world.things?.list) {
      const row = handOf(world.things, e.seat);
      if (row.length === 5 && new Set(row.map(t => t.id)).size === 5 && row.every((t, i) => {
        const d = t.data, card = e.cards[i], { p, q } = rowCardPose(e.seat, i);
        return t.owner === e.seat && t.where === "table" && t.heldBy === null && t.asleep &&
          d.slot === i && d.spot === "row" && d.faceUp === false && d.on === "felt" &&
          !d.path && d.fanUp === undefined && d.showUp === undefined && d.showFrom === undefined &&
          card && d.rank === card.rank && d.suit === card.suit &&
          p.every((v, k) => t.v?.[k] === 0 && t.w?.[k] === 0 && Math.abs(t.p?.[k] - v) < .001) &&
          q.every((v, k) => Math.abs(t.q?.[k] - v) < 1e-6);
      })) {
        sounding(world, ctx, { ...s, at: [...row[2]!.p] });
        continue;
      }
    }
    // One flutter for the whole opponent hand. The table assigns individual discard paths
    // next tick; use their common pile on the felt, not a predicted first card or its height.
    if (s && e.kind === "move" && e.move === "fold" && e.seat !== "You" && e.tick === world.tick &&
        world.game.view?.handNumber === e.hand && world.game.view?.seats[e.seat]?.folded && world.things?.list) {
      const cards = handOf(world.things, e.seat);
      if (cards.length === 5 && cards.every((c, i) => c.data.slot === i && c.owner === e.seat &&
          c.heldBy === null && !c.data.path && ((c.data.spot === "fan" && c.where === "man") ||
          (c.data.spot === "row" && c.where === "table")))) {
        const [x, z] = tablePlace("discards").at;
        sounding(world, ctx, { ...s, at: [x, TABLE.feltY, z] });
        continue;
      }
    }
    if (s && e.kind === "move" && e.move === "fold" && e.seat === "You" && e.tick === world.tick &&
        waitForFold(world, inputs, s)) continue;
    // The player's knock that the game takes as his move already sounded where his knuckles landed (HAND_KNOCK,
    // src/sound/things.ts): one knock, one sound. A move with no hand in it (a key, a script) sounds here as before.
    if (s && s.id === HAND_KNOCK.id && s.source === "seat:You" && handKnockHeard(world, ctx.clock.tickHz)) continue;
    // The keys the player's own hand laid past the line already sounded where and when they came down (KEYS_HAND).
    if (s && e.kind === "keys_staked" && s.id === KEYS_HAND.down && keysDownHeard(world, ctx.clock.tickHz, "stake")) continue;
    if (s) sounding(world, ctx, placeDrawSlide(world, inputs, e, s));
  }
  stepShuffle(world, ctx);
  stepRake(world, ctx);
  stepKnock(world, ctx);
};

// ---- a business's mark (the lead's mail B4173 (7), Dec 8, 2026) ----
// "The line in src/sound/system.ts that starts a sound on a business's mark is yours". "For F1.44 my default:
// one tap of 0.5 s played on each of the six knock marks, its level by a fixed list, in place of one take of
// six taps." The men's engine knows the tick of every mark of an action from the tick the action starts
// (`actionMarks`); the men step before the sound (SYSTEM_ORDER), so a mark that lands on this tick is read on
// this tick. The sound reads the men and writes nothing of theirs: it never times them.

/** The thing's sound a man's action makes on its marks. */
export interface MarkSound {
  /** The action's name in the men's engine (src/scenes/sal/puppet/actions.ts) and the mark of its keys. */
  action: string;
  mark?: string;
  /** In place of a mark, for an action whose keys carry none: a point of the action's own length, 0 its first
   *  tick and 1 its last, counted as the men's engine counts a key (`actionSince + round(at * length)`). */
  at?: number;
  /** The one man whose action it is, where the sound is of his own things (his cloth). Left out: any man. */
  man?: "Sal" | "Vince" | "Donnie";
  /** Only this way of the action (the men's `variant` of the run). Left out: every way. */
  variant?: number;
  /** Only the n-th mark of this name in one run of the action, 0 the first (a piece that already holds both raps). Left out: every mark. */
  nth?: number;
  /** Or a step of the body's own performance: this many puppet steps after the action's first tick (the built body
   *  plays one step of its file each puppet step, src/scenes/sal/built/played.ts, `performanceAt`). */
  step?: number;
  /** true: the tell's performance. false: the plain variant. A line's own act is neither.
   *  Left out: any performance. Use the body's selection, including the tell at the start of the action. */
  tell?: boolean;
  /** The row of sound/sounds.json played once on each such mark. Not on the list: asked for, and silent. */
  id: string;
  /** How hard each mark of one run of the action sounds, 0 to 1, in the order of its marks. A mark the list
   *  does not reach, or no list: the plain force. */
  forces?: readonly number[];
  /** Not where the table keeps the money owed (`world.things.owed` is there): the table then says the take itself,
   *  on the tick a stack leaves the player's pile (the cues `money.fine` and `money.price`, src/sound/things.ts). */
  unlessOwedKept?: true;
}
/** Ticks of one puppet step by the config (the men's state and the body's pose change on a puppet step alone). */
export const STEP_TICKS = Math.max(1, Math.round(showcase.clock.tickHz / showcase.clock.puppetStepHz));
const PUFFS = (puffSteps as { performances: Record<string, { steps: number; knots: number[][] }> }).performances;
const PUFF_NAMES = new Set(Object.keys(PUFFS));
/**
 * The steps of a performance of Sal's on which he draws on the cigar AGAIN: a knot of its puff under 1 whose next
 * knot is 1, the first knot left out (the first draw is the row at 0.05 below). Read from src/scenes/sal/built/puff.json,
 * which `npm run sal:built` makes from the body's record: the ember and the cheeks are drawn from the same knots, so
 * the tobacco is heard where it is seen to burn. Return played steps, not the skipped file marks.
 * A performance the file does not hold: none.
 */
export const laterDrawsOf = (name: string): number[] => {
  if (!PUFF_NAMES.has(name)) return [];
  return PUFFS[name]!.knots
    .filter((kn, i, all) => i > 0 && kn[1]! < 1 && all[i + 1]?.[1] === 1)
    .map((kn) => beatOfFileMark(name, kn[0]!))
    .filter((step): step is number => step !== null);
};
/** True where the table keeps what the player owes a man (its `owed` rows, read by name: an older table has none). */
export const owedKept = (world: Readonly<World>): boolean => Array.isArray((world.things as { owed?: unknown } | undefined)?.owed);
/**
 * F1.44, Donnie "drumming on the table with two fingers": the business `drum the rail`, six keys marked "knock".
 * The row `table.fingertap` is one tap of 0.5 s (sound/sounds.json, written on the lead's word B4285 (3), Dec 8, 2026).
 * The six levels are the lead's, "named now before any take exists: 0.40, 0.50, 0.45, 0.55, 0.45, 0.35" (B4285 (3)).
 */
export const MARK_SOUNDS: readonly MarkSound[] = [
  { action: "drum the rail", mark: "knock", id: "table.fingertap", forces: [0.4, 0.5, 0.45, 0.55, 0.45, 0.35] },
  // FOUR MORE, Dec 15, 2026 (the sound builder's call under the lead's B4173 (7): "the line in src/sound/system.ts
  // that starts a sound on a business's mark is yours"). Each take was bought and kept and nothing played it. Each
  // is set on a mark the men's actions already carry (src/scenes/sal/puppet/actions.ts, read and not changed), where
  // the list's own `when` and the action's own pose say one thing. Plain force; the place is the man's seat.
  // "top up": his right hand at his jacket takes the roll (`grab`). The list: "a man pulls more cash from inside his jacket".
  { action: "top up", mark: "grab", id: "money.jacket" },
  // "take the keys": the dealer's hand closes on the staked keys in the pot (`grab`). The list: "keys picked up, shaken or dropped".
  { action: "take the keys", mark: "grab", id: "keys.handle" },
  // "take the money": the man the money goes to picks the stack up (`grab`). The list: "a stack picked up, counted or riffled with a thumb".
  // Dec 16, 2026 (the lead's B8272 and B8274): the mark is the hand's own time, not the stack's. Where the table keeps
  // the money owed it says the take on the one tick a stack leaves the player's pile, and that is heard in its place
  // (ACTIVITY_SOUNDS, src/sound/things.ts): once a take, and not at all when no stack moved. This row sounds only on a
  // table that says no such thing, and goes when no such table is left.
  { action: "take the money", mark: "grab", id: "money.handle", unlessOwedKept: true },
  // NO ASH ON "puff his cigar" (the lead's B8468, Dec 16, 2026: "remove the false ash-tap sound unless the actually
  // selected body clip has a visible ash tap at that mark"). The puppet's third way has a `knock` ("taken out and the
  // ash knocked off to the side"), but the built man plays sal.action.idle-at-the-table.5 for it and his tell's own
  // performance beside it, and neither holds the pose `ash_tap` (src/scenes/sal/built/record.seated.film.json; the
  // one performance that does, idle-at-the-table.2, no action starts): heard and not seen. The row stood here until
  // then. tests/sound.ashseen.test.ts reads the record and goes red the day a played performance taps the ash.
  // TWO AT A POINT OF THE ACTION, Dec 15, 2026 (the same call): these two actions carry no mark where the list's
  // `when` falls, so each row names a point of the action's length. The men's state is read, as `actionMarks` reads it.
  // "lean back" (1.5 s): the lean is in full at its key 0.3 or 0.25. The list: "the man's chair; a man leans back or
  // shifts his weight". The creak starts as his weight starts to go, at 0.1.
  { action: "lean back", at: 0.1, id: "chair.creak" },
  // "puff his cigar" (2 s): each of its three variants draws first (`puff: 1` at its key 0.2 or 0.25). The list:
  // "Sal draws on the cigar (the breath is his voice; this is the tobacco)". Only Sal has this business.
  { action: "puff his cigar", at: 0.05, id: "cigar.draw" },
  // THE THREE CLOTHS, Dec 15, 2026 (the same call). The list: "Sal moves" (his suit, wool), "Vince moves" (his
  // jacket, leather), "Donnie moves" (his jacket, satin). "lean in" (1 s) is the move every man has: his body goes
  // forward to its key at 0.3; the cloth starts as he starts, at 0.1. Each man sounds his own cloth and no other's.
  { action: "lean in", at: 0.1, id: "cloth.wool", man: "Sal" },
  { action: "lean in", at: 0.1, id: "cloth.leather", man: "Vince" },
  { action: "lean in", at: 0.1, id: "cloth.satin", man: "Donnie" },
  // "lean back" (1.5 s) is the move the men make most (seed 2: Sal 12, Donnie 11, Vince 6 in a night; "lean in" 0 to 2
  // each): the cloth goes first, at 0.05, and the chair's creak above follows at 0.1.
  { action: "lean back", at: 0.05, id: "cloth.wool", man: "Sal" },
  { action: "lean back", at: 0.05, id: "cloth.leather", man: "Vince" },
  { action: "lean back", at: 0.05, id: "cloth.satin", man: "Donnie" },
  // "smooth his jacket" (1.6 s; Vince's business alone): his hand is on the jacket at its key 0.3 and drags down it to 0.65.
  { action: "smooth his jacket", at: 0.3, id: "cloth.leather", man: "Vince" },
  // THE GLASS SET DOWN, Dec 15, 2026 (the same call). "sip" (2.2 s; every man): each of its three variants ends with his
  // hand back at his glass's place and lets it go (`release`). His glass stands on the felt (`onFelt("glass.<man>")`,
  // src/scenes/sal/puppet/pose.ts). The list: "a tumbler set down on the felt", "a soft low thud". If the table's own
  // things come to sound a glass's landing, this row goes, so that no glass sounds twice.
  { action: "sip", mark: "release", id: "glass.down_felt" },
  // THE CARDS PICKED UP AND THE ROLL SET DOWN, Dec 15, 2026 (the same call).
  // "look at his cards": each of its three variants takes his five cards off the felt (`grab`) and brings them up into
  // a fan. The list: "the player's or a man's hand", "five cards picked up and squared into a fan".
  { action: "look at his cards", mark: "grab", id: "cards.pickup" },
  // "top up": the roll from his jacket (money.jacket above, on `grab`) is laid at his money at the key 0.55, where it
  // turns into a stack. The list: "a roll of bills set down or tossed in". The key's own mark is `release`, and so is
  // the next key's (the stack at the line), so the row names the point and not the mark.
  { action: "top up", at: 0.55, id: "money.roll" },
  // A man laughs and hits the table (the same day). The men's `laugh` has one variant that leans forward and brings
  // the right hand down by his cards: its key at 0.35 carries the mark `knock` ("forward, a slap on the felt"); the
  // other two variants carry no mark and stay silent. The list: table.slap, "a man laughs and hits the table".
  { action: "laugh", mark: "knock", id: "table.slap" },
  // FIVE MORE, Dec 16, 2026 (the lead's B8428 and B8433: a shipped sound for a trigger nothing answers, where it truly
  // fits; the sound builder's call on each). MEASURED silent in whole nights of seeds 2 and 5 before this.
  // "take stacks back": a man takes back the stacks nobody called (`grab` at the line). "A stack picked up".
  { action: "take stacks back", mark: "grab", id: "money.handle" },
  // "break a roll": the dealer takes the player's roll (`grab`) and makes stacks of it. "A stack picked up, counted".
  { action: "break a roll", mark: "grab", id: "money.handle" },
  // "nudge": the dealer's hand comes down by the pot twice (two keys marked `knock`) when the player keeps him
  // waiting. "The player's or a man's knuckles", "two knuckles rapping twice": the piece holds both raps, so the first
  // mark alone starts it.
  { action: "nudge", mark: "knock", nth: 0, id: "table.knock" },
  // "call the ante", its second way alone (src/scenes/sal/built/played.ts, ANTE_HOW: "raps his knuckles twice and
  // opens his palm"; the other two pat the felt or point round the table and stay silent). The same knuckles.
  { action: "call the ante", mark: "knock", variant: 1, id: "table.knock" },
  // "shoot his cuffs" (1.6 s; Vince's business alone): his right hand is at his left cuff at the key 0.25 and pulls
  // it to 0.4. "Vince moves", "an old leather jacket creaking softly at the elbow".
  { action: "shoot his cuffs", at: 0.25, id: "cloth.leather", man: "Vince" },
  // THE CIGAR DRAWN ON AGAIN, Dec 16, 2026 (the lead's B8433: the F1 rows with no recording, where a shipped sound
  // of a thing is the thing). Script F1.13, Sal: "three quick puffs", "his tell when he bluffs"; F1.12: "one slow puff
  // and a long breath out". The breath is his voice and has no file; the tobacco is cigar.draw ("the breath is his
  // voice; this is the tobacco"). Each later draw of the performance his body plays starts the row again:
  // his third way (two slow puffs) once more, his tell twice more. Each piece plays whole; they overlap.
  ...(VARIANT_PERFORMANCES[TELL_ACTION] ?? []).flatMap((name, variant) => laterDrawsOf(name).map((step): MarkSound => ({ action: TELL_ACTION, step, variant, tell: false, id: "cigar.draw", man: "Sal" }))),
  ...laterDrawsOf(TELL_PERFORMANCE).map((step): MarkSound => ({ action: TELL_ACTION, step, tell: true, id: "cigar.draw", man: "Sal" })),
  // A MAN'S CLOTH WHERE HIS DRAWN BODY MOVES, Dec 16, 2026 (the lead's B8489: "existing recorded effects that can cover
  // missing reactions faithfully"; B8468: only where "the actually selected body clip" shows it). Judged by the body
  // the page draws, not by the puppet's keys (tests/sound.clothseen.test.ts reads the bodies' own files).
  // Donnie's two fidgets play performances of their own (src/scenes/donnie/built/played.ts, BUSINESS_OF): fixing his
  // hair his right wrist goes 261 mm up to his head, at its most on step 8 of 21; playing with his chain it goes 64 mm
  // to his chest, on step 4 of 19. "Donnie's jacket", "Donnie moves". The cloth starts as the arm starts, at 0.1.
  { action: "fix his hair", at: 0.1, id: "cloth.satin", man: "Donnie" },
  { action: "play with his chain", at: 0.1, id: "cloth.satin", man: "Donnie" },
  // Sal's body turns to the seat whose turn begins (src/scenes/sal/built/played.ts, TURN_MAN_HOW and TURN_PLAYER_HOW:
  // "he turns his chest to the man on his left", "he leans in across the table", ...): each of the six performances
  // leaves home for its pose by step 5 of 34 to 38. "Sal's suit", "Sal moves". The cloth starts as he starts, at 0.05.
  // The tap of his third way to the player and the flat hand of his second have no recording: silent.
  { action: "turn to a man", at: 0.05, id: "cloth.wool", man: "Sal" },
  { action: "turn to the player", at: 0.05, id: "cloth.wool", man: "Sal" },
];

/** The sounds the men's marks make on this very tick: which row, at whose seat, how hard. Pure. */
export const soundsOfMarks = (world: Readonly<World>, table: readonly MarkSound[] = MARK_SOUNDS, k: number = STEP_TICKS): { id: string; source: string; force: number }[] => {
  const out: { id: string; source: string; force: number }[] = [];
  if (!table.length) return out;
  const kept = owedKept(world);
  for (const man of MEN) {
    // A row at a point of the action: the tick is counted as the men's engine counts a key's (marksOf of the men's api).
    const now = world.men[man];
    if (now.action !== "idle") {
      for (const row of table) {
        if ((row.at === undefined && row.step === undefined) || row.action !== now.action || (row.man && row.man !== man) || (row.unlessOwedKept && kept) || (row.variant !== undefined && row.variant !== now.variant)) continue;
        const due = row.step !== undefined ? now.actionSince + row.step * k : now.actionSince + Math.round(row.at! * (now.actionUntil - now.actionSince));
        if (world.tick !== due || (row.step !== undefined && due >= now.actionUntil)) continue;
        if (row.tell !== undefined) {
          if (man !== "Sal" || now.action !== TELL_ACTION) continue;
          const clip = row.tell ? TELL_PERFORMANCE : VARIANT_PERFORMANCES[TELL_ACTION]?.[now.variant];
          if (performanceAt(now, due, k, PUFF_NAMES).name !== clip) continue;
        }
        out.push({ id: row.id, source: `seat:${man}`, force: row.forces?.[0] ?? TUNING.plainForce });
      }
    }
    const marks = actionMarks(world, man);
    if (!marks.length) continue;
    for (const row of table) {
      if (row.mark === undefined || (row.man && row.man !== man) || (row.unlessOwedKept && kept) || (row.variant !== undefined && row.variant !== now.variant)) continue;
      // A refund borrows the break gesture, but there is no roll at its grab.
      if (man === "Sal" && row.mark === "grab" && row.id === "money.handle" && isRefundAction(now)) continue;
      // The n-th mark of this name in the action takes the n-th level of the list.
      const same = marks.filter((m) => m.action === row.action && m.mark === row.mark);
      same.forEach((m, n) => {
        if (m.tick === world.tick && (row.nth === undefined || row.nth === n)) out.push({ id: row.id, source: `seat:${man}`, force: row.forces?.[n] ?? TUNING.plainForce });
      });
    }
  }
  return out;
};

// ---- a man's glass set down where it is drawn set down (the lead's B9191 and B9192, Dec 16, 2026) ----
// The row of MARK_SOUNDS above says THAT a man's glass set down after his sip is heard (glass.down_felt, his seat's row).
// WHEN: the puppet's `release` mark is not the glass that is drawn. MEASURED, night.first of seed 2, the drawn step on
// the mark's tick against the step his body's file has the glass back on (built/glass.json, `back`): Donnie's sip.3
// heard on step 23, back on 31; Vince's sip.3 on 31, back on 39; Vince's sip.1 on 43, back on 39. And a sip CUT with
// the glass in the hand has no mark at all: he walks it home (B708, 3) and it was set down in silence.
// The table already answers, tick by tick and with nothing drawn, whether a man has his glass in his hand
// (src/scenes/table/glasshold.ts, `carriedGlassAt`: what is drawn of him, between `grab` and `back` of the sip he
// plays or walks home). The sound asks that once a tick after the men and the table have stepped, and writes
//   his glass in his hand on the tick before, at its rest on this one   glass.down_felt at the glass, that tick
//   a sip cut before its `grab`: the glass never left the felt           NO ROW
//   the glass taken, tipped or knocked off while he carried it           NO ROW: it was not set down
// One row a carry, whole sip or cut. Held so for a man whose own glass stands among the table's things in a night
// with a clock; a made world (no clock, no glass of his) hears the mark as it did.

/** The id of the glass set down, the one row of the marks' table that names it. */
const GLASS_DOWN = "glass.down_felt";
/** The tick each man's glass was first in his hand and is not yet down again, by the log. */
const glassUp = new WeakMap<object, Map<string, number>>();
const standsOnFelt = (g: World["things"]["list"][number] | undefined): g is World["things"]["list"][number] =>
  !!g && g.where === "table" && g.heldBy === null && g.data?.on === "felt" && tiltOf(g) < 0.25;
/** Whether `man`'s glass set down is heard by what is drawn of him (below) and not by his mark: a clock, his row, his glass. */
export const glassDrawnFor = (world: World, ctx: Ctx, man: string): boolean =>
  stepTicksOf(ctx) > 0 && Object.hasOwn(GLASS_ID, man) && !!world.men?.[man as ManName] && !!world.things?.list?.some((t) => t.id === GLASS_ID[man as ManName]);

/** Called once a tick, after the men and the table have stepped. Returns the rows it wrote. */
export const stepGlassDown = (world: World, ctx: Ctx): SoundEvent[] => {
  const out: SoundEvent[] = [];
  const k = stepTicksOf(ctx);
  if (k <= 0 || !world.men || !world.things?.list) return out;
  const ups = glassUp.get(world.sound.events);
  for (const man of MEN) {
    const up = ups?.get(man);
    // Asked only while he may have it in his hand (the table's own gate), or while it is up.
    if (up === undefined && !mayCarryOn(world, man, world.tick)) continue;
    const state = world.men[man];
    // A clock gone back under a glass that is up (the log of another night), or no man there now: forgotten.
    if (!state || (up !== undefined && world.tick < up)) {
      ups?.delete(man);
      continue;
    }
    // A start the men name for the next tick (a cut on this one) is not yet what is drawn: this tick stands as the last.
    if (state.actionSince > world.tick) continue;
    const glass = world.things.list.find((t) => t.id === GLASS_ID[man]);
    if (carriedGlassAt(man, world, glass, world.tick, k) !== null) {
      if (up === undefined) {
        const map = ups ?? new Map<string, number>();
        map.set(man, world.tick);
        if (!ups) glassUp.set(world.sound.events, map);
      }
      continue;
    }
    if (up === undefined) continue;
    ups!.delete(man);
    // Not in his hand now because it is no longer a glass standing at its place: nothing was set down.
    if (!standsOnFelt(glass)) continue;
    // Keep the seat as owner. Snapshot the glass's rest now: a later grab must not move the logged sound.
    // With no usable point, sounding resolves the seat as before.
    const p = glass.p;
    const at: Vec3 | undefined = p?.length === 3 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2])
      ? [p[0], p[1], p[2]] : undefined;
    const row = sounding(world, ctx, { id: GLASS_DOWN, source: `seat:${man}`, at, force: TUNING.plainForce });
    if (row) out.push(row);
  }
  return out;
};

// ---- the dealer's knuckles calling the ante, where they are drawn down (the lead's B9192, Dec 16, 2026) ----
// The row of MARK_SOUNDS above says THAT the second way of "call the ante" is heard (table.knock at Sal's seat; the
// piece holds both raps). WHEN: MEASURED, night.first of seed 2, the puppet's one `knock` mark wrote TWO rows a call,
// at +13 ticks of the action (step 3 drawn) and again at +88 (step 22, his palm opening): the men lengthen the action
// from 24 ticks to the performance's 160 while it runs, and the mark at 0.55 of it falls due on each length. Neither
// is a rap drawn. His body's own record holds the pose `rap_down` first on step 7 of sal.action.call-the-ante.2
// (src/scenes/sal/built/record.seated.film.json; tests/sound.anterap.test.ts holds the number equal to the record).
// The row waits, as his check's does, for
//   that performance drawn of him, on or past that step   table.knock at his seat, that tick, once
//   another performance drawn before it (he was cut)       NO ROW: the knuckles never came down
// Held so in a night with a clock; a made world (no clock) hears the mark as it did.

/** Sal's rap calling the ante: the action and its way, the performance drawn for it, and the first step its record holds `rap_down` on. */
export const SAL_ANTE_RAP = { action: "call the ante", variant: 1, clip: "sal.action.call-the-ante.2", step: 7, id: "table.knock" } as const;
/** The ante's call that waits for the knuckles, or the one last answered (`done`), by the log. */
const anteWait = new WeakMap<object, { since: number; done: boolean }>();
const anteDrawn = (world: World, ctx: Ctx, table: readonly MarkSound[]): boolean =>
  stepTicksOf(ctx) > 0 && !!world.men?.Sal && table.some((row) => row.action === SAL_ANTE_RAP.action && row.id === SAL_ANTE_RAP.id);

/** Called once a tick, after the men have stepped. Returns the rows it wrote. */
export const stepAnteRap = (world: World, ctx: Ctx): SoundEvent[] => {
  const out: SoundEvent[] = [];
  const k = stepTicksOf(ctx);
  const sal = world.men?.Sal;
  if (k <= 0 || !sal) return out;
  const log = world.sound.events;
  let wait = anteWait.get(log);
  if (sal.action === SAL_ANTE_RAP.action && sal.variant === SAL_ANTE_RAP.variant && sal.actionSince <= world.tick && wait?.since !== sal.actionSince) {
    wait = { since: sal.actionSince, done: false };
    anteWait.set(log, wait);
  }
  if (!wait || wait.done) return out;
  // A clock gone back under a waiting call (the log of another night): dropped.
  if (world.tick < wait.since) {
    anteWait.delete(log);
    return out;
  }
  const now = performanceAt(sal, world.tick, k, CHECK_DRAWN.Sal!.names);
  if (now.name !== SAL_ANTE_RAP.clip) {
    // One puppet step for the performance to be the one drawn; after it another is drawn: he was cut, no row.
    if (world.tick > wait.since + k) wait.done = true;
    return out;
  }
  if (now.step < SAL_ANTE_RAP.step) return out;
  wait.done = true;
  const row = sounding(world, ctx, { id: SAL_ANTE_RAP.id, source: "seat:Sal", force: TUNING.plainForce });
  if (row) out.push(row);
  return out;
};

// One receipt for the whole column. The simulation can already have the stacks on their
// way when his drawn hand first has them; use the table's actual ride, not their raw p.
const heardRefunds = new WeakSet<NonNullable<World["things"]["owedBack"]>>();
const stepRefund = (world: World, ctx: Ctx, table: readonly MarkSound[]) => {
  const back = world.things.owedBack;
  if (!back || back.hand !== "Sal" || back.to !== "You" || heardRefunds.has(back)) return;
  const sal = world.men.Sal;
  if (!isRefundAction(sal) || !table.some(r => r.action === sal.action && r.mark === "grab" &&
      r.id === "money.handle" && (!r.man || r.man === "Sal") && (r.variant === undefined || r.variant === sal.variant))) return;
  const { tick } = world;
  for (const id of back.things) {
    const t = world.things.list.find(piece => piece.id === id);
    if (!t || t.kind !== "stack" || t.owner !== "You" || t.data.owedBack !== back.tick ||
        t.data.mvKind !== "refund" || t.data.mvSeat !== back.hand || t.data.mvSince !== sal.actionSince) continue;
    const ride = stepsOnMove(world.things.list, t);
    if (!ride || ride.alone || ride.move.action !== sal.action || ride.move.args?.[0] !== "refund" ||
        ride.steps.touch !== tick || (ride.move.cutAt !== null && ride.move.cutAt <= tick)) continue;
    const held = drawnOnMove(world, t, tick);
    if (!held || held.hidden || held.part !== "rides" || !held.p.every(Number.isFinite)) continue;
    sounding(world, ctx, { id: "money.handle", at: [...held.p] });
    heardRefunds.add(back);
    return;
  }
};

// At the grab the table's slide has already advanced farther than the drawn
// ring. Use the same hold and grip offset as the drawing, even when recording
// without a registered hand. A cut or unrelated stamp cannot place this mark.
const keysGrabAt = (world: World, ctx: Ctx): Vec3 | null => {
  const sal = world.men.Sal, tick = world.tick;
  const ring = world.things?.list?.find(t => t?.kind === "keys");
  if (!ctx.clock || sal.action !== KEYS_ACTION || !ring?.data || ring.owner !== "Sal" || ring.heldBy !== null ||
      world.game?.view?.player?.hasKeys !== false) return null;
  const d = ring.data;
  if (d.mvSeat !== "Sal" || d.mvKind !== "keys" || d.mvAlone === true || d.mvCut !== null ||
      d.mvAction !== sal.action || d.mvSince !== sal.actionSince || d.mvUntil !== sal.actionUntil ||
      d.path !== true || d.pathT0 !== d.mvFirst || ![d.mvFx, d.mvFy, d.mvFz, d.toX, d.toZ].every(Number.isFinite)) return null;
  const end = pathEnd(ring);
  if (!Number.isFinite(end) || end < tick) return null;
  const move = moveOf(ring, pathAt(world.things.list, ring, end).p);
  if (!move || !(move.first >= sal.actionSince && move.first < tick)) return null;
  const steps = keysStepsOf(move);
  if (!steps || steps.touch + KEYS_TAKE.touchBeforeGrabTicks !== tick || tick > steps.letGo) return null;
  const held = placeOnMove(move, steps, tick, ctx.clock.tickHz);
  return held.part === "rides" && held.p.every(Number.isFinite) ? held.p : null;
};

const stepMarks = (world: World, ctx: Ctx, table: readonly MarkSound[]) => {
  // The glass set down is the drawn glass's where there is one (stepGlassDown, above): his mark's row is not written too.
  const drawn = table.some((row) => row.id === GLASS_DOWN && row.action === "sip");
  // The ante's rap is the drawn knuckles' in a night with a clock (stepAnteRap, above): the same.
  const ante = anteDrawn(world, ctx, table);
  for (const s of soundsOfMarks(world, table, ctx.clock ? Math.max(1, Math.round(ctx.clock.tickHz / ctx.clock.puppetStepHz)) : STEP_TICKS)) {
    if (drawn && s.id === GLASS_DOWN && typeof s.source === "string" && s.source.startsWith("seat:") && glassDrawnFor(world, ctx, s.source.slice(5))) continue;
    if (ante && s.id === SAL_ANTE_RAP.id && s.source === "seat:Sal" && world.men.Sal.action === SAL_ANTE_RAP.action) continue;
    const at = s.id === "table.fingertap" && s.source === "seat:Donnie" ? railTapAt(world, ctx.config, stepTicksOf(ctx))
      : s.id === "keys.handle" && s.source === "seat:Sal" ? keysGrabAt(world, ctx)
      : s.id === "money.jacket" ? jacketGrabAt(world, s.source, ctx.config, stepTicksOf(ctx)) : null;
    sounding(world, ctx, at ? { ...s, at } : s);
  }
  if (drawn) stepGlassDown(world, ctx);
  if (ante) stepAnteRap(world, ctx);
  stepRefund(world, ctx, table);
};

export interface SoundSystemOptions {
  /** Live listener only: remember a serving arm between draws without changing the log. */
  observeReach?: (world: Readonly<World>) => void;
  /** The plain sounds of the game's happenings. On unless turned off: see the head of this file. */
  gameSounds?: boolean;
  /** The sounds of the men's marks. Left out: `MARK_SOUNDS`. A test gives its own. */
  markSounds?: readonly MarkSound[];
  /** The sounds of the loose things' happenings. Left out: `THING_SOUNDS` (src/sound/things.ts). A test gives its own. */
  thingSounds?: readonly ThingSound[];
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
    options.observeReach?.(world);
    stepBeds(world, ctx);
    stepFan(world, ctx);
    stepRadio(world, ctx, tick);
    if (options.gameSounds !== false) stepGame(world, ctx, _inputs);
    // The player's chair as he gets up from the table (src/sound/things.ts): the game's `player_left`.
    if (options.gameSounds !== false) stepLeft(world, ctx);
    // The cards dealt (M49): read on every tick, because the table's row lives one tick.
    takeDealt(world, ctx);
    // The loose things (src/sound/things.ts): read on every tick, for the same reason.
    stepThings(world, ctx, options.thingSounds);
    // A peanut on a man's head or jacket (src/sound/peanutman.ts): the table's hit row, the men's drawn heads,
    // the shop's hair. Only with the table's own rows: a made-up table (a test's) asks for its rows alone.
    if (options.thingSounds === undefined) stepPeanutsOnMen(world, ctx);
    // The bottle poured from the player's hand, the ranking card taken up and the dice shaken in his hand (the same
    // file): the table's "spill" rows and the things his hands hold, read on every tick. With the table's own rows only.
    if (options.thingSounds === undefined) {
      stepPour(world, ctx);
      stepTaken(world, ctx);
      // The table's actions (the lead's B8051): a row `activity` with a cue, read on the tick it is said.
      stepActivities(world, ctx);
    }
    // The lighter struck (the same file): the shop's one row of its flame, read on every tick.
    stepLighter(world, ctx);
    // The player's lit cigar pressed out in the ashtray (the same file): the shop's state of it, read on every tick.
    stepCigarOut(world, ctx);
    stepWatch(world, ctx);
    // The player's sleeve on the felt (src/sound/brush.ts): read from his wrists on every tick.
    stepBrush(world, ctx);
    const firstMark = world.sound.events.length;
    stepMarks(world, ctx, options.markSounds ?? MARK_SOUNDS);
    stepCardFans(world, firstMark);
    // A man's cloth as his hand answers a touch (src/sound/gesture.ts): the men's own stroke, read on its first drawn step.
    if (options.markSounds === undefined) stepGestures(world, ctx, MARK_SOUNDS, ctx.clock ? Math.max(1, Math.round(ctx.clock.tickHz / ctx.clock.puppetStepHz)) : STEP_TICKS);
    stepTalk(world, ctx, tick);
  },
});

// The reader still names the settled offer on the tick the table takes
// ownership. Use only that batch, never the other money already in the pot.
function placePayment(world: Readonly<World>, inputs: Inputs, e: GameEvent, sound: ReturnType<typeof soundOfHappening>) {
  if (!sound || (e.kind !== "ante_paid" && e.kind !== "move") || e.seat !== "You" || e.tick !== world.tick ||
      e.stacks <= 0 || (e.kind === "move" && (e.stacksSlidBack !== 0 || e.move === "fold" || e.move === "check"))) return sound;
  const keyed = takeKeyOrigin(world, inputs, e);
  if (keyed) return { ...sound, at: keyed };
  const early = world.things?.shownEarly, events = world.game.happenings;
  const hands = world.hands, r = hands?.more?.reader;
  if (!early || early.tick !== world.tick + 1 || !r || hands.autoplay || r.shortcutPaymentTick === world.tick ||
      r.unsettledStacks || r.toldStacks !== e.stacks || typeof r.seenStacks !== "string" ||
      !inputs?.presses || inputs.presses.some(p => p.startsWith("shortcut:") || p.startsWith("move:"))) return sound;
  const push = hands.moves?.length === 1 ? hands.moves[0] : undefined;
  if (push?.do !== "push_stacks" || push.stacks !== e.stacks) return sound;

  // showsSystem stamps the length of the prefix already acted out. Do not
  // infer payment from a key, a later transfer, change or a mixed batch.
  const index = events.indexOf(e);
  if (index < 0 || index >= early.n || early.n > events.length || !Number.isInteger(early.n)) return sound;
  for (let i = 0; i < events.length; ++i) {
    if (i === index) continue;
    switch (events[i].kind) {
      case "turn_started": case "betting_round_ended": case "line_said":
      case "tell_shows": case "tell_stops": case "nudge_due": break;
      default: return sound;
    }
  }

  const ids = r.seenStacks.split(","), offered = new Set(ids);
  if (ids.length !== e.stacks || offered.size !== ids.length || offered.has("") || !world.things.list) return sound;
  const counted = new Set<string>();
  const at: Vec3 = [0, 0, 0];
  for (const t of world.things.list) {
    if (!t || !offered.has(t.id)) continue;
    if (counted.has(t.id) || t.kind !== "stack" || t.owner !== null || t.where !== "table" ||
        t.heldBy !== null || t.asleep !== true || t.data?.spot !== "pot" || t.data.path ||
        t.p?.length !== 3 || !t.p.every(Number.isFinite)) return sound;
    counted.add(t.id);
    for (let axis = 0; axis < 3; ++axis) at[axis] += t.p[axis];
  }
  if (counted.size !== ids.length) return sound;
  for (let axis = 0; axis < 3; ++axis) at[axis] /= ids.length;
  return { ...sound, at };
}

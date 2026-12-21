// A take of the game (kit/05-ARCHITECTURE.md, Capture mode). The night is run once, with no drawing:
// from its tick 0 to the preset's start by the made-up player, then for the take's length by the take's
// own inputs. What is written down: the world at every tick of the take (each part only when it changed),
// every sound event of the night so far, and each disturbance. Drawing a frame reads the take and nothing
// else, so a frame drawn alone is the frame drawn in a run. Nothing here needs a browser.
import { config as showcase, type ShowcaseConfig } from "../core/config";
import { createEngine, type Engine } from "../core/engine";
import { cleanScript, scriptedSource, type ScriptRow } from "../core/inputs";
import { createRandom } from "../core/random";
import { makeSystems, type SystemSet } from "../core/systems";
import { firstSpeech } from "../talk/system";
import type { FirstSpeech } from "../talk/engine";
import { clockNumbers } from "../core/config";
import type { ClockNumbers } from "../core/tick";
import { WRISTS_BEFORE, keepWrists, type Mode, type SoundEvent, type WristsAt, type World } from "../core/world";
import { freshDeck } from "../game/cards";
import type { Card } from "../game/events";
import { gameNumbers } from "../game/numbers";
import type { TalkMemory } from "../talk";
import { playerHands, tablePort } from "../hands";
import { autoplayHands } from "../hands/player-script";
import type { InputSource } from "../core/world";
import { defaultGamePreset, gamePresets, type GamePreset } from "./presets";

export interface NightOptions {
  preset?: string;
  /** Left out: the preset's own seed, or the config's. */
  seed?: number | null;
  mode?: Mode;
  config?: ShowcaseConfig;
  /** The player's first five cards in each hand, not a tied keys redeal (the address's `cards`). */
  cards?: readonly Card[] | null;
  /** The inputs from the preset's start on, by tick counted from that start. */
  script?: readonly ScriptRow[];
  /** Left out: the preset's own answer (in autopilot, always true). */
  autoplay?: boolean;
  /** In place of the preset's memory: what live play read from the browser's storage. */
  memory?: TalkMemory;
  captions?: boolean;
  /** A row of script/lines.json said at the preset's start (the address's `line`). Said through the talk (src/talk, say). */
  line?: string | null;
  /** A gag of the shop played from the preset's start (the address's `gag`; src/shop/gags.ts). Left out: the preset's own, if it has one. */
  gag?: string | null;
  /** True: the night is played by hands whatever the preset says (the page's live night: mouse hands, or the headset's). */
  byHands?: boolean;
  /** For a test alone: where a shipped sound sounds, in place of the sound's own `soundingSpanOf` (src/core/systems.ts). */
  soundingSpan?: (soundId: string) => { start: number; end: number; seconds?: number } | null | undefined;
}

export interface StartedNight {
  engine: Engine;
  set: SystemSet;
  preset: string;
  seed: number;
  /** The night's tick the preset starts on. */
  startTick: number;
  autoplay: boolean;
  notes: string[];
  /** Gives the night its inputs. In a night played by hands these are the inputs while autoplay is off. */
  setSource(source: InputSource): void;
  /** A night played by hands: the source the engine reads (the made-up player's hands while autoplay is on, the given source while it is off), so a take's tool can pass each tick's inputs through the game's own lean. Null in a night played by name. Nothing in the game reads it. */
  handsSource: InputSource | null;
  /** The two wrists of the ticks just before the world's own, the nearest first, kept as the night steps from the preset's start (FrameInfo.wristsBefore). */
  wristsBefore(): WristsAt[];
}

/** Each hand's opening deal uses these cards for the player and the night's seed for the rest. */
const deckWith = (cards: readonly Card[], seed: number, c: ShowcaseConfig): Card[] => {
  const same = (a: Card, b: Card) => a.rank === b.rank && a.suit === b.suit;
  const rest = freshDeck().filter((card) => !cards.some((mine) => same(mine, card)));
  const stream = createRandom(seed).stream("cards-of-the-address");
  for (let i = rest.length - 1; i > 0; i--) {
    const j = stream.int(i + 1);
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  const order = gameNumbers(c).order;
  const place = order.indexOf("You");
  const deck: Card[] = [];
  let mine = 0;
  for (let i = 0; i < 52; i++) {
    const playersCard = i < order.length * 5 && i % order.length === place && mine < cards.length;
    deck.push(playersCard ? cards[mine++] : rest.shift()!);
  }
  return deck;
};

/** Longest a preset may take to be reached: a night is over well inside this. */
const REACH_LIMIT_TICKS = 2_000_000;

/** A transcript by name has no physical inputs. Match the move reader's acceptance of move: presses. */
const movesOnly = (rows: readonly ScriptRow[]): boolean => {
  let found = false;
  for (const row of rows) {
    if (row.head || row.left || row.right) return false;
    for (const move of row.moves ?? []) {
      if (typeof move?.do !== "string") return false;
      found = true;
    }
    for (const press of row.presses ?? []) {
      if (!press.startsWith("move:")) return false;
      try {
        if (typeof JSON.parse(press.slice(5))?.do !== "string") return false;
      } catch {
        return false;
      }
      found = true;
    }
  }
  return found;
};

/** Starts a night at a preset. The world it gives is at the preset's start, ready to be stepped. */
export const startNight = (o: NightOptions = {}): StartedNight => {
  const config = o.config ?? showcase;
  const notes: string[] = [];
  const name = o.preset && gamePresets[o.preset] ? o.preset : defaultGamePreset;
  if (o.preset && name !== o.preset) notes.push(`VR Poker: preset=${o.preset} is not a preset of the game; using ${name}.`);
  const preset: GamePreset = gamePresets[name];
  const mode: Mode = o.mode ?? "capture";
  const autoplay = mode === "autopilot" ? true : (o.autoplay ?? preset.autoplay);
  const playedByHands = o.byHands ?? preset.byHands === true;
  const script = cleanScript(o.script ?? []);
  const namedMoveReplay = mode === "capture" && !autoplay && !playedByHands && !preset.hands && movesOnly(script);
  // The stacked decks, the scripted moves and the picked rows of a preset are a take's alone.
  const forTake = mode === "capture" ? preset : null;

  const make = (seed: number) => {
    const cards = o.cards && o.cards.length ? o.cards : null;
    const set = makeSystems({
      stackedDeck: cards ? (_hand, deal) => (deal === 1 ? deckWith(cards, seed, config) : null) : forTake?.decks,
      playerByHands: playedByHands,
      namedMoveReplay,
      picks: forTake?.picks,
      config,
      soundingSpan: o.soundingSpan,
    });
    const memory = o.memory ?? preset.memory;
    // For drawing alone: the wrists of the last ticks (src/core/world.ts, keepWrists), counted from the preset's start as a take's are.
    let kept = keepWrists();
    const engine = createEngine({
      seed,
      mode,
      preset: name,
      config,
      systems: set.systems,
      // The way to the preset's start is always played by the made-up player.
      autoplay: preset.reached ? true : autoplay,
      before: (world) => {
        if (memory) world.talk.memory = { ...memory, heard: [...memory.heard] };
        if (o.captions !== undefined) world.ui.captionsOn = o.captions;
      },
      after: (world) => kept.note(world),
    });
    // A night played by hands: while autoplay is on, the made-up player's scripted hands are the inputs;
    // while it is off, whatever source is given (the script's rows, the page's).
    let other: InputSource = scriptedSource([], config);
    const byHands = playedByHands ? autoplayHands(playerHands(config, tablePort, engine.ctx.random, forTake?.moves ? { override: forTake.moves } : {}), { name: "scripted", at: (tick, world) => other.at(tick, world) }) : null;
    if (byHands) engine.setSource(byHands);
    const setSource = (source: InputSource) => {
      if (byHands) other = source;
      else engine.setSource(source);
    };
    let reached = !preset.reached;
    while (!reached && !engine.world.game.over && engine.world.tick < REACH_LIMIT_TICKS) {
      engine.step(1);
      reached = preset.reached!(engine.world);
    }
    kept = keepWrists();
    kept.note(engine.world);
    return { engine, set, reached, setSource, handsSource: byHands, wristsBefore: () => kept.before(engine.world) };
  };

  let seed = forTake?.ownSeed && preset.seed !== undefined ? preset.seed : (o.seed ?? preset.seed ?? config.seed);
  if (forTake?.ownSeed && o.seed !== undefined && o.seed !== null && o.seed !== seed) notes.push(`VR Poker: ${name} is made with its own seed ${seed}; seed=${o.seed} is not used.`);
  let made = make(seed);
  if (!made.reached && preset.seed !== undefined && seed !== preset.seed) {
    notes.push(`VR Poker: the night of seed ${seed} never comes to ${name}; using seed ${preset.seed}.`);
    seed = preset.seed;
    made = make(seed);
  }
  if (!made.reached) notes.push(`VR Poker: the night of seed ${seed} never comes to ${name}; it stands at the night's end.`);
  const { engine, set, setSource, handsSource, wristsBefore } = made;
  engine.world.hands.autoplay = autoplay;
  const startTick = engine.world.tick;
  if (o.line && !set.talk.say(engine.world, engine.ctx, o.line)) notes.push(`VR Poker: line=${o.line} is no row of script/lines.json that a man says; no line is played.`);
  // The gag of the address, or the preset's own: the shop gives itself the gag's presses from the next tick on.
  const gag = o.gag ?? preset.gag ?? null;
  if (gag && !set.shop.playGag(gag)) notes.push(`VR Poker: gag=${gag} is no gag of the shop (src/shop/gags.ts); no gag is played.`);
  // The script counts its ticks from the preset's start.
  const scripted = scriptedSource(script.map((row) => ({ ...row, tick: row.tick + startTick })), config);
  // A preset that has hands of its own is played by them (the house card by hand): the hands and the head are
  // the preset's; of a script given with it only the presses are taken.
  if (preset.hands) {
    const own = preset.hands(config, startTick);
    setSource({
      name: "scripted",
      at: (tick, world) => {
        const inputs = own.at(tick, world);
        if (script.length > 0) inputs.presses.push(...scripted.at(tick, world).presses);
        return inputs;
      },
    });
  } else setSource(scripted);
  return { engine, set, preset: name, seed, startTick, autoplay, notes, setSource, handsSource, wristsBefore };
};

// ---- the take ----

export const TAKE_SLICES = ["game", "things", "hands", "men", "room", "talk", "ui", "shop"] as const;
type TakeSlice = (typeof TAKE_SLICES)[number];

export interface WorldTake {
  format: "vr-poker-world-take";
  version: 1;
  preset: string;
  seed: number;
  mode: "capture";
  /** The night's tick the take starts on; frame 0 shows the world at this tick. */
  startTick: number;
  /** How many ticks the take runs. It holds ticks + 1 states: before the first tick and after each. */
  ticks: number;
  clock: ClockNumbers;
  autoplay: boolean;
  cards: Card[] | null;
  /** The row said at the take's start by the review menu's `line`, or null. */
  line: string | null;
  /** The gag of the shop played from the take's start, when one was named (the preset's own gag is not written: the preset says it). */
  gag?: string;
  captions: boolean;
  /** Only in the take of a review piece (the preset review.hand): what the take says about itself. Its `head` is for the file's card. */
  review?: unknown;
  /** The inputs, by tick counted from the take's start. */
  script: ScriptRow[];
  /** For each part of the world: [ticks into the take, the part as it is from then on], written only when it changed. */
  slices: Record<TakeSlice, [number, unknown][]>;
  /** Every sound event of the night up to the take's end, in tick order (the night's ticks). */
  sound: SoundEvent[];
  /** [ticks into the take, how many of `sound` had been written by then], written only when it changed. */
  soundCount: [number, number][];
  /** Private diagnostic only. Inclusive local state ranges, absolute speech ticks. */
  speechReservations?: [number, number, FirstSpeech[]][];
  /** Ticks into the take on which something was thrown, dropped, knocked or broken: where a still is wanted. */
  disturbances: { tick: number; what: string }[];
  /** The systems that were stand-ins when the take was made, by name. */
  standIns: string[];
}

export interface TakeOptions extends NightOptions {
  /** Opt in to read-only private reaction veto evidence. Not a world slice. */
  recordSpeechReservations?: boolean;
  /** How many ticks; left out, the preset's seconds. */
  ticks?: number;
}

const DISTURBING: readonly string[] = ["pot_pushed", "keys_staked", "keys_won", "keys_lost", "out_of_money", "player_all_in", "roll_broken", "hand_shown", "thing_done"];

/** Runs the night once, without drawing, and writes it down. */
export const makeWorldTake = (o: TakeOptions = {}): WorldTake => {
  const config = o.config ?? showcase;
  const night = startNight({ ...o, mode: "capture" });
  const { engine } = night;
  const clock = clockNumbers(config);
  const ticks = Math.max(0, Math.floor(o.ticks ?? gamePresets[night.preset].seconds * clock.tickHz));
  // Tell the shop the take's last stepped tick (inclusive: src/core/engine.ts passes world.tick to each system
  // before raising it, so t = 1..ticks steps startTick .. startTick + ticks - 1). Running loops stop there
  // instead of at a gag's own length (B3605 (2), B3633).
  if (ticks > 0) night.set.shop.takeEndsAt(night.startTick + ticks - 1);
  const slices = Object.fromEntries(TAKE_SLICES.map((s) => [s, [] as [number, unknown][]])) as WorldTake["slices"];
  const last: Partial<Record<TakeSlice, string>> = {};
  const soundCount: [number, number][] = [];
  const speech: WorldTake["speechReservations"] = o.recordSpeechReservations ? [] : undefined;
  const disturbances: WorldTake["disturbances"] = [];
  const write = (t: number) => {
    const world = engine.world;
    if (speech) {
      const rows = firstSpeech(world), prev = speech.at(-1);
      if (prev && prev[2].length === rows.length &&
          rows.every((r, i) => r.lineId === prev[2][i]!.lineId && r.due === prev[2][i]!.due)) prev[1] = t;
      else speech.push([t, t, rows]);
    }
    for (const s of TAKE_SLICES) {
      const text = JSON.stringify(world[s]);
      if (text !== last[s]) {
        last[s] = text;
        slices[s].push([t, JSON.parse(text)]);
      }
    }
    const n = world.sound.events.length;
    if (!soundCount.length || soundCount[soundCount.length - 1][1] !== n) soundCount.push([t, n]);
    if (t > 0) for (const e of world.game.happenings) if (DISTURBING.includes(e.kind)) disturbances.push({ tick: t, what: e.kind });
  };
  write(0);
  for (let t = 1; t <= ticks; t++) {
    engine.step(1);
    write(t);
  }
  return {
    format: "vr-poker-world-take",
    version: 1,
    preset: night.preset,
    seed: night.seed,
    mode: "capture",
    startTick: night.startTick,
    ticks,
    clock,
    autoplay: night.autoplay,
    cards: o.cards && o.cards.length ? o.cards.map((c) => ({ rank: c.rank, suit: c.suit })) : null,
    line: o.line ?? null,
    ...(o.gag ? { gag: o.gag } : {}),
    captions: engine.world.ui.captionsOn,
    ...(gamePresets[night.preset].record ? { review: gamePresets[night.preset].record!() } : {}),
    script: cleanScript(o.script ?? []),
    slices,
    sound: JSON.parse(JSON.stringify(engine.world.sound.events)) as SoundEvent[],
    soundCount,
    ...(speech ? { speechReservations: speech } : {}),
    disturbances,
    standIns: [...night.set.standIns],
  };
};

/** The two wrists as they stood on the ticks before `t` ticks into the take, the nearest first, read from the take alone (FrameInfo.wristsBefore). */
export const wristsBeforeAt = (take: WorldTake, t: number): WristsAt[] => {
  const at = Math.min(take.ticks, Math.max(0, Math.floor(t)));
  const out: WristsAt[] = [];
  for (let k = 1; k <= WRISTS_BEFORE && at - k >= 0; k++) {
    const hands = latest(take.slices.hands, at - k) as World["hands"];
    out.push({ left: hands.left.wrist, right: hands.right.wrist });
  }
  return out;
};

/** The take as a file's text. The same options give the same text, byte for byte. */
export const worldTakeText = (take: WorldTake): string => JSON.stringify(take) + "\n";

export const parseWorldTake = (text: string): WorldTake => {
  const take = JSON.parse(text) as WorldTake;
  if (take.format !== "vr-poker-world-take" || take.version !== 1) throw new Error("This file is not a take of the game (format vr-poker-world-take, version 1).");
  return take;
};
export const isWorldTake = (v: unknown): v is WorldTake => typeof v === "object" && v !== null && (v as { format?: unknown }).format === "vr-poker-world-take";

const latest = <T>(rows: [number, T][], t: number): T => {
  // The last row at or before t. The rows are in tick order; a take has few enough that halving is plenty.
  let low = 0;
  let high = rows.length - 1;
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if (rows[mid][0] <= t) low = mid;
    else high = mid - 1;
  }
  return rows[low][1];
};

/** The world as it stood `t` ticks into the take, read from the take alone. */
export const worldAt = (take: WorldTake, t: number): World => {
  const at = Math.min(take.ticks, Math.max(0, Math.floor(t)));
  const part = (s: TakeSlice) => latest(take.slices[s], at);
  return {
    version: 1,
    tick: take.startTick + at,
    seed: take.seed,
    mode: take.mode,
    preset: take.preset,
    game: part("game"),
    things: part("things"),
    hands: part("hands"),
    men: part("men"),
    room: part("room"),
    talk: part("talk"),
    sound: { events: take.sound.slice(0, latest(take.soundCount, at)) },
    ui: part("ui"),
    shop: part("shop"),
  } as World;
};

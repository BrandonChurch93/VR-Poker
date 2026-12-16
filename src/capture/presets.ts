// The named presets a take or an address may start from (kit/05-ARCHITECTURE.md, The state).
// Phase 0 has the two the test scene needs. Phase 2 adds the game's: the first night, a later night,
// every phase of a hand and the keys hand. Phase 6 adds one per gag and per bought thing (src/shop/gags.ts)
// and one per play of the house card by hand (src/shop/cardhands.ts).
import type { ClockNumbers } from "../core/tick";
import type { ShowcaseConfig } from "../core/config";
import type { InputSource, World } from "../core/world";
import type { Card, GameEvent, TableView } from "../game/events";
import type { PlayerInput, Step } from "../game/game";
import { tablePort } from "../hands/table-port";
import { defaultHands } from "../scenes/phase0/sim";
import { CARD_PLAYS, cardHands, presetOfCardPlay } from "../shop/cardhands";
import { presetOfGag, SHOP_GAGS } from "../shop/gags";
import { showSource, VIEW_SHOP_THINGS } from "../shop/showrows";
import type { TalkMemory, TalkPicks } from "../talk";
import { REVIEW_HAND_NUMBER, REVIEW_HAND_SEED, reviewHandDeck, reviewHandMoves, reviewHandPicks, reviewHandRecord } from "./reviewhand";
import type { HandMove } from "./take";

export interface Preset {
  what: string;
  seconds: number;
  hands: (clock: ClockNumbers) => HandMove[];
}

/** The Phase 0 test scene's presets. The capture tools still use them; they go when the test scene goes. */
export const presets: Record<string, Preset> = {
  "phase0.throw": { what: "The test scene: the right hand lifts a chip and throws it across the felt.", seconds: 4, hands: defaultHands },
  "phase0.still": { what: "The test scene with the hands at rest.", seconds: 1, hands: () => [] },
};

export const defaultPreset = "phase0.throw";

/** A preset of the game. The night is played from its tick 0 by the made-up player, without drawing, until `reached`; the take or the page starts there. */
export interface GamePreset {
  what: string;
  /** How long a take of it runs when none is named. */
  seconds: number;
  /** What is remembered from earlier nights; left out, a first night. */
  memory?: TalkMemory;
  /** The night is run forward to the first tick this is true on; left out, the preset starts at tick 0. */
  reached?: (world: World) => boolean;
  /** The seed used when the address or the take names none, or when the named seed's night never gets there. */
  seed?: number;
  /** True: the made-up player goes on playing after the start. False: the hands are the visitor's or the script's. */
  autoplay: boolean;
  /** True: the whole night of this preset is played by hands: the real hands and the real move reader of
   *  src/hands are in the list, and the made-up player plays with scripted hands (autoplayHands). */
  byHands?: boolean;
  /** The four below are read in a take alone (mode "capture"); a live night of the preset has none of them. */
  /** True: the take is made with the preset's own seed whatever seed is named (the seed is part of the piece). */
  ownSeed?: boolean;
  /** The deck of a hand in place of a shuffled one. */
  decks?: (handNumber: number, deal: number) => Card[] | null;
  /** The scripted player's own move at a step, in place of the made-up player's; undefined leaves it to him. Needs byHands. */
  moves?: (step: Step, view: TableView) => PlayerInput | undefined;
  /** The rows of a review piece said in place of drawn ones (src/talk/engine.ts, TalkPicks). Only review.hand has them. */
  picks?: TalkPicks;
  /** What the take writes down about itself (WorldTake.review). */
  record?: () => unknown;
  /** A gag of the shop played from the preset's start (src/shop/gags.ts): the presets `shop.<thing>` and `gag.<name>`. */
  gag?: string;
  /** The player's hands and head from the preset's start (src/shop/cardhands.ts): the presets `shop.card.<play>`.
   *  Given the tick the preset starts on. Of a script given with such a preset only the presses are taken. */
  hands?: (c: ShowcaseConfig, startTick: number) => InputSource;
}

const happened = (test: (e: GameEvent) => boolean) => (world: World) => world.game.happenings.some(test);
const kind = (k: GameEvent["kind"]) => happened((e) => e.kind === k);

export const gamePresets: Record<string, GamePreset> = {
  "night.first": { what: "The first night, from sitting down: the house rules, then the first hand.", seconds: 20, autoplay: false },
  "night.later": {
    what: "A later night, from sitting down: the men know you, and the house rules are skipped.",
    seconds: 20,
    memory: { nightsPlayed: 3, lastNightBust: false, heard: [] },
    autoplay: false,
  },
  "night.later-after-bust": {
    what: "A later night, after a night that ended with the player out of money.",
    seconds: 20,
    memory: { nightsPlayed: 3, lastNightBust: true, heard: [] },
    autoplay: false,
  },
  "hand.ante": { what: "A hand's ante: Sal calls for it.", seconds: 8, reached: kind("ante_called"), autoplay: false },
  "hand.deal": { what: "A hand's deal: Sal starts to deal.", seconds: 8, reached: kind("deal_started"), autoplay: false },
  "hand.before-draw": { what: "The betting before the draw, as it opens.", seconds: 12, reached: happened((e) => e.kind === "betting_round_started" && e.round === "before_draw"), autoplay: false },
  "hand.draw": { what: "The draw, as it opens.", seconds: 12, reached: kind("draw_started"), autoplay: false },
  "hand.after-draw": { what: "The betting after the draw, as it opens.", seconds: 12, reached: happened((e) => e.kind === "betting_round_started" && e.round === "after_draw"), autoplay: false },
  "hand.showdown": { what: "The showdown, as it opens.", seconds: 10, reached: kind("showdown_started"), autoplay: false },
  "hand.pot": { what: "The pot is pushed to the winner.", seconds: 6, reached: kind("pot_pushed"), autoplay: false },
  // Played by the real hands. MEASURED Dec 2, 2026, seed 1987 (the config's seed): the preset starts at tick 1865
  // of the night and hand_ended comes 6,561 ticks into the take (109.35 s), with no move refused. 114 s is
  // 6,840 ticks: the whole hand and 279 ticks (4.65 s) after its end.
  "hand.whole": { what: "One whole hand, played by the made-up player's hands, from the first ante of the night to the hand's end.", seconds: 114, reached: kind("ante_called"), autoplay: true, byHands: true },
  // The take for the ninth review file (kit/11-TALK.md, section 8). All of it is in src/capture/reviewhand.ts.
  "review.hand": {
    what: "The review piece \"One hand at the table\" as it sounds in the room: the second hand of a later night, scripted, saying the piece's 23 rows.",
    // MEASURED Dec 2, 2026, in the page (npm run take), seed 27: the take starts at tick 8,252 of the night; the last of
    // the 23 rows ends 9,386 ticks in and hand_ended comes 9,507 ticks in (158.45 s). 160 s is 9,600 ticks: the whole
    // hand and 93 ticks (1.55 s) after its end, before the ante of the next hand is called.
    seconds: 160,
    memory: { nightsPlayed: 3, lastNightBust: false, heard: [] },
    // The take starts where hand 1 ends, so the ante call of the piece's hand (A1.02) is inside the take.
    reached: happened((e) => e.kind === "hand_ended" && e.hand === REVIEW_HAND_NUMBER - 1),
    seed: REVIEW_HAND_SEED,
    ownSeed: true,
    autoplay: true,
    byHands: true,
    decks: reviewHandDeck,
    moves: reviewHandMoves,
    picks: reviewHandPicks,
    record: reviewHandRecord,
  },
  "keys.offer": { what: "The keys hand: the player is out of money and Sal offers a hand for the car keys.", seconds: 30, reached: kind("keys_offered"), seed: 3, autoplay: false },
  "keys.hand": { what: "The keys hand, with the keys staked, played by the made-up player.", seconds: 60, reached: kind("keys_staked"), seed: 3, autoplay: true },
};

// One preset for each bought thing (`shop.<thing>`) and each gag (`gag.<name>`): kit/05-ARCHITECTURE.md, "It enters by
// a preset and a seed". Each is a later night from sitting down (the house rules are skipped, so Sal is free to
// serve at once), with the shop's gag of that name played from tick 0. The list is src/shop/gags.ts.
for (const [name, gag] of Object.entries(SHOP_GAGS)) {
  gamePresets[presetOfGag(name)] = { what: `The shop: ${gag.what}`, seconds: gag.seconds, memory: { nightsPlayed: 3, lastNightBust: false, heard: [] }, autoplay: gag.autoplay === true, gag: name };
}

// One preset for each play of the house card by hands (`shop.card.<play>`): a later night from sitting down, the
// player's hands scripted (src/shop/cardhands.ts). The taps are read from the fingertips; the script gives no press.
for (const [name, play] of Object.entries(CARD_PLAYS)) {
  gamePresets[presetOfCardPlay(name)] = {
    what: `The house card by hand: ${play.what}`,
    seconds: play.seconds,
    memory: { nightsPlayed: 3, lastNightBust: false, heard: [] },
    autoplay: false,
    hands: (c, startTick) => cardHands(play.steps, tablePort, c, startTick),
  };
}

// The shop's fixed test view (kit/07-QUALITY-BAR.md: "all eighteen things in rows on the felt"): a later night from
// sitting down, the hands at rest, the press `shop.show` on its first tick (src/shop/showrows.ts). The things stand
// from the take's tick 2 and Sal's first line comes after tick 12 (MEASURED in the page, Dec 15, 2026): draw it at
// frame SHOW_FRAME (4), as `npm run still -- --view shop.things --preset shop.things --frame 4`.
gamePresets[VIEW_SHOP_THINGS.name] = {
  what: "The shop: all eighteen things in rows on the felt.",
  seconds: 2,
  memory: { nightsPlayed: 3, lastNightBust: false, heard: [] },
  autoplay: false,
  hands: (c, startTick) => showSource(cardHands([], tablePort, c, startTick)),
};

export const defaultGamePreset = "night.first";
export const isGamePreset = (name: string): boolean => Object.prototype.hasOwnProperty.call(gamePresets, name);
export const allPresetNames = (): string[] => [...Object.keys(gamePresets), ...Object.keys(presets)];

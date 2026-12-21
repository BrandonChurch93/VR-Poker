// THE CONTRACT IN TYPES (src/core/CONTRACT.md says the same in words; read that first).
// The World is the whole state of the game as plain data (kit/05-ARCHITECTURE.md, The state), plus the tick.
// Plain data means: numbers, strings, booleans, null, arrays and plain objects only. No class, no Map, no
// three.js object, no function. JSON.stringify(world) is the state; state() of the frame interface returns it.
// Each slice has ONE owner folder. Only the owner writes its slice; everyone may read every slice.
import type { ShowcaseConfig } from "./config";
import type { PatContact } from "./pat-contact";
import type { Random } from "./random";
import type { ClockNumbers } from "./tick";
import type { Card, GameEvent, ManName, SeatName, TableView } from "../game/events";
import type { PlayerInput, Step } from "../game/game";
import { emptyHandsMore, type HandsMore } from "../hands/state";
import type { ShopReturn } from "../shop/returns";
import type { VinceKept } from "../shop/vincekeeps";
import type { CoinCount, CoinReach, CoinsTaken } from "../shop/coins";
import type { BallHeld } from "../shop/ballback";
import type { DartHeld } from "../shop/stuck";
import type { ShopRocket } from "../shop/rocket";

export const WORLD_VERSION = 1;

// ---- space ----
// Room space, in metres. The origin is on the floor under the centre of the table. y is up.
// The player sits at +z and looks toward -z. Sal sits at -z, Vince at -x (the player's left),
// Donnie at +x (the player's right). The top of the felt is at y = config.seat.tableHeightM.
export type Vec3 = [number, number, number];
/** A rotation as x, y, z, w. */
export type Quat = [number, number, number, number];
export interface Pose {
  p: Vec3;
  q: Quat;
}
export const noTurn = (): Quat => [0, 0, 0, 1];

// ---- (b) the inputs of one tick ----
export type HandSide = "left" | "right";
export const HAND_SIDES: readonly HandSide[] = ["left", "right"];
/** Thumb, index, middle, ring, little. */
export type FiveFingers = [number, number, number, number, number];

/**
 * One hand in one tick. Tracked hands, controllers, mouse hands and scripted hands all give exactly this.
 * A source that has no finger joints (a controller, the mouse, a script) leaves `joints` null and gives
 * `pinch` and `curl`; the hands system (src/hands) makes the drawn fingers from them.
 */
export interface HandInput {
  /** False: the source lost this hand this tick. The hands system keeps the last pose and lets go of nothing. */
  tracked: boolean;
  /** The wrist, in room space. */
  wrist: Pose;
  /** 0 open to 1 closed: thumb tip against index tip. A controller's trigger; the mouse button. */
  pinch: number;
  /** 0 straight to 1 curled, thumb to little finger. A controller's squeeze curls the last three. */
  curl: FiveFingers;
  /** The 25 joints of a tracked hand in WebXR order, 7 numbers each (place then rotation), room space; or null. */
  joints: number[] | null;
  /**
   * What the hand holds, as the source says it:
   *   undefined  the source does not say: the hands system decides from pinch, curl and reach (tracked, mouse, controller)
   *   a thing id the source says the hand holds this thing (scripted hands): the hands system puts it in its authored grip
   *   null       the source says the hand holds nothing: anything held is let go this tick
   */
  holds?: string | null;
  /** A pressed mouse pickup still on its way to contact. This is not a grip or a move. */
  pendingPickup?: string;
  /** The live game step at Space/K down, not the later step at felt contact. */
  keyboardKnockStep?: number;
  /** Shift on a loose quarter: only this named mouse pickup asks for a handful. */
  quarterFist?: string;
  /** Only the mouse's direct tabletop pickup: close on this stack as it lies before lifting it. */
  liftStack?: string;
  /** Only a direct mouse pickup of his tabletop keys. */
  keyContact?: "hold" | "ring" | "open";
  /**
   * The place the source names for the thing this hand lets go this tick, [x, z] in metres on the felt. A source
   * sets it only on the tick on which the hand lets go; a source that names no place leaves it out.
   */
  sentTo?: [number, number];
  /** Desktop inspection: the card offered back to the other hand on this opening tick only.
   * The table still requires a real release, contact with the held fan and a quiet wrist. */
  intoFan?: string;
}

/** A centred cone in the viewer's axes that fits all the headset's views. */
export interface HeadsetField {
  fovXDegrees: number;
  fovYDegrees: number;
  minDepthM: number;
}

/** Inward unit normal and signed offset: a room point p is inside if n·p + d >= 0 (metres). */
export type EyePlane = [number, number, number, number];
/** w+x, w-x, w+y, w-y. Omitting near and far deliberately overestimates what can be seen. */
export type EyePlanes = [EyePlane, EyePlane, EyePlane, EyePlane];
export interface StereoSample {
  head: Pose;
  left: EyePlanes;
  right: EyePlanes;
}
export interface StereoView extends StereoSample {
  tick: number;
  /** Last drawn frame in this space, not the last simulation tick. */
  previous: StereoSample;
}

/** A submitted desktop eyes picture. Not an inferred simulation sample. */
export interface DesktopSample {
  head: Pose;
  fovXDegrees: number;
  fovYDegrees: number;
}

export interface Inputs {
  /** The tick these inputs are for. */
  tick: number;
  /** Only the untracked break from a live headset to desktop. A fade may reuse this sample later. */
  xrHandoverAt?: number;
  /** A missing or invalid XR viewer on this sample or since the last tick. Not a hand loss. */
  xrViewerGap?: true;
  /** XR visibility interrupted physical watch contact. Not viewer or hand loss. */
  xrWatchBlocked?: true;
  /** The player's head (the eyes), in room space. */
  head: Pose;
  /** Only present when the headset has supplied its projection. Never a browser object. */
  headsetField?: HeadsetField;
  /** Current and last drawn XR views. null: unsafe XR/break. Absent: legacy or non-XR. */
  stereoView?: StereoView | null;
  /** Centred vertical angle of the desktop eyes camera, only when known for this tick. */
  desktopFovYDegrees?: number;
  /** Centred horizontal angle of those same desktop eyes at this tick's drawn aspect; never inferred from XR. */
  desktopFovXDegrees?: number;
  /** Live mouse only. The current sample is head plus both fields above. null blocks an unsupported transition. */
  desktopView?: { tick: number; previous: DesktopSample } | null;
  hands: Record<HandSide, HandInput>;
  /**
   * Presses that are not a pose: the watch's two buttons and the house card's rows, by name
   * ("watch.leave", "watch.help", "shop.buy:<item id>"). Empty on most ticks. A source may only add a name
   * the hands system would also have read from the poses; it is here so a script can press without a finger path.
   * A desktop "shortcut:" names a key and its exact player prompt. It yields to a physical move.
   * For tests and scripts only, a press may also be "move:" followed by the JSON of a PlayerInput: the move
   * reader hands that move to the game on this tick as if the hands had made it and the commit wait were over.
   */
  presses: string[];
}

/** Where inputs come from. One source is active at a time; the engine asks it once a tick. */
export interface InputSource {
  readonly name: "tracked" | "controllers" | "mouse" | "keys" | "scripted" | "still";
  /** The inputs of that tick. Must depend only on the tick and on what the source was given before it. */
  at(tick: number, world: Readonly<World>): Inputs;
}

// ---- (a) the world ----
export type Mode = "live" | "autopilot" | "capture" | "probe" | "face";
export type SeatOfAMan = ManName;

/** world.game, owned by src/game. */
export interface GameSlice {
  /** False until "Sit down" (or a preset) has started the night. */
  started: boolean;
  /** The table as the game sees it now: the night, the hand, the stage, whose turn, every seat's money, the pot, the player's cards. */
  view: TableView | null;
  /** What the game waits for next and from whom; null between nights. */
  pending: Step | null;
  /** The happenings of THIS tick, in order. Emptied at the start of the game's step. Everyone after the game reads them here. */
  happenings: GameEvent[];
  /** How many happenings the night has had before this tick (so a reader can number them). */
  happeningsBefore: number;
  /** The tick the present wait began on (for nudges and the keys hold). */
  waitingSince: number;
  /** Earliest scheduled move. Null when waiting for an unscheduled input, absent on older takes. */
  nextStepTick?: number | null;
  /** The tick the next nudge of a slow player comes due on. Null when none is to come in this wait, absent on older takes. */
  nextNudgeTick?: number | null;
  /** Goes up by one each time the thing waited for changes: tells a new wait from the same one. */
  stepNumber: number;
  /** True once the night is over and its last line has been said: nothing more will happen. */
  over: boolean;
}

/** Shards retain their landing pose and ground but no longer support, collide or move as an intact vessel. */
export type ThingPlace = "table" | "floor" | "hand" | "man" | "air" | "shards" | "away";
/** One loose thing. world.things, owned by src/scenes/table. */
export interface Thing {
  /** Unique for the night: "card.3", "stack.You.4", "roll.You.1", "glass.1", "keys", "lighter.1". */
  id: string;
  /** What it is: "card", "stack", "roll", "glass", "whiskey_bottle", "keys", ... The grip and the stand-in are looked up by this. */
  kind: string;
  p: Vec3;
  q: Quat;
  /** Metres a second and radians a second. */
  v: Vec3;
  w: Vec3;
  /** At rest: not stepped until something touches it. */
  asleep: boolean;
  /** The hand holding it, or null. Written by the things system from world.hands. */
  heldBy: HandSide | null;
  where: ThingPlace;
  /** Whose it is or who has it when `where` is "man" or it lies in front of a seat: a seat name, or null. */
  owner: string | null;
  /** Anything else the kind needs, plain data: a card's rank, suit and faceUp; a glass's fill; a stack's count. */
  data: Record<string, number | string | boolean | null>;
}
/** Something that happened to a loose thing THIS tick: a knock on the felt, a landing, a spill, a thing leaving the table. */
export interface ThingHappening {
  what:
    | "knock" | "landed" | "hit" | "spill" | "left_table" | "tipped" | "came_back" | "dealt"
    | "activity" // an action that actually took place; one per action, not one per animation frame
    | "eaten" // a peanut at the eater's mouth, speed 0; on "You" or "Vince". Only "You" changes the player's count.
    | "struck" // a thing in the player's hand met a solid: `id` the thing, `at` where they met, `speed` the hand's there, `on` the solid ("rail")
    | "grabbed"; // the player's hand closed on a man's own thing, which stays his: `id` the thing, `at` its place, `speed` 0, `on` the man's name
  /** The thing it happened to, or for a knock the hand: "hand:left", "hand:right". */
  id: string;
  at: Vec3;
  /** How hard, in metres a second. */
  speed: number;
  /** What it landed on or hit: "felt", "rail", "floor", "wall", "side table", "crate", a man's name, a thing id. */
  on: string;
  /** A hit by a thrown player card. All cards in one fan have the same release. */
  cardThrow?: { held: string; tick: number };
  /** On "activity": the name of the action, e.g. "pour.for". `on` names the recipient or target. */
  cue?: string;
  /**
   * Only on "dealt" (the manager's call M49, ruling B165; the engine's owner, Dec 2, 2026): one row a card
   * dealt, at the deal and at the draw, written once, on the tick the card's way is written, which is before
   * it leaves. `id` is the card, `at` the place it comes to rest (on the felt the `at` of its own later "landed" row; in
   * height the ground's own top, where the "landed" row can be up to a few cards' thickness higher),
   * `speed` 0, `on` the ground there. `seat` and `slot` say whose row of cards and which place in it;
   * `leaveTick` is the tick it leaves the hand or the deck, `restTick` the tick it comes to rest (the tick of
   * its "landed" row); `draw` is false at the deal and true at the draw.
   */
  seat?: SeatName;
  slot?: number;
  leaveTick?: number;
  restTick?: number;
  draw?: boolean;
}
/** One debt of the player's shown on the felt: see ThingsSlice.owed. Plain data. */
export interface OwedRow {
  /** Its number in the night, from 1. */
  n: number;
  /** Who the game gave the money to, and the man whose hand takes it (`to`, or the dealer for the house). */
  to: "house" | "Sal" | "Vince" | "Donnie";
  hand: "Sal" | "Vince" | "Donnie";
  kind: "fine" | "purchase";
  /** The spend's own name (the game's `money_spent.what`). */
  what: string;
  /** Stacks left, tick the table received the spend, and the game's original spend tick. */
  stacks: number;
  since: number;
  spent: number;
  /**
   * The stack his hand is to take: the top of a pile of the player's as it lies now, its middle, and how many
   * go in one take (a column from that top down). Only the oldest row of a hand has one; null while no stack
   * of the player's lies free to be taken.
   */
  aim: { thing: string; at: Vec3; of: number } | null;
  /** His take, from the first tick of his action for it to its touch: the action's start, the ticks his giver answered, his hold's place at the touch, the stacks. */
  take: { since: number; touch: number; letGo: number; hold: Vec3; things: string[] } | null;
  /** The start of the last action of his that was used for a take, done or not (one action is one take). */
  usedAct: number;
  /** How many takes were done, and how many actions of his came to nothing (no hand at the stack). */
  takes: number;
  noHand: number;
}

/** A displaced loose prop. No borrowed Thing arrays: the resting pose survives physics. */
export interface MountedHome {
  id: string;
  kind: string;
  owner: string | null;
  order: string | null;
  p: Vec3;
  q: Quat;
  where: "table" | "floor";
}

export interface ThingsSlice {
  mountedReturns?: MountedHome[];
  mountedReadTick?: number;
  /** Real free cards, not the virtual fan grip. Gone on a new grip, a poker move or the return. */
  cardThrows?: { id: string; held: string; tick: number }[];
  /** Game debits still physically at the player's seat, in issue order. */
  owed?: OwedRow[];
  /** Most recent transfer, not a promise. Only current when tick is this step;
   * spent matches money_spent.tick and left is the uncollected balance. */
  owedTaken?: { tick: number; n: number; kind: OwedRow["kind"]; to: OwedRow["to"]; hand: OwedRow["hand"]; what: string; spent: number; things: string[]; at: Vec3; left: number };
  /**
   * Every row that take paid, the oldest first, each with its own stacks (the lead's B8551: house prices that
   * stand one after the other are paid by one touch). `owedTaken` is its first entry; a fine or one price: a list of one.
   */
  owedTakes?: NonNullable<ThingsSlice["owedTaken"]>[];
  /**
   * The collected price stacks that came back to the player on `tick` because the game gave their price back
   * (owedback.ts; the lead's B9280): the dealer's hand, the stacks' names. Most recent, as `owedTaken`.
   */
  owedBack?: { tick: number; hand: OwedRow["hand"]; to: "You"; things: string[]; stacks: number };
  /**
   * The night's end at the table (terminal.ts; the lead's B9326): the tick the night was first seen over, the tick
   * it was seen ended, and what was settled to the game's count in the dark, once. Not there in a night that goes on.
   * `lampWas`: the lamp's level as the table read it on its last tick. `rolls`: the spent rolls put away, at the
   * settlement and after it (one let go later).
   */
  terminal?: {
    over: number;
    ended: number | null;
    lampWas?: number;
    settled: {
      tick: number;
      lit: boolean;
      rolls: string[];
      change: { roll: string; owner: SeatName; brokeAt: number; state: "held" | "again" | "pending" | "written"; stacks: string[]; rollInHand: string | null }[];
      rows: { n: number; kind: OwedRow["kind"]; to: OwedRow["to"]; what: string; things: string[]; short: number }[];
      ways: string[];
    } | null;
  };
  /** The held peanut and fingertip for each return. The fingertip stays at the
   * release for the hand's recovery, while the thing itself flies freely. */
  peanutActs?: {
    man: "Donnie" | "Vince"; id: string; since: number; from: Vec3; at: Vec3; released: boolean;
    /** The hand may already be raised. Keep its interrupted pose clock, not
     * a new event or a cached bone from a previous draw. */
    prior?: { id: string; since: number; fanCheck?: true; heatFan?: true };
  }[];
  list: Thing[];
  /** Counts used to make new ids, by kind. */
  made: Record<string, number>;
  /** What happened to the loose things THIS tick, in order. Emptied at the start of the things system's step. (Added by table_builder.) */
  happened: ThingHappening[];
  /**
   * What the table has shown of the game's happenings on the game's own tick, ahead of its own step (the men's
   * pushes and the player's settled payments): the tick they are shown as of (the tick after), how many of the head of that tick's list,
   * and what the showing made happen to the things, kept back to be said on that tick as before.
   * (Added by table_builder_twenty, the lead's leave B3483 (2), Dec 8, 2026.)
   */
  shownEarly?: { tick: number; n: number; happened: ThingHappening[] };
  /**
   * The way of Vince's own bowl, id "bowl.Vince", from his line E4.08 on (src/scenes/table/vincebowl.ts; kit/13,
   * section 5; the lead's B8226, Dec 15, 2026): the ticks and the points of its middle. Absent before E4.08.
   * (Added by table_builder_twenty.)
   */
  vinceBowl?: {
    id: string; lineStart: number; madeTick: number; fromTick: number; downTick: number; letGoTick: number; restTick: number;
    origin: Vec3; from: Vec3; down: Vec3; rest: Vec3; hand: "right" | "left";
    /** True while no place on the felt is clear for it: he holds it out at `rest` from downTick to restTick. `back`: not taken, he took it back. */
    held: boolean; back: boolean; slid: boolean; given: boolean;
    /**
     * The tick it starts up from `origin` (it stands there from `madeTick`, for his hand to come to it first; the
     * lead's B8247). `backFrom`: where its middle was on `restTick` when he took it back (null before). `awayTick`:
     * the tick it is put away below the rim, known from the tick he starts back (null before). `givenTick`: the
     * tick the table saw it out of his hand, the player's (null before). `ended`: why the hold ended: its time
     * was up, the deal started, or a move of the game took his hand.
     */
    riseTick: number; backFrom: Vec3 | null; awayTick: number | null; givenTick: number | null; ended: "time" | "deal" | "game" | null;
    /** On the way back: the tick it is over `origin` again (level from `backFrom`), and the tick it is down at `origin`; it stands there to `awayTick`. Null before. */
    backOverTick: number | null; backDownTick: number | null;
  };
  /** Where each hand's knuckles were a tick ago and what it held, for knocks, pushes and the speed of a throw. (Added by table_builder.) */
  handWas: Record<HandSide, { p: Vec3; holds: string | null; byGrip?: boolean; knockTick?: number; /** The hand's velocity in each of its last few ticks, newest last: what a throw is read from. (Added by table_builder_twenty, ruling B356.) */ moved?: Vec3[] }>;
  /**
   * A deal the game has named and the dealer's hands have not begun (rulings B112 and B133): the cards of
   * each seat dealt, the seats in the game's order, and the tick the table was told. Null when no deal
   * waits. It lives here and not in the table's own memory, so that a take is made twice the same.
   * (Added by the engine's owner, Dec 2, 2026.)
   */
  waitingDeal: WaitingDeal | null;
  /**
   * The player's own exchange whose new cards wait in the deck for the dealer's hands (the lead's B9290 (b),
   * Dec 16, 2026; src/game/dealerhands.ts): told on `since` while his hands took a price or slid a thing.
   * `freeAt`: the first tick his hands were free of that; `dealt`: the tick the cards were dealt (kept until his
   * deal of them ends, so the game steps nothing done with his hands in between). `hand`: the game's number of
   * the hand it was told in: a waiting exchange of a hand that is over, or of a seat that has folded since, is
   * forgotten and deals nothing (the lead's B9315). The table's alone.
   */
  waitingSwap?: { seat: SeatName; since: number; hand: number; freeAt: number | null; dealt: number | null } | null;
}
/** See ThingsSlice.waitingDeal. */
export interface WaitingDeal {
  hands: Partial<Record<SeatName, Card[]>>;
  order: SeatName[];
  since: number;
}

/** A move the move reader has read and the game has not yet been given. */
export interface ReadMove {
  /** The tick the hand let go (or the knock landed). */
  sinceTick: number;
  /** The tick it commits on: sinceTick + game.commitSeconds in ticks, pushed later each tick anything about it changes. */
  commitTick: number;
  input: PlayerInput;
}
/** One of the player's hands as the hands system left it this tick. */
export interface HandState {
  tracked: boolean;
  wrist: Pose;
  pinch: number;
  curl: FiveFingers;
  /** The id of the thing held, or null. */
  holds: string | null;
  /** The grip in use: a name of config.hands.coreGrips or genericGrips, or null. */
  grip: string | null;
  /** 0 to 1: how far the fingers have blended into the grip. */
  gripBlend: number;
}
/** world.hands, owned by src/hands. */
export interface HandsSlice {
  left: HandState;
  right: HandState;
  head: Pose;
  /** Moves seen and still inside game.commitSeconds. */
  reading: ReadMove[];
  /** Moves that commit THIS tick, in order. Emptied at the start of the move reader's step. The game takes them the same tick. */
  moves: PlayerInput[];
  /** Presses read this tick (see Inputs.presses). Emptied each tick. */
  presses: string[];
  /**
   * For ONE tick, the side of an open hand that tapped the player's own lying cards and came up again while a check
   * would be legal (it is his turn with no bet to answer); null on every other tick. No move is sent for such a tap
   * (the lead's ruling B399, point 3): the words in the world read this to tell him to knock on the felt. Set to
   * null at the start of the hands' step, then filled.
   */
  cardsTapped: HandSide | null;
  /** True: a made-up player plays the player's moves (autopilot, and a take or preset that says so). Set by the engine before init. */
  autoplay: boolean;
  /** The hands' own working state (src/hands/state.ts): the real hands, their speed, where each held thing is, the watch, the reader's memory. Added by hands_builder, Dec 2, 2026. */
  more: HandsMore;
}

/** One man's pose and action state. world.men[name], owned by src/scenes/sal, vince, donnie. */
/**
 * The men whose built rows gate the game while `config.game.orderedRowsWhole` is true (the lead's ruling of
 * Dec 2, 2026, 3:38 PM MT): an action the game orders of one of them runs its built row whole. Only Sal has
 * rows. When Vince and Donnie get rows of their own, the same measure (seconds a hand, before and after) goes
 * to the manager before their names are written here (the manager's M78).
 */
export const ROWS_WHOLE_MEN: readonly ManName[] = ["Sal"];

/** One start of a man's, as `before` and `cutOf` name it: the action, its variant, the tick it began, and the line as it stood on that tick. */
export interface Before {
  action: string;
  variant: number;
  since: number;
  line: string | null;
  lineSince: number;
  /**
   * The ticks the action was given at its start: `actionUntil` less `actionSince` as they stood when the next
   * action began. A type alone: nothing in src/core writes it or reads it. It has one writer, the puppet's start
   * (src/scenes/sal/puppet/system.ts), by that file's rule `spanGiven`, which leaves the key out where the
   * ticks are not a finite number over 0; a test that writes the list a second time calls that rule and does not
   * write it again. Its readers are the drawer's two files (src/scenes/sal/built/man.ts and plan.ts): an ended
   * action is read back at the pace it was drawn at. Left out of a slice made by hand or of an old take: the
   * drawer reads the entry as it did before the key was. (B5516 (3); the note reworded by B5523 (5) and
   * B5599 (2)(d), Dec 9, 2026.)
   */
  span?: number;
}

/** One to eight round-ended segments of the seated torso, in room metres. Same order at both ticks. */
export interface DrawnTrunk {
  rods: { a: Vec3; b: Vec3; r: number }[];
}

export interface ManState {
  /** This step's drawn contact points in room metres. No point for an absent prop. */
  own?: { toothpick?: Vec3; chain?: Vec3; jacket?: Vec3 };
  /** Vince: knocked free, first free step to replace it, then in his mouth through the hand's recovery. */
  replacingPick?: {
    lost: number; since?: number; seated?: true;
    /** Outgoing finger reach, only while tucking an interrupted pick at his lapel. */
    lapelFrom?: { since: number; share: number };
  };
  /** A direction can wait behind a deal, wager or guard. Only the system starts its body clock.
   * cue identifies the performance, since its first free step. A finished row cannot start twice. */
  gesture?: { id: string; cue: number; until: number; since?: number; done?: boolean; event?: string; thing?: string; pat?: PatContact; fanCheck?: true; heatFan?: true };
  /** At most one pending touch per direction. Keep the receipt past recovery:
   * a queued line cannot call the hand back up. Saved along with the pose. */
  replies?: {
    seen: Record<string, number>;
    /** Previous stamps of the same reply, while its first words can still be queued. */
    previous?: { id: string; cue: number }[];
    waiting: { event: string; id: string; cue: number; until: number; thing?: string; pat?: PatContact }[];
    /** One unstarted direction can meet its own late words, never another hand or a later touch. */
    late?: { event: string; id: string; cue: number; hand: number; expired: boolean };
  };
  /** The last step of his temper, including the trip back to rest after contact.
   * Lives on the man so a seek never needs the drawer's previous frame. */
  counter?: (ShopReturn & { side: "L" | "R" }) | VinceKept;
  /** Contact is a shop event, often shorter than a puppet step. Keep the
   * release on the recorded man so his arm can finish without the prop. */
  catchMotion?: {
    id: string; kind: "dart" | "roll" | "throw"; side: "L" | "R"; since: number;
    release?: { at: Vec3; tick: number };
  };
  /** A free hand on a returning stray. Keep his ordinary aim underneath for the next simulation step. */
  handback?: {
    id: string; since: number; leaves: number; at: Vec3; share: number; player?: Vec3;
    rest?: { lookAt: string | null; lookPoint: Vec3; handR?: Vec3 };
  };
  /** Sal's own cigar, from the knock until his hand settles after replacing it. */
  replacingCigar?: { lost: number; from: Vec3; since?: number; seated?: true };
  /** Donnie's last drawn reach when a poker move took his hand away
   * from the loose quarters. This is a pose, not a receipt. */
  coinFrom?: { at: Vec3; share: number };
  /** Donnie's duck starts at a physical cue, even with a muted or queued line. */
  dip?: { id: "H1.06" | "G4.16" | "G4.18"; cue: number; since?: number };
  /** Donnie's silent showdown loss. Absent on old takes. A cut starts a return, never a second bend. */
  showdownLoss?: { since: number; short: boolean; left?: number };
  /** The action he is doing ("push a bet", "look at his cards", "idle", ...), its variant and the tick it began. */
  action: string;
  variant: number;
  actionSince: number;
  /** The tick the action ends, or null for one that holds. While tick < busyUntil he may not start a move of the game. */
  busyUntil: number | null;
  /** Sal is collecting or reading cards after making change or serving. The game counted from the order, not this reach. */
  cardOrderedAt?: number;
  /** Where he looks: a seat name, a thing id, "cards", "table" or null. */
  lookAt: string | null;
  /** The line he is saying (a row of script/lines.json) and the tick it began, or null. Copied from world.talk. */
  lineId: string | null;
  lineSince: number;
  /** Mood and temper as numbers the acting reads; tells showing now. */
  temper: number;
  tells: string[];
  // ---- added by the owner of world.men (src/scenes/sal/puppet), Dec 2, 2026. Additive. ----
  // A man's state changes only on a puppet step (clock.puppetStepHz), so that his pose, which is a
  // function of this state, the seed and the tick alone, changes only there.
  /** What the action is aimed at: seat names, counts. Plain strings and numbers. */
  args: (string | number)[];
  /** The tick the action ends. Always set; busyUntil is the same tick for an action of the game and null for idle business. */
  actionUntil: number;
  /**
   * Written only while `config.game.orderedRowsWhole` is true (absent while it is false, so nothing of today's
   * slice moves): the tick the action he is doing would end by the engine's own seconds. Where his built row
   * is longer, `actionUntil` and `busyUntil` are later than this, and a step that waits between the two waits
   * at the gate of the rows (src/game/system.ts counts those ticks).
   */
  engineUntil?: number;
  /** Where his hands and trunk were when the action began (two points in room space, then six angles): every action starts from there. */
  from: number[];
  /**
   * What his hands held when the action before was cut, and where each thing was then (room space). The thing
   * travels from there to its own place over this action's first move; it does not jump (the lead's ruling
   * B237). Empty when the action before ran whole and nothing was on its way.
   */
  carried: { what: string; hand: "L" | "R"; from: number[] }[];
  /** True when this action was started over one that had not run out (a cut): each hand's first move is then spread from the action's first tick, eased in and out. */
  cut: boolean;
  /**
   * The action that was cut, its variant and the tick it began; null when `cut` is false. With `actionSince`
   * (the cut's tick) it says how far the action before had run: a drawer that plays whole performances finds
   * the pose he was in from it and eases out of it, with no history of its own (B237).
   */
  cutOf: { action: string; variant: number; since: number; line: string | null; lineSince: number } | null;
  /**
   * The line as it stood on the first tick of the action he is doing: `lineId ?? lastLineId`, and `lineSince`.
   * Kept so that `cutOf.line` and `cutOf.lineSince` can say, after a cut, which line the cut action began with
   * (the built man names a line's act from them; asked by the scene's owner, Dec 2, 2026, 2:01 PM MT).
   */
  lineAtStart: string | null;
  lineSinceAtStart: number;
  /**
   * What he was doing before the action he is doing now, in `cutOf`'s shape, written at EVERY start (an idle's
   * too), cut or not; null until his first start. `actionSince` is the tick the one before ended or was left.
   * For a drawer whose own row is longer than the action, or whose idle rows move him: it eases out of the
   * row it was playing (asked by the scene's third owner, Dec 2, 2026, 2:19 PM MT). `idlePick` moves only when
   * an idle begins, so at the start that follows an idle it is still that idle's. An action that began and was
   * followed on one and the same tick was never drawn and is never named here. The stand-in does not read it.
   */
  before: Before | null;
  /**
   * The starts before the action he is doing now, newest first, each in `before`'s shape: `befores[0]` is
   * `before`. It holds a start for as long as the start over it began before its own mix was whole: the list
   * goes down from the newest until a start that had run 9 puppet steps or more (the stand-in's longest
   * eased move at a cut, `CUT_MOVE_MOST_SECONDS`) when the next one began (the newest: by `actionSince`),
   * which is kept, and there the chain ends; 16 starts at the most: the rule keeps the newest 16 starts,
   * lets the oldest go, and no step throws (`beforesAfterStart` of src/scenes/sal/puppet/system.ts, the
   * lead's B2622 (1); till Dec 7, 2026: every start under 9
   * puppet steps before `actionSince` and the one before those, always the head of this list). For a drawer that eases out of a row: when an action starts inside the ease of the start before,
   * it finds from this list the rows he was still easing out of, and keeps no history of its own (asked by
   * the scene's third owner, Dec 2, 2026, 2:45 PM MT). Written with `before`, on the same starts; empty
   * until his first start. The stand-in does not read it.
   */
  befores: Before[];
  /**
   * A cut sip, named until its walk home is over (the lead's rulings B2105, B2108 and B2111, Dec 6, 2026):
   * the sip that was cut, in `cutOf`'s shape, and `cutAt`, the tick of the start that cut it. `befores`
   * drops a start once a later one is 9 puppet steps old; the built man walks a cut sip's glass and cigar
   * home over more steps than that (39 at the longest), so the state names the sip for him and he keeps no
   * memory. OPTIONAL: written only on the slice of a man whose character asks for it (Sal's;
   * `HOMING_STEPS` of src/scenes/sal/puppet/character.ts, 40 puppet steps), and only from the first sip
   * of his that is cut; absent until then, and on every other man's slice always. Written at a start that
   * cuts a sip; kept at every start less than 40 puppet steps after that cut; null from the first start 40
   * or more after it. A second sip cut while the first walk home still runs takes the field, with its own
   * cut tick. `cut`, `cutOf`, `before` and `befores` are written as before. The stand-in does not read it.
   */
  homing?: (Before & { cutAt: number }) | null;
  /**
   * As `befores`, kept longer: every start whose `since` is less than 43 puppet steps (`BEFORES_LONG_STEPS`: the
   * 34 steps the built men's pace of the look's turn of the shoulders lasts after a change of action,
   * src/scenes/men/drawn.ts `shouldersBandAt`, and the 9 of `befores`) before `actionSince`, and the one before
   * those, where the chain ends; and on past that one for as long as `befores` goes (a chain of starts each
   * under 9 steps after the one under it that reaches back past the 43, a player's knocking: the lead's B2650
   * (2), tests/men.beforeshead), so it is never the shorter of the two. `befores` is its head, entry for entry. For a drawer that reads how a step of
   * the action BEFORE this one was drawn while that action's own pace was still on: every start `befores` held
   * when that action began is in this list on every such cut, and the drawer keeps no history of its own (the
   * lead's B2549 (3), Dec 7, 2026).
   * `befores` and its 9 steps are as they were: what reads `befores` reads the same list. Written with `before`,
   * on the same starts; empty until his first start. The stand-in does not read it.
   */
  beforesLong: Before[];
  /**
   * The idle's own draw (B237 (3)): a whole number from 0 to 720719, drawn on the puppet step each `idle`
   * begins, from the seeded stream `<unit>.idle` and no other. A drawer with idle performances of its own plays
   * row `idlePick % rows` from `actionSince`. The stand-in does not read it.
   */
  idlePick: number;
  /** His cards: "none", "down" (lying in front of him), "held" (in his hand) or "shown" (face up on the felt). */
  cards: string;
  /** The tick the line he is saying ends on. Copied from world.talk. */
  lineUntil: number;
  /** The point he looks at and the point he looked at before, room space; the tick the look changed; the tick it may wander again; how he turns (0 to 2). */
  lookPoint: Vec3;
  lookFromPoint: Vec3;
  /**
   * Where his eyes and his shoulders aimed when the look began (the faces' `lookFromNow`, src/faces/live.ts).
   * `lookFromPoint` is then where his head aimed. Null: a slice of the old kind, and the face starts the
   * three parts from `lookFromPoint`. Never [0, 0, 0] for "none": the face reads that as a point in the room.
   */
  lookFromEyes: Vec3 | null;
  lookFromShoulders: Vec3 | null;
  /**
   * Where the STAND-IN's own head aimed when the look began (`headPointNow` of puppet/pose.ts, read before the
   * new look is written). Read by the stand-in alone (pose.ts); the faces read the three above. The stand-in's
   * head turns in 3 to 6 puppet steps and the faces' head in 0.6 s, so one from-point cannot serve both
   * (CONTRACT.md, section L). Null: pose.ts starts from `lookFromPoint`.
   */
  lookFromStand: Vec3 | null;
  /**
   * The tick each word of `tells` was put on (CONTRACT.md section M): the tick the slice was written for,
   * as `actionSince` is. A word that is taken off loses its key. A word already showing keeps its tick.
   */
  tellSince: Record<string, number>;
  /**
   * The last showing of each tell word that was taken off (CONTRACT.md section M): `since` is the tick it was
   * put on (from `tellSince` before removal) and `until` is the puppet step it was taken off. Cleared when the
   * word is put on again. A stateless drawer reads it to ease out of a tell row taken off part way.
   */
  tellUntil: Record<string, { since: number; until: number }>;
  lookSince: number;
  lookUntil: number;
  lookVariant: number;
  /** The player's unbroken look at this man, and how many qualifying looks have ended
   * this night. Absent until he is actually watched. The face can read a single frame
   * of a take without running a timer, or inferring a stare from the last voice line. */
  watched?: { since: number | null; completed: number };
  /** A public move, showdown or lull witnessed while free. Only the face reads this
   * clock; a first interruption is final. No marker on earlier takes. */
  witness?: {
    id: "F1.07" | "F1.09" | "F1.36" | "F1.37" | "F1.38" | "F1.39" | "F1.40" | "F1.43" | "F1.46";
    since: number;
    cut?: number;
  };
  /** Visual only. A private witness sound may be dismissed before the
   * expression, or finish after it. Never extends the actual witness. */
  witnessRelease?: { id: NonNullable<ManState["witness"]>["id"]; since: number; until: number };
  /** One idle musical aside per hand, not one on every retry of the talk clock. */
  lastLullHand?: number;
  /** The variant used last for each action, so that none comes twice running. */
  lastVariant: Record<string, number>;
  /** The tick his next idle business may start. */
  nextBusinessAt: number;
  /** The player's head and two wrists as he saw them on his last puppet step (nine numbers, room space), and the tick he last saw one of them move, or null. */
  playerAt: number[];
  playerMovedAt: number | null;
  /**
   * Where the middle of his head, his mouth and his two hands are, room space: as of his last puppet step
   * while he acts, and as he settled while he only idles (his hands exact; his head within 0.1 m, his mouth
   * within 0.35 m as he turns his head: IDLE_PLACES_WITHIN_M in src/scenes/sal/puppet/system.ts).
   * Written by his own system for the folders that only need a place (captions, sound, the table); left
   * out by a stand-in man that has no body. The functions of src/scenes/sal/puppet/api.ts give them exactly.
   */
  head?: Vec3;
  mouth?: Vec3;
  handL?: Vec3;
  handR?: Vec3;
  /**
   * Where his head is DRAWN (the lead's B2923 (3) and B2948, Dec 7, 2026), room space, metres. `p`: the middle of
   * the box of the skin of the head the built man is drawn with on this tick (the neck's skirt left out). `q`: that
   * head's turn (x, y, z, w), laying its own axes (+z his forward, +y up, +x his left). `halfM`: the three half
   * sizes, along those axes, of the ellipsoid about `p` that stands within 20 mm of the drawn skin at the crown,
   * the temples, the brow and the nape (the skin's box's across and up; in z the skull's, the nose's tip left
   * outside), read once from the head's file. `radiusM`: the least of the three, for
   * a reader that wants a ball. `next` (the lead's B2972 (2)): `p` and `q` of the same sum asked for the tick
   * after, from this tick's state: a system that steps before the men (the hands, the table) reads on its step
   * to tick t the slice of tick t - 1, and `next` there is his head as it is drawn on tick t (but for a tick on
   * which a new action of his starts, which this tick's state cannot know); a system that steps after the men
   * (the shop) and a draw read `p` and `q`. NOT WRITTEN: summed the first time it is read after his step and kept
   * until his next (the lead's B3088 (2); src/scenes/sal/puppet/drawnhead.ts), by the system of a man who has such
   * a sum (Sal: src/scenes/sal/built/headdrawn.ts; tests/scene.sal.head-slice.test.ts says how near the drawn head
   * it stands). It is not among the row's listed fields, so the state's bytes and a take do not hold it; of a world
   * made from a take, Sal's is `headDrawnOf(world, config)` of that file.
   * `head` above stays the stand-in puppet's head, which is not where the built man's head is (a mean 185.7 mm off
   * over that row's ticks): what must touch, clear or hit his head reads this one. Left out by a man whose system
   * has no such sum. `mouth` (the lead's B3051), and `next.mouth` for the
   * tick after: his mouth as it is drawn, the place in his lips where the near end of his own thing (Sal's
   * cigar) sits, carried by the drawn head as a fixed point of it (the lips' ride as he speaks is not in it;
   * tests/scene.sal.mouth-drawn.test.ts). `mouth` above stays the stand-in's. Left out by a sum that gives none.
   * `cigar` (the lead's B3208 (2)): where his own thing is drawn. `atMouth`: it is drawn in his mouth; false while
   * it is drawn in his own hand or on its way back from it. `p`: its near end, room space, metres (`mouth` itself
   * while it is at his mouth). A reader that hears a hand at his mouth as a hold of it reads `atMouth` and `p`
   * (tests/scene.sal.cigar-drawn.test.ts). Left out by a sum that gives none.
   */
  headDrawn?: { p: Vec3; q: [number, number, number, number]; halfM: Vec3; radiusM: number; mouth?: Vec3; cigar?: { p: Vec3; atMouth: boolean }; next?: { p: Vec3; q: [number, number, number, number]; mouth?: Vec3 } };
  /**
   * Like headDrawn, derived lazily by the man's system, non-enumerable and absent from takes.
   * The table steps before the men: when stepping to t, it reads next (t) on the slice for t - 1.
   * Neither the prediction nor the slice itself is guaranteed, e.g. on a restored first tick.
   * A reader must keep its old collision fallback when there is no usable slice.
   */
  trunkDrawn?: DrawnTrunk & { next?: DrawnTrunk };
  /** What happened since the last puppet step and has not been answered yet. */
  inbox: { action?: string; args?: (string | number)[]; must?: boolean; look?: string; cards?: string; tellOn?: string; tellOff?: string; when?: "cards" }[];
  /** Actions of the game that came on the same puppet step as another of his (he tops up, then he calls): done one after the other. */
  queue: { action: string; args: (string | number)[]; ticks: number; cardOrderedAt?: number }[];
  /**
   * Actions of the game that wait for his own cards to land at his place (rulings B159 and B161: he looks
   * at his cards when he has them), each with the tick it began to wait. While one waits he is busy for
   * the game (`busyUntil` is kept one puppet step ahead), so no step of his comes before it.
   */
  awaits: { action: string; args: (string | number)[]; cards?: string; since: number }[];
  // ---- asked by the face player (src/faces/CONTRACT.md, section 10, point 6), Dec 2, 2026. Both optional. ----
  /** The tick he was last startled on: a thrown or dropped thing hit him. Null until it happens. The face player blinks on it. */
  startledAt?: number | null;
  /**
   * The ticks of the hits before that one that are no older than the gasp is long, each once, oldest first, at
   * most `HITS_KEPT_MOST` (src/faces/hit-window.ts; the lead's B8602 and B8611). Written by the men's step on a
   * hit, pruned there, never between hits. Absent until he is hit again inside that time, and after a night's start.
   */
  startledBefore?: number[];
  /** The line he said last (a row of script/lines.json), kept after it ends or is cut. Null until he has said one. */
  lastLineId?: string | null;
  /**
   * The row his FACE plays, with its first and last tick, written by the men's system alone (the lead's B2279 (2),
   * Dec 7, 2026): taken up on the tick his step first reads the play in the world's talk, between two puppet
   * steps too; `lineId`, `lineSince` and `lineUntil` stay his body's and keep the puppet step. The two differ on
   * the 1 to 3 ticks between that tick and his next puppet step and nowhere else. Read through
   * src/scenes/men/facerow.ts. Optional: a state without them is read as `lineId`, `lineSince`, `lineUntil`.
   */
  faceLineId?: string | null;
  faceLineSince?: number;
  faceLineUntil?: number;
}
export type MenSlice = Record<ManName, ManState>;

/**
 * world.room, owned by src/scenes/room. What each field means, and the functions that read it for other
 * folders (the lamp's place and light, the solids, the sound places, the views), is in src/scenes/room/index.ts.
 */
export interface RoomSlice {
  lamp: {
    /** What the last pull of the chain asked for. The light follows it over several ticks: read `level`. */
    on: boolean;
    /** The swing toward +x, in radians from hanging straight, and its speed in radians a second. */
    swing: number;
    swingSpeed: number;
    /** How many times the chain has been pulled this night. */
    pulls: number;
    /** The swing toward +z and its speed. */
    swingZ: number;
    swingZSpeed: number;
    /** 0 dark to 1 full: what the lamp's light group is multiplied by. Never jumps: it ramps after a pull. */
    level: number;
    /** The tick of the last pull; -1 before the first. */
    changedAt: number;
    /** The off edge of this pull pair, retained when the chain is pulled again. */
    darkSince?: number;
    /** The hand that has hold of the pull chain, the height of its wrist when it took hold, and how far it has drawn the chain down, in metres. */
    chainHeldBy: HandSide | null;
    chainGrabY: number;
    chainPull: number;
    /** False after a pull until the chain has risen back: one draw of the hand is one pull. */
    chainArmed: boolean;
    /** True while a hand or a thrown thing touches the shade. */
    touched: boolean;
  };
  fan: {
    on: boolean;
    /** The angle of the turn, radians, 0 up to 2 pi; and the speed in radians a second. */
    angle: number;
    speed: number;
    /** Whole ticks into the present turn, and whole turns made this night. */
    phase: number;
    turns: number;
  };
  beads: {
    /** The strands' swing through the opening (toward +z, into the room), radians, and its speed. */
    swing: number;
    swingSpeed: number;
    /** True while a thing is passing through them. */
    touched: boolean;
    /** The tick a draught next stirs them. */
    nextStirAt: number;
  };
  neon: {
    on: boolean;
    /** The tick its last stutter began. */
    flickerFrom: number;
    /** It stutters until this tick. */
    flickerUntil: number;
    /** 0 dark to 1 full: what the neon's light group is multiplied by. */
    level: number;
    /** The tick the next stutter is due. */
    nextFlickerAt: number;
  };
  /** The radio's piece (an id of config.music.radio) and the tick it began; null in the gap of static between two pieces. */
  radio: {
    pieceId: string | null;
    since: number;
  };
  /** What the radio plays next (the room's own; kept apart from `radio` so that `radio` stays as the contract first had it). */
  radioQueue: {
    /** The seeded order the pieces play in this time round, and which of them is playing or was last. */
    order: string[];
    index: number;
    /** Ticks into the piece's file at `since` (only the night's first piece starts part way through). */
    offsetTicks: number;
    /** The tick the piece ends, and the tick the next begins. */
    endsAt: number;
    nextAt: number;
  };
  /** Spills, soot and other marks, each a point and a size. */
  marks: { kind: string; at: Vec3; size: number; tick: number }[];
  /** Where the player's wrists were a tick ago, to tell how fast a hand strikes the lamp. */
  handsWas: Record<HandSide, Vec3>;
  /** Last tick each rate-limited interactive room sound fired, kept on world.room so copied worlds carry cooldown state. */
  soundLastAt?: Record<string, number>;
}

/** One line being said or just said. */
export interface SpokenLine {
  lineId: string;
  speaker: ManName;
  /** The event's time, not the delayed first word. Absent on older recordings. */
  setOffTick?: number;
  /** "line" has a caption; "sound" and "cue" have none. */
  what: "line" | "sound" | "cue";
  startTick: number;
  /** The tick it ends: from the voice file's length once it has one, else the silent length of kit/11, section 6. */
  endTick: number;
  /** Set when it was cut off, to the tick of the cut. */
  cutTick: number | null;
  momentId: string | null;
  /** Set when the talk started this line silent because its voice or face file was not loaded at start; absent when loaded (B2264). */
  notLoaded?: boolean;
}
/** world.talk, owned by src/talk. */
export interface TalkSlice {
  /** Lines that started THIS tick. Emptied each tick. */
  started: SpokenLine[];
  /** Lines being said now, at most one a man. */
  speaking: SpokenLine[];
  /** Lines the talk has answered with that start on a later tick. */
  coming: SpokenLine[];
  /** How many lines the night has had. */
  said: number;
  /** What the browser keeps between nights (kit/11, section 5), as it stands now. */
  memory: { nightsPlayed: number; lastNightBust: boolean; heard: string[] };
}

// ---- (e) the sound event log ----
/**
 * One row of the log that events() returns and `npm run mix` places. Any system adds rows with
 * addSound(world, row); nothing else writes world.sound.
 */
export interface SoundEvent {
  /** The tick it starts on (for "stop" and "set": the tick it takes effect). */
  tick: number;
  /** "play" starts a file. "stop" ends the one with the same key. "set" changes gain or place of the one with the same key. */
  action: "play" | "stop" | "set";
  /** A sound id of sound/sounds.json, a music piece id of the same file, or a line id of script/lines.json. */
  id: string;
  kind: "sound" | "line" | "music";
  /** Where it sounds, in room space, at this tick; null for a bed that has no place. */
  at: Vec3 | null;
  /** A named source that moves, so the mix can follow it: "Sal.mouth", "radio", "thing:<id>", "hand:left", "room"; or null. */
  source: string | null;
  /** 0 to 1, straight, before the mix's own levels (config.mix). */
  gain: number;
  /** Which kept take of the file to play, from 0; picked by the seed by whoever adds the row. */
  take: number;
  /** Playing speed, 1 as recorded. */
  rate: number;
  /** True: it loops until a "stop" with the same key. */
  loop: boolean;
  /** Names one playing sound so a later row can stop or set it. Null for a one-shot nobody touches again. */
  key: string | null;
  /** Ticks into the file to start from (the radio's place); ticks to fade in or out over. */
  offsetTicks: number;
  fadeTicks: number;
  /** True when the talk started this line silent (notLoaded at start): player passes it over via skip(row) without re-asking (B2264). */
  silent?: boolean;
  /**
   * On a spoken line's stop row only: the talk cut the line at the end of the word being said, so the row's tick is
   * a place in the line. A voice that was held for its file and runs behind the night is ended at that place in
   * its file (src/sound/player.ts). Absent on every other stop row: those end their voice on the row's tick.
   */
  atWord?: true;
}
/** world.sound, owned by src/sound. */
export interface SoundSlice {
  /** The whole night's rows, in tick order. */
  events: SoundEvent[];
}

/** Where a caption hangs in the room (src/ui/placer.ts): its middle, its turn, its size in metres. */
export interface CaptionPlace {
  p: Vec3;
  q: Quat;
  widthM: number;
  heightM: number;
  /** True when the speaker is out of view and the caption sits at the edge of view on his side. */
  atEdge: boolean;
  /** The tick it was hung on: it stays there, in the room, until it would leave the view or cover a face or the cards. */
  sinceTick: number;
}
export interface Caption {
  lineId: string;
  speaker: ManName;
  /** The words showing now (a long line shows in parts). Rows are parted by a line feed. */
  text: string;
  fromTick: number;
  toTick: number;
  /** Where it hangs (written by the real ui system); null or absent when the view has no free place for it this tick: then it is not drawn. */
  place?: CaptionPlace | null;
}
/** world.ui, owned by src/ui. */
export interface UiSlice {
  captionsOn: boolean;
  captions: Caption[];
  helpOpen: boolean;
  /** Last tick with the help button down. Continuous contact is one press. */
  helpPressedAt?: number;
  /** The name of the player's hand under the fan, shown while the help is open; null when not shown. */
  handName: string | null;
  /** Card identities read this deal, even when Help was closed or the fan is down again. */
  readCards?: { night: number; hand: number; ids: string[] };
  /** The shared viewing cone for placing the name once for both eyes, including on replay. */
  handField?: HeadsetField;
  watchUp: boolean;
  /** "page" before Sit down, "seated" in the night, "over" after it. */
  screen: "page" | "seated" | "over";
  /** The tick the help last opened or closed, so the card folds out and in on the game clock. */
  helpSince: number;
  /** Forearm fold hysteresis and animation origin, only while open or closing. */
  helpFold?: { foldedDown: boolean; foldSince: number };
  /** The press-and-hold item of the help card under a fingertip now and the tick the hold began; null when none. */
  hold: { item: "setSeat" | "leave"; fromTick: number } | null;
}

/** One spend emitted by the shop for the game's `spend` input (src/game/game.ts:1112; kit/13-SHOP.md:39-40). */
export interface ShopSpend {
  stacks: number;
  to: "house" | ManName;
  what: string;
  /** How many of his whole rolls are handed over as that money (a roll thrown at a man, B8263); `stacks` is their worth. */
  rolls?: number;
}
/**
 * A price the shop holds (the lead's ruling B1379, 1): taken by the house for a thing not yet handed over. `uid` is
 * the order's name, `item` the menu's id, `stacks` the price. The game gives these stacks back to the player's seat
 * itself when the night ends (src/game/game.ts, shopHolds).
 */
export interface ShopHeld {
  uid: string;
  item: string;
  stacks: number;
}

/**
 * The face of the house card as it is drawn. A drawing reads the world alone (a take holds nothing else), so
 * everything the card shows is here: the tab, the grid or one thing's big view, what is pointed at, and the
 * money that can be spent (what the prices are checked against).
 */
/**
 * The thing Sal is serving now (kit/13-SHOP.md, section 4): he takes the price, reaches under his side, slides it
 * across. The one active serve (the lead's ruling B357). The table's system reads it: nothing is on the felt while
 * he reaches under; at `sliding` the table makes the thing under the id `uid` and carries it to a clear place over
 * shop.slideAcrossSeconds. Sal's scene keys his arm on the same row.
 */
export interface ShopServe {
  /** The order's name, `bought.<n>`: the same in `orders` before and in `bought` after, and the id of the thing made. */
  uid: string;
  item: string;
  phase: "taking_payment" | "reaching_under" | "sliding";
  /** The tick the phase began. */
  since: number;
}
/** An order that waits for Sal: Buy was pressed at `tick` and he has not begun to serve it. */
export interface ShopOrder {
  uid: string;
  item: string;
  tick: number;
}
/** A thing bought tonight: its order's name, what it is and the tick its slide ended. */
export interface ShopBought {
  uid: string;
  item: string;
  tick: number;
}
/**
 * What a use of a bought thing makes (the loose quarters of a cracked roll, a print out of the camera, one
 * cracker pulled off the string). The shop names it for one tick; the table's system makes the things in
 * world.things on the next: `count` things of `kind` with the ids `<id>`, `<id>.2` ... `<id>.<count>`, at the
 * pose of the thing `from`. src/shop writes nothing in world.things.
 */
export interface ShopMade {
  /** A name unique in the night: `made.<n>`, n counting from 1. */
  id: string;
  /** A row of the table's list of kinds: `quarter`, `print` or `firecracker`. */
  kind: string;
  count: number;
  /** The id in world.things of the thing they come out of. */
  from: string;
}
/** The flare that burns, or whose smoke still hangs (kit/13-SHOP.md, section 5: "Red light and smoke fill the room"). */
export interface ShopFlare {
  /** The tick of the first state in which it burns. */
  since: number;
  /** The tick it goes out: burnt down after shop.flareBurnSeconds, or put out before. */
  until: number;
  /** The id in world.things of the flare that burns (its order's `uid`), or null when none was bought: the burning end is at that thing's pose. */
  thing: string | null;
}
/** What the shop's things have left on one man. Each is the tick it lasts until, or null when it is not on him.
 *  A man's unit draws it; the shop only says so (kit/13-SHOP.md, section 7: "No one is hurt"). */
export interface ShopManMarks {
  /** Frosted white by the extinguisher, for shop.frostThawSeconds. */
  frostUntil: number | null;
  /** Sooted by the fire ball, for shop.sootFadeSeconds. */
  sootUntil: number | null;
  /** Wet from a drink, for shop.dryOffSeconds. */
  wetUntil: number | null;
}
/** The men's hair tonight (kit/13-SHOP.md, section 5: the clippers and the tonic). It is whole again the next night. */
export interface ShopHair {
  salBald: boolean;
  salSidesCut: boolean;
  /** Pre-tonic grey, head-local X: 2 negative, 4 positive, 6 both.
   * A legacy cut without a mask takes both sides. */
  salSidesMask?: number;
  salNewHairCut: boolean;
  /** When cut: 1 centre, 2 negative and 4 positive scalp-local X, combined.
   * Omitted for whole hair and for the original centre-only cut. */
  salNewHairMask?: number;
  donnieMulletCut: boolean;
  /** Mullet thirds in head-local X: 2 negative, 1 centre, 4 positive.
   * A cut with no location is the legacy full mullet, not just the centre. */
  donnieMulletMask?: number;
  donnieMustacheWhole: boolean;
  vinceHairCut: boolean;
  /** Vince's rest-scalp X: 1 centre, 2 negative, 4 positive, combined.
   * Omitted when whole or when only the legacy centre has been cut. */
  vinceHairMask?: number;
}
/** A print the camera made: taken at `tick`, its picture is there from `developedAt`; `subject` is the man in the middle of the frame, or null. */
export interface ShopPrint {
  id: string;
  tick: number;
  developedAt: number;
  subject: ManName | null;
}
/** The extinguisher's blast: since the tick the handle was squeezed, until the tick it was let go (null while it is held). */
export interface ShopBlast {
  since: number;
  until: number | null;
}
export interface ShopCardFace {
  view: "grid" | "detail";
  category: string;
  selected: string | null;
  hovered: string | null;
  focus: "buy" | "back" | null;
  /** The player's money on the table that is not in the pot, less orders not yet paid for, in dollars. */
  dollars: number;
}

/** A fuse that caught: the remaining row of pops stays at the ignition pose, not on another order. */
export interface ShopBurningString {
  thing: string;
  since: number;
  count: number;
  at: Vec3;
  along: Vec3;
}

/** world.shop, owned by src/shop (Phase 6). */
export interface ShopSlice {
  burningStrings?: readonly ShopBurningString[];
  /** Extinguisher contact on a loose prop. Point and normal are local to the thing; until is exclusive. */
  propFrost?: { id: string; kind: string; at: Vec3; normal: Vec3; until: number }[];
  /** A separate flight receipt, created only at ignition in a confirmed grip. */
  heldImpact?: NonNullable<ShopSlice["mountedImpact"]> & { hand: HandSide };
  /** Mounted only. Each contact belongs to one segment; the table reads it on the next step. */
  mountedImpact?: {
    flight: ShopRocket;
    tick: number;
    hitIds: string[];
    pending: { home: MountedHome; velocity: Vec3 }[];
  };
  /** Individual things to remove on the table's next step, including the conditional subset below. */
  usedUp?: string[];
  /** Excess loose change only. A deliberate pickup by Donnie is never conditional cleanup. */
  retireQuarters?: string[];
  /** While rechecking cleanup, exclude these pending pickups from the loose count too. */
  reservedQuarters?: string[];
  coinReach?: CoinReach;
  coinCount?: CoinCount;
  coinsTaken?: CoinsTaken[];
  ballHeld?: BallHeld[];
  dartHeld?: DartHeld[];
  /** Dealer-locked jacket hits. Pending until hit + 1; then the ordinal of the matching
   * stamped Sal dart event for the men's next step. The shop drops it on that step. */
  salDartBounces?: { id: string; hit: number; ordinal?: number }[];
  /** A paid push owns Vince's throwing hand. Resolve this jacket hit next tick without removing the dart. */
  vinceDartBounces?: { id: string; hit: number }[];
  returns?: ShopReturn[];
  kept?: VinceKept[];
  taken?: string[];
  /** A physical answer to consume before the next free step. A null id means
   * Donnie was given something other than a peanut, so he supplies his own. */
  peanutReplies?: { man: "Donnie" | "Vince"; thing: string | null; tick: number }[];
  /** The accepted impact, not a nearby peanut. Carried to the men's next tick with thing_done. */
  peanutHit?: { thing: string; tick: number; count: 1 | 2 | 3 };
  /** One pulse per bang, absent the rest of the night. The table applies it on its next step. */
  jolt?: { p: Vec3; reachM: number; mps: number }[];
  /**
   * One reach toward Vince that he dodged or blocked on this step (kit/13-SHOP.md, section 6: "until the hand is
   * over he dodges or blocks every reach toward him"; the lead's B9181). `event` is the reach's own name of
   * script/shop_events.json and `tick` the tick the shop heard it. It is no event of the game: nothing is raised
   * for it, so the talk hears nothing and no sound is asked. Stands for this one step, absent the rest of the
   * night; Vince's scene reads it on its next step (src/scenes/men/dodge.ts).
   */
  vinceDodged?: { event: string; tick: number };
  /** The player's cigar, independent of Sal's: the table and the room read this same state. */
  cigar?: { thing: string; cut: boolean; lit: boolean; litTick: number | null; drawTick: number | null } | null;
  cardOpen: boolean;
  card: ShopCardFace;
  /** The things bought this night, in order: each with its order's name and the tick its slide ended. */
  bought: ShopBought[];
  /** The orders that wait for Sal, oldest first. With `serve` and `bought` a take holds every order of the night. */
  orders: ShopOrder[];
  /**
   * What the shop sends away THIS tick; the table takes the things away. Emptied every tick. Each is the `uid` of
   * an order (by the rule shop.maxLooseOfAKind, or a roll of quarters that was cracked: that one is also the `from`
   * of a `made` row of the same tick and leaves a hand too) or the `id` of a `made` row (a print no longer kept).
   */
  gone: string[];
  /** What a use made THIS tick, for the table to make in world.things on the next. Emptied every tick. */
  made: ShopMade[];
  /** Spends raised by the shop on this tick, consumed by src/game on the next tick. */
  spends: ShopSpend[];
  /**
   * B1379 (1). What the shop holds, written whole on every tick: the prices taken for things not yet handed over,
   * oldest first. Read by src/game on the next tick, before its step. Empty from the tick the shop sees the night's end.
   */
  held: ShopHeld[];
  /** Current temper step for each man, read by each man's scene to update world.men.<man>.temper (CONTRACT.md:18). */
  temper: Record<ManName, number>;
  /** Step two with the incident's own line. Match its cause, not the tick speech happens to start. */
  ownWarning?: Partial<Record<ManName, Readonly<{ event: string; tick: number }>>>;
  /** True while Vince is dodging/blocking every reach toward him for the rest of this hand (kit/13-SHOP.md:104). */
  vinceDodging: boolean;
  /** True while Donnie's tape is playing on the boombox (kit/13-SHOP.md:69). */
  boomboxPlaying: boolean;
  /** The cassette stays in the mechanism after Eject. Play reseats it. */
  tapeDoorOpen: boolean;
  /** Tick of the last actual hinge change, not the last key pressed. */
  tapeDoorMovedAtTick: number | null;
  /** How far open the door stood (0 to 1) on that tick: the swing drawn since starts there (src/shop/boomdoor.ts). */
  tapeDoorOpenAtMove: number;
  /** The one serve under way, or null. A bought thing is in `bought` from the tick its slide ends. */
  serve: ShopServe | null;
  /** The struck flare, kept until its smoke has cleared, or null. */
  flare: ShopFlare | null;
  /** What the things have left on each man: frost, soot, wet. */
  marks: Record<ManName, ShopManMarks>;
  /** The men's hair tonight. */
  hair: ShopHair;
  /** First shuffle after Sal grows his hair. His head answers the event, not the later words. */
  salHairTossAt?: number;
  /** A fire ball reached Sal's lit cigar at this tick. Absent after the pulse or any dousing. */
  salEmberAt?: number;
  /** True while the lighter's flame is up. */
  lighterLit: boolean;
  /** Which held lighter owns that flame, when known. Absent for a script with no hand flick. */
  lighterThing?: string;
  /** One hand-started clip.buzz. "since" is the absolute play tick, unchanged
   * across owner transfers. Absent for anonymous plays, stops and older takes. */
  clipperMotor?: { thing: string; since: number };
  /** The shared cutting loop can outlive the first blade's contact. The
   * motor may still be on that blade, so its owner is not the cut owner. */
  clipperCut?: { thing: string; man: ManName; since: number };
  /** The active nozzle, even when the first sound row is older than the effects log. */
  sprayStream?: { thing: string | null; since: number };
  /** Last time Sal found no stack to fine tonight. A silent look, not a debt. */
  salBareFeltAt?: number;
  /** The extinguisher's blast, kept three seconds past its end while the cloud clears, or null. */
  blast: ShopBlast | null;
  /** Physical horn(s) sharing the room's one blast loop. Absent in older takes and anonymous scripted blasts. */
  blastSources?: (ShopBlast & { thing: string })[];
  /** The tick of the camera's last flash tonight, or null. */
  flashTick: number | null;
  /** The tick of the last bang tonight (firecrackers, the bottle rocket), or null. */
  bangTick: number | null;
  /** The camera's prints that are kept, oldest first (at most shop.printsKept). */
  prints: ShopPrint[];
  /** B930 (2). The thing Sal takes off the table by hand, named by the shop (`thing`: its id in world.things; `since`: the tick it was named; Sal's hand touches at since + 48, the thing is away at since + 196), or null. */ takeOff: { thing: string; since: number } | null;
  /** B930 (3). The orders the guard dropped for want of room (`item`: the menu's id; `tick`: the tick it left the queue), kept while that thing's plate says TABLE'S FULL. */ full: { item: string; tick: number }[];
  /** B1537 (3). The orders that left the queue for want of dollars when Sal came to them (`item`: the menu's id; `tick`: the tick it left the queue), kept while that thing's plate says NO MONEY. */ short: { item: string; tick: number }[];
}

export interface World {
  version: typeof WORLD_VERSION;
  /** The tick the state is AT: the number of ticks stepped since the night's tick 0. */
  tick: number;
  seed: number;
  mode: Mode;
  preset: string;
  game: GameSlice;
  things: ThingsSlice;
  hands: HandsSlice;
  men: MenSlice;
  room: RoomSlice;
  talk: TalkSlice;
  sound: SoundSlice;
  ui: UiSlice;
  shop: ShopSlice;
}
export type SliceName = "game" | "things" | "hands" | "men" | "room" | "talk" | "sound" | "ui" | "shop";
export const SLICE_OWNER: Record<SliceName, string> = {
  game: "src/game",
  things: "src/scenes/table",
  hands: "src/hands",
  men: "src/scenes/sal, src/scenes/vince, src/scenes/donnie",
  room: "src/scenes/room",
  talk: "src/talk",
  sound: "src/sound",
  ui: "src/ui",
  shop: "src/shop",
};

// ---- (c) a system ----
/** The fixed order systems step in, every tick. A slot may hold several systems; inside a slot they step in the order they were registered. */
export const SYSTEM_ORDER = ["inputs", "hands", "things", "moves", "game", "men", "room", "shop", "talk", "sound", "ui"] as const;
export type SystemSlot = (typeof SYSTEM_ORDER)[number];

/** Everything a system is given besides the world and the inputs. Nothing else may be read: no wall clock, no Math.random, no storage. */
export interface Ctx {
  readonly config: ShowcaseConfig;
  /** The night's seeded streams. A system takes only streams named "<its own name>.<anything>". */
  readonly random: Random;
  /** The tick clock's numbers: tickHz, physicsSubsteps, puppetStepHz, captureFps, maxCatchUpTicks, faceStepHz. */
  readonly clock: ClockNumbers;
}

/** What draw() is told about the frame. */
export interface FrameInfo {
  /** The whole tick the world is at. */
  tick: number;
  /** 0 to 1: how far through the frame's open shutter this sample is. 0 when the tier has one sample. */
  shutter: number;
  /** The world one tick later, for things that move inside the shutter; null at the end of a take or in live play. */
  next: Readonly<World> | null;
  /** The frame of a capture (tick over ticks a frame), or -1 in live play. */
  frame: number;
  seed: number;
  tier: "rough" | "preview" | "film";
  /** "none", "standins", or another view of kit/04-LOOK.md, section 9. */
  diagnostic: string;
  captions: boolean;
  /**
   * The two wrists as they stood on the ticks before this one, the nearest first (tick - 1, tick - 2, ...), at most
   * WRISTS_BEFORE of them: read from the take in a capture, kept by the page as the night steps in live play; fewer
   * at a night's start, and left out where nobody keeps them. For drawing alone (the hands' sleeve is drawn on the
   * mean line of these ticks, ruling B866, 1): no step() reads it, so the world's state is the same with or without.
   */
  wristsBefore?: readonly WristsAt[];
  /** Room-space viewer for this live XR draw's listener only; never a tick or take input. */
  xrListenerHead?: Readonly<Pose>;
}

/** How many earlier ticks' wrists a drawn frame is told (FrameInfo.wristsBefore): with its own tick, eight. */
export const WRISTS_BEFORE = 7;
/** The two wrists as they stood at one tick. */
export interface WristsAt {
  left: Pose;
  right: Pose;
}

/**
 * Keeps the two wrists of the last WRISTS_BEFORE ticks as a night steps (the page in live play; nothing of it is in
 * the world). `note` is called with the world as it stands after each tick, and once at the start; `before` gives the
 * rows of the ticks just before the world's own, the nearest first, and stops at the first tick that was not noted
 * (a jump), so a frame at T is told the same whether the night was stepped all the way or only from T - 8.
 */
export const keepWrists = (keep: number = WRISTS_BEFORE): { note(world: Readonly<World>): void; before(world: Readonly<World>): WristsAt[] } => {
  const rows: { tick: number; at: WristsAt }[] = [];
  const copy = (p: Pose): Pose => ({ p: [p.p[0], p.p[1], p.p[2]], q: [p.q[0], p.q[1], p.q[2], p.q[3]] });
  return {
    note(world) {
      while (rows.length && rows[rows.length - 1]!.tick >= world.tick) rows.pop();
      rows.push({ tick: world.tick, at: { left: copy(world.hands.left.wrist), right: copy(world.hands.right.wrist) } });
      while (rows.length > keep + 1) rows.shift();
    },
    before(world) {
      const out: WristsAt[] = [];
      for (let i = rows.length - 1, want = world.tick - 1; i >= 0 && out.length < keep; i--) {
        const row = rows[i]!;
        if (row.tick > want) continue;
        if (row.tick < want) break;
        out.push(row.at);
        want--;
      }
      return out;
    },
  };
};

/** What build() is given. Three.js types are only named here, so this file loads in a test with no browser. */
export interface Stage {
  /** Add everything to this group; the engine owns the scene, the camera, the renderer and the grade. */
  readonly root: import("three").Group;
  readonly scene: import("three").Scene;
  readonly camera: import("three").PerspectiveCamera;
  readonly tier: "rough" | "preview" | "film";
  /** Marks an object and everything under it as the stand-in of a part (see src/core/parts.ts). */
  standIn(partId: string, object: import("three").Object3D): void;
}

export interface System {
  /** Unique: "hands", "things", "sal", "room", ... Also the first word of its random streams. */
  readonly name: string;
  readonly slot: SystemSlot;
  /** Fills its own slice of a fresh world. Called once a night, in the fixed order, before tick 0 is stepped. */
  init(world: World, ctx: Ctx): void;
  /**
   * Steps its slice by one tick: from the state at `tick` to the state at `tick + 1`, reading the inputs of `tick`.
   * It may read any slice, and writes only its own (and adds rows with addSound). No drawing here.
   */
  step(world: World, inputs: Inputs, tick: number, ctx: Ctx): void;
  /** Drawing, in a browser only. build() once after loading; draw() for each drawn sample, from the world alone. */
  build?(stage: Stage, ctx: Ctx): void | Promise<void>;
  draw?(world: Readonly<World>, frame: FrameInfo): void;
}

// ---- empty factories ----
const stillHand = (side: HandSide, tableY: number): HandState => ({
  tracked: true,
  wrist: { p: [side === "left" ? -0.18 : 0.18, tableY + 0.03, 0.42], q: noTurn() },
  pinch: 0,
  curl: [0, 0, 0, 0, 0],
  holds: null,
  grip: null,
  gripBlend: 0,
});
const stillMan = (): ManState => ({
  action: "idle",
  variant: 0,
  actionSince: 0,
  busyUntil: null,
  lookAt: null,
  lineId: null,
  lineSince: 0,
  temper: 0,
  tells: [],
  args: [],
  actionUntil: 0,
  from: [],
  carried: [],
  cut: false,
  cutOf: null,
  lineAtStart: null,
  lineSinceAtStart: 0,
  before: null,
  befores: [],
  beforesLong: [],
  idlePick: 0,
  cards: "none",
  lineUntil: 0,
  lookPoint: [0, 0, 0],
  lookFromPoint: [0, 0, 0],
  lookFromEyes: null,
  lookFromShoulders: null,
  lookFromStand: null,
  tellSince: {},
  tellUntil: {},
  lookSince: 0,
  lookUntil: 0,
  lookVariant: 0,
  lastVariant: {},
  nextBusinessAt: 0,
  playerAt: [],
  playerMovedAt: null,
  inbox: [],
  queue: [],
  awaits: [],
  startledAt: null,
  lastLineId: null,
  // His face's row (B2279 (2)): here from his first tick, so the keys of his slice stand in one order whenever a
  // row is first taken up (tests/men.test, the two texts with and without his places; tests/scene.sal.slice-keys).
  faceLineId: null,
  faceLineSince: 0,
  faceLineUntil: 0,
});

/** The head and hands at rest at the seat: what a source gives when nobody moves. */
export const stillInputs = (tick: number, c: ShowcaseConfig): Inputs => {
  const y = c.seat.tableHeightM;
  const hand = (side: HandSide): HandInput => {
    const h = stillHand(side, y);
    return { tracked: true, wrist: h.wrist, pinch: 0, curl: [0, 0, 0, 0, 0], joints: null };
  };
  return { tick, head: { p: [0, c.seat.eyeHeightM, c.seat.tableDiameterM / 2 + 0.3], q: noTurn() }, hands: { left: hand("left"), right: hand("right") }, presses: [] };
};

/** A world with every slice empty, at tick 0. Each system's init() then fills its own slice. */
export const emptyWorld = (c: ShowcaseConfig, seed: number, mode: Mode = "capture", preset = ""): World => {
  const y = c.seat.tableHeightM;
  return {
    version: WORLD_VERSION,
    tick: 0,
    seed,
    mode,
    preset,
    game: { started: false, view: null, pending: null, happenings: [], happeningsBefore: 0, waitingSince: 0, stepNumber: 0, over: false },
    things: { list: [], made: {}, happened: [], handWas: { left: { p: [-0.18, y + 0.03, 0.42], holds: null }, right: { p: [0.18, y + 0.03, 0.42], holds: null } }, waitingDeal: null },
    hands: { left: stillHand("left", y), right: stillHand("right", y), head: stillInputs(0, c).head, reading: [], moves: [], presses: [], cardsTapped: null, autoplay: false, more: emptyHandsMore(stillHand("left", y).wrist, stillHand("right", y).wrist) },
    men: { Donnie: stillMan(), Vince: stillMan(), Sal: stillMan() },
    room: {
      lamp: { on: true, swing: 0, swingSpeed: 0, pulls: 0, swingZ: 0, swingZSpeed: 0, level: 1, changedAt: -1, chainHeldBy: null, chainGrabY: 0, chainPull: 0, chainArmed: true, touched: false },
      fan: { on: true, angle: 0, speed: 0, phase: 0, turns: 0 },
      beads: { swing: 0, swingSpeed: 0, touched: false, nextStirAt: 0 },
      neon: { on: true, flickerFrom: 0, flickerUntil: 0, level: 1, nextFlickerAt: 0 },
      radio: { pieceId: null, since: 0 },
      radioQueue: { order: [], index: -1, offsetTicks: 0, endsAt: 0, nextAt: 0 },
      marks: [],
      handsWas: { left: [...stillHand("left", y).wrist.p], right: [...stillHand("right", y).wrist.p] },
      soundLastAt: {},
    },
    talk: { started: [], speaking: [], coming: [], said: 0, memory: { nightsPlayed: 0, lastNightBust: false, heard: [] } },
    sound: { events: [] },
    ui: { captionsOn: c.captions.on, captions: [], helpOpen: false, handName: null, watchUp: false, screen: "page", helpSince: 0, hold: null },
    shop: {
      cardOpen: false,
      card: { view: "grid", category: String(c.shop.categories[0] ?? ""), selected: null, hovered: null, focus: null, dollars: 0 },
      bought: [],
      orders: [],
      gone: [],
      made: [],
      spends: [],
      held: [],
      temper: { Sal: 0, Vince: 0, Donnie: 0 },
      vinceDodging: false,
      boomboxPlaying: false,
      tapeDoorOpen: false,
      tapeDoorMovedAtTick: null,
      tapeDoorOpenAtMove: 0,
      serve: null,
      flare: null,
      marks: {
        Sal: { frostUntil: null, sootUntil: null, wetUntil: null },
        Vince: { frostUntil: null, sootUntil: null, wetUntil: null },
        Donnie: { frostUntil: null, sootUntil: null, wetUntil: null },
      },
      hair: { salBald: true, salSidesCut: false, salNewHairCut: false, donnieMulletCut: false, donnieMustacheWhole: true, vinceHairCut: false },
      lighterLit: false,
      blast: null,
      flashTick: null,
      bangTick: null,
      prints: [],
      takeOff: null,
      full: [],
      short: [],
    },
  };
};

/** The only way a row gets into the sound log. Fills what is left out with the plain values. */
export const addSound = (
  world: World,
  row: Pick<SoundEvent, "id"> & Partial<Omit<SoundEvent, "id" | "tick">>,
): SoundEvent => {
  const event: SoundEvent = {
    tick: world.tick,
    action: row.action ?? "play",
    id: row.id,
    kind: row.kind ?? "sound",
    at: row.at ?? null,
    source: row.source ?? null,
    gain: row.gain ?? 1,
    take: row.take ?? 0,
    rate: row.rate ?? 1,
    loop: row.loop ?? false,
    key: row.key ?? null,
    offsetTicks: row.offsetTicks ?? 0,
    fadeTicks: row.fadeTicks ?? 0,
    ...(row.silent ? { silent: true } : {}),
    ...(row.atWord ? { atWord: true } : {}),
  };
  world.sound.events.push(event);
  return event;
};

// ---- (g) the page ----
/** What src/main.ts gives src/ui (src/ui/index.ts exports `mountPage(page: Page): void`; main calls it once). */
export interface Page {
  readonly mode: Mode;
  /** Parsed address flag. Standalone page callers may omit it. */
  readonly stats?: boolean;
  /** Resolves when everything the first frame needs is loaded. */
  readonly ready: Promise<unknown>;
  /** Resolves when the button's share of both sound and face files is in (B2250 (3)). */
  readonly buttonReady?: Promise<unknown>;
  /** True when this browser can start a headset session. */
  canHeadset(): Promise<boolean>;
  /**
   * "Sit down" was pressed. Draws the night's seed (unless the address named one), reads the memory of
   * earlier nights, starts the night at tick 0 and the loop, and, if `headset` is true, asks for the session.
   * Resolves with the seed once the first tick has been stepped. Must be called from the press itself.
   */
  sitDown(options?: { headset?: boolean }): Promise<{ seed: number; nightNumber: number; sessionRefused?: boolean }>;
  /** The night is over or the player left: back to the page. */
  standUp(): void;
  /** The farewell is over and the live room has finished dimming. */
  readyForLobby?(): boolean;
  /**
   * The engine tells the page that a headset session has ended: by the headset's own button, because the
   * browser took it away, or because the night ended in it. The player has stood up and the ticks have
   * stopped; the page goes back to its state before "seated", with "Sit down" usable again. A page's own
   * frames do not run while a session draws, so the page cannot see this by itself.
   */
  onSessionEnd(listener: () => void): void;
  /** The world now. For reading; the ui writes only world.ui, in its own system. */
  world(): Readonly<World>;
}

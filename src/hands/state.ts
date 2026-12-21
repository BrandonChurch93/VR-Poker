// What the hands keep in their own slice of the world besides the contract's fields (src/core/world.ts,
// HandsSlice.more). Plain data only: a take writes it down and state() returns it.
import type { HandSide, Pose, Quat, Vec3, FiveFingers } from "../core/world";

/** One hand's own working state. */
/** The parts of a man a hand can be held back by. `hair` is the crown of his head, whether or not hair grows on it. */
export type ManPart = "head" | "hair" | "face" | "shoulder" | "chest" | "arm" | "hand";
/** One row of a hand held back by a man (HandMore.blockedBy). */
export interface HeldBackBy {
  man: "Sal" | "Vince" | "Donnie";
  part: ManPart;
  /** The speed of the wrist the source gave, metres a second, over the tick that ended here (the clay wrist is the one held back). */
  speed: number;
  /** "fist": the last three fingers closed and the index curled in with them, as the source gave them; "open": any other hand. */
  hand: "fist" | "open";
}

export interface HandMore {
  /** The real hand as the source gave it this tick. The clay hand (world.hands.<side>.wrist) is solid and may lag it. */
  real: Pose;
  /** The real hand's speed at its grip point, metres a second, and turning speed, radians a second: what a thrown thing leaves with. */
  v: Vec3;
  w: Vec3;
  /** Where the held thing is this tick, as the grip holds it, room space; null with an empty hand. The table puts the thing there. */
  thing: Pose | null;
  /** The thing's place in the hand's frame now, and where it was at the moment of the grab: it moves from there into the grip. */
  thingInHand: Pose | null;
  /** Only a mouse pickup can opt into turning the handle into the fist. */
  thingFrom: (Pose & { clipperHandle?: true }) | null;
  /** Wrist at the desktop take. Discarded once the band has turned into the carry, not rearmed on set-down. */
  stackPickup?: { start: Vec3; liftedAt?: number };
  /** This hold began on the felt with a flat thing: two stages. */
  twoStage: boolean;
  /**
   * 0 to 1: how far the thumb has gone over into its hold round a thing that lies across the palm (skeleton.ts,
   * HAND.thumbAround). Not 0 only while a whole-hand core grip holds its thing; whoever draws the hand passes it on.
   */
  around?: number;
  /** This hold is a whole-hand core grip (grips.ts, wrapGrip): the thing was taken with its own axis across the palm. */
  wrapped?: boolean;
  /** This hold was given from the hand's waiting place to a thing past the reach (reach.ts, STROKE_BACK): the thing comes into the grip in the stroke's ticks. Absent on every other hold. */
  byStroke?: boolean;
  /**
   * The thing this hand asked back by the table's slide (port.slideBack; the lead's B1366, 3): its id, the tick its
   * way ends, and where it then lies [x, z]. The hold is not given before that tick. Absent before any.
   */
  slide?: { id: string; until: number; ends: [number, number]; arrives: boolean };
  /**
   * THE PLACE THE HAND NAMES FOR THE THING IT LETS GO (the lead's B1908, 2 and B1909): the thing's id, the place across
   * the felt [x, z] the source named on its input (HandInput.sentTo) and the tick of the let-go. Here on that one
   * tick only; the table reads it at the release. Absent on every other tick and for a let-go with no place named.
   */
  sentTo?: { id: string; at: [number, number]; tick: number };
  /** A level hold let go (system.ts, the fingers leave a level hold): the fingers' curls and the pinch it was held with, and the tick of the let-go. */
  openFrom?: { curl: FiveFingers; pinch: number; at: number };
  /** The thing in the hand is held in a level hold of its own (grips.ts, flatGripOf). */
  levelHeld?: boolean;
  /** Progress along the direct desktop key lift only. */
  keyLift?: number;
  /** The fingers' curls at the tick the stroke in reverse gave the hold: they close from these as the thing comes (the lead's B1366, 4). */
  curlFrom?: FiveFingers;
  /** The tick the fingers last closed (a pinch or a fist began), -1 before any. */
  closedAt: number;
  /** 0 empty or settled into the grip; 1 the first stage of a flat thing (fingertips slide it up off the felt); 2 closing into the grip. */
  stage: 0 | 1 | 2;
  /** The tick the present stage began, the tick of the last grab and of the last letting go (-1 before any). */
  stageSince: number;
  grabbedAt: number;
  letGoAt: number;
  /** The thing let go last, for the reader. */
  lastHeld: string | null;
  /** True while the clay hand is held back by the table, a wall or a man. */
  blocked: boolean;
  /**
   * BY WHOM (the lead's B2816, 2): on every tick the clay hand is held back by a man, which man and where on him,
   * how fast the wrist came and whether the hand was a fist. Null on every other tick (not held back, or held back
   * by the table, the rail or a wall). See `heldBackBy` in system.ts for how the part is read.
   */
  blockedBy: HeldBackBy | null;
  /** How far the clay hand is from the real one, metres. */
  lag: number;
  /** Closing the gap left by missing samples, not the lag from an ordinary collision. */
  recovering?: true;
  /** Residual horizontal wrist offset from letting go of a glass. */
  glassLag?: true;
  /** This step only recovered a wrist position, not a real sweep across the table. */
  recoveryStep?: true;
  /** Tracking returned closed or the close was refused. Only a real open rearms it. */
  awaitingOpen?: true;
  /** The fingers were closed the tick before (so a grab needs a fresh close, not a hand that arrives closed). */
  wasClosed: boolean;
  /** The lowest point of the real hand above the felt the tick before, metres (for the knock). */
  heightBefore: number;
  /** The tick of this hand's last knock, -1 before any. */
  knockAt: number;
  /**
   * The tick of a strike on bare felt or rail whose knock move waits for the hand to come up again (-1: none waits).
   * The move goes out on the tick the tracked hand is `tuning.tapLiftM` above the surface it struck, if that is
   * within `tuning.tapLiftSeconds` and the hand has done nothing else in between (system.ts).
   */
  tapAt: number;
  /**
   * The hand's last strike on the felt, for measures and tests: its tick, whether the hand was a fist, the height of
   * the surface it struck (felt or rail), the thing it landed on (null: bare), what became of the move, and the tick
   * of the lift when it was sent. `cards` is where his lying cards were at the strike, kept only while the move waits.
   */
  strike: {
    tick: number;
    /** Preserve the originating keyboard decision until the hand lifts. */
    keyboardKnockStep?: number;
    fist: boolean;
    surfaceY: number;
    on: string | null;
    move: "waits" | "sent" | "on a thing" | "took a thing" | "closed after" | "touched a card" | "slid a card" | "stayed down" | "hand lost" | "visibility blocked";
    liftTick: number;
    cards: { id: string; x: number; z: number }[];
  } | null;
  /**
   * An open hand's tap on the player's own lying cards that waits for the hand to come up again (null: none waits):
   * the tick of the strike, the height of the surface, and where his lying cards were then. When the tracked hand is
   * `tuning.tapLiftM` above that surface within `tuning.tapLiftSeconds`, having closed on nothing, taken nothing and
   * moved no card more than `tuning.tapSlidM`, `world.hands.cardsTapped` names this hand for one tick if a check
   * would be legal. It never sends a move (system.ts).
   */
  cardsTap: { tick: number; surfaceY: number; cards: { id: string; x: number; z: number }[] } | null;
  /** What the last whole step of this hand was given (the wrist is `real`): and whether that step left the hand exactly as it found it (`settled`). A tick that gives a settled, empty hand the same again changes nothing and is skipped. */
  seen?: {
    pinch: number; curl: FiveFingers; holds?: string | null;
    /** Port solids and settled dice invalidate separately. No dice: omit the key; zero is a valid sum. */
    solids: number; dice?: number;
    settled: boolean; playByJoints?: boolean;
  };
  /**
   * THE LAMP'S CHAIN IN THIS HAND (system.ts): the pull it has (TablePort.pulls, by id), the hand's turn as it holds
   * the handle upright in the grip, the real wrist's height and the handle's as it took it, the tick it took it and
   * the curls it then showed. Left out: it has none.
   */
  chain?: { id: string; q: Quat; realY: number; restY: number; since: number; from: FiveFingers };
  /**
   * THE WRIST AS IT IS DRAWN while it is on its way to the wrist of the hand's own row (system.ts, the drawn wrist):
   * where it is drawn on this tick, and the tick it set out. Left out: the hand is drawn at its own wrist.
   */
  shown?: { p: Vec3; q: Quat; since: number };
}
/** The watch on the left wrist and its help. */
export interface WatchMore {
  /** The left wrist is raised and turned to the face. */
  up: boolean;
  /** What a fingertip of the other hand rests on now: "watch", "seat", "leave" or null; and since which tick. */
  touching: string | null;
  touchingSince: number;
  /** A lost watch contact cannot count again until the tracked fingertip leaves the controls. */
  waitForClear?: boolean;
  /** Last measured right index, only while both it and the drawn finger were clear of the raised watch during recovery. */
  clearIndex?: Vec3;
  /** The drawn tip paired with clearIndex just off Leave, or a fresh tracked hold in progress. */
  returnLeave?: Vec3 | "holding";
  /** A held item has already been given for this touch. */
  given: boolean;
  /** The tick of the last accepted watch.help tap (-1 before any), for tap debounce. */
  helpAt?: number;
  /** Whether the help was open at the watch's last whole step. */
  helpOpen?: boolean;
}
/** What the move reader remembers between ticks. */
export interface ReaderMore {
  /** Stack units of the player's past the line that the game has already been told of. */
  toldStacks: number;
  /** Already told but not lying settled this tick. Not a withdrawal while money is busy. */
  unsettledStacks?: number;
  /** Card ids past the line, and the keys, already told. */
  toldCards: string[];
  toldKeys: boolean;
  /** Who is choosing, or a drop made during an offer. An expired drop cannot answer a later offer. */
  keysGesture?: HandSide | "released" | "expired";
  /** The cards that lay past the line when the game refused them ("" when none): they are not told again until what lies there changes; then all of it is told. */
  refusedCards: string;
  /** What lay past the line the tick before, as one string per kind: any change starts the commit wait again. */
  seenStacks: string;
  seenCards: string;
  seenKeys: boolean;
  stacksSince: number;
  cardsSince: number;
  /** Loose draw choices released by this XR hand while its peer held the fan. */
  drawRelease?: { step: number; ids: string[]; side: HandSide; interrupted: boolean };
  keysSince: number;
  /** The fan faces the men, or the cards lie face up, since this tick; -1 when not. And whether it was given. */
  showSince: number;
  showGiven: boolean;
  /** A refused show consumes the current gesture only, not the entire showdown. */
  showRefused: boolean;
  /** Only an explicit keyboard reveal asks the table to lay down a held fan on our behalf. */
  shortcutShowTick?: number;
  /** A desktop fold, not the release of an individual card or a draw. */
  shortcutFoldTick?: number;
  /** Only a payment waiting on the dealer's incoming change, for this one priced prompt. */
  afterChange?: { press: string; stacks: number; call: number; bank: number };
  /** UI only, this tick: a priced A blocked by cash, never a move or queued key. */
  blockedPayment?: "held" | "moving";
  /** The tick the reader actually issued a delayed payment. The original keydown is not repeated. */
  shortcutPaymentTick?: number;
  /** The last tick a hand of his held a card of his; -1 when none has. */
  cardsHeldTick: number;
  /** Since which tick all his cards are face up with none in a hand (-1 when not), and whether a hand of his turned them: one held them within the commit time before. Cards the table turned for the game are no show of his. */
  upSince: number;
  upByHand: boolean;
  /** For each man: since which tick the faces of the held cards are turned to him (-1 when not), and whether it was given. */
  seenBySince: Record<string, number>;
  seenByGiven: Record<string, boolean>;
}
export interface HandsMore {
  left: HandMore;
  right: HandMore;
  watch: WatchMore;
  reader: ReaderMore;
  /** Places a source named (HandInput.sentTo) on a tick on which that hand let nothing go: dropped, and counted here. Absent until the first. */
  sentToDropped?: number;
  /**
   * True on a tick whose hands a real body gave (a headset's joints or a controller's grip: ./reach.ts, isBodied), so
   * the drawn shoulders stand under world.hands.head (built.ts, headLean). Absent on every other tick.
   */
  bodyWithHead?: true;
  /** Only the break tick: the next desktop sample should ease back from this head. */
  xrHandoverAt?: number;
  /** Strikes on the felt that landed THIS tick, for the table's event and the sound. Emptied each tick. */
  knocks: { side: HandSide; at: Vec3; speed: number }[];
  /**
   * The knocks that are the player's move (src/core/CONTRACT.md, the move reader), told THIS tick: the tick the hand
   * came up again from a strike on bare felt or rail. `struckAt` is the tick of the strike. Emptied each tick.
   */
  knockMoves: { side: HandSide; struckAt: number }[];
}

const hand = (wrist: Pose): HandMore => ({
  real: { p: [wrist.p[0], wrist.p[1], wrist.p[2]], q: [wrist.q[0], wrist.q[1], wrist.q[2], wrist.q[3]] },
  v: [0, 0, 0],
  w: [0, 0, 0],
  thing: null,
  thingInHand: null,
  thingFrom: null,
  twoStage: false,
  closedAt: -1,
  stage: 0,
  stageSince: 0,
  grabbedAt: -1,
  letGoAt: -1,
  lastHeld: null,
  blocked: false,
  blockedBy: null,
  lag: 0,
  wasClosed: false,
  heightBefore: 1,
  knockAt: -1,
  tapAt: -1,
  cardsTap: null,
  strike: null,
});
export const emptyReader = (): ReaderMore => ({
  toldStacks: 0,
  toldCards: [],
  toldKeys: false,
  refusedCards: "",
  seenStacks: "",
  seenCards: "",
  seenKeys: false,
  stacksSince: -1,
  cardsSince: -1,
  keysSince: -1,
  showSince: -1,
  showGiven: false,
  showRefused: false,
  cardsHeldTick: -1,
  upSince: -1,
  upByHand: false,
  seenBySince: { Donnie: -1, Vince: -1, Sal: -1 },
  seenByGiven: { Donnie: false, Vince: false, Sal: false },
});
export const emptyHandsMore = (left: Pose, right: Pose): HandsMore => ({
  left: hand(left),
  right: hand(right),
  watch: { up: false, touching: null, touchingSince: 0, given: false, helpAt: -1 },
  reader: emptyReader(),
  knocks: [],
  knockMoves: [],
});

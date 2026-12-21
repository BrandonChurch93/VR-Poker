// Mouse hands at a desktop (kit/05-ARCHITECTURE.md, Modes): the mouse aims a hand at what it points
// to, a press grabs, moving carries the thing over the table, the wheel lifts and tilts, a release
// puts down or throws; keys switch hands, knock and bring the watch up; dragging on empty space
// looks around from the seat. The keys are data: ../mouse-keys.json, the same file the page's How to
// play imports.
//
// Events are given with the tick they belong to and stepped by tick, so the same events give the
// same poses (kit/05, Determinism). The source makes poses only; what is held, where a thing goes
// and what move was made are decided by the hands system and the move reader, as for any source.
import type { ShowcaseConfig } from "../../core/config";
import type { FiveFingers, HandInput, HandSide, Inputs, InputSource, Pose, Quat, Vec3, World } from "../../core/world";
import { places as roomPlaces, shell as roomShell } from "../../scenes/room/layout";
import { bareSpotNear } from "../bare";
import { offOutline, outlineOf, outlinesMeet, stackLift, supportsStack } from "../felt-outline";
import { READ_CARD_HOLDS, carriedAt, chainGripFor, facesOut, gripFor, heldAs, highRollSeat, isAimed, isBrought, isFlatCore, workedBy } from "../grips";
import keys from "../mouse-keys.json";
import { add, clamp, clamp01, cross, dist, dot, len, lerp, lerp3, norm, qAngle, qAxis, qConj, qMul, qNorm, qSlerp, rot, scale, sub, tidy, tidy3, tidyQ } from "../math";
import { CURLS, USE, carryPose, closedFor, goesToMouth, graspPose, knockPose, lookPose, mouthPose, pourPose, authoredPressPose, pullPose as pullCardPose, reachTurn, readPaperPose, restPose, showPose, watchPose, wristFor, type HandPose } from "../poses";
import type { TablePort, ThingShape, Upright } from "../port";
import { exposedPrint } from "../print-pile";
import { BODY, BOUND, STROKE_BACK } from "../reach";
import { HAND, handPoints, jointsOf, palmPointLocal, pinchPointLocal, qFacing } from "../skeleton";
import { SLEEVE, elbowFor, shoulderOf } from "../sleeve";
import { BOOM_KEYS } from "../../shop/boomkeys";
import { deliveredDeck } from "../../shop/decks";
import { handsTuning as T } from "../tuning";
import { WATCH_SEAT, watchButton } from "../watch-seat";
import { helpOnWrist, helpSheetAt } from "../../ui/help";

export const mouseKeys = keys;
/**
 * How far outside a card of the lying row a press still takes the row, metres. 1 cm: a little more than the
 * 5.5 mm by which the point the hand closes on (the port's fan shape) lies in front of the cards' near edge,
 * so a press on that point takes the row as it always did, and far less than the 3 cm at which it must not.
 */
export const ROW_RIM_M = 0.01;
export type MouseDo = "switch" | "knock" | "turn" | "lift" | "lower" | "tip" | "lean" | "watch" | "help" | "seat" | "leave";
export type MouseEvent =
  /** The pointer, -1 to 1 across the picture and -1 (bottom) to 1 (top). */
  | { type: "move"; x: number; y: number; padPath?: readonly { x: number; y: number }[] }
  | { type: "down"; shift?: boolean }
  | { type: "up" }
  /** Pointer lost, not released: no throw, lay-down or play. */
  | { type: "cancel" }
  | { type: "wheel"; dy: number; shift?: boolean }
  /** `focused`: a control of the page (a button, a link, a field) has the keyboard's focus; the key is the page's then. */
  | { type: "key"; code: string; down: boolean; focused?: boolean; shift?: boolean };

/**
 * Whether the mouse hands take a key going down: only a key of mouse-keys.json, only while the player is
 * seated, and never while a control of the page has the focus (Tab moves the focus and
 * Space presses the focused control there). The page asks this before it stops the key's own doing.
 */
export const mouseTakesKey = (world: Readonly<World>, code: string, focused: boolean): boolean => {
  if (focused) return false;
  const action = doOf(code);
  if (world.ui.screen === "seated") return action !== null;
  // The page gates the event on a completed desktop sit. Only the watch
  // can start before the first simulation step writes the seated UI state.
  return world.mode === "live" && world.tick === 0 && world.ui.screen === "page" && world.game.started &&
    !world.game.over && (action === "watch" || action === "help");
};

interface Phase {
  to?: HandPose;
  ticks: number;
  /** Carried by the final phase so replacing the gesture drops its stamp. */
  keyboardKnockStep?: number;
  holds?: string | null;
  quarterFist?: string;
  intoFan?: string;
  /** The card is seated: a new pinch can redirect this return of the fan. */
  fanHome?: boolean;
  /** A flat fan re-press can redirect the empty wrist before its fingers finish opening. */
  opening?: { pinch: number; curl: FiveFingers; elapsed: number; ticks: number };
  ease?: "in" | "out" | "both";
  lift?: number;
  /** What the hand is doing once this phase is over. */
  then?: Mode;
  /** Last phase of a normal put-down, naming the only grip W may wait out. */
  putDownEnd?: string;
  /** Start of the dial tap, stamped only on its two withdrawal phases. */
  dialReturnFrom?: number;
  /** Support a displaced opener through the empty hand's rise and withdrawal. */
  openerLean?: Vec3;
  /** The rest of a roll's reach, only on the way across. */
  rollLean?: Vec3;
  /** Keep room for the card hand until it has withdrawn, even after the fan splits into five. */
  showFan?: boolean;
  floorPlace?: Vec3;
  /** Cross the rim before descending beside the front corner of the seat. */
  outsideFirst?: boolean;
  /** Horizontal progress on an empty-hand approach, only if the descent needs a head start. */
  acrossEase?: number[];
  /** The held thing's middle in the hand's own frame. Where given, the phase turns the hand ABOUT that point: the point goes the straight way from where it is to where `to` has it, and the wrist goes around it. Set by the floor return's turn alone (putDown). */
  about?: Vec3;
  /** A canceled reach stops above this label. Only a fresh matching key may press it. */
  aboveWatch?: "seat" | "leave";
  /** The hand closes here naming no thing (a peanut out of the bowl). */
  nut?: boolean;
  /** Once this phase is over the hand takes the cigar the table made beside the box (CIGAR_OUT). */
  cigar?: boolean;
  /** Last phase of a finger tap on the house card. */
  tap?: boolean;
  /** Only on the inbound leg of a tap, before the fingertip settles on the print. */
  cardTarget?: string;
  /** Empty-hand reach: stays on the moving shoulder, including when E is released. */
  bare?: boolean;
  /** A deliberate empty-hand close, not a pickup. */
  gripReach?: true;
  /** Once this phase is over the hand throws what it holds: a stroke of this step a tick (THROW). */
  throws?: Vec3;
  /** A phase of an Eject press (`eject`): how many of its phases back the pressing hand keeps if the press is called off here; 0 on its way back. */
  eject?: number;
}
type Mode = "free" | "reach" | "carry" | "latched" | "watch" | "press";
/** The four turns of a held thing: face down, facing you, facing the men, face up. */
export const TURNS = ["down", "you", "men", "up"] as const;
interface Hand extends HandPose {
  /** Empty return from the last tracked pose, until settled or given a gesture. */
  fromXR?: true;
  /** Switched away from after contact: finish the lift, then hold; no release on that button's up. */
  switchedAway?: true;
  /** The lean at which a switched-away hold was latched: the hold stays with the shoulder, not out over the felt in the other hand's way. */
  stayLean?: Vec3;
  holds: string | null;
  lowKeys?: string;
  ownRing?: string;
  /** A card taken from the row or recovered from our own side of the felt. */
  rowPickup?: string;
  /** Loose when picked up, not a returned or replacement card already back in the row. */
  loosePickup?: true;
  /** A press on a held card is a look, not an aim at the felt behind it (B10247). */
  inspect?: { id: string; x: number; y: number };
  /** A new press on the picture of this hand's latched cards or money, before a drag (B11515). */
  regrab?: { x: number; y: number };
  intoFan?: string;
  mode: Mode;
  line: Phase[];
  lineTick: number;
  from: HandPose | null;
  /** Where a latched hand stays. */
  stay: HandPose | null;
  /** The bottle under a raised stick. The table owns the actual support, after the fingers open. */
  stand?: { rocket: string; bottle: string; lip: Vec3; peak: number; up: Quat; phase: "lift" | "turn" | "lower" | "withdraw" | "level" };
  lift: number;
  turn: number;
  /** How far the held thing is tipped now, radians, and whether the key that tips it is down (poses.ts, USE). */
  tip: number;
  tipping: boolean;
  /** The glass the pointer was on when the key that tips went down: what the held vessel is poured into. */
  pourInto: string | null;
  /** The button came up while the hand was still taking the thing. */
  upWaiting: boolean;
  /** The hand closes in the bowl of peanuts and names no thing: the table makes the peanut (NUT, below). */
  nut: boolean;
  /** Where the thing in the hand lay when the hand was sent for it. */
  tookAt: Vec3 | null;
  /** Turn on pickup, in radians, for the boombox return and a stack put back without dragging. */
  tookTurn: number | null;
  /** Ticks left of a throw's follow-through: the hand goes on after the pointer before the idle hover brings it back onto the arm. */
  follow: number;
  /** Wrist goal of a supported face-down throw. Not a place assigned to the cards. */
  fanFollow?: Vec3;
  /** Ticks since a line gave the hand to the carry (CARRY_EASE_TICKS, below). */
  carried: number;
  /** The last stroke (ruling B1319, 2 c): the wrist's step each tick, and the ticks left with the thing in the hand. */
  stroke: { step: Vec3; left: number; thrown?: boolean; keys?: boolean } | null;
  /** The pointer's place when the button came up over a place past the bound: the thing is sent there by the stroke. */
  sendTo: Vec3 | null;
  /** The place [x, z] the hand names for the thing it let go by the stroke THIS tick, on a table that takes a place (the lead's B1908, 2); null on every other tick. */
  named: [number, number] | null;
  /** How far the place the stroke lets go from is turned about the shoulder's upright off the line straight out, degrees (STROKE_TURNS_DEG). */
  sendTurn: number;
  /** The stroke's speed as last read for this hand's waiting place, m/s (null: not read yet): the stroke's length when a turn of its line is looked for. */
  sendAbout: number | null;
  /** Height already gained to clear the cash under this named stroke. */
  strokeFloor?: number;
  /** The thing this hand has asked back by the table's slide and waits for at its waiting place (the lead's B1366, 3), and the height it lay at. */
  calls: { id: string; y: number; reach: number } | null;
  /** How far a thing let go at each of STROKE.speeds goes on, metres: read once for the thing in the hand. */
  ways: { id: string; y: number; u: Vec3; at?: Vec3; ds: number[] } | null;
  /** Ticks the wrist has stood still at the bound with a thing whose way is home. */
  still: number;
  /** The key that tips is down on a thing that is aimed: its index finger is closed on it (AIM, below). */
  squeeze: boolean;
  /** The carried thing was held back on the arm this tick: the pointer asks a place past it (SERVED, below). */
  pastArm: boolean;
  /** The hand's turn was held, or made smaller, to keep a boombox (or a thing lifted from the floor) out of the furniture and is not yet caught up (pastFurniture). */
  turnOwed?: boolean;
  /** Last pointer motion while carrying cash in this hand; survives a save and replay. */
  cashMove?: number;
  /** Screen point at the start of a cash pickup, before 'carry'. Keep the saved stack key for replay. */
  stackPress?: [number, number];
  // Use the eye at the press or last actual drag, not the moving camera.
  stackEye?: Vec3;
  /** Screen endpoint paired with the sightline of this held stack. */
  stackAim?: [number, number];
}
interface State {
  tick: number;
  gripDown?: true;
  active: HandSide;
  x: number;
  y: number;
  /** The tick of the last pointer event that changed the pointer's place (PARKED, at the button's up); none yet, or an older save: absent. */
  moved?: number;
  /** Pointer positions at the start of recent drag ticks, only for the held glass. */
  glassTrail?: { tick: number; x: number; y: number }[];
  /** The tick the lean last changed (the body moved: byPointer, below); none yet, or an older save: absent. */
  leanMoved?: number;
  button: boolean;
  /** Wrist sent by the current pointer down, even if Tab later selects the other hand. */
  buttonHand?: HandSide;
  /** A possible tap until release; then the arm's lean until it has withdrawn. */
  feltTap?: { side: HandSide; id: string; start: number; target: string; open: boolean; eye: Vec3; lean?: Vec3 };
  /** Down on the raised glass, awaiting an up there; never a queued reach. */
  glassDown?: boolean;
  /** Only the initial W lift. A spent down still owns its up; a confirmed click waits for the wrist. */
  dialLift?: "rising" | "down" | "spent" | "wait";
  looking: boolean;
  yaw: number;
  pitch: number;
  seatReturn?: { yaw: number; pitch: number; start: number };
  /** How far his head stands from its place over the seat now (LEAN), and where the lean key sends it (null: not held). */
  lean: Vec3;
  /** Ease from the last measured head position after a break in XR. */
  xrReturn?: true;
  leanTo: Vec3 | null;
  /** Support the ranking grip through the empty approach and the opening fingers. */
  rankReach?: { side: HandSide; lean: Vec3 };
  /** The first stationary press after leaning to a bought camera may still name it. */
  leanCamera?: { id: string; side: HandSide };
  /** Camera or deck trigger edge: survives key-up in this sample only, not a change of grip. */
  shutter?: { id: string; side: HandSide };
  /** The head a tool is brought to (BROUGHT, broughtOut): its middle as last read, the tick it was last seen to move on, and how far it moved then. */
  headCame?: { man: string; p: Vec3; by: Vec3; tick: number };
  recline?: "back" | "return";
  /** The Eject press that is on (`eject`, `ejectHeld`): the hand that carries the boombox, the boombox, the pressing hand's whole way back, and where the carrying hand had the boombox if it is brought to him. */
  ejecting?: { side: HandSide; id: string; back: Phase[]; home: HandPose | null } | null;
  /** The turn of a carried boombox that is on (BOOM_TURN): the hand that carries it, the boombox, the turn asked, where the other hand keeps meanwhile, the boombox's half sizes and the places it will pass (its middle and its turn, seven numbers each), the ticks waited, and the ticks left once the turn is made (null before it). */
  turning?: { side: HandSide; id: string; to: number; aside: Vec3; half: Vec3; boxes: number[]; waited: number; left: number | null } | null;
  watchUp: boolean;
  /** Start tick of the empty left wrist's return from reading the dial. */
  watchDownAt?: number;
  watchWaits?: boolean;
  /** W after a Help close belongs only to that return and that game step. */
  lowerAfterClose?: { close: number; step: number };
  /**
   * A press of the help key that came while the watch was up and the pressing hand not yet free (still on its way
   * to or from the watch, or the watch not yet raised): it is made on the first tick the hand is free. One key
   * press, one press of the watch (the lead's B8069, B8175: a second H did not close the help).
   */
  helpWaits?: boolean | "putDown";
  /** One owner for the fingertip: R/L or a press on the corresponding printed pad. */
  watchKey?: "seat" | "leave";
  /** A disarmed pointer still owns its eventual up, never a grab or a second press. */
  pad?: "spent" | { item: "seat" | "leave"; since: number; yaw: number; pitch: number; wrist: Pose };
  /**
   * THE PRESS HELD OVER THE SLIDE (the lead's B10681, B10700): the bought thing Sal still slides, pressed, with the
   * button still down. It is his word on that one thing while it moves, the pointer still or not: on the first tick
   * his slide of it is over the press is made on it where it lies, if it is in the picture with nothing before it
   * and within the ordinary press's reach, and on that tick only; a handoff that fails is not tried again. The
   * button's up, a cancel, another press, a pointer he moves onto another thing, Tab or a key of the watch ends it
   * with nothing done; so does the thing being gone. Absent: none.
   */
  slidePress?: string;
  /** An uninterrupted press on one far glass, settled stack, roll or ring. The grip, not the moving
   * picture, is the aim. E remains a separate, manually controlled lean. */
  pressReach?: { id: string; kind: "glass" | "stack" | "roll" | "keys"; side: HandSide; at: Vec3; lean: Vec3; begin: number; sent: boolean; x: number; y: number; offeredRing?: "reach" | "drag"; ownRing?: boolean; beside?: string };
  ringArm?: HandSide;
  /** The shoulder supporting an offered ring when focus left during a drag. No press survives. */
  pausedRing?: HandSide;
  /** Retiring the press must not leave either wrist behind as the shoulders come home. */
  reachReturn?: HandSide;
  /** The table-space aim of a cash drag stays put as the automatic lean unwinds. */
  stackReturn?: Vec3;
  /** End of the last short pause when moving over exposed cash. Never a stored grab. */
  stackAimUntil?: number;
  watchAway?: boolean;
  /** The hand the mouse was on when a nearer hand was lent it for one of his own things (B1286, 1); a press on any other thing goes back to it. */
  lent: HandSide | null;
  left: Hand;
  right: Hand;
}
export interface MouseHands extends InputSource {
  /** An event of the page, with the tick it happened in. Events of a tick are taken in the order given. */
  push(tick: number, event: MouseEvent): void;
  /** Where a point of the room is in the picture, for a test that points at a thing. Null behind the eyes. */
  screenOf(point: Vec3): [number, number] | null;
  /** The hand the mouse moves now. */
  active(): HandSide;
  save(): unknown;
  load(state: unknown): void;
}
export interface MouseOptions {
  fovDegrees?: number;
  aspect?: number;
  /**
   * The way the view straight ahead from the seat looks (room.v1), as a direction in room space. Given: the
   * eyes start on it, so the first seated picture is the room's own view from the seat, with the three men's
   * heads in it (kit/02-SUBJECT.md: "From the seat, looking straight ahead, Sal's head is in the middle third
   * of the frame, Vince's in the left third and Donnie's in the right third"). A drag on empty space still
   * turns the eyes down to the felt, as far as before. Left out: the eyes start on the middle of the table.
   */
  ahead?: Vec3;
}

const doOf = (code: string): MouseDo | "grip" | null => {
  const key = keys.keys.find(k => k.codes.includes(code));
  if (key?.gripCode === code) return "grip";
  return (key?.do as MouseDo | undefined) ?? null;
};
const easeBoth = (u: number) => u * u * u * (u * (u * 6 - 15) + 10);
// The table measures the two recorded wrists. tidy3 rounds each component
// to 1e-7 m, so the two endpoints together can add sqrt(3) * 1e-7 m.
const wristStep = (hz: number) => 2.2 / hz - 2e-7;
// Leave the height, turn and arrival tick alone. Work back from the grab's
// overhead point: each vertical step leaves only this much of 2.2 m/s for
// travel across. Move that share earlier only where the normal ease needs it.
const planAcross = (from: Vec3, to: Vec3, phase: Phase, hz: number, pastRim: boolean) => {
  const across = Math.hypot(to[0] - from[0], to[2] - from[2]);
  if (!across) return;
  const step = wristStep(hz);
  const height = (e: number) => lerp(from[1], to[1], e) + (phase.lift ?? 0) * Math.sin(Math.PI * e);
  const schedule: number[] = [];
  let next = 1, y = to[1], changed = false;
  for (let i = phase.ticks - 1; i >= 0; i--) {
    const e = easeBoth(i / phase.ticks), at = height(e);
    const room = step * step - (y - at) ** 2;
    if (room < 0) return;
    // On the deep drop, cross before the fingers reach the leather. The
    // horizontal ease has slope (2 - 6e)^2, joining the normal one halfway.
    const ahead = pastRim && e < 0.5 ? 3 * e * (1 - 2 * e) ** 2 : 0;
    next = Math.max(e + ahead, next - Math.sqrt(room) / across);
    if (next > e) changed = true;
    schedule[i] = next;
    y = at;
  }
  if (changed && next === 0) phase.acrossEase = schedule;
};
// Carry the empty wrist out first. Leave the last 25 mm toward the player
// for after the cuff has passed the seat. No axis doubles back.
const outsidePoint = (from: Vec3, to: Vec3, lift: number, u: number): Vec3 => {
  const smooth = (s: number) => { const v = clamp01(s); return v * v * (3 - 2 * v); };
  const x = smooth(u / 0.55), y = smooth(u);
  return tidy3([
    lerp(from[0], to[0], x * (2 - x)),
    lerp(from[1], to[1], y) + lift * Math.sin(Math.PI * y),
    lerp(from[2], to[2] - 0.025, smooth(u / 0.35)) + 0.025 * smooth((u - 0.75) / 0.25),
  ]);
};
/** easeBoth's steepest: how many times its mean speed it goes in the middle (15/8). */
const EASE_BOTH_TOP = 1.875;
/** The fastest a boombox is turned back to the turn it lay in on its way back to the floor, radians a second (half a turn a second; this unit's number). */
const RETURN_TURN_RAD_S = Math.PI;
/** easeBoth's hardest pull: how many times (its whole way over its time squared) its speed changes at the most (10 over the root of 3). */
const EASE_BOTH_PULL = 10 / Math.sqrt(3);
/** The fastest that turn's speed changes, radians a second a second (0.3 degrees a tick from one tick to the next at 60; this unit's number). */
const RETURN_TURN_RAD_S2 = 6 * Math.PI;
const easeOf = (kind: Phase["ease"], u: number) => (kind === "in" ? u * u : kind === "out" ? 1 - (1 - u) * (1 - u) : easeBoth(u));
const other = (side: HandSide): HandSide => (side === "left" ? "right" : "left");

/**
 * THE IDLE HOVER ON THE ARM (rulings B1237, 2 and B1256, 1 and 3): an idle hand does not leave its arm. ON unless
 * asked otherwise. The way back to the hands going where they always went: `?handsHover=0` in a page's address,
 * VRPOKER_HANDS_HOVER=0 for a test or a probe, or HOVER.onArm set false by a test.
 */
/**
 * A PRESS DOES NOT LEAVE THE ARM EITHER (ruling B1275, 1 and 3). MEASURED before it: a press on Sal's glass sent the
 * right wrist 1.2327 m from its shoulder, where the arm as drawn is 0.56 m; the sleeve lay across mid-table with no
 * arm behind it, and the glass was pushed 87 mm and never taken. Now a press on a thing whose grasp lies past the
 * arm's length sends the hand nowhere: it stays on its arm, toward the pointer, and the thing is taken only from
 * inside the arm's length. By the same flag as the idle hover (HOVER.onArm; off, a press is what it was).
 * RULED SINCE (B1286, B1295 (3) (i), B1319 (2)), and built behind BOUND.on (below; the first line here holds with it
 * off too): past 0.56 m the shoulder leans toward the wrist by up to REACH_LEAN_M (0.08 m), the eyes do not move, and
 * the wrist's bound is 0.71 m from the leaned shoulder (0.79 m from the shoulder's place over the seat).
 *   - his own things on the table (playersOwn: his stacks, his roll, the keys, the house card, the ranking card, his
 *     own glass) are taken by the hand whose grasp is the nearer, when that hand is free;
 *   - a press sends a hand to a thing whose grasp lies within the bound, and to no other;
 *   - a carried thing does not take the wrist past the bound: a thing with a way of its own on the table (hasWay:
 *     a stack, a card, the cards in a fan, the ranking card near where it lay) is let go as the hand comes to the
 *     bound and goes on with the hand's speed, by the table's own play; a thing with no way stays in the hand, the
 *     wrist at the bound;
 *   - a put-down, and the hand's going on after a throw, end no farther out than the bound.
 * His fan reaches as it did, and a card of the fan in his other hand is brought within the reach (pressReachesAsNow, grab).
 */
/** The shoulder's lean at the most (ruling B1319, 2 a: 0.08 m; B1286 had 0.15 m from a shoulder that did not move). */
export const REACH_LEAN_M = BOUND.leanMostM;
/**
 * The flat of the hand as the table pushes with it (src/scenes/table/queries.ts, HAND: gripOffset, pushRadiusM,
 * palmBelowM), and how the idle hover keeps over a standing thing (hoverOver, below): `handM` from the wrist to the
 * fingers' ends, `clearM` beside the thing, `overM` over its top, `easeM` the way over which the height comes in.
 */
export const PUSH: { grip: Vec3; radiusM: number; belowM: number; handM: number; clearM: number; overM: number; easeM: number } = { grip: [0, -0.02, -0.08], radiusM: 0.045, belowM: 0.025, handM: 0.12, clearM: 0.02, overM: 0.012, easeM: 0.12 };
/** His own things on the table that the nearer hand takes (ruling B1286, 1; the keys by B1275, 5). */
export const playersOwn = (port: TablePort, world: Readonly<World>, shape: ThingShape): boolean =>
  shape.id === "glass.You" || shape.kind === "keys" || shape.kind === "house_card" || shape.kind === "ranking_card" || port.playerMoney(world).some((m) => m.id === shape.id);
/** The ranking card has a way home from this near its place (ruling B1295, 3). */
const RANKING_HOME_M = 0.15;
/**
 * Whether a carried thing has a way of its own on the table (rulings B1286, 3 and B1295, 3 (i)): a stack (the
 * slide), a card or the cards in a fan (the toss), and the ranking card no farther than 0.15 m from where it lay
 * when it was taken. The roll, the keys, the house card, a glass and every other thing have none.
 */
/**
 * Is a place on the felt past the player's line? The table's own rule for his seat (src/scenes/table/money.ts,
 * isPastLineOf): inside the ring (under its radius; on it is not past), or on the far half of the felt from him
 * (z under 0). The hand has no port call for a place, so the rule is said here once and held to the table's by
 * tests/table.award-early-pickup.test.ts (on the radius, either side of it, z = 0, out past the felt's edge).
 */
export const pastHisLine = (lineRadius: number, x: number, z: number): boolean => Math.hypot(x, z) < lineRadius || z < 0;
/** A thing's turn about the upright, radians: where its own x axis points, seen from above (the turn landingQ gives, src/scenes/table/landing.ts). */
export const yawAbout = (q: Quat): number => { const x = rot(q, [1, 0, 0]); return Math.atan2(-x[2], x[0]); };
/** The turn from `has` to `want` about the upright, the short way, radians; 0 where they are the same to a billionth. */
export const turnOff = (want: number, has: number): number => {
  let d = (want - has) % (2 * Math.PI);
  if (d > Math.PI) d -= 2 * Math.PI;
  else if (d <= -Math.PI) d += 2 * Math.PI;
  return Math.abs(d) < 1e-9 ? 0 : d;
};
/** Where the middle of the held thing (now at `thing`) is with the hand at `down`, at the height `y`: carried by the hand's move and by its turn. With no turn it is the move alone, as it was reckoned before the turn was asked. */
const floorPlaceOf = (h: { p: Vec3; q: Quat }, down: { p: Vec3; q: Quat }, thing: Readonly<Vec3>, y: number): Vec3 => {
  if (down.q[0] === h.q[0] && down.q[1] === h.q[1] && down.q[2] === h.q[2] && down.q[3] === h.q[3]) return [thing[0] + down.p[0] - h.p[0], y, thing[2] + down.p[2] - h.p[2]];
  const at = add(down.p, rot(qMul(down.q, qConj(h.q)), sub(thing as Vec3, h.p)));
  return [at[0], y, at[2]];
};
export const hasWay = (shape: ThingShape, tookAt: Vec3 | null): boolean =>
  shape.kind === "stack" || shape.kind === "card" || shape.kind === "fan" || (shape.kind === "ranking_card" && tookAt !== null && Math.hypot(shape.p[0] - tookAt[0], shape.p[2] - tookAt[2]) <= RANKING_HOME_M);
/**
 * THE LAST STROKE (ruling B1319, 2 c and d). A stack, a card or the keys carried toward a place past the bound is
 * not held back at the bound and is not dropped there: the hand's last stroke is as fast as carries the thing to
 * the pointer's place by the table's own way for a thing let go (its fall and its slide; TablePort.restOf plays it
 * ahead on a copy). While the button is held the hand waits with the thing inside the bound; the stroke is made when
 * the button comes up, so the place is where the pointer is then. The stroke is STROKE.ticks ticks at one speed along the flat line to the place, the wrist's
 * turn and height kept, the thing let go on the tick after (the table lets a thing go with the mean of the hand's
 * last four ticks: src/scenes/table/queries.ts, throwOf); it begins as far inside the bound as it is long, so no
 * tick of it is past the bound. No stroke is faster than STROKE.mostSpeed: a place farther than that carries is
 * fallen short of.
 */
/** How far inside the bound the hand waits for a thing that comes back by the stroke in reverse, metres. */
const BACK_INSIDE_M = 0.002;
// NO STROKE IS FASTER THAN THE REACH (the lead's B1401, 3; B1382, 7: no wrist step over 36.67 mm). MEASURED before
// this, the stroke's most being 4.5 m/s, flag on, a place 0.6 m past the bound: five equal wrist steps, four with
// the thing in the hand and the fifth on the tick it is let go, of 75.0 mm for a stack and 53.5 mm for the keys.
// The most is now the reach's own 2.2 m/s (36.67 mm a tick, the rise of a stroke that rides over a low thing
// counted in it). WHAT IT COSTS, MEASURED on this tree's table by TablePort.restOf, let go 12 mm over the felt:
// a stack goes on 262 mm at 2.2 m/s (438 mm at 3 m/s; the rail stops it at 373 to 557 mm), the keys 378 to 404 mm
// (the rail at 391 to 572 mm). A place farther than that is fallen short of.
// THE STROKE'S SPEED GOES BY THE WAY LEFT TO GO, NEVER OVER 55 MM A TICK (the lead's B1455, 2). MEASURED at the most
// of 2.2 m/s, this tree's table, seed 2: a stack sent to (0, -0.44) was let go 546 mm from it and went 295 mm, and
// the keys 575 mm from it went 455 mm. The speed is still the least by which the table's own play (TablePort.restOf:
// its fall, its slide and the felt's drag) brings the thing to the place; its most is now 3.25 m/s (54.17 mm a tick).
// (setSpeed: the stroke's one speed on a table whose let-go takes a named place, the lead's B1908, 2: 33.3 mm a tick, under the reach's largest step)
export const STROKE = { ticks: 4, mostSpeed: 3.25, setSpeed: 2.0, nearM: 0.03, speeds: [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.2, 2.5, 2.75, 3, 3.25] };
export const goesByStroke = (shape: ThingShape): boolean => shape.kind === "stack" || shape.kind === "card" || shape.kind === "keys";
/**
 * BROUGHT TO A MAN'S HEAD AS THE CLIPPERS AND THE TONIC ARE (BROUGHT, below; ../grips.ts, BROUGHT_KINDS): the lighter
 * too. The shop hears its flame at a man where the lit lighter is within reach of his head (src/shop/hears.ts,
 * flame_at_man). MEASURED before this, mouse and keys only: leaned (E) with the pointer on Vince or Donnie the
 * lighter stayed 0.657 to 0.665 m from the middle of his head and the shop heard nothing. (Kept here and not in
 * ../grips.ts while the lead holds that file for the fan, B8547.)
 *
 * The two bottles too (the lead's B8591, "pour on a man"): the shop hears a drink on a man where the bottle spills
 * within reach of his head (src/shop/hears.ts, poursHeard). MEASURED before: leaned with the pointer on Donnie the
 * bottle stayed 0.589 m from his head and T poured on the felt. A bottle is brought STANDING (BROUGHT_STANDING): it
 * is not turned to lead the hand, so nothing leaves it until T tips it.
 */
export const BROUGHT_ALSO: readonly string[] = ["lighter", "beer_bottle", "whiskey_bottle"];
export const BROUGHT_STANDING: readonly string[] = ["beer_bottle", "whiskey_bottle"];
const broughtToHead = (shape: Pick<ThingShape, "kind">): boolean => isBrought(shape) || BROUGHT_ALSO.includes(shape.kind);
/**
 * THE THINGS THROWN AT A MAN (the lead's B8530: "finish firecracker throw"): what the shop hears of them it hears
 * when one that was thrown hits a man (src/shop/hears.ts, actOfThrownThing: use.firecrackers.single.<man>,
 * use.darts.hit.<man>, use.ball.hit.<man>; a die that hits him is hands.throw.<man>). The button let go with the
 * pointer on a man, the hand throws one at him by a stroke inside the arm (THROW, below). The pointer on no man it
 * is laid as it was. A PEANUT TOO (the lead's B8591): its bowl is out of the seat's picture until he looks (a drag
 * on empty space); taken out of it and thrown, the shop hears hands.peanut.<man> (tests/hands.mouse-peanut.test.ts).
 * A LOOSE QUARTER TOO, out of the roll cracked on the rail (STRIKE, below; tests/hands.mouse-roll.test.ts).
 * AND A GLASS (the lead's B8612, "Sal's pour"; B8064, "a thrown drink can hit a man, splash"): Sal is not poured on
 * within the arm and the lean (the bottle 0.458 m from his head at the nearest, the shop's bar 0.4). Thrown at
 * him the table says the hit and the drink on him. At a nearer seat the ordinary arc is too slow to throw
 * a glass: flick directly onto the man and release for the faster stroke (tests/fast-drink).
 */
/** The blow of a held roll on the rail (struckOnRail, below): lifted `upM` in `upS`, down in `downTicks` gaining speed, its underside `overM` over the rail's top, back in `backS`; the roll at least `inM` inside the leather's two edges. */
export const STRIKE = { upM: 0.09, upS: 0.15, downTicks: 8, overM: 0.001, backS: 0.15, inM: 0.012 } as const;
/**
 * THE AIMED THING AND THE FLAME (the lead's B8591: "get the spray past the flame. Preserve wrist spacing and actual
 * contact"). The shop hears a spray through the flame when the can's middle is within its FLAME_REACH_M (0.15 m,
 * src/shop/hears.ts) of the lit lighter held in the other hand. MEASURED before this, mouse and keys only: the can
 * on its arm 0.38 m out and the lighter brought before it by Tab, the two came to 0.198 m with the wrists 0.221 m
 * apart, and no fire. Here the can is held `behindM` behind the lighter's middle on the line to the place pointed
 * at, or round it by one of `roundDeg` to the side of the hand that holds it, lowered by one of `dropM`; a place
 * is taken only where the two middles are within `mostM`, the wrist is on the arm and it stands APART_M and
 * `clearM` more from the other wrist. With none the can is held as it was and nothing burns.
 */
export const FLAME = { behindM: 0.12, mostM: 0.14, clearM: 0.01, roundDeg: [0, 30, 60, 90, 120, -30, -60], dropM: [0, 0.04] } as const;
/** The things that are struck on the rail by T. */
export const STRUCK_KINDS: readonly string[] = ["quarters"];
/**
 * THE DICE ROLLED OUT ON THE FELT BY T (kit/02-SUBJECT.md, "Rolls the dice", C7; the lead's B8726: the real mouse on
 * the small things). The table calls a die thrown, and says its rest (the talk's dice.roll and dice.seven), only
 * when a hand lets it go in the air faster than its DICE.throwSpeed with no place named (src/scenes/table/dice.ts,
 * dieLetGo). MEASURED before this, mouse and keys only: the button's up over the felt laid both dice at a place
 * (no rest said, the faces as they lay) and T tipped the hand with the dice still in it. So: a die carried, the
 * pointer on no man, T: the hand draws back toward its shoulder by the stroke's own length and goes forward again
 * at `speed`, letting go where it was carried; the dice fly and roll by the table's own rule. The whole line lies
 * nearer the shoulder than the carry. The pointer on a man, T tips as before (the button's up throws at him).
 */
export const ROLL_OUT = { speed: 1.0 } as const;
export const ROLLED_KINDS: readonly string[] = ["die"];
/**
 * A QUARTER OR A PEANUT DROPPED INTO A GLASS (kit/13-SHOP.md, section 5: "Loose quarters: flick them, drop them in
 * glasses"; kit/02-SUBJECT.md, C6). The table takes a free quarter or peanut that comes down inside the mouth of a
 * glass that stands open (src/scenes/table/peanut.ts, IN A GLASS). MEASURED before this, mouse and keys only: a
 * quarter carried with the pointer on his own glass and let go was laid by the table's way on the felt 12 mm from
 * the glass's axis, and no glass counted it. So: one of these carried, the pointer on a standing glass in no hand,
 * the button's up: the hand lifts it beside the glass until it is clear of the rim, carries it across until its
 * middle is over the middle of the rim, `overM` clear, and lets it go at rest with no place named. It falls by the
 * table's own rule and the glass takes it or does not. Every place of the way is within the arm; a glass the arm
 * does not reach so, the button's up lays the thing as before, except for a
 * peanut deliberately tossed through the opening while leaning (B9068).
 */
export const DROP_IN = { overM: 0.012, uprightCos: 0.95 } as const;
export const DROPPED_KINDS: readonly string[] = ["quarter", "peanut"];
export const THROWN_KINDS: readonly string[] = ["firecracker", "dart", "ball", "die", "peanut", "quarter", "glass"];
export const isThrown = (shape: Pick<ThingShape, "kind">): boolean => THROWN_KINDS.includes(shape.kind);
/** The pub dartboard's round face as the room draws it (src/scenes/room/layout.ts): middle, radius and face z. */
const DARTBOARD_FACE: { at: Vec3; radius: number; faceZ: number } = (() => {
  const row = roomPlaces.find((p) => p.id === "dartboard") as { at?: readonly number[]; size?: readonly number[] } | undefined;
  const at: Vec3 = row?.at ? [row.at[0]!, row.at[1]!, row.at[2]!] : [-0.465, 1.75, roomShell.zBack + 0.015];
  return { at, radius: row?.size ? row.size[0]! / 2 : 0.252, faceZ: at[2] + (row?.size ? row.size[2]! / 2 : 0.015) };
})();
const BACK_PLASTER = roomPlaces.filter(p => p.id.startsWith("wall.back."));
const WALL_COVER = roomPlaces
  .filter(p => p.solid === "big" || p.part === "room.door" || p.part === "room.phone" || p.part === "room.radio")
  .map(p => ({ at: p.at, half: scale(p.size, 0.5) }));

/** First face of a box along a ray in the box's own axes. Eyes inside point at no face. */
const boxEntry = (o: Vec3, v: Vec3, half: Vec3): number | null => {
  let start = 0, end = Infinity;
  for (const i of [0, 1, 2] as const) {
    if (Math.abs(v[i]) < 1e-9) {
      if (Math.abs(o[i]) > half[i]) return null;
      continue;
    }
    const a = (-half[i] - o[i]) / v[i];
    const b = (half[i] - o[i]) / v[i];
    start = Math.max(start, Math.min(a, b));
    end = Math.min(end, Math.max(a, b));
    if (start > end) return null;
  }
  return start > 0 ? start : null;
};
/**
 * DARTS AND BALLS THROWN FROM THE SEAT (B9187, B11407): the board stands on the back wall (z = -1.97, y = 1.75),
 * ~2.6 m across the room and ~0.5 m above the shoulder, so a stroke capped at STROKE.mostSpeed (3.25 m/s) cannot
 * physically reach it under g = 9.81 m/s^2. A ray through a man still selects the short throw. For the board
 * and exposed plaster, draw back within arm's reach and aim the discrete-substep arc at the spot the player
 * picked. The table and shop decide what it actually hits, whether it sticks and how it bounces.
 */
export const BOARD_THROW = { aheadM: 0.14, upM: 0.14, flatSpeed: 7.2, maxSpeed: 10, air: 0.02 } as const;
// THE BOUND'S FLAG is BOUND.on (../reach.ts), OFF unless asked: `?handsBound=1`, VRPOKER_HANDS_BOUND=1, or set by a
// test. Off, the things the game means for the player reach and are carried as they were (below), and only the
// nearer hand (B1286, 1) and the way in to a standing thing (B1307, 4) are new. It goes on in the page when the
// bars of ruling B1319 (3) pass whole.
export { BOUND };
/**
 * The things a press sends the hand to however far their grasp lies. With the bound on: his fan, and a card of the
 * fan in his other hand, which that hand brings within the reach (grab; ruling B1319, 4: a hand never goes past its
 * leaned reach, so a card that lies on the felt past it is not reached for). With it off, as it was (B1275, 3): the things the game means for
 * the player, his money, his cards, the keys, the house's card, the ranking card and his own glass by the hand of
 * its side.
 */
export const pressReachesAsNow = (port: TablePort, world: Readonly<World>, shape: ThingShape, side?: HandSide): boolean =>
  shape.kind === "fan" ||
  port.playerCards(world).some((k) => k.id === shape.id && (!BOUND.on || k.inFan)) ||
  (!BOUND.on &&
    ((shape.id === "glass.You" && (side === undefined || shape.p[0] * (side === "right" ? 1 : -1) > 0)) ||
      shape.kind === "keys" ||
      shape.kind === "house_card" ||
      shape.kind === "ranking_card" ||
      port.playerMoney(world).some((m) => m.id === shape.id)));
/**
 * A THING THAT IS AIMED (the hairspray, the extinguisher; the lead's B8377, B8382, B8385; Dec 16, 2026). MEASURED
 * before this (night.later, seed 1987, the extinguisher as Sal serves it, only the pointer, the button and the keys):
 * carried with the pointer on Sal's head the wrist stood 1.320 m from its shoulder and 1.300 m from the eyes, where
 * the arm as drawn is 0.56 m; no key closed the index finger on it, and the shop heard nothing.
 * Now the hand that carries one stays where an arm holds it: the thing `outM` out from the shoulder (the leaned
 * one's, where he leans), straight ahead of it, and turned aside (`asideOf` of the way to the place, across his
 * chest) where the place is on the hand's own side, so that the hand and the thing are not between his eyes and
 * what he aims at; its foot `overM` over the felt. The hand turns it: its nozzle (the thing's own +z, src/hands/grips.ts, aimedTurn) lies
 * along the line from its nozzle (the port's aimOf) to the place the pointer is on, its up as near the room's as
 * that leaves it. The place: on a man (his eyes of the layout within `nearM` of the pointer's line), the point of
 * that line as far off as his head as drawn (the port's headOf: one read a tick, and only while such a thing is
 * held); else where the line meets the felt, or `farM` along it.
 * THE KEY THAT TIPS SQUEEZES IT and does not tip it (mouse-keys.json, tip): held, the source's own pinch of that
 * hand is 1, which is what the shop reads as the finger (src/shop/hears.ts); let go, it is the grip's again. The
 * key's going up lets nothing go.
 */
export const AIM = { outM: 0.38, asideOf: 0.6, overM: 0.06, nearM: 0.45, farM: 3, turns: 4 };
// Only inside the centre of a head. Sal can move 87 mm in the 20 ticks after the last pointer move
// (left extinguisher, night.later seed 1987, 1744–1764). Ease the stream part way toward the moving
// centre, fading to zero at the edge. The much wider AIM.nearM is for depth, not target acquisition.
const STREAM_CENTRE = { fullM: 0.06, edgeM: 0.10, share: 0.6 };
/**
 * A TOOL IS BROUGHT TO A MAN'S HEAD (the lead's B8499: "the held-tool reach ... with E and aimed pointer tracking to
 * a target within the game's allowed lean. Preserve physical bounds and grip, no bypass of actual item contact").
 * MEASURED before this (night.later, seed 1987, the mouse alone, E held, the pointer on each head): the clippers came
 * no nearer the middle of a head than 0.691 m (Sal), 0.740 (Vince), 0.747 (Donnie) and the tonic 0.614, 0.691, 0.622:
 * the lean was to the place on the felt the pointer's line met when E went down, and the carried thing stayed over
 * the felt. The shop hears a cut where the clippers' middle is within its blade of his head as drawn and the tonic
 * within 0.4 m of its middle (src/shop/hears.ts).
 * Now, while he leans (E) with the pointer on a man (AIM.nearM, as a thing that is aimed) and the hand carries
 * clippers or the tonic (grips.ts, BROUGHT_KINDS): the lean is toward that man's head as drawn and follows the
 * pointer from man to man, by the same MOUSE_LEAN (no farther, no faster, the eyes in nothing); and the thing's
 * middle is asked on the way from the leaned shoulder to the point of the pointer's line at his head, `skinM` out
 * of the skin of his head as drawn (`middleM` from the point where the table reads no whole head). The hand is
 * turned so that the thing leads it (the way from the wrist to the thing lies along the way to him). The wrist stays
 * on the arm (onArm): a head the arm does not reach is not reached. The grip is the hold's own, the hand and the
 * thing are kept out of his head by the hands' own solid of it, and the shop reads the thing where the hand has it.
 */
export const BROUGHT = { skinM: 0.03, middleM: 0.2, stepM: 0.005, strideTicks: 6 };
/**
 * A THING SAL SERVED STAYS ON THE ARM (the lead's B8385: "general overreach while holding other things, especially
 * clippers and tonic. No extended arms"). A carried thing the shop made (its id begins `bought`) takes the wrist no
 * farther from its shoulder, leaned as he leans, than the arm as drawn (SLEEVE.upperArmM + SLEEVE.forearmM): the
 * pointer past that, the wrist stands on the arm toward it and the thing stays in the hand. The button's up there
 * throws nothing: the thing is laid on the felt at the place nearest the pointer's that the arm reaches.
 * Things of the table and his own are carried as they were (the bound's flag, ../reach.ts BOUND, is the lead's).
 */
export const SERVED = { id: "bought", stepM: 0.025 };

// Offsets only, never a world or a previous landing. Visit the closest
// centimetre first and break ties the same way for both hands.
const layOffsets = (() => {
  const grid: [number, number][] = [];
  for (let i = -20; i <= 20; i++) for (let j = -20; j <= 20; j++) {
    const r2 = i * i + j * j;
    if (r2 > 0 && r2 <= 400) grid.push([i, j]);
  }
  return grid.sort(([x, z], [a, b]) => x * x + z * z - a * a - b * b || x - a || z - b);
})();
/** The mouse's lean (mouseHands, THE LEAN): the farthest the head goes, what it leaves between the shoulder and the place leaned to, its speed, and the head's ball. `mostM` is a stand-in number. */
export const MOUSE_LEAN = { mostM: 0.45, easyM: 0.5, mPerSecond: 0.7, headM: 0.11 };
/**
 * THE PULL OF A HANGING CHAIN BY MOUSE (the lamp's; the lead's B8045, B8138). pointM: how near the pointer's line
 * passes the handle for a press to be on it. upRad: the hand comes to it from below, its fingers this far up from
 * level. pastM: how far past the room's own pull the pinch is drawn down, so the pull is made for sure.
 */
export const PULL = { pointM: 0.05, upRad: (60 * Math.PI) / 180, pastM: 0.015 };
/**
 * A PEANUT OUT OF THE BOWL BY THE MOUSE (the lead's B8199, Dec 15, 2026: "click the contents for a nut; rim for
 * bowl"). A press whose ray crosses the plane of the bowl's rim within `inM` of its axis (the wall is at 0.064, the
 * table's opening 0.06) is on the peanuts: the hand comes `overM` over the rim, goes `inRimM` under it, its fingers
 * `downRad` down, and closes there naming no thing, as a tracked hand does; the table makes the peanut at the grip
 * point (peanut.ts) and the hands' close window gives it (system.ts, the bowl's opening). A press outside that, on
 * the rim or the wall, takes the bowl as before. `waitS`: the closed hand stays in the bowl this long for the peanut.
 */
/**
 * A PRICE PRESSED ON THE CARD THE OTHER HAND HOLDS (the lead's B8224, Dec 15, 2026: "ensure the visitor can read and
 * pick a price while holding it"; before this no press of the mouse reached the print: MEASURED, the free hand hovered
 * 0.15 m under the held card and its press went to the felt). The card held and turned to him (F), the hands switched
 * (Tab) and the button let go, the first hand keeps the card where it is; a press whose ray meets the print then sends
 * the free hand's index fingertip to that point of it: `offM` off the face first, `inM` past it (the shop's reader,
 * src/shop/touch.ts, counts a tap by the fingertip's own way and speed, so the mouse presses nothing itself), held
 * `holdS`, and off again. The pose is the shop's own tapPose (src/shop/cardhands.ts), made here and not imported.
 * (Of the shop's files this source imports one, src/shop/boomkeys.ts, for where the boombox's keys are: `eject`.)
 */
export const TAP = { offM: 0.05, inM: 0.002, toS: 0.3, pressS: 0.14, holdS: 0.1, backS: 0.25 };
/**
 * The Eject press of the boombox in the other hand (the lead's B9186; `eject`, below): how far over the key the
 * fingertip waits and how far into it it goes, how far toward the bar's end from the key's middle it comes down,
 * metres; the times of the press, seconds; the finger's ways onto the key, degrees (under the key's level, and
 * about its way up from straight across); how far the joints of the two hands stay apart, metres; where the hand
 * is before it goes across to the key and after it has come off it (out past the bar's end on the hand's own
 * side, and up from the bar), metres.
 */
export const EJECT = {
  offM: 0.03, inM: 0.002, outM: 0.01, toS: 0.3, pressS: 0.14, holdS: 0.1, backS: 0.25,
  downDeg: [35, 45, 55], turnDeg: [0, -30, 30], clearM: 0.03, readyOutM: 0.2, readyUpM: 0.06,
  // With the cassette toward the player (F): past the speaker's end, up and back toward the seat.
  frontDeg: [60, 90, 120, -60, -90, -120], pastM: 0.145, upM: 0.09, backM: 0.19,
  /** The rise in the middle of the straight way to where the hand waits, metres. */
  wayLiftM: 0.02,
  /** The boombox brought to him for the press and back (B9783): the carrying wrist's mean turn, degrees a second. */
  bringDegPerS: 240,
};
/**
 * THE BOOMBOX'S HANDLE TAKEN FROM THE SIDE AWAY FROM ITS KEYS (the lead's B9724, B9738 and B9748, Dec 16, 2026:
 * "bounded handle approach on non-key side from early in the actual take, preserve aim/holding wrist within
 * reach and avoid a per-frame search"; `grab`, below). The fist keeps the turn it picked the handle up at, and
 * the grasp pointed the fingers from the shoulder to the thing however the boombox lay. MEASURED before this,
 * night.later, seed 1987, the wrist's turn about the way up in the boombox's own frame at the take: -165 and
 * -176 degrees with the first of three served boomboxes (the cuff over the back of the top: Shift and T presses
 * Eject), -4 and -17 with the second and -50 with the third (the cuff over the keys' side: every way the finger
 * has to the key is in the carrying hand or in the boombox). The grasp is turned ONCE, where the hand is sent,
 * about the way up, to `yawDeg` in the boombox's own frame; the reach's own phases carry the turn. It is left as
 * it was where it is within `leaveDeg` of that already, where the boombox does not stand (`upLeast`: its own up
 * against the room's), and where the turned wrist is past the reach's bound from the leaned shoulder.
 */
// (REJECTED, the lead's B9783, Dec 16, 2026: "keep 2bea44f as a rejected route for comparison only. Do not turn the
// wrist backwards for Eject." MEASURED, the whole bend of the carrying wrist at the turned grasp: 171.4 degrees
// with the second boombox in the right hand, 151.9 with the third. Off; `eject` brings the boombox to him instead.)
export const BOOM_TAKE = { on: false, yawDeg: 180, leaveDeg: 30, upLeast: 0.95 };
/**
 * AN EMPTY HAND KEEPS OUT OF THE BOOMBOX THE OTHER HAND HAS (the lead's B9229; `clearOfBoom` and `eject`, below).
 * The hand is read as balls: one about each of its joints and a row of them down the sleeve's line toward the elbow
 * (their sizes at the wrist and at the sleeve's end), each kept `marginM` from the boombox's own box as the kind
 * says it. The place is looked for round the place the hand would have had, at its height, `stepM` at a time out to
 * `mostM`, in `ways` ways round it; a place across from the hand's own side counts `acrossCost` times its way
 * across farther than it is; the straight way to it is tried at `wayParts` parts. `handle`: the handle over the
 * boombox's top as it is drawn, in the thing's own space, and `pressJointM` the ball about a pressing hand's joint
 * (tests/hands.mouse-boombox-clear.test.ts holds these to the model): the pressing finger's hand keeps out of it
 * and out of the body under the keys.
 */
/**
 * F ON A CARRIED BOOMBOX, THE OTHER HAND EMPTY (the lead's B9790, Dec 16, 2026: "If the F path by itself cuts into
 * the free hand, please own that move-before-turn"; `boomTurn`, `turnHeld`). MEASURED before this (night.later,
 * seed 1987, the hands as drawn against the boombox as drawn, tests/hands.mouse-boombox-clear-served.test.ts): the
 * boombox turned through the hand at rest on 5 of 5 carries; the most, the first boombox in the left hand turned
 * to the men, 2,180 points of the resting hand's skin inside on 2 ticks, 35.4 mm deep. So the turn waits: the way
 * the boombox will take is reckoned once, as F is pressed (the carry's own lag, a tick at a time, `mostSteps` at
 * the most, to `nearM` of its end); where the other hand is in that way a place out of all of it is looked for
 * once (`clearOfBoom`) and the hand goes there; the turn is made when the hand is out of the way, or after
 * `waitTicks`; the hand keeps its place until the boombox has come round and `settleTicks` more. Each tick of the
 * wait reads the hand against the places reckoned; nothing is looked for. OWN NUMBERS, all four.
 */
export const BOOM_TURN = { mostSteps: 40, nearM: 0.001, waitTicks: 45, settleTicks: 2 };
export const BOOM_CLEAR = { jointM: 0.022, sleeveM: [0.04, 0.066], sleeveStepM: 0.04, marginM: 0.004, stepM: 0.02, mostM: 0.5, ways: 16, acrossCost: 2, wayParts: 6, handle: { halfX: 0.16, z: [-0.028, 0.004] }, pressJointM: 0.013 } as const;
/**
 * A CIGAR OUT OF THE BOX BY THE MOUSE (the lead's B8645 and B8665, Dec 16, 2026: "fix missing playable desktop
 * interactions"). MEASURED before this, night.later, seed 1987: a press on the cigar box took the BOX in the whole
 * hand and no cigar was made, on any press; the shop makes one for an EMPTY hand that closes within 0.25 m of the
 * box's middle (src/shop/cigar.ts, TAKE) and a hand of the mouse closed on nothing only in the bowl of peanuts.
 * A press whose ray meets the TOP of the box that stands on the table, while he has no cigar, is on what is in it:
 * the hand comes `overM` + `fromM` over the top, down to `overM` over it, closes there holding nothing (the hands'
 * system gives a hand that names no thing nothing), stays `waitS`, opens going up again and waits `restS`; the
 * cigar the table has laid beside the box by then is taken as any thing is, by its own grip, where the press of
 * that thing would be let (the same bound). A press on a side of the box, or with a cigar already his, takes the
 * box as before. Past the arm of the leaned shoulder nothing is done, as with the peanut.
 */
/**
 * A TOOL BROUGHT TO THE CIGAR IN HIS OTHER HAND (the lead's B8645: "fix missing playable desktop interactions").
 * The shop cuts the cigar when the cutter's middle is within 0.05 m of its mouth end and that hand's finger closes
 * anew, and lights it when its foot is within 0.1 m of a lit lighter in a hand (src/shop/cigar.ts). The cigar held
 * and its hand left where it is (Tab, the button up), the other hand takes the cutter or the lighter; with the
 * pointer within `pointM` of the cigar the tool's middle is held `cutM` off the mouth end (the cutter) or `flameM`
 * off the foot (the lit lighter): out along the cigar first, then under and beside it; a place is taken only where
 * the wrist is on the arm and APART_M and `clearM` more from the other wrist. With none the tool is carried as it
 * was. A cigar that lies on the table is met the same way. `endM`: an end from the cigar's middle (the shop's
 * CIGAR.foot and CIGAR.mouth). T closes the finger on the cutter (it is worked by the finger as the lighter is).
 * THE OPENER AT THE CAP: the table pops the cap of a sealed beer when the opener, in a hand that does not hold the
 * bottle, is within 0.055 m of the middle of its top for a quarter second (src/scenes/table/beer.ts, THE POP). With
 * the pointer on a beer that stands on the table, or one his other hand holds where it was left, the opener's middle
 * is held `capM` from the middle of its top: over it first, then to the near side and beside it.
 */
/**
 * A BEER OUT OF THE CASE BY THE MOUSE (the lead's B8645 and B8665: "the real mouse ... bottle opener"). The table
 * makes a sealed beer at the grip point of an empty hand that closes in the open top of the standing case
 * (src/scenes/table/beer.ts, beerCaseAt) and the hands' close window gives it, as with a peanut out of the bowl; the
 * opener then pops its cap (MEET). A press whose ray meets the top of the case `inM` inside its outline is on the
 * beers: the hand goes the peanut's way (NUT) over the middle of the top, turned as it carries a standing beer
 * (`radiusM`, `halfM`: the table's bottle), from `fromM` over, and closes with the table's grip point `midOverM` over
 * the top: the beer made there stands in the closing hand. A press on its wall takes the case as before.
 */
export const BEER_OUT = { inM: 0.03, midOverM: 0.06, fromM: 0.1, radiusM: 0.03, halfM: 0.115 };
export const MEET = { pointM: 0.08, cutM: 0.025, flameM: 0.06, clearM: 0.01, endM: 0.065, capM: 0.02 };
export const CIGAR_OUT = { overM: 0.05, fromM: 0.05, waitS: 0.2, restS: 0.6 };
export const NUT = { inM: 0.045, overM: 0.07, inRimM: 0.005, downRad: (65 * Math.PI) / 180, waitS: 0.15 };

export const HOVER: { onArm: boolean } = {
  onArm: (() => {
    try {
      const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
      if (env?.VRPOKER_HANDS_HOVER === "0") return false;
      const search = (globalThis as { location?: { search?: string } }).location?.search;
      return !(typeof search === "string" && new URLSearchParams(search).get("handsHover") === "0");
    } catch {
      return true;
    }
  })(),
};

export const mouseHands = (c: ShowcaseConfig, port: TablePort, options: MouseOptions = {}): MouseHands => {
  const hz = c.clock.tickHz;
  const ticks = (seconds: number) => Math.max(1, Math.round(seconds * hz));
  const feltY = c.seat.tableHeightM;
  /** His head's place over the seat, and his head now: gone from it by his lean (LEAN, below), with his shoulders. */
  const seatHead: Vec3 = [0, c.seat.eyeHeightM, c.seat.tableDiameterM / 2 + 0.3];
  const headAt: Vec3 = [seatHead[0], seatHead[1], seatHead[2]];
  /**
   * THE LEAN (the lead's B8062, B8064, B8077: a physical approach by the mouse, "not an unbounded wrist"). The key
   * held leans his body toward what the pointer was on as the key went down: along the line from the shoulder of
   * the hand the mouse is on, by what leaves that place `easyM` from the shoulder, and by `mostM` at the most.
   * His eyes go with it (the picture and the pointer's line are from where his head is) and so do both shoulders:
   * a press reaches what lies within the arm's length of the LEANED shoulder, so no hand leaves its arm (ruling
   * B1275) and no wrist goes farther than a seated body takes it. What lies past arm + mostM is not reached.
   * `mostM` is a stand-in number (a seated man bent some 50 degrees at the hips), `mPerSecond` how fast the head
   * goes and comes back. THE EYES ENTER NOTHING (the lead's B8085): the head, a ball of `headM`, goes no nearer a
   * thing on the table or a man (the port's solids) than that; where it would, it stays where it is. Sitting back
   * is never stopped. The key let go, a page that loses the keyboard (main.ts lets every held key go), or a seat
   * left: he sits back, and what his hand holds stays in it (it goes where the pointer is, as any carried thing).
   */
  const LEAN = MOUSE_LEAN;
  const headClear = (world: Readonly<World>, at: Vec3): boolean => {
    for (const b of port.solids(world)) if (b.kind === "ball" && dist(at, b.c) < b.r + LEAN.headM) return false;
    for (const t of everything(world)) if (dist(at, t.p) < Math.max(t.radius, t.halfHeight, t.halfLength ?? 0) + LEAN.headM) return false;
    return true;
  };
  const shoulderNow = (side: HandSide, cfg: ShowcaseConfig): Vec3 => add(shoulderOf(side, cfg), s.lean);
  const leanFor = (side: HandSide, to: Vec3): Vec3 => {
    const v = sub(to, shoulderOf(side, c));
    const d = len(v);
    if (!(d > LEAN.easyM) || !Number.isFinite(d)) return [0, 0, 0];
    const by = scale(v, Math.min(LEAN.mostM, d - LEAN.easyM) / d);
    return [by[0], Math.min(0, by[1]), by[2]];
  };
  const fovDeg =
    options.fovDegrees !== undefined && Number.isFinite(options.fovDegrees) && options.fovDegrees > 1 && options.fovDegrees < 179
      ? options.fovDegrees
      : keys.numbers.fovDegrees;
  const tanHalf = Math.tan(((fovDeg * Math.PI) / 180) / 2);
  const aspect =
    options.aspect !== undefined && Number.isFinite(options.aspect) && options.aspect > 0
      ? options.aspect
      : keys.numbers.aspect;
  const N = keys.numbers;
  const MAX_VALID_TICK = 1e9;
  const isValidTick = (tick: number): boolean => Number.isFinite(tick) && tick >= 0 && tick <= MAX_VALID_TICK;
  const queue: { tick: number; event: MouseEvent }[] = [];
  const hand = (side: HandSide): Hand => ({ ...restPose(side, c), holds: null, mode: "free", line: [], lineTick: 0, from: null, stay: null, lift: 0, turn: 0, tip: 0, tipping: false, nut: false, pourInto: null, upWaiting: false, tookAt: null, tookTurn: null, follow: 0, carried: 999, stroke: null, sendTo: null, named: null, sendTurn: 0, sendAbout: null, ways: null, still: 0, calls: null, squeeze: false, pastArm: false });
  // The eyes turn about the line to the middle of the table. Where the view straight ahead is given, they
  // start turned up from that line to it; the drag's limits stay about the line to the table.
  const toTable = norm(sub([0, feltY, 0.12], headAt));
  const downOf = (v: Vec3) => Math.atan2(-v[1], Math.hypot(v[0], v[2]));
  const limit = (N.lookPitchDegrees * Math.PI) / 180;
  const validAhead =
    options.ahead !== undefined &&
    Number.isFinite(options.ahead[0]) &&
    Number.isFinite(options.ahead[1]) &&
    Number.isFinite(options.ahead[2]) &&
    len(options.ahead) > 1e-9;
  const startPitch = validAhead ? clamp(downOf(toTable) - downOf(norm(options.ahead!)), -limit, limit) : 0;
  let s: State = { tick: -1, active: "right", x: 0, y: -0.2, button: false, looking: false, yaw: 0, pitch: startPitch, lean: [0, 0, 0], leanTo: null, watchUp: false, lent: null, left: hand("left"), right: hand("right") };

  // ---- the eyes: looking at the middle of the table, turned by a drag on empty space ----
  const camera = () => {
    const yawed = rot(qAxis([0, 1, 0], s.yaw), toTable);
    const right = norm(cross(yawed, [0, 1, 0]));
    const forward = rot(qAxis(right, s.pitch), yawed);
    return { forward, right, up: cross(right, forward) };
  };
  const ray = (x = s.x, y = s.y): Vec3 => {
    const cam = camera();
    return norm(add(cam.forward, add(scale(cam.right, x * tanHalf * aspect), scale(cam.up, y * tanHalf))));
  };
  const screenOf = (point: Vec3): [number, number] | null => {
    if (!point || !Number.isFinite(point[0]) || !Number.isFinite(point[1]) || !Number.isFinite(point[2])) return null;
    const cam = camera();
    const d = sub(point, headAt);
    const z = dot(d, cam.forward);
    if (!Number.isFinite(z) || z <= 1e-6) return null;
    return [dot(d, cam.right) / z / (tanHalf * aspect), dot(d, cam.up) / z / tanHalf];
  };
  // Bend down as well as forward over a wager. Translation tangent to
  // the lower edge of the view keeps the near felt in frame. Turn the
  // usual lean only as far as the real arm allows, without adding travel.
  const wagerLean = (side: HandSide, wrist: Vec3): Vec3 => {
    const by = leanFor(side, wrist);
    // For a hand placement without a named stroke, keep the felt under
    // the pointer. Travel along its ray only inside the same lean budget
    // and only if the shoulder can still support the requested wrist.
    const eye = s[side].stackEye;
    if (eye && s[side].tookTurn === null) {
      // For a roll, leave room for the empty fist to rise. Intersect the
      // pressed ray with the existing lean sphere, not a new sphere
      // centred on the already-leaned eye.
      const start = sub(eye, seatHead), d = ray(), a = dot(start, d);
      const room = dot(by, by) - dot(start, start);
      if (room > 0 && d[1] < 0) {
        const to = add(start, scale(d, Math.sqrt(a * a + room) - a));
        const shoulder = add(shoulderOf(side, c), to);
        const limit = ARM_FULL_M - Math.sqrt(3) * 1e-7;
        if (dist(wrist, shoulder) <= limit && dist(add(wrist, [0, PUT_UP_M, 0]), shoulder) <= limit)
          return to;
      }
      return by;
    }
    if (!takesPlace() && eye && dist(eye, seatHead) < 1e-7) {
      const along = scale(ray(), len(by));
      if (along[1] < 0 && dist(wrist, add(shoulderOf(side, c), along)) <= ARM_FULL_M - Math.sqrt(3) * 1e-7)
        return along;
    }
    const cam = camera(), n = norm(add(cam.up, scale(cam.forward, tanHalf)));
    if (dot(by, n) <= 0) return by;
    const v = sub(wrist, shoulderOf(side, c)), b = dot(v, n);
    const tangent = sub(v, scale(n, b));
    const d = len(by), r = len(v), t = len(tangent);
    const arm = ARM_FULL_M - Math.sqrt(3) * 1e-7;
    if (t < 1e-9 || r - d >= arm) return by;
    const freedom = Math.acos(clamp((r * r + d * d - arm * arm) / (2 * r * d), -1, 1));
    const bend = Math.max(0, Math.atan2(b, t) - freedom);
    const lent = add(scale(tangent, d * Math.cos(bend) / t), scale(n, d * Math.sin(bend)));
    return lent[1] <= 0 && dist(v, lent) <= ARM_FULL_M - Math.sqrt(3) * 0.5e-7 ? lent : by;
  };
  /** Where the pointer meets the felt (kept on the table and on the player's reach). */
  const aim = (planeY = feltY, eye = headAt): Vec3 => {
    const d = ray();
    const t = d[1] < -1e-6 ? (planeY - eye[1]) / d[1] : 3;
    const p = add(eye, scale(d, Math.min(t, 3)));
    const r = Math.hypot(p[0], p[2]);
    const max = c.seat.tableDiameterM / 2 - 0.03;
    const k = r > max ? max / r : 1;
    return [p[0] * k, planeY, Math.min(p[2] * k, 0.56)];
  };
  /** The thing the pointer is on, nearest the eyes first. */
  const pointedFrom = (world: Readonly<World>, side: HandSide, eye: Vec3, d = ray()): ThingShape | null => {
    const cards = port.playerCards(world);
    let best: { shape: ThingShape; t: number; off: number } | null = null;
    let loose: { shape: ThingShape; t: number; off: number } | null = null;
    // A BOOMBOX IS POINTED AT ON ANY FACE OF ITS OWN BOX THE EYES SEE (the lead's B9696). It is 45 cm wide and 30
    // tall and its `radius` is half its depth, 8.2 cm: from the seat the third one's top lies 10 cm off the ball
    // about its middle, so the pointer on it named nothing (MEASURED, tests/hands.mouse-boombox-top.test.ts).
    // `enter` is how far along the ray its nearest face is met. No other kind's pick is made wider by this.
    const boxes: { shape: ThingShape; t: number; off: number; enter: number }[] = [];
    // (the standing drinks the pointer is on by the rule below, for THE DRINK THE RAY REACHES FIRST)
    const drinks: { shape: ThingShape; t: number; off: number }[] = [];
    const boxEnter = (shape: ThingShape, half: Vec3): number | null => {
      const o = rot(qConj(shape.q), sub(eye, shape.p));
      const v = rot(qConj(shape.q), d);
      return boxEntry(o, v, half);
    };
    const targets = aimTargets(world);
    for (const shape of targets) {
      // The row lying on the felt is taken by a press on any of its cards (each card's own rectangle and
      // ROW_RIM_M around it), not by a press near the one point the hand closes on: the row is 36 cm wide.
      // A port that does not say how long its cards are (the stand-in table of src/hands/fake-table.ts, whose
      // cards lie under one point) keeps the circle about the fan's point below.
      const lyingRow = shape.kind === "fan" && shape.where === "table" ? cards.flatMap((k) => (k.inFan && k.heldBy === null ? [port.shape(world, k.id)] : [])).filter((x): x is ThingShape => x !== null && x.halfLength !== undefined) : [];
      if (lyingRow.length > 0) {
        for (const lying of lyingRow) {
          const normal = rot(lying.q, [0, 1, 0]);
          const fall = dot(d, normal);
          if (Math.abs(fall) < 1e-6) continue;
          const t = dot(sub(lying.p, eye), normal) / fall;
          if (t <= 0) continue;
          const on = rot(qConj(lying.q), sub(add(eye, scale(d, t)), lying.p));
          if (Math.abs(on[0]) > lying.radius + ROW_RIM_M || Math.abs(on[2]) > lying.halfLength! + ROW_RIM_M) continue;
          const off = Math.hypot(on[0], on[2]);
          if (!best || off < best.off - 1e-9) best = { shape, t, off };
        }
        continue;
      }
      const card = cards.find((k) => k.id === shape.id);
      const held = world.hands.left.holds === shape.id ? "left" : world.hands.right.holds === shape.id ? "right" : null;
      if (held !== null) continue;
      // The port also offers a settled fifth card beside a fan in the other hand.
      if (card?.inFan && card.heldBy !== other(side) &&
          !(card.onFelt && card.atRest && !card.pastLine && cards.some(c => c.inFan && c.heldBy === other(side)))) continue;
      const to = sub(shape.p, eye);
      const t = dot(to, d);
      if (t <= 0) continue;
      const off = len(sub(to, scale(d, t)));
      // Two refused discards may land almost exactly on one another. The
      // hidden card's centre can be closer to the ray. Test the visible
      // surface in card coordinates, including the ends outside the usual
      // pickup circle. No extra rim: even a narrow exposed strip is playable.
      if (card && !card.inFan && card.onFelt && card.heldBy === null && shape.halfLength !== undefined) {
        const at = boxEnter(shape, [shape.radius, shape.halfHeight, shape.halfLength]);
        if (at !== null && (!loose || at < loose.t - 1e-9 || (Math.abs(at - loose.t) <= 1e-9 && shape.id < loose.shape.id))) {
          loose = { shape, t: at, off };
        }
      }
      if (shape.kind === "boombox" && shape.boxHalf) {
        const enter = boxEnter(shape, shape.boxHalf);
        if (enter === null) continue;
        boxes.push({ shape, t, off, enter });
        continue;
      }
      if (off > Math.max(shape.radius, 0.025)) continue;
      if (shape.where === "table" && shape.kind === "glass" && standsTall(shape) && rot(shape.q, [0, 1, 0])[1] > 0.9) drinks.push({ shape, t, off });
      // the one the pointer is most squarely on (the cards of a fan overlap); then the nearer one
      if (!best || off < best.off - 1e-9 || (Math.abs(off - best.off) <= 1e-9 && (t < best.t - 1e-9 || (Math.abs(t - best.t) <= 1e-9 && shape.id < best.shape.id)))) best = { shape, t, off };
    }
    // Leave dealt rows, fans and prop priorities alone. A die's generous
    // 25 mm pickup circle can cover a visible card even when the ray misses
    // the 16 mm cube entirely. Keep a hit on the die itself, not its padding.
    if (loose) {
      const pick = best?.shape;
      if (!pick || cards.some(k => k.id === pick.id && !k.inFan && k.onFelt && k.heldBy === null)) best = loose;
      else if (pick.kind === "die" && pick.where === "table") {
        const at = boxEnter(pick, [pick.radius, pick.halfHeight, pick.radius]);
        if (at === null || at > loose.t) best = loose;
      }
    }
    // The boombox whose face the ray meets first. A thing the pointer is on in its own ring, any part of which is
    // nearer the eyes than that face, keeps the press (a lighter on the floor before it); one wholly behind the
    // face is not seen there, and the box is taken.
    boxes.sort((a, b) => a.enter - b.enter || (a.shape.id < b.shape.id ? -1 : 1));
    const box = boxes[0];
    if (box && (!best || best.t - Math.max(best.shape.radius, best.shape.halfHeight, best.shape.halfLength ?? 0) > box.enter)) best = { shape: box.shape, t: box.t, off: box.off };
    // THE DRINK THE RAY REACHES FIRST IS NOT PASSED OVER FOR A LOW THING BEHIND IT (the lead's B11429 and B11453,
    // Dec 18, 2026: "whether a visible ray first reaches the glass wall or cap vs the bundle"). MEASURED before this
    // (tests/shop.rail-glass-pick.test.ts, seed 1987): the glass he paid for stood at the left rail, (-0.236, 0.095);
    // the pointer on the middle of its rim, the ray entered the glass there, 918.5 mm from his eyes, and went on to
    // Vince's bundle 92 mm behind it (entered at 994.4 mm). The pick takes the middle least far from the ray: the
    // bundle's, 15.8 mm, before the glass's own, 38.8 mm of its 39.0; three presses of six took nothing. So when the
    // thing picked lies on the table and has its top under the drink's (a bundle, a card, a lighter: MEASURED too,
    // the lighter behind the glass at his own place was taken for the glass's rim), and a standing upright
    // drink is itself pointed at by the rule above, and the ray meets that drink's own wall or top (its upright
    // cylinder, at its own height: no disk at any other height) before it meets the picked thing, the drink is
    // taken. A ray that meets the low thing first, or misses the drink's cylinder, picks as before; no thing is
    // pointed at that was not before, and no reach is changed. A GLASS ONLY: its cylinder is the glass. A bottle's is
    // not the bottle (the neck is thinner than the body the radius is of): MEASURED with the bottles in this rule,
    // tests/hands.mouse-beer.test.ts went red, the opener laid by the beer was no longer taken ("the opener is taken
    // again after it was laid: expected null not to be null"); green with the glass alone.
    if (best && best.shape.where === "table" && drinks.length > 0) {
      const meets = (o: ThingShape): number | null => {
        const ox = eye[0] - o.p[0];
        const oz = eye[2] - o.p[2];
        const A = d[0] * d[0] + d[2] * d[2];
        let t0 = 0;
        let t1 = Infinity;
        if (A < 1e-12) {
          if (ox * ox + oz * oz > o.radius * o.radius) return null;
        } else {
          const B = 2 * (ox * d[0] + oz * d[2]);
          const D = B * B - 4 * A * (ox * ox + oz * oz - o.radius * o.radius);
          if (D < 0) return null;
          t0 = (-B - Math.sqrt(D)) / (2 * A);
          t1 = (-B + Math.sqrt(D)) / (2 * A);
        }
        if (Math.abs(d[1]) < 1e-9) {
          if (Math.abs(eye[1] - o.p[1]) > o.halfHeight) return null;
        } else {
          const a = (o.p[1] + o.halfHeight - eye[1]) / d[1];
          const b = (o.p[1] - o.halfHeight - eye[1]) / d[1];
          t0 = Math.max(t0, Math.min(a, b));
          t1 = Math.min(t1, Math.max(a, b));
        }
        return t0 < t1 && t0 > 0 ? t0 : null;
      };
      const low = best.shape;
      const lowAt = meets(low) ?? best.t;
      let first: { shape: ThingShape; t: number; off: number; at: number } | null = null;
      for (const g of drinks) {
        if (low.p[1] + low.halfHeight >= g.shape.p[1] + g.shape.halfHeight) continue;
        const at = meets(g.shape);
        if (at === null || at >= lowAt - 1e-9) continue;
        if (!first || at < first.at - 1e-9 || (Math.abs(at - first.at) <= 1e-9 && g.shape.id < first.shape.id)) first = { ...g, at };
      }
      if (first) best = { shape: first.shape, t: first.t, off: first.off };
    }
    // B9930: the whole rim disk hides low objects beyond the bowl, full or
    // empty. The smaller nutPointed circle still decides peanut vs bowl.
    if (best && best.shape.where === "table" && best.shape.kind !== "peanut_bowl" && d[1] < -1e-6) {
      const picked = best.shape;
      for (const bowl of everything(world)) {
        if (bowl.kind !== "peanut_bowl" || bowl.where !== "table") continue;
        const rim = bowl.p[1] + bowl.halfHeight;
        const enter = (rim - eye[1]) / d[1];
        if (enter <= 0 || best.t <= enter || picked.p[1] + picked.halfHeight >= rim) continue;
        if (Math.hypot(picked.p[0] - bowl.p[0], picked.p[2] - bowl.p[2]) <= bowl.radius) continue;
        if (Math.hypot(eye[0] + d[0] * enter - bowl.p[0], eye[2] + d[2] * enter - bowl.p[2]) <= bowl.radius) return bowl;
      }
    }
    // A STACK OF HIS THAT LIES UNDER ANOTHER IS NOT TAKEN OUT FROM UNDER IT: THE PRESS TAKES THE TOP STACK OF THAT PILE
    // (the lead's B4120 and B4132, Dec 8, 2026; the table's row tests/table.mousepress.test.ts and the hands' row
    // tests/hands.mouse-pile.test.ts). The pointer is most squarely on the stack whose middle it is nearest, a lower
    // one of a pile too, and the hand comes in level for a flat thing, so it went through the stacks over it.
    // MEASURED before this (night.later, seed 1987): the stacks over the pressed one pushed up to 113.9 mm before
    // the hold. The top stack is the highest of his stacks on the table whose middle lies within the pointed stack's
    // radius of its middle, seen from above (the table's builder's scratch trial, his numbers in the row).
    if (best) {
      const his = port.playerMoney(world);
      if (his.some((m) => m.id === best!.shape.id)) {
        let top = best.shape;
        for (const over of targets) {
          if (over.where !== "table" || !his.some((m) => m.id === over.id)) continue;
          if (Math.hypot(over.p[0] - best.shape.p[0], over.p[2] - best.shape.p[2]) < best.shape.radius && over.p[1] > top.p[1] + 1e-6) top = over;
        }
        return top;
      }
    }
    // A mouse take names one id, so resolve paper under the actual viewing
    // ray before the grip. An exposed corner still belongs to the lower print.
    if (best?.shape.kind === "print") {
      return exposedPrint(best.shape, everything(world), eye, d, s =>
        (s.owner === "You" || s.owner === null) && world.hands.left.holds !== s.id && world.hands.right.holds !== s.id);
    }
    return best ? best.shape : null;
  };
  const pointed = (world: Readonly<World>, side: HandSide) => pointedFrom(world, side, headAt);
  const onRestingStack = (world: Readonly<World>, shape: ThingShape | null, eye: Vec3) => {
    if (!desktopStack(shape) || shape?.where !== "table" || !shape.flatHalf || shape.reserved ||
        !port.playerMoney(world).some(m => m.id === shape.id)) return false;
    const inv = qConj(shape.q);
    const half: Vec3 = [shape.flatHalf[0], shape.halfHeight, shape.flatHalf[1]];
    return boxEntry(rot(inv, sub(eye, shape.p)), rot(inv, ray()), half) !== null;
  };
  // Pause a returning shoulder, never grab from a saved ray. The live
  // ray must enter the roll's inscribed ball before any intervening box.
  const onRestingCash = (world: Readonly<World>, shape: ThingShape | null) => {
    if (shape?.kind !== "roll") return onRestingStack(world, shape, headAt);
    if (shape.owner !== "You" || shape.where !== "table" || shape.reserved ||
        !port.playerMoney(world).some(m => m.id === shape.id) || pullPointed(world) || theirsPointed(world)) return false;
    const d = ray(), v = sub(shape.p, headAt), t = dot(v, d);
    const r = Math.min(shape.radius, shape.halfHeight, ...(shape.rollHalf ?? [] as number[]));
    const gap = r * r - dist(v, scale(d, t)) ** 2;
    if (t <= r || gap <= 0) return false;
    const hit = t - Math.sqrt(gap);
    return !everything(world).some(o => {
      if (o.id === shape.id) return false;
      const inv = qConj(o.q);
      const [x, z] = o.flatHalf ?? o.rollHalf ?? [o.radius, o.halfLength ?? o.radius];
      const at = boxEntry(rot(inv, sub(headAt, o.p)), rot(inv, d), o.boxHalf ?? [x, o.halfHeight, z]);
      return at !== null && at <= hit;
    });
  };
  // A returning shoulder can slide the next pile away between aiming and
  // clicking, even before a wager has crossed the line. While sorting, let
  // the pointer pass over the wide ends of the notes without pinning them.
  // Only an aim near the middle of the band steadies the view. This is not
  // a pickup radius: the live top and the full box still decide the press.
  const steadyCashAim = (world: Readonly<World>, shape: ThingShape | null) => {
    if (!shape || !onRestingCash(world, shape)) return false;
    if (shape.kind === "roll" || port.playerMoney(world).some(m => m.pastLine)) return true;
    if (!shape.flatHalf) return false;
    const d = ray(), v = sub(shape.p, headAt);
    if (dist(v, scale(d, dot(v, d))) < Math.min(...shape.flatHalf) / 4) return true;
    // A pointer centred on a supporting band can see the top slightly
    // off centre. Movement may start one pause, never renew it. A still
    // pointer may only keep that pause while the live face stays visible.
    const paused = s.stackAimUntil !== undefined && s.tick < s.stackAimUntil;
    if (s.moved === s.tick ? paused : !paused) return false;
    if (s.reachReturn !== s.active || s.xrReturn || s.seatReturn ||
        s.left.mode !== "free" || s.right.mode !== "free" ||
        dist(graspPose(s.active, c, shape).p, shoulderNow(s.active, c)) > ARM_FULL_M) return false;
    const targets = aimTargets(world);
    const supported = targets.some(o => {
      if (!o.flatHalf || !desktopStack(o) || Math.abs(shape.p[1] - shape.halfHeight - o.p[1] - o.halfHeight) > 1e-6 ||
          Math.hypot(o.p[0] - shape.p[0], o.p[2] - shape.p[2]) >= o.radius) return false;
      const to = sub(o.p, headAt);
      return dist(to, scale(d, dot(to, d))) < Math.min(...o.flatHalf) / 4 &&
        onRestingStack(world, o, headAt) && supportsStack(outlineOf(shape.p, shape.q, shape), o);
    });
    if (!supported || pullPointed(world) || theirsPointed(world)) return false;
    return clearStackTop(shape, targets, d);
  };
  const clearStackTop = (shape: ThingShape, targets: readonly ThingShape[], d: Vec3, behind?: ThingShape | null) => {
    if (!shape.flatHalf) return false;
    // The live ray must enter the upper face first, not another item.
    const inv = qConj(shape.q), local = rot(inv, sub(headAt, shape.p)), dir = rot(inv, d);
    if (dir[1] >= -1e-9) return false;
    const hit = (shape.halfHeight - local[1]) / dir[1];
    const along = Math.abs(local[0] + hit * dir[0]);
    if (hit <= 0 || along > shape.flatHalf[0] || Math.abs(local[2] + hit * dir[2]) > shape.flatHalf[1]) return false;
    // B14317: only a protruding printed end can override a direct keys
    // pick. A diagonal hit near the long edge is not necessarily an end.
    if (behind?.kind === "keys" && along <= shape.radius) return false;
    if (behind && dot(sub(behind.p, headAt), d) - behind.radius <= hit) return false;
    return !targets.some(o => {
      if (o.id === shape.id) return false;
      const q = qConj(o.q), [x, z] = o.flatHalf ?? o.rollHalf ?? [o.radius, o.halfLength ?? o.radius];
      const at = boxEntry(rot(q, sub(headAt, o.p)), rot(q, d), o.boxHalf ?? [x, o.halfHeight, z]);
      return at !== null && at <= hit;
    });
  };
  // B14217: the ends of a turned note extend outside its short-radius
  // pickup circle. On button-down only, a press on the actual upper face
  // can fill a miss or beat the keys behind it. Never pull out a support.
  const noteEnd = (world: Readonly<World>, pick: ThingShape | null): ThingShape | null => {
    if (!HOVER.onArm || BOUND.on || s.watchUp || s.looking || s.recline || world.ui.screen !== "seated" ||
        world.game.over || (pick && (pick.kind !== "keys" || pick.reserved || pick.where !== "table")) ||
        pullPointed(world) || theirsPointed(world)) return null;
    const targets = aimTargets(world), d = ray();
    if (d[1] >= 0) return null;
    const money = port.playerMoney(world);
    for (const stack of targets) {
      if (!desktopStack(stack) || stack.where !== "table" || stack.reserved || !stack.flatHalf ||
          !money.some(m => m.id === stack.id && !m.pastLine) || !port.settledOnTable?.(world, stack.id) ||
          !clearStackTop(stack, targets, d, pick)) continue;
      const band = outlineOf(stack.p, stack.q, stack);
      if (!targets.some(o => o.kind === "stack" && o.where === "table" && o.p[1] > stack.p[1] &&
          supportsStack(band, o))) return stack;
    }
    return null;
  };
  // Keep a second drag in the first press's coordinates as we sit back
  // only on a direct hit on the top of a resting pile. The current view
  // must agree or be empty: never reach through a different visible prop.
  const pressTarget = (world: Readonly<World>, side: HandSide, comingAway = false) => {
    const shape = pointed(world, side), h = s[side];
    // B14322: events run before stackEye passes to stackReturn. On the
    // first empty tick only, a stationary re-press can take back the exact
    // stack this line put down, never a new target in either view.
    const opening = comingAway && !shape && !s.stackReturn && h.lineTick === 1 && h.line[0]?.holds === null &&
      h.stackAim?.[0] === s.x && h.stackAim[1] === s.y && h.cashMove === s.moved &&
      !pullPointed(world) && !theirsPointed(world) ? h.line.at(-1)?.putDownEnd : undefined;
    const eye = s.stackReturn ?? (opening ? h.stackEye : undefined);
    if ((!shape || desktopStack(shape)) && eye && !s.leanTo && !s.recline && !s.pressReach && !s.looking &&
        s.left.holds === null && s.right.holds === null) {
      const next = pointedFrom(world, side, eye);
      if (next && (!opening || opening === next.id) && (!shape || shape.id === next.id) &&
          onRestingStack(world, next, eye)) return { shape: next, eye };
    }
    return { shape, eye: headAt };
  };

  // ---- what each hand aims for when no line is being played ----
  /**
   * EVERY THING'S SHAPE IS READ ONCE A STEP. The world a step is given does not change while the step is made, and
   * the port's list of every thing's shape is asked for by the hover, the carry, the stroke's line and the push,
   * for each hand. MEASURED before this (Dec 6, 2026, the reach's bench on the real table, the mouse's hands empty
   * through the 3,445 ticks up to his ante): 40.3% of the whole time was in the port's list, asked 4 times a tick
   * and more. Inside a step the list is made on the first asking and kept to the step's end; outside a step it is
   * made on each asking, as before.
   */
  let stepping = false;
  let shapesNow: ThingShape[] | null = null;
  let targetsNow: ThingShape[] | null = null;
  /**
   * THE THING IN A MAN'S HAND THE POINTER IS ON (the lead's B8077, B8139): the nearest to the eye of the things the
   * port says the men hold (TablePort.theirs) that the pointer's line passes within its own size of. It is reached
   * for and closed on (touch, below), never taken: the hand names no hold, and the table says the contact.
   */
  const theirsPointed = (world: Readonly<World>, d = ray()): ThingShape | null => {
    let best: ThingShape | null = null;
    let bestT = Number.POSITIVE_INFINITY;
    for (const shape of port.theirs?.(world) ?? []) {
      const to = sub(shape.p, headAt);
      const t = dot(to, d);
      if (!(t > 0) || t >= bestT) continue;
      const off = len(sub(to, scale(d, t)));
      if (off > Math.max(shape.radius, shape.halfHeight, shape.halfLength ?? 0)) continue;
      best = shape;
      bestT = t;
    }
    return best;
  };
  /**
   * THE HANDLE OF A CHAIN THE POINTER IS ON (the lamp's; TablePort.pulls): the pointer's line passes within
   * PULL.pointM of it. A press there sends the hand to pinch it and draw it down once (pull, below).
   */
  type Pull = NonNullable<ReturnType<NonNullable<TablePort["pulls"]>>>[number];
  const pullPointed = (world: Readonly<World>, d = ray()): Pull | null => {
    for (const one of port.pulls?.(world) ?? []) {
      const to = sub(one.p, headAt);
      const t = dot(to, d);
      if (t > 0 && len(sub(to, scale(d, t))) <= PULL.pointM) return one;
    }
    return null;
  };
  // A locked price is a target for the pointer only. Do not offer it as a
  // support, an obstacle or a second hold to other mouse gestures. Read the
  // table just once per step even if both lists are needed.
  const aimTargets = (world: Readonly<World>): ThingShape[] =>
    stepping ? (targetsNow ??= port.all(world, "aim")) : port.all(world, "aim");
  const everything = (world: Readonly<World>): ThingShape[] => {
    if (!stepping) return port.all(world);
    if (!shapesNow) {
      const targets = aimTargets(world);
      shapesNow = targets.some(t => t.reserved) ? targets.filter(t => !t.reserved) : targets;
    }
    return shapesNow;
  };
  const held = (world: Readonly<World>, h: Hand): ThingShape | null => (h.holds ? port.shape(world, h.holds) : null);
  // A normal button up plays poker. Only a deliberate key press can toss money or cards at a man.
  const pokerToss = (world: Readonly<World>, shape: ThingShape | null): boolean =>
    !!shape && ((shape.owner === "You" && (shape.kind === "stack" || shape.kind === "roll")) ||
      shape.kind === "fan" || (shape.kind === "card" && port.playerCards(world).some(card => card.id === shape.id)));
  // A press on the felt can still lay the fan down. Distinguish it from a press
  // on any of the cards in the raised hand, not just the fan's grip point.
  const onHeldPoker = (world: Readonly<World>, side: HandSide, shape: ThingShape) => {
    const d = ray();
    const on = (part: ThingShape | null) => {
      if (!part) return false;
      const [x, z] = part.flatHalf ?? part.rollHalf ?? [part.radius, part.halfLength ?? part.radius];
      const inv = qConj(part.q);
      return boxEntry(rot(inv, sub(headAt, part.p)), rot(inv, d),
        [x + ROW_RIM_M, part.halfHeight + ROW_RIM_M, z + ROW_RIM_M]) !== null;
    };
    if (shape.kind !== "fan") return on(shape);
    const cards = port.playerCards(world).filter(k => k.inFan && k.heldBy === side);
    return cards.length ? cards.some(k => on(port.shape(world, k.id))) : on(shape);
  };
  /**
   * A HELD THING IS KEPT OUT OF A THING THAT STANDS (the lead's B1603, 3 and B1649, 2: "a held stack stands 49.48 mm
   * inside the bottle's outline"). MEASURED before this, real table, seed 2 at his ante: a stack held at the
   * pointer's place (0.3, 0.2) stood 49.48 mm inside the whiskey bottle's outline on 76 ticks of the carry and 6
   * from the button's up. Seen from above, the held thing's circle (ThingShape.radius: a flat thing's half width)
   * is kept HELD_CLEAR_M from the circle of every thing that stands (standsTall) whose top is over the held
   * thing's underside: the place asked is put out along the line from that thing's axis. A hand lifted so that the
   * thing's underside is over the top goes over.
   */
  const HELD_CLEAR_M = 0.002;
  const boomLift = (world: Readonly<World>) => everything(world).reduce((m, o) =>
    o.where === "table" && o.kind !== "boombox" ? Math.max(m, o.p[1] + o.halfHeight - feltY + 0.012) : m, 0.03);
  /**
   * A GLASS IN ONE HAND IS KEPT OUT OF THE GLASS IN THE OTHER (the lead's B12357: "overlap of two separately held
   * glasses"; "no spontaneous noise or shift"). MEASURED before this on 04f6fba75 (tests/hands.mouse-two-glasses.test.ts:
   * the served glass latched in one hand 12 mm over his own, his own taken by the other): his own rose into it, one
   * upright tumbler inside the other on 15 ticks, 23.3 mm at the deepest, and the table said a clink nobody made.
   * What stands (stoodBy) is not asked: a glass in a hand has room under it. Read as two upright tumblers kept
   * OTHER_GLASS_M apart (over the table's CLINK.touchM, 3 mm, so that the hands' own way makes no clink):
   * - the pointer's place, at a height where the two would lap, is put beside the other glass (besideOtherGlass);
   * - a step that would put the carried glass in the other: where it is under or over it now, it goes across as
   *   asked and no nearer in height; where it is beside it now, it goes up or down as asked and no nearer across
   *   the felt (clearOfOtherGlass). The hand that holds the other glass is not moved.
   */
  const OTHER_GLASS_M = 0.004;
  /**
   * A CLINK OF HIS OWN MAKING (the lead, 4:16 AM: "do not lose deliberate clinks. Allow one clink on deliberate
   * motion only, not on the automatic sit-back"). Where the pointer has moved since this hand took the glass and
   * since the body last moved (State.leanMoved), a glass beside the other may come to TOUCH_GLASS_M of its side,
   * inside the table's CLINK.touchM, at the speed he gave it: the table says the clink. Else OTHER_GLASS_M, and
   * no nearer than it is.
   */
  const TOUCH_GLASS_M = 0.001;
  const byPointer = (h: Hand): boolean =>
    s.moved !== undefined && s.tick - s.moved < h.carried && (s.leanMoved === undefined || s.moved > s.leanMoved);
  const otherGlass = (world: Readonly<World>, side: HandSide, shape: ThingShape | null): ThingShape | null => {
    const id = world.hands[other(side)].holds;
    const o = shape && shape.kind === "glass" && id !== null && id !== shape.id ? port.shape(world, id) : null;
    return o && o.kind === "glass" ? o : null;
  };
  const besideOtherGlass = (world: Readonly<World>, side: HandSide, h: Hand, shape: ThingShape, at: Vec3, y: number): Vec3 => {
    const o = otherGlass(world, side, shape);
    if (!o || Math.abs(y - o.p[1]) >= o.halfHeight + shape.halfHeight + OTHER_GLASS_M) return at;
    const was = add(h.p, rot(h.q, carriedAt(gripFor(side, shape))));
    const stood = Math.hypot(was[0] - o.p[0], was[2] - o.p[2]);
    // (his own move, his glass beside the other now: the place stays where he put it; the step stops at the touch)
    if (byPointer(h) && o.halfHeight + shape.halfHeight - Math.abs(was[1] - o.p[1]) > o.radius + shape.radius - stood) return at;
    const need = o.radius + shape.radius + OTHER_GLASS_M + 1e-4;
    const d = Math.hypot(at[0] - o.p[0], at[2] - o.p[2]);
    if (d >= need) return at;
    // out on the side the carried glass is on: no way across under the other glass, none round it. (MEASURED with the
    // place put out toward the place asked: his own, taken from under the served glass, went across under it to the
    // far side and clinked on the whiskey bottle there, tick 1415.) On the axis itself: toward the place asked, or
    // back toward the player.
    const [fx, fz, f] = stood > 1e-6 ? [was[0], was[2], stood] : [at[0], at[2], d];
    const ux = f > 1e-6 ? (fx - o.p[0]) / f : 0;
    const uz = f > 1e-6 ? (fz - o.p[2]) / f : 1;
    return [o.p[0] + ux * need, at[1], o.p[2] + uz * need];
  };
  const clearOfOtherGlass = (world: Readonly<World>, side: HandSide, h: Hand, next: Vec3, q: Quat, top: number): Vec3 => {
    const shape = held(world, h);
    const o = otherGlass(world, side, shape);
    if (!shape || !o) return next;
    const inHand = carriedAt(gripFor(side, shape));
    const was = add(h.p, rot(h.q, inHand));
    const now = add(next, rot(q, inHand));
    const need = o.radius + shape.radius + OTHER_GLASS_M;
    const high = o.halfHeight + shape.halfHeight + OTHER_GLASS_M;
    const off = (v: Vec3): number => Math.hypot(v[0] - o.p[0], v[2] - o.p[2]);
    if (off(now) >= need || Math.abs(now[1] - o.p[1]) >= high) return next;
    const wasHigh = Math.abs(was[1] - o.p[1]);
    const tall = o.halfHeight + shape.halfHeight;
    // (which it is now: the way out that is shorter. MEASURED with "under" read as heights not lapping at all: the
    // take lifts his own to 85.0 mm under the middle of a glass held 12 mm over it, less a float's hair; it read as
    // beside, and rose into it on 11 ticks, 17.2 mm.)
    if (tall - wasHigh <= o.radius + shape.radius - off(was)) {
      // under it or over it: across as asked, no nearer in height (what laps already is taken out, a top step a tick)
      const sign = was[1] < o.p[1] ? -1 : 1;
      const least = wasHigh >= tall ? wasHigh : Math.min(tall + 1e-5, wasHigh + top);
      const y = o.p[1] + sign * Math.min(high, Math.max(least, sign * (now[1] - o.p[1])));
      return [next[0], next[1] + y - now[1], next[2]];
    }
    // beside it: up or down as asked, no nearer across the felt
    const stood = off(was);
    const near = o.radius + shape.radius + (byPointer(h) ? TOUCH_GLASS_M : OTHER_GLASS_M);
    const ring = stood >= near - 1e-6 ? near + 1e-6 : stood;
    const d = off(now);
    if (d >= ring) return next;
    const from = d > 1e-6 ? now : was;
    const e = d > 1e-6 ? d : stood;
    if (e <= 1e-6) return [next[0] + was[0] - now[0], next[1], next[2] + was[2] - now[2]];
    return [next[0] + o.p[0] + ((from[0] - o.p[0]) / e) * ring - now[0], next[1], next[2] + o.p[2] + ((from[2] - o.p[2]) / e) * ring - now[2]];
  };
  /**
   * THE TAKE'S LIFT (the line's last leg, before the carry) stops OTHER_GLASS_M under a glass the other hand holds
   * over it, and never under where the leg began. MEASURED before this (ttD4, tick 1397): the lift's 12 mm put his
   * own glass 35 micrometres into the served glass latched 12 mm over it.
   */
  const underOtherGlass = (world: Readonly<World>, side: HandSide, h: Hand, least: number): Vec3 => {
    const shape = held(world, h);
    const o = otherGlass(world, side, shape);
    if (!shape || !o) return h.p;
    const at = add(h.p, rot(h.q, carriedAt(gripFor(side, shape))));
    if (at[1] >= o.p[1] || Math.hypot(at[0] - o.p[0], at[2] - o.p[2]) >= o.radius + shape.radius) return h.p;
    const over = at[1] - (o.p[1] - o.halfHeight - shape.halfHeight - OTHER_GLASS_M);
    return over > 0 ? [h.p[0], Math.max(least, h.p[1] - over), h.p[2]] : h.p;
  };
  const stoodBy = (world: Readonly<World>, shape: ThingShape, underY: number): ThingShape[] =>
    everything(world).filter((o) => o.id !== shape.id && o.where === "table" && standsTall(o) && underY < o.p[1] + o.halfHeight - 1e-6);
  const clearOfStanding = (world: Readonly<World>, shape: ThingShape, at: Vec3, underY: number): Vec3 => {
    const by = stoodBy(world, shape, underY);
    if (by.length === 0) return at;
    let x = at[0];
    let z = at[2];
    for (let pass = 0; pass < 4; pass++) {
      let moved = false;
      for (const o of by) {
        const need = o.radius + shape.radius + HELD_CLEAR_M;
        const d = Math.hypot(x - o.p[0], z - o.p[2]);
        if (d >= need) continue;
        // on the axis itself: back toward the player
        const ux = d > 1e-6 ? (x - o.p[0]) / d : 0;
        const uz = d > 1e-6 ? (z - o.p[2]) / d : 1;
        x = o.p[0] + ux * (need + 1e-6);
        z = o.p[2] + uz * (need + 1e-6);
        moved = true;
      }
      if (!moved) break;
    }
    return x === at[0] && z === at[2] ? at : [x, at[1], z];
  };
  /**
   * HIS CASH IN HIS HAND GOES OVER LYING MONEY, NOT THROUGH IT (the lead's B10234: "earlier lift moving over lying
   * money"). The carry's height is the felt's (30 mm over it) and the keep-out above reads only what stands. MEASURED
   * before this, tests/table.award-early-pickup.test.ts, seed 7. T: a stack taken from the top of his pile (809.0 mm,
   * lifted to 821.1) was carried off sideways and down at once, and was inside the three stacks under it on ticks
   * +176..+178. U: carried clear and back over that pile with the pointer at rest over it, it went through a stack of
   * his other pile on 11 ticks and stood inside a stack of the pile on 73.
   * So the step of a hand that carries a stack or a roll is read against every lying stack and roll the table offers,
   * for where the held thing will be at the step's end (the wrist's turn at that step counted):
   *   over one, it goes no lower than OVER_MONEY_M over its top; it comes down when it is off it;
   *   beside one and under that height with the step ending over it, the hand makes no step across: it rises where
   *   it is, OVER_MONEY_RISE_M a tick, and goes across when it is over.
   * And the place the hand is asked to is no lower than that over every such stack that is under the held thing or
   * within OVER_MONEY_WAY_M of its straight way across the felt to that place (wayOverMoney), so the hand does not
   * come down between two stacks of a loose pile. (MEASURED with the step's rule alone: coming to a pile of 12 from
   * the side the stack went up 10 mm, down 4.3, up 10, down 5.6, up 10 and up 8.3 on six ticks.)
   * A lying stack the held one is already inside (one that came to lie where the hand has a stack: the early take)
   * is not this rule's. The place asked across the felt, the lay-down and the throw are not changed.
   */
  const OVER_MONEY_WAY_M = 0.005;
  const OVER_MONEY_M = 0.002;
  const OVER_MONEY_RISE_M = 0.01;
  const isCash = (shape: ThingShape): boolean => shape.kind === "stack" || shape.kind === "roll";
  // (WHERE THE HELD THING IS READ: in its low seat in the hand, where it lies as it is taken and laid (grips.ts,
  // takeAt), not where it is on this tick. Held level it is 29.4 mm higher in the hand, and the hand's system brings
  // it down into the low seat in one tick as it comes over a thing (system.ts, LEVEL_LAID): read where it is, it
  // would be over the pile on one tick and in it on the next. OVER_MONEY_M is that rule's own 2 mm (fromM), so a
  // stack carried over money stays in its seat. A thing with no low seat is read where it is in the hand.)
  const lowSeat = (side: HandSide, cash: ThingShape, now: { p: Vec3; q: Quat }): Vec3 =>
    (isFlatCore(cash) ? gripFor(side, cash).takeAt : undefined) ?? rot(qConj(now.q), sub(cash.p, now.p));
  // The pickup disc misses the ends of a bill. Test the actual turned
  // rectangle against the round glass, not the square around its base.
  const bandAtGlass = (cash: ThingShape, p: Vec3, turn: Quat, glass: ThingShape, gap: number) => {
    if (!cash.flatHalf) return false;
    const half: Vec3 = [cash.flatHalf[0], 0, cash.flatHalf[1]];
    const d = rot(qAxis([0, 1, 0], -yawAbout(turn)), [glass.p[0] - p[0], 0, glass.p[2] - p[2]]);
    return outOfBox(d, scale(half, -1), half) < glass.radius + gap;
  };
  // A stack's grab circle misses the tips of the notes. Use the grip's turn,
  // not the turn of a resting stack, when looking a tick ahead (B10726).
  const cashOver = (cash: ThingShape, p: Vec3, turn: Quat, o: ThingShape, beside = 0): boolean =>
    cash.kind === "stack" && cash.flatHalf
      ? supportsStack(outlineOf(p, turn, cash), o, beside)
      : Math.hypot(p[0] - o.p[0], p[2] - o.p[2]) < cash.radius + o.radius + beside;
  const overLyingMoney = (world: Readonly<World>, side: HandSide, h: Hand, next: Vec3, q: Quat): Vec3 => {
    const cash = held(world, h);
    if (!cash || !isCash(cash)) return next;
    const lying = everything(world).filter((o) => o.id !== cash.id && o.where === "table" && isCash(o));
    if (lying.length === 0) return next;
    const now = world.hands[side].wrist;
    const inHand = lowSeat(side, cash, now);
    const low = add(now.p, rot(now.q, inHand));
    const local = world.hands.more[side].thingInHand?.q ?? qMul(qConj(now.q), cash.q);
    const turn = qMul(q, local);
    const before = qMul(now.q, local);
    let out = next;
    for (let pass = 0; pass < 3; pass++) {
      let changed = false;
      for (const o of lying) {
        const at = add(out, rot(q, inHand));
        const high = cash.halfHeight + o.halfHeight;
        const need = o.p[1] + high + OVER_MONEY_M;
        if (at[1] >= need - 1e-9 || !cashOver(cash, at, turn, o)) continue;
        if (Math.abs(cash.p[1] - o.p[1]) < high && cashOver(cash, cash.p, cash.q, o)) continue;
        const over = cashOver(cash, low, before, o);
        if (over && low[1] < o.p[1]) continue;
        // (within half a millimetre of that height it is over: the wrist's place is kept to a rounded number)
        if (over || low[1] >= need - 5e-4) out = [out[0], out[1] + (need - at[1]), out[2]];
        else out = [now.p[0], now.p[1] + Math.min(need - low[1], OVER_MONEY_RISE_M), now.p[2]];
        changed = true;
      }
      if (!changed) break;
    }
    // The solid wrist, not the old aim below the pile, is the start of
    // this step. Spend its length on the rise first, then the horizontal.
    if (cash.kind !== "stack") return out;
    // A tilted band can clear the roll at its centre and still cut it
    // with its underside. Project the finite cylinder onto that normal;
    // keep the support through the step that carries the edge off it.
    if (cash.flatHalf) {
      const at = add(out, rot(q, inHand));
      const up = rot(turn, [0, 1, 0]);
      const vertical = rot(qConj(turn), [0, 1, 0]);
      const below = Math.abs(vertical[0]) * cash.flatHalf[0] + Math.abs(vertical[1]) * cash.halfHeight + Math.abs(vertical[2]) * cash.flatHalf[1];
      let rise = 0;
      for (const o of lying) {
        if (!o.rollHalf || cash.p[1] < o.p[1] || up[1] <= 0) continue;
        if (!cashOver(cash, at, turn, o) && !cashOver(cash, low, before, o)) continue;
        const [half, radius] = o.rollHalf;
        const axis = rot(o.q, [1, 0, 0]);
        const span = (n: Vec3) => half * Math.abs(dot(n, axis)) + radius * len(cross(n, axis));
        const gap = dot(sub(at, o.p), up) - cash.halfHeight - span(up);
        const top = o.p[1] + span([0, 1, 0]) + below + OVER_MONEY_M;
        rise = Math.max(rise, Math.min(top - at[1], (OVER_MONEY_M - gap) / up[1]));
      }
      if (rise > 0) out = [out[0], out[1] + rise, out[2]];
    }
    return offStep(now.p, [out[0], Math.max(out[1], now.p[1] - wristStep(hz)), out[2]]);
  };
  /** An edge touching is not a second resting layer. */
  const flatsMeet = (a: [number, number], ap: Vec3, aq: Quat, b: [number, number], bp: Vec3, bq: Quat): boolean =>
    outlinesMeet(outlineOf(ap, aq, { flatHalf: a, radius: 0 }), outlineOf(bp, bq, { flatHalf: b, radius: 0 }), -1e-9);
  /** Aiming beside a roll with a stack: the round grab targets can be
   * clear while the long edge would still hit. Move the wrist goal, not
   * the held stack, so the normal reach and speed limits still apply.
   * Aiming directly over money still lifts the stack over it. */
  const besideRoll = (world: Readonly<World>, side: HandSide, stack: ThingShape, at: Vec3, pose: HandPose): HandPose => {
    const hand = world.hands[side];
    if (!stack.flatHalf || hand.holds !== stack.id || hand.gripBlend !== 1) return pose;
    const layout = port.layout(world);
    if (pastHisLine(layout.lineRadius, at[0], at[2])) return pose;
    const all = everything(world);
    const rolls = all.filter(o => o.kind === "roll" && o.where === "table" && o.rollHalf && o.p[1] + o.halfHeight > at[1] - stack.halfHeight);
    if (!rolls.length) return pose;
    const turn = qMul(pose.q, qMul(qConj(hand.wrist.q), stack.q));
    const band = outlineOf(at, turn, stack);
    for (const roll of rolls) {
      const distance = Math.hypot(at[0] - roll.p[0], at[2] - roll.p[2]);
      if (distance < stack.radius + roll.radius) return pose;
      const shift = offOutline(band, outlineOf(roll.p, roll.q, roll), HELD_CLEAR_M);
      if (!shift) continue;
      const to = add(at, shift);
      if (pastHisLine(layout.lineRadius, to[0], to[2]) || Math.hypot(to[0], to[2]) + band.far > (layout.feltRadius ?? layout.tableRadius)) continue;
      if (clearOfStanding(world, stack, to, to[1] - stack.halfHeight) !== to) continue;
      const moved = outlineOf(to, turn, stack);
      if (all.some(o => o.id !== stack.id && o.where === "table" && isCash(o) && o.p[1] + o.halfHeight > to[1] - stack.halfHeight &&
        outlinesMeet(moved, outlineOf(o.p, o.q, o), 0))) continue;
      return { ...pose, p: add(pose.p, shift) };
    }
    return pose;
  };
  const wayOverMoney = (world: Readonly<World>, side: HandSide, h: Hand, goal: Vec3, q: Quat, room = 0, glassOnly = false): Vec3 => {
    const cash = held(world, h);
    if (!cash || !isCash(cash)) return goal;
    const now = world.hands[side].wrist;
    const inHand = lowSeat(side, cash, now);
    const low = add(now.p, rot(now.q, inHand));
    const end = add(goal, rot(q, inHand));
    const local = world.hands.more[side].thingInHand?.q ?? qMul(qConj(now.q), cash.q);
    const before = qMul(now.q, local), turn = qMul(q, local);
    const dx = end[0] - low[0];
    const dz = end[2] - low[2];
    const long = dx * dx + dz * dz;
    let need = end[1];
    for (const o of everything(world)) {
      if (o.id === cash.id || o.where !== "table") continue;
      const glass = o.kind === "glass" && standsTall(o) && desktopStack(cash);
      if (!glass && (glassOnly || !isCash(o))) continue;
      const high = cash.halfHeight + o.halfHeight;
      const t = long > 1e-12 ? clamp(((o.p[0] - low[0]) * dx + (o.p[2] - low[2]) * dz) / long, 0, 1) : 0;
      // (the margin is for a way that goes by it: none where the hand is at its place, beside it)
      const near: Vec3 = [low[0] + dx * t, low[1], low[2] + dz * t];
      if (glass) {
        if (bandAtGlass(cash, cash.p, cash.q, o, OVER_MONEY_WAY_M) ||
            bandAtGlass(cash, low, before, o, OVER_MONEY_WAY_M) ||
            bandAtGlass(cash, near, turn, o, OVER_MONEY_WAY_M) ||
            bandAtGlass(cash, end, turn, o, OVER_MONEY_WAY_M))
          need = Math.max(need, o.p[1] + high + OVER_MONEY_WAY_M + room);
        continue;
      }
      if (Math.abs(cash.p[1] - o.p[1]) < high && cashOver(cash, cash.p, cash.q, o)) continue;
      if (low[1] < o.p[1] && cashOver(cash, low, before, o)) continue;
      if (!cashOver(cash, near, turn, o, Math.min(OVER_MONEY_WAY_M, Math.sqrt(long))) &&
          !cashOver(cash, end, turn, o)) continue;
      need = Math.max(need, o.p[1] + high + OVER_MONEY_M + room);
    }
    return need > end[1] ? [goal[0], goal[1] + (need - end[1]), goal[2]] : goal;
  };
  // Bringing a boombox off the floor (B9773). The solid hand cannot step straight up
  // the side of the table. Follow the outside of the rail while lifting, then cross
  // at the same speed. Use the grip he actually took, not the generic fist's turn.
  const liftAtRail = (world: Readonly<World>, side: HandSide, h: Hand, box: ThingShape, next: Vec3, q: Quat, top: number): Vec3 => {
    const inHand = world.hands.more[side].thingInHand;
    if (!inHand || world.hands[side].holds !== box.id) return next;
    const layout = port.layout(world);
    const d = rot(q, inHand.p);
    const centre = add(next, d);
    const clearY = layout.feltY + (layout.railRise ?? 0) + box.halfHeight + 1e-5;
    const r = Math.hypot(centre[0], centre[2]);
    // Floor lifts are checked against the turned box after arm limiting, below.
    if (box.boxHalf && h.tookAt && h.tookAt[1] < layout.feltY) return next;
    if (centre[1] >= clearY || r > layout.tableRadius + 1e-5) return next;
    const was = add(h.p, rot(h.q, inHand.p));
    if (Math.hypot(was[0], was[2]) <= layout.tableRadius) return next;
    const up = clearY - d[1];
    if (dist(h.p, [next[0], up, next[2]]) <= top) return [next[0], up, next[2]];
    // Spend the rest of this step going up, without increasing the wrist's speed.
    const out = (layout.tableRadius + 1e-5) / Math.max(r, 1e-9);
    const x = centre[0] * out - d[0], z = centre[2] * out - d[2];
    const rise = Math.sqrt(Math.max(0, top * top - (x - h.p[0]) ** 2 - (z - h.p[2]) ** 2));
    return [x, Math.min(up, h.p[1] + rise), z];
  };
  /**
   * THE WAY TOO: the wrist's place for this tick, `next` turned `q`, with the held thing kept out of what stands.
   * A step that would put the thing inside goes round that thing's circle instead (roundTo), no longer than the
   * step it was. A thing that is inside already (taken from beside the standing thing) is put no deeper.
   */
  const heldClear = (world: Readonly<World>, side: HandSide, h: Hand, next: Vec3, q: Quat, top: number): Vec3 => {
    const shape = held(world, h);
    if (!shape) return next;
    if (shape.kind === "boombox") next = liftAtRail(world, side, h, shape, next, q, top);
    const inHand = shape.kind === "roll" && shape.rollHalf && world.hands[side].holds === shape.id
      ? world.hands.more[side].thingInHand?.p ?? carriedAt(gripFor(side, shape))
      : carriedAt(gripFor(side, shape));
    const was = add(h.p, rot(h.q, inHand));
    const now = add(next, rot(q, inHand));
    const by = stoodBy(world, shape, now[1] - shape.halfHeight);
    if (by.length === 0) return next;
    const flat = (v: Vec3): Vec3 => [v[0], 0, v[2]];
    const from = flat(was);
    const most = dist(from, flat(now));
    let to = flat(now);
    for (const o of by) {
      const need = o.radius + shape.radius + HELD_CLEAR_M;
      const axis = flat(o.p);
      if (dist(to, axis) >= need) continue;
      const stood = dist(from, axis);
      if (stood >= need - 1e-6) to = most > 1e-9 ? roundTo(from, to, axis, need + 1e-6, most) : from;
      else if (dist(to, axis) < stood) to = dist(to, axis) > 1e-6 ? add(axis, scale(norm(sub(to, axis)), stood)) : from;
    }
    // round one and into another: it stays where it is across the felt
    for (const o of by) {
      const d = dist(to, flat(o.p));
      if (d < o.radius + shape.radius + HELD_CLEAR_M - 1e-4 && d < dist(from, flat(o.p)) - 1e-6) to = from;
    }
    return [next[0] + to[0] - now[0], next[1], next[2] + to[2] - now[2]];
  };
  /**
   * A BOOMBOX IN THE HAND PASSES THROUGH NO FURNITURE BY THE PLAYER'S CHAIR (the lead's B9891 and B9900). MEASURED
   * before this on 759601b5bd (tests/hands.mouse-boombox-legs.test.ts, the boombox and the furniture as they are
   * drawn): all five lifts a hand can make from the floor went through something. The third box's speaker stood
   * 9.66 mm inside the side table's near leg on 5 ticks; the two boxes that lie beside the chair went 17.9 mm into
   * the chair's leg, 16 mm into its seat, 34.2 mm into the crate's body and 6.2 mm into the side table's low rail.
   * The box turned (up to 43 degrees) and went across while it was still below their tops; the slots it lies in
   * are 254 and 217 mm wide and the box is 164 by 450.
   *
   * The box's own turned box, seen from above, may not stand over a piece of the table's furniture (port.furniture:
   * the real table's side table, crate and chair) while its underside is below that piece's top. A step that would put it there is made, in this order, without the turn; along one side
   * only; straight up; not at all. No step is longer than the one asked, the wrist goes no farther from its
   * shoulder than the step asked would have put it (or the arm), and a box that is inside already (taken from
   * against a thing) is put no deeper. The place and turn the hand is going to are not changed: once the box is
   * over the top, or past the thing, the hand turns and goes as it did.
   *
   * A TURN THAT WAS HELD IS GIVEN BACK NO FASTER THAN THE BOX WENT BEFORE. MEASURED with the turn simply let go
   * again (tests/hands.mouse-boombox-top.test.ts, B9773): the boxes beside the chair made a step of 59.8 mm in a
   * tick (the bar: 55; before this 44.2 and 44.5), all the turn they were owed at once on top of the wrist's
   * step. Until the hand's turn has caught up (LIFT_TURN.caughtRad), a tick's turn is the largest of LIFT_TURN.parts
   * of the usual one that lets the box's middle go no farther than LIFT_TURN.boxStep of the wrist's top step.
   *
   * THE FURNITURE IS THE PORT'S (B9918): nothing of it is written here, and a table that names none (a test's, the
   * fake) keeps a boombox out of nothing: the hand goes exactly as it went. tests/hands.mouse-boombox-legs.test.ts
   * holds the real table's solids to the table's numbers and to every drawn piece, and lifts once with none.
   */
  const LIFT_CLEAR_M = 0.002;
  const LIFT_TURN = { parts: [1, 0.5, 0.25, 0.125, 0], boxStep: 1.2, caughtRad: 0.02 } as const;
  const boxOver = (centre: Vec3, q: Quat, half: Vec3): { under: number; flat: [number, number][]; axes: [number, number][] } => {
    const ex = rot(q, [half[0], 0, 0]);
    const ey = rot(q, [0, half[1], 0]);
    const ez = rot(q, [0, 0, half[2]]);
    const flat: [number, number][] = [];
    let under = Infinity;
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const d of [-1, 1]) {
      flat.push([centre[0] + a * ex[0] + b * ey[0] + d * ez[0], centre[2] + a * ex[2] + b * ey[2] + d * ez[2]]);
      under = Math.min(under, centre[1] + a * ex[1] + b * ey[1] + d * ez[1]);
    }
    // the outline of a box seen from above has its sides along its three edges: those, and the solid's own two
    const axes: [number, number][] = [[1, 0], [0, 1]];
    for (const e of [ex, ey, ez]) {
      const l = Math.hypot(e[0], e[2]);
      if (l > 1e-9) axes.push([-e[2] / l, e[0] / l]);
    }
    return { under, flat, axes };
  };
  /** How deep the box stands in each piece of furniture, seen from above (0: beside it by LIFT_CLEAR_M, or over its top). */
  const inSolids = (solids: readonly Upright[], centre: Vec3, q: Quat, half: Vec3): number[] => {
    const box = boxOver(centre, q, half);
    return solids.map((s) => {
      if (box.under >= s.top - 1e-6) return 0;
      let least = Infinity;
      for (const [ax, az] of box.axes) {
        let b0 = Infinity;
        let b1 = -Infinity;
        for (const [x, z] of box.flat) {
          const t = x * ax + z * az;
          b0 = Math.min(b0, t);
          b1 = Math.max(b1, t);
        }
        let s0 = Infinity;
        let s1 = -Infinity;
        for (const x of [s.x0 - LIFT_CLEAR_M, s.x1 + LIFT_CLEAR_M]) for (const z of [s.z0 - LIFT_CLEAR_M, s.z1 + LIFT_CLEAR_M]) {
          const t = x * ax + z * az;
          s0 = Math.min(s0, t);
          s1 = Math.max(s1, t);
        }
        const over = Math.min(b1, s1) - Math.max(b0, s0);
        if (over <= 0) return 0;
        least = Math.min(least, over);
      }
      return least;
    });
  };
  /** The wrist's place for this tick and the part of its usual turn it makes: null when the step asked, turned as usual, puts the box in nothing (and for a thing that is no boombox and was taken from the felt). */
  const pastFurniture = (world: Readonly<World>, side: HandSide, h: Hand, next: Vec3, toQ: Quat, top: number): { p: Vec3; turn: number } | null => {
    const box = held(world, h);
    // B10013: a boombox, and any other thing whose lift began under the felt's height (tookAt, as backToFloor reads it):
    // the camera by the floor went through the chair's seat. A thing taken from the felt is kept out of nothing, as before.
    const fromFloor = h.tookAt !== null && h.tookAt[1] < port.layout(world).feltY - FLOOR_UNDER_M;
    const inHand = box && (box.kind === "boombox" || fromFloor) ? world.hands.more[side].thingInHand : null;
    if (!box || !inHand || world.hands[side].holds !== box.id) {
      h.turnOwed = false;
      return null;
    }
    const solids = port.furniture?.(world);
    if (!solids || solids.length === 0) {
      h.turnOwed = false;
      return null;
    }
    const half: Vec3 = box.boxHalf ?? [box.radius, box.halfHeight, box.radius];
    const middle = (p: Vec3, turn: Quat): Vec3 => add(p, rot(turn, inHand.p));
    const at = (p: Vec3, turn: Quat): number[] => inSolids(solids, middle(p, turn), qMul(turn, inHand.q), half);
    const was = middle(h.p, h.q);
    const now = at(h.p, h.q);
    const free = (p: Vec3, turn: Quat): boolean => at(p, turn).every((d, i) => d <= now[i]! + 1e-9);
    const turned = (part: number): Quat => (part === 0 ? h.q : qSlerp(h.q, toQ, 0.22 * part));
    const asked = next;
    if (box.kind === "boombox" && fromFloor && h.tookAt && box.boxHalf) {
      const layout = port.layout(world);
      const radius = Math.hypot(half[0], half[2]);
      const wasRadius = Math.hypot(was[0], was[2]);
      if (wasRadius > layout.tableRadius) {
        // Stand the lowest corner above the rail and anything just outside it
        // before spending any turn or travel on the way in.
        let height = layout.feltY + (layout.railRise ?? 0);
        for (const o of everything(world)) {
          if (o.id === box.id || o.where === "hand" || Math.hypot(o.p[0],o.p[2]) <= layout.tableRadius) continue;
          const span = o.boxHalf ? Math.hypot(o.boxHalf[0],o.boxHalf[2]) : o.radius;
          if (Math.hypot(o.p[0]-was[0],o.p[2]-was[2]) < radius + span + top) height = Math.max(height, o.p[1] + o.halfHeight);
        }
        const need = height + LIFT_CLEAR_M - boxOver(was, qMul(h.q,inHand.q),half).under;
        const S = shoulderNow(side,c);
        const vertical: Vec3 = [h.p[0],h.p[1]+Math.min(top,need+1e-5),h.p[2]];
        if (need > 0 && dist(vertical,S) <= ARM_FULL_M && free(vertical,h.q)) {
          h.turnOwed = true;
          return {p:vertical,turn:0};
        }
        if (need <= 0 && next[1] < h.p[1]) {
          const level: Vec3 = [next[0],h.p[1],next[2]];
          if (dist(level,S) <= ARM_FULL_M) next = level;
        }
      } else if (wasRadius + radius + top >= layout.tableRadius) {
        // The centre has crossed. Do not let the trailing corner descend through the leather.
        const turn = turned(1);
        const gap = layout.feltY + (layout.railRise ?? 0) + LIFT_CLEAR_M
          - boxOver(middle(next,turn),qMul(turn,inHand.q),half).under;
        if (gap > 0) {
          const kept: Vec3 = [next[0],next[1]+gap,next[2]];
          if (dist(kept,shoulderNow(side,c)) <= ARM_FULL_M && dist(kept,h.p) <= top + 1e-9) next = kept;
        }
      }
    }
    if (h.turnOwed && Math.abs(h.q[0] * toQ[0] + h.q[1] * toQ[1] + h.q[2] * toQ[2] + h.q[3] * toQ[3]) >= Math.cos(LIFT_TURN.caughtRad / 2)) h.turnOwed = false;
    if (!h.turnOwed && free(next, turned(1))) return next === asked ? null : {p:next,turn:1};
    const S = shoulderNow(side, c);
    const far = Math.max(ARM_FULL_M, dist(next, S)) + 1e-9;
    const places: Vec3[] = [next, [next[0], next[1], h.p[2]], [h.p[0], next[1], next[2]]];
    // straight up, as far as the step asked is long, when the step asked goes up: no higher than over what is in the way
    if (next[1] > h.p[1] + 1e-9) {
      const under = boxOver(was, qMul(h.q, inHand.q), half).under;
      const blocked = at(next, h.q);
      let need = 0;
      solids.forEach((s, i) => {
        if (blocked[i]! > now[i]! + 1e-9) need = Math.max(need, s.top + 1e-5 - under);
      });
      if (need > 0) places.push([h.p[0], h.p[1] + Math.min(top, dist(h.p, next), need), h.p[2]]);
    }
    places.push([h.p[0], next[1], h.p[2]], h.p);
    for (const p of places) {
      if (p !== h.p && dist(p, S) > far) continue;
      for (const part of LIFT_TURN.parts) {
        const turn = turned(part);
        if (part > 0 && dist(middle(p, turn), was) > LIFT_TURN.boxStep * top) continue;
        if (!free(p, turn)) continue;
        if (part < 1) h.turnOwed = true;
        return { p, turn: part };
      }
    }
    h.turnOwed = true;
    return { p: h.p, turn: 0 };
  };
  /**
   * THE POUR INTO A GLASS. The table's stream falls straight down from the lowest point of the vessel's mouth, and a
   * glass takes it within its own mouth's radius of the middle of its rim (src/scenes/table/pour.ts): so the vessel is
   * carried up beside the glass until its foot is over the rim (`over`), then across with its mouth over the middle
   * of the rim, and leans only once it stands there (`ready`). Null when the hand pours into no glass.
   */
  const pourOver = (world: Readonly<World>, h: Hand): { at: Vec3; midY: number; over: boolean; ready: boolean } | null => {
    // (a vessel turned to him or to the men is at his mouth or held out: it is poured into nothing)
    const shape = h.pourInto !== null && TURNS[h.turn] !== "you" && TURNS[h.turn] !== "men" ? held(world, h) : null;
    const glass = shape && h.pourInto !== null ? port.shape(world, h.pourInto) : null;
    if (!shape || !glass || world.hands.left.holds === glass.id || world.hands.right.holds === glass.id) return null;
    const rim = add(glass.p, rot(glass.q, [0, glass.halfHeight, 0]));
    const midY = Math.max(feltY + shape.halfHeight + 0.03 + h.lift, rim[1] + POUR_OVER_M + shape.halfHeight);
    const over = h.tip > 1e-6 || shape.p[1] - shape.halfHeight >= rim[1] + POUR_OVER_M / 2;
    const ready = over && Math.hypot(shape.p[0] - rim[0], shape.p[2] - rim[2]) <= POUR_NEAR_M;
    return { at: [rim[0], rim[1], rim[2]], midY, over, ready };
  };
  /**
   * THE WAY BACK FROM A POUR (the lead's B8258: "stop afterflow on release without teleporting the bottle"). The key
   * let go and the vessel stood up again, it is still over the glass it poured into: it goes back the way it came,
   * across at the pour's height until its circle is off that glass's (seen from above), and only then is the glass
   * forgotten and the hand comes down to the pointer's place. MEASURED before this (tests/table.mousepourback.test.ts
   * names the rows): the glass was forgotten on the tick the lean came to 0, the place asked fell to the carry's
   * height at once, and the whiskey bottle stood up to 28.1 mm inside his glass's solid for 13 ticks and clinked.
   * True when nothing is left to come away from.
   */
  const pouredAway = (world: Readonly<World>, h: Hand): boolean => {
    const shape = pourOver(world, h) ? held(world, h) : null;
    const glass = shape && h.pourInto !== null ? port.shape(world, h.pourInto) : null;
    if (!shape || !glass) return true;
    return Math.hypot(shape.p[0] - glass.p[0], shape.p[2] - glass.p[2]) >= glass.radius + shape.radius;
  };
  const aimSeen: { world: WeakRef<object> | null; tick: number; x: number; y: number; to: Vec3 | null; man: "Donnie" | "Vince" | "Sal" | null } = { world: null, tick: -1, x: NaN, y: NaN, to: null, man: null };
  /** The place the pointer is on for a thing that is aimed (AIM): on a man, the point of the pointer's line nearest him; else where it meets the felt, or AIM.farM along it. */
  const aimedAt = (world: Readonly<World>): Vec3 => {
    if (aimSeen.world?.deref() === world && aimSeen.tick === world.tick && aimSeen.x === s.x && aimSeen.y === s.y && aimSeen.to) return aimSeen.to;
    const d = ray();
    // which man the pointer is on: the one whose eyes of the layout are nearest its line, within AIM.nearM
    let best: { man: "Donnie" | "Vince" | "Sal"; t: number; off: number } | null = null;
    for (const [man, eyes] of Object.entries(port.layout(world).menEyes ?? {}) as ["Donnie" | "Vince" | "Sal", Vec3][]) {
      const t = dot(sub(eyes, headAt), d);
      if (!(t > 0)) continue;
      const off = len(sub(sub(eyes, headAt), scale(d, t)));
      if (off <= AIM.nearM && (best === null || off < best.off)) best = { man, t, off };
    }
    let to: Vec3;
    if (best) {
      // how far off he is: his head as drawn (one read a tick, only while a thing that is aimed is held), else his eyes of the layout
      const head = port.headOf?.(world, best.man) ?? null;
      to = add(headAt, scale(d, head ? Math.max(AIM.outM, dot(sub(head, headAt), d)) : best.t));
    } else {
      const t = d[1] < -1e-6 ? (feltY - headAt[1]) / d[1] : AIM.farM;
      to = add(headAt, scale(d, Math.min(t, AIM.farM)));
    }
    aimSeen.world = new WeakRef(world as object);
    aimSeen.tick = world.tick;
    aimSeen.x = s.x;
    aimSeen.y = s.y;
    aimSeen.to = to;
    aimSeen.man = best ? best.man : null;
    return to;
  };
  /** The man the pointer is on (as aimedAt reads it), or null. */
  const manPointed = (world: Readonly<World>): "Donnie" | "Vince" | "Sal" | null => {
    aimedAt(world);
    return aimSeen.man;
  };
  // A cash sweep crosses the whole felt before it points at a man. Keep the wrist in while
  // the pointer travels, then let a deliberate stop over the felt reach the pot as before.
  // The fan can be flicked across the line, so never brake it early on the way to a fold.
  const windingUp = (world: Readonly<World>, h: Hand): boolean => {
    const item = held(world, h);
    if (!item || !pokerToss(world, item)) return false;
    if (manPointed(world) !== null) return true;
    return (item.kind === "stack" || item.kind === "roll") &&
      (h.cashMove === undefined || s.tick - h.cashMove < STROKE.ticks);
  };
  /** The shortest turn that takes the unit way `a` to the unit way `b`. */
  const qArc = (a: Vec3, b: Vec3): Quat => {
    const axis = cross(a, b);
    const sin = len(axis);
    const cos = clamp(dot(a, b), -1, 1);
    if (sin < 1e-9) return cos > 0 ? [0, 0, 0, 1] : qAxis(norm(Math.abs(a[1]) < 0.9 ? cross(a, [0, 1, 0]) : cross(a, [1, 0, 0])), Math.PI);
    return qAxis(scale(axis, 1 / sin), Math.atan2(sin, cos));
  };
  /**
   * WHAT A TOOL BROUGHT TO A HEAD IS KEPT OUT OF (BROUGHT; the lead's B9179): his head as drawn (the port's
   * headEggOf) grown by `skinM`, where the port reads it now AND where its last move takes it next. A drawn head
   * that is written once in several ticks comes on by a stride at a time, and the hands' source reads it before the
   * tick's step, the men write it in the step. MEASURED (night.later, seed 1987, Sal leaning over the felt to take
   * the money, the tonic and the clippers held out to him in either hand): a stride of 17 to 25 mm a write, one
   * write in 4 ticks, each taking 0.09 to 0.14 of his head's half sizes off the thing's distance at once; kept
   * `skinM` out of the head as read alone, the thing's middle stood 1.02 to 1.06 of the half sizes from its middle
   * after a write. So the head's middle is remembered from read to read (in the saved state): when it has moved,
   * the move is taken as its next one too, until it has stood `strideTicks` ticks. True where `at` is out of both;
   * null where the table reads no whole head of that man.
   */
  const broughtOut = (world: Readonly<World>, man: "Donnie" | "Vince" | "Sal"): ((at: Vec3) => boolean) | null => {
    const egg = port.headEggOf?.(world, man) ?? null;
    if (!egg) return null;
    const was = s.headCame && s.headCame.man === man ? s.headCame : null;
    if (!was || world.tick < was.tick) s.headCame = { man, p: tidy3(egg.p), by: [0, 0, 0], tick: world.tick };
    else if (dist(was.p, egg.p) > 1e-7) s.headCame = { man, p: tidy3(egg.p), by: world.tick - was.tick <= BROUGHT.strideTicks ? tidy3(sub(egg.p, was.p)) : [0, 0, 0], tick: world.tick };
    else if (world.tick - was.tick > BROUGHT.strideTicks && len(was.by) > 0) s.headCame = { ...was, by: [0, 0, 0] };
    const by = s.headCame!.by;
    const inv = qConj(egg.q);
    const outOf = (at: Vec3, middle: Vec3): boolean => {
      const d = rot(inv, sub(at, middle));
      return Math.hypot(d[0] / (egg.half[0] + BROUGHT.skinM), d[1] / (egg.half[1] + BROUGHT.skinM), d[2] / (egg.half[2] + BROUGHT.skinM)) > 1;
    };
    const next = len(by) > 0 ? add(egg.p, by) : null;
    return (at: Vec3): boolean => outOf(at, egg.p) && (next === null || outOf(at, next));
  };
  /** The hand that carries a tool brought to a head (BROUGHT), leaned, the pointer on a man: where its wrist is asked, from the plain carry's pose; null where none of that holds. */
  const broughtPose = (world: Readonly<World>, side: HandSide, shape: ThingShape, base: HandPose): HandPose | null => {
    const now = world.hands[side];
    if (now.holds !== shape.id) return null;
    const man = manPointed(world);
    if (man === null) return null;
    const to = aimedAt(world);
    const S = shoulderNow(side, c);
    const far = dist(to, S);
    if (!(far > 1e-6)) return null;
    const u = scale(sub(to, S), 1 / far);
    // back from the point on his head along the way to the shoulder, until the thing's middle is out of the skin
    // (out of his head as it is read and as its last move takes it next: broughtOut)
    const out = broughtOut(world, man);
    let t = far - BROUGHT.middleM;
    if (out) {
      t = far;
      while (t > 0 && !out(add(S, scale(u, t)))) t -= BROUGHT.stepM;
    }
    const middle = add(S, scale(u, Math.max(0, t)));
    // the thing in the hand as the hands' system has it now, in the wrist's own frame; it leads the hand to him
    const inHand = rot(qConj(now.wrist.q), sub(shape.p, now.wrist.p));
    if (!(len(inHand) > 1e-6)) return null;
    // (a bottle keeps the turn it is carried or tipped with: BROUGHT_STANDING)
    const q = BROUGHT_STANDING.includes(shape.kind) ? base.q : tidyQ(qMul(qArc(norm(rot(base.q, inHand)), u), base.q));
    return { ...base, q, p: tidy3(onArm(side, sub(middle, rot(q, inHand)))) };
  };
  /**
   * An aimed thing in this hand (AIM): where its middle is in the wrist's own frame, the place the pointer is on, and
   * the wrist that holds its middle at a place with its nozzle on the pointer's; null where the hand does not have it yet.
   */
  const aimedHold = (world: Readonly<World>, side: HandSide, shape: ThingShape): { inHand: Vec3; to: Vec3; heldAt: (mid: Vec3) => { p: Vec3; q: Quat } } | null => {
    const now = world.hands[side];
    if (now.holds !== shape.id) return null;
    // the thing in the hand as the hands' system has it now: its middle and its turn, in the wrist's own frame
    const inHand = rot(qConj(now.wrist.q), sub(shape.p, now.wrist.p));
    const turned = qMul(qConj(now.wrist.q), shape.q);
    let to = aimedAt(world);
    if (shape.kind === "extinguisher" && aimSeen.man) {
      const head = port.headOf?.(world, aimSeen.man);
      if (head) {
        const { fullM, edgeM, share } = STREAM_CENTRE;
        const weight = clamp((edgeM - dist(to, head)) / (edgeM - fullM), 0, 1);
        if (weight > 0) to = lerp3(to, head, share * weight * weight * (3 - 2 * weight));
      }
    }
    // the thing's turn in the room: the line out of its nozzle (the port's aimOf; its middle and its own +z where the
    // port has none) through the place, its up as near the room's as that leaves it. Twice: the nozzle moves with the turn.
    const end = port.aimOf?.(world, shape.id) ?? null;
    const own = end ? qFacing(scale(norm(end.along), -1), [0, -1, 0]) : ([0, 0, 0, 1] as Quat);
    /** The wrist (not yet put on the arm) and its turn with the thing's middle at `mid`, its nozzle at the place. */
    const heldAt = (mid: Vec3): { p: Vec3; q: Quat } => {
      let inRoom = qMul(qFacing(scale(norm(sub(to, mid)), -1), [0, -1, 0]), qConj(own));
      if (end) inRoom = qMul(qFacing(scale(norm(sub(to, add(mid, rot(inRoom, end.from)))), -1), [0, -1, 0]), qConj(own));
      const q = tidyQ(qMul(inRoom, qConj(turned)));
      return { p: sub(mid, rot(q, inHand)), q };
    };
    return { inHand, to, heldAt };
  };
  /**
   * THE NOZZLE IS TURNED FROM WHERE THE WRIST STANDS (the lead's B9179). aimedPose turns the thing for the place it
   * asks the wrist at; the wrist is then put on the arm (onArm) and, in the hand's step, kept APART_M from the
   * other wrist, and the turn made for the place asked was kept. MEASURED before this (night.later, seed 1987, the
   * hairspray in the right hand, the pointer on Donnie's head as drawn, tests/hands.aim-served.test.ts): the wrist
   * asked across his chest came inside the left wrist's keep-off and was put 0.2000 m from it, 38 mm higher, and the
   * line out of the nozzle passed 4.03 degrees off the middle of his head (0.73 at Sal, 0.30 at Vince, where the
   * wrist stood where it was asked). So the turn is made for the wrist's own place `p`: the thing's middle is where
   * that wrist carries it, and the turn that lays the nozzle's line on the pointer's place from there is found by
   * going round `AIM.turns` times (the middle moves with the turn; each round leaves about a tenth of the last).
   * Null where the hand carries no aimed thing as aimedPose holds it.
   */
  const aimedTurnAt = (world: Readonly<World>, side: HandSide, h: Hand, p: Vec3, q: Quat): Quat | null => {
    if (h.mode !== "carry" || h.sendTo != null || TURNS[h.turn] !== "down") return null;
    const shape = held(world, h);
    const hold = shape && facesOut(shape) ? aimedHold(world, side, shape) : null;
    if (!hold) return null;
    let turn = q;
    for (let i = 0; i < AIM.turns; i++) {
      const mid = add(p, rot(turn, hold.inHand));
      if (dist(hold.to, mid) < 1e-6) return null;
      turn = hold.heldAt(mid).q;
    }
    return turn;
  };
  /**
   * A TOOL BROUGHT TO A HEAD GIVES WAY TO THE HEAD AT ONCE (BROUGHT; the lead's B9179). broughtPose asks the thing's
   * middle `skinM` out of the skin of his head as drawn, and the hand goes to the place asked by the step's lag (a
   * share of the way a tick). MEASURED before this (night.later, seed 1987, the clippers in the right hand held out
   * to Sal with E, tests/hands.aim-served.test.ts): as he leans over the felt to take the money his head as drawn
   * comes 17 to 25 mm nearer at each of its writes (one in 4 ticks); the place asked went back as far, the hand a
   * share of that, and the thing's middle stood 0.995 of his head's half sizes from its middle (inside the skin) on
   * tick 1515, where the place asked was out of it. So the place the wrist is put at on this tick, turned `q`, is
   * read again: where the thing's middle would be in what it is kept out of (broughtOut: `skinM` of the skin of the
   * head as the port reads it now, and of that head where its last move takes it next), the wrist goes back toward
   * the leaned shoulder until it is not, by `stepM`, and no step of the wrist is longer
   * than a tick's top step `top`. Nothing is done where the middle is out of it: the hand goes no nearer and no
   * farther than it went.
   */
  const broughtAway = (world: Readonly<World>, side: HandSide, h: Hand, next: Vec3, q: Quat, top: number): Vec3 => {
    if (h.mode !== "carry" || h.sendTo != null || s.leanTo === null || TURNS[h.turn] !== "down") return next;
    const shape = held(world, h);
    const now = world.hands[side];
    if (!shape || !broughtToHead(shape) || now.holds !== shape.id) return next;
    const man = manPointed(world);
    const out = man ? broughtOut(world, man) : null;
    if (!out) return next;
    // the thing's middle as this wrist carries it (the thing in the hand as the hands' system has it now)
    const mid = add(next, rot(q, rot(qConj(now.wrist.q), sub(shape.p, now.wrist.p))));
    if (out(mid)) return next;
    const way = sub(shoulderNow(side, c), mid);
    if (!(len(way) > 1e-6)) return next;
    const back = norm(way);
    let t = 0;
    while (t < len(way) && !out(add(mid, scale(back, t)))) t += BROUGHT.stepM;
    const away = add(next, scale(back, Math.min(t, len(way))));
    return dist(away, h.p) <= top + 1e-9 ? away : add(h.p, scale(norm(sub(away, h.p)), top));
  };
  /** The wrist that holds an aimed thing on the arm with its nozzle at the pointer's place (AIM); null where the hand does not have it yet. */
  const aimedPose = (world: Readonly<World>, side: HandSide, h: Hand, shape: ThingShape): { p: Vec3; q: Quat } | null => {
    const hold = aimedHold(world, side, shape);
    if (!hold) return null;
    const { to, heldAt } = hold;
    const S = shoulderNow(side, c);
    const u = norm([to[0] - S[0], 0, to[2] - S[2]]);
    // ahead of the shoulder and aside from the place, so the hand and the thing are not between his eyes and it
    const w = norm([u[0] * (side === "left" ? -1 : 1) > 0 ? -u[0] * AIM.asideOf : 0, 0, -1]);
    // Unlike a nozzle, the camera ejects a loose print on the player's side. Hold it over the felt,
    // ahead of the shoulder, not back by the rail. onArm below still bounds the wrist, not the glass.
    const at: Vec3 = shape.kind === "camera"
      ? [S[0] - (side === "left" ? -0.05 : 0.05), feltY + 0.21 + Math.max(0, h.lift), S[2] - 0.61]
      : [S[0] + w[0] * AIM.outM, feltY + shape.halfHeight + AIM.overM + Math.max(0, h.lift), S[2] + w[2] * AIM.outM];
    if (dist(to, at) < 1e-6) return null;
    // BEHIND THE FLAME (FLAME): the lit lighter in his other hand, the spray can (and no other aimed thing: the
    // lead's B8673) is held on the far side of it from
    // the place, so that what leaves the nozzle passes the flame; only where its wrist is on the arm and
    // APART_M and more from the other wrist. With no such place it is held as it was.
    const o = s[other(side)];
    const lit = o.holds !== null && (world as { shop?: { lighterLit?: boolean } }).shop?.lighterLit === true ? held(world, o) : null;
    if (lit && lit.kind === "lighter" && shape.kind === "hairspray" && dist(to, lit.p) > FLAME.behindM) {
      const u = norm(sub(to, lit.p));
      // the ways tried: straight behind the flame first, then round it to the side of the hand that holds the thing, and under
      const round = side === "left" ? 1 : -1;
      // Keep the original search first. If the felt clipped the vertical offset,
      // recover the lost radius in the same horizontal direction at that safe height.
      for (const level of [false, true]) for (const turn of FLAME.roundDeg) {
        for (const drop of FLAME.dropM) {
          const c = Math.cos((turn * round * Math.PI) / 180);
          const z = Math.sin((turn * round * Math.PI) / 180);
          const d = norm([u[0] * c - u[2] * z, u[1], u[0] * z + u[2] * c]);
          const mid: Vec3 = [lit.p[0] - d[0] * FLAME.behindM, Math.max(feltY + shape.halfHeight + 0.01, lit.p[1] - d[1] * FLAME.behindM - drop), lit.p[2] - d[2] * FLAME.behindM];
          if (level) {
            const dy = mid[1] - lit.p[1];
            const flat = Math.hypot(d[0], d[2]);
            if (drop !== 0 || mid[1] <= lit.p[1] - d[1] * FLAME.behindM || flat === 0 || dist(mid, lit.p) >= FLAME.behindM) continue;
            const reach = Math.sqrt(FLAME.behindM ** 2 - dy ** 2) / flat;
            mid[0] = lit.p[0] - d[0] * reach;
            mid[2] = lit.p[2] - d[2] * reach;
          }
          if (dist(mid, lit.p) > FLAME.mostM) continue;
          const pose = heldAt(mid);
          if (dist(pose.p, S) > ARM_FULL_M - 1e-6 || dist(pose.p, o.p) < APART_M + FLAME.clearM) continue;
          return { p: tidy3(pose.p), q: pose.q };
        }
      }
    }
    const pose = heldAt(at);
    return { p: tidy3(onArm(side, pose.p)), q: pose.q };
  };
  /** Is the thing in this hand one Sal served (SERVED). */
  const servedHeld = (world: Readonly<World>, h: Hand): ThingShape | null => {
    const any = h.holds !== null ? held(world, h) : null;
    // (and a thing that is thrown, THROWN_KINDS: a cracker pulled off the served string is the shop's "made.<n>", not "bought")
    const shape = any && (h.holds!.startsWith(SERVED.id) || isThrown(any)) ? any : null;
    // (HIS OWN GLASS TOO, the lead's B8622: "a throw must not bypass the arm bound and a glass must not teleport".
    // MEASURED before this: carried with the pointer on Sal its wrist stood 1.426 m from the shoulder. A glass is
    // carried and thrown on the arm whoever's it is; the press that takes his own reaches as it did.)
    return shape && (shape.kind === "glass" || !pressReachesAsNow(port, world, shape)) ? shape : null;
  };
  /** The place on the felt nearest the pointer's at which the hand that lays the held thing is on its arm; null where it is there at the pointer's own. */
  const laidOnArm = (world: Readonly<World>, side: HandSide, h: Hand): Vec3 | null => {
    const S = shoulderNow(side, c);
    const fits = (at: Vec3 | null): boolean => {
      const pose = carry(world, side, h, true, at);
      // BOTH ENDS OF THE HAND'S VERTICAL MOTION FIT, by the margin of the wager's lay below ("both endpoints of the
      // vertical hand motion fit"): the hand that has laid the thing rises PUT_UP_M over it and 0.006 m more on its
      // step back. MEASURED before this (Dec 19, 2026, 517be503, the extinguisher laid at a 5 x 5 grid of pointer
      // places): the lowered wrist stood within the arm at every place and the risen one more than 0.562 m from the
      // shoulder at 16 of 25 by the right hand (0.5709 m at most) and 17 of 25 by the left (0.5707 m).
      return pose !== null && dist(pose.p, S) <= ARM_FULL_M - 0.002 && dist(add(pose.p, [0, PUT_UP_M + 0.006, 0]), S) <= ARM_FULL_M - 1e-6;
    };
    if (fits(null)) return null;
    const a = aim();
    const near: Vec3 = [side === "left" ? -0.12 : 0.22, feltY, 0.36];
    let at = a;
    for (let i = 1; i <= 40; i++) {
      at = tidy3([lerp(a[0], near[0], i * SERVED.stepM), feltY, lerp(a[2], near[2], i * SERVED.stepM)]);
      if (fits(at)) break;
    }
    return at;
  };
  const carry = (world: Readonly<World>, side: HandSide, h: Hand, onFelt = false, over: Vec3 | null = null): HandPose | null => {
    const base = carryPlain(world, side, h, onFelt, over);
    // a tool brought to a head, while he leans with the pointer on a man (BROUGHT)
    if (base === null || onFelt || over !== null || h.sendTo != null || s.leanTo === null || TURNS[h.turn] !== "down") return base;
    const shape = held(world, h);
    return shape && broughtToHead(shape) ? (broughtPose(world, side, shape, base) ?? base) : base;
  };
  /** The boombox turned to him: the wrist that has its cassette toward his head, in the grip the hand has it in; null where the grip is not settled. */
  const boomToHim = (world: Readonly<World>, side: HandSide, shape: ThingShape, grip: ReturnType<typeof gripFor>): HandPose | null => {
    // The fist keeps the turn it picked the handle up at. Present the cassette (+Z),
    // not the palm, with a little of the top visible for the other hand's keys.
    const hand = world.hands[side];
    const box = world.hands.more?.[side]?.thing;
    if (hand.holds !== shape.id || !box || hand.gripBlend !== 1) return null;
    const back = qConj(hand.wrist.q);
    const local = rot(back, sub(box.p as Vec3, hand.wrist.p));
    const relative = qMul(back, box.q as Quat);
    const mid: Vec3 = [headAt[0] + (side === "right" ? 0.045 : -0.045), Math.max(feltY + 0.245, headAt[1] - 0.2), headAt[2] - 0.4];
    const face = sub(headAt, mid);
    const upright = qFacing([-face[0], -0.42 * face[1], -face[2]], [0, -1, 0]);
    const q = tidyQ(qMul(upright, qConj(relative)));
    return { p: tidy3(onArm(side, wristFor(q, local, mid))), q, ...closedFor(grip) };
  };
  const CARRY_ABOVE_FELT_M = 0.03;
  // The ray through a bundle can hit felt behind it, even across the
  // betting line. Leaning also moves that ray without a drag. Use the
  // pickup point through the carry, placement and any last stroke.
  // The table still decides what can safely rest there.
  const stationaryCash = (h: Hand, shape: ThingShape): Vec3 | null =>
    isCash(shape) && shape.owner === "You" && h.tookAt && h.stackPress &&
    h.sendTo == null && TURNS[h.turn] === "down" && h.lift <= 1e-6 &&
    h.tookAt[1] >= feltY &&
    Math.hypot((s.x - h.stackPress[0]) * aspect, s.y - h.stackPress[1]) < 1e-6 ? h.tookAt : null;
  // Use the eye at the drag, not the shoulder's position after leaning.
  const highPickup = (h: Hand, shape: ThingShape) =>
    h.tookAt != null && h.tookAt[1] > feltY + CARRY_ABOVE_FELT_M + shape.halfHeight;
  const parkedBand = (h: Hand, shape: ThingShape): Vec3 | null => {
    if (shape.kind !== "stack" || shape.owner !== "You" || !h.stackPress || h.mode !== "carry" ||
        h.turn !== 0 || h.lift > 1e-6 || h.sendTo != null || s.moved === undefined ||
        s.tick - s.moved < ticks(FOLLOW_S) || Math.hypot((s.x - h.stackPress[0]) * aspect, s.y - h.stackPress[1]) <= 0.02)
      return null;
    const base = feltY + CARRY_ABOVE_FELT_M;
    return aim(highPickup(h, shape) ? base + shape.halfHeight + OVER_MONEY_M : base - shape.halfHeight, h.stackEye);
  };
  // The felt ray may run into a roll behind a clear gap. Check the whole
  // turned band at the ordinary carry ray instead. Approach from above
  // only when the gap really is obstructed or the top is on another stack.
  // Use the same check at the up, before the high pinch changes seats.
  const aboveMoney = (world: Readonly<World>, h: Hand, shape: ThingShape, hover: Vec3, turn: Quat) => {
    const normal = highPickup(h, shape) ? aim(feltY + CARRY_ABOVE_FELT_M - shape.halfHeight, h.stackEye) : null;
    return everything(world).some(o => o.id !== shape.id && o.owner === "You" && o.where === "table" &&
      ((o.kind === "stack" && cashOver(shape, hover, turn, o)) ||
       (normal && isCash(o) && cashOver(shape, normal, turn, o))));
  };
  const carryPlain = (world: Readonly<World>, side: HandSide, h: Hand, onFelt = false, over: Vec3 | null = null): HandPose | null => {
    const shape = held(world, h);
    if (!shape) return null;
    const grip = gripFor(side, shape);
    if (!onFelt && !over && h.inspect?.id === shape.id && h.turn === 0) {
      // Turning or raising the card changes the view, not the intention to
      // put it back. Only a drag or a successful toss commits to another aim.
      return readPaperPose(grip, headAt, add(headAt, [side === "left" ? -0.10 : 0.10, h.lift - 0.125, -0.36]));
    }
    const turn = onFelt ? (TURNS[h.turn] === "up" ? "up" : "down") : TURNS[h.turn];
    // turned to him: a thing that is drunk from, eaten or smoked is at his mouth, tipped as far as the key has tipped it
    if (turn === "you" && goesToMouth(shape.kind)) return mouthPose(side, c, shape, { p: headAt, q: headTurn() }, h.tip);
    if (turn === "you" && shape.kind === "boombox") {
      const shown = boomToHim(world, side, shape, grip);
      if (shown) return shown;
    }
    if (turn === "you" && s.rankReach?.side === side && shape.kind === "ranking_card") {
      // The lamp pose is fixed in the room. Coming straight to it from
      // a deep E lean puts the fingers through the face. Bring it back
      // with the eyes, arriving at the authored pose as he sits upright.
      const read = lookPose(side, c, grip, headAt, shape.kind);
      return { ...read, p: [read.p[0], read.p[1] + s.lean[1], read.p[2] + s.lean[2]] };
    }
    if (turn === "you") return lookPose(side, c, grip, headAt, shape.kind);
    if (turn === "men") return showPose(side, c, grip);
    // a thing that is aimed: held on the arm, its nozzle at what the pointer is on (AIM)
    if (!onFelt && over === null && h.sendTo == null && turn === "down" && facesOut(shape)) {
      const aimed = aimedPose(world, side, h, shape);
      if (aimed) return { ...aimed, ...closedFor(grip) };
    }
    // the cutter or the lit lighter brought to the cigar, the opener to the cap of a beer (MEET)
    if (!onFelt && over === null && h.sendTo == null && turn === "down" && h.tip <= 1e-6) {
      const met = meetPose(world, side, shape);
      if (met) return met;
    }
    const asked = over ?? h.sendTo ?? stationaryCash(h, shape) ?? aim(feltY, h.stackEye);
    // Lift the new glass above the rim of the player's first drink BEFORE
    // the shoulder comes home. At normal carry height the arm limit can
    // otherwise drive the tumbler into its neighbour and stop the wrist.
    const returning = s.reachReturn === side && shape.kind === "glass" && !onFelt && !over &&
      h.sendTo == null && turn === "down" && !h.tipping;
    const rise = returning ? everything(world).reduce((m, o) =>
      o.id !== shape.id && o.where === "table" && o.kind === "glass"
        ? Math.max(m, o.p[1] + o.halfHeight - feltY + 0.012) : m, CARRY_ABOVE_FELT_M)
      : !onFelt && shape.kind === "boombox" && h.tookAt && turn === "down" &&
      (h.tookAt[1] >= feltY || Math.hypot(asked[0], asked[2]) <= (port.layout(world).feltRadius ?? port.layout(world).tableRadius))
      ? boomLift(world) : CARRY_ABOVE_FELT_M;
    const y = feltY + shape.halfHeight + (onFelt ? (turn === "up" ? 0.03 : 0.002) : rise + h.lift + (turn === "up" ? 0.03 : 0));
    // (the pointer's own place, not the table's answer nor a place over the felt, is kept out of what stands)
    const a = !onFelt && over === null && h.sendTo == null ? besideOtherGlass(world, side, h, shape, clearOfStanding(world, shape, asked, y - shape.halfHeight), y) : asked;
    // tipped into a glass (the pointer was on it when the key went down): up beside it first, then its mouth over
    // the middle of that glass's rim, however far the pointer has gone since
    const into = !onFelt && over === null && h.sendTo == null && !shape.flat ? pourOver(world, h) : null;
    if (into) {
      // (and back the same way: stood up again after the key was let go, across at that height until it is off the glass)
      if (!into.over || (!h.tipping && h.tip <= 1e-6)) return carryPose(side, c, shape, [a[0], into.midY, a[2]], turn);
      return pourPose(side, c, shape, into.at, into.midY + shape.halfHeight, h.tip);
    }
    // tipped over the place the pointer is on (the key, poses.ts USE): what it leans past falls there
    if (!onFelt && h.tip > 1e-6 && !shape.flat) return pourPose(side, c, shape, a, y + shape.halfHeight, h.tip);
    const at: Vec3 = [a[0], y, a[2]];
    let pose = carryPose(side, c, shape, at, turn);
    if (shape.kind === "roll" && shape.rollHalf && world.hands[side].holds === shape.id) {
      const local = world.hands.more[side].thingInHand;
      const seat = highRollSeat(side, grip);
      if (local && dist(local.p, seat.p) < 1e-6) {
        const q = qMul(pose.q, seat.q);
        pose = { ...pose, q, p: wristFor(q, local.p, at) };
      }
    }
    if (!onFelt && desktopStack(shape) && takesPlace() && turn === "down" && h.lift <= 1e-6)
      pose = levelBand(pose, carriedAt(grip));
    // Roll the fingers thumb-up in transit so the palm doesn't hide the
    // ring. Pivot at the raised keys, not the lower pickup point: a turn
    // must not carry them farther over the line. Take and lay level.
    if (shape.kind === "keys" && !onFelt && !over && h.sendTo == null && turn === "down" && h.tookAt) {
      const travel = Math.hypot(at[0] - h.tookAt[0], at[2] - h.tookAt[2]);
      const share = clamp01((travel - shape.radius) / (2 * shape.radius));
      if (share > 0) {
        const centre = add(pose.p, rot(pose.q, grip.thingInHand.p));
        const q = qMul(pose.q, qAxis([0, 0, 1], (side === "left" ? 1 : -1) * share * 0.6 * Math.PI));
        pose = { ...pose, q, p: wristFor(q, grip.thingInHand.p, centre) };
      }
    }
    // With no drag a low stack must fit the gap it came out of. A new
    // wrist heading can otherwise put its edge over the dice. Turn about
    // the grip, never move the money independently of the hand.
    if (shape.kind === "stack" && h.tookTurn != null && stationaryCash(h, shape) &&
        h.tookAt && h.tookAt[1] <= feltY + shape.halfHeight + CARRY_ABOVE_FELT_M) {
      const f = rot(qMul(pose.q, grip.thingInHand.q), [0, 0, 1]);
      const delta = turnOff(h.tookTurn, Math.atan2(f[0], f[2]));
      // The opposite orientation of the band occupies the same footprint.
      pose = turnAtGrip(side, pose, carriedAt(grip), at, delta - Math.round(delta / Math.PI) * Math.PI);
    }
    if (shape.kind === "stack" && !onFelt && !over && h.sendTo == null && turn === "down" && h.lift <= 1e-6) {
      // A ray through the top of a pile can meet the felt behind the pile.
      // Follow that top while held, not just on release. Leave travel
      // over clear felt, bets and active throws on their ordinary path.
      const hover = h.stackEye && s.button && desktopStack(shape) && parkedBand(h, shape);
      if (hover) {
        const layout = port.layout(world);
        const local = world.hands.more[side].thingInHand?.q ?? qMul(qConj(world.hands[side].wrist.q), shape.q);
        const facing = qMul(pose.q, local);
        if ([asked, hover].every(p => !pastHisLine(layout.lineRadius, p[0], p[2]) &&
              Math.hypot(p[0], p[2]) < (layout.feltRadius ?? layout.tableRadius)) &&
            aboveMoney(world, h, shape, hover, facing) &&
            clearOfStanding(world, shape, asked, feltY) === asked && clearOfStanding(world, shape, hover, feltY) === hover) {
          const top: Vec3 = [hover[0], y, hover[2]];
          // Shift the level hold, not a fresh pickup pose. Otherwise
          // turning level at the up lifts the stack off its support.
          const seat = lowSeat(side, shape, world.hands[side].wrist);
          return besideRoll(world, side, shape, top, { ...pose, p: wristFor(pose.q, seat, top) });
        }
      }
      return besideRoll(world, side, shape, [a[0], y, a[2]], pose);
    }
    if (!onFelt || shape.kind !== "house_card" || turn !== "down") return pose;
    // THE HOUSE CARD IS LAID SQUARE TO HIS SEAT. The hand's turn is along the line from its shoulder to the place, and
    // the card lies as the hand is turned. MEASURED before this (tests/hands.house-card.test.ts): the right hand
    // laid it at (-0.22, 0.24) turned 32.46 degrees, the left laid it back at its own place (0.055, 0.29) turned
    // 22.67 degrees the other way, where it had lain at 0; on a table whose things slide off the ranking card
    // (things.ts, slipOffCard) the card so turned lay over the ranking card's edge and slid 35 mm. So the hand that
    // lays it turns about the upright line through the card's middle until the card's long side lies across him; the
    // card's middle stays where it was asked. It turns no farther than the wrist bends LAY_SQUARE_BEND_DEG off the
    // forearm's line (sleeve.ts, elbowFor): MEASURED, square at its own place bends the left wrist 37.9 degrees and
    // the right 30.5 (18.4 and 19.7 with no turn); square at (-0.22, 0.24) would bend the right 68.5, so there the
    // card is laid part of the way to square.
    const f = rot(qMul(pose.q, grip.thingInHand.q), [0, 0, 1]);
    return turnAtGrip(side, pose, carriedAt(grip), at, -Math.atan2(f[0], f[2]));
  };
  const turnAtGrip = (side: HandSide, pose: HandPose, local: Vec3, at: Vec3, angle: number): HandPose => {
    const turned = (share: number): HandPose => {
      const q = qMul(qAxis([0, 1, 0], angle * share), pose.q);
      return { ...pose, q, p: wristFor(q, local, at) };
    };
    const bend = (to: HandPose): number => (Math.acos(clamp(dot(rot(to.q, [0, 0, 1]), norm(sub(elbowFor(side, { p: to.p, q: to.q }).elbow, to.p))), -1, 1)) * 180) / Math.PI;
    let share = 1;
    if (bend(turned(1)) > LAY_SQUARE_BEND_DEG) {
      if (bend(pose) > LAY_SQUARE_BEND_DEG) return pose;
      let lo = 0;
      let hi = 1;
      for (let i = 0; i < 12; i++) {
        const mid = (lo + hi) / 2;
        if (bend(turned(mid)) > LAY_SQUARE_BEND_DEG) hi = mid;
        else lo = mid;
      }
      share = lo;
    }
    const to = turned(share);
    return { ...to, q: tidyQ(to.q), p: tidy3(to.p) };
  };
  /** The most the wrist bends off the forearm's line, as the arm is solved, for a hand turned to lay the house card square, degrees. */
  const LAY_SQUARE_BEND_DEG = 40;
  const hover = (world: Readonly<World>, side: HandSide): HandPose => {
    const a = aim(feltY, s.stackReturn ? pressTarget(world, side).eye : headAt);
    const q = reachTurn(side, c, a);
    return { p: wristFor(q, pinchPointLocal(side), [a[0], a[1] + 0.08, a[2]]), q, pinch: 0, curl: CURLS.rest };
  };
  /**
   * THE IDLE HOVER STAYS ON THE ARM (ruling B1237, 2). The pointer can be anywhere over the table, 1.35 m from the
   * shoulder and more; a hand that only follows it, holding nothing and playing no line, is asked no farther from
   * its shoulder over the seat than the arm's two bones. A place farther out is drawn in across the felt, toward the
   * shoulder, its height kept: the hand goes toward the pointer as far as the arm goes. Nothing else is held back: a
   * press on a thing still sends the hand to the thing, and a carry, a put, a knock and the watch are as they were.
   * By HOVER.onArm, on unless asked otherwise (B1256, 3): off, nothing here does anything and the hands go where they went.
   */
  const ARM_FULL_M = SLEEVE.upperArmM + SLEEVE.forearmM;
  // a place off the arm is put a hair inside (the poses are kept to 1e-7 m, tidy3), so the kept place is never over
  /**
   * The wrist's bound for a reach, a carry, a put-down and a throw's going on, from the shoulder's place over the
   * seat: 0.71 m from the shoulder leaned its most (ruling B1319, 2 a; ../reach.ts, boundLean leans along the line to
   * the wrist, so the two add).
   */
  const BOUND_FULL_M = BOUND.reachM + BOUND.leanMostM;
  // A desktop wager has to fit the sleeve, not just the outer interaction
  // radius. The table carries it past the fingers after the named release.
  const desktopStack = (shape?: ThingShape | null) =>
    HOVER.onArm && !BOUND.on && shape?.kind === "stack" && shape.owner === "You";
  // Pivot the wrist, never the money. Keep the pressed ray and stroke
  // decisions as requested; level the grip only on the physical path.
  const levelBand = (pose: HandPose, about: Vec3): HandPose => {
    const q = qAxis([0, 1, 0], yawAbout(pose.q));
    return { ...pose, q, p: wristFor(q, about, add(pose.p, rot(pose.q, about))) };
  };
  // A card can stop at the end of the arm only when the table accepts
  // a named slide. A direct release has to reach the aimed spot itself.
  const desktopCard = (shape?: ThingShape | null) =>
    HOVER.onArm && !BOUND.on && shape?.kind === "card" && shape.owner === "You" && takesPlace();
  const layingFan = (world: Readonly<World>, h: Hand) =>
    HOVER.onArm && !BOUND.on && h.mode === "carry" && h.holds === "fan.You" &&
    TURNS[h.turn] === "down" && held(world, h)?.kind === "fan";
  const strokeReach = (shape?: ThingShape | null) =>
    desktopStack(shape) || desktopCard(shape) || (shape?.kind === "keys" && s.ringArm && s[s.ringArm].lowKeys === shape.id)
      ? ARM_FULL_M : BOUND.on ? BOUND_FULL_M : BOUND.reachM;
  const onArm = (side: HandSide, p: Vec3, fullM = ARM_FULL_M, S = shoulderNow(side, c)): Vec3 => {
    if (dist(p, S) <= fullM - 5e-7) return p;
    const ARM_M = fullM - 1e-6;
    const dy = clamp(p[1] - S[1], -ARM_M, ARM_M);
    const flat = Math.sqrt(Math.max(0, ARM_M * ARM_M - dy * dy));
    const across = Math.hypot(p[0] - S[0], p[2] - S[2]);
    if (across < 1e-9) return [S[0], S[1] + dy, S[2]];
    return [S[0] + ((p[0] - S[0]) * flat) / across, S[1] + dy, S[2] + ((p[2] - S[2]) * flat) / across];
  };
  /** The wrists are kept this far apart, metres. */
  const APART_M = 0.2;
  /**
   * From `from` toward `to`, a place `r` from `o`, round `o` at `r` from it: the farthest place on that way no more
   * than `most` from `from`. A hand that is inside `r` by more than `most` goes straight out, `most` of the way.
   */
  const roundTo = (from: Vec3, to: Vec3, o: Vec3, r: number, most: number): Vec3 => {
    const f = sub(from, o);
    const a = len(f) > 1e-6 ? norm(f) : ([0, 1, 0] as Vec3);
    const b = norm(sub(to, o));
    const angle = Math.acos(clamp(dot(a, b), -1, 1));
    // straight across from each other: round by the side the hand is on, else by the near side of the table
    const side: Vec3 = Math.sin(angle) > 1e-6 ? b : norm(cross(a, Math.abs(a[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1]));
    const whole = Math.sin(angle) > 1e-6 ? angle : Math.PI / 2;
    const at = (share: number): Vec3 => {
      const d = norm(add(scale(a, Math.sin((1 - share) * whole)), scale(side, Math.sin(share * whole))));
      return add(o, scale(d, r));
    };
    const start = at(0);
    if (dist(start, from) > most) return add(from, scale(norm(sub(start, from)), most));
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) / 2;
      if (dist(at(mid), from) <= most) lo = mid;
      else hi = mid;
    }
    return at(lo);
  };
  /**
   * AN EMPTY HAND KEEPS OFF THE OTHER WRIST ACROSS THE FELT, AT ITS OWN HEIGHT (the lead's B1455, 3 a and c): the
   * place nearest `p` at its height that is APART_M from `o`. No height is added, so two empty hands inside each
   * other's keep-off do not climb over each other, and a hand whose place lies on the keep-off's edge comes down
   * to it round the edge.
   */
  const aside = (side: HandSide, p: Vec3, o: Vec3): Vec3 => {
    const dy = p[1] - o[1];
    if (Math.abs(dy) >= APART_M) return p;
    const r = Math.sqrt(APART_M * APART_M - dy * dy) + 4e-6;
    const ax = p[0] - o[0];
    const az = p[2] - o[2];
    const across = Math.hypot(ax, az);
    // (a place already APART_M from the wrist is left where it is. MEASURED before this, tests/hands.mouse-hover:
    // the other hand's hover stands 0.200002 m from the rest, inside the 4e-6 m this adds across the felt, and the
    // resting hand was put 2.01e-6 m from its place, over the row's 1e-6.)
    if (across >= r || Math.hypot(across, dy) >= APART_M) return p;
    return across > 1e-6 ? [o[0] + (ax / across) * r, p[1], o[2] + (az / across) * r] : [o[0] + (side === "left" ? -r : r), p[1], o[2]];
  };
  /** A hair outside that (tidy3 again): a kept place is not put out again, and the other hand, which keeps off this one in its turn, is not pushed from where it rests. */
  const KEEP_M = APART_M + 4e-6;
  const clearOfIt = (p: Vec3, o: Vec3) => dist(p, o) >= APART_M + 2e-6;
  /**
   * From a place on the arm but within the other wrist's keep-off, back across the felt toward over where this hand
   * rests, its height kept, as far as the keep-off's edge: the hand stops short of the other hand, on its own side of
   * it. The way back stays on the arm (both ends are on it). One answer for a place, and it moves evenly with the place, so a settled hand stands.
   */
  const shortOf = (side: HandSide, g: Vec3, o: Vec3): Vec3 => {
    const rest = restPose(side, c).p;
    const home: Vec3 = [rest[0], Math.min(g[1], shoulderNow(side, c)[1]), rest[2]];
    const along = sub(home, g);
    const from = sub(g, o);
    const A = along[0] * along[0] + along[1] * along[1] + along[2] * along[2];
    const B = 2 * (along[0] * from[0] + along[1] * from[1] + along[2] * from[2]);
    const C = from[0] * from[0] + from[1] * from[1] + from[2] * from[2] - KEEP_M * KEEP_M;
    const root = B * B - 4 * A * C;
    if (A < 1e-12 || root < 0) return g;
    const u = (-B + Math.sqrt(root)) / (2 * A);
    return u >= 0 && u <= 1 ? add(g, scale(along, u)) : g;
  };
  /** Where the idle hover is asked to be: the aim's place put on the arm, and short of the other hand where that lies in its keep-off. */
  const hoverGoal = (side: HandSide, p: Vec3, o: Vec3): Vec3 => {
    const g = onArm(side, p);
    return clearOfIt(g, o) ? g : shortOf(side, g, o);
  };
  /** A step of the idle hover on its way: on the arm; round the other hand by the nearest way out of its keep-off; short of it where that is off the arm. */
  const hoverStep = (side: HandSide, p: Vec3, o: Vec3): Vec3 => {
    const g = onArm(side, p);
    if (clearOfIt(g, o)) return g;
    const away = sub(g, o);
    const out = onArm(side, add(o, scale(len(away) > 1e-6 ? norm(away) : ([0, 1, 0] as Vec3), KEEP_M)));
    return clearOfIt(out, o) ? out : shortOf(side, g, o);
  };
  /** A throw's follow-through, seconds: the hand that let go at speed goes on after the pointer this long, as it always did, so the throw is the same throw. */
  const FOLLOW_S = 0.25;
  /** An empty idle hand can hover, without changing which hand owns the pointer. */
  const canHover = (side: HandSide): boolean => HOVER.onArm && s[side].mode === "free" && s[side].holds === null && s[side].line.length === 0 && s[side].follow === 0 && !s.looking;
  // ---- an empty hand and the boombox the other hand has (the lead's B9229) ----
  /** The boombox `side` has in its hand, carried or latched, where the world shows it, and its own half sizes; null where it has none. */
  const boomIn = (world: Readonly<World>, side: HandSide): { p: Vec3; back: Quat; half: Vec3 } | null => {
    const o = s[side];
    if (o.holds === null || (o.mode !== "carry" && o.mode !== "latched")) return null;
    const shape = held(world, o);
    const at = world.hands.more?.[side]?.thing;
    if (shape?.kind !== "boombox" || world.hands[side].holds !== o.holds || !at) return null;
    return { p: at.p as Vec3, back: qConj(at.q as Quat), half: shape.boxHalf ?? [shape.radius, shape.halfHeight, shape.radius] };
  };
  /** How far a point is outside a box about the middle of its own space, metres; 0 inside it. */
  const outOfBox = (l: Vec3, lo: Vec3, hi: Vec3): number => Math.hypot(Math.max(lo[0] - l[0], l[0] - hi[0], 0), Math.max(lo[1] - l[1], l[1] - hi[1], 0), Math.max(lo[2] - l[2], l[2] - hi[2], 0));
  /** The balls a hand is read as (BOOM_CLEAR): x, y, z and size, four numbers a ball; the joints about `at`, then, where sizes are given for it, the sleeve's line toward the elbow. */
  const handBalls = (side: HandSide, at: HandPose, jointM: number, sleeveM: readonly [number, number] | null, skip: (joint: number) => boolean = () => false): number[] => {
    const out: number[] = [];
    const joints = jointsOf(side, at, at.pinch, at.curl);
    for (let i = 0; i + 6 < joints.length; i += 7) if (!skip(i / 7)) out.push(joints[i], joints[i + 1], joints[i + 2], jointM);
    if (!sleeveM) return out;
    const to = sub(elbowFor(side, { p: at.p, q: at.q, lean: s.lean }).elbow, at.p);
    const long = len(to);
    if (long < 1e-6) return out;
    for (let d = BOOM_CLEAR.sleeveStepM; d <= SLEEVE.endM + 1e-9; d += BOOM_CLEAR.sleeveStepM) {
      out.push(at.p[0] + (to[0] * d) / long, at.p[1] + (to[1] * d) / long, at.p[2] + (to[2] * d) / long, lerp(sleeveM[0], sleeveM[1], d / SLEEVE.endM));
    }
    return out;
  };
  /** How far in the worst of a hand's balls is among boxes of the boombox's own space (`back` and `p` take the room there): 0 clear of all by BOOM_CLEAR.marginM, 1 a ball's middle inside one. */
  const ballsIn = (balls: readonly number[], p: Vec3, back: Quat, boxes: readonly (readonly [Vec3, Vec3])[]): number => {
    let worst = 0;
    for (let i = 0; i < balls.length; i += 4) {
      const l = rot(back, sub([balls[i], balls[i + 1], balls[i + 2]], p));
      const keep = balls[i + 3] + BOOM_CLEAR.marginM;
      for (const [lo, hi] of boxes) worst = Math.max(worst, (keep - outOfBox(l, lo, hi)) / keep);
    }
    return worst;
  };
  /**
   * HOW FAR AN EMPTY HAND IS IN THE BOOMBOX THE OTHER HAND HAS (the lead's B9229), for a pose: 0 clear, 1 a ball's
   * middle inside; null where the other hand has none. MEASURED before this (night.later, seed 1987, the hands as
   * drawn against the boombox as drawn): the left hand at rest stood 551 points of its skin inside the boombox the
   * right hand carried, 32.5 mm deep, on every tick, and the hand the mouse moved after Tab stood in it whole
   * (6,329 of 6,723 points).
   */
  const boomDepth = (world: Readonly<World>, side: HandSide): ((at: HandPose) => number) | null => {
    const box = boomIn(world, other(side));
    if (!box) return null;
    const boxes = [[scale(box.half, -1), box.half]] as const;
    return (at) => ballsIn(handBalls(side, at, BOOM_CLEAR.jointM, BOOM_CLEAR.sleeveM), box.p, box.back, boxes);
  };
  /**
   * WHERE AN EMPTY HAND IS ASKED TO BE WITH THE BOOMBOX IN THE OTHER HAND: `want` where the hand there is clear of
   * it, else the nearest place round it, at its height, that is clear, on the arm as drawn (ARM_FULL_M, the reach
   * as it was) and off the other wrist; a place across from the hand's own side counts farther (BOOM_CLEAR), so
   * the hand gives way to its own side where it can and is not left with the boombox between it and its key.
   * None such: `want`.
   */
  const clearOfBoom = (side: HandSide, want: Vec3, clearAt: (p: Vec3) => boolean): Vec3 => {
    if (clearAt(want)) return want;
    const S = shoulderNow(side, c);
    const o = s[other(side)].p;
    const own = side === "left" ? -1 : 1;
    let best: Vec3 | null = null;
    let least = Infinity;
    for (let r = BOOM_CLEAR.stepM; r <= BOOM_CLEAR.mostM + 1e-9 && r < least; r += BOOM_CLEAR.stepM) {
      for (let k = 0; k < BOOM_CLEAR.ways; k++) {
        const a = (k * 2 * Math.PI) / BOOM_CLEAR.ways;
        const cost = r + BOOM_CLEAR.acrossCost * Math.max(0, -own * r * Math.cos(a)) - 1e-4 * own * Math.cos(a);
        const p: Vec3 = [want[0] + r * Math.cos(a), want[1], want[2] + r * Math.sin(a)];
        if (cost >= least || dist(p, S) > ARM_FULL_M - 1e-6 || dist(p, o) < KEEP_M || !clearAt(p)) continue;
        best = p;
        least = cost;
      }
    }
    return best ?? want;
  };
  const target = (world: Readonly<World>, side: HandSide, hoverSide = s.active): HandPose => {
    const h = s[side];
    if (h.mode === "watch") {
      const readingFan = side === "left" && (s.right.mode === "carry" || s.right.mode === "latched") &&
        TURNS[s.right.turn] === "you" && held(world, s.right)?.kind === "fan";
      return watchPose(c, headAt, readingFan);
    }
    if (h.mode === "latched" && h.stay && h.stayLean) {
      // Held still at the body, level: the shoulders carry it as he leans.
      // The pointer does not move it. The wrist's own lag and step cap apply.
      const d = sub(s.lean, h.stayLean);
      return { ...h.stay, p: tidy3(onArm(side, [h.stay.p[0] + d[0], h.stay.p[1], h.stay.p[2] + d[2]])) };
    }
    if (h.mode === "latched" || h.mode === "press") return h.stay ?? h;
    if (h.mode === "carry" && h.loosePickup && h.holds && h.holds === h.rowPickup && !h.sendTo && TURNS[h.turn] === "down") {
      const item = held(world, h);
      const peer = item && desktopCard(item) && recoveredPeer(world, side, h);
      // Stage beside the fan, not on the felt behind it. Leave the
      // remaining card width to the slow approach when the button lifts.
      if (item && peer) return carryPose(side, c, item,
        add(peer.p, [side === "left" ? -2 * item.radius : 2 * item.radius, 0, 0]));
    }
    if (h.mode === "carry") return carry(world, side, h) ?? hover(world, side);
    if (s.recline) {
      // Rest the two open hands with the body, not out on the table.
      const rest = restPose(side, c);
      return { ...rest, p: add(rest.p, s.lean) };
    }
    if (side === hoverSide && !s.looking) return hover(world, side);
    return restPose(side, c);
  };
  /** Whether a hand, as `at` has it, is out of every place a turning boombox will pass (BOOM_TURN; the balls of BOOM_CLEAR). */
  const turnClear = (side: HandSide, at: HandPose, half: Vec3, boxes: readonly number[]): boolean => {
    const balls = handBalls(side, at, BOOM_CLEAR.jointM, BOOM_CLEAR.sleeveM);
    const box = [[scale(half, -1), half]] as const;
    for (let i = 0; i + 6 < boxes.length; i += 7) {
      if (ballsIn(balls, [boxes[i], boxes[i + 1], boxes[i + 2]], qConj([boxes[i + 3], boxes[i + 4], boxes[i + 5], boxes[i + 6]]), box) > 0) return false;
    }
    return true;
  };
  /**
   * F on a boombox carried by `side`, the other hand empty and at rest (BOOM_TURN): the way the boombox takes to
   * the turn `to` is reckoned here, once, and kept. True where the turn waits for the other hand to be out of
   * that way; false where it is made at once (the hand already out of it and kept where it is, or no boombox,
   * the other hand not free, or no place out of the way within the hand's reach: the turn as it was).
   */
  const boomTurn = (world: Readonly<World>, side: HandSide, to: number): boolean => {
    const h = s[side];
    const o = s[other(side)];
    if (h.mode !== "carry" || h.holds === null || h.line.length > 0 || o.holds !== null || o.mode !== "free" || o.line.length > 0) return false;
    const shape = held(world, h);
    const hand = world.hands[side];
    const box = world.hands.more?.[side]?.thing;
    if (shape?.kind !== "boombox" || hand.holds !== h.holds || !box) return false;
    const dest = carry(world, side, { ...h, turn: to });
    if (!dest) return false;
    const back = qConj(hand.wrist.q);
    const local = rot(back, sub(box.p as Vec3, hand.wrist.p));
    const relative = qMul(back, box.q as Quat);
    const half: Vec3 = shape.boxHalf ?? [shape.radius, shape.halfHeight, shape.radius];
    // (the carry's own lag, below in `follow`: 0.22 of the way left a tick, no more than 2.2 m/s; the turn 0.22 of what is left)
    const boxes: number[] = [];
    const top = wristStep(hz);
    let p: Vec3 = h.p;
    let q: Quat = h.q;
    for (let i = 0; i < BOOM_TURN.mostSteps; i++) {
      const step = scale(sub(dest.p, p), 0.22);
      const far = len(step);
      p = add(p, far > top ? scale(step, top / far) : step);
      q = qSlerp(q, dest.q, 0.22);
      boxes.push(...add(p, rot(q, local)), ...qMul(q, relative));
      if (dist(p, dest.p) < BOOM_TURN.nearM && Math.abs(q[0] * dest.q[0] + q[1] * dest.q[1] + q[2] * dest.q[2] + q[3] * dest.q[3]) > 1 - 1e-7) break;
    }
    const ticksRound = boxes.length / 7 + BOOM_TURN.settleTicks;
    if (turnClear(other(side), { p: o.p, q: o.q, pinch: o.pinch, curl: o.curl }, half, boxes)) {
      s.turning = { side, id: h.holds, to, aside: o.p, half, boxes, waited: 0, left: ticksRound };
      return false;
    }
    const rest = target(world, other(side));
    const aside = clearOfBoom(other(side), o.p, (at) => turnClear(other(side), { ...rest, p: at }, half, boxes));
    if (aside === o.p) return false;
    s.turning = { side, id: h.holds, to, aside, half, boxes, waited: 0, left: null };
    return true;
  };
  /**
   * EACH TICK OF A BOOMBOX'S TURN (BOOM_TURN): dropped, with a turn not yet made, where the carrying hand no
   * longer carries that boombox by the pointer or the other hand is no longer empty and at rest (let go, Tab, the
   * pointer lost, a reach begun: no turn comes later); the turn made when the other hand is out of the way.
   */
  const turnHeld = (world: Readonly<World>): void => {
    const t = s.turning;
    if (!t) return;
    const h = s[t.side];
    const o = s[other(t.side)];
    if (h.holds !== t.id || h.mode !== "carry" || world.hands[t.side].holds !== t.id || s.active !== t.side || o.holds !== null || o.mode !== "free" || o.line.length > 0) {
      s.turning = null;
      return;
    }
    if (t.left === null) {
      t.waited++;
      if (t.waited <= BOOM_TURN.waitTicks && !turnClear(other(t.side), { p: o.p, q: o.q, pinch: o.pinch, curl: o.curl }, t.half, t.boxes)) return;
      h.turn = t.to;
      t.left = t.boxes.length / 7 + BOOM_TURN.settleTicks;
    } else if (--t.left <= 0) s.turning = null;
  };
  const reachTicks = (from: Vec3, to: Vec3) => Math.max(ticks(0.2), ticks(dist(from, to) * c.hands.motion.reachSecondsPerMetre[0]));
  const play = (h: Hand, line: Phase[]) => {
    h.line = line;
    h.lineTick = 0;
    h.from = null;
  };

  /**
   * THE IDLE HOVER GOES OVER A THING THAT STANDS, NOT THROUGH IT (ruling B1286, 5). MEASURED before this: the right
   * hand following the pointer onto his own glass went level through where it stood, to the felt behind it, and
   * pushed it 120.5 mm. The table moves a thing that lies in front of the flat of an empty hand: a circle of
   * PUSH.radiusM about the hand's grip point (PUSH.grip from the wrist, in the hand's frame), from PUSH.belowM under
   * it to as far over it (src/scenes/table/queries.ts, HAND; tests/hands.mouse-reach.test.ts holds these numbers to
   * the table's). So where that circle would come within PUSH.clearM of a standing thing, the wrist is kept high
   * enough that the flat of the hand is over the thing's top by PUSH.overM; the height eases in over PUSH.easeM of
   * the way toward the thing, so the hand rises as it comes and does not step.
   */
  const hoverOver = (world: Readonly<World>, p: Vec3, q: Quat): Vec3 => {
    const grip = rot(q, PUSH.grip);
    const tip = rot(q, [0, 0, -PUSH.handM]);
    let y = p[1];
    for (const shape of everything(world)) {
      if (!standsTall(shape) || shape.where !== "table") continue;
      // how near the hand, from the wrist to the fingers' ends, comes to the thing's axis, across the felt
      const ax = shape.p[0] - p[0];
      const az = shape.p[2] - p[2];
      const ll = tip[0] * tip[0] + tip[2] * tip[2];
      const u = ll > 1e-12 ? clamp01((ax * tip[0] + az * tip[2]) / ll) : 0;
      const near = Math.hypot(ax - tip[0] * u, az - tip[2] * u);
      const need = shape.radius + PUSH.radiusM + PUSH.clearM;
      if (shape.p[1] + shape.halfHeight - feltY > ROUND_TALL_M) continue;
      if (near >= need + PUSH.easeM) continue;
      const share = 1 - easeBoth(clamp01((near - need) / PUSH.easeM));
      const over = shape.p[1] + shape.halfHeight + PUSH.belowM + PUSH.overM - grip[1];
      y = Math.max(y, feltY + (over - feltY) * share);
    }
    // A THING THAT STANDS TALLER THAN A GLASS (the bottle) IS GONE ROUND, NOT OVER (ruling B1319, 4: an empty hand
    // stays low). MEASURED before this: the empty right hand, free again beside the whiskey bottle after a put-down,
    // was put over the bottle's top, the wrist from 0.805 m to 1.065 m in one tick (the shoulder is at 1.04 m), and
    // stayed there. Now the hand, from the wrist to the fingers' ends, is kept `need` from the bottle's axis across
    // the felt, by the nearest way out; its height is the hover's own.
    let x = p[0];
    let z = p[2];
    for (const shape of everything(world)) {
      if (!standsTall(shape) || shape.where !== "table" || shape.p[1] + shape.halfHeight - feltY <= ROUND_TALL_M) continue;
      if (shape.p[1] - shape.halfHeight > y + 0.05) continue;
      const ax = shape.p[0] - x;
      const az = shape.p[2] - z;
      const ll = tip[0] * tip[0] + tip[2] * tip[2];
      const u = ll > 1e-12 ? clamp01((ax * tip[0] + az * tip[2]) / ll) : 0;
      const dx = tip[0] * u - ax;
      const dz = tip[2] * u - az;
      const near = Math.hypot(dx, dz);
      const need = shape.radius + PUSH.radiusM + PUSH.clearM;
      if (near >= need) continue;
      // on the axis itself: back toward the player
      const nx = near > 1e-6 ? dx / near : 0;
      const nz = near > 1e-6 ? dz / near : 1;
      x += nx * (need - near);
      z += nz * (need - near);
    }
    return y > p[1] || x !== p[0] || z !== p[2] ? [x, y, z] : p;
  };
  /** A thing whose top stands more than this over the felt is gone round by an empty hand, not over (a glass is 0.085 m, the lighter 0.07 m, the bottle 0.28 m). */
  const ROUND_TALL_M = 0.12;
  /**
   * The most an empty hand is moved in one tick where a standing thing is kept off: the reach's top speed, and UP
   * FIRST. A hand that is free again beside a glass (it has just put a thing down there) was put over the glass's
   * top in one tick (MEASURED: a step of 58.6 to 129.6 mm). Held to its top speed on a straight way it comes at the
   * glass before it is over it and pushes it (MEASURED: Sal's glass sent 0.6 m). So it rises where it is, at its
   * top speed, and goes on across the felt with what is left of the tick's way once the rise is within it: the
   * table pushes only with a hand that moves across the felt (src/scenes/table/queries.ts, pushWith).
   */
  const offStep = (from: Vec3, to: Vec3): Vec3 => {
    const most = wristStep(hz);
    if (dist(from, to) <= most) return to;
    const up = to[1] - from[1];
    if (up >= most) return [from[0], from[1] + most, from[2]];
    const left = Math.sqrt(Math.max(0, most * most - up * up));
    const across = Math.hypot(to[0] - from[0], to[2] - from[2]);
    const k = across > 1e-9 ? Math.min(1, left / across) : 0;
    return [from[0] + (to[0] - from[0]) * k, to[1], from[2] + (to[2] - from[2]) * k];
  };
  /** A thing that stands taller than the flat of a hand passing over the felt: a glass, a bottle. */
  const standsTall = (shape: ThingShape): boolean => !shape.flat && shape.where !== "hand" && shape.halfHeight >= 0.03;
  /** How far over a standing thing's grasp the hand comes before it comes down, above the thing's half height, and the arc of its way there, metres. */
  const OVER_STANDING_M = 0.08;
  const OVER_LIFT_M = 0.05;
  /** A vessel poured into a glass is carried with its foot this far over that glass's rim, and leans once its middle is within POUR_NEAR_M of the rim's across the felt. */
  const POUR_OVER_M = 0.03;
  const POUR_NEAR_M = 0.012;
  /**
   * A vessel tipped to pour stands up again this fast, radians a second, when its key is let go (the lead's B8258;
   * the hands owner asked for about 270). It leans at USE.radPerSecond, 90 degrees a second, as before, and a thing
   * tipped at his mouth comes back at that too. The table's flow follows the lean (pour.ts, POUR.riseRad), so what
   * goes on leaving after the key is what the turn back to the lean that holds takes. MEASURED, real night, seed 2,
   * the full whiskey bottle let go at 115 degrees over a glass: at 90 a second 24.7 ml more over 27 ticks, upright
   * 84 ticks after; at 270, 10.2 ml over 11, upright after 37; at 360, 8.2 ml over 9, upright after 32, the largest
   * turn 5.9 degrees a tick; at 480, 6.6 ml over 7, 7.8 degrees a tick. STATED: 360, the last step that buys 2 ml.
   */
  const POUR_BACK_RAD_PER_SECOND = (360 * Math.PI) / 180;
  /** A thing on the table that is not flat and whose half height is this or more is come down on from over it, metres. */
  const FROM_OVER_M = 0.02;
  /** A flat thing whose underside is this far or more over the felt lies on another thing; the least the hand comes over its grasp for it, metres. */
  const ON_ANOTHER_M = 0.001;
  const ON_ANOTHER_RISE_M = 0.01;
  /** The way down on a flat thing that lies on another, seconds (see grab). */
  const ON_ANOTHER_DOWN_S = 0.1;
  /** The way across the felt, metres, past which a hand sent for a card that is read comes over it first and then down. */
  const READ_ACROSS_M = 0.05;
  /** How far over the top of a thing that is sliding in the hand waits for it, metres. */
  const OVER_SLIDING_M = 0.03;
  /** How many ticks the waiting hand names the thing it asks back (the hands' system asks the table on the first). */
  const CALL_TICKS = 3;

  /** The step of the walk in flatOn across the felt, metres. */
  const FLAT_STEP_M = 0.005;
  /**
   * WOULD THE TABLE PUSH WITH THE FLAT OF THE EMPTY HAND ON THIS LEG (the lead's B11348 and B11352, Dec 18, 2026)? The
   * leg is walked as a line plays it: the wrist straight from `a` to `b` with the line's lift, the hand turned from
   * the one turn to the other on the way, a step each 5 mm of the felt. At each step the table's own rule is asked
   * of the flat (src/scenes/table/queries.ts, pushWith; HAND there is PUSH here, held to it by
   * tests/hands.mouse-reach.test.ts): a thing in front of the flat's way across the felt, its axis within its
   * radius and PUSH.radiusM of the grip point (here PUSH.clearM more), and in the flat's height, PUSH.belowM under
   * the grip point to as far over it. A leg with no way across the felt pushes nothing, as at the table.
   * `wristY`: the least height of the wrist at which the flat is PUSH.overM over the top of every thing it comes to
   * so on this leg (-Infinity: it comes to none). Only things that are not flat and lie on the table are read; no
   * thing, kind or place is named.
   */
  const flatOn = (stand: readonly ThingShape[], a: { p: Vec3; q: Quat }, b: { p: Vec3; q: Quat }, lift: number, clearM: number = PUSH.clearM): { hit: boolean; wristY: number } => {
    const n = Math.max(8, Math.ceil(Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]) / FLAT_STEP_M));
    let hit = false;
    let wristY = -Infinity;
    let was = add(a.p, rot(a.q, PUSH.grip));
    for (let i = 1; i <= n; i++) {
      const e = i / n;
      const g = rot(qSlerp(a.q, b.q, e), PUSH.grip);
      const now = add(add(lerp3(a.p, b.p, e), [0, lift * Math.sin(Math.PI * e), 0]), g);
      const mx = now[0] - was[0];
      const mz = now[2] - was[2];
      if (Math.hypot(mx, mz) >= 1e-6) for (const o of stand) {
        const dx = o.p[0] - now[0];
        const dz = o.p[2] - now[2];
        if (Math.hypot(dx, dz) > o.radius + PUSH.radiusM + clearM || dx * mx + dz * mz <= 0) continue;
        const top = o.p[1] + o.halfHeight;
        wristY = Math.max(wristY, top + PUSH.belowM + PUSH.overM - g[1]);
        if (top >= now[1] - PUSH.belowM && o.p[1] - o.halfHeight <= now[1] + PUSH.belowM) hit = true;
      }
      was = now;
    }
    return { hit, wristY };
  };
  /** What the flat of an empty hand is kept clear of on a line: every thing on the table that is not flat, but the one named. */
  const standsOn = (world: Readonly<World>, but: string | null): ThingShape[] => everything(world).filter((o) => o.id !== but && !o.flat && o.where === "table");

  // ---- what the events do ----
  const grab = (world: Readonly<World>, side: HandSide, lies: ThingShape, back = false, comesIn = 0, scoop = false, pressEye = headAt) => {
    const h = s[side];
    let shape = lies;
    const grip = gripFor(side, shape);
    let closed = closedFor(grip);
    const ownCard = port.playerCards(world).find(k => k.id === shape.id);
    const member = ownCard?.inFan === true;
    const inFan = member && shape.where !== "table";
    // A miss outside the discard ring remains in this hand, but not in the row.
    // This enables targeting the held fan, not a pickup of any extra cards.
    h.rowPickup = shape.where === "table" && ownCard &&
      (member || (ownCard.onFelt && ownCard.atRest && !ownCard.pastLine)) ? shape.id : undefined;
    h.loosePickup = h.rowPickup && !member ? true : undefined;
    if (inFan) h.inspect = { id: shape.id, x: s.x, y: s.y };
    else delete h.inspect;
    let pose = graspPose(side, c, shape);
    // A palm already level coming off a wager can stay level for
    // the next pinch when that shortens the reach. Plan the approach
    // and its clearance from the actual wrist, not a pitched detour.
    if (!back && s.stackReturn && desktopStack(shape) && takesPlace() && shape.where === "table" &&
        h.q[0] === 0 && h.q[2] === 0) {
      const flat = graspPose(side, c, shape, reachTurn(side, c, shape.p, "down", 0));
      if (dist(h.p, flat.p) < dist(h.p, pose.p) && dist(flat.p, shoulderNow(side, c)) <= ARM_FULL_M) pose = flat;
    }
    // THE BOOMBOX'S HANDLE FROM THE SIDE AWAY FROM ITS KEYS (BOOM_TAKE, above): read once here, no search.
    if (!back && BOOM_TAKE.on && shape.kind === "boombox" && rot(shape.q, [0, 1, 0])[1] >= BOOM_TAKE.upLeast) {
      const inBox = qMul(qConj(shape.q), pose.q);
      const off = (BOOM_TAKE.yawDeg * Math.PI) / 180 - 2 * Math.atan2(inBox[1], inBox[3]);
      const by = Math.atan2(Math.sin(off), Math.cos(off));
      const q = tidyQ(qMul(qAxis([0, 1, 0], by), pose.q));
      const p = tidy3(wristFor(q, carriedAt(grip), shape.p));
      if (Math.abs(by) > (BOOM_TAKE.leaveDeg * Math.PI) / 180 && dist(p, shoulderNow(side, c)) <= BOUND_FULL_M) pose = { ...pose, p, q };
    }
    // THE STROKE IN REVERSE (the lead's B1347, 1): the thing lies past the reach, so the hand goes to its waiting
    // place, the grasp brought back onto the bound on its own line from the shoulder, and closes there; the hands'
    // system gives it the hold from that far and the thing comes into the grip in the stroke's ticks (reach.ts,
    // STROKE_BACK). No tick of it is past the bound.
    if (back) pose = { ...pose, p: tidy3(onArm(side, pose.p, backReach(world, shape) - BACK_INSIDE_M)) };
    // THE SLIDE PLAYED BACKWARD (the lead's B1366, 3): where the table has the call the hand goes to that waiting
    // place open, names the thing there for CALL_TICKS, and the hands' system asks the table to slide it to the
    // place under the grip. The hand closes on nothing: callBack, below, sends it for the thing where the slide
    // ends, and with no slide the hand comes back as it went.
    if (back && port.slideBack) {
      h.lift = 0;
      h.turn = 0;
      h.upWaiting = false;
      h.mode = "reach";
      h.calls = { id: shape.id, y: shape.p[1], reach: backReach(world, shape) };
      const wait = { ...pose, pinch: 0, curl: CURLS.open };
      play(h, [{ to: wait, ticks: reachTicks(h.p, wait.p), lift: 0.03 }, { to: wait, ticks: CALL_TICKS, holds: shape.id }, { ticks: 1, holds: null }]);
      return;
    }
    let over: HandPose | null = null;
    let fanTravel: number | null = null;
    /** Out of a held fan: from over it, on the card's far edge, the palm to its face. */
    const fromFan = () => {
      const face = rot(shape.q, [0, 1, 0]);
      const edge = add(shape.p, rot(shape.q, [0, 0, -(shape.radius + 0.018)]));
      const q = qFacing(norm(sub(shape.p, edge)), face);
      pose = { p: wristFor(q, grip.thingInHand.p, edge), q, pinch: 0, curl: CURLS.open };
      over = { ...pose, p: add(pose.p, scale(norm(sub(edge, shape.p)), 0.13)) };
      return over.p;
    };
    if (inFan) {
      // A CARD OF THE FAN PAST THIS HAND'S REACH (ruling B1319, 4: a hand never goes past its leaned reach). MEASURED
      // before this: the left hand taking the fourth card of a fan held at the right stood 0.8227 m from its
      // shoulder, the bound being 0.79 m there, and let the card fall at once. The hand that holds the fan brings
      // it toward the taking hand, as far as the card's place is past the reach, and stays there.
      const o = s[other(side)];
      const sh = shoulderNow(side, c);
      const most = BOUND_FULL_M - 0.004;
      // Read the actual card under the pointer before moving the fan. Bring it
      // to the same near reading grip as the two-handed pull. The holder's
      // latch remains its original pose: put it back once the card is clear.
      const cards = held(world, o);
      const heldFan = HOVER.onArm && !BOUND.on && o.mode === "latched" && o.stay &&
        (!o.line.length || o.line.at(-1)?.fanHome) && cards?.kind === "fan";
      // On the rejoin frame the selected ID already belongs to the larger fan
      // but its picture is still on the old spread. Use that ID's eight corners
      // from the new outline (x, y, z order) in the holder's actual grip.
      if (heldFan && o.line.length && cards?.floorCorners) {
        const members = port.playerCards(world).filter(k => k.inFan && k.heldBy === other(side)).sort((a, b) => a.place - b.place);
        const i = members.findIndex(k => k.id === shape.id);
        if (i >= 0 && cards.floorCorners.length === members.length * 8) {
          const a = cards.floorCorners.slice(i * 8, i * 8 + 8);
          const hand = world.hands[other(side)].wrist;
          const local = heldAs(gripFor(other(side), cards), hand.q).thingInHand;
          const q = qMul(hand.q, local.q);
          const center = add(hand.p, rot(hand.q, local.p));
          shape = { ...shape, p: add(center, rot(q, lerp3(a[0]!, a[7]!, 0.5))),
            q: qMul(q, qFacing(sub(a[0]!, a[1]!), sub(a[0]!, a[2]!))) };
        }
      }
      let far = fromFan();
      let meet: HandPose | null = null;
      if (heldFan && cards && TURNS[o.turn] === "you") {
        const near = lookPose(other(side), c, gripFor(other(side), cards), headAt, undefined, true);
        const hand = world.hands[other(side)].wrist;
        const turn = qMul(near.q, qConj(hand.q));
        const there = { ...shape, p: add(near.p, rot(turn, sub(shape.p, hand.p))), q: tidyQ(qMul(turn, shape.q)) };
        const pull = pullCardPose(side, there);
        // The other hand may be well across the body. Turn into the
        // forearm at the outer end of the pull, leaving room to turn the
        // card flat on the way to the felt. Pivot about the index pad, not
        // the wrist: the pinched edge must still belong to the chosen card.
        const tip = handPoints(side, { p: [0, 0, 0], q: [0, 0, 0, 1] }, pull.pose.pinch, pull.pose.curl).tips[1];
        const pad = add(pull.pose.p, rot(pull.pose.q, tip));
        // On the stacked side the right ring knuckle would come through the
        // holding thumb. Roll the back of the hand out over the top edge,
        // keeping the same index contact for both the approach and the pull.
        const across = side === "right"
          ? qNorm(qMul(pull.pose.q, qMul(qAxis([1, 0, 0], -5 * Math.PI / 18), qAxis([0, 0, 1], Math.PI / 3))))
          : pull.pose.q;
        const from = add(wristFor(across, tip, pad), pull.away);
        const arm = norm(sub(elbowFor(side, { p: from, q: across, lean: s.lean }, c).elbow, from));
        const lateral = Math.asin(clamp(dot(rot(across, [1, 0, 0]), arm), -1, 1));
        const excess = clamp(Math.abs(lateral) - Math.PI / 16, 0, Math.PI / 7.5);
        const aligned = qMul(across, qAxis([0, 1, 0], Math.sign(lateral) * excess));
        // As the fingers close, the curled tips must pass outside the
        // holder's index and thumb, including on a partly emptied fan.
        // Keep the contact point fixed and roll the knuckles clear in
        // the wrist's own frame. The fan is layered, not mirror symmetric.
        const tilt = Math.PI / 36;
        const clear = qMul(qAxis([1, 0, 0], -tilt), side === "right"
          ? qMul(qAxis([0, 1, 0], -3 * tilt), qAxis([0, 0, 1], 6 * tilt))
          : qAxis([0, 1, 0], -tilt));
        const q = qNorm(qMul(aligned, clear));
        const touch = wristFor(q, tip, pad);
        const out = add(touch, pull.away);
        const end = dist(out, sh) > dist(touch, sh) ? out : touch;
        const d = scale(norm(sub(sh, end)), Math.max(0, dist(end, sh) - (ARM_FULL_M - 0.008)));
        meet = { ...near, p: tidy3(add(near.p, d)) };
        pose = { ...pull.pose, p: tidy3(add(touch, d)), q };
        over = { ...pose, p: tidy3(add(out, d)) };
        closed = pull.closed;
      } else if (heldFan && o.stay && TURNS[o.turn] === "down" && (dist(far, sh) > ARM_FULL_M || o.line.length)) {
        // Keep the flat fan flat. Bring the selected edge and the whole
        // approach in together, including the lift back out of the pinch.
        const out = add(pose.p, scale(norm(sub(far, pose.p)), 2 * shape.radius));
        const rise: Vec3 = [0, Math.max(0, sh[1] - o.p[1]), 0];
        const level = add(out, rise);
        const d = add(rise, sub(onArm(side, level, ARM_FULL_M - 0.008), level));
        const hand = add(o.p, d), at = add(pose.p, d);
        if (dist(hand, shoulderNow(other(side), c)) <= ARM_FULL_M && dist(at, sh) <= ARM_FULL_M) {
          meet = { ...o.stay, p: hand };
          pose = { ...pose, p: at };
          over = { ...pose, p: add(out, d) };
        }
      }
      if (meet && over && o.stay) {
        fanTravel = Math.max(reachTicks(h.p, far), reachTicks(h.p, over.p), reachTicks(o.p, meet.p));
        play(o, [
          { to: meet, ticks: fanTravel },
          { ticks: ticks(0.25) + ticks(c.hands.motion.holdBeforeGrabSeconds[0]) + ticks(0.1) +
              ticks(c.hands.checks.blendInSeconds * 2) + ticks(0.25) },
          { to: o.stay, ticks: reachTicks(meet.p, o.stay.p) },
        ]);
      }
      if (HOVER.onArm && BOUND.on && o.mode === "latched" && o.stay && dist(far, sh) > most) {
        const was = shape;
        let d: Vec3 = [0, 0, 0];
        for (let i = 0; i < 6 && dist(far, sh) > most; i++) {
          d = add(d, scale(norm(sub(sh, far)), dist(far, sh) - most + 0.002));
          shape = { ...was, p: add(was.p, d) };
          far = fromFan();
        }
        if (dist(far, sh) <= most && dist(add(o.stay.p, d), shoulderNow(other(side), c)) <= BOUND_FULL_M) o.stay = { ...o.stay, p: tidy3(add(o.stay.p, d)) };
        else {
          shape = was;
          fromFan();
        }
      }
      // Closing on the far edge can put the taking middle fingertip through the
      // index behind the fan. Tip the wrist about the pinch, keeping its place,
      // approach point and timing. Seed 2, left fan, right taking the top card:
      // 7.1 mm inside at the close; 18 degrees leaves 2.3 mm between the tips.
      const fan = world.hands[other(side)];
      const heldTips = handPoints(other(side), fan.wrist, fan.pinch, fan.curl).tips;
      const taking = (at: Pose) => handPoints(side, at, grip.pinch, grip.curl).tips;
      if (fanTravel === null && dist(taking(pose)[2], heldTips[1]) < 2 * HAND.tipRadius) {
        const turn = qAxis(rot(shape.q, [1, 0, 0]), Math.PI / 10);
        const pinch = pinchPointLocal(side);
        const at = add(pose.p, rot(pose.q, pinch));
        const q = qMul(turn, pose.q);
        const p = wristFor(q, pinch, at);
        if (dist(p, sh) <= most && taking({ p, q }).every(t => heldTips.every(u => dist(t, u) >= 2 * HAND.tipRadius))) pose = { ...pose, p, q };
      }
    }
    // A THING THAT STANDS IS COME DOWN ON FROM OVER IT (ruling B1286, 5: the push of his own glass is not meant).
    // MEASURED before this: the right hand sent for his glass from its rest place came in level through where the
    // glass stood, pushed it 188.9 mm and came away empty; the table moves a thing that lies in front of the flat of
    // an empty hand moving at its height. From straight over its grasp the hand comes down with no way across the
    // felt, and nothing is in front of it.
    let down: HandPose | null = null;
    /** For a thing whose top is over the usual way in: where the hand goes straight up to first. */
    let up: HandPose | null = null;
    /** The way down from over the thing, seconds (the standing thing's, the roll's and a waited thing's own). */
    let downS = 0.25;
    // HIS ROLL TOO (the lead's B1382, 6: a bet moves no other thing over 5 mm). MEASURED before this, real table,
    // seed 2: the left hand sent for his roll came in level, pushed the roll 15.0 mm before it closed on it, and
    // the roll pushed the ashtray 6.59 mm. A thing that is not flat and stands FROM_OVER_M or more over its
    // middle (the roll 0.027 m) is come down on.
    if (!over && (standsTall(shape) || (!shape.flat && shape.where === "table" && shape.halfHeight >= FROM_OVER_M))) {
      down = pose;
      // and high enough that the flat of the hand is over the thing's own top (a bottle's grasp is low on it:
      // MEASURED before this, the whiskey bottle taken by the leaning mouse: the hand came over it with its flat
      // 13 mm under the bottle's top, the table's push slid the bottle 107 mm and it knocked his glass over)
      // such a thing the hand does not come across to either: it goes up where it is first, then across over the top
      // (the table pushes with a hand that moves across the felt at the thing's height; straight up it pushes nothing)
      const flat = add(pose.p, rot(pose.q, PUSH.grip));
      const usual = shape.halfHeight + OVER_STANDING_M;
      const clear = shape.p[1] + shape.halfHeight + PUSH.belowM + PUSH.overM - flat[1];
      over = { ...pose, p: add(pose.p, [0, Math.max(usual, clear), 0]) };
      if (clear > usual && h.p[1] < over.p[1]) up = { ...over, p: [h.p[0], over.p[1], h.p[2]] };
      // AND THE THING ITSELF IS NOT PUSHED ON THE WAY TO OVER IT (B11291, B11367). MEASURED before this, night.later,
      // seed 1987, the boombox laid along the rail at (0.226, 0.901, 0.511), the right hand at its not-active rest
      // (0.079, 0.825, 0.525) after the left paid his ante: on the one line to over the handle its grip point came
      // 122 mm from the box's middle on tick 10 with its flat 95 mm under the box's top; the table's push took the
      // box on ticks 10 to 12 and it went off the rail to the floor, untaken. The same leg is asked of the table's
      // rule (flatOn, above; the table's own circle and one step of the walk more, not PUSH.clearM: the line comes to
      // this thing on purpose) for the thing itself, on the table as there: where it would push, the hand goes straight
      // up where it is first. THE STEP MORE (B11384): MEASURED with the circle alone, the hairspray at (-0.121, 0.318),
      // the left hand, tick 5: grip point 70.6 mm from its axis (rule 72.5), the flat's lower edge 2 mm under its top,
      // for one tick; the can went 0.5 mm, his roll 3.0 mm. That stretch is shorter than a step and was stepped over.
      else if (shape.where === "table" && h.p[1] < over.p[1] && flatOn([shape], h, over, OVER_LIFT_M, FLAT_STEP_M).hit) up = { ...over, p: [h.p[0], over.p[1], h.p[2]] };
    }
    // A THING THAT LIES BESIDE ONE THAT IS NOT FLAT IS COME DOWN ON TOO (the lead's B1382, 6: 5 mm). MEASURED before
    // this, real table, seed 2 at his ante: the left hand, empty, sent for the ranking card came in level, its flat
    // within the table's push of the ashtray (top 0.030 m over the felt, 6.95 mm from the card), and moved the
    // ashtray 35.14 mm onto the card's own place before it closed; the table's call then read that place not free.
    // The table pushes with a circle of PUSH.radiusM about the grip point, from PUSH.belowM under it up, and only
    // with a hand that moves across the felt: from straight over, high enough that the flat is over that thing's
    // top, the hand comes down with no way across.
    if (!over && shape.where === "table") {
      const at = add(pose.p, rot(pose.q, PUSH.grip));
      let rise = 0;
      for (const o of everything(world)) {
        if (o.id === shape.id || o.flat || o.where !== "table") continue;
        const top = o.p[1] + o.halfHeight;
        if (top < at[1] - PUSH.belowM || Math.hypot(o.p[0] - at[0], o.p[2] - at[2]) >= o.radius + PUSH.radiusM + PUSH.clearM) continue;
        rise = Math.max(rise, OVER_STANDING_M, top + PUSH.belowM + PUSH.overM - at[1]);
      }
      if (rise > 0) {
        down = pose;
        over = { ...pose, p: add(pose.p, [0, rise, 0]) };
      }
    }
    // A FLAT THING THAT LIES ON ANOTHER THING IS COME DOWN ON TOO (the lead's B4251 and B4278 (2), Dec 8, 2026: the
    // thing under the one the hand takes moves at most 1 mm along the felt; tests/hands.mouse-table.test.ts,
    // UNDER_ALONG_MM). MEASURED before this, seed 5: a press on stack.You.8 with stack.You.9 lying on it 19 mm aside;
    // the hand, sent for the top one, came in level, its flat (PUSH.belowM under the grip point) under the tops of
    // both while it still went along the felt (12.8, 5.6, 0.9 mm in its last three ticks), and the table's push of
    // an empty hand moved the top stack 8.6 mm and the one under it 5.13 mm before the hold. The rule above skips a
    // flat neighbour, and a thing that lies on the felt is taken as it was. A flat thing whose underside is more
    // than ON_ANOTHER_M over the felt lies on something: the hand comes over its grasp first, its flat PUSH.overM
    // over that thing's own top, and then down with no way across, in ON_ANOTHER_DOWN_S (the lead's B4333 (2): the
    // shortest of 0.25, 0.15 and 0.10 s at which both stacks read 0.00 mm). MEASURED, seed 5, both stacks 0.00 mm
    // along the felt and in height at each: 0.25 s, from the button to the hold 31 ticks; 0.15 s, 25; 0.10 s, 22
    // (0.05 s, 19, read as well); it was 16 with the hand coming in level.
    // Two loose cards together are thinner than ON_ANOTHER_M. Come down
    // vertically on either visible face, including the exposed edge of
    // the lower card. A level approach pushes the other card sideways
    // before the pinch closes. Do not change pushes or the dealt fan.
    let cardsTop = 0;
    if (!over && !back && !member && shape.kind === "card" && shape.where === "table" && shape.flatHalf) {
      for (const o of everything(world)) {
        if (o.kind !== "card" || o.id === shape.id || o.where !== "table" || !o.flatHalf) continue;
        if (flatsMeet(shape.flatHalf, shape.p, shape.q, o.flatHalf, o.p, o.q))
          cardsTop = Math.max(cardsTop, o.p[1] + o.halfHeight);
      }
    }
    if (!over && shape.flat && shape.where === "table" && (cardsTop > 0 || shape.p[1] - shape.halfHeight > feltY + ON_ANOTHER_M)) {
      const at = add(pose.p, rot(pose.q, PUSH.grip));
      down = pose;
      downS = ON_ANOTHER_DOWN_S;
      const top = Math.max(cardsTop, shape.p[1] + shape.halfHeight);
      over = { ...pose, p: add(pose.p, [0, Math.max(ON_ANOTHER_RISE_M, top + PUSH.belowM + PUSH.overM - at[1]), 0]) };
    }
    // A CARD THAT IS READ, COME TO FROM ACROSS THE FELT, IS COME DOWN ON TOO (the capture's finding, Dec 16, 2026,
    // 3:29 AM MT, and the lead's B8476). MEASURED before this, the whole table, seed 1987, the mouse's own events: the
    // hand sent for the ranking card came in level and the table's push of an empty hand moved the card 12.3 mm
    // before the hold with the hand that hovered by it (98 mm of the felt to cross), 15.9 to 26.6 mm with the other
    // hand sent 2 to 30 ticks after Tab, and 163 mm with no take when the button went down with Tab; the house card
    // 0.0 mm with the hand over it (32 mm to cross) and 1.3 mm with the other. With more than READ_ACROSS_M of the
    // felt to cross the hand comes over its grasp first and then down with no way across, as on a thing that lies
    // on another.
    if (!over && shape.where === "table" && shape.kind in READ_CARD_HOLDS && Math.hypot(h.p[0] - pose.p[0], h.p[2] - pose.p[2]) > READ_ACROSS_M) {
      const at = add(pose.p, rot(pose.q, PUSH.grip));
      down = pose;
      downS = ON_ANOTHER_DOWN_S;
      over = { ...pose, p: add(pose.p, [0, Math.max(ON_ANOTHER_RISE_M, shape.p[1] + shape.halfHeight + PUSH.belowM + PUSH.overM - at[1]), 0]) };
    }
    // a thing that is sliding in (comesIn: the ticks its way still takes) is waited for over where it will lie
    if (!over && comesIn > 0) {
      down = pose;
      over = { ...pose, p: add(pose.p, [0, 2 * shape.halfHeight + OVER_SLIDING_M, 0]) };
    }
    // THE WAY TO A THING ON THE TABLE IS KEPT CLEAR OF WHAT STANDS ON IT (the lead's B11348 and B11352, Dec 18, 2026).
    // MEASURED before this, the whole table, seed 1987, six orders bought in reverse (tests/hands.mouse-clearway.test.ts):
    // the right hand, kept back by the bottles its hover goes round, was sent for a die 655 mm across the felt; its
    // flat came level into the beer bottle on tick 8 of the way and the whiskey bottle on tick 10, both fell, the
    // whiskey bottle knocked his glass over, the flat pushed the glass into both dice, and the hand closed on
    // nothing. The rules above read only what stands at the grasp. Here every leg of the line as it is made above
    // (up, across, down) is asked whether the table would push with the flat on it (flatOn, above). Only where one
    // would: the hand goes straight up where it is, turned as it is, crosses with its flat PUSH.overM over the top
    // of every such thing on the way, and comes straight down on the grasp; and those three legs are asked the same.
    // A line that pushes nothing is left as it was, to the bit; so is one whose places over the felt are past the
    // reach's bound, or whose new legs would push (ruling B1319, 4: a hand that cannot reach its thing stays low).
    let downTicks: number | null = null;
    let acrossTicks: number | null = fanTravel;
    if (!back && !inFan && shape.where === "table") {
      const stand = standsOn(world, shape.id);
      const first: { p: Vec3; q: Quat } = up ?? h;
      const last: HandPose = over ?? pose;
      const pushes = stand.length > 0 && ((up !== null && flatOn(stand, h, up, 0).hit) || flatOn(stand, first, last, up || comesIn > 0 ? 0 : down ? OVER_LIFT_M : 0.03).hit || (over !== null && flatOn(stand, over, pose, 0).hit));
      if (pushes) {
        const y = Math.max(flatOn(stand, h, pose, 0).wristY, last.p[1], first.p[1]);
        const top: HandPose = { ...pose, p: tidy3([pose.p[0], y, pose.p[2]]) };
        const rise: HandPose | null = h.p[1] < y - 1e-6 ? { ...pose, q: h.q, p: tidy3([h.p[0], y, h.p[2]]) } : null;
        const sh = shoulderNow(side, c);
        const most = BOUND.on ? BOUND_FULL_M : ARM_FULL_M;
        const clear = !(rise && flatOn(stand, h, rise, 0).hit) && !flatOn(stand, rise ?? h, top, rise || comesIn > 0 ? 0 : OVER_LIFT_M).hit && !flatOn(stand, top, pose, 0).hit;
        if (clear && dist(top.p, sh) <= most && (!rise || dist(rise.p, sh) <= most)) {
          over = top;
          up = rise;
          down = down ?? pose;
          downTicks = Math.max(ticks(downS), reachTicks(top.p, pose.p));
        } else if (!up && !over && comesIn <= 0) {
          // THE ONE LEG THAT WOULD PUSH, WHERE THE THREE LEGS ARE REFUSED (the lead's B11540, B11552 and B11564,
          // Dec 18, 2026). MEASURED, night.first seed 5, a trusted trace played again input for input: the right
          // hand at rest was sent for a stack of his 247 mm across the felt, a wager half made; the three legs above
          // were refused (their place over the grasp is 623 mm from the shoulder), the line stayed as it was, its
          // flat passed 78.6 mm from the axis of his own glass and 7.6 mm under its rim on tick 6, and the glass
          // fell. Tried and not kept: the bound opened (the stack held 43 ticks after the button, 6 after the wager
          // was read too few); the one leg lifted more (a knock of the hand on the felt at 0.73 m/s); the same
          // slowed to 17 ticks (the empty flat pushed the stack itself 2.9 and 3.6 mm as it came in level).
          // So the hand comes as it does to a flat thing that lies on another (above): over its grasp first, its
          // flat PUSH.overM over the thing's own top, by the same arc OVER_LIFT_M, and then down with no way across
          // in ON_ANOTHER_DOWN_S. Each leg takes the fewest ticks, not fewer than it would have, with which no
          // tick's step is over 2.2 m/s and the grip point is set down, not rapped: the table's own two numbers
          // (layout.knock) are asked of every tick. The place over the grasp is nearer the shoulder
          // than the grasp the line already went to. An arc that would still push: the line is left as it was.
          const at = add(pose.p, rot(pose.q, PUSH.grip));
          const high: HandPose = { ...pose, p: tidy3(add(pose.p, [0, Math.max(ON_ANOTHER_RISE_M, shape.p[1] + shape.halfHeight + PUSH.belowM + PUSH.overM - at[1]), 0])) };
          const layout = port.layout(world);
          const knock = layout.knock;
          const ground = (p: Vec3) => layout.feltY + (layout.feltRadius !== undefined && Math.hypot(p[0], p[2]) > layout.feltRadius ? (layout.railRise ?? 0) : 0);
          /** The fewest ticks, from `least`, in which the leg goes under 2.2 m/s and raps nothing; null with none to twice `least`. */
          const soft = (a: { p: Vec3; q: Quat }, b: HandPose, lift: number, least: number): number | null => {
            if (!knock) return null; // No known safe descent: keep the original reach.
            for (let n = least; n <= 2 * least; n++) {
              let ok = true;
              let was: Vec3 = a.p;
              let wasG = add(a.p, rot(a.q, PUSH.grip));
              for (let i = 1; i <= n && ok; i++) {
                const e = easeBoth(i / n);
                const now = tidy3(add(lerp3(a.p, b.p, e), [0, lift * Math.sin(Math.PI * e), 0]));
                const g = add(now, rot(qSlerp(a.q, b.q, e), PUSH.grip));
                const on = ground(g);
                if (dist(was, now) > wristStep(hz) || (wasG[1] - on > knock.nearM && g[1] - on <= knock.nearM && (wasG[1] - g[1]) * hz >= knock.minSpeed)) ok = false;
                was = now;
                wasG = g;
              }
              if (ok) return n;
            }
            return null;
          };
          const across = flatOn(stand, h, high, OVER_LIFT_M).hit ? null : soft(h, high, OVER_LIFT_M, reachTicks(h.p, high.p));
          const fall = soft(high, pose, 0, ticks(ON_ANOTHER_DOWN_S));
          if (across !== null && fall !== null) {
            over = high;
            down = pose;
            acrossTicks = across;
            downTicks = fall;
          }
        }
      }
    }
    h.lift = 0;
    h.turn = 0;
    h.upWaiting = false;
    h.tookAt = [shape.p[0], shape.p[1], shape.p[2]];
    h.ownRing = s.pressReach?.ownRing && s.pressReach.id === shape.id ? shape.id : undefined;
    h.lowKeys = shape.kind === "keys" && !back && shape.where === "table" && HOVER.onArm &&
      !BOUND.on && (world.game.view?.stage === "ante" || (s.pressReach?.offeredRing && s.pressReach.id === shape.id)) ? shape.id : undefined;
    h.tookTurn = shape.kind === "boombox" || shape.kind === "stack" ? yawAbout(shape.q) : null;
    const lift = shape.kind === "boombox" && shape.where === "table" ? boomLift(world) : 0.012;
    delete h.cashMove;
    delete h.stackAim;
    if (isCash(shape)) h.stackPress = [s.x, s.y];
    else delete h.stackPress;
    // A visible roll taken during a wager return is in the same reach.
    // Preserve the pressing view and the shoulder which already fits the grip.
    const roll = shape.kind === "roll" && s.stackReturn && s.reachReturn &&
      HOVER.onArm && !BOUND.on && dist(pose.p, shoulderNow(side, c)) <= ARM_FULL_M &&
      onRestingCash(world, shape);
    if ((desktopStack(shape) || roll) && !s.pressReach && !s.leanTo && !s.recline &&
        (!len(s.lean) || s.reachReturn) && s[other(side)].holds === null) {
      h.stackEye = [...pressEye];
    } else delete h.stackEye;
    // Do not put the heel of the wrapping hand through a neighbouring
    // band. Keep the vertical approach, heading, and point on the roll.
    const reaching = s.pressReach?.kind === "roll" && s.pressReach.id === shape.id && s.pressReach.side === side ? s.pressReach : null;
    if (((roll && h.stackEye) || reaching) && over && down && shape.rollHalf && shape.owner === "You") {
      const meets = (p: Vec3) => everything(world).some(o => {
        if (o.kind !== "stack" || !o.flatHalf || o.where !== "table") return false;
        const half: Vec3 = [o.flatHalf[0], o.halfHeight, o.flatHalf[1]];
        return outOfBox(rot(qConj(o.q), sub(p, o.p)), scale(half, -1), half) < HAND.wristRadius + HELD_CLEAR_M;
      });
      const axis = rot(shape.q, [1, 0, 0]), along = rot(pose.q, [0, 0, 1]);
      const seat = highRollSeat(side, grip), q = qMul(pose.q, seat.q), p = wristFor(q, seat.p, shape.p);
      const support = reaching ? add(shoulderOf(side, c), reaching.lean) : shoulderNow(side, c);
      if (Math.abs(axis[1]) < 1e-6 && Math.abs(dot(axis, along)) * shape.rollHalf[0] <= shape.rollHalf[0] - shape.rollHalf[1] &&
          meets(pose.p) && !meets(p) && dist(p, support) <= ARM_FULL_M - 1e-6) {
        pose = { ...pose, p, q };
        over = { ...over, q };
      }
    }
    delete s.stackReturn;
    // B13497: the rejoined card is already out of the hand. Keep the
    // release's original finger curve, not a new ease over the longer reach.
    const release = h.line[0];
    const opening = fanTravel !== null && TURNS[s[other(side)].turn] === "down" &&
      release?.intoFan && h.holds === null && h.from
      ? { pinch: h.from.pinch, curl: h.from.curl, elapsed: h.lineTick, ticks: release.ticks } : null;
    h.mode = "reach";
    play(h, [
      ...(up ? [{ to: up, ticks: reachTicks(h.p, up.p) }] : []),
      ...(over ? [{ to: over, ticks: acrossTicks ?? Math.max(reachTicks(up ? up.p : h.p, over.p), comesIn), lift: up || comesIn > 0 ? 0 : down ? OVER_LIFT_M : 0.03 }, { to: pose, ticks: downTicks ?? ticks(downS) }] : [{ to: pose, ticks: reachTicks(h.p, pose.p), lift: 0.03 }]),
      { ticks: ticks(c.hands.motion.holdBeforeGrabSeconds[0]),
        ...(h.lowKeys ? { to: { ...pose, curl: [0.535, 0.58, 0.33, 0.38, 0.4] as FiveFingers } } : {}) },
      { to: { ...pose, ...closed }, ticks: ticks(0.1), holds: shape.id, ...(scoop ? { quarterFist: shape.id } : {}) },
      { ticks: ticks(c.hands.checks.blendInSeconds * (shape.flat ? 2 : 1)) },
      ...(over && !down ? [{ to: { ...over, ...closed }, ticks: ticks(0.25), then: "carry" as Mode }] : [{ to: { ...pose, ...closed, p: add(pose.p, [0, lift, 0]) }, ticks: lift > 0.012 ? Math.max(ticks(0.35),reachTicks(pose.p, add(pose.p,[0,lift,0]))) : ticks(0.1), then: "carry" as Mode }]),
    ]);
    // A high handle can already be near the top of a standing purchase.
    // The usual half-height extra rise can put the empty wrist beyond the
    // leaned shoulder. Keep the horizontal target and the original clock:
    // shorten only the excess height, not the final vertical grip or lift.
    if (!back && over && down && !comesIn && s.leanTo && HOVER.onArm && !BOUND.on &&
        shape.where === "table" && shape.id.startsWith(SERVED.id) && standsTall(shape)) {
      const shoulder = shoulderNow(side, c);
      const [x, y, z] = sub(over.p, shoulder);
      const room = Math.sqrt(Math.max(0, (ARM_FULL_M - 1e-6) ** 2 - x * x - z * z));
      if (room > 0 && y > room) {
        const top = { ...over, p: tidy3([over.p[0], shoulder[1] + room, over.p[2]]) };
        const across = h.line[up ? 1 : 0]!;
        const from = up ?? h;
        const flat = add(top.p, rot(top.q, PUSH.grip));
        // Without a separate rise, lowering the endpoint also lowers the
        // palm on the way past the cylinder. Preserve the old midpoint:
        // linear height loses half the drop there and the sine is one.
        const arc = (across.lift ?? 0) + (up ? 0 : (over.p[1] - top.p[1]) / 2);
        let previous = from.p;
        let fits = true;
        for (let i = 1; i <= across.ticks && fits; i++) {
          const e = easeOf(across.ease, i / across.ticks);
          const p = tidy3(add(lerp3(from.p, top.p, e), [0, arc * Math.sin(Math.PI * e), 0]));
          fits = dist(p, shoulder) <= ARM_FULL_M && dist(p, previous) <= wristStep(hz);
          previous = p;
        }
        if (fits && top.p[1] > pose.p[1] && flat[1] - PUSH.belowM >= shape.p[1] + shape.halfHeight + PUSH.overM &&
            !flatOn([shape], from, top, arc, FLAT_STEP_M).hit &&
            !flatOn(standsOn(world, shape.id), from, top, arc).hit) {
          across.to = top;
          across.lift = arc;
        }
      }
    }
    // Both reading hands need the same low pinch, beyond the resting
    // arm. Move the shoulder along the pressed ray: without a drag the
    // pointer stays on the same spot. Never shorten the actual pinch.
    if (!back && HOVER.onArm && !BOUND.on && shape.kind === "ranking_card" && shape.where === "table" &&
        !s.pressReach && !s.recline && !s.watchUp && !s[other(side)].holds && world.ui.screen === "seated") {
      const shoulder = shoulderOf(side, c);
      const by = scale(ray(), len(leanFor(side, pose.p)));
      if (dist(pose.p, shoulder) > ARM_FULL_M && dist(pose.p, add(shoulder, by)) < ARM_FULL_M - 1e-6 &&
          headClear(world, add(seatHead, by))) {
        s.rankReach = { side, lean: by };
        // Budget the empty crossing for the shoulder as well. Keep the
        // original over, descent, close and blend, even on a short press.
        if (!s.leanTo && over && !up) {
          const first = h.line[0]!, travel = dist(s.lean, by);
          const pace = LEAN.mPerSecond / hz - 2e-7;
          for (let i = 1; i <= first.ticks && i * pace < travel; i++) {
            const e = easeOf(first.ease, i / first.ticks);
            const p = add(lerp3(h.p, over.p, e), [0, (first.lift ?? 0) * Math.sin(Math.PI * e), 0]);
            const support = add(shoulder, lerp3(s.lean, by, i * pace / travel));
            if (dist(p, support) > ARM_FULL_M - 1e-6) {
              first.ticks = Math.max(first.ticks, Math.ceil(travel / pace));
              break;
            }
          }
        }
      }
    }
    // A short press on the printed house card can still cross his deal.
    // READ_ACROSS_M measures the unbounded wrist. A pending felt tap
    // projects it onto the arm each tick, sweeping the palm back toward
    // the row as it descends. Finish that sideways travel and turn above
    // the cards, then descend to the same projected wrist in the same time.
    if (!over && !up && !back && !len(s.lean) && !s.leanTo && !s.recline &&
        shape.kind === "house_card" && shape.where === "table" && s.feltTap?.side === side &&
        s.feltTap.id === shape.id && h.holds === null && s[other(side)].holds === null) {
      const row: ThingShape[] = [];
      for (const card of port.playerCards(world)) {
        if (!card.inFan || !card.onFelt || !card.atRest || card.heldBy !== null) continue;
        const o = port.shape(world, card.id);
        // The table pushes a flat with the smaller half side, not its diagonal.
        if (o?.flatHalf) row.push({ ...o, radius: Math.min(...o.flatHalf) });
      }
      const first = h.line[0]!;
      const end = { ...pose, p: tidy3(onArm(side, pose.p)) };
      if (row.length && flatOn(row, h, end, first.lift ?? 0, 0).hit) {
        const top = Math.max(...row.map(o => o.p[1] + o.halfHeight));
        const rise = top + PUSH.belowM + PUSH.overM - add(end.p, rot(end.q, PUSH.grip))[1];
        const high = { ...end, p: tidy3(add(end.p, [0, rise, 0])) };
        const fall = Math.ceil(EASE_BOTH_TOP * rise / wristStep(hz));
        const cross = first.ticks - fall;
        // Both legs fit inside the arm by convexity. Leave the existing
        // approach alone if either leg lacks room or would hit a neighbour.
        if (fall > 0 && cross > 0 && h.p[1] >= high.p[1] &&
            dist(high.p, shoulderNow(side, c)) <= ARM_FULL_M &&
            EASE_BOTH_TOP * dist(h.p, high.p) <= cross * wristStep(hz) &&
            !flatOn([...row, ...standsOn(world, shape.id)], h, high, 0, 0).hit) {
          h.line.splice(0, 1, { to: high, ticks: cross }, { to: end, ticks: fall });
        }
      }
    }
    // The close stays at the original pinch. Unpitch in the existing
    // lift, interpolating the point in the grip rather than the wrist.
    const rise = h.line[h.line.length - 1];
    // The next card may be on the far side of a blocked placement.
    // Only extend a real, unobstructed pickup the normal press selected.
    const discard = !s[other(side)].holds && ownCard?.pastLine && ownCard.onFelt && ownCard.atRest && !member;
    if (!back && desktopCard(shape) && shape.where === "table" && (s[other(side)].holds === "fan.You" || discard) &&
        !s.pressReach && !s.leanTo && !s.recline && !len(s.lean) && dist(pose.p, shoulderOf(side, c)) > ARM_FULL_M) {
      const by = leanFor(side, pose.p);
      if (dist(pose.p, add(shoulderOf(side, c), by)) < ARM_FULL_M - 1e-6 && headClear(world, add(seatHead, by))) {
        h.stackEye = [...pressEye];
        const first = h.line[0]!;
        // Be over a discard before descending: coming across low pushes
        // the other exposed card away. Use the existing flight time where
        // possible. Quintic easing peaks at 15/8 of the mean fall speed.
        const travel = discard ? dist(pose.p, shoulderOf(side, c)) - ARM_FULL_M + 2e-6 : len(by);
        const needed = Math.ceil(travel / (LEAN.mPerSecond / hz - 1e-7));
        if (discard && over && !up && downTicks === null && needed > first.ticks) {
          const fall = h.line[1]!;
          const safe = Math.ceil(15 / 8 * dist(over.p, pose.p) / wristStep(hz));
          fall.ticks = Math.max(1, safe, first.ticks + fall.ticks - needed);
        }
        first.ticks = Math.max(first.ticks, needed);
      }
    }
    if (!back && desktopStack(shape) && takesPlace() && shape.where === "table" && rise?.then === "carry" && rise.to) {
      rise.about = carriedAt(gripFor(side, shape));
      rise.to = levelBand(rise.to, rise.about);
      // On a close pickup the shoulder can return to the chair before
      // the pointer moves. Lift straight up before that backward sweep.
      if (shape.flatHalf) {
        const edge = Math.hypot(...shape.flatHalf);
        const low = add(rise.to.p, rot(rise.to.q, rise.about));
        for (const o of stoodBy(world, shape, low[1] - shape.halfHeight)) {
          if (o.kind !== "glass" || Math.hypot(o.p[0] - shape.p[0], o.p[2] - shape.p[2]) >= edge + o.radius + OVER_MONEY_WAY_M) continue;
          low[1] = Math.max(low[1], o.p[1] + o.halfHeight + shape.halfHeight + OVER_MONEY_WAY_M);
          rise.to.p = wristFor(rise.to.q, rise.about, low);
          rise.ticks = Math.max(rise.ticks, Math.ceil(EASE_BOTH_TOP * dist(pose.p, rise.to.p) / wristStep(hz)));
        }
      }
    }
    // From the felt to a held fan, the 30 mm arc can spend nearly the whole
    // wrist step on height. Cross earlier without changing the pickup tick.
    if (inFan && over && !up) {
      const phase = h.line[0]!;
      if (opening) phase.opening = opening;
      if (fanTravel !== null && TURNS[s[other(side)].turn] === "down") {
        // A fast second press already lifts the pinch with the flat fan.
        // Budget only the remaining vertical speed for the extra arc:
        // sin(pi * e) has slope at most pi. Keep the same arrival tick.
        const room = phase.ticks * wristStep(hz) / EASE_BOTH_TOP - Math.abs(over.p[1] - h.p[1]);
        phase.lift = Math.min(phase.lift ?? 0, Math.max(0, room / Math.PI));
      }
      planAcross(h.p, over.p, phase, hz, false);
    }
    // Leaning can leave the free hand low and past the camera. Budget
    // the sideways part of the approach after the rise, just as for the
    // held fan. Keep the clearance, descent and button-to-grip time.
    if (!back && over && down && !up && s.leanTo && restingCamera(world, shape))
      planAcross(h.p, over.p, h.line[0]!, hz, false);
    let pastRim = false;
    if (!back && shape.kind === "boombox" && shape.where === "floor" && over && !up && h.p[1] > feltY && over.p[1] < feltY && over.p[2] > h.p[2] + 0.025) {
      const seat = port.furniture?.(world).find(o => o.name === "chair, seat");
      pastRim = !!seat && over.p[1] < seat.top;
      const layout = port.layout(world);
      if (seat && (side === "right" ? shape.p[0] > seat.x1 : shape.p[0] < seat.x0) &&
          shape.p[2] < seat.z0 + layout.tableRadius - (layout.feltRadius ?? layout.tableRadius)) {
        const approach = h.line[0]!;
        let previous = h.p;
        for (let i = 1; i <= approach.ticks; i++) {
          const point = outsidePoint(h.p, over.p, approach.lift ?? 0, i / approach.ticks);
          if (dist(previous, point) > 2.2 / hz) return;
          previous = point;
        }
        approach.outsideFirst = true;
      }
    }
    if (!back && shape.kind === "boombox" && shape.where === "floor" && over && down && !up && !h.line[0]!.outsideFirst)
      planAcross(h.p, over.p, h.line[0]!, hz, pastRim);
  };
  /** The wrist that puts the hand's grip point (the table's, PUSH.grip) on a thing a man holds. */
  const touchPose = (side: HandSide, shape: ThingShape): HandPose => {
    const g = graspPose(side, c, shape);
    return { ...g, p: wristFor(g.q, PUSH.grip, shape.p), pinch: 0, curl: CURLS.open };
  };
  // ---- a peanut out of the bowl (the lead's B8199: "click the contents for a nut; rim for bowl") ----
  /** Whether the pointer is on what is IN the bowl: its ray crosses the plane of the rim within NUT.inM of the bowl's axis. */
  const nutPointed = (world: Readonly<World>, side: HandSide, shape: ThingShape): boolean => {
    if ((shape.kind !== "peanut_bowl" && shape.kind !== "beer_case") || !port.openingAt) return false;
    const d = ray();
    if (Math.abs(d[1]) < 1e-6) return false;
    const t = (shape.p[1] + shape.halfHeight - headAt[1]) / d[1];
    if (t <= 0) return false;
    if (shape.kind === "peanut_bowl") {
      if (Math.hypot(headAt[0] + d[0] * t - shape.p[0], headAt[2] + d[2] * t - shape.p[2]) > NUT.inM) return false;
      // Vince holds his offer in the air. Only the table can say it has an open top;
      // a loose bowl in flight must still be caught as a whole.
      return shape.where === "table" || (shape.where === "air" && port.openingAt(world, inPose(side, shape, true), side) === shape.id);
    }
    if (shape.where !== "table") return false;
    // A BEER OUT OF THE CASE (BEER_OUT): the ray meets the open top of the case, `inM` inside its outline
    const on = rot(qConj(shape.q), sub(add(headAt, scale(d, t)), shape.p));
    const half = shape.boxHalf ?? [shape.radius, shape.halfHeight, shape.radius];
    return Math.abs(on[0]) <= half[0] - BEER_OUT.inM && Math.abs(on[2]) <= half[2] - BEER_OUT.inM;
  };
  /** The wrist that puts the table's grip point on the bowl's axis, `overM` over its rim: the fingers down into it and away from the shoulder. */
  const nutPose = (side: HandSide, bowl: ThingShape, overM: number): HandPose => {
    const S = shoulderNow(side, c);
    const q = qMul(qAxis([0, 1, 0], Math.atan2(-(bowl.p[0] - S[0]), -(bowl.p[2] - S[2]))), qAxis([1, 0, 0], -NUT.downRad));
    return { p: wristFor(q, PUSH.grip, [bowl.p[0], bowl.p[1] + bowl.halfHeight + overM, bowl.p[2]]), q, pinch: 0, curl: CURLS.open };
  };
  /** One peanut: over the bowl, down into its opening, closed with no thing named (the table makes the peanut there and the hands' close window gives it), up again and carried. */
  /**
   * The wrist that holds a beer standing in the case, its middle `overM` over the middle of the case's top: the hand
   * as it carries a standing beer, the table's grip point (where the table makes the beer) at that place.
   */
  const beerStandIn = (at: Vec3): ThingShape => ({ id: "", kind: "beer_bottle", p: at, q: [0, 0, 0, 1], radius: BEER_OUT.radiusM, halfHeight: BEER_OUT.halfM, flat: false, where: "air" });
  const beerPose = (side: HandSide, crate: ThingShape, overM: number): HandPose => {
    const at: Vec3 = [crate.p[0], crate.p[1] + crate.halfHeight + overM, crate.p[2]];
    const pose = carryPose(side, c, beerStandIn(at), at, "down");
    return { p: wristFor(pose.q, PUSH.grip, at), q: pose.q, pinch: 0, curl: CURLS.open };
  };
  const inPose = (side: HandSide, shape: ThingShape, into: boolean): HandPose =>
    shape.kind === "beer_case" ? beerPose(side, shape, into ? BEER_OUT.midOverM : BEER_OUT.midOverM + BEER_OUT.fromM) : nutPose(side, shape, into ? -NUT.inRimM : NUT.overM);
  const nut = (side: HandSide, bowl: ThingShape) => {
    const h = s[side];
    const over = inPose(side, bowl, false);
    const into = inPose(side, bowl, true);
    const pinched = bowl.kind === "beer_case" ? closedFor(gripFor(side, beerStandIn(bowl.p))) : { pinch: 1, curl: CURLS.pinchRest };
    h.lift = 0;
    h.turn = 0;
    h.upWaiting = false;
    h.tookAt = null;
    h.tookTurn = null;
    h.mode = "reach";
    play(h, [
      { to: over, ticks: reachTicks(h.p, over.p), lift: 0.03 },
      { to: into, ticks: ticks(0.15) },
      { to: { ...into, ...pinched }, ticks: ticks(0.1), nut: true },
      { ticks: ticks(NUT.waitS) },
      { to: { ...over, ...pinched }, ticks: ticks(0.2), then: "carry" as Mode },
    ]);
  };
  // ---- a tool brought to the cigar in his other hand (MEET) ----
  /** The kinds the finger works: the shop's own (grips.ts, WORKED_KINDS) and the cigar cutter (src/shop/cigar.ts, CUT). */
  const worked = (shape: Pick<ThingShape, "kind"> | null | undefined): { readonly tips: boolean } | undefined => workedBy(shape) ?? (shape?.kind === "cigar_cutter" ? { tips: false } : undefined);
  /** The opener at the cap of the beer the pointer is on: one his other hand holds where it was left, else one that stands on the table. */
  const capPose = (world: Readonly<World>, side: HandSide, shape: ThingShape): HandPose | null => {
    const o = s[other(side)];
    const d = ray();
    const pointed = (it: ThingShape): boolean => {
      // (the pointer anywhere on the bottle: the ray within its radius and `pointM` of its axis between its ends)
      const up = rot(it.q, [0, 1, 0]);
      for (const k of [-1, -0.5, 0, 0.5, 1]) {
        const to = sub(add(it.p, scale(up, k * it.halfHeight)), headAt);
        const t = dot(to, d);
        if (t > 0 && len(sub(to, scale(d, t))) <= MEET.pointM) return true;
      }
      return false;
    };
    const inOther = o.mode === "latched" && o.holds !== null ? held(world, o) : null;
    const there = inOther?.kind === "beer_bottle" ? inOther : (everything(world).find((it) => it.kind === "beer_bottle" && it.where === "table" && rot(it.q, [0, 1, 0])[1] > 0.99 && pointed(it)) ?? null);
    if (!there || !pointed(there)) return null;
    const up = rot(there.q, [0, 1, 0]);
    const cap = add(there.p, scale(up, there.halfHeight));
    const S = shoulderNow(side, c);
    const out = norm([cap[0] - S[0], 0, cap[2] - S[2]]);
    const flat: Vec3 = [out[2], 0, -out[0]];
    const ways: Vec3[] = [up, norm(sub(up, out)), norm(add(up, flat)), norm(sub(up, flat)), scale(out, -1), flat, scale(flat, -1), norm(add(up, out))];
    for (const w of ways) {
      const mid = add(cap, scale(w, MEET.capM));
      const pose = carryPose(side, c, shape, mid, "down");
      if (dist(pose.p, S) > ARM_FULL_M - 1e-6 || dist(pose.p, o.p) < APART_M + MEET.clearM) continue;
      return { ...pose, p: tidy3(pose.p) };
    }
    return null;
  };
  // B13995, kit/13 §5. The normal carry projects the pointer onto the felt
  // far behind a neck. Test the visible bottle itself instead. The nearer
  // bottle wins even if it proves sealed, full or otherwise unavailable.
  const bottleUnder = (world: Readonly<World>, side: HandSide, h: Hand) => {
    if (!port.rocketMouth || !h.holds || s.active !== side || s[other(side)].holds || world.hands[other(side)].holds ||
        world.shop?.lighterLit || s.watchUp || s.looking || s.leanTo || len(s.lean) || h.turn || h.tipping || h.tip > 0 ||
        h.sendTo || h.stroke || world.hands[side].holds !== h.holds || world.hands[side].gripBlend !== 1) return null;
    const d = ray();
    let bottle: ThingShape | undefined, near = Infinity;
    for (const b of everything(world)) {
      if (b.where !== "table" || (b.kind !== "whiskey_bottle" && b.kind !== "beer_bottle")) continue;
      const to = sub(b.p, headAt);
      const t = (to[0] * d[0] + to[2] * d[2]) / Math.max(1e-9, 1 - d[1] * d[1]);
      const y = d[1] * t - to[1];
      if (t <= 0 || t >= near || Math.abs(y) > b.halfHeight + USE.neckM ||
          Math.hypot(to[0] - t * d[0], to[2] - t * d[2]) > (y > b.halfHeight * 0.5 ? USE.neckM : b.radius)) continue;
      bottle = b;
      near = t;
    }
    const lip = bottle && port.rocketMouth(world, h.holds, bottle.id);
    return bottle && lip ? { bottle: bottle.id, lip } : null;
  };
  // Bring the long axis upright *in the existing pinch*. Either end can
  // arrive at the thumb. Roll about the upright so that the wrist is on
  // the shoulder side; neither the hand-local pose nor the arm is extended.
  const standRocket = (world: Readonly<World>, side: HandSide, h: Hand): HandPose | null => {
    if (!port.rocketMouth || !h.holds || (!h.stand && h.lift < 0.30)) return null;
    const r = held(world, h), local = world.hands.more[side].thingInHand;
    if (!r?.boxHalf || r.kind !== "bottle_rocket" || !local) return null;
    const aim = bottleUnder(world, side, h);
    const half = r.boxHalf[0], high = half + r.halfHeight, low = half - N.wheelMetresPerNotch;
    if (!h.stand) {
      if (!aim || !s.button || s.buttonHand !== side) return null;
      const S = shoulderNow(side, c);
      const vertical = qMul(qAxis([0, 0, 1], Math.PI / 2), qConj(local.q));
      const a = rot(vertical, local.p), b = sub(aim.lip, S);
      const yaw = Math.atan2(a[2] * b[0] - a[0] * b[2], a[0] * b[0] + a[2] * b[2]);
      const up = qNorm(qMul(qAxis([0, 1, 0], yaw), vertical));
      for (const y of [high, low]) {
        const p = wristFor(up, local.p, add(aim.lip, [0, y, 0]));
        if (dist(p, S) > ARM_FULL_M - 1e-6 || dist(p, s[other(side)].p) < APART_M + MEET.clearM) return null;
      }
      h.stand = { ...aim, rocket: r.id, peak: h.lift, up, phase: "lift" };
    }
    const m = h.stand;
    if (m.phase !== "level" && (!aim || aim.bottle !== m.bottle || dist(aim.lip, m.lip) > 1e-6))
      m.phase = m.phase === "lift" ? "level" : "withdraw";
    const above = add(m.lip, [0, high, 0]);
    const level = carryPose(side, c, r, above);
    const lifted = r.p[1] >= above[1] - 0.001;
    if (lifted && m.phase === "lift") m.phase = "turn";
    if (lifted && m.phase === "withdraw") m.phase = "level";
    let turn = m.phase === "lift" ? h.q : m.up;
    let middle = above;
    if (m.phase === "level") {
      // Latch clearance: the wrist's arc back to level can dip slightly.
      // A button-up during withdrawal waits until the stick is clear.
      turn = level.q;
      if (qAngle(qNorm(h.q), turn) < 0.005) {
        delete h.stand;
        if (h.upWaiting) {
          h.upWaiting = false;
          release(world, side);
          return { p: h.p, q: h.q, pinch: h.pinch, curl: h.curl };
        }
        return null;
      }
    } else if (m.phase !== "withdraw") {
      m.peak = Math.max(m.peak, h.lift);
      if (m.phase === "turn" && dist(r.p, above) < 0.001 && qAngle(qNorm(h.q), m.up) < 0.005) m.phase = "lower";
      // The lift only offers the stick OVER the opening. A distinct
      // downward wheel movement must put the tail inside it.
      if (m.phase === "lower") middle = add(m.lip, [0, Math.max(low, high - (m.peak - h.lift)), 0]);
    }
    // The ordinary 22% carry easing, collision and arm checks still apply.
    // Limit the request as well: turn about the middle rather than let a
    // long stick whip round the wrist on the first tick.
    const q = qSlerp(h.q, turn, Math.min(1, 4 / (hz * 0.22 * Math.max(1e-6, qAngle(qNorm(h.q), turn)))));
    const pace = m.phase === "lower" || m.phase === "withdraw" ? 0.24 : 0.75;
    const at = lerp3(r.p, middle, Math.min(1, pace / (hz * 0.22 * Math.max(1e-6, dist(r.p, middle)))));
    return { ...level, q, p: wristFor(q, local.p, at) };
  };
  const meetPose = (world: Readonly<World>, side: HandSide, shape: ThingShape): HandPose | null => {
    const cuts = shape.kind === "cigar_cutter";
    // THE LIGHTER THAT BURNS (the lead's B10959, B10992): where the shop writes which lighter is lit
    // (world.shop.lighterThing, B10955) only that one is brought to the cigar; a second, unlit lighter in the hand
    // that follows the pointer is carried as any thing. A world without that line (a script's) is read as before.
    const shop = (world as { shop?: { lighterLit?: boolean; lighterThing?: string } }).shop;
    const lights = shape.kind === "lighter" && shop?.lighterLit === true && (shop.lighterThing === undefined || shop.lighterThing === shape.id);
    if (shape.kind === "bottle_opener") return capPose(world, side, shape);
    if (!cuts && !lights) return null;
    // the cigar the pointer is on: the one his other hand holds where it was left, else one that lies on the table
    const o = s[other(side)];
    const d = ray();
    const pointed = (it: ThingShape): boolean => {
      const to = sub(it.p, headAt);
      const t = dot(to, d);
      return t > 0 && len(sub(to, scale(d, t))) <= MEET.pointM;
    };
    const inOther = o.mode === "latched" && o.holds !== null ? held(world, o) : null;
    const there = inOther?.kind === "cigar" ? inOther : (everything(world).find((it) => it.kind === "cigar" && it.where === "table" && pointed(it)) ?? null);
    if (!there || !pointed(there)) return null;
    const axis = rot(there.q, [0, 0, cuts ? -1 : 1]);
    const end = add(there.p, scale(axis, MEET.endM));
    const flat = len([axis[2], 0, -axis[0]]) > 1e-6 ? norm([axis[2], 0, -axis[0]]) : ([1, 0, 0] as Vec3);
    const under: Vec3 = [0, -1, 0];
    const over: Vec3 = [0, 1, 0];
    const ways: Vec3[] = cuts
      ? [axis, norm(add(axis, over)), norm(add(axis, flat)), norm(sub(axis, flat)), over, flat, scale(flat, -1), norm(add(axis, under)), under]
      : [under, norm(add(axis, under)), axis, norm(add(under, flat)), norm(sub(under, flat)), norm(add(axis, over)), flat, scale(flat, -1)];
    const S = shoulderNow(side, c);
    for (const w of ways) {
      const mid = add(end, scale(w, cuts ? MEET.cutM : MEET.flameM));
      if (mid[1] < feltY + shape.halfHeight + 0.005) continue;
      const pose = carryPose(side, c, shape, mid, "down");
      if (dist(pose.p, S) > ARM_FULL_M - 1e-6 || dist(pose.p, o.p) < APART_M + MEET.clearM) continue;
      return { ...pose, p: tidy3(pose.p) };
    }
    return null;
  };
  // ---- a cigar out of the box (CIGAR_OUT) ----
  /** The player's cigar that is not away, as the table has it; null when he has none. */
  const cigarOf = (world: Readonly<World>): ThingShape | null => everything(world).find((k) => k.kind === "cigar" && k.owner === "You" && k.where !== "away") ?? null;
  /** Whether the pointer is on what is IN the cigar box: its ray meets the top of the box that stands on the table, and he has no cigar. */
  const cigarPointed = (world: Readonly<World>, shape: ThingShape): boolean => {
    if (shape.kind !== "cigar_box" || shape.where !== "table" || !shape.boxHalf || cigarOf(world) !== null) return false;
    const d = ray();
    if (Math.abs(d[1]) < 1e-6) return false;
    const t = (shape.p[1] + shape.halfHeight - headAt[1]) / d[1];
    if (t <= 0) return false;
    const on = rot(qConj(shape.q), sub(add(headAt, scale(d, t)), shape.p));
    return Math.abs(on[0]) <= shape.boxHalf[0] && Math.abs(on[2]) <= shape.boxHalf[2];
  };
  /** The wrist that puts the table's grip point over the middle of the box's top, `overM` over it: the fingers down and away from the shoulder. */
  const boxPose = (side: HandSide, box: ThingShape, overM: number): HandPose => {
    const S = shoulderNow(side, c);
    const q = qMul(qAxis([0, 1, 0], Math.atan2(-(box.p[0] - S[0]), -(box.p[2] - S[2]))), qAxis([1, 0, 0], -NUT.downRad));
    return { p: wristFor(q, PUSH.grip, [box.p[0], box.p[1] + box.halfHeight + overM, box.p[2]]), q, pinch: 0, curl: CURLS.open };
  };
  /** One cigar: over the box, down, closed on nothing (the shop makes the cigar and the table lays it beside the box), up and open, then the take of it. */
  const cigarOut = (side: HandSide, box: ThingShape) => {
    const h = s[side];
    const over = boxPose(side, box, CIGAR_OUT.overM + CIGAR_OUT.fromM);
    const into = boxPose(side, box, CIGAR_OUT.overM);
    const pinched = { pinch: 1, curl: CURLS.pinchRest };
    h.lift = 0;
    h.turn = 0;
    h.upWaiting = false;
    h.tookAt = null;
    h.tookTurn = null;
    h.mode = "reach";
    play(h, [
      { to: over, ticks: reachTicks(h.p, over.p), lift: 0.03 },
      { to: into, ticks: ticks(0.15) },
      { to: { ...into, ...pinched }, ticks: ticks(0.1) },
      { ticks: ticks(CIGAR_OUT.waitS) },
      { to: over, ticks: ticks(0.2) },
      { ticks: ticks(CIGAR_OUT.restS), cigar: true },
    ]);
  };
  // ---- a price on the card the other hand holds (the lead's B8224) ----
  /** Where the pointer's ray meets the print of the card the OTHER hand holds latched, and the print's own way out; null when it does not. */
  const facePointed = (world: Readonly<World>, side: HandSide, direction?: Vec3) => {
    const face = port.pressFace?.(world);
    const o = s[other(side)];
    if (!face || face.heldBy !== other(side) || o.mode !== "latched" || o.holds === null || s[side].holds !== null) return null;
    return onPrint(world, face, direction ?? ray(), headAt);
  };
  const onPrint = (world: Readonly<World>, face: Pose & { half: [number, number] }, d: Vec3, eye: Vec3) => {
    const normal = rot(face.q, [0, 1, 0]);
    const toward = dot(d, normal);
    if (toward > -1e-6) return null; // the eyes are behind the print
    const t = dot(sub(face.p, eye), normal) / toward;
    if (!(t > 0)) return null;
    const point = add(eye, scale(d, t));
    const local = rot(qConj(face.q), sub(point, face.p));
    if (Math.abs(local[0]) > face.half[0] || Math.abs(local[2]) > face.half[1]) return null;
    const cardTarget = port.cardTarget?.(world, 0.5 + local[0] / (2 * face.half[0]), 0.5 - local[2] / (2 * face.half[1]));
    return { point, normal, cardTarget };
  };
  // B14414: the printed face can tilt up independently of the flat grip on
  // the table. Test the visible print, not the pickup circle or its padding.
  const feltPointed = (world: Readonly<World>, side: HandSide, eye = headAt) => {
    if (s.watchUp || s.recline || s.leanTo || s.looking || world.ui.screen !== "seated" || world.game.over ||
        s[side].holds !== null || world.hands[side].holds !== null) return null;
    const face = port.feltFace?.(world);
    if (!face) return null;
    const spot = onPrint(world, face, ray(), eye);
    if (!spot) return null;
    // A stationary mouse does not move to a neighbouring control when the
    // shoulder comes forward. Check occlusion from the actual eye, though.
    const d = norm(sub(spot.point, headAt)), depth = dist(spot.point, headAt);
    const blocks = (o: ThingShape | null) => {
      if (!o || o.id === face.id || o.kind === "fan") return false;
      const q = qConj(o.q), [x, z] = o.flatHalf ?? o.rollHalf ?? [o.radius, o.halfLength ?? o.radius];
      const hit = boxEntry(rot(q, sub(headAt, o.p)), rot(q, d), o.boxHalf ?? [x, o.halfHeight, z]);
      return hit !== null && hit < depth;
    };
    const all = aimTargets(world);
    const card = all.find(t => t.id === face.id);
    if (!card || card.reserved || all.some(blocks) || blocks(held(world, s[other(side)])) ||
        port.playerCards(world).some(k => k.onFelt && blocks(port.shape(world, k.id)))) return null;
    return { ...spot, card, open: face.open };
  };
  const stopFeltTap = () => {
    const pending = s.feltTap;
    if (!pending?.lean) {
      delete s.feltTap;
      return; // ordinary pickup has not been redirected
    }
    const h = s[pending.side];
    if (!h.line[0]?.cardTarget) return;
    // Retract along the face normal if already descending. Simply freeing
    // the wrist here can sweep the still-extended finger across Buy.
    if (h.line[1]?.cardTarget) {
      play(h, []);
      h.mode = "free";
      delete s.feltTap;
    } else play(h, h.line.slice(-1));
  };
  const checkFeltTap = (world: Readonly<World>, release = false) => {
    const a = s.feltTap;
    if (!a) return;
    const h = s[a.side];
    if (a.lean && !h.line[0]?.cardTarget) {
      // Only the withdrawal keeps the shoulder forward. A new pickup can
      // replace that leg before it ends and must not inherit the lean.
      if (!h.line[0]?.tap) delete s.feltTap;
      return;
    }
    const spot = feltPointed(world, a.side, a.eye);
    if (!spot || spot.card.id !== a.id || spot.cardTarget !== a.target || a.open !== spot.open ||
        a.side !== s.active || h.mode !== "reach" || !world.hands[a.side].tracked ||
        (!a.lean && (s.tick - a.start > ticks(0.2) || !h.line.some(p => p.holds === a.id)))) return stopFeltTap();
    if (!release || a.lean) return;
    // The finger extends away from the shoulder, palm down, so the wrist
    // stays above the table. The tap cannot borrow extra arm length.
    const shoulder = shoulderOf(a.side, c);
    // Point down from the near edge: pointing straight from the shoulder
    // left the thumb 32 mm lower than the index over the middle tab.
    const acrossFelt = norm([spot.point[0] - shoulder[0], 0, spot.point[2] - shoulder[2]]);
    const q = qFacing([acrossFelt[0], -1.25, acrossFelt[2]], [0, -1, 0]);
    const tip = handPoints(a.side, { p: [0, 0, 0], q }, 0, CURLS.point).tips[1];
    const at = (off: number): HandPose => ({
      p: sub(add(spot.point, scale(spot.normal, HAND.tipRadius + off)), tip), q, pinch: 0, curl: CURLS.point,
    });
    const over = at(TAP.offM), on = at(0.001);
    const lean = leanFor(a.side, on.p);
    if (dist(on.p, add(shoulder, lean)) > ARM_FULL_M || !headClear(world, add(seatHead, lean))) return stopFeltTap();
    a.lean = lean;
    const across = Math.max(ticks(TAP.toS), reachTicks(h.p, over.p), Math.ceil(dist(s.lean, lean) * hz / LEAN.mPerSecond) + 1);
    // A late redirection can start with the pickup palm already down
    // beside the print. Even the first fraction of the turn can shove
    // the sheet and cancel the tap. Rise straight up before crossing,
    // using only the time already allowed for the approach.
    const card = spot.card, palm = add(h.p, rot(h.q, PUSH.grip));
    const below = card.p[1] + card.halfHeight + PUSH.belowM - palm[1];
    const radius = card.flatHalf ? Math.min(...card.flatHalf) : card.radius;
    const approach: Phase[] = [], lift = 0.02;
    let cross = across;
    if (below >= 0 && Math.hypot(palm[0] - card.p[0], palm[2] - card.p[2]) <= radius + PUSH.radiusM) {
      const rise = below + PUSH.overM;
      const high: HandPose = { p: add(h.p, [0, rise, 0]), q: h.q, pinch: h.pinch, curl: h.curl };
      const liftTicks = Math.ceil(EASE_BOTH_TOP * rise / wristStep(hz));
      if (dist(high.p, shoulderNow(a.side, c)) <= ARM_FULL_M &&
          EASE_BOTH_TOP * (dist(high.p, over.p) + Math.PI * lift) <= (across - liftTicks) * wristStep(hz)) {
        approach.push({ to: high, ticks: liftTicks, cardTarget: a.target });
        cross -= liftTicks;
      }
    }
    play(h, [
      ...approach,
      { to: over, ticks: cross, lift, cardTarget: a.target },
      { to: on, ticks: ticks(TAP.pressS), cardTarget: a.target },
      { to: over, ticks: ticks(TAP.backS), then: "free", tap: true },
    ]);
  };
  // A press can outlive a change of hand. Track the finger that started
  // it, not the active hand. A quick up inside the same control commits
  // the reach; drifting away afterwards must not undo that tap.
  const checkCardPress = (world: Readonly<World>, up: boolean) => {
    if (!s.button || !s.buttonHand) return;
    const finger = s[s.buttonHand];
    const target = finger.line[0]?.cardTarget;
    if (target === undefined) return;
    if (facePointed(world, s.buttonHand)?.cardTarget !== target) {
      play(finger, []);
      finger.mode = "free";
    } else if (up) {
      for (const phase of finger.line) delete phase.cardTarget;
    }
  };
  /** The wrist that has the index fingertip `off` metres off a point of the print: the finger comes from the hand's own side and from below. */
  const tapPose = (side: HandSide, point: Vec3, normal: Vec3, off: number): HandPose => {
    const fingers = norm(add(scale(normal, -1), [side === "right" ? -0.45 : 0.45, 0.3, 0]));
    const across = cross(normal, fingers);
    const palm = norm(cross(fingers, side === "right" ? across : scale(across, -1)));
    const q = qFacing(fingers, palm[1] > 0 ? scale(palm, -1) : palm);
    const tip = handPoints(side, { p: [0, 0, 0], q }, 0, CURLS.point).tips[1];
    return { p: sub(add(point, scale(normal, HAND.tipRadius + off)), tip), q, pinch: 0, curl: CURLS.point };
  };
  /** One tap of the print: the fingertip before the spot, onto it, held, off it; nothing is held. */
  const tap = (side: HandSide, spot: { point: Vec3; normal: Vec3; cardTarget: string | undefined }) => {
    const h = s[side];
    const off = tapPose(side, spot.point, spot.normal, TAP.offM);
    h.mode = "reach";
    play(h, [
      { to: off, ticks: Math.max(ticks(TAP.toS), reachTicks(h.p, off.p)), lift: 0.02, cardTarget: spot.cardTarget },
      { to: tapPose(side, spot.point, spot.normal, -TAP.inM), ticks: ticks(TAP.pressS), cardTarget: spot.cardTarget },
      { ticks: ticks(TAP.holdS) },
      { to: off, ticks: ticks(TAP.backS), then: "free" as Mode, tap: true },
    ]);
  };
  // ---- the Eject key of the boombox the other hand carries (the lead's B9186) ----
  /**
   * The boombox `side` carries, where the hand has it now, and that hand's joints; null where the hand carries no
   * boombox in a settled grip or the other hand is not empty and at rest. The thing is placed from this source's
   * own wrist of this tick by the grip the world shows (the thing in the hand against the hand's wrist), so a hand
   * still on its way is read where it stops.
   */
  const ejectBox = (world: Readonly<World>, side: HandSide): { p: Vec3; q: Quat; joints: number[] } | null => {
    const h = s[side];
    const o = s[other(side)];
    if (h.mode !== "carry" || h.line.length > 0 || h.stroke !== null || h.sendTo !== null || held(world, h)?.kind !== "boombox") return null;
    if (s.watchUp || o.holds !== null || o.mode !== "free" || o.line.length > 0 || o.stroke !== null) return null;
    const hand = world.hands[side];
    const inHand = world.hands.more?.[side]?.thing;
    if (hand.holds !== h.holds || !(Number(hand.gripBlend) >= 1) || !inHand) return null;
    const back = qConj(hand.wrist.q);
    return { p: add(h.p, rot(h.q, rot(back, sub(inHand.p as Vec3, hand.wrist.p)))), q: qMul(h.q, qMul(back, inHand.q as Quat)), joints: jointsOf(side, { p: h.p, q: h.q }, hand.pinch, hand.curl) };
  };
  /** The wrist that has the index fingertip `off` metres over a point of a key: the finger comes across from the hand's own side, turned `turn` about the key's way up, `down` under the key's level. Radians. */
  const ejectPose = (side: HandSide, point: Vec3, normal: Vec3, off: number, down: number, turn: number): HandPose => {
    const own = side === "right" ? -1 : 1;
    const across: Vec3 = [own * Math.cos(turn), 0, -own * Math.sin(turn)];
    const level = norm(sub(across, scale(normal, dot(across, normal))));
    const fingers = norm(sub(scale(level, Math.cos(down)), scale(normal, Math.sin(down))));
    const beside = cross(normal, fingers);
    const palm = norm(cross(fingers, side === "right" ? beside : scale(beside, -1)));
    const q = qFacing(fingers, palm[1] > 0 ? scale(palm, -1) : palm);
    const tip = handPoints(side, { p: [0, 0, 0], q }, 0, CURLS.point).tips[1];
    return { p: sub(add(point, scale(normal, HAND.tipRadius + off)), tip), q, pinch: 0, curl: CURLS.point };
  };
  /** The least way between the middles of the joints of two hands (jointsOf: seven numbers a joint), metres. */
  const jointsApart = (a: readonly number[], b: readonly number[]): number => {
    let least = Infinity;
    for (let i = 0; i + 6 < a.length; i += 7) for (let k = 0; k + 6 < b.length; k += 7) least = Math.min(least, Math.hypot(a[i] - b[k], a[i + 1] - b[k + 1], a[i + 2] - b[k + 2]));
    return least;
  };
  type EjectBox = { p: Vec3; q: Quat; joints: number[] };
  type EjectWay = { start: HandPose; up: HandPose; ready: HandPose; over: HandPose; on: HandPose; straight: boolean; clear: boolean };
  /** The boombox's body under its keys and its handle over them, in its own space (BOOM_CLEAR). */
  const boomSolids = (half: Vec3): [Vec3, Vec3][] => [
    [scale(half, -1), [half[0], BOOM_KEYS.topY, half[2]]],
    [[-BOOM_CLEAR.handle.halfX, BOOM_KEYS.topY, BOOM_CLEAR.handle.z[0]], [BOOM_CLEAR.handle.halfX, half[1], BOOM_CLEAR.handle.z[1]]],
  ];
  /**
   * Is the way of hand `by` from `a` to `b` out of the boombox at `box`, and its joints EJECT.clearM from the
   * carrying hand's? Read at BOOM_CLEAR.wayParts parts, the joints as balls as where a hand gives way
   * (BOOM_CLEAR.jointM). (The sleeve's line is not read: MEASURED with it read too, the right hand has no way at
   * all to the key of a boombox the left hand carries at the picture's middle, its elbow 41 mm from the boombox's end.)
   */
  const ejectWayClear = (by: HandSide, box: EjectBox, half: Vec3, a: HandPose, b: HandPose, lift: number): boolean => {
    const back = qConj(box.q);
    const solids = boomSolids(half);
    for (let k = 1; k < BOOM_CLEAR.wayParts; k++) {
      const e = k / BOOM_CLEAR.wayParts;
      const at: HandPose = { p: add(lerp3(a.p, b.p, e), [0, lift * Math.sin(Math.PI * e), 0]), q: qSlerp(a.q, b.q, e), pinch: lerp(a.pinch, b.pinch, e), curl: e < 0.5 ? a.curl : b.curl };
      if (ballsIn(handBalls(by, at, BOOM_CLEAR.jointM, null), box.p, back, solids) > 0) return false;
      if (jointsApart(jointsOf(by, at, at.pinch, at.curl), box.joints) < EJECT.clearM) return false;
    }
    return true;
  };
  /**
   * The way of hand `by` onto the Eject key of the boombox at `box`, the carrying wrist at `carrier`, from where the
   * hand is (`was`); null where there is none. Read once, at the key.
   */
  const ejectWay = (by: HandSide, box: EjectBox, half: Vec3, carrier: Vec3, facing: boolean, was: HandPose): EjectWay | null => {
    const normal = rot(box.q, [0, 1, 0]);
    // With the door facing us the handle lies across the knuckles. Come from
    // the player side onto the near lip of the key instead of through the grip.
    const point = add(box.p, rot(box.q, [BOOM_KEYS.x.eject + EJECT.outM, BOOM_KEYS.topY + BOOM_KEYS.upM, BOOM_KEYS.z + (facing ? BOOM_KEYS.deepM / 3 : 0)]));
    // (THE PRESSING HAND OUT OF THE BOOMBOX, the lead's B9229: every joint but the pressing finger's own last three
    // is BOOM_CLEAR.pressJointM and its margin from the body under the keys and from the handle over them, as the
    // hand waits, over the key and on it. MEASURED before this, the hands and the boombox as drawn: on the key the
    // thumb's pad, its root and the middle finger stood 169 points of skin inside the boombox, 5.6 mm, 20 ticks.)
    const back = qConj(box.q);
    const solids = boomSolids(half);
    const inBoom = (at: HandPose): boolean => ballsIn(handBalls(by, at, BOOM_CLEAR.pressJointM, null, (joint) => joint >= 7 && joint <= 9), box.p, back, solids) > 0;
    let best: { ready: HandPose; over: HandPose; on: HandPose; clear: boolean; apart: number; far: number } | null = null;
    for (const down of EJECT.downDeg) {
      for (const turn of facing ? EJECT.frontDeg : EJECT.turnDeg) {
        const over = ejectPose(by, point, normal, EJECT.offM, (down * Math.PI) / 180, (turn * Math.PI) / 180);
        const on = ejectPose(by, point, normal, -EJECT.inM, (down * Math.PI) / 180, (turn * Math.PI) / 180);
        // (beside the bar's end and over it first, then across to the key: the hand comes over the boombox, not through it)
        const out = norm(sub(over.p, add(point, scale(normal, dot(sub(over.p, point), normal)))));
        const ready: HandPose = { ...over, p: add(over.p, add(scale(out, EJECT.readyOutM), scale(normal, EJECT.readyUpM))) };
        const S = shoulderNow(by, c);
        const far = Math.max(dist(ready.p, S), dist(over.p, S), dist(on.p, S));
        if (far > BOUND_FULL_M - 0.002) continue;
        // (a way that has a joint in the boombox is no way: MEASURED with such a way taken for want of another, the
        // right hand carrying it 0.32 m to its own side, sat back: 1,076 points of the pressing hand's skin inside)
        if (inBoom(ready) || inBoom(over) || inBoom(on)) continue;
        const apart = Math.min(jointsApart(jointsOf(by, over, 0, CURLS.point), box.joints), jointsApart(jointsOf(by, on, 0, CURLS.point), box.joints));
        const clear = apart >= EJECT.clearM && Math.min(dist(over.p, carrier), dist(on.p, carrier)) >= APART_M + 0.002;
        if (best === null || (clear && !best.clear) || (clear === best.clear && (clear ? far < best.far - 1e-9 : apart > best.apart + 1e-9))) best = { ready, over, on, clear, apart, far };
      }
    }
    if (best === null) return null;
    // Facing the player, the free wrist starts under the speaker. Clear the
    // end of the case before turning the finger in. Come back the same way.
    const past = (by === "left" ? -1 : 1) * (half[0] + EJECT.pastM);
    const start: HandPose = facing ? { ...was, p: add(box.p, [past, EJECT.upM, EJECT.backM]) } : was;
    if (facing && dist(start.p, shoulderNow(by, c)) > BOUND_FULL_M - 0.002) return null;
    // THE WAY TO WHERE THE HAND WAITS IS OUT OF THE BOOMBOX TOO (the lead's B9738: "no widening hitboxes or
    // clipping"). MEASURED before this, a boombox in the right hand, the left hand having given way to behind it:
    // it went from there to where it waits straight past the boombox's end, 1,073 points of its skin inside on 18
    // ticks, 38.1 mm. Where the straight way is not clear the hand goes straight up to the height it waits at
    // first, then across; neither clear: no way.
    const up: HandPose = { ...start, p: [start.p[0], Math.max(start.p[1], best.ready.p[1]), start.p[2]] };
    const straight = ejectWayClear(by, box, half, start, best.ready, EJECT.wayLiftM);
    if (!straight && !(ejectWayClear(by, box, half, start, up, 0) && ejectWayClear(by, box, half, up, best.ready, 0))) return null;
    return { start, up, ready: best.ready, over: best.over, on: best.on, straight, clear: best.clear };
  };
  /**
   * SHIFT AND T WITH THE BOOMBOX IN THE HAND: EJECT. The other hand's index fingertip comes down on the boombox's
   * own Eject key and the shop hears that key as it hears a fingertip of the headset's hands (src/shop/boomkeys.ts:
   * once for each coming-on). The key's place on the thing is the shop's (BOOM_KEYS), EJECT.outM toward the bar's
   * end from the key's middle. Of EJECT's ways onto the key the finger takes the one that leaves the pressing
   * wrist nearest its shoulder among those whose joints stay EJECT.clearM from the carrying hand's and whose wrist
   * stays APART_M from the carrying wrist; with none such, the one farthest from the carrying hand. No way inside
   * the reach's bound (BOUND_FULL_M) with every joint out of the boombox (B9229, below): no press.
   * The carrying hand holds the boombox where it is until the finger is off again. MEASURED without that (the card's
   * tap as it was, the left hand carrying): the carrying wrist went round the pressing one (APART_M), the boombox
   * rose and fell 65 mm under the finger and the key was heard twice.
   *
   * NO WAY TO THE KEY AS THE BOOMBOX IS CARRIED: IT IS BROUGHT TO HIM FOR THE PRESS (the lead's B9783 and B9790,
   * Dec 16, 2026: "carrying the box briefly to that pose during the two-handed command then return", "your
   * one-press pending path only for a genuine miss"). A served boombox is carried in the grip it was taken up in,
   * and with the cuff over the keys' side every way of the finger is in the carrying hand or in the boombox
   * (MEASURED, night.later, seed 1987: the second of three in either hand and the third). Read once, at the key:
   * the place the carrying hand would have it at turned to him (`boomToHim`, what F shows) and the way onto the
   * key there. With one, the pressing hand goes out past the boombox's end first (MEASURED, F alone: the boombox
   * turned through the resting hand, 309 points of its skin inside on 8 ticks), the carrying hand brings the
   * boombox to him, the finger presses as it does for a boombox turned to him, the boombox goes back, the hand
   * goes back. The carrying wrist turns EJECT.bringDegPerS at the mean. No way there either: nothing moves.
   * The press is called off (`ejectHeld`) where either hand leaves it.
   */
  const eject = (world: Readonly<World>, side: HandSide): void => {
    const box = ejectBox(world, side);
    const shape = held(world, s[side]);
    if (!box || !shape) return;
    const by = other(side);
    const h = s[by];
    const half = shape.boxHalf ?? [0.225, 0.149, 0.082];
    // (and back the way it came, to where it was: an empty hand does not cross the boombox to its place, B9229, and
    // MEASURED with the line ending where the hand waits, the left hand carrying: the right hand stayed there,
    // 1.205 m up, the straight way down to its place not clear)
    const was: HandPose = { p: h.p, q: h.q, pinch: h.pinch, curl: h.curl };
    const facing = TURNS[s[side].turn] === "you";
    // (TURNED TO THE MEN, the lead's B9887 and B9898: brought to him too, and taken back to where it was turned.
    // MEASURED before this, night.later, seed 1987, three served boomboxes turned to the men: every way of the
    // finger over the key and on it has a joint in the boombox, in four of the five hand and boombox pairs, and
    // Shift and T did nothing. TURNED UP, upside down, it is NOT brought, AN OPEN MISS: MEASURED with it brought,
    // one pair of the five pressed with no skin in it, three had no way out past the boombox's end, and in one
    // the boombox came round through the pressing hand, 3,449 points of its skin inside on 20 ticks, 58.1 mm.
    // And upside down no way is reckoned, nothing moves: MEASURED with the ways as for one carried as it lay, no
    // key in any of the five; in two the hand went out 313 and 149 mm, its fingertip stood 37.5 mm off the key
    // and it came back with nothing pressed, in one of them 44 points of its skin in the boombox on 19 ticks.)
    let way = TURNS[s[side].turn] === "up" ? null : ejectWay(by, box, half, s[side].p, facing, was);
    // (and turned to the men a way that is not clear of the carrying hand is no way, it is brought: MEASURED with
    // that way taken, the first boombox in the left hand, the two hands' joints came to 2.3 mm of each other.)
    if (way && !way.clear && TURNS[s[side].turn] === "men") way = null;
    let bring: { to: HandPose; from: HandPose; ticks: number } | null = null;
    let rise: HandPose | null = null;
    if (!way && (TURNS[s[side].turn] === "down" || TURNS[s[side].turn] === "men")) {
      const to = boomToHim(world, side, shape, gripFor(side, shape));
      const hand = world.hands[side];
      const inHand = world.hands.more?.[side]?.thing;
      if (!to || !inHand) return;
      const back = qConj(hand.wrist.q);
      const there: EjectBox = { p: add(to.p, rot(to.q, rot(back, sub(inHand.p as Vec3, hand.wrist.p)))), q: qMul(to.q, qMul(back, inHand.q as Quat)), joints: jointsOf(side, { p: to.p, q: to.q }, hand.pinch, hand.curl) };
      way = ejectWay(by, there, half, to.p, true, was);
      if (!way) return;
      // (the hand's way out past the boombox's end is out of the boombox as it is carried now, too: straight, or
      // straight up to that height first. MEASURED, the second boombox in the right hand: the left hand rests
      // beside the boombox's end, having given way, and the straight way from there is not clear, the way up is)
      if (!ejectWayClear(by, box, half, was, way.start, 0)) {
        const over: HandPose = { ...was, p: [was.p[0], Math.max(was.p[1], way.start.p[1]), was.p[2]] };
        if (!ejectWayClear(by, box, half, was, over, 0) || !ejectWayClear(by, box, half, over, way.start, 0)) return;
        rise = over;
      }
      const from: HandPose = { p: s[side].p, q: s[side].q, pinch: s[side].pinch, curl: s[side].curl };
      const turned = 2 * Math.acos(Math.min(1, Math.abs(from.q[0] * to.q[0] + from.q[1] * to.q[1] + from.q[2] * to.q[2] + from.q[3] * to.q[3])));
      bring = { to, from, ticks: Math.max(reachTicks(from.p, to.p), Math.ceil((turned * 180 * hz) / (Math.PI * EJECT.bringDegPerS))) };
    }
    if (!way) return;
    // The pressing hand's way there, a place at a time, and the same places back.
    const there: { to: HandPose; ticks: number; lift?: number }[] = [];
    if (rise) there.push({ to: rise, ticks: reachTicks(was.p, rise.p) }, { to: way.start, ticks: reachTicks(rise.p, way.start.p) });
    else if (way.start !== was) there.push({ to: way.start, ticks: reachTicks(was.p, way.start.p) });
    if (way.straight) there.push({ to: way.ready, ticks: Math.max(ticks(EJECT.toS), reachTicks(way.start.p, way.ready.p)), lift: EJECT.wayLiftM });
    else there.push({ to: way.up, ticks: reachTicks(way.start.p, way.up.p) }, { to: way.ready, ticks: Math.max(ticks(EJECT.toS), reachTicks(way.up.p, way.ready.p)) });
    there.push({ to: way.over, ticks: reachTicks(way.ready.p, way.over.p) });
    const places = [was, ...there.map((ph) => ph.to)];
    const back: Phase[] = [{ to: way.over, ticks: ticks(EJECT.backS), eject: 0 }];
    for (let i = there.length - 1; i >= 0; i--) back.push({ to: places[i], ticks: there[i].ticks, tap: true, eject: 0, ...(i === 0 ? { then: "free" as Mode } : {}) });
    const wait = bring ? bring.ticks : 0;
    const line: Phase[] = [];
    const outs = rise ? 2 : 1;
    there.forEach((ph, i) => {
      line.push({ ...ph, eject: i + 1 });
      // (the boombox comes to him while the hand waits out past its end)
      if (i === outs - 1 && bring) line.push({ ticks: wait, eject: outs });
    });
    line.push({ to: way.on, ticks: ticks(EJECT.pressS), eject: back.length }, { ticks: ticks(EJECT.holdS), eject: back.length });
    back.forEach((ph, i) => {
      // (and goes back before the hand does)
      if (i === back.length - outs && bring) line.push({ ticks: wait, eject: 0 });
      line.push(ph);
    });
    h.mode = "reach";
    play(h, line);
    const whole = line.reduce((n, ph) => n + ph.ticks, 0);
    if (bring) {
      const out = there.slice(0, outs).reduce((n, ph) => n + ph.ticks, 0);
      play(s[side], [{ ticks: out, eject: 1 }, { to: bring.to, ticks: wait, eject: 1 }, { ticks: whole - 2 * out - 2 * wait, eject: 1 }, { to: bring.from, ticks: wait, eject: 1 }, { ticks: out, eject: 1 }]);
    } else play(s[side], [{ ticks: whole, eject: 1 }]);
    s.ejecting = { side, id: shape.id, back, home: bring ? bring.from : null };
  };
  /**
   * AN EJECT PRESS IS CALLED OFF WHERE EITHER HAND LEAVES IT (the lead's B9790: "guard against release, different
   * IDs, a second tap, leaving or resetting, and occupied hands; no stale surprise"). Each tick of a press: the
   * carrying hand still has that boombox on the press's own line and the other hand is still on its line,
   * empty. Where not, the pressing hand comes away by the places it has passed, as many as it has passed, and the
   * carrying hand's line ends (it carries by the pointer again, or does what took it off). A second Shift and T
   * during a press starts nothing (`ejectBox`: both hands at rest).
   * TAB AND THE POINTER LOST DO NOT CALL IT OFF (the lead's B9814; "a press with exactly one result"): the press
   * is made and the boombox taken back, and the carrying hand is left as Tab and a lost pointer leave a hand
   * that carries, latched, where it had the boombox before the press. MEASURED before this: after Tab the
   * boombox went on by the pointer, 187.8 mm with the pointer moved; the pointer lost at tick 30 of a brought
   * press, no key and the boombox left 101.6 mm from where it was, turned to him.
   */
  const ejectHeld = (world: Readonly<World>): void => {
    const e = s.ejecting;
    if (!e) return;
    const h = s[e.side];
    const o = s[other(e.side)];
    const has = (h.mode === "carry" || h.mode === "latched") && h.holds === e.id && world.hands[e.side].holds === e.id;
    const carries = h.line[0]?.eject !== undefined && has;
    const presses = o.line[0]?.eject !== undefined && o.mode === "reach" && o.holds === null;
    // (a hand latched on the way stays where it had the boombox before it was brought, not where the pointer was lost)
    if (has && h.mode === "latched" && e.home) h.stay = e.home;
    if (carries && presses) return;
    // (the press over, the pointer gone to the other hand meanwhile: Tab's latch, which the press's line held off)
    if (has && h.mode === "carry" && h.line.length === 0 && o.line.length === 0 && s.active !== e.side) latch(h);
    if (presses) {
      const keep = o.line[0].eject ?? 0;
      play(o, keep > 0 ? e.back.slice(e.back.length - keep) : o.line.filter((ph) => ph.to !== undefined));
    }
    if (h.line[0]?.eject !== undefined) play(h, []);
    s.ejecting = null;
  };
  /**
   * The wrist that has a hanging handle in the hands' own grip of it (grips.ts, chainGripFor: the handle upright
   * between the pads of the thumb and the forefinger), the fingers lying away from the shoulder as nearly as that
   * grip lets them. It is the place the hands' system shows a hand that has the chain at (system.ts, the chain in
   * the hand), so the clay hand does not leave the mouse's as it takes it. Before this the pinch point was put on
   * the handle's axis, the fingers 60 degrees up: MEASURED, both pads inside the handle.
   */
  const pullPose = (side: HandSide, one: Pull, downM = 0): HandPose => {
    const S = shoulderNow(side, c);
    const grip = chainGripFor(side);
    const back = qConj(grip.thingInHand.q);
    // (the way the fingers lie in the handle's own frame, and the turn about the cord that lays them away from the shoulder)
    const lie = rot(back, [0, 0, -1]);
    const q = qMul(qAxis([0, 1, 0], Math.atan2(one.p[0] - S[0], one.p[2] - S[2]) - Math.atan2(lie[0], lie[2])), back);
    return { p: wristFor(q, grip.thingInHand.p, [one.p[0], one.p[1] - downM, one.p[2]]), q, pinch: 0, curl: CURLS.open };
  };
  /** One pull of a chain: to the handle, pinched, drawn down past the room's pull, let go; nothing is held. */
  const pull = (side: HandSide, one: Pull) => {
    const h = s[side];
    const at = pullPose(side, one);
    const pinched = { pinch: 1, curl: CURLS.pinchRest };
    h.mode = "reach";
    play(h, [
      { to: at, ticks: reachTicks(h.p, at.p), lift: 0.03 },
      { to: { ...at, ...pinched }, ticks: ticks(0.1) },
      { ticks: ticks(0.1) },
      { to: { ...pullPose(side, one, one.pullM + PULL.pastM), ...pinched }, ticks: ticks(0.18) },
      { ticks: ticks(0.1) },
      { to: pullPose(side, one, one.pullM + PULL.pastM), ticks: ticks(0.12), then: "free" },
    ]);
  };
  // The normal pickup puts the middle of the stack in a pinch. A leaned hand
  // can still touch the near edge with its fingers out, even when it cannot
  // take that grip. Require a real pad on the exposed top of the turned band.
  const touchStackEdge = (world: Readonly<World>, side: HandSide, shape: ThingShape) => {
    if (!shape.flatHalf || !port.settledOnTable?.(world, shape.id)) return;
    const inv = qConj(shape.q);
    const [x, z] = shape.flatHalf;
    if (boxEntry(rot(inv, sub(headAt, shape.p)), rot(inv, ray()), [x, shape.halfHeight, z]) === null) return;
    const band = outlineOf(shape.p, shape.q, shape);
    if (aimTargets(world).some(o => o.where === "table" && o.kind === "stack" &&
        o.p[1] > shape.p[1] && supportsStack(band, o))) return;
    const shoulder = shoulderNow(side, c);
    const local = rot(inv, sub(shoulder, shape.p));
    const at = add(shape.p, rot(shape.q, [clamp(local[0], -x, x), shape.halfHeight + HAND.tipRadius, clamp(local[2], -z, z)]));
    // Point along the sightline across the felt, descending from shoulder
    // height. A straight extension from the nearer shoulder sweeps the palm
    // sideways into the neighbouring glass while the tip is on the band.
    const q = qFacing([shape.p[0] - headAt[0], at[1] - shoulder[1], shape.p[2] - headAt[2]], [0, -1, 0]);
    const tip = handPoints(side, { p: [0, 0, 0], q }, 0, CURLS.open).tips[2];
    const p = sub(at, tip);
    if (dist(p, shoulder) > ARM_FULL_M) return;
    // Leave the middle pad planted while thumb and index close. No hold
    // is requested. Releasing E cancels a bare reach even during the pause.
    const open = { p, q, pinch: 0, curl: CURLS.open };
    const pinch = { ...open, pinch: 1 };
    const h = s[side];
    h.mode = "reach";
    play(h, [
      { bare: true, to: open, ticks: reachTicks(h.p, p), lift: 0.03 },
      { bare: true, to: pinch, ticks: ticks(0.1) },
      { bare: true, ticks: ticks(0.3) },
      { bare: true, to: open, ticks: ticks(0.12), then: "free" },
    ]);
  };
  /** The reach for a thing in a man's hand: there, closed on it, held closed a moment, opened; nothing is held. */
  const touch = (side: HandSide, shape: ThingShape) => {
    const h = s[side];
    const pose = touchPose(side, shape);
    const closed = closedFor(gripFor(side, shape));
    h.mode = "reach";
    play(h, [
      { to: pose, ticks: reachTicks(h.p, pose.p), lift: 0.03 },
      { to: { ...pose, ...closed }, ticks: ticks(0.1) },
      { ticks: ticks(0.3) },
      { to: pose, ticks: ticks(0.12), then: "free" },
    ]);
  };
  // E + G: use a drawn socket for depth only. The player's ray, not the socket,
  // sets the pinch point. Take one sample; don't follow a man who moves away.
  const gripReach = (world: Readonly<World>, side: HandSide, fist: boolean) => {
    if (!s.leanTo || s.button || s.looking || s.watchUp || s.recline || s.pressReach ||
        s.watchWaits || s.feltTap || world.game.over || world.ui.screen !== "seated") return;
    if ([s.left, s.right].some(x => x.holds !== null || x.mode !== "free" || x.line.length || x.follow) ||
        world.hands.left.holds || world.hands.right.holds) return;
    if (fist) return bareReach(world, side, true, true);
    const { Sal, Vince, Donnie } = world.men;
    const places = [
      Donnie.own?.chain,
      (!Vince.replacingPick || Vince.replacingPick.seated) && Vince.own?.toothpick,
      (!Sal.replacingCigar || Sal.replacingCigar.seated) && Sal.headDrawn?.cigar?.p,
    ];
    const d = ray();
    let at: Vec3 | null = null, nearest = Infinity;
    for (const p of places) if (p) {
      const z = dot(sub(p, headAt), d);
      if (!(z > 0 && z < nearest)) continue;
      const point = add(headAt, scale(d, z));
      if (dist(point, p) <= 0.02) { at = point; nearest = z; }
    }
    if (!at) return;
    const lean = leanFor(side, at);
    const shoulder = add(shoulderOf(side, c), lean);
    const way = norm(sub(at, shoulder));
    const q = qFacing(way, [0, -1, 0]);
    const p = wristFor(q, pinchPointLocal(side), at);
    if (dist(shoulder, p) > ARM_FULL_M) return;
    const h = s[side];
    const ready = { p: sub(p, scale(way, 0.16)), q, pinch: 0, curl: CURLS.open };
    const end = { p, q, pinch: 1, curl: CURLS.pinchRest };
    s.leanTo = at;
    h.mode = "reach";
    const grip = { bare: true, gripReach: true } as const;
    play(h, [
      { ...grip, to: ready, ticks: ticks(Math.max(0.24, dist(s.lean, lean) / LEAN.mPerSecond + 0.04)) },
      // Start closing on approach. An open hand that stops against his
      // cheek before the fingers close is a separate pat.
      { ...grip, to: end, ticks: ticks(0.27), ease: "out" },
      { ...grip, to: end, ticks: ticks(0.12) },
      { ...grip, to: ready, ticks: ticks(0.28), then: "free" },
    ]);
  };
  const cancelGrip = () => {
    for (const hand of [s.left, s.right]) if (hand.line[0]?.gripReach) {
      hand.mode = "free";
      play(hand, []);
    }
  };
  // E + T with empty hands. Aim at actual body solids or the drawn lapel, not the wide throw cone.
  // No named press, hit, target id or hold is sent. The shop hears only the wrist that gets there.
  const bareReach = (world: Readonly<World>, side: HandSide, quick: boolean, fist = false) => {
    const h = s[side];
    if (!s.leanTo || s.button || s.looking || s.watchUp || s.recline) return;
    if ([s.left, s.right].some(x => x.holds !== null || x.mode !== "free" || x.line.length || x.follow)) return;
    const d = ray();
    const along = (p: Vec3) => dot(sub(p, headAt), d);
    const near = (p: Vec3) => add(headAt, scale(d, along(p)));
    const jacket = world.men?.Vince?.own?.jacket;
    const lapel = !quick && jacket && along(jacket) > 0 && dist(jacket, near(jacket)) <= 0.065;
    let target: Vec3 | null = lapel ? jacket : null;
    let crown = false;
    let torso = false;
    for (const man of ["Vince", "Donnie", "Sal"] as const) {
      if (target) break;
      const head = port.headEggOf?.(world, man);
      if (!head || along(head.p) <= 0) continue;
      const local = rot(qConj(head.q), sub(near(head.p), head.p));
      if (Math.hypot(local[0] / head.half[0], local[1] / head.half[1], local[2] / head.half[2]) <= 1) {
        crown = local[1] > 0.04;
        if (quick && crown) return;
        // Aim a palm above centre for the hair. As his head bows towards us the
        // near surface is already higher in his local axes by the tilt of the
        // last hand-length of approach. Don't raise the wrist by that much twice.
        const up = rot(head.q, [0, 1, 0]);
        const toward = norm(sub(shoulderOf(side, c), head.p));
        const tilt = dot(up, norm([toward[0], 0, toward[2]]));
        target = add(head.p, scale(up, crown ? 0.095 - Math.max(0, tilt) * 0.23 : -0.02));
        if (fist && dist(near(target), target) > 0.045) return;
        break;
      }
      const body = port.solids(world).find(b => b.name === man + ".body");
      if (!quick && body?.kind === "ball" && along(body.c) > 0 && dist(body.c, near(body.c)) < body.r) {
        torso = true;
        target = add(body.c, [0, body.r * 0.6, 0]);
        break;
      }
    }
    if (!target) return;
    const leanAt: Vec3 = crown ? [target[0], shoulderOf(side, c)[1], target[2]] : target;
    const S = add(shoulderOf(side, c), leanFor(side, leanAt));
    // Same deliberate E lean as the quick open palm. Keep the closed
    // hand on the actual aim line, not an automatic hit on his cheek.
    const delta = sub(fist ? near(target) : target, S);
    const way = crown ? norm([delta[0], 0, delta[2]]) : norm(delta);
    const rise = crown ? delta[1] : 0;
    if (Math.abs(rise) >= ARM_FULL_M - 0.002) return;
    // Reserve vertical travel for a crown, and leave room for the open fingers.
    // A distant man gets no stroke; even a man moving away won't pull the arm longer.
    const span = dot(delta, way);
    const length = Math.min(Math.sqrt((ARM_FULL_M - 0.002) ** 2 - rise ** 2), span - (torso ? 0.25 : 0.11));
    if (length < 0.2 || span - length > 0.32) return;
    s.leanTo = leanAt;
    const q = qFacing(way, [0, -1, 0]);
    const pose = (metres: number): HandPose => ({ p: add(add(S, [0, rise, 0]), scale(way, metres)), q, pinch: 0, curl: fist ? CURLS.fist : CURLS.open });
    const ready = pose(length - 0.19);
    const end = pose(length);
    h.mode = "reach";
    const bare = fist ? { bare: true, gripReach: true as const } : { bare: true };
    play(h, [
      { ...bare, to: ready, ticks: ticks(Math.max(0.24, dist(s.lean, sub(S, shoulderOf(side, c))) / LEAN.mPerSecond + 0.04)) },
      { ...bare, to: end, ticks: ticks(quick ? 0.075 : 0.32) },
      { ...bare, to: lapel ? { ...end, pinch: 1 } : end, ticks: ticks(quick ? 0.04 : 0.28) },
      { ...bare, to: fist ? { ...ready, curl: CURLS.open } : ready, ticks: ticks(0.28), then: "free" },
    ]);
  };
  /**
   * The reach a thing that comes back is waited for and taken at. His ring while the keys are on offer: the reach it
   * is carried on (B12602; the bound on, the same number). Anything else, and the ring in every other stage: the
   * bound's, as before (B12671). Read once when the hand is sent; the call keeps it (calls.reach).
   */
  const backReach = (world: Readonly<World>, shape: ThingShape): number =>
    shape.kind === "keys" && world.game.view?.stage === "keys_offer" ? strokeReach() : BOUND_FULL_M;
  /** A thing of his own that lies at rest on the table and comes back by the stroke in reverse when it lies past the reach (the lead's B1347, 1). */
  const comesBack = (world: Readonly<World>, shape: ThingShape): boolean =>
    shape.where === "table" && STROKE_BACK.kinds.includes(shape.kind) && port.playersLying?.(world, shape.id) === true;
  /**
   * THE TABLE TAKES THE PLACE THE HAND NAMES (the lead's B1908, 2: "the table's let-go takes the place the hand names
   * (the free-place answer already given) and brings the thing there on a computed way, as it already does for a
   * thing's home; the hand makes its stroke at a set speed and asks nothing of the table inside a tick"). MEASURED
   * before this on a merge with the table's 40811bae (tests/hands.stroke-calls): the stroke asked the table's play
   * 147 to 234 times a carry, one call of it 7 to 198 ms, the hands' own step 201 to 8167 ms at the worst. So on a
   * table that says it takes a place the stroke's speed is STROKE.setSpeed, it does not rise, and on the tick the
   * thing is let go the place is named (h.named; `input`, below, gives it as HandInput.sentTo, the lead's B1909;
   * system.ts writes it into the hands' slice). A table that does not say so: as before.
   */
  const takesPlace = (): boolean => port.letGoTakesPlace === true;
  // The ring moves the same way before and during Sal's offer. An offer opening
  // under an existing grip must not change its reach, throw or settling time.
  // Only the move reader decides whether a release is a wager.
  const strokes = (world: Readonly<World>, h: Hand): ThingShape | null => {
    if (!HOVER.onArm || (!port.restOf && !takesPlace()) || h.mode !== "carry" || h.inspect) return null;
    const shape = held(world, h);
    if (!BOUND.on && shape?.kind !== "keys" && !((desktopStack(shape) || desktopCard(shape)) && takesPlace())) return null;
    // Do not wind up a push while the shoulder is still following a drag.
    if (h.stackEye && h.sendTo === null && s.button &&
        !(desktopCard(shape) && !h.rowPickup && !len(s.lean))) return null;
    return shape && goesByStroke(shape) && (TURNS[h.turn] === "down" || TURNS[h.turn] === "up") ? shape : null;
  };
  /** How far along the flat line `u` from `p` the bound lies, metres (0 at it or past it). */
  const roomTo = (side: HandSide, p: Vec3, u: Vec3, shape?: ThingShape | null): number => {
    const d = sub(p, shoulderNow(side, c));
    const R = strokeReach(shape) - 2e-6;
    const b = dot(d, u);
    const disc = b * b - (dot(d, d) - R * R);
    return disc <= 0 ? 0 : Math.max(0, -b + Math.sqrt(disc));
  };
  /** How far along `u` from `at` the thing comes to rest, let go after a stroke of speed `v` begun with it at `at`. */
  const restBy = (world: Readonly<World>, id: string, at: Vec3, u: Vec3, v: number, run = STROKE.ticks, rise = 0): number => {
    const far = (run * v) / hz;
    const r = port.restOf!(world, id, [at[0] + u[0] * far, at[1] + rise, at[2] + u[2] * far], [u[0] * v, run > 0 ? (rise * hz) / run : 0, u[2] * v]);
    return r ? (r[0] - at[0]) * u[0] + (r[2] - at[2]) * u[2] : far;
  };
  /**
   * WHAT LIES LOW IS RIDDEN OVER (the lead's B1396, 2 and B1408, 3). The table does not let a thing fly from a place
   * inside a standing thing's outline at its height: it takes it home by a way. MEASURED before this, on a merge
   * with the table's let-go: the keys stroked toward (0, 0.06) were let go 28.4 mm inside the ashtray's outline,
   * their underside level with its top, and lay at their home, 414.4 mm from the pointer's place. So where the
   * table says the stroke's let-go would not fly, the stroke rises as it goes, by the least of STROKE_RISES_M from
   * which the table says it flies, and its speed is read again for that height. A table that cannot say: as before.
   */
  const STROKE_RISES_M = [0.01, 0.02, 0.03, 0.04, 0.06];
  const strokeFlies = (world: Readonly<World>, id: string, at: Vec3, u: Vec3, v: number, rise: number): boolean => {
    if (!port.letGoAhead) return true;
    const far = (STROKE.ticks * v) / hz;
    const r = port.letGoAhead(world, id, [at[0] + u[0] * far, at[1] + rise, at[2] + u[2] * far], [u[0] * v, (rise * hz) / STROKE.ticks, u[2] * v]);
    return r === null || r.flew;
  };
  /**
   * THE STROKE'S LINE KEEPS CLEAR (the lead's B1455, 3 d). MEASURED before this, real table, seed 2, the bound on, the
   * keys in the left hand sent to (0.44, 0): the hand waited with its wrist at (0.102, 1.026, 0.409), 0.2 m from the
   * resting right wrist at (0.140, 0.863, 0.520) and 0.29 m over the felt, made the stroke from there, and the keys
   * were let go at (0.235, 0.985, 0.216) with their speed across turned back (-0.757 m/s for the stroke's +1.431);
   * the whiskey bottle stood at (0.328, 0.199), 0.092 m across and 0.28 m tall, and the keys lay 499.0 mm from the
   * pointer's place. So the place on the bound the thing is let go from is turned about the upright through the
   * shoulder, by the least of STROKE_TURNS_DEG, until the wrist's way through the longest stroke stays APART_M from
   * the other wrist and the thing's way from there to the pointer's place passes no thing that stands taller than a
   * stroke rises. No turn is clear: straight out, as before.
   */
  const STROKE_TURNS_DEG = [0, 7.5, -7.5, 15, -15, 22.5, -22.5, 30, -30, 37.5, -37.5, 45, -45, 52.5, -52.5, 60, -60];
  /** A thing whose top is higher over the felt than this is not ridden over by a stroke (the most of STROKE_RISES_M and a hand's breadth of the thing). */
  const STROKE_OVER_M = 0.07;
  /** The last of the thing's way, before the pointer's place, in which a thing that stands is not counted as standing in the way, metres. */
  const STROKE_END_M = 0.12;
  const turnedEdge = (side: HandSide, edge: Vec3, deg: number): Vec3 => {
    if (deg === 0) return edge;
    const S = shoulderNow(side, c);
    const co = Math.cos((deg * Math.PI) / 180);
    const si = Math.sin((deg * Math.PI) / 180);
    const x = edge[0] - S[0];
    const z = edge[2] - S[2];
    return [S[0] + x * co + z * si, edge[1], S[2] - x * si + z * co];
  };
  /** How near the point `q` comes to the line from `a` to `b`, metres (`flat`: across the felt only). */
  const nearLine = (q: Vec3, a: Vec3, b: Vec3, flat = false): number => {
    const d: Vec3 = [b[0] - a[0], flat ? 0 : b[1] - a[1], b[2] - a[2]];
    const w: Vec3 = [q[0] - a[0], flat ? 0 : q[1] - a[1], q[2] - a[2]];
    const ll = dot(d, d);
    const t = ll > 1e-12 ? clamp01(dot(w, d) / ll) : 0;
    return len(sub(w, scale(d, t)));
  };
  const lineClear = (world: Readonly<World>, side: HandSide, sent: ThingShape, wrist: Vec3, otherWrist: Vec3, edge: Vec3, a: Vec3, turned: boolean, speed: number): boolean => {
    const at: Vec3 = [sent.p[0] + edge[0] - wrist[0], sent.p[1], sent.p[2] + edge[2] - wrist[2]];
    const De = Math.hypot(a[0] - at[0], a[2] - at[2]);
    if (De < 1e-6) return true;
    const along: Vec3 = [(a[0] - at[0]) / De, 0, (a[2] - at[2]) / De];
    const back = (((STROKE.ticks + 1) * speed) / hz) * 1.05 + 0.004;
    const from = add(edge, scale(along, -back));
    // a turned line is one the longest stroke has its room on inside the bound (straight out, the waiting place is
    // taken back along the line until it has: below)
    // and its wrist stays over the table
    const rim = c.seat.tableDiameterM / 2 - 0.03;
    if (turned && (dist(from, shoulderNow(side, c)) > strokeReach(sent) || roomTo(side, from, along, sent) < back - 0.005 || Math.hypot(from[0], from[2]) > rim || Math.hypot(edge[0], edge[2]) > rim)) return false;
    if (nearLine(otherWrist, from, edge) < APART_M + 0.005) return false;
    const half = sent.halfLength !== undefined ? Math.hypot(sent.radius, sent.halfLength) : sent.radius;
    const thingFrom: Vec3 = [at[0] - along[0] * back, at[1], at[2] - along[2] * back];
    // (a thing that stands at the pointer's place itself is where the thing is sent: it is the way's end, not in it)
    const short = Math.min(De, STROKE_END_M);
    const upTo: Vec3 = [a[0] - along[0] * short, a[1], a[2] - along[2] * short];
    for (const shape of everything(world)) {
      if (shape.id === sent.id || shape.where !== "table" || !standsTall(shape) || shape.p[1] + shape.halfHeight - feltY <= STROKE_OVER_M) continue;
      if (nearLine(shape.p, thingFrom, upTo, true) < shape.radius + half + 0.005) return false;
    }
    return true;
  };
  /** The place on the bound the stroke lets go from: straight out toward the pointer's place, or turned until its line is clear (above). */
  const letGoEdge = (world: Readonly<World>, side: HandSide, h: Hand, sent: ThingShape, otherWrist: Vec3, edge: Vec3, a: Vec3): Vec3 => {
    // The stroke is taken as long as its speed was last read to make it, and a tenth more; on the first tick, the
    // speed not read yet, the line is straight out. Straight out goes before the turn it has, and the turn it has
    // before any other, so the waiting place does not go from side to side.
    if (h.sendAbout === null) return edge;
    const speed = Math.min(STROKE.mostSpeed, h.sendAbout * 1.1);
    if (h.sendTurn !== 0 && lineClear(world, side, sent, h.p, otherWrist, edge, a, false, speed)) {
      h.sendTurn = 0;
      return edge;
    }
    const kept = turnedEdge(side, edge, h.sendTurn);
    if (lineClear(world, side, sent, h.p, otherWrist, kept, a, h.sendTurn !== 0, speed)) return kept;
    for (const deg of STROKE_TURNS_DEG) {
      const e = turnedEdge(side, edge, deg);
      if (!lineClear(world, side, sent, h.p, otherWrist, e, a, deg !== 0, speed)) continue;
      h.sendTurn = deg;
      return e;
    }
    h.sendTurn = 0;
    return edge;
  };
  /** How far across the felt from the place `D` metres along `u` the thing would lie, let go after a stroke of speed `v` that rises `rise`, metres. */
  const STROKE_OFF_M = 0.01;
  const offPlace = (world: Readonly<World>, id: string, at: Vec3, u: Vec3, D: number, v: number, rise: number): number => {
    const far = (STROKE.ticks * v) / hz;
    const r = port.restOf!(world, id, [at[0] + u[0] * far, at[1] + rise, at[2] + u[2] * far], [u[0] * v, (rise * hz) / STROKE.ticks, u[2] * v]);
    return r ? Math.hypot(r[0] - at[0] - u[0] * D, r[2] - at[2] - u[2] * D) : 0;
  };
  /**
   * The stroke's speed for a place `D` metres along `u`: THE LEAST speed by which the table's own play brings the
   * thing there. MEASURED before this, on a merge with the table's let-go (next14 + 3b5b7123), seed 2, the keys in the
   * left hand: a faster stroke does not always carry farther there. Sent to (0.3, -0.33), 95 mm from a man's glass,
   * the keys at 2.5 m/s were read to lie 13 mm short of the place and at 2.6 m/s 236 mm short (they come off the
   * glass); the most speed was read short, taken, and they lay 87.0 mm short. Sent to (0.2, -0.2) the halving ended
   * in a speed past the first such fall (2.32 m/s), the hand had room for 1.94 m/s only, and they lay 93.5 mm past.
   * So the speeds are read upward in steps of STROKE_STEP and the halving is done in the first step that reaches;
   * where none reaches, the speed that comes nearest from short.
   */
  const STROKE_STEP = 0.125;
  const strokeSpeed = (world: Readonly<World>, id: string, at: Vec3, u: Vec3, D: number, rise = 0): number => {
    // (the stroke's whole step, its rise in it, is no longer than the most allows)
    const most = Math.sqrt(Math.max(0, STROKE.mostSpeed ** 2 - ((rise * hz) / STROKE.ticks) ** 2));
    let lo = 0;
    let hi = -1;
    let best = most;
    let bestD = -Infinity;
    for (let v = STROKE_STEP; ; v += STROKE_STEP) {
      const at_ = Math.min(v, most);
      const d = restBy(world, id, at, u, at_, STROKE.ticks, rise);
      if (d >= D) {
        hi = at_;
        break;
      }
      if (d >= bestD) {
        bestD = d;
        best = at_;
      }
      lo = at_;
      if (at_ >= most) break;
    }
    if (hi < 0) return best;
    for (let i = 0; i < 13; i++) {
      const mid = (lo + hi) / 2;
      if (restBy(world, id, at, u, mid, STROKE.ticks, rise) < D) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  };
  /** The same speed, near enough to say when the stroke must begin: from the thing's ways at its height along this line (h.ways). */
  const strokeSpeedAbout = (world: Readonly<World>, h: Hand, id: string, at: Vec3, u: Vec3, D: number, fromThere = false): number => {
    // read again when the thing is at another height or the line turns: a card let go higher goes farther
    // (and, read for the let-go's own place, when that place has moved 5 mm)
    const same = h.ways && h.ways.id === id && Math.abs(h.ways.y - at[1]) < 0.002 && h.ways.u[0] * u[0] + h.ways.u[2] * u[2] > 0.995 && (!fromThere || (h.ways.at !== undefined && Math.hypot(h.ways.at[0] - at[0], h.ways.at[2] - at[2]) < 0.005));
    if (!same) h.ways = { id, y: at[1], u, at: fromThere ? at : undefined, ds: STROKE.speeds.map((v) => tidy(restBy(world, id, at, u, v, 0))) };
    // read for the let-go's own place the thing goes on from there; else the stroke's own length comes first
    const far = (i: number) => h.ways!.ds[i] + (fromThere ? 0 : (STROKE.ticks * STROKE.speeds[i]) / hz);
    for (let i = 1; i < STROKE.speeds.length; i++) {
      if (far(i) >= D) {
        const share = far(i) > far(i - 1) ? clamp01((D - far(i - 1)) / (far(i) - far(i - 1))) : 1;
        return lerp(STROKE.speeds[i - 1], STROKE.speeds[i], share);
      }
    }
    return STROKE.mostSpeed;
  };
  /** One tick of the stroke: the wrist goes on by its step; on the tick after the last, the thing is let go. */
  const strokeOn = (world: Readonly<World>, side: HandSide, h: Hand) => {
    const k = h.stroke!;
    // a throw's step that would take the wrist off the arm (he sat back in the middle of it) is not taken: it is let go here
    const off = k.thrown === true && dist(add(h.p, k.step), shoulderNow(side, c)) > ARM_FULL_M;
    if (!off) h.p = tidy3(add(h.p, k.step));
    if (k.left > 0 && !off) {
      k.left--;
      return;
    }
    const laidCard = !k.thrown && h.sendTo && desktopCard(held(world, h)) ? h.holds : null;
    h.holds = null;
    h.mode = "free";
    h.lift = 0;
    h.turn = 0;
    h.pinch = 0;
    h.curl = CURLS.open;
    // A throw or a keys wager already has its velocity. Following the
    // parked pointer with the empty hand would stretch it past the arm.
    h.follow = k.thrown || k.keys || (h.sendTo && (h.stackPress || !BOUND.on)) ? 0 : ticks(FOLLOW_S);
    h.stroke = null;
    // the place the hand names for the thing it lets go this tick (takesPlace, above)
    h.named = takesPlace() && h.sendTo ? [h.sendTo[0], h.sendTo[2]] : null;
    h.sendTo = null;
    delete h.strokeFloor;
    h.sendTurn = 0;
    h.sendAbout = null;
    h.ways = null;
    if (laidCard) {
      // The empty hand coasts to a stop at the end of a slide. Bleed
      // the stroke speed off over its own length of time, then open,
      // lift and retreat. A new press can retask the hand throughout.
      const coast = onArm(side, add(h.p, scale(k.step, STROKE.ticks / 2)));
      // The card is already on its way. Stop the empty palm here rather
      // than follow through into a roll or drink. Keep the opening and
      // lift beats, so a second press still retasks the same hand.
      const end = flatOn(standsOn(world, laidCard), h, { p: coast, q: h.q }, 0, 0).hit ? h.p : coast;
      const open = { p: end, q: h.q, pinch: 0, curl: CURLS.open };
      // The right picker rolls out around the near edge of the layered
      // fan. Lift those knuckles clear and return towards reading height.
      // The unrolled left picker can go straight back to the pointer.
      const holder = s[other(side)];
      const reading = side === "right" && holder.mode === "latched" && TURNS[holder.turn] === "you" && held(world, holder)?.kind === "fan";
      const up = { ...open, p: onArm(side, add(end, [0, PUT_UP_M + (reading ? 0.01 : 0), 0])) };
      const back = { ...open, p: onArm(side, add(up.p, reading ? [0, PUT_UP_M, 0.08] : [0, 0, 0.03])) };
      play(h, [
        { bare: true, to: open, ticks: STROKE.ticks, ease: "out" },
        { bare: true, to: open, ticks: ticks(0.1) },
        { bare: true, to: up, ticks: ticks(0.12) },
        { bare: true, to: back, ticks: reading ? reachTicks(up.p, back.p) : ticks(0.08), lift: 0.006, then: "free", putDownEnd: laidCard },
      ]);
    }
  };
  /** The pose in which a hand at rest lays his fan with the cards' middle over his row's own middle; null for any other thing. */
  const fanOverRow = (world: Readonly<World>, side: HandSide, h: Hand): HandPose | null => {
    if (held(world, h)?.kind !== "fan") return null;
    const row = port.rowOfFan?.(world);
    if (!row) return null;
    // the cards' middle in the wrist's frame, as the hand has them now
    const now = world.hands[side].wrist;
    const inHand = rot(qConj(now.q), sub(row.mid, now.p));
    // PAST HIS LINE THE FAN IS LAID WHERE HE LETS IT GO: his fold, a move of the game (MEASURED without this:
    // tests/hands.playthrough.test.ts 4 of 6, the fold at (0, 0.06) laid back in his row)
    const plain = carry(world, side, h, true);
    if (!plain) return null;
    const lets = add(plain.p, rot(plain.q, inHand));
    if (row.past(lets[0], lets[2])) return null;
    let at: Vec3 = [row.own[0], feltY, row.own[1]];
    let pose = carry(world, side, h, true, at);
    for (let i = 0; pose && i < 4; i++) {
      const mid = add(pose.p, rot(pose.q, inHand));
      at = [at[0] + row.own[0] - mid[0], feltY, at[2] + row.own[1] - mid[2]];
      pose = carry(world, side, h, true, at);
    }
    return pose;
  };
  /**
   * THE HAND ASKS THE TABLE WHERE THE THING MAY LIE, AND LAYS IT THERE (the lead's B1545, 3: "A thing laid down where
   * another stands is laid at the nearest free place beside it, and the standing thing moves 0 mm"; the line agreed
   * with the table's builder: the hand asks at release and lays the thing at the answer, the table says where a
   * thing may lie and that it stays there). MEASURED before this, tests/hands.mouse-freeplace.test.ts, the bound
   * on, the left hand: a stack laid at (0.2, 0.3), 47 mm from his glass's axis, moved the glass 7.00 mm, and a stack
   * laid at (0.3, 0.2), 28 mm from the whiskey bottle's axis, moved the bottle 6.0 mm. The laid pose is moved across
   * the felt, turned as it is, until the thing's middle is over the table's answer; the line of release takes the
   * hand there at its own speed. Null: the table cannot say, has no place, or the place asked is free; a fan is laid
   * in his row (fanOverRow).
   */
  /** A thing let go this near the place it was taken from, across the felt, is let go over its own place, metres. */
  const OWN_PLACE_M = 0.05;
  /**
   * ONE CALL OF THE TABLE'S FREE PLACE A TICK (the lead's B1849, 3: "2.0 ms binds EACH CALL ... The hands' builder
   * brings the hand to ONE such call a tick (tick 3796 makes two)"). MEASURED before this, a scratch merge with the
   * table's 0e33b7f5: a stack or the keys let go over a place past the bound made two calls on the tick of the
   * button's up, the laying's here and the last stroke's in release, both for the same thing and the same place
   * (the thing's middle with the hand over the pointer's place, and the pointer's place). What the laying asked
   * and was answered is kept to the end of the release that asked, and the last stroke takes that answer.
   */
  let askedNow: { id: string; at: [number, number]; gave: [number, number] | null } | null = null;
  // Ordinary releases and the offered ring share the same single nearest-place
  // search. Keep even a null answer so a last stroke cannot repeat the search.
  const laidAtFree = (world: Readonly<World>, shape: ThingShape, at: [number, number]): [number, number] | null => {
    if (!port.freePlace || shape.kind === "fan") return null;
    // A served release that cannot name the answer falls back to laying
    // at the same request. Keep even a null reply until this release ends.
    if (askedNow && askedNow.id === shape.id && askedNow.at[0] === at[0] && askedNow.at[1] === at[1]) return askedNow.gave;
    const free = port.freePlace(world, shape.id, at);
    askedNow = { id: shape.id, at, gave: free };
    return free;
  };
  const layPoseAtFree = (world: Readonly<World>, side: HandSide, h: Hand, servedAt: Vec3 | null): (HandPose & { rollLean?: Vec3 }) | null => {
    if (!port.freePlace) return null;
    const shape = held(world, h);
    if (!shape || shape.kind === "fan") return null;
    // (the ranking card is not asked for: its way is home, B1295, 3. MEASURED with it asked, the table of 5014ca3f:
    // taken at its own place (0, 0.17) and let go there, the table answered (0.1135, 0.0496), 165.0 mm off; it lay
    // at (0.21, 0.07), 232.6 mm from where it had lain, and with the bound's flag off the wrist went 0.8184 m from
    // its shoulder to lay it.)
    if (shape.kind === "ranking_card") return null;
    const plain = carry(world, side, h, true);
    if (!plain) return null;
    // where the thing's middle is in the wrist's frame, as the hand has it now
    const now = world.hands[side].wrist;
    const inHand = rot(qConj(now.q), sub(shape.p, now.p));
    // (a thing held level lies lower in the hand as it is laid than as it is carried: the table is asked for the place
    // the thing is over now, and the hand is put where the thing as it will lie is over the answer (grips.ts, carriedAt).
    // MEASURED with the hand put by the place it is carried at: a stack laid by his glass lay 3.09 mm from the table's
    // answer, where the bar is 1. MEASURED with the table asked for the place it will lie at, or with a place the
    // table answers as asked laid anew: the ante's stack of tests/hands.mouse-reach-two went into the pot 34 mm from
    // where it goes now and a level higher, and the card's row after it went red.)
    const laid = (isFlatCore(shape) ? gripFor(side, shape).takeAt : undefined) ?? inHand;
    const lets = add(plain.p, rot(plain.q, inHand));
    // (nor the house card or his roll over the place it was taken from: it lay there. The table's builder, Dec 6, on
    // his call of 5014ca3f and 01f7a29e: these asked over their own places are answered elsewhere, a fault of the
    // call he mends; "until then do not ask for those three over their own places". MEASURED, the table of 01f7a29e:
    // the house card held over its own place (0.055, 0.29) was answered (0.1885, 0.0523), 272 mm off, and with the
    // bound's flag off the wrist went 0.7641 m from its shoulder; his roll, held 39.4 mm from where it had lain, was
    // answered 32 mm off.)
    if ((shape.kind === "house_card" || shape.kind === "roll") && h.tookAt && Math.hypot(lets[0] - h.tookAt[0], lets[2] - h.tookAt[2]) < OWN_PLACE_M) return null;
    // The same ray can hit a different gap at the bottom of an award.
    // A roll is an obstacle, not a surface to build on. If the carried
    // band catches its near edge but the felt ray clears it, ask for room
    // on the approach side instead of reaching through the roll. When
    // both hit it keep the felt request: raising it can cover the next ten.
    const origin = stationaryCash(h, shape);
    let ask = servedAt ?? origin ?? lets;
    // A flat stack shifts slightly when the fingers lower it. Do not let
    // that offset choose a different side of the line from the drag.
    if (!origin && !servedAt && desktopStack(shape) && h.stackEye && h.cashMove !== undefined &&
        h.turn === 0 && h.lift <= 1e-6 && h.sendTo == null) {
      const felt = aim(feltY, h.stackEye), r = port.layout(world).lineRadius;
      if (pastHisLine(r, lets[0], lets[2]) !== pastHisLine(r, felt[0], felt[2])) ask = felt;
    }
    const hover = parkedBand(h, shape);
    if (hover) {
      const layout = port.layout(world);
      const local = world.hands.more[side].thingInHand?.q ?? qMul(qConj(now.q), shape.q);
      const turn = qMul(plain.q, local);
      // A low bundle dragged across the body is seen from the extended
      // shoulder. On that oblique ray, use the same carry plane even over
      // bare felt: the offset of the high pinch can name a different gap.
      const fromAbove = desktopStack(shape) && h.stackEye && h.tookAt &&
        (aboveMoney(world, h, shape, hover, turn) ||
         (h.tookAt[1] <= feltY + shape.halfHeight + OVER_MONEY_M && h.tookAt[0] * hover[0] < 0));
      if ([lets, aim(feltY, h.stackEye), hover].every(p => !pastHisLine(layout.lineRadius, p[0], p[2]) &&
          Math.hypot(p[0], p[2]) < (layout.feltRadius ?? layout.tableRadius)) &&
          (fromAbove || everything(world).some(o => o.id !== shape.id && o.owner === "You" && o.where === "table" &&
            (o.kind === "stack" ? cashOver(shape, hover, turn, o) || cashOver(shape, lets, turn, o) :
              o.kind === "roll" && cashOver(shape, hover, turn, o) && !cashOver(shape, lets, turn, o)))) &&
          clearOfStanding(world, shape, lets, feltY) === lets &&
          clearOfStanding(world, shape, hover, feltY) === hover) ask = hover;
    }
    const free = laidAtFree(world, shape, [ask[0], ask[2]]);
    // Even a matching answer at the top of a pile needs the laid grip,
    // not the offset of a stack still pinched for travel.
    if (!free || (!origin && Math.hypot(free[0] - lets[0], free[1] - lets[2]) < 1e-4)) return null;
    // The pose is read anew for the free place, as for a pointer that stood there (its height too: MEASURED with
    // the pose only moved across, the table of 5014ca3f, the keys laid at (0.3, 0.2), 28 mm from the whiskey
    // bottle's axis: the pose there is one that hovers over the bottle, the keys were let go 54 mm over the felt
    // and 28.6 mm from the answer, and the table took them home, 627.1 mm from it).
    let at: Vec3 = [free[0], feltY, free[1]];
    if (shape.kind === "boombox" && h.tookAt && h.turn === 0) {
      const p = wristFor(now.q, inHand, [free[0], feltY + shape.halfHeight + 0.002, free[1]]);
      if (dist(p, shoulderNow(side, c)) <= BOUND_FULL_M) return { ...plain, p, q: now.q };
    }
    let pose = carry(world, side, h, true, at);
    for (let i = 0; pose && i < 4; i++) {
      const mid = add(pose.p, rot(pose.q, laid));
      at = [at[0] + free[0] - mid[0], feltY, at[2] + free[1] - mid[2]];
      pose = carry(world, side, h, true, at);
    }
    const local = world.hands.more[side].thingInHand;
    // The free place was tested with the opener as it is in the hand.
    // Facing the wrist toward the *new* place swings the handle across
    // the gap and can put the opening index finger on the house card.
    // Translate the settled grip instead, at the ordinary laying height.
    if (pose && shape.kind === "bottle_opener" && h.turn === 0 && !h.sendTo &&
        world.hands[side].holds === shape.id && world.hands[side].gripBlend === 1) {
      const p = wristFor(now.q, inHand, [free[0], feltY + shape.halfHeight + 0.002, free[1]]);
      return { ...pose, p, q: now.q };
    }
    if (pose && local && desktopStack(shape) && h.turn === 0 && h.lift <= 1e-6 &&
        !pastHisLine(port.layout(world).lineRadius, free[0], free[1])) {
      // freePlace searched at the carried yaw. Turning the wrist to face
      // the new spot can put the long end through a glass on the way down.
      const flat = levelBand(pose, laid);
      const mid = add(flat.p, rot(flat.q, laid));
      const turn = qMul(flat.q, local.q);
      const glasses = stoodBy(world, shape, feltY).filter(o => o.kind === "glass");
      if (glasses.some(o => bandAtGlass(shape, mid, turn, o, OVER_MONEY_WAY_M))) {
        const angle = turnOff(yawAbout(shape.q), yawAbout(turn));
        const aligned = turnAtGrip(side, flat, laid, mid, angle - Math.round(angle / Math.PI) * Math.PI);
        if (!glasses.some(o => bandAtGlass(shape, mid, qMul(aligned.q, local.q), o, OVER_MONEY_WAY_M))) pose = aligned;
      }
    }
    // Align the roll's end to the band. Leave the height of the band
    // plus the usual clearance for the first diagonal step back: the
    // return crosses the edge before it has lifted clear of the felt.
    if (pose && local && h.stackEye && h.tookAt && shape.kind === "roll" && shape.rollHalf && shape.owner === "You" &&
        !BOUND.on && HOVER.onArm && h.turn === 0 && world.hands[side].gripBlend === 1) {
      const layout = port.layout(world), over = (a: Vec3) => pastHisLine(layout.lineRadius, a[0], a[2]);
      const goal = add(pose.p, rot(pose.q, local.p));
      const old = add(onArm(side, pose.p), rot(pose.q, local.p));
      // A settled drag can finish before the shoulder has caught up. Keep
      // the table's free spot, not the clamped spot (often the house card).
      // Only finish a drag on the side the player actually pointed at.
      const pointedAt = aim(feltY, h.stackEye);
      if (!origin && h.cashMove !== undefined && h.lift <= 1e-6 && s.moved !== undefined &&
          s.tick - s.moved >= ticks(FOLLOW_S) && !over(old) && over(goal) === over(pointedAt) &&
          Math.hypot(pointedAt[0], pointedAt[2]) < (layout.feltRadius ?? layout.tableRadius) &&
          dist(pose.p, shoulderNow(side, c)) > ARM_FULL_M - 5e-7) {
        const rollLean = wagerLean(side, pose.p);
        const shoulder = add(shoulderOf(side, c), rollLean);
        if (dist(pose.p, shoulder) <= ARM_FULL_M - 1e-6 &&
            dist(add(pose.p, [0, PUT_UP_M + 0.006, 0]), shoulder) <= ARM_FULL_M - 1e-6 &&
            headClear(world, add(seatHead, rollLean))) return { ...pose, rollLean };
      }
      const turn = qMul(pose.q, local.q), band = outlineOf(old, turn, shape);
      const others = everything(world).filter(o => o.id !== shape.id && o.where === "table" && isCash(o));
      if (over(goal) && over(old) && over(aim(feltY, h.stackEye))) for (const o of others) {
        if (o.kind !== "stack" || !o.flatHalf) continue;
        const edge = outlineOf(o.p, o.q, o);
        if (!outlinesMeet(band, edge, 0) || dist(old, o.p) <= o.radius) continue;
        const angle = turnOff(yawAbout(o.q), yawAbout(turn));
        if (Math.abs(angle) > Math.PI / 4) continue;
        const q = qMul(qAxis([0, 1, 0], angle), pose.q), offset = rot(q, local.p);
        const normal: Vec3 = [edge.x[0], 0, edge.x[1]], across: Vec3 = [edge.z[0], 0, edge.z[1]];
        const end = shape.rollHalf[0], gap = edge.half[0] + end + 2 * o.halfHeight + HELD_CLEAR_M;
        const depth = dot(o.p, normal) + Math.sign(dot(sub(goal, o.p), normal)) * gap;
        const room = (layout.lineRadius - 0.0005) ** 2 - depth ** 2;
        if (room < 0) continue;
        const t = clamp(dot(goal, across), -Math.sqrt(room), Math.sqrt(room));
        // The fist opens beside a band. Keep the bottom of the roll
        // level with that lip while still held, rather than letting the
        // last fingers cross it. A tall pile is not a high drop target.
        const lip = Math.min(o.p[1] + o.halfHeight, feltY + 2 * o.halfHeight);
        const y = Math.max(goal[1], lip + shape.halfHeight);
        const at = add(add(scale(across, t), scale(normal, depth)), [0, y, 0]);
        const p = sub(at, offset), seat = outlineOf(at, qMul(q, local.q), shape);
        if (!over(at) || dist(at, old) > band.far || dist(at, goal) > shape.radius ||
            clearOfStanding(world, shape, at, feltY) !== at || others.some(b => outlinesMeet(seat, outlineOf(b.p, b.q, b), 0))) continue;
        // Short standing dice are below hover height, not below a roll
        // on the felt. Bound both their corners and the table's fall disc.
        if (everything(world).some(b => b.kind === "die" && b.where === "table" &&
            Math.hypot(at[0] - b.p[0], at[2] - b.p[2]) < end + Math.SQRT2 * b.radius + 2 * HELD_CLEAR_M)) continue;
        // Stop at the first point of the wager lean where both endpoints
        // of the vertical hand motion fit. Never extend the actual arm.
        const high = add(p, [0, PUT_UP_M + 0.006, 0]), limit = ARM_FULL_M - 1e-6;
        const fits = (by: Vec3) => {
          const shoulder = add(shoulderOf(side, c), by);
          return dist(p, shoulder) <= limit && dist(high, shoulder) <= limit;
        };
        if (fits(s.lean)) return { ...pose, p, q };
        const to = [wagerLean(side, plain.p), wagerLean(side, p)].find(fits);
        if (!to) continue;
        const dir = norm(sub(to, s.lean));
        const enter = (wrist: Vec3) => {
          const d = sub(wrist, shoulderNow(side, c)), a = dot(d, dir);
          return a - Math.sqrt(Math.max(0, limit * limit - dot(d, d) + a * a));
        };
        const by = Math.max(0, enter(p), enter(high));
        if (by > (LEAN.mPerSecond / hz - Math.sqrt(3) * 0.5e-7) * reachTicks(h.p, [p[0], h.p[1], p[2]])) continue;
        const rollLean = add(s.lean, scale(dir, by));
        if (headClear(world, add(seatHead, rollLean))) return { ...pose, p, q, rollLean };
      }
    }
    return pose;
  };
  /**
   * A THING TAKEN FROM THE FLOOR GOES BACK TO THE FLOOR (the boombox; the lead's B8530: "Bring boombox within reach
   * and sight by the seat without teleporting ... Keep all actual reach bars"). The table serves what has no clear
   * place on the felt by the floor, beside his chair (src/scenes/table/landing.ts): the look's own limits bring it
   * into the picture, E leans him to it, a press takes it and T works it (grips.ts, WORKED_KINDS). MEASURED before
   * this (night.later, seed 1987, the mouse alone): let go, the hand asked the table for a free place on the felt
   * for it, was given the middle of the felt, and carried it there with its wrist 1.128 m from the leaned shoulder,
   * where the arm is 0.56 m.
   * Now a served thing that was taken from under the felt's height is put back where it was taken: the hand as it
   * holds it, moved by the way from the thing's middle now to the place it lay, across first and then down; where
   * the arm does not reach that (he has sat back), as far toward it as the arm goes, and the thing is let go there
   * and falls the rest by the table's own fall. It is laid on the felt as any thing only where the pointer is over
   * the felt and the place the table gives is within the arm.
   */
  const backToFloor = (world: Readonly<World>, side: HandSide, h: Hand, onFelt: HandPose, checking?: Vec3, whatever = false): HandPose | null => {
    if (!HOVER.onArm || h.holds === null || !h.holds.startsWith(SERVED.id) || h.tookAt === null) return null;
    const layout = port.layout(world);
    if (!(h.tookAt[1] < layout.feltY - FLOOR_UNDER_M)) return null;
    const shape = held(world, h);
    if (!shape) return null;
    const a = aim();
    if (!checking && !whatever && Math.hypot(a[0], a[2]) <= (layout.feltRadius ?? layout.tableRadius) && dist(onFelt.p, shoulderNow(side, c)) <= ARM_FULL_M) return null;
    if (shape.kind === "boombox") {
      // Reach down above the actual floor place, not straight below the shoulder.
      let place = checking ?? h.tookAt;
      let around: readonly Upright[] = port.furniture?.(world) ?? [];
      if (shape.boxHalf) {
        const half = shape.boxHalf;
        const occupied: Upright[] = [];
        const outlines: (ReturnType<typeof boxOver> | null)[] = [];
        for (const o of everything(world)) {
          if (o.id === shape.id || o.p[1] - o.halfHeight >= feltY || o.where === "hand") continue;
          const span = o.boxHalf ? Math.hypot(o.boxHalf[0],o.boxHalf[2]) : o.radius;
          occupied.push({name:o.id, x0:o.p[0]-span, x1:o.p[0]+span, z0:o.p[2]-span, z1:o.p[2]+span, top:o.p[1]+o.halfHeight});
          outlines.push(o.boxHalf ? boxOver(o.p, o.q, o.boxHalf) : null);
        }
        // THE PLACE IT LAY IS ASKED AGAINST A BOX'S OWN OUTLINE AS IT IS TURNED, not the square about its longest
        // reach: the table places an order clear of the outline the lifted box lay in (LANDING.clearM), and the
        // square of a box lying beside it reaches into that. MEASURED (the compact box at (0.352, 0.860) lying along
        // z, the fourth order placed at (0.340, 0.720) along x, 30 mm between their outlines): the square reached
        // 10.6 mm past the lying box's end, the place read taken, and the box was brought back 165.2 mm off it.
        const atPlace = (centre: Vec3, q: Quat): number[] => {
          const rough = inSolids(occupied, centre, q, half), box = boxOver(centre, q, half);
          return rough.map((deep, j) => {
            const o = outlines[j];
            if (!o || deep <= 0) return deep;
            let least = deep;
            for (const [ax, az] of box.axes.concat(o.axes)) {
              let b0 = Infinity, b1 = -Infinity, o0 = Infinity, o1 = -Infinity;
              for (const [x, z] of box.flat) { const t = x * ax + z * az; b0 = Math.min(b0, t); b1 = Math.max(b1, t); }
              for (const [x, z] of o.flat) { const t = x * ax + z * az; o0 = Math.min(o0, t); o1 = Math.max(o1, t); }
              const over = Math.min(b1, o1 + LIFT_CLEAR_M) - Math.max(b0, o0 - LIFT_CLEAR_M);
              if (over <= 0) return 0;
              least = Math.min(least, over);
            }
            return least;
          });
        };
        // A further delivery can occupy the old place. Stay beside the
        // same chair, on the same side, with a clear column to the floor.
        // The place it lay is asked in the turn it lay in (the turn it is brought back in, below), not in the turn of the
        // hand this tick: on the way back the box is turning, and half turned it would read a neighbour the table had
        // placed clear of where it lay (MEASURED, the compact box, the fourth order made while it was held: the way
        // back was sent 165.2 mm off its place on a tick of the turn).
        const lies = h.tookTurn !== null && Math.hypot(place[0] - h.tookAt[0], place[2] - h.tookAt[2]) < 1e-3 ? turnOff(h.tookTurn, yawAbout(shape.q)) : 0;
        const blocks = atPlace(place, lies !== 0 ? qMul(qAxis([0, 1, 0], lies), shape.q) : shape.q);
        if (checking && !blocks.some(d=>d>0)) return null;
        const span = Math.hypot(half[0],half[2]);
        const solids = occupied.concat(port.furniture?.(world) ?? []);
        around = solids;
        for (let j=0; j<blocks.length; j++) {
          if (!blocks[j]) continue;
          const o = occupied[j]!;
          for (const z of [Math.max(o.z1,place[2]+span)+span+2*LIFT_CLEAR_M,Math.min(o.z0,place[2]-span)-span-2*LIFT_CLEAR_M]) {
            const p:Vec3 = [place[0],place[1],z];
            if (Math.hypot(p[0],p[2]) < layout.tableRadius + span + LIFT_CLEAR_M ||
                inSolids(solids,p,shape.q,half).some(d=>d>0)) continue;
            const wrist = add(h.p,sub(p,shape.p));
            const S = shoulderNow(side,c);
            if (Math.hypot(wrist[0]-S[0],wrist[2]-S[2]) >= ARM_FULL_M) continue;
            place = p;
            break;
          }
          if (place !== (checking ?? h.tookAt)) break;
        }
      }
      if (checking && place === checking) return null;
      const S = shoulderNow(side,c);
      // Keep the place within the seated arm when sitting back. While
      // leaning to the floor, use the actual shoulder to lay it there.
      const seat = s.leanTo ? S : shoulderOf(side,c);
      // BACK IN THE TURN IT LAY IN (the lead's B10752). MEASURED before this, the stock boombox, night.later, seed
      // 1987: a box a throw had left at (0.140, 0.739) turned 75.75 degrees was lifted again and brought back to the
      // same point as the wrist then held it, 70.89 degrees; its outline reached 16 mm farther and stood 2.4 mm in
      // the order the table had placed 13 mm clear of where it lay. To its own place the hand now turns about the
      // upright by what the box is off the turn it lay in, about the box's middle, and the wrist goes where that
      // puts it: over the same line as before (across at its height, where the turn is made, then straight down).
      // Tried first; where the arm does not reach that wrist, as it holds it, as before. Any other place: as before.
      const off = place === h.tookAt && h.tookTurn !== null ? turnOff(h.tookTurn, yawAbout(shape.q)) : 0;
      for (const by of off !== 0 ? [off, 0] : [0]) {
        const about = by !== 0 ? qAxis([0, 1, 0], by) : null;
        const target = about ? add(place, rot(about, sub(h.p, shape.p))) : add(h.p, sub(place, shape.p));
        // The turn is made at the hand's height on the way across (putDown): asked there in eight steps. A step
        // where the turned box stands deeper in a solid than the box as it is held would, or the wrist past the arm,
        // and the turn is not made.
        if (about && shape.boxHalf) {
          let clear = true;
          for (let k = 1; k <= 8 && clear; k++) {
            const part = qAxis([0, 1, 0], (by * k) / 8);
            const mid: Vec3 = [shape.p[0] + ((place[0] - shape.p[0]) * k) / 8, shape.p[1], shape.p[2] + ((place[2] - shape.p[2]) * k) / 8];
            if (dist(add(mid, rot(part, sub(h.p, shape.p))), S) > ARM_FULL_M + 1e-9) clear = false;
            const turned = inSolids(around, mid, qMul(part, shape.q), shape.boxHalf), plain = inSolids(around, mid, shape.q, shape.boxHalf);
            if (turned.some((d, i) => d > plain[i]! + 1e-9)) clear = false;
          }
          if (!clear) continue;
        }
        const spare = (ARM_FULL_M - 1e-6) ** 2 - (target[0]-S[0])**2 - (target[2]-S[2])**2;
        const room = (ARM_FULL_M - 1e-6) ** 2 - (target[0]-seat[0])**2 - (target[2]-seat[2])**2;
        if (spare >= 0 && room >= 0) {
          const p: Vec3 = [target[0], Math.max(target[1],S[1]-Math.sqrt(spare),seat[1]-Math.sqrt(room)), target[2]];
          if (dist(p,S) <= ARM_FULL_M) return { ...onFelt, q: about ? tidyQ(qMul(about, h.q)) : h.q, p: tidy3(p) };
        }
      }
    }
    return { ...onFelt, q: h.q, p: tidy3(onArm(side, add(h.p, sub(h.tookAt, shape.p)))) };
  };
  /** How far under the felt's top a thing lay to have been taken from the floor, metres. */
  const FLOOR_UNDER_M = 0.1;
  /**
   * THE BOOMBOX IS NOT LOWERED INTO WHAT STANDS ON THE TABLE (the lead's B10765, B10793: "If it cannot be put down
   * safely, seek a clear and reachable rail spot or return it to its original place rather than putting it through
   * objects"; B10800: "recheck current overlaps, reachable arm, line and orientation on the tick of laying").
   * MEASURED before this (the stock boombox, 0.45 by 0.164 m, night.later, seed 1987): a throw left it on the rail
   * at (0.049, 0.541); taken again, held over the felt and let go at rest, the table had no free place on the felt
   * for it in its turn (freePlace: null), the hand lowered it where the pointer had it, and it lay with its outline
   * 43.4 mm in his glass, 30.7 in the bottle, 15 in the dice, 13 in the lighter; the glass was moved 31 mm.
   * So where the place the hand would lower it at is not the table's own free place and its outline there comes
   * within `clearM` of a thing of the table, it is laid aside instead, the first of these that is clear:
   *   the place it was taken from on the table, in the turn it lay in, then as the hand holds it;
   *   a place on the rail, the nearest about the table to where it is held, as the hand holds it, then lying along
   *   the rail.
   * Clear, as asked on this tick: at the place its outline `clearM` from every thing of the table whatever its
   * height; on the way (across at the hand's height turning about its own middle, then straight down: putDown) at
   * every `stepM` its outline `clearM` from every thing that stands over its underside, and the wrist within the
   * arm there and at the place. None clear: a box taken from the floor goes back to the floor (backToFloor); else
   * it is lowered as before. `seek` (release, B10811): the rail places are asked whatever the lowered place meets. A thrown box is let go before this is asked. On a table that has no freePlace call
   * (a fake) nothing is asked, and the hand goes as it went.
   */
  const ASIDE = { clearM: 0.005, stepM: 0.02, railStepRad: Math.PI / 36, railSteps: 18 } as const;
  /** Null: it is lowered as before (nothing asked, or the place is clear). Else the pose that lays it aside, or `to` null: none is clear. */
  const asideOf = (world: Readonly<World>, side: HandSide, h: Hand, shape: ThingShape, laid: HandPose, seek = false): { to: HandPose | null } | null => {
    const told = askedNow as { id: string; gave: [number, number] | null } | null;
    if (shape.kind !== "boombox" || !shape.boxHalf || !HOVER.onArm || !told || told.id !== shape.id) return null;
    if (rot(shape.q, [0, 1, 0])[1] < 0.999) return null;
    const half = shape.boxHalf;
    const own = (mid: Vec3, q: Quat) => outlineOf(mid, q, { radius: 0, flatHalf: [half[0], half[2]] });
    const stood = everything(world).filter((o) => o.id !== shape.id && o.where === "table").map((o) => ({
      top: o.p[1] + o.halfHeight,
      line: outlineOf(o.p, o.q, { radius: o.radius, flatHalf: o.flatHalf ?? (o.boxHalf ? [o.boxHalf[0], o.boxHalf[2]] : undefined), rollHalf: o.rollHalf }),
    }));
    const meets = (mid: Vec3, q: Quat, under: number): boolean => {
      const line = own(mid, q);
      return stood.some((o) => o.top > under + 1e-6 && outlinesMeet(line, o.line, ASIDE.clearM));
    };
    // where the hand would lower it (putDown: no farther out than the bound)
    const wrist = BOUND.on ? onArm(side, laid.p, BOUND_FULL_M) : laid.p;
    const turned = qMul(laid.q, qConj(h.q));
    const lowered = add(wrist, rot(turned, sub(shape.p, h.p)));
    if (!seek && told.gave && Math.hypot(lowered[0] - told.gave[0], lowered[2] - told.gave[1]) < 1e-3) return null;
    if (!seek && !meets(lowered, qMul(turned, shape.q), -Infinity)) return null;
    const S = shoulderNow(side, c);
    const full = Math.min(ARM_FULL_M, BOUND.on ? BOUND_FULL_M : Infinity) - 1e-6;
    const arm = sub(h.p, shape.p);
    const yaw = yawAbout(shape.q);
    /** The hand's pose that lays the box with its middle at `place`, turned `by` about the upright from the turn it has; null where the place or the way is not clear or past the arm. */
    const layAt = (place: Vec3, by: number): HandPose | null => {
      const about = by !== 0 ? qAxis([0, 1, 0], by) : null;
      if (meets(place, about ? qMul(about, shape.q) : shape.q, -Infinity)) return null;
      const down = add([place[0], place[1] + LIFT_CLEAR_M, place[2]], about ? rot(about, arm) : arm);
      if (!(h.p[1] > down[1] + 1e-4) || dist(down, S) > full) return null;
      const n = Math.max(8, Math.ceil(Math.hypot(place[0] - shape.p[0], place[2] - shape.p[2]) / ASIDE.stepM));
      for (let k = 1; k <= n; k++) {
        const part = about ? qAxis([0, 1, 0], (by * k) / n) : null;
        const mid: Vec3 = [shape.p[0] + ((place[0] - shape.p[0]) * k) / n, shape.p[1], shape.p[2] + ((place[2] - shape.p[2]) * k) / n];
        if (dist(add(mid, part ? rot(part, arm) : arm), S) > full) return null;
        if (meets(mid, part ? qMul(part, shape.q) : shape.q, shape.p[1] - half[1] - LIFT_CLEAR_M)) return null;
      }
      return { ...laid, p: tidy3(down), q: about ? tidyQ(qMul(about, h.q)) : h.q };
    };
    const layout = port.layout(world);
    if (h.tookAt && !(h.tookAt[1] < layout.feltY - FLOOR_UNDER_M)) {
      const off = h.tookTurn !== null ? turnOff(h.tookTurn, yaw) : 0;
      for (const by of off !== 0 ? [off, 0] : [0]) {
        const pose = layAt(h.tookAt, by);
        if (pose) return { to: pose };
      }
    }
    const feltR = layout.feltRadius ?? layout.tableRadius;
    const r = (feltR + layout.tableRadius) / 2;
    const y = layout.feltY + (layout.railRise ?? 0) + half[1];
    const from = Math.atan2(shape.p[2], shape.p[0]);
    if (layout.tableRadius > feltR) for (let k = 0; k <= 2 * ASIDE.railSteps; k++) {
      const a = from + (k % 2 === 1 ? 1 : -1) * Math.ceil(k / 2) * ASIDE.railStepRad;
      const place: Vec3 = [r * Math.cos(a), y, r * Math.sin(a)];
      // lying along the rail: its long side across the way out from the table's middle, by the shorter turn
      const along = turnOff(-a - Math.PI / 2, yaw), other = turnOff(-a + Math.PI / 2, yaw);
      for (const by of [0, Math.abs(along) <= Math.abs(other) ? along : other]) {
        const pose = layAt(place, by);
        if (pose) return { to: pose };
      }
    }
    return { to: null };
  };
  /**
   * A THROW AT A MAN (the lead's B8530: "finish firecracker throw"; B8047: the mouse does the gags the script does).
   * MEASURED before this (mouse and keys only): a cracker pulled off the string (T) and let go with the fastest
   * flick the pointer gives went 0.9 m flat and stopped on the felt 0.45 m short of Sal; the ball and a dart
   * were laid. For a reaction from a man the thing must really hit him. So: a thing that is thrown (THROWN_KINDS),
   * carried, the button let go with the pointer on a man: the hand draws back to a place ahead of its shoulder
   * and under it, then goes STROKE.ticks ticks and one at one speed along the way a thing let go there flies to
   * his chest, and lets go on the tick after, as every stroke does (the table gives a thing let go the mean of the
   * hand's last four ticks). The speed is the least that gets there and a little, never over STROKE.mostSpeed
   * (54.17 mm a tick): a man too far for that is thrown at all the same and it falls short. Nothing is put at
   * him: the thing flies by the table's own rule and hits him or does not. The stroke's whole line lies within
   * the arm. A dart or ball can also be aimed at the board or back wall (BOARD_THROW).
   */
  const THROW = { aheadM: 0.34, underM: 0.05, chestM: 0.25, more: 1.08, g: 9.81 } as const;
  // A dart or ball aimed past Sal must not snap to him just because the line comes within AIM.nearM.
  // Measure the drawn head in its own axes (a unit sphere there), and the body in room space.
  const directlyPointed = (world: Readonly<World>, d: Vec3): "Sal" | "Vince" | "Donnie" | null => {
    const solids = port.solids(world);
    for (const man of ["Sal", "Vince", "Donnie"] as const) {
      const head = port.headEggOf?.(world, man);
      if (head) {
        const local = (v: Vec3): Vec3 => {
          const p = rot(qConj(head.q), v);
          return [p[0] / head.half[0], p[1] / head.half[1], p[2] / head.half[2]];
        };
        const offset = local(sub(head.p, headAt));
        const way = norm(local(d));
        const t = dot(offset, way);
        if (t > 0 && dist(offset, scale(way, t)) <= 1) return man;
      }
      for (const b of solids) {
        if (b.kind !== "ball" || (b.name !== man + ".body" && (head || b.name !== man + ".head"))) continue;
        const t = dot(sub(b.c, headAt), d);
        if (t > 0 && dist(b.c, add(headAt, scale(d, t))) <= b.r) return man;
        // The body's hand-contact sphere tapers to a point at the neck. The table's solid is
        // full width at the shoulders. Look down the horizontal ray to avoid losing a jacket
        // near its upper edge, without capturing the open air either side of a drawn head.
        if (b.name !== man + ".body") continue;
        const along = ((b.c[0] - headAt[0]) * d[0] + (b.c[2] - headAt[2]) * d[2]) / (d[0] ** 2 + d[2] ** 2);
        if (!(along > 0)) continue;
        const at = add(headAt, scale(d, along));
        const shoulder = head ? head.p[1] - head.half[1] : b.c[1] + b.r;
        if (at[1] >= b.c[1] - b.r && at[1] <= Math.max(shoulder, b.c[1] + b.r) &&
            Math.hypot(at[0] - b.c[0], at[2] - b.c[2]) <= b.r) return man;
      }
    }
    return null;
  };
  /** The face stands in front of the plaster. Keep an exact aim on it, never clamp a miss to the rim. */
  const wallPointed = (d: Vec3): Vec3 | null => {
    if (!(d[2] < -1e-6)) return null;
    const t = (DARTBOARD_FACE.faceZ - headAt[2]) / d[2];
    if (!(t > 0)) return null;
    const at: Vec3 = [headAt[0] + d[0] * t, headAt[1] + d[1] * t, DARTBOARD_FACE.faceZ];
    if (Math.hypot(at[0] - DARTBOARD_FACE.at[0], at[1] - DARTBOARD_FACE.at[1]) <= DARTBOARD_FACE.radius) return at;
    const far = (roomShell.zBack - headAt[2]) / d[2];
    const wall = add(headAt, scale(d, far));
    if (wall[1] <= feltY || !BACK_PLASTER.some(p =>
      Math.abs(wall[0] - p.at[0]) <= p.size[0] / 2 && Math.abs(wall[1] - p.at[1]) <= p.size[1] / 2
    )) return null;
    // The opening between the walls, its jambs and the furnishings in front are not bare plaster.
    if (WALL_COVER.some(p => (boxEntry(sub(headAt, p.at), d, p.half) ?? Infinity) < far)) return null;
    return wall;
  };
  const thrownAt = (world: Readonly<World>, side: HandSide, h: Hand, shape: ThingShape): { back: HandPose; step: Vec3 } | null => {
    const aimed = shape.kind === "dart" || shape.kind === "ball";
    const d = ray();
    const man = aimed ? directlyPointed(world, d) : manPointed(world);
    if (aimed && !man) {
      const boardAt = wallPointed(d);
      if (boardAt) {
        const S = shoulderNow(side, c);
        const flatFar = Math.hypot(boardAt[0] - S[0], boardAt[2] - S[2]);
        if (!(flatFar > 1e-6)) return null;
        const u: Vec3 = [(boardAt[0] - S[0]) / flatFar, 0, (boardAt[2] - S[2]) / flatFar];
        const mid = add(S, [u[0] * BOARD_THROW.aheadM, BOARD_THROW.upM, u[2] * BOARD_THROW.aheadM]);
        const held0 = sub(shape.p, h.p);
        const substeps = c.clock.physicsSubsteps;
        const dtS = 1 / (hz * substeps);
        const keep = Math.max(0, 1 - BOARD_THROW.air * dtS);
        const solve = (from: Vec3, flatSpeed: number) => {
          const D = Math.max(1e-6, Math.hypot(boardAt[0] - from[0], boardAt[2] - from[2]));
          const M = Math.max(substeps, Math.round((D / flatSpeed) / dtS));
          const T = M * dtS;
          const sAir = BOARD_THROW.air > 0 ? (dtS * keep * (1 - keep ** M)) / (1 - keep) : T;
          const vx = (boardAt[0] - from[0]) / sAir;
          const vz = (boardAt[2] - from[2]) / sAir;
          const vy = (boardAt[1] - from[1]) / T + 0.5 * THROW.g * (M + 1) * dtS;
          const step: Vec3 = [vx / hz, vy / hz, vz / hz];
          return { step, M };
        };
        // The eye sees past a shoulder that the throwing hand may not clear. Keep the same
        // target. A slower horizontal speed gives a higher arc and a shorter wrist stroke.
        // The thing starts at the last held pose, one tick before the wrist follows through.
        const releaseOf = (step: Vec3) => add(add(mid, held0), scale(step, (STROKE.ticks - 1) / 2));
        for (const flatSpeed of [BOARD_THROW.flatSpeed, 6.5, 5.8, 5.1, 4.5]) {
          const first = solve(add(mid, held0), flatSpeed);
          const { step, M } = solve(releaseOf(first.step), flatSpeed);
          const halfStroke = scale(step, (STROKE.ticks + 1) / 2);
          const back = sub(mid, halfStroke);
          const to = add(mid, halfStroke);
          if (len(step) * hz > BOARD_THROW.maxSpeed || dist(back, S) > ARM_FULL_M - 1e-6 || dist(to, S) > ARM_FULL_M - 1e-6) continue;
          if (port.clearThrowArc && !port.clearThrowArc(world, shape, releaseOf(step), scale(step, hz), dtS, M)) continue;
          return { back: { p: tidy3(back), q: h.q, pinch: h.pinch, curl: h.curl }, step: tidy3(step) };
        }
        return null;
      }
    }
    if (man === null) return null;
    // A short arc needs less than the table's 3 m/s throw threshold. Only a
    // fresh drag of at least 12% of the viewport height in 50 ms asks for
    // the full stroke. Use displacement, not the number of pointer events.
    const flick = shape.kind === "glass" && shape.owner === "You" && man !== "Sal" &&
      s.buttonHand === side && s.glassTrail?.some(p => s.tick - p.tick <= ticks(0.05) &&
        Math.hypot((s.x - p.x) * aspect, s.y - p.y) >= 0.24) && directlyPointed(world, d) === man;
    // his chest: under his eyes of the layout, over his seat (his head as drawn leans out over the felt when he serves)
    const eyes = port.layout(world).menEyes?.[man] ?? null;
    if (!eyes) return null;
    // Aim the brisk stroke at the table-facing side of the collar, not
    // through the centre of his torso. The glass can rebound over the rail.
    const at: Vec3 = flick
      ? add([eyes[0], eyes[1] - THROW.chestM + 2 * shape.halfHeight, eyes[2]],
          scale(norm([-eyes[0], 0, -eyes[2]]), 2 * shape.radius))
      : [eyes[0], eyes[1] - THROW.chestM, eyes[2]];
    const S = shoulderNow(side, c);
    const flatFar = Math.hypot(at[0] - S[0], at[2] - S[2]);
    if (!(flatFar > 1e-6)) return null;
    const u: Vec3 = [(at[0] - S[0]) / flatFar, 0, (at[2] - S[2]) / flatFar];
    const mid = add(S, [u[0] * THROW.aheadM, -THROW.underM, u[2] * THROW.aheadM]);
    const held0 = sub(shape.p, h.p);
    /** The way and the speed a thing let go at `from` leaves with to come to `at`. */
    const wayFrom = (from: Vec3): { d: Vec3; v: number } => {
      const D = Math.max(1e-6, Math.hypot(at[0] - from[0], at[2] - from[2]));
      const H = at[1] - from[1];
      const f: Vec3 = [(at[0] - from[0]) / D, 0, (at[2] - from[2]) / D];
      const least = Math.sqrt(THROW.g * (H + Math.hypot(H, D)));
      const v = flick ? STROKE.mostSpeed : Math.min(STROKE.mostSpeed, Math.max(STROKE.setSpeed, least * THROW.more));
      const under = v ** 4 - THROW.g * (THROW.g * D * D + 2 * H * v * v);
      const tan = under >= 0 ? (v * v - Math.sqrt(under)) / (THROW.g * D) : (H + Math.hypot(H, D)) / D;
      const cos = 1 / Math.hypot(1, tan);
      return { d: [f[0] * cos, tan * cos, f[2] * cos], v };
    };
    let way = wayFrom(add(mid, held0));
    const half = (n: { d: Vec3; v: number }) => (((STROKE.ticks + 1) * n.v) / hz) / 2;
    way = wayFrom(add(add(mid, held0), scale(way.d, half(way))));
    const from = sub(mid, scale(way.d, half(way)));
    const to = add(mid, scale(way.d, half(way)));
    if (dist(from, S) > ARM_FULL_M - 1e-6 || dist(to, S) > ARM_FULL_M - 1e-6) return null;
    return { back: { p: tidy3(from), q: h.q, pinch: h.pinch, curl: h.curl }, step: tidy3(scale(way.d, way.v / hz)) };
  };
  /**
   * THE ROLL OF QUARTERS CRACKED ON THE RAIL (kit/13-SHOP.md, section 5: "Crack the paper roll on the table edge";
   * the lead's B8591: "split the roll"). The shop hears a roll cracked when the table says a thing in the player's
   * hand was struck on the rail (src/shop/hears.ts, strikesHeard; src/scenes/table/queries.ts, readStruck: its
   * lowest point comes down to the rail's top no slower than 0.5 m/s). MEASURED before this, mouse and keys only:
   * carried over the rail and lowered by the Down arrow from four notches up, the roll met the rail at 0.2 m/s
   * (the carry eases in) and no row was written; T tipped it. So: the roll carried, held over the leather, T: the
   * hand lifts it `upM`, brings it straight down until its underside is on the rail's top, gaining speed all the
   * way, and lifts it back to where it was carried. Nothing is said to the table: the roll meets the rail by the
   * table's own rule or does not. Both ends of the blow lie within the arm; past it, or over the felt, T tips as before.
   */
  const struckOnRail = (world: Readonly<World>, side: HandSide, h: Hand): boolean => {
    if (h.mode !== "carry" || h.line.length > 0 || h.stroke || h.sendTo) return false;
    const shape = held(world, h);
    if (!shape || !STRUCK_KINDS.includes(shape.kind)) return false;
    const layout = port.layout(world);
    const from = Math.hypot(shape.p[0], shape.p[2]);
    if (!(from > (layout.feltRadius ?? layout.tableRadius) + STRIKE.inM) || !(from < layout.tableRadius - STRIKE.inM)) return false;
    const over = shape.p[1] - shape.halfHeight - (layout.feltY + (layout.railRise ?? 0)) - STRIKE.overM;
    if (!(over >= 0) || over > STRIKE.upM) return false;
    const now: HandPose = { p: h.p, q: h.q, pinch: h.pinch, curl: h.curl };
    const up: HandPose = { ...now, p: tidy3([h.p[0], h.p[1] + STRIKE.upM, h.p[2]]) };
    const down: HandPose = { ...now, p: tidy3([h.p[0], h.p[1] - over, h.p[2]]) };
    const S = shoulderNow(side, c);
    if (dist(up.p, S) > ARM_FULL_M - 1e-6 || dist(down.p, S) > ARM_FULL_M - 1e-6) return false;
    h.mode = "reach";
    play(h, [
      { to: up, ticks: ticks(STRIKE.upS), ease: "both" },
      { to: down, ticks: STRIKE.downTicks, ease: "in" },
      { to: now, ticks: ticks(STRIKE.backS), ease: "out", then: "carry" as Mode },
    ]);
    return true;
  };
  /** The dice rolled out (ROLL_OUT): true where the hand has begun the roll. */
  const rolledOut = (world: Readonly<World>, side: HandSide, h: Hand): boolean => {
    if (h.mode !== "carry" || h.line.length > 0 || h.stroke || h.sendTo) return false;
    const shape = held(world, h);
    if (!shape || !ROLLED_KINDS.includes(shape.kind) || manPointed(world) !== null) return false;
    const S = shoulderNow(side, c);
    const flatFar = Math.hypot(h.p[0] - S[0], h.p[2] - S[2]);
    const way = ((STROKE.ticks + 1) * ROLL_OUT.speed) / hz;
    if (!(flatFar > way + 0.1) || dist(h.p, S) > ARM_FULL_M) return false;
    const u: Vec3 = [(h.p[0] - S[0]) / flatFar, 0, (h.p[2] - S[2]) / flatFar];
    const back: HandPose = { p: tidy3(sub(h.p, scale(u, way))), q: h.q, pinch: h.pinch, curl: h.curl };
    h.mode = "reach";
    play(h, [{ to: back, ticks: Math.max(ticks(0.2), reachTicks(h.p, back.p)), ease: "both" }, { ticks: ticks(0.05), throws: tidy3(scale(u, ROLL_OUT.speed / hz)) }]);
    return true;
  };
  /** A quarter or a peanut dropped into the glass the pointer is on (DROP_IN): true where the hand has begun. */
  const droppedIn = (world: Readonly<World>, side: HandSide, h: Hand): boolean => {
    if (h.mode !== "carry" || h.line.length > 0 || h.stroke || h.sendTo) return false;
    const shape = held(world, h);
    if (!shape || !DROPPED_KINDS.includes(shape.kind)) return false;
    // the pointer anywhere on the glass's own outline: its line within the glass's radius of its axis between its
    // foot and its rim (the mouth too, which the press's rule, the line within the radius of the middle, misses
    // from the seat: MEASURED 41 mm off his own glass's middle with the pointer on the middle of its rim)
    const d = ray();
    const on = (it: ThingShape): number => {
      const axis = rot(it.q, [0, 1, 0]);
      for (const k of [1, 0.5, 0, -0.5, -1]) {
        const to = sub(add(it.p, scale(axis, k * it.halfHeight)), headAt);
        const t = dot(to, d);
        if (t > 0 && len(sub(to, scale(d, t))) <= it.radius) return t;
      }
      return -1;
    };
    const glass = everything(world)
      .filter((it) => it.kind === "glass" && it.where === "table" && world.hands.left.holds !== it.id && world.hands.right.holds !== it.id && rot(it.q, [0, 1, 0])[1] >= DROP_IN.uprightCos && on(it) > 0)
      .sort((a, b) => on(a) - on(b) || (a.id < b.id ? -1 : 1))[0];
    if (!glass) return false;
    const rim = add(glass.p, rot(glass.q, [0, glass.halfHeight, 0]));
    // where the thing's middle is from the wrist, as the hand has it now: kept all the way
    const inHand = sub(shape.p, h.p);
    const over = sub([rim[0], rim[1] + DROP_IN.overM + Math.max(shape.halfHeight, shape.radius), rim[2]], inHand);
    const up: Vec3 = [h.p[0], Math.max(h.p[1], over[1]), h.p[2]];
    const S = shoulderNow(side, c);
    const pose = (at: Vec3): HandPose => ({ p: tidy3(at), q: h.q, pinch: h.pinch, curl: h.curl });
    if (dist(over, S) > ARM_FULL_M - 1e-6) {
      // Even leaned, the drop over Sal's glass would put the right wrist
      // 0.761 m from its shoulder (arm 0.56). E + a ray through the mouth,
      // with room for the nut, asks for a toss. A rim or side is not enough.
      if (shape.kind !== "peanut" || s.leanTo === null || len(s.lean) === 0) return false;
      const axis = rot(glass.q, [0, 1, 0]);
      const fall = dot(d, axis);
      if (fall >= -1e-6) return false;
      const t = dot(sub(rim, headAt), axis) / fall;
      const offset = sub(add(headAt, scale(d, t)), rim);
      if (t <= 0 || len(offset) + shape.radius >= glass.radius) return false;
      // Aim at the point selected, not at the center. Minimum-speed flight
      // time rounded to whole ticks; gravity acts before each physics substep.
      // The last held pose is four stroke steps in. One more for the release.
      const out = norm([over[0] - S[0], 0, over[2] - S[2]]);
      const wrist = add(S, scale(out, THROW.aheadM));
      const way = sub(add(over, offset), wrist);
      const flight = ticks(Math.sqrt(2 * len(way) / THROW.g));
      const step = scale(way, 1 / flight);
      step[1] += THROW.g * (flight + 1 / c.clock.physicsSubsteps) / (2 * hz * hz);
      const back = sub(wrist, scale(step, STROKE.ticks));
      if (len(step) * hz > STROKE.mostSpeed || dist(back, S) > ARM_FULL_M || dist(add(wrist, step), S) > ARM_FULL_M) return false;
      h.mode = "reach";
      play(h, [{ to: pose(back), ticks: reachTicks(h.p, back), ease: "both" }, { ticks: ticks(0.05), throws: tidy3(step) }]);
      return true;
    }
    if (dist(up, S) > ARM_FULL_M - 1e-6) return false;
    h.mode = "reach";
    play(h, [
      { to: pose(up), ticks: reachTicks(h.p, up), ease: "both" },
      { to: pose(over), ticks: reachTicks(up, over), ease: "both" },
      { ticks: ticks(0.1), throws: [0, 0, 0] },
    ]);
    return true;
  };
  // Only start a wrist motion. The table still decides whether this thing flies and whom it hits.
  const toss = (world: Readonly<World>, side: HandSide, h: Hand, shape: ThingShape): boolean => {
    if ((h.mode !== "carry" && !h.regrab) || h.stroke || h.sendTo || h.holds !== shape.id) return false;
    const thrown = thrownAt(world, side, h, shape);
    if (!thrown) return false;
    delete h.regrab;
    delete h.inspect;
    h.mode = "reach";
    play(h, [{ to: thrown.back, ticks: Math.max(ticks(0.2), reachTicks(h.p, thrown.back.p)), ease: "both" }, { ticks: ticks(0.05), throws: thrown.step }]);
    return true;
  };
  // A card recovered from the felt can be offered to the held fan. Use
  // the same target during the drag and when the fingers actually open.
  const recoveredPeer = (world: Readonly<World>, side: HandSide, h: Hand) => {
    if (!h.holds || h.rowPickup !== h.holds || h.mode !== "carry" || s[other(side)].holds !== "fan.You") return null;
    // A row pickup follows the live eye: moving the fan to meet it would
    // move the next card out from under a pointer already aimed at the fan.
    const peer = h.loosePickup && h.stackEye ? pointedFrom(world, side, h.stackEye) : pointed(world, side);
    return peer?.kind === "card" && port.playerCards(world).some(k => k.id === peer.id && k.inFan && k.heldBy === other(side)) ? peer : null;
  };
  const openAtRest = (h: Hand, to: HandPose, intoFan?: string) => {
    h.mode = "reach";
    play(h, [
      { to, ticks: reachTicks(h.p, to.p), ease: "both" },
      { ticks: ticks(0.1) },
      { to: { ...to, pinch: 0, curl: CURLS.open }, ticks: ticks(0.1), holds: null, then: "free", ...(intoFan ? { intoFan } : {}) },
    ]);
  };
  const endLook = (world: Readonly<World>, side: HandSide, h: Hand, shape: ThingShape) => {
    delete h.inspect;
    // Offer the card to the near edge of the remaining fan. Its size and position
    // may have changed since pickup. Never aim through the fan at the felt behind it.
    const sign = side === "left" ? -1 : 1;
    const peers = port.playerCards(world).filter(k => k.inFan && k.heldBy === other(side));
    const peer = peers.map(k => port.shape(world, k.id)).filter((p): p is ThingShape => !!p)
      .sort((a, b) => sign * (b.p[0] - a.p[0]))[0];
    if (peer && s[other(side)].mode === "latched") {
      const grip = gripFor(side, shape);
      // Pinch the top edge as on pickup. Approach the near card diagonally
      // over the fan, clear of the fingertips that curl under its outside edge.
      const face = rot(peer.q, [0, 1, 0]);
      const out = rot(peer.q, norm([-sign * 0.5, 0, -1]));
      const q = qFacing(scale(out, -1), face);
      const at = add(peer.p, add(scale(out, 0.028), scale(face, 0.003)));
      const p = wristFor(q, grip.thingInHand.p, at);
      const offer = (pose: Pose) => {
        const o = s[other(side)], sh = shoulderNow(side, c);
        const end = { ...pose, ...closedFor(grip) };
        if (!desktopCard(shape) || !o.stay || o.line.length || dist(sh, pose.p) <= ARM_FULL_M)
          return openAtRest(h, end, shape.id);
        if (TURNS[o.turn] === "down") {
          const d = scale(norm(sub(sh, pose.p)), dist(sh, pose.p) - (ARM_FULL_M - 0.008));
          const meet = { ...o.stay, p: add(o.p, d) };
          if (dist(meet.p, shoulderNow(other(side), c)) <= ARM_FULL_M) {
            openAtRest(h, { ...end, p: add(end.p, d) }, shape.id);
            const across = Math.max(reachTicks(h.p, pose.p), reachTicks(o.p, meet.p), h.line[0]!.ticks);
            h.line[0]!.ticks = across;
            play(o, [
              { to: meet, ticks: across }, { ticks: ticks(0.1) * 2 },
              { to: o.stay, ticks: reachTicks(meet.p, o.stay.p), fanHome: true },
            ]);
            return;
          }
        }
        if (TURNS[o.turn] !== "you") return openAtRest(h, end, shape.id);
        // As for taking a card, the reader brings the fan into both arms' reach.
        // Keep the chosen edge and its pinch together; never clamp the wrist alone.
        // Approach a card width off the back of the pinching hand. Retrace
        // that path while opening and the middle finger clips the holder's
        // index; instead separate the wrists as the card changes hands.
        const from = add(pose.p, rot(pose.q, [0, 2 * shape.radius, 0]));
        const away = add(pose.p, scale(norm(sub(pose.p, o.p)), 2 * shape.radius));
        const far = [from, away, pose.p].sort((a, b) => dist(b, sh) - dist(a, sh))[0]!;
        const d = scale(norm(sub(sh, far)), dist(sh, far) - (ARM_FULL_M - 0.008));
        const meet = { ...o.stay, p: add(o.p, d) };
        const seat = { ...end, p: add(pose.p, d) };
        const entry = { ...seat, p: add(from, d) };
        const back = { ...seat, p: add(away, d), pinch: 0, curl: CURLS.open };
        if (dist(meet.p, shoulderNow(other(side), c)) > ARM_FULL_M || [entry, seat, back].some(k => dist(k.p, sh) > ARM_FULL_M))
          return openAtRest(h, end, shape.id);
        // As with fanTravel, pace both hands to the original edge or
        // either moving approach, whichever takes longest. Reverse the
        // fan lift, easing the last fingertip radius into the grip.
        const across = Math.max(reachTicks(h.p, pose.p), reachTicks(h.p, entry.p), reachTicks(o.p, meet.p));
        const lip = { ...seat, p: add(seat.p, rot(pose.q, [0, HAND.tipRadius, 0])) };
        const down = ticks(0.25), blend = ticks(c.hands.checks.blendInSeconds), open = ticks(0.1);
        play(o, [
          { to: meet, ticks: across },
          { ticks: down + blend + open },
          { to: o.stay, ticks: reachTicks(meet.p, o.stay.p), fanHome: true },
        ]);
        h.mode = "reach";
        play(h, [
          { to: entry, ticks: across },
          { to: lip, ticks: down },
          { to: seat, ticks: blend },
          { to: back, ticks: open, holds: null, then: "free", intoFan: shape.id },
        ]);
      };
      if (dist(p, shoulderNow(side, c)) <= BOUND_FULL_M) {
        // If the middle finger would close through the index behind the fan,
        // slip the card under that edge instead, still inside the rejoin radius.
        const fan = world.hands[other(side)];
        const tips = handPoints(other(side), fan.wrist, fan.pinch, fan.curl).tips;
        const taking = (pose: Pose) => handPoints(side, pose, grip.pinch, grip.curl).tips;
        if (dist(taking({ p, q })[2], tips[1]) < 2 * HAND.tipRadius) {
          const under = add(peer.p, rot(peer.q, [-sign * 0.023, -0.008, -0.019]));
          const turn = qFacing(rot(peer.q, norm([sign * 0.18, 0, 1])), face);
          const to = { p: wristFor(turn, grip.thingInHand.p, under), q: turn };
          if (dist(to.p, shoulderNow(side, c)) <= BOUND_FULL_M && reachTicks(h.p, to.p) === reachTicks(h.p, p)
              && taking(to).every(t => tips.every(u => dist(t, u) >= 2 * HAND.tipRadius))) {
            offer(to);
            return;
          }
        }
        offer({ p, q });
        return;
      }
    }
    // No remaining fan in reach: a gentle, face-down put on the player's side.
    const [x, z] = port.rowOfFan?.(world)?.own ?? [0, 0.4];
    openAtRest(h, carryPose(side, c, shape, [x, feltY + shape.halfHeight + 0.002, z]));
  };
  /** The full grip must reach the support. The nearest free felt to the pointer can
   * be unreachable even though the hand is already over the table (B11650). */
  const glassSetDown = (world: Readonly<World>, side: HandSide, h: Hand, shape: ThingShape, laid: HandPose) => {
    if (!port.boughtGlassPlace || !HOVER.onArm || shape.kind !== "glass" || !shape.id.startsWith(SERVED.id)) return null;
    const now = world.hands[side].wrist;
    const local = rot(qConj(now.q), sub(shape.p, now.p));
    const shoulder = shoulderNow(side, c);
    const full = Math.min(ARM_FULL_M, BOUND.on ? BOUND_FULL_M : Infinity) - 5e-7;
    const peer = world.hands[other(side)];
    const fingers = handPoints(other(side), peer.wrist, peer.pinch, peer.curl);
    const away = [peer.wrist.p, fingers.palmPoint, ...fingers.tips, ...fingers.knuckles];
    const by = peer.holds ? port.shape(world, peer.holds) : null;
    const at = (centre: Vec3) => wristFor(now.q, local, add(centre, [0, LIFT_CLEAR_M, 0]));
    const reaches = (centre: Vec3, overY: number): boolean => {
      const down = at(centre);
      if (dist(shoulder, down) > full) return false;
      const high = overY + now.p[1] - shape.p[1];
      const up: Vec3 = [h.p[0], high, h.p[2]];
      const across: Vec3 = [down[0], high, down[2]];
      if (dist(shoulder, up) > full || dist(shoulder, across) > full) return false;
      const clear = (a: Vec3, b: Vec3) => {
        const steps = Math.max(1, Math.ceil(dist(a, b) / ASIDE.stepM));
        for (let i = 0; i <= steps; i++) {
          const wrist = lerp3(a, b, i / steps);
          const p = add(wrist, rot(now.q, local));
          if (away.some(j => dist(j, p) < Math.hypot(shape.radius, shape.halfHeight) + HAND.wristRadius ||
              dist(j, wrist) < 2 * HAND.wristRadius)) return false;
          if (by && Math.abs(p[1] - by.p[1]) < by.halfHeight + shape.halfHeight + ASIDE.clearM &&
              Math.hypot(p[0] - by.p[0], p[2] - by.p[2]) < by.radius + shape.radius + ASIDE.clearM) return false;
        }
        return true;
      };
      return clear(h.p, up) && clear(up, across) && clear(across, down);
    };
    const proposed = add(laid.p, rot(laid.q, local));
    const place = port.boughtGlassPlace(world, shape.id, [proposed[0], proposed[2]], reaches);
    return place && { down: { ...laid, p: tidy3(at(place.centre)), q: now.q }, high: place.overY + now.p[1] - shape.p[1] };
  };
  // B11695. Where the arm first reaches may be inside his glass.
  // Filter exact places against one set of neighbours before asking the
  // table for a landing. Searching rings around the unreachable pointer,
  // then searching again for each fallback, cost seven searches on one up.
  const besideServed = (world: Readonly<World>, side: HandSide, h: Hand, shape: ThingShape, first: Vec3): Vec3 | null => {
    const by = stoodBy(world, shape, feltY);
    const clear = (x: number, z: number): boolean =>
      by.every(o => Math.hypot(x - o.p[0], z - o.p[2]) >= o.radius + shape.radius + HELD_CLEAR_M);
    const fits = port.standingLayTest?.(world, shape.id);
    const S = shoulderNow(side, c);
    const layout = port.layout(world);
    const edge = layout.feltRadius ?? layout.tableRadius;
    const reachable = (at: Vec3): boolean => {
      const [x, , z] = at;
      if (x * x + z * z > edge * edge || !clear(x, z) || (fits && !fits(x, z))) return false;
      const pose = carry(world, side, h, true, at);
      // and where the hand rises from it (laidOnArm above)
      return pose !== null && dist(pose.p, S) <= ARM_FULL_M - 0.002 && dist(add(pose.p, [0, PUT_UP_M + 0.006, 0]), S) <= ARM_FULL_M - 1e-6;
    };
    if (reachable(first)) return first;
    for (const [i, j] of layOffsets) {
      const at = tidy3([first[0] + i * 0.01, feltY, first[2] + j * 0.01]);
      if (reachable(at)) return at;
    }
    // A strip between the rim, the wrist's reach and the standing glass
    // can be narrower than the grid. Walk that arc outwards from the
    // closest point, still asking only for exact, supported centres.
    const radius = edge - shape.radius - HELD_CLEAR_M;
    if (fits && radius > 0) {
      const start = Math.atan2(first[2], first[0]);
      const step = 0.001 / radius;
      for (let i = 0; i <= Math.ceil(Math.PI / step); i++) {
        for (const direction of [-1, 1]) {
          const a = start + direction * i * step;
          const p = tidy3([radius * Math.cos(a), feltY, radius * Math.sin(a)]);
          if (Math.hypot(p[0] - first[0], p[2] - first[2]) > 0.2) return null;
          if (reachable(p)) return p;
        }
      }
    }
    return fits ? null : first;
  };
  // A ring left across the line BEFORE the offer was never a bet. Recovering
  // it with a stationary press must not make a new bet at that same spot.
  // Bring the closed hand back over the near felt, then open on a free spot.
  const bringRingBack = (world: Readonly<World>, side: HandSide, h: Hand, ring: ThingShape) => {
    const layout = port.layout(world);
    const home = shoulderOf(side, c), shoulder = shoulderNow(side, c);
    const near = (layout.feltRadius ?? layout.tableRadius) - ring.radius - ASIDE.clearM;
    const rest = feltY + ring.halfHeight + HELD_CLEAR_M;
    const grip = carriedAt(gripFor(side, ring));
    const obstacles = everything(world).filter(o => o.id !== ring.id && o.where === "table");
    const rim = (x: number): [number, number] => [x, Math.sqrt(Math.max(0, near * near - x * x))];
    // The same spot must work for the return and for a second seated pickup.
    const landing = (free: [number, number]) => {
      if (pastHisLine(layout.lineRadius, free[0], free[1])) return null;
      const centre: Vec3 = [free[0], rest, free[1]];
      const down = carryPose(side, c, ring, centre);
      if (dist(shoulder, down.p) > ARM_FULL_M - 1e-6 || dist(home, down.p) > ARM_FULL_M - 1e-6) return null;
      // Include short obstacles like the ashtray which stopped the slide.
      // Both corners and the descent fit the current shoulder's reach sphere.
      let high = Math.max(h.p[1], down.p[1] + PUT_UP_M);
      for (const o of obstacles) {
        if (nearLine(o.p, ring.p, centre, true) > ring.radius + Math.max(o.radius, o.halfLength ?? 0) + ASIDE.clearM) continue;
        high = Math.max(high, o.p[1] + o.halfHeight + ring.halfHeight + len(grip) + ASIDE.clearM);
      }
      return high > shoulder[1] ? null : { down, high };
    };
    // Preflight exact centres against a single snapshot. Ask the table
    // once to confirm the choice, or for its nearest alternative to the
    // usual pickup point when none of those centres is free.
    const fits = port.freePlace && port.standingLayTest?.(world, ring.id);
    let ask = rim(home[0]);
    if (fits) for (const x of [home[0], home[0] * 0.5, 0, home[0] * 1.5]) {
      const at = rim(x);
      if (fits(at[0], at[1]) && landing(at)) { ask = at; break; }
    }
    const free = laidAtFree(world, ring, ask);
    const route = free && landing(free);
    if (route) {
      const { down, high } = route;
      putDown(world, side, h, down, down, null, false, null, high);
      return;
    }
    // A crowded table is not permission to drop the keys into the pot.
    stopPressReach();
    latch(h);
  };
  const release = (world: Readonly<World>, side: HandSide) => {
    const h = s[side];
    if (h.holds === null) return;
    if (h.stroke || h.sendTo) return;
    // the pose over the table's free place, where that is another than the pointer's (laidAtFree, above)
    askedNow = null;
    const shape = held(world, h);
    if (h.stand && shape?.id === h.stand.rocket && shape.boxHalf) {
      const m = h.stand, aim = bottleUnder(world, side, h);
      const tail = add(shape.p, rot(shape.q, [-shape.boxHalf[0], 0, 0]));
      if (m.phase === "lower" && aim?.bottle === m.bottle && dist(aim.lip, m.lip) < 1e-6 &&
          tail[1] < m.lip[1] && Math.hypot(tail[0] - m.lip[0], tail[2] - m.lip[2]) < 0.002) {
        delete h.stand;
        // No destination, no correction: pause where the hand already is
        // and open it. The table alone can accept the actual released pose.
        return openAtRest(h, { p: h.p, q: h.q, pinch: h.pinch, curl: h.curl });
      }
      if (m.phase !== "level") m.phase = m.phase === "lift" ? "level" : "withdraw";
      h.upWaiting = true;
      return;
    }
    if (s.pressReach?.offeredRing === "drag" && s.pressReach.side === side) stopPressReach();
    if (shape && s.pressReach?.kind === "keys" && s.pressReach.id === shape.id && h.tookAt) {
      if (!s.pressReach.ownRing && s.pressReach.offeredRing === "reach" && s.pressReach.side === side)
        return bringRingBack(world, side, h, shape);
      openAtRest(h, carryPose(side, c, shape, add(h.tookAt, [0, 0.002, 0])));
      return;
    }
    if (shape && h.inspect?.id === shape.id) return endLook(world, side, h, shape);
    if (shape && isThrown(shape) && toss(world, side, h, shape)) return;
    // Letting the recovered card go *on* the held fan brings it to the fan
    // before the fingers open. The table checks actual contact at release.
    if (shape && h.rowPickup === shape.id && h.mode === "carry" && len(world.hands.more[side].v) < T.putDownMetresPerSecond) {
      const peer = recoveredPeer(world, side, h);
      if (peer) {
        if (h.loosePickup && desktopCard(shape) && s[other(side)].mode === "latched" && TURNS[h.turn] === "down")
          return endLook(world, side, h, shape);
        const grip = gripFor(side, shape);
        const p = wristFor(h.q, carriedAt(grip), peer.p);
        openAtRest(h, { p, q: h.q, ...closedFor(grip) });
        // Withdraw the empty thumb toward its own side as it opens.
        // Dropping straight to hover crosses the holding index finger.
        const opening = h.line.at(-1)!;
        if (opening.to) opening.to.p = onArm(side, add(p, [side === "left" ? -0.04 : 0.04, 0, 0.02]));
        return;
      }
    }
    if (droppedIn(world, side, h)) return;
    // ON A TABLE WHOSE LET-GO TAKES THE PLACE THE HAND NAMES (the lead's B1950, 1: "the hand names the pointer's
    // place bare and makes no freePlace call; the table's let-go finds the free place"): a thing that goes by the
    // stroke, held where the pose at the pointer's own place is past the bound, is sent to the pointer's place as
    // it is and the table is not asked. MEASURED before it, a scratch merge with the table's 5ab4917a, the keys
    // sent to (0.44, 0) read 21 times: the one freePlace call on the tick of the button's up took 2.54 to 3.50 ms
    // and that tick of the hands' own step 2.79 to 4.11 ms, 21 of 21 over the bar of 2.0 ms.
    // (AND PAST IT BY A STEP OF THE STROKE OR MORE. A place nearer the bound than that has no line for a stroke: the
    // thing held at the bound lies beside it. MEASURED before this on a scratch merge of the join 81685149, the
    // table's 1e041168 and cd52fb07: a stack held by the left hand at (0.3, 0.2), 28 mm from the whiskey bottle's
    // axis; the pose at the pointer's place is past the bound, the thing at the bound would lie 5.5 mm from the
    // place, the line read from those 5.5 mm pointed back to the seat and the waiting place was asked 0.179 m past
    // the bound: the hand went to the bound and let the stack go with its own speed one tick after the button, no
    // place named, and it lay 130 mm from the table's answer (0.2164, 0.2242). Such a place is a laying, which asks
    // the table once on its tick as before, the lead's B1979, 2; the table's answer there is inside the bound.)
    const placedStack = shape && desktopStack(shape) && takesPlace() && h.stackEye &&
      h.cashMove !== undefined && s.tick - h.cashMove >= ticks(FOLLOW_S) &&
      h.turn === 0 && h.lift <= 1e-6 && !s[other(side)].holds;
    // A stopped drag adding to an offer must clear the bundles already
    // there. Check the resting place before choosing a release stroke.
    const adding = placedStack && port.playerMoney(world).some(m => m.pastLine && m.id !== h.holds);
    if (!adding && takesPlace() && strokes(world, h)) {
      const bare = carry(world, side, h, true);
      if (bare && dist(bare.p, shoulderNow(side, c)) > strokeReach(shape) - 5e-7 && dist(bare.p, onArm(side, bare.p, strokeReach(shape))) >= STROKE.setSpeed / hz) {
        h.sendTo = (shape && stationaryCash(h, shape)) ?? aim(feltY, h.stackEye);
        // Set the card down with the same two beats and pause as a short
        // placement. The last part of that motion is the release stroke.
        if (desktopCard(shape)) play(h, [{ ticks: 2 * ticks(0.2) + ticks(0.05) - STROKE.ticks }]);
        return;
      }
    }
    const served = HOVER.onArm && !BOUND.on ? servedHeld(world, h) : null;
    const first = served && laidOnArm(world, side, h);
    const beside = served && first ? besideServed(world, side, h, served, first) : null;
    // B13698. No place on the arm that the table's exact test accepts: laid
    // at the first one the thing lies in what stands there, and the table
    // pushes that aside. Let go from where the hand is and name the table's
    // own free place; its let-go brings the thing there on a computed way
    // (B1908). A release with a place on the arm is as it was, and a glass
    // keeps its own landing.
    if (served && served.kind !== "glass" && first && beside === null && takesPlace()) {
      const gave = laidAtFree(world, served, [first[0], first[2]]);
      // Only a place this grip reaches: the arm at its length and the thing
      // as far from the wrist as it is held now. Further, as it was.
      const now = world.hands[side].wrist;
      const lies = gave ? carry(world, side, h, true, [gave[0], feltY, gave[1]]) : null;
      const centre = lies && add(lies.p, rot(lies.q, rot(qConj(now.q), sub(served.p, now.p))));
      if (gave && centre && dist(centre, shoulderNow(side, c)) <= ARM_FULL_M + dist(served.p, now.p)) {
        h.holds = null;
        h.mode = "free";
        h.pinch = 0;
        h.curl = CURLS.open;
        h.follow = 0;
        h.named = [gave[0], gave[1]];
        return;
      }
    }
    let servedPast = served && first ? (beside ?? first) : null;
    let freed = layPoseAtFree(world, side, h, servedPast);
    // A table with no exact test can suggest a different place. Accept it
    // only if the hand still reaches and clears what stands beside it.
    if (served && servedPast && freed && dist(freed.p, shoulderNow(side, c)) <= ARM_FULL_M - 0.002) {
      const told = askedNow as { id: string; gave: [number, number] | null } | null;
      if (told?.gave) {
        const at = tidy3([told.gave[0], feltY, told.gave[1]]);
        if (clearOfStanding(world, served, at, feltY) === at) servedPast = at;
      }
    }
    // a stack, a card or the keys let go over a place past the bound: the hand goes on to its stroke and sends the thing there
    // (the place being the free one where the table gives another: MEASURED with the pointer's own place read here, the
    // table of 5014ca3f, the keys held at (0.3, 0.2), 28 mm from the whiskey bottle's axis: the pose at the pointer's
    // place hovers over the bottle and is past the bound, the free place 67 mm off is inside it; the hand took the
    // stroke's way, let the keys go at rest 54 mm over the felt and 28.6 mm from the answer, and the table took them
    // home, 627.1 mm from it)
    if (strokes(world, h)) {
      const put = freed ?? carry(world, side, h, true);
      // A stack can be within reach until the table moves its resting
      // place off another pile. Finish the short reach with the shoulder
      // instead of flicking the money from a motionless hand. Keep the
      // existing stroke for a moving pointer and for distant targets.
      // A payout can still be in hand when the next ante starts. Keep
      // its reachable landing on this side, without steering a wager.
      const place = (askedNow as { gave: [number, number] | null } | null)?.gave;
      const onThisSide = place && !pastHisLine(port.layout(world).lineRadius, place[0], place[1]);
      // No drag has no cashMove. When the eye has already returned to
      // the seat, the wrist can still hold the top ten but cannot lower
      // it. Finish the reach only back at the same spot on our own pile.
      const origin = shape && h.cashMove === undefined && stationaryCash(h, shape);
      const backOnPile = shape && origin && place && onThisSide && freed && desktopStack(shape) && h.stackEye &&
        origin[1] > feltY + shape.halfHeight && Math.hypot(place[0] - origin[0], place[1] - origin[2]) < 1e-4 &&
        !s[other(side)].holds && !s.leanTo && !s.pressReach && !s.recline && !s.looking;
      const finishDrag = placedStack && (adding || (freed && (onThisSide || world.game.view?.stage !== "ante")));
      if (put && shape && (backOnPile || finishDrag) &&
          dist(put.p, shoulderNow(side, c)) > ARM_FULL_M - 5e-7) {
        const level = levelBand(put, carriedAt(gripFor(side, shape)));
        const reach = wagerLean(side, level.p), shoulder = add(shoulderOf(side, c), reach);
        const across: Vec3 = [level.p[0], h.p[1], level.p[2]];
        if (h.p[1] > level.p[1] + 1e-4 && dist(s.lean, reach) <= reachTicks(h.p, across) * (LEAN.mPerSecond / hz - 1e-7) &&
            dist(level.p, shoulder) < ARM_FULL_M - 1e-6 && dist(across, shoulder) < ARM_FULL_M - 1e-6 &&
            headClear(world, add(seatHead, reach))) freed = { ...put, rollLean: reach };
      }
      if (put && !freed?.rollLean && dist(put.p, shoulderNow(side, c)) > strokeReach(shape) - 5e-7) {
        // (to the table's free place nearest the pointer's, where the table says one: laidAtFree, above)
        const a = (shape && stationaryCash(h, shape)) ?? aim(feltY, h.stackEye);
        // (one call a tick: the laying's answer where the laying asked on this tick, askedNow above)
        const told = askedNow as { id: string; gave: [number, number] | null } | null;
        const free = told && told.id === h.holds ? told.gave : port.freePlace?.(world, h.holds, [a[0], a[2]]);
        h.sendTo = free ? [free[0], a[1], free[1]] : a;
        return;
      }
    }
    const speed = len(world.hands.more[side].v);
    const open: HandPose = { p: h.p, q: h.q, pinch: 0, curl: CURLS.open };
    // A PARKED POINTER DOES NOT THROW HIS CASH (PARKED; the lead's B10209: "A parked desktop pointer shouldn't turn travel
    // of the automatic reach into a throw"). MEASURED before this, tests/table.award-early-pickup.test.ts, J, seed 7: a
    // stack of the award taken, the pointer set once on a clear place 2 ticks on and not moved again, the button's up
    // 43 ticks after that: the hand was still on its own way to the pointer's place (1057 and 447 mm/s), so the stack
    // was thrown (23 and 45 ticks in the air, at rest 58.9 and 478.6 mm from the table's free place). The hand's speed
    // there is the reach's and not his: a stack or a roll is thrown only where the pointer itself moved within the
    // follow-through's time before the up; else it is laid by the line below, as from a hand at rest. Every other
    // thing, and every hand that is not the mouse's, is as it was.
    const cash = held(world, h);
    const floorLift = cash?.kind === "boombox" && h.tookAt && h.tookAt[1] < feltY - FLOOR_UNDER_M;
    // A player letting go during Eject is interrupting that gesture, not
    // waiting for the floor pickup to catch up with a parked pointer.
    const parked = (cash?.kind === "stack" || cash?.kind === "roll" || (floorLift && s.ejecting?.id !== h.holds)) && (s.moved === undefined || s.tick - s.moved >= ticks(FOLLOW_S));
    if (speed >= T.putDownMetresPerSecond && servedPast === null && !h.pastArm && !parked) {
      // A supported throw is still travelling on the tick the fingers
      // open. Read the wrist goal here, while the grip still exists.
      if (h.stackEye && layingFan(world, h) && !windingUp(world, h))
        h.fanFollow = carry(world, side, h, true)?.p;
      // thrown: let go now, the hand's own speed carries the thing
      // (no line is played: the hand goes on moving after the mouse, as a throwing hand follows through)
      h.holds = null;
      h.mode = "free";
      h.pinch = 0;
      h.curl = CURLS.open;
      h.follow = cash?.kind === "keys" ? 0 : ticks(FOLLOW_S);
      return;
    }
    // The pointer's lay fits, but the table's replacement can put the wrist
    // beyond the arm. Open at the settled grip and name that same answer;
    // never reach after it or ask the table for a second place.
    if (served && first === null && freed && speed < T.putDownMetresPerSecond && takesPlace() &&
        served.id.startsWith(SERVED.id) && served.kind !== "glass" && !isThrown(served) && !isCash(served) &&
        served.kind !== "boombox" && h.tookAt &&
        h.mode === "carry" && world.hands[side].holds === served.id && world.hands[side].gripBlend === 1) {
      // A pickup off the felt keeps its own return (backToFloor below).
      const layout = port.layout(world);
      const S = shoulderNow(side, c);
      const told = askedNow as { id: string; gave: [number, number] | null } | null;
      if (h.tookAt[1] >= layout.feltY && Math.hypot(h.tookAt[0], h.tookAt[2]) <= (layout.feltRadius ?? layout.tableRadius) &&
          dist(world.hands[side].wrist.p, S) <= ARM_FULL_M &&
          (dist(freed.p, S) > ARM_FULL_M || dist(add(freed.p, [0, PUT_UP_M + 0.006, 0]), S) > ARM_FULL_M) &&
          told?.id === served.id && told.gave && port.standingLayTest?.(world, served.id)?.(...told.gave)) {
        h.holds = null;
        h.mode = "free";
        h.pinch = 0;
        h.curl = CURLS.open;
        h.follow = 0;
        h.named = [told.gave[0], told.gave[1]];
        return;
      }
    }
    // THE FAN IS LAID IN HIS ROW'S OWN PLACE (the lead's B1572, 3: "the row goes back to its own place ..., never
    // onto a standing thing"; B1554, 4: "a fan let go by a hand at rest is laid in his row"). MEASURED before this,
    // tests/hands.mouse-fanrow.test.ts: the fan held at the pointer's place over his first card was laid where the
    // pointer stood, four cards 175.8 mm from their places and one 42.3 mm over the felt on his stack. The hand
    // carries the fan as it holds it, so the laid pose is moved across the felt until the middle of the cards
    // (the port's rowOfFan) is over the row's own middle; the line below takes the hand there at its own speed
    // and lays the fan there.
    let laidOnFelt = (servedPast ? carry(world, side, h, true, servedPast) : null) ?? fanOverRow(world, side, h) ?? freed ?? carry(world, side, h, true) ?? open;
    const atFreePlace = laidOnFelt === freed;
    if (cash && desktopStack(cash) && takesPlace() && h.turn === 0 && h.lift <= 1e-6)
      laidOnFelt = levelBand(laidOnFelt, carriedAt(gripFor(side, cash)));
    let back = backToFloor(world, side, h, laidOnFelt);
    // (the boombox: not into what stands on the table. ASIDE, above)
    const aside = !back && cash?.kind === "boombox" ? asideOf(world, side, h, cash, laidOnFelt) : null;
    if (aside && !aside.to && floorLift) back = backToFloor(world, side, h, laidOnFelt, undefined, true);
    // A SUPPORT HE REACHES COMES BEFORE THE FLOOR (the lead's B10811: "prioritize a reachable support if one exists ...
    // Keep the safe return when there genuinely is no supported placement"). MEASURED before this (the stock boombox,
    // two orders, night.later, seed 1987): lifted from the floor, the pointer stood on the felt, let go at rest: the
    // table's free place on the felt was 841 and 848 mm from the shoulder (the arm: 560), and the box went back to
    // the floor. So where the floor is asked for a box lifted from it and the pointer is over the felt (backToFloor's
    // own reading of it: the pointer left on the floor beside the chair is not), a clear rail place within the arm is
    // sought first (asideOf, every check of it on this tick); none: the floor, as before.
    let rail: HandPose | null = null;
    if (back && !aside && floorLift && cash) {
      const at = aim(), lay = port.layout(world);
      if (Math.hypot(at[0], at[2]) <= (lay.feltRadius ?? lay.tableRadius)) rail = asideOf(world, side, h, cash, laidOnFelt, true)?.to ?? null;
    }
    if (rail) back = null;
    const glass = !back && cash?.kind === "glass" ? glassSetDown(world, side, h, cash, laidOnFelt) : null;
    // Leveling changes the wrist, not the choice of the free place.
    putDown(world, side, h, laidOnFelt, atFreePlace ? laidOnFelt : freed, back, !!floorLift, back ? null : (glass?.down ?? rail ?? aside?.to ?? null), glass?.high);
    if (atFreePlace && freed?.rollLean && !back && h.line[0]) {
      const across = h.line[0];
      across.rollLean = freed.rollLean;
      const pace = LEAN.mPerSecond / hz - Math.sqrt(3) * 0.5e-7;
      across.ticks = Math.max(across.ticks, Math.ceil(dist(s.lean, freed.rollLean) / pace));
    }
  };
  // A ring carried over a standing prop can start a release right above its rim.
  // Read the real keys, not the low grip they will have after the wrist turns.
  const underKeys = (world: Readonly<World>, keys: ThingShape) => everything(world).filter(o =>
    o.where === "table" && standsTall(o) && o.id !== keys.id &&
    keys.p[1] - keys.halfHeight >= o.p[1] + o.halfHeight - 1e-6 &&
    Math.hypot(keys.p[0] - o.p[0], keys.p[2] - o.p[2]) < keys.radius + o.radius + HELD_CLEAR_M);
  const putDown = (world: Readonly<World>, side: HandSide, h: Hand, laidOnFelt: HandPose, freed: (HandPose & { rollLean?: Vec3 }) | null, back: HandPose | null, floorLift: boolean, aside: HandPose | null = null, glassHigh?: number) => {
    if (h.holds === null) return;
    const laidThing = held(world, h);
    const laid = back ?? aside ?? laidOnFelt;
    // laid no farther out than the bound (B1286, 2): drawn in across the felt, its height kept
    const planned = laid === freed && desktopStack(laidThing) ? freed?.rollLean : null;
    const support = planned ? add(shoulderOf(side, c), planned) : shoulderNow(side, c);
    // His own roll is laid no farther out than the drawn arm, as a stack, a card and the keys are: drawn in across
    // the felt from the shoulder the planned lean gives it, so the opening hand has no pull back to make.
    const rollSupport = laid === freed && freed?.rollLean ? add(shoulderOf(side, c), freed.rollLean) : shoulderNow(side, c);
    const deskRoll = HOVER.onArm && !BOUND.on && laidThing?.kind === "roll" && laidThing.owner === "You";
    // Keep the ranking card's supported carry limit through the lay.
    // Otherwise the line follows a distant pointer and the empty wrist
    // snaps back onto the arm when the withdrawal ends.
    const rankLay = HOVER.onArm && !BOUND.on && laidThing?.kind === "ranking_card" && s.rankReach?.side === side;
    const downOnFelt = layingFan(world, h) || rankLay ? { ...laid, p: onArm(side, laid.p) }
      : HOVER.onArm && (BOUND.on || laidThing?.kind === "keys" || desktopStack(laidThing) || desktopCard(laidThing))
        ? { ...laid, p: onArm(side, laid.p, strokeReach(laidThing), support) }
        : deskRoll ? { ...laid, p: onArm(side, laid.p, ARM_FULL_M, rollSupport) } : laid;
    // HIS CASH LAID WHERE MONEY LIES IS LAID ON IT, NOT LOWERED INTO IT (the lead's B10217: "read the destination
    // pile/support, avoid overshoot and clipping"). The table's free place for a stack may be on his own money
    // (src/scenes/table/queries.ts: "a stack is laid on his own money and into the pot as before"), and the laid pose
    // above is the felt's. MEASURED before this, tests/table.award-early-pickup.test.ts, T, seed 7, a hand at rest:
    // the free place was 16.5 to 20.6 mm off the axes of 12 of his stacks (743.0 to 809.0 mm); the held stack was
    // lowered to 751.2 mm, inside five of them over 20 ticks, and on the let-go the table stood it on top at 815.0
    // mm, 63.8 mm up in one tick. So the table is asked where the stack let go there comes to rest (restOf, its own
    // play), once, on the up; where that is over the felt's own height and under the place itself, the hand lays
    // it that much higher: let go just over what it will lie on.
    let onMoney = 0;
    let overEdge = 0;
    let shift: Vec3 | null = null;
    if (port.restOf && back === null && laidThing && (laidThing.kind === "stack" || laidThing.kind === "roll")) {
      const cash = laidThing;
      const now = world.hands[side].wrist;
      const inHand = rot(qConj(now.q), sub(cash.p, now.p));
      const lies = (isFlatCore(cash) ? gripFor(side, cash).takeAt : undefined) ?? inHand;
      const mid = add(downOnFelt.p, rot(downOnFelt.q, lies));
      const laidQ = qMul(downOnFelt.q, world.hands.more[side].thingInHand?.q ?? qMul(qConj(now.q), cash.q));
      const projected = cash.kind === "stack" && !pastHisLine(port.layout(world).lineRadius, mid[0], mid[2]) ? laidQ : undefined;
      // A stack settling straight onto clear felt needs neither a support
      // height nor a sideways correction. Still check the wrist below.
      const bare = projected && takesPlace() && port.clearStackLay?.(world, cash.id, mid, projected);
      const rest = bare ? null : port.restOf(world, cash.id, mid, [0, 0, 0], projected);
      const low = feltY + cash.halfHeight;
      if (rest && Math.hypot(rest[0] - mid[0], rest[2] - mid[2]) < cash.radius && rest[1] - low > ON_ANOTHER_M) onMoney = rest[1] - low;
      // A STACK IS NOT LAID INTO THE EDGE OF A HIGHER LAYER OF HIS PILE (the lead's B10281: "a narrow mouse-only cash
      // placement correction where a parked stack would overlap the adjacent layer's edge"). The table rests a stack
      // on the lying stacks its MIDDLE is over (things.ts, footprintHolds), so a stack let go half a stack's depth
      // beside his pile rests on the highest layer under its middle, level with the layers above that one, its outline
      // in theirs. MEASURED before this, tests/table.award-early-pickup.test.ts, W, seed 7: let go 35.7 mm off the
      // pile's axis the stack's middle was over the layer at 785.0 mm and not over the two above it (791.0, 797.0);
      // the table's answer was 791.0, and the hand lowered it 5.8 mm deep into both over 12 ticks.
      // So where the table's answer is level with a lying stack of his own (not past the line) whose outline meets
      // the stack's there, the place is moved across the felt toward the middle of the highest of his stacks whose
      // outline it meets, just as far as brings its middle over that one (the circle that fits in it, 1 mm in), no
      // farther than the stack's own half depth, and only where the place asked and the place moved to are both on
      // his side of his line (pastHisLine: a bet is never made or unmade by it); the table is asked once more there,
      // and the place is taken only where that answer is level with no lying stack it meets. Else all is as it was.
      const mine = isFlatCore(cash) && cash.kind === "stack" && rest && cash.flatHalf ? port.playerMoney(world).filter((m) => !m.pastLine && m.id !== cash.id) : [];
      if (rest && mine.length > 0) {
        const all = everything(world);
        const own = all.filter((o) => o.kind === "stack" && o.where === "table" && o.flatHalf !== undefined && mine.some((m) => m.id === o.id));
        const meets = (at: Vec3, o: ThingShape): boolean => flatsMeet(cash.flatHalf!, at, laidQ, o.flatHalf!, o.p, o.q);
        const levelWith = (at: Vec3, o: ThingShape): boolean => Math.abs(o.p[1] - at[1]) < cash.halfHeight + o.halfHeight - 5e-4 && meets(at, o);
        // The table may have already found a clear place beside the asked
        // one. Check the *hand's* descent there too. Otherwise it catches
        // the adjacent layer and opens high, making a second trip in air.
        const underHand: Vec3 = [mid[0], rest[1], mid[2]];
        const carryBy = Math.hypot(rest[0] - mid[0], rest[2] - mid[2]);
        const line = port.layout(world).lineRadius;
        const blocked = (p: Vec3) => all.some((o) => o.id !== cash.id && o.kind === "stack" &&
          o.where === "table" && o.flatHalf !== undefined && levelWith(p, o));
        // A bundle can miss the landing layer but catch the corner of a
        // higher one on the way down. After a pickup with no drag, clear
        // that edge with the hand, not a second trip after letting go.
        // Use the table's upright yaw and leave room for wrist rounding.
        if (projected && onMoney > 0 && stationaryCash(h, cash)) {
          const f = rot(projected, [0, 0, 1]);
          const flat = qAxis([0, 1, 0], Math.atan2(f[0], f[2]));
          const band = outlineOf(underHand, flat, cash);
          const higher = all.filter(o => o.id !== cash.id && o.kind === "stack" && o.where === "table" &&
            o.flatHalf && o.p[1] + o.halfHeight > rest[1] - cash.halfHeight + 5e-4);
          for (const o of higher) {
            const by = offOutline(band, outlineOf(o.p, o.q, o), 1e-5);
            if (!by || len(by) > Math.min(...cash.flatHalf!)) continue;
            const to = add(underHand, by);
            if (pastHisLine(line, to[0], to[2]) || clearOfStanding(world, cash, to, to[1] - cash.halfHeight) !== to) continue;
            const moved = outlineOf(to, flat, cash);
            if (higher.some(g => outlinesMeet(moved, outlineOf(g.p, g.q, g), 0))) continue;
            const check = port.restOf(world, cash.id, to, [0, 0, 0], projected);
            if (check && dist(check, to) < 1e-5) {
              shift = by;
              break;
            }
          }
        }
        if (!shift && onMoney > 0 && carryBy > 1e-4 && carryBy <= Math.min(...cash.flatHalf!) &&
            !pastHisLine(line, mid[0], mid[2]) && !pastHisLine(line, rest[0], rest[2]) &&
            own.some((o) => levelWith(underHand, o)) && !blocked(rest)) {
          const check = port.restOf(world, cash.id, rest, [0, 0, 0], projected);
          if (check && dist(check, rest) < 1e-4 && !blocked(check)) shift = sub(rest, underHand);
        } else if (!shift && own.some((o) => levelWith(rest, o))) {
          const top = own.filter((o) => meets(rest, o)).sort((x, y) => y.p[1] - x.p[1])[0]!;
          const far = Math.hypot(top.p[0] - rest[0], top.p[2] - rest[2]);
          const go = far - Math.min(...top.flatHalf!) + ON_ANOTHER_M;
          if (go > 0 && go <= Math.min(...cash.flatHalf!)) {
            const by: Vec3 = [((top.p[0] - rest[0]) / far) * go, 0, ((top.p[2] - rest[2]) / far) * go];
            const there = add(mid, by);
            const again = !pastHisLine(line, mid[0], mid[2]) && !pastHisLine(line, there[0], there[2])
              ? port.restOf(world, cash.id, [there[0], Math.max(there[1], top.p[1] + top.halfHeight + cash.halfHeight + ON_ANOTHER_M), there[2]], [0, 0, 0], projected)
              : null;
            if (again && Math.hypot(again[0] - there[0], again[2] - there[2]) < ON_ANOTHER_M && again[1] - low > ON_ANOTHER_M &&
              !blocked(again)) {
              shift = by;
              onMoney = again[1] - low;
            }
          }
        }
      }
      if (projected && cash.flatHalf) {
        // The wrist must stay above even a corner of a bundle until
        // the fingers open. A midpoint-only support disappears in one
        // tick on release and the empty hand snaps through the pile.
        const supports = everything(world).filter(o => o.id !== cash.id && o.where === "table" && isCash(o));
        const centre = shift ? add(mid, shift) : mid;
        const lift = stackLift(centre, { shape: cash, turn: projected, supports });
        onMoney = Math.max(onMoney, lift);
      } else if (cash.kind === "stack" && cash.flatHalf && !shift) {
        // A wager can just catch another offer with its corner, even
        // though the low, stationary forecast places it beside the offer.
        // Do not drive the closed hand into that edge, then snap the
        // empty wrist down when it opens. Finish the same descent half
        // a band above the missed support and let the table take the fall.
        const offers = port.playerMoney(world).filter(m => m.pastLine && m.id !== cash.id);
        const supports = everything(world).filter(o => o.kind === "stack" && o.where === "table" &&
          offers.some(m => m.id === o.id));
        const lift = stackLift(mid, { shape: cash, turn: laidQ, supports });
        if (lift > onMoney) overEdge = lift + cash.halfHeight;
      }
    }
    const rise = Math.max(onMoney, overEdge);
    const down = rise > 0 || shift ? { ...downOnFelt, p: add(downOnFelt.p, [shift ? shift[0] : 0, rise, shift ? shift[2] : 0]) } : downOnFelt;
    h.mode = "reach";
    // how far the hand rises where it has laid the thing down: PUT_UP_M, or until it is over what stands there
    const upAt = add(down.p, [0, PUT_UP_M, 0]);
    // AND OVER THE THING IT HAS LAID, WHERE THAT STANDS (the table's builder, 7:58 AM MT, Dec 6: "the hand does not
    // come away across a standing thing"). MEASURED before this, a merge with the table's 2380c62a, his glass held
    // by the right hand over the middle of his row and laid at the table's answer (-0.0905, 0.3233): the glass
    // stood still there 29 ticks after the button's up; the hand rose 0.051 m, its flat still 0.02 m under the
    // glass's top, went back 0.03 m toward the seat on ticks 42 to 46 and took the glass 48.8 mm with it, into
    // his row. The held thing is in the hand at this tick and hoverOver does not read it: so its own top where
    // it will stand is read here, by hoverOver's rule (the flat of the hand PUSH.overM over the top).
    const overOwn = laidThing && !laidThing.flat && laidThing.halfHeight >= 0.03 && 2 * laidThing.halfHeight <= ROUND_TALL_M ? feltY + 2 * laidThing.halfHeight + PUSH.belowM + PUSH.overM - rot(down.q, PUSH.grip)[1] - down.p[1] : 0;
    const pastRail = back && floorLift ? feltY + (port.layout(world).railRise ?? 0) + PUSH.belowM + PUSH.overM - down.p[1] : 0;
    const putUp = Math.max(PUT_UP_M, pastRail, overOwn, hoverOver(world, upAt, down.q)[1] - down.p[1], hoverOver(world, add(upAt, [0, 0, 0.03]), down.q)[1] - down.p[1]);
    // AND NOT BACK INTO WHAT STANDS BEHIND IT (the lead's B11352, Dec 18, 2026: "not sweeping props when letting go").
    // MEASURED before this, the same night (tests/hands.mouse-clearway.test.ts): the right hand laid a die at
    // (0.167, 0.318), rose to the wrist's 0.871 and went back its 0.03 m toward the seat; the beer bottle stood
    // 73 mm behind its grip point (the table pushes within 75), its top 0.970 over the flat's 0.838 to 0.888: the
    // flat took the bottle 26.6 mm and the bottle his glass 10.0 mm onto the rail. The rise above goes over what
    // stands low (hoverOver) and a bottle is gone round, not over: so where the step back would push (flatOn, the
    // table's own rule) the hand makes no step back, and is free where it has risen. Where it would not, the step
    // is the one it was.
    // AND NOT BACK INTO THE THING IT HAS JUST LAID (the lead's B11358 and B11375: "Continue withdrawal independent of
    // placement"). The held thing is not on the table when this is asked, so the rule above did not read it.
    // MEASURED before this (tests/hands.mouse-letgo.test.ts, night.later seed 1987): the right hand laid a beer
    // bottle (radius 30 mm, 0.740 to 0.970) from its side, the grip point 57 to 60 mm from the bottle's axis and the
    // bottle on the seat's side of it; risen 53 mm the flat (0.838 to 0.888) was still in the bottle's height, and
    // the step back took the bottle with it on 5 ticks, into his glass (the table's row "hit glass.You"). So the
    // thing is read where the hand lays it: as it lies in the hand now, carried to the laid wrist (as his cash is
    // read above). The rule, the step's ticks and its "free" are the same: a hand that makes no step back waits
    // the step's ticks where it rose and is free on the tick it was free before.
    const wristNow = world.hands[side].wrist;
    const laidAt: ThingShape[] = laidThing && !laidThing.flat ? [{ ...laidThing, p: add(down.p, rot(down.q, rot(qConj(wristNow.q), sub(laidThing.p, wristNow.p)))) }] : [];
    const backM = flatOn([...standsOn(world, laidThing ? laidThing.id : null), ...laidAt], { p: add(down.p, [0, putUp, 0]), q: down.q }, { p: add(down.p, [0, putUp, 0.03]), q: down.q }, 0.006).hit ? 0 : 0.03;
    // TO A FREE PLACE THE HAND GOES ACROSS FIRST, THEN DOWN (the lead's B1603, 3: "on the way no tick puts the thing
    // inside a standing thing"). MEASURED before this, the table of 5014ca3f, the keys held at (0.2, 0.3), 47 mm from
    // his glass's axis, the answer 51.00 mm off: on the straight way down to it the keys were under the glass's top
    // with their circle over the glass's on 3 ticks, 12.26 mm at the deepest.
    let across: HandPose | null = null;
    if (laidThing?.kind === "keys" && freed && laid === freed) {
      for (const o of underKeys(world, laidThing)) {
        const high = o.p[1] + o.halfHeight + laidThing.halfHeight + len(carriedAt(gripFor(side, laidThing))) + HELD_CLEAR_M;
        if (high <= shoulderNow(side, c)[1]) glassHigh = Math.max(glassHigh ?? h.p[1], high);
      }
    }
    if (glassHigh !== undefined) {
      across = { ...down, p: [down.p[0], glassHigh, down.p[2]] };
    } else if ((back || aside || (freed && laid === freed)) && h.p[1] > down.p[1] + 1e-4) {
      let p: Vec3 = [down.p[0], h.p[1], down.p[2]];
      if (back) p = onArm(side, p);
      else if (aside) p = [down.p[0], h.p[1], down.p[2]]; // (within the arm at every step of it: asked in asideOf)
      else if (floorLift) {
        // Keep the final descent vertical over a free place instead of
        // cutting through its neighbour on the way down from the rail.
        const S = shoulderNow(side, c);
        const room = (ARM_FULL_M - 1e-6) ** 2 - (p[0] - S[0]) ** 2 - (p[2] - S[2]) ** 2;
        p = [p[0], Math.min(p[1], S[1] + Math.sqrt(Math.max(0, room))), p[2]];
      }
      across = { ...down, p };
    }
    // THE TURN BACK IS MADE ABOUT THE BOX (the lead's B10752, B10765: "without teleport", "the descent is smooth"). Where
    // backToFloor asks the turn it lay in, the first phase of the way (across at the hand's height; the way down where
    // there is none across) turns the hand about the box's own middle, so the box goes the same straight way as before
    // and turns on it; and that phase is given the ticks for it: no tick of it turns the box over RETURN_TURN_RAD_S,
    // and the turn of one tick differs from the tick before by no more than RETURN_TURN_RAD_S2 allows (MEASURED on the
    // compact box, 16.65 degrees owed in 10 ticks: 0.64 degrees from one tick to the next).
    // MEASURED with the turn on the plain phase (the stock boombox back to its served place, 81.51 degrees owed): 10.77
    // degrees and 50.4 mm in one tick, the box's middle swung off its line by the wrist's straight way.
    const owed = ((back && floorLift) || aside) && laidThing ? qAngle(h.q, down.q) : 0;
    const about: Vec3 | null = owed > 1e-9 && laidThing ? rot(qConj(h.q), sub(laidThing.p, h.p)) : null;
    const turnTicks = about ? Math.ceil(Math.max((EASE_BOTH_TOP * owed) / RETURN_TURN_RAD_S, Math.sqrt((EASE_BOTH_PULL * owed) / RETURN_TURN_RAD_S2)) * hz) : 0;
    // (onto money with no way across given above: up where the hand is to the height it lays at, if it is under
    // that, then across at that height, then down; so the held thing does not come at the pile from its side)
    // (UP WITH THE TURN THE HAND HAS, the turn to the lay-down's on the way across. MEASURED with the lay-down's turn
    // asked on the way up, tests/table.award-early-pickup.test.ts, T, his roll 1.7 mm beside the stack he holds:
    // the turn swung the stack 28 mm across the felt as it rose, into the roll on 4 ticks (+260..+263, about 12 mm
    // inside its circle, under its top). With the hand's own turn the stack's seat in the hand rises straight up.
    // What the level hold does with it in the hand is its own (src/hands/system.ts, LEVEL_LAID): it comes up out
    // of its low seat as the hand rises over the roll's top and down into it again over the pile.)
    const upFirst: HandPose | null = !across && onMoney > 0 && h.p[1] < down.p[1] - 1e-4 ? { ...down, q: h.q, p: [h.p[0], down.p[1], h.p[2]] } : null;
    const overMoney: HandPose | null = !across && onMoney > 0 ? { ...down, p: [down.p[0], Math.max(h.p[1], down.p[1]), down.p[2]] } : null;
    const from = across ? across.p : overMoney ? overMoney.p : h.p;
    const liftGlass: HandPose | null = glassHigh !== undefined && glassHigh > h.p[1] + 1e-4 ?
      { ...down, q: laidThing?.kind === "keys" ? h.q : down.q, p: [h.p[0], glassHigh, h.p[2]] } : null;
    play(h, [
      ...(liftGlass ? [{ to: liftGlass, ticks: Math.max(1, reachTicks(h.p, liftGlass.p)) }] : []),
      ...(across ? [{ to: across, ticks: Math.max(1, reachTicks(liftGlass?.p ?? h.p, across.p), turnTicks), ...(about ? { about } : {}) }] : []),
      ...(upFirst ? [{ to: upFirst, ticks: Math.max(1, reachTicks(h.p, upFirst.p)) }] : []),
      ...(overMoney ? [{ to: overMoney, ticks: Math.max(1, reachTicks(upFirst ? upFirst.p : h.p, overMoney.p)) }] : []),
      { to: down, ticks: Math.max(ticks(0.15), reachTicks(from, down.p), across ? 0 : turnTicks), ...(about && !across ? { about } : {}) },
      { ticks: ticks(0.05) },
      { to: { ...down, pinch: 0, curl: CURLS.open }, ticks: ticks(0.1), holds: null },
      // UP FIRST, THEN BACK (the lead's B1382, 6: a bet moves no other thing over 5 mm). MEASURED before this, real
      // table, seed 2: the left hand that had laid a stack at (-0.04, 0.09), its wrist 60 mm from his ashtray's
      // middle, came away up 0.04 m and back 0.03 m at once and pushed the ashtray 12.5 mm. The table pushes only
      // with an empty hand that moves across the felt (src/scenes/table/queries.ts, pushWith): so the hand rises
      // where it is, PUT_UP_M, and goes back only then.
      // AND OVER A THING THAT STANDS BESIDE IT (the lead's B1545, 3: "the standing thing moves 0 mm"). MEASURED before
      // this, the table of 3b5b7123, the bound on: the keys carried by the left hand to (0.2, 0.3), 47 mm from his
      // glass's axis, and let go: the table sent the keys home from the let-go, and the empty hand, its wrist at
      // (0.161, 0.836, 0.366), 85 mm from the glass's axis and 11 mm over its top, went back 28 mm toward the seat
      // and took the glass 48.8 mm with it. So the hand rises where it is until its flat is over what stands
      // within its reach there and where it goes back to (hoverOver, the idle hover's own rule), at the same
      // speed as before, and goes back only then.
      { to: { ...down, pinch: 0, curl: CURLS.open, p: add(down.p, [0, putUp, 0]) }, ticks: Math.max(ticks(0.12), Math.ceil((putUp / PUT_UP_M) * ticks(0.12))) },
      { to: { ...down, pinch: 0, curl: CURLS.open, p: add(down.p, [0, putUp, backM]) }, ticks: ticks(0.08), lift: 0.006, then: "free", putDownEnd: h.holds,
        ...(side === "right" && TURNS[h.turn] === "up" && laidThing?.kind === "fan" ? { showFan: true } : {}),
        ...(floorLift && back && h.tookAt && laidThing ? {floorPlace: floorPlaceOf(h, down, laidThing.p, h.tookAt[1])} : {}) },
    ]);
    // A clear gap for the opener can be beyond the seated shoulder.
    // Follow the actual down pose with the body, not a shorter wrist
    // path to a different (possibly occupied) patch of felt.
    const last = h.line.at(-1);
    // A drag may already be supported before release. Keep that same
    // shoulder through the empty hand's vertical clearance and withdrawal.
    if (laidThing?.kind === "bottle_opener" && h.stackEye && last && len(s.lean)) {
      last.openerLean = s.lean;
    } else if (laidThing?.kind === "bottle_opener" && laid === freed && last && HOVER.onArm && !BOUND.on &&
        !s.leanTo && !s.pressReach && !s.recline && !s.looking && !len(s.lean) &&
        !s[other(side)].holds && !s[other(side)].line.length &&
        dist(down.p, shoulderNow(side, c)) > ARM_FULL_M) {
      const by = leanFor(side, down.p), shoulder = add(shoulderOf(side, c), by);
      if (headClear(world, add(seatHead, by)) &&
          h.line.every(step => !step.to || dist(step.to.p, shoulder) <= ARM_FULL_M - 1e-6))
        last.openerLean = by;
    }
  };
  /** The ticks over which a carry that a line has just begun comes up to its lag (0.2 s). */
  const CARRY_EASE_TICKS = 12;
  /** The ticks of those after which the lag is whole (the share's curve, where the carry's step is made). */
  const CARRY_FULL_TICKS = 10;
  /** How far a hand that has laid a thing down rises before it goes back, metres: the flat of the hand (PUSH.grip and PUSH.belowM under it) is then over a thing 0.03 m tall beside it (the ashtray). */
  const PUT_UP_M = 0.05;
  const knock = (world: Readonly<World>, side: HandSide) => {
    const h = s[side];
    const a = side === s.active ? aim() : ([side === "left" ? -0.12 : 0.22, feltY, 0.36] as Vec3);
    // Keep the knock on the player's side of the felt (z > 0) and inside the felt radius
    // (clear of the raised rail), even when the mouse pointer is aimed across the table.
    const feltR = port.layout(world).feltRadius ?? c.seat.tableDiameterM / 2;
    const z = clamp(a[2], 0.1, 0.44);
    const maxR = Math.max(0.12, feltR - 0.05);
    const maxX = Math.sqrt(Math.max(0, maxR * maxR - z * z));
    let aimed: Vec3 = [clamp(a[0], -maxX, maxX), feltY, z];
    // THE KNOCK STAYS ON THE ARM (ruling B1319, 4: a hand never goes past its leaned reach). MEASURED before this, in
    // the aim sweep of tests/hands.playthrough.test.ts: a knock aimed across the table took the wrist 0.9773 m from
    // its shoulder. With the bound on the fist comes down on the felt toward the aim, no farther than the wrist
    // goes over it and into it within the bound.
    // With the optional reach bound off, the drawn upper arm and forearm still have a finite length.
    // Test both ends of the strike, just as for a bounded reach.
    const within = (p: Vec3): boolean => {
      if (!HOVER.onArm) return true;
      const S = shoulderNow(side, c);
      const most = BOUND.on ? BOUND_FULL_M - 0.002 : ARM_FULL_M - 1e-6;
      return dist(knockPose(side, c, p, 0.06).p, S) <= most && dist(knockPose(side, c, p, -0.006).p, S) <= most;
    };
    if (!within(aimed)) {
      const near: Vec3 = [side === "left" ? -0.12 : 0.22, feltY, 0.36];
      for (let i = 1; i <= 40 && !within(aimed); i++) aimed = tidy3([lerp(aimed[0], near[0], 0.05), feltY, lerp(aimed[2], near[2], 0.05)]);
    }
    // on bare felt: a strike that lands on his cards or his glass is no knock, so the fist goes to the bare spot nearest the aim
    const onFelt = (p: Vec3): boolean => p[2] >= 0.1 && p[2] <= 0.44 && Math.hypot(p[0], p[2]) <= maxR && within(p);
    let at = bareSpotNear(port, world, side, c, aimed, onFelt);
    let over = knockPose(side, c, at, 0.06);
    // THE WAY TO THE KNOCK IS KEPT CLEAR OF WHAT STANDS ON THE TABLE, as the way to a thing is (grab, the lead's B11348
    // and B11352; B11389: "Empty hand must not push on a scheduled approach"; B11402). MEASURED before this, the whole
    // table, seed 1987, his turn after his ante, nothing bought (tests/hands.mouse-knockway.test.ts): the pointer at
    // rest over (0.2, 0.12), brought to (0.44, 0.12) in 6 ticks and the knock key; the empty right hand went level to
    // over the knock and its flat took the whiskey bottle 1875 mm, off the table, broken on the floor; from (0.45, 0.05)
    // to (0.2, 0.1) it took the bottle 854 mm across the felt. Only where the table would push with the flat on that
    // leg (flatOn; a leg that pushes nothing is left as it was, to the bit):
    //   the fist takes the bare spot nearest the aim whose own straight leg pushes nothing, no tick added;
    //   where there is none, the hand goes straight up where it is, crosses with its flat PUSH.overM over the top of
    //   every such thing and comes straight down to over the knock, if those legs push nothing and stay in the reach
    //   (MEASURED: 24 ticks more; tests/hands.playthrough.test.ts waits 61 ticks for a knock and has 13 to spare).
    let way: Phase[] = [{ to: over, ticks: reachTicks(h.p, over.p), lift: 0.02 }];
    const stand = standsOn(world, null);
    if (stand.length > 0 && flatOn(stand, h, over, 0.02).hit) {
      // (the spots are first read flat, the grip point straight from where it is to where the knock has it over the
      // spot, against the things as tall as the flat goes: MEASURED with the leg walked at every spot, 25.6 and
      // 47.5 ms on the knock's tick. The leg is walked, as it is played, only to the spots that pass, WALKS at most.)
      const from = add(h.p, rot(h.q, PUSH.grip));
      const gripBy = sub(add(over.p, rot(over.q, PUSH.grip)), at);
      const tall = stand.filter((o) => o.p[1] + o.halfHeight >= Math.min(from[1], at[1] + gripBy[1]) - PUSH.belowM);
      const mayPush = (p: Vec3): boolean => {
        const bx = p[0] + gripBy[0] - from[0];
        const bz = p[2] + gripBy[2] - from[2];
        const far = Math.hypot(bx, bz);
        if (far < 1e-6) return false;
        for (const o of tall) {
          const room = o.radius + PUSH.radiusM + PUSH.clearM;
          const ox = o.p[0] - from[0];
          const oz = o.p[2] - from[2];
          const along = (ox * bx + oz * bz) / far;
          const aside2 = ox * ox + oz * oz - along * along;
          if (along > 0 && aside2 <= room * room && along - Math.sqrt(room * room - aside2) < far) return true;
        }
        return false;
      };
      const WALKS = 24;
      let walked = 0;
      const spot = bareSpotNear(port, world, side, c, aimed, (p) => onFelt(p) && !mayPush(p) && walked++ < WALKS && !flatOn(stand, h, knockPose(side, c, p, 0.06), 0.02).hit);
      const overSpot = knockPose(side, c, spot, 0.06);
      if (!flatOn(stand, h, overSpot, 0.02).hit) {
        at = spot;
        over = overSpot;
        way = [{ to: over, ticks: reachTicks(h.p, over.p), lift: 0.02 }];
      } else {
        const y = Math.max(flatOn(stand, h, over, 0).wristY, over.p[1], h.p[1]);
        const top: HandPose = { ...over, p: tidy3([over.p[0], y, over.p[2]]) };
        const rise: HandPose | null = h.p[1] < y - 1e-6 ? { ...over, q: h.q, p: tidy3([h.p[0], y, h.p[2]]) } : null;
        const sh = shoulderNow(side, c);
        // (no farther from the shoulder than the bound, or with the bound's flag off than the knock itself takes the wrist)
        const most = BOUND.on ? BOUND_FULL_M : Math.max(ARM_FULL_M, dist(over.p, sh), dist(h.p, sh));
        const clear = !(rise && flatOn(stand, h, rise, 0).hit) && !flatOn(stand, rise ?? h, top, 0).hit && !flatOn(stand, top, over, 0).hit;
        if (clear && dist(top.p, sh) <= most && (!rise || dist(rise.p, sh) <= most))
          way = [...(rise ? [{ to: rise, ticks: reachTicks(h.p, rise.p) }] : []), { to: top, ticks: reachTicks(rise ? rise.p : h.p, top.p) }, ...(top.p[1] > over.p[1] + 1e-6 ? [{ to: over, ticks: reachTicks(top.p, over.p) }] : [])];
      }
    }
    const into = knockPose(side, c, at, -0.006);
    play(h, [
      ...way,
      { ticks: ticks(0.05) },
      { to: into, ticks: ticks(0.08), ease: "in" },
      { to: over, ticks: ticks(0.16), ease: "out", lift: 0.004,
        ...(world.mode === "live" ? { keyboardKnockStep: world.game.stepNumber } : {}) },
    ]);
  };
  /** The watch is up before him and the right hand is free to press it. */
  const watchReady = (): boolean => s.watchUp && s.right.mode === "free" && s.right.line.length === 0 && dist(s.left.p, watchPose(c, headAt).p) < 0.004;
  // Intersect the visible dial, not the whole cuff or a fixed patch of the screen.
  const hitsGlass = (world: Readonly<World>, x = s.x, y = s.y): boolean => {
    if (!world.ui.watchUp || s.active !== "right" || s.looking || s.seatReturn ||
        s.right.holds !== null || world.hands.right.holds !== null || world.hands.left.holds !== null) return false;
    const wrist = world.hands.left.wrist;
    const button = watchButton(wrist, c);
    const center = add(wrist.p, rot(wrist.q, button.at));
    const normal = rot(wrist.q, button.out);
    const d = ray(x, y), facing = dot(d, normal);
    if (facing >= -1e-6) return false;
    const t = dot(sub(center, headAt), normal) / facing;
    return t > 0 && dist(add(headAt, scale(d, t)), center) <= WATCH_SEAT.dialDiameterMm / 2000;
  };
  const onGlass = (world: Readonly<World>) => watchReady() && hitsGlass(world);
  const press = (item: "watch" | "seat" | "leave", stays: boolean) => {
    const h = s.right;
    if (item === "watch") s.watchAway = true;
    const wrist: Pose = { p: s.left.p, q: s.left.q };
    const ready = authoredPressPose(c, wrist, item, 0.05, true);
    const over = authoredPressPose(c, wrist, item, 0.05);
    const on = authoredPressPose(c, wrist, item, 0);
    const to: Phase[] = [
      { to: ready, ticks: reachTicks(h.p, ready.p), lift: 0.03 },
      { to: over, ticks: reachTicks(ready.p, over.p) },
      { to: on, ticks: ticks(0.18), lift: 0.003, then: stays ? "press" : undefined },
    ];
    h.stay = on;
    h.mode = "reach";
    if (h.line[0]?.aboveWatch === item) play(h, to.slice(-1)); // same label: only the descent remains
    else play(h, stays ? to : [...to, { ticks: ticks(0.2) }, ...away(item)]);
  };
  const away = (item: "watch" | "seat" | "leave"): Phase[] => {
    const wrist: Pose = { p: s.left.p, q: s.left.q };
    const ready = authoredPressPose(c, wrist, item, 0.05, true);
    const over = authoredPressPose(c, wrist, item, 0.05);
    const dial = item === "watch" ? { dialReturnFrom: s.tick } : {};
    return [
      { ...dial, to: over, ticks: ticks(0.18), lift: 0.003 },
      { ...dial, to: ready, ticks: reachTicks(over.p, ready.p), then: "free" },
    ];
  };

  const releaseWatch = () => {
    const what = s.watchKey;
    delete s.watchKey;
    const h = s.right;
    if (!what || (h.mode !== "press" && !h.line.some(p => p.then === "press"))) return;
    s.watchAway = true;
    h.mode = "reach";
    const on = h.stay;
    h.stay = null;
    const clear = authoredPressPose(c, s.left, what, 0.014);
    const back = away(what);
    if (h.line.length > 1) {
      // Keep the safe approach and its clock, not the final press. Finishing
      // that press after key-up flashes hold progress and delays a retry.
      const last = h.line.length - 1;
      h.line[last] = { ...h.line[last], to: clear, then: undefined, aboveWatch: what };
      h.line.push(...back);
    } else {
      // Contact can begin before the last descent tick. Clear its radius
      // immediately on release or blur, but never move closer to do so.
      if (on && dist(h.p, on.p) < dist(clear.p, on.p)) back.unshift({ to: clear, ticks: 1 });
      play(h, back);
    }
  };
  // The printed pad, not the words, the contact tolerance or the whole sheet.
  // A free hand reads the standing guide on the actual left wrist. A grip or
  // fold can move that guide: do not arm from a resting or remembered screen box.
  const padAt = (world: Readonly<World>) => {
    if (!s.watchUp || !world.ui.watchUp || !world.ui.helpOpen || world.ui.helpFold?.foldedDown ||
        world.mode !== "live" || world.ui.screen !== "seated" || world.game.over || world.hands.autoplay ||
        options.fovDegrees !== fovDeg || options.aspect !== aspect || s.tick !== world.tick ||
        s.active !== "right" || s.button || s.looking || s.leanTo || len(s.lean) || s.recline ||
        s.xrReturn || s.seatReturn || s.pressReach || s.helpWaits || s.watchWaits ||
        !world.hands.left.tracked || !world.hands.right.tracked || world.hands.more.bodyWithHead ||
        world.hands.more.watch.waitForClear || dist(world.hands.head.p, headAt) > 1e-5 ||
        qAngle(world.hands.head.q, headTurn()) > 0.002) return null;
    const sheet = helpSheetAt(world, c), layout = helpOnWrist(c);
    if (!sheet || sheet.heightM !== layout.heightM) return null;
    const normal = rot(sheet.q, [0, 0, 1]), d = ray(), facing = dot(normal, d);
    if (!(facing < -1e-6)) return null;
    const t = dot(sub(sheet.p, headAt), normal) / facing;
    if (!(t > 0)) return null;
    const local = rot(qConj(sheet.q), sub(add(headAt, scale(d, t)), sheet.p));
    for (const item of ["seat", "leave"] as const) {
      const spot = layout.spots[item === "seat" ? "setSeat" : "leave"];
      const off = sub(spot.at, layout.foot);
      if (Math.abs(local[0] - dot(off, layout.right)) <= spot.halfRightM &&
          Math.abs(local[1] + sheet.heightM / 2 - dot(off, layout.up)) <= spot.halfUpM) return item;
    }
    return null;
  };
  const padOccupied = (w: Readonly<World>) => s.left.holds || s.right.holds || w.hands.left.holds || w.hands.right.holds;
  // Like a printed pad, only accept the actual seated view. Never borrow a busy hand
  // or wait for something to be dropped. The one thing allowed to move is the dial.
  const freeLift = (w: Readonly<World>) =>
    s.tick === w.tick && w.mode === "live" && w.ui.screen === "seated" && !w.game.over &&
    !w.hands.autoplay && w.hands.left.tracked && w.hands.right.tracked && !w.hands.more.bodyWithHead &&
    !w.hands.more.watch.waitForClear && !w.hands.more.watch.touching && !w.ui.helpOpen &&
    options.fovDegrees === fovDeg && options.aspect === aspect && dist(w.hands.head.p, headAt) <= 1e-5 &&
    qAngle(w.hands.head.q, headTurn()) <= 0.002 && !s.looking && !s.seatReturn && !s.xrReturn &&
    !s.leanTo && !len(s.lean) && !s.recline && !s.button && !s.pressReach && !s.feltTap &&
    !s.pad && !s.watchKey && !s.watchAway && !s.watchWaits && !s.helpWaits && !s.gripDown &&
    s.watchUp && s.active === "right" && s.left.mode === "watch" && s.right.mode === "free" &&
    !s.left.line.length && !s.right.line.length && !s.left.stroke && !s.right.stroke && !padOccupied(w);
  const dropLift = () => {
    if (s.dialLift === "down") s.dialLift = "spent";
    else if (s.dialLift !== "spent") delete s.dialLift;
  };
  const disarmPad = () => {
    if (!s.pad || s.pad === "spent") return;
    releaseWatch();
    s.pad = "spent";
  };
  const checkPad = (world: Readonly<World>) => {
    const pad = s.pad;
    if (!pad || pad === "spent") return;
    const wrist = world.hands.left.wrist;
    if (padOccupied(world) || s.watchKey !== pad.item || pad.since !== world.ui.helpSince || s.yaw !== pad.yaw || s.pitch !== pad.pitch ||
        dist(wrist.p, pad.wrist.p) > 1e-5 || qAngle(wrist.q, pad.wrist.q) > 0.002 || padAt(world) !== pad.item) disarmPad();
  };
  const visitPad = (world: Readonly<World>, { x, y }: { x: number; y: number }) => {
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 1 || Math.abs(y) > 1) return disarmPad();
    s.x = x;
    s.y = y;
    checkPad(world);
  };
  const latch = (h: Hand) => {
    delete h.regrab;
    delete h.switchedAway;
    delete h.stayLean;
    h.stay = { p: h.p, q: h.q, pinch: h.pinch, curl: h.curl };
    h.mode = "latched";
  };
  const latchCarry = (world: Readonly<World>, side: HandSide, h: Hand) => {
    latch(h);
    // A latched wrist would otherwise keep pouring after the tip key
    // was let go. Stand the vessel back up where it is, not at the aim.
    const vessel = h.tip > 0 ? held(world, h) : null;
    h.tipping = false;
    if (vessel && !vessel.flat) h.stay = carryPose(side, c, vessel, vessel.p);
  };
  // A hand switch can fall on either side of contact. Stop the outgoing
  // pickup now, before a queued close can acquire anything in the background.
  // An object already in the fingers stays there until a fresh press.
  const stopPickup = (world: Readonly<World>, side: HandSide) => {
    const h = s[side];
    delete h.switchedAway;
    play(h, []);
    if (h.nut || h.calls) h.holds = world.hands[side].holds;
    h.calls = null;
    h.nut = false;
    if (h.holds !== null) latch(h);
    else {
      delete h.inspect;
      h.mode = "free";
    }
  };
  const raiseWatch = () => {
    delete s.watchDownAt;
    s.watchUp = true;
    s.left.mode = "watch";
    s.active = "right";
    s.lent = null;
  };
  const lowerWatch = () => {
    s.watchUp = false;
    s.watchDownAt = s.tick;
    s.left.mode = "free";
  };
  const closedDial = (world: Readonly<World>) => {
    const watch = world.hands.more.watch;
    return s.tick === world.tick && world.ui.screen === "seated" && !world.game.over && !world.game.view?.nightOver &&
      s.watchUp && s.watchAway && world.ui.watchUp && !world.ui.helpOpen && watch.helpAt === world.ui.helpSince &&
      !watch.touching && !watch.waitForClear && !s.button && !s.looking && !s.watchKey && !s.pad && !s.seatReturn &&
      s.left.mode === "watch" && !s.left.line.length && !s.right.stroke && !s.right.sendTo &&
      s.left.holds === null && s.right.holds === null && world.hands.left.holds === null && world.hands.right.holds === null;
  };
  // Only a committed put-down may finish on behalf of W, never a grab,
  // latched grip, tool stroke or unrelated reach.
  const freeOrReturning = (h: Hand, holds: string | null) => {
    if (!h.line.length) return h.mode === "free" && h.holds === null && holds === null;
    const id = h.line[h.line.length - 1]?.putDownEnd;
    return id !== undefined && (holds === null || holds === id) && (h.holds === null || h.holds === id);
  };
  const canWait = (world: Readonly<World>) =>
    freeOrReturning(s.left, world.hands.left.holds) && freeOrReturning(s.right, world.hands.right.holds);
  const cancelWait = () => {
    delete s.watchWaits;
    if (s.helpWaits === "putDown") s.helpWaits = false;
  };
  /**
   * THE ORDER SAL STILL SLIDES (the lead's B10681; world.shop.serve, the shop's own word, read and never written):
   * the tick his slide of this thing ends, or 0 for any other thing and for one he has let go. MEASURED before this,
   * night.later seed 1987, clippers, tests/shop.slidepress.test.ts: leaned, the thing inside the arm, a press 25 or
   * 20 ticks before it was served sent the hand to where the thing was on that tick, 171 or 114 mm from where it
   * came to rest; the hand closed on nothing and went free, and the button held on took nothing.
   */
  const slideEnds = (world: Readonly<World>, id: string): number => {
    const serve = (world as { shop?: { serve?: { uid: string; phase: string; since: number } | null } }).shop?.serve;
    if (!serve || serve.phase !== "sliding" || (id !== serve.uid && !id.startsWith(`${serve.uid}.`))) return 0;
    return serve.since + ticks(c.shop.slideAcrossSeconds);
  };
  /** The tick the hand sent for this thing now would name its hold on: grab's own line read, and the hand put back as it was. */
  const holdNamedOn = (world: Readonly<World>, side: HandSide, shape: ThingShape): number => {
    const h = s[side];
    const was = { ...h };
    grab(world, side, shape);
    const at = h.line.findIndex((ph) => ph.holds === shape.id);
    const on = at < 0 ? -1 : world.tick + 1 + h.line.slice(0, at).reduce((n, ph) => n + ph.ticks, 0);
    for (const k of Object.keys(h) as (keyof Hand)[]) if (!(k in was)) delete h[k];
    Object.assign(h, was);
    return on;
  };
  const stopPressReach = () => {
    const request = s.pressReach;
    if (!request) return;
    const h = s[request.side];
    if (request.sent && h.holds === null && h.mode === "reach" && h.line.some(p => p.holds === request.id)) {
      play(h, []);
      h.mode = "free";
    }
    if (len(s.lean)) s.reachReturn = request.side;
    delete s.pressReach;
  };
  // Only a finished Tab hold can travel with the other shoulder. Check
  // the table's grip too: the dealer can reclaim money during the dwell.
  const parkedStack = (world: Readonly<World>, side: HandSide) => {
    const h = s[side];
    return h.mode === "latched" && h.stay && !h.line.length && !h.follow && !h.stroke && !h.sendTo &&
      !h.regrab && h.holds && world.hands[side].holds === h.holds && desktopStack(held(world, h)) ? h.holds : null;
  };
  const requestReach = (side: HandSide, shape: ThingShape, kind: "glass" | "stack" | "keys") => {
    const grip = graspPose(side, c, shape).p;
    const lean = leanFor(side, grip);
    if (dist(grip, add(shoulderOf(side, c), lean)) > ARM_FULL_M) return;
    s.pressReach = { id: shape.id, kind, side, at: [...shape.p], lean, begin: s.tick + ticks(0.1), sent: false, x: s.x, y: s.y };
  };
  const approachPressed = (world: Readonly<World>) => {
    const request = s.pressReach;
    if (!request) return;
    const { id, kind, side, at, lean, begin, sent } = request;
    const h = s[side];
    const anchored = kind === "keys" && sent && h.holds === id;
    if (s.tick !== world.tick || s.active !== side || (!s.button && !anchored) || s.looking || s.watchUp ||
        s.recline || s.leanTo || world.ui.screen !== "seated" || world.game.over) return stopPressReach();
    if (anchored && (h.mode === "reach" || h.mode === "carry")) return;
    // Stay leaned until the grip closes. Then the ordinary carry follows the arm home.
    if (sent && h.mode !== "reach") return stopPressReach();
    if (sent && h.holds === id) return;
    const g = port.shape(world, id);
    if (!g || g.where !== "table" || g.kind !== kind || g.reserved || dist(g.p, at) > 1e-6 ||
        world.hands[side].holds) return stopPressReach();
    const away = other(side);
    if (request.offeredRing) {
      if (!world.game.view?.player?.hasKeys || s[away].holds || world.hands[away].holds ||
          (request.ownRing ? g.owner !== "You" || g.reserved || port.keysOverLine?.(world) :
            world.game.view.stage !== "keys_offer" || !comesBack(world, g))) return stopPressReach();
    } else if (kind === "stack" && request.beside) {
      if (parkedStack(world, away) !== request.beside) return stopPressReach();
    } else if (kind === "keys" ? world.game.view?.stage !== "ante" || !desktopStack(held(world, s[away])) ||
        !s[away].holds || world.hands[away].holds !== s[away].holds : world.hands[away].holds) return stopPressReach();
    if (kind === "stack" && (!desktopStack(g) || !port.playerMoney(world).some(m => m.id === id) ||
        !everything(world).some(t => t.id === id))) return stopPressReach();
    if (kind === "roll") {
      // Its ordinary line and shoulder travel together. Check at closure,
      // not when the destination first comes within the arm.
      const close = h.line[0];
      if (close?.holds !== id) return;
      if (!close.to || dist(close.to.p, h.p) > 1e-6 || dist(h.p, shoulderNow(side, c)) > ARM_FULL_M) return stopPressReach();
    } else {
      if (sent || s.tick < begin) return;
      if (h.mode !== "free" || h.line.length || h.follow || h.holds !== null) return stopPressReach();
      if (dist(s.lean, lean) > 1e-6) return;
    }
    const here = screenOf(g.p);
    if (!here || Math.abs(here[0]) > 1 || Math.abs(here[1]) > 1 ||
        dist(graspPose(side, c, g).p, shoulderNow(side, c)) > ARM_FULL_M) return stopPressReach();
    // Revalidate visibility from the leaned position, never redirect the grab to an occluder.
    const [x, y] = [s.x, s.y];
    [s.x, s.y] = here;
    const clear = !pullPointed(world) && !theirsPointed(world) && pointed(world, side)?.id === id &&
      (kind !== "roll" || onRestingCash(world, g));
    [s.x, s.y] = [x, y];
    if (!clear) return stopPressReach();
    if (kind === "roll") return;
    request.sent = true;
    if (kind === "keys") s.ringArm = side;
    grab(world, side, g);
  };
  const freeForCamera = (side: HandSide) => {
    const hand = s[side];
    return s.active === side && s.lent === null && !s.watchUp && !s.recline && !s.looking &&
      hand.mode === "free" && hand.holds === null && !hand.line.length && !hand.follow;
  };
  const restingCamera = (world: Readonly<World>, shape: ThingShape) =>
    shape.kind === "camera" && shape.id.startsWith("bought.") && !shape.reserved &&
    shape.where === "table" && port.settledOnTable?.(world, shape.id) === true;
  // E moves the eye, not the pointer. On a miss only, try the same camera
  // from the new eye. Never move the actual cursor or enlarge a catch.
  const cameraAfterLean = (world: Readonly<World>, side: HandSide, id: string): ThingShape | null => {
    if (!s.leanTo || !freeForCamera(side) || world.ui.screen !== "seated" || world.game.over) return null;
    const targets = aimTargets(world);
    const shape = targets.find(o => o.id === id);
    if (!shape || !restingCamera(world, shape) || dist(shape.p, s.leanTo) > 1e-7 ||
        dist(graspPose(side, c, shape).p, shoulderNow(side, c)) > ARM_FULL_M) return null;
    const at = screenOf(shape.p);
    if (!at || Math.abs(at[0]) > 1 || Math.abs(at[1]) > 1) return null;
    const to = sub(shape.p, headAt), d = norm(to);
    if (pointedFrom(world, side, headAt, d)?.id !== id || pullPointed(world, d) ||
        theirsPointed(world, d) || facePointed(world, side, d)) return null;
    // Include reserved objects and the corners of boxes the picker ranks
    // by centre. Even a stationary press cannot take through another prop.
    const depth = len(to);
    for (const o of targets) {
      if (o.id === id) continue;
      const q = qConj(o.q), [x, z] = o.flatHalf ?? o.rollHalf ?? [o.radius, o.halfLength ?? o.radius];
      const hit = boxEntry(rot(q, sub(headAt, o.p)), rot(q, d), o.boxHalf ?? [x, o.halfHeight, z]);
      if (hit !== null && hit <= depth) return null;
    }
    return shape;
  };
  const take = (world: Readonly<World>, event: MouseEvent, eventTick = s.tick) => {
    if (s.shutter && (event.type === "cancel" || event.type === "up" || event.type === "down" ||
        (event.type === "key" && event.down && doOf(event.code) === "switch"))) delete s.shutter;
    // A second W cancels the pending toggle. Key-up is part of the first
    // tap; blur/hidden sends cancel even when no mouse button is down.
    if (s.lowerAfterClose) {
      if (event.type === "key" && event.down && mouseTakesKey(world, event.code, !!event.focused)) {
        delete s.lowerAfterClose;
        if (doOf(event.code) === "watch") return;
      } else if (event.type === "cancel" || event.type === "down" || event.type === "wheel" ||
          (event.type === "move" && (event.x !== s.x || event.y !== s.y))) delete s.lowerAfterClose;
    }
    if (s.dialLift) {
      if (event.type === "cancel") delete s.dialLift;
      else if (event.type === "wheel" || (event.type === "key" && event.down)) dropLift();
      else if (event.type === "down") {
        if (s.dialLift === "down" || s.dialLift === "spent") return;
        if (s.dialLift === "rising" && !event.shift && !watchReady() && freeLift(world) && hitsGlass(world)) {
          s.dialLift = "down";
          return; // No grab or look through the dial.
        }
        dropLift();
      } else if (event.type === "move") {
        if (s.dialLift === "down" && (event.padPath?.some(p => !hitsGlass(world, p.x, p.y)) ||
            !hitsGlass(world, event.x, event.y))) dropLift();
        if (s.dialLift === "wait" && (event.x !== s.x || event.y !== s.y)) dropLift();
      } else if (event.type === "up" && (s.dialLift === "down" || s.dialLift === "spent")) {
        if (s.dialLift === "down" && freeLift(world) && hitsGlass(world)) s.dialLift = "wait";
        else delete s.dialLift;
        return;
      }
    }
    if (s.pad) {
      if (event.type === "move") {
        // Only an armed pad observes intermediate samples. Once disarmed,
        // coming back in this same event cannot start another hold.
        if (event.padPath) for (const sample of event.padPath) {
          if (s.pad === "spent") break;
          visitPad(world, sample);
        }
        visitPad(world, event);
        return;
      }
      if (event.type === "up" || event.type === "cancel") {
        disarmPad();
        delete s.pad;
        if (event.type === "up") return;
      } else if (event.type !== "key") {
        disarmPad();
        return;
      } else {
        const action = doOf(event.code);
        if (event.down && action) disarmPad();
        if (action === "seat" || action === "leave") return;
      }
    }
    if (event.type === "down" && !s.watchKey && !s.watchAway && !s.right.stroke) {
      const item = padAt(world);
      if (item) {
        if (!watchReady() || padOccupied(world)) {
          s.pad = "spent"; // Not a request to bring a latched object back into a drag.
          return;
        }
        const { p, q } = world.hands.left.wrist;
        s.pad = { item, since: world.ui.helpSince, yaw: s.yaw, pitch: s.pitch, wrist: { p: [...p], q: [...q] } };
        s.watchKey = item; // same physical approach and withdrawal as R/L
        return;
      }
    }
    // Even an ignored G must not interrupt a pour, purchase, watch gesture or
    // pending pickup. Repeats cannot start a second reach or queue a late one.
    if (event.type === "key" && doOf(event.code) === "grip") {
      if (!event.down) delete s.gripDown;
      else if (!s.gripDown && mouseTakesKey(world, event.code, !!event.focused)) {
        s.gripDown = true;
        gripReach(world, s.active, !!event.shift);
      }
      return;
    }
    if (event.type === "cancel") delete s.gripDown;
    if (event.type === "cancel" || event.type === "down" || (event.type === "key" &&
        event.down && mouseTakesKey(world, event.code, !!event.focused))) cancelGrip();
    if (s.feltTap && (event.type === "cancel" || event.type === "down" || event.type === "wheel" ||
        (event.type === "key" && event.down && mouseTakesKey(world, event.code, !!event.focused)))) stopFeltTap();
    const leanCamera = event.type === "down" && !s.button ? s.leanCamera : undefined;
    if (s.leanCamera && event.type !== "move" && event.type !== "key") delete s.leanCamera;
    const interrupted = event.type === "cancel" && s.pressReach?.offeredRing === "drag" ? s.pressReach : null;
    if (s.pressReach && event.type !== "move" && event.type !== "key" &&
        !(event.type === "up" && s.pressReach.kind === "keys" && s[s.pressReach.side].holds === s.pressReach.id)) stopPressReach();
    if (event.type === "down" || event.type === "cancel" || event.type === "wheel") cancelWait();
    if (event.type === "down" || event.type === "cancel" || event.type === "up") delete s.slidePress;
    const side = event.type === "cancel" || event.type === "up" ? s.buttonHand ?? s.active : s.active;
    const h = s[side];
    // Both hands are at rest through the return; don't reach from behind
    // the seat. Pointer motion and key releases still belong to the page.
    if (s.recline && (event.type === "down" || (event.type === "key" && event.down))) return;
    if (event.type === "move") {
      if (!Number.isFinite(event.x) || !Number.isFinite(event.y)) return;
      if (s.looking) {
        s.yaw = clamp(s.yaw - (event.x - s.x) * ((N.lookYawDegrees * Math.PI) / 180), (-N.lookYawDegrees * Math.PI) / 180, (N.lookYawDegrees * Math.PI) / 180);
        s.pitch = clamp(s.pitch + (event.y - s.y) * ((N.lookPitchDegrees * Math.PI) / 180), (-N.lookPitchDegrees * Math.PI) / 180, (N.lookPitchDegrees * Math.PI) / 180);
      }
      if (event.x !== s.x || event.y !== s.y) {
        if (s.button && s.buttonHand === side && h.mode === "carry" && h.holds &&
            world.hands[side].holds === h.holds && held(world, h)?.kind === "glass") {
          const trail = s.glassTrail ??= [];
          while (trail.length && s.tick - trail[0].tick > ticks(0.05)) trail.shift();
          if (trail.at(-1)?.tick !== s.tick) trail.push({ tick: s.tick, x: s.x, y: s.y });
        }
        s.moved = s.tick;
        if (s.leanCamera) delete s.leanCamera;
      }
      // THE PRESS HELD OVER THE SLIDE (State.slidePress) ends where he moves the pointer onto another thing: one that
      // was not under it before this move (a thing the slide left under a still pointer is not his aim).
      if ((s.slidePress !== undefined || s.pressReach) && (event.x !== s.x || event.y !== s.y)) {
        const aimed = () => pullPointed(world)?.id ?? theirsPointed(world)?.id ?? pointed(world, side)?.id ?? null;
        const [x, y] = [s.x, s.y];
        const was = aimed();
        s.x = clamp(event.x, -1, 1);
        s.y = clamp(event.y, -1, 1);
        const now = aimed();
        s.x = x;
        s.y = y;
        if (now !== null && now !== s.slidePress && now !== was) delete s.slidePress;
        const req = s.pressReach;
        // Follow a drag from the eye that named its destination. Returning
        // the shoulder here would move the drop back across the betting line.
        if (req?.offeredRing && req.side === side && s.button && s.buttonHand === side &&
            h.holds === req.id && world.hands[side].holds === req.id) {
          if (Math.hypot((event.x - req.x) * aspect, event.y - req.y) > 0.02) req.offeredRing = "drag";
        } else if (req && ((now !== req.id && now !== was) || (req.kind !== "glass" &&
            Math.hypot((event.x - req.x) * aspect, event.y - req.y) > 0.02))) stopPressReach();
      }
      // Use the same slop as an inspected card. The first real drag is a
      // carry move too, including its cash stroke timing.
      const regripping = !!h.regrab;
      if (h.regrab && s.button && Math.hypot((clamp(event.x, -1, 1) - h.regrab.x) * aspect, clamp(event.y, -1, 1) - h.regrab.y) > 0.02) {
        delete h.regrab;
        h.mode = "carry";
      }
      // The grip is real before the fixed pickup lift finishes. Remember a
      // deliberate drag made then, using the eye at that event. Never steer
      // the lift itself or start a stroke from movement before contact.
      const lifting = h.mode === "reach" && h.line.at(-1)?.then === "carry" &&
        h.holds !== null && world.hands[side].holds === h.holds && h.stackPress && s.button && s.buttonHand === side &&
        !s.pressReach && !s.leanTo && !s.recline && !s.looking && !s.watchUp && !s[other(side)].holds &&
        Math.hypot((event.x - h.stackPress[0]) * aspect, event.y - h.stackPress[1]) > 0.02 ? held(world, h) : null;
      // A roll lifted from a previous lean already has an eye. Its first
      // real drag must still count before carry, or the shoulder stays put.
      const liftingBand = desktopStack(lifting);
      const liftingRoll = HOVER.onArm && !BOUND.on && h.stackEye && lifting?.kind === "roll" && lifting.owner === "You";
      if ((event.x !== s.x || event.y !== s.y) && (h.mode === "carry" || liftingBand || liftingRoll) && h.holds !== null) {
        const item = held(world, h);
        // A card picked up with shoulder support is dragged from the
        // current view. Keep that ray fixed until the next actual move.
        if (h.stackEye && !h.stackPress && s.button && s.buttonHand === side && world.hands[side].holds === h.holds &&
            ((desktopCard(item) && (!h.rowPickup || s[other(side)].holds === "fan.You")) || layingFan(world, h)) &&
            !s.looking && !s.pressReach && !s.leanTo && !s.recline && !s.watchUp) h.stackEye = [...headAt];
        // A fresh drag belongs to the eye the player actually sees from.
        // Neither a duplicate point nor the shoulder moving is a drag.
        if (h.stackPress && desktopStack(item) && s.button &&
            s.buttonHand === side && world.hands[side].holds === h.holds &&
            !s.pressReach && !s.leanTo && !s.recline && !s.looking && !s.watchUp &&
            (liftingBand || h.stackEye || !len(s.lean) || s.reachReturn === side) && !s[other(side)].holds) {
          // A press on the raised bundle can resume the parked drag.
          // Only its own endpoint belongs to that eye, not a fresh aim.
          if (!regripping || !h.stackEye || h.stackAim?.[0] !== event.x || h.stackAim[1] !== event.y)
            h.stackEye = [...headAt];
          h.stackAim = [event.x, event.y];
        }
        // A roll reached for from the seat has finished its pickup lean.
        // A new drag belongs to the eye the player can see from now, not
        // the one at button-down. Keep that eye while the shoulder follows.
        if (HOVER.onArm && !BOUND.on && item?.kind === "roll" && item.owner === "You" &&
            h.stackPress && s.button && s.buttonHand === side &&
            world.hands[side].holds === item.id && !s.pressReach && !s.leanTo && !s.recline &&
            !s.looking && !s.watchUp && !s[other(side)].holds &&
            (h.cashMove === undefined ? !len(s.lean) || s.reachReturn === side : !!h.stackEye))
          h.stackEye = [...headAt];
        if (item?.kind === "stack" || item?.kind === "roll") h.cashMove = s.tick;
      }
      s.x = clamp(event.x, -1, 1);
      s.y = clamp(event.y, -1, 1);
      checkCardPress(world, false);
      if (s.feltTap) checkFeltTap(world);
      if (s.glassDown && !onGlass(world)) delete s.glassDown;
      // Distance from the press, in picture-height units. Count a drag during
      // the reach too, but not pointer drift after an early button-up.
      if (h.inspect && h.mode !== "latched" && s.button && Math.hypot((s.x - h.inspect.x) * aspect, s.y - h.inspect.y) > 0.02)
        delete h.inspect;
    } else if (event.type === "down") {
      if (!s.button && onGlass(world)) {
        s.button = true;
        s.glassDown = true;
        return;
      }
      if (s.glassDown) return;
      s.button = true;
      delete h.switchedAway; // a fresh press is his word again
      // a hand that is only coming away from a put-down may be sent again at once (a fumble taken back)
      const comingAway = h.holds === null && !s.watchUp && h.line.length > 0 && h.line.every((p, i) => p.holds === undefined || (i === 0 && h.lineTick > 0 && p.holds === null));
      if (h.mode === "watch" || h.mode === "press" || (h.line.length > 0 && !comingAway)) {
        // Looking needs no free fingers. Never turn this into a grab or tap.
        if (s.seatReturn && s.watchUp && h.holds === null && !pointed(world, side) &&
            !facePointed(world, side) && !theirsPointed(world) && !pullPointed(world)) {
          delete s.seatReturn;
          s.looking = true;
        }
        return;
      }
      // A new aim or look belongs to the picture the player actually pressed.
      delete s.seatReturn;
      if (h.holds !== null) {
        if (h.inspect?.id === h.holds) h.inspect = { id: h.holds, x: s.x, y: s.y };
        else if (h.mode === "latched") {
          const shape = held(world, h);
          if (shape && pokerToss(world, shape) && onHeldPoker(world, side, shape)) {
            h.regrab = { x: s.x, y: s.y };
            return;
          }
        }
        h.mode = "carry"; // a latched hand follows the mouse again
        return;
      }
      // a press on the print of the card his other hand holds is a fingertip on that spot (B8224), not a take
      const spot = facePointed(world, side);
      if (spot) {
        tap(side, spot);
        return;
      }
      const { shape: direct, eye } = pressTarget(world, side, comingAway);
      const pick = direct ?? (leanCamera?.side === side && !pullPointed(world) && !theirsPointed(world)
        ? cameraAfterLean(world, side, leanCamera.id) : null);
      const felt = !comingAway && h.mode === "free" && !h.follow && !h.stroke && !s.pressReach
        ? feltPointed(world, side) : null;
      const shape = felt?.card ?? noteEnd(world, pick) ?? pick;
      // HIS OWN THINGS GO TO THE HAND NEARER THEM (rulings B1275, 5 and B1286, 1). The keys lie at the player's left
      // (0.70 m from the left shoulder, 0.88 m from the right), his stacks and his roll too, his glass at his right.
      // When the other hand's grasp is the nearer and that hand is free, it becomes the hand the mouse moves and
      // takes the thing; when it holds a thing, shows the watch or is on a line, the hand the mouse is on takes it,
      // where its own grasp lies within the bound. The hand is LENT (s.lent is the hand the mouse was on): it keeps
      // the mouse while he goes on with his own things; a press on any other thing (his cards, a man's glass) is by
      // the hand he chose, unless he has switched hands himself meanwhile.
      let by = side;
      const from = (x: HandSide, of: ThingShape) => dist(graspPose(x, c, of).p, shoulderNow(x, c));
      /** Whether the table's slide, asked now for this hand, would bring the thing to lie within this hand's reach. */
      const slidesIn = (x: HandSide, of: ThingShape): boolean => {
        if (!port.slideBackAhead) return true;
        const wait = { ...graspPose(x, c, of), p: tidy3(onArm(x, graspPose(x, c, of).p, backReach(world, of) - BACK_INSIDE_M)) };
        // (a thing that lies in the waiting hand's own catch is given to it by the hands' system with no slide
        // asked: system.ts, T.grabReachM from the grip's point, the palm's for a thing the whole hand takes)
        const whole = gripFor(x, of).name === "fist";
        const off = rot(qConj(of.q), sub(add(wait.p, rot(wait.q, whole ? palmPointLocal(x) : pinchPointLocal(x))), of.p));
        const catchM = of.flat ? Math.max(Math.hypot(off[0], off[2]) - of.radius, Math.abs(off[1]) - of.halfHeight) : len(off) - Math.max(of.radius, of.halfHeight);
        if (catchM <= T.grabReachM) return true;
        const under = add(wait.p, rot(wait.q, carriedAt(gripFor(x, of))));
        const ahead = port.slideBackAhead(world, of.id, [under[0], under[2]]);
        if (!ahead) return false;
        return from(x, { ...of, p: [ahead.ends[0], of.p[1], ahead.ends[1]], where: "table" }) <= backReach(world, of);
      };
      /** A hand that could take a thing now: nothing in it, on no line, not showing the watch, no throw just made. */
      const atEase = (x: HandSide) => !s.watchUp && s[x].holds === null && s[x].mode === "free" && s[x].line.length === 0 && s[x].follow === 0;
      if (shape && playersOwn(port, world, shape)) {
        const o = other(side);
        if (!s.watchUp && s[o].holds === null && s[o].mode === "free" && s[o].line.length === 0 && s[o].follow === 0 && from(o, shape) < from(side, shape) - 1e-9) by = o;
      }
      // A CARD OF HIS ON THE FELT PAST THE REACH OF THE HAND THE MOUSE IS ON (the bound on; ruling B1319, 4): the other
      // hand takes it when it is free and the card lies within its reach. (MEASURED: a card at (-0.07, 0.085) asks
      // the right wrist 0.7998 m from its shoulder at rest, the left 0.7687 m; the bound is 0.79 m there.)
      if (shape && by === side && HOVER.onArm && BOUND.on && shape.kind === "card" && port.playerCards(world).some((k) => k.id === shape.id && !k.inFan)) {
        const o = other(side);
        if (!s.watchUp && s[o].holds === null && s[o].mode === "free" && s[o].line.length === 0 && s[o].follow === 0 && from(side, shape) > BOUND_FULL_M && from(o, shape) <= BOUND_FULL_M) by = o;
      }
      // a press on any other thing is by the hand he chose: the lent hand, empty and at ease, gives the mouse back
      if (shape && by === side && s.lent !== null && !playersOwn(port, world, shape) && !s.watchUp) {
        const o = s[s.lent];
        if (h.holds === null && h.mode === "free" && h.line.length === 0 && o.holds === null && o.mode === "free" && o.line.length === 0) by = s.lent;
      }
      // A THING IN A MAN'S HAND (his fan, his glass): the empty hand goes to it and closes on it where the arm of the
      // leaned shoulder reaches it, and comes away with nothing; past the arm nothing is done. No hold is asked.
      const mans = theirsPointed(world);
      const hangs = pullPointed(world);
      if (hangs && (!shape || dist(headAt, hangs.p) < dist(headAt, shape.p))) {
        // the lamp's chain: pulled once where the arm of the leaned shoulder reaches its handle; past it nothing is done
        if (atEase(side) && dist(pullPose(side, hangs).p, shoulderNow(side, c)) <= ARM_FULL_M) pull(side, hangs);
      } else if (mans && (!shape || dist(headAt, mans.p) < dist(headAt, shape.p))) {
        if (atEase(side) && dist(touchPose(side, mans).p, shoulderNow(side, c)) <= ARM_FULL_M) touch(side, mans);
      } else if (shape?.reserved) {
        // The press was on a reserved pile, not empty space. A drag must not turn the player's
        // head (which can clear an unseen shop item) or take a different object.
        return;
      } else if (!shape) s.looking = true;
      else if (nutPointed(world, side, shape)) {
        // what is in the bowl, not the bowl: one peanut, where the arm of the leaned shoulder reaches into it; past it nothing is done
        if (atEase(side) && dist(inPose(side, shape, true).p, shoulderNow(side, c)) <= ARM_FULL_M && port.openingAt!(world, inPose(side, shape, true), side) === shape.id) nut(side, shape);
      }
      else if (cigarPointed(world, shape)) {
        // what is in the box, not the box: one cigar, where the arm of the leaned shoulder reaches over it; past it nothing is done
        if (atEase(side) && dist(boxPose(side, shape, CIGAR_OUT.overM).p, shoulderNow(side, c)) <= ARM_FULL_M) cigarOut(side, shape);
      }
      // THE ORDER SAL STILL SLIDES (slideEnds, above): a hand whose hold would be named before his slide ends is not
      // sent to close on where the thing was. The press is held over while the button is down (State.slidePress)
      // and made on the thing where it lies on the first tick the slide is over, the pointer still or not. A hold
      // named on that tick or after goes as it always did.
      else if (slideEnds(world, shape.id) > 0 && atEase(by) && holdNamedOn(world, by, shape) < slideEnds(world, shape.id)) s.slidePress = shape.id;
      // THE RING IS TAKEN ON THE ARM IT IS CARRIED ON (B12524). Held, it is kept within strokeReach() of the shoulder
      // (below, onArm). A hand whose grasp of it lies past that is not sent: it stays on its arm, toward the pointer.
      // (MEASURED before this: the right hand sent across to the ring at his left, the left at his watch, closed
      // 0.8757 m from its shoulder and was put back on its arm in one tick, 10.2 m/s.)
      // HIS RING SHOWN OVER THE LINE IS HIS TO TAKE BACK (B12602): while the keys are on offer, the ring lying at
      // rest and not staked comes to that hand by the stroke in reverse (B1347, 1; B1366, 3), as it does with the
      // bound on: the hand waits inside the reach it carries the ring on and the ring comes to it. No new rule and
      // no longer window: the move reader alone decides what a stake is.
      else if (HOVER.onArm && !BOUND.on && shape.kind === "keys" && from(by, shape) > strokeReach()) {
        if (world.game.view?.stage === "keys_offer" && comesBack(world, shape) &&
            (from(other(by), shape) > strokeReach() || (!atEase(other(by)) && slidesIn(by, shape)))) {
          if (by !== side && s.lent === null) s.lent = side;
          else if (by === s.lent) s.lent = null;
          s.active = by;
          // A ring set down early can have no route back past the ashtray.
          // With two free hands, reach over the felt on this press only.
          // A clear slide still uses the ordinary return, with no lean.
          if (world.game.view.player?.hasKeys && atEase(by) && atEase(other(by)) &&
              !s.leanTo && !s.recline && !len(s.lean) && !slidesIn(by, shape) && !slidesIn(other(by), shape)) {
            requestReach(by, shape, "keys");
            if (s.pressReach) s.pressReach.offeredRing = "reach";
          } else grab(world, by, shape, true);
        }
        // The nearer arm holds his stack. Only his deliberate press brings both shoulders forward.
        else if (world.game.view?.stage === "ante" && by === side && atEase(by) && !shape.reserved &&
            shape.where === "table" && !s.leanTo && !s.recline && (!len(s.lean) || s[other(by)].stackEye) &&
            from(other(by), shape) <= strokeReach() && desktopStack(held(world, s[other(by)]))) {
          requestReach(by, shape, "keys");
        }
      }
      // A loose ring on his own side can be inside the interaction radius but
      // beyond the sleeve. Bring the shoulders with the empty hand on press,
      // then let a real drag carry it on that same arm.
      else if (HOVER.onArm && !BOUND.on && shape.kind === "keys" && shape.owner === "You" &&
          shape.where === "table" && !shape.reserved && world.game.view?.player?.hasKeys &&
          !port.keysOverLine?.(world) && (world.game.view.stage === "keys_offer" || from(by, shape) > ARM_FULL_M) &&
          !s.leanTo && !s.recline && !len(s.lean) &&
          atEase(by) && atEase(other(by)) && world.ui.screen === "seated" && !world.game.over) {
        requestReach(by, shape, "keys");
        if (s.pressReach) {
          // A recovered ring is close enough to take directly. Keep the
          // normal seated eye and timing, but constrain the subsequent
          // drag and its release to the same sleeve as the first carry.
          if (from(by, shape) <= ARM_FULL_M) {
            s.pressReach.begin = s.tick;
            s.pressReach.lean = [0, 0, 0];
          }
          s.pressReach.ownRing = true;
          s.pressReach.offeredRing = "reach";
          if (by !== side && s.lent === null) s.lent = side;
          else if (by === s.lent) s.lent = null;
          s.active = by;
        }
      }
      // The cash exception below must not send a wrist beyond its sleeve. If limiting
      // the wrist would miss by more than the ordinary catch, move the shoulder first.
      // A close stack keeps its original press timing and still has to pass real contact.
      else if (desktopStack(shape) && from(by, shape) > ARM_FULL_M &&
          dist(graspPose(by, c, shape).p, onArm(by, graspPose(by, c, shape).p)) > T.grabReachM &&
          shape.where === "table" && port.playerMoney(world).some(m => m.id === shape.id) &&
          !s.leanTo && !len(s.lean) && atEase(by) && (atEase(other(by)) || parkedStack(world, other(by))) &&
          world.ui.screen === "seated" && !world.game.over) {
        requestReach(by, shape, "stack");
        if (s.pressReach) {
          const parked = s[other(by)];
          if (parked.holds) {
            // Keep the first stack level beside the player, not fixed
            // over the felt where the free wrist needs to close.
            s.pressReach.beside = parked.holds;
            parked.stayLean = s.lean;
          }
          if (by !== side && s.lent === null) s.lent = side;
          else if (by === s.lent) s.lent = null;
          s.active = by;
        }
      }
      // past the bound the hand is not sent (B1275, 1; B1286, 2): it stays on its arm, toward the pointer
      else if (!HOVER.onArm || pressReachesAsNow(port, world, shape, by) || from(by, shape) <= (BOUND.on ? BOUND_FULL_M : ARM_FULL_M)) {
        // A seated press on distant money is not a licence to extend
        // either arm. Move with the existing pickup, without a new wait.
        if (HOVER.onArm && !BOUND.on && shape.kind === "roll" && shape.owner === "You" &&
            !s.leanTo && !len(s.lean) && from(by, shape) > ARM_FULL_M) {
          if (!atEase(by) || !atEase(other(by)) || world.ui.screen !== "seated" || world.game.over ||
              !onRestingCash(world, shape)) return;
          const grip = graspPose(by, c, shape).p, lean = leanFor(by, grip);
          if (dist(grip, add(shoulderOf(by, c), lean)) > ARM_FULL_M) return;
          s.pressReach = { id: shape.id, kind: "roll", side: by, at: [...shape.p], lean, begin: s.tick, sent: true, x: s.x, y: s.y };
        }
        if (by !== side && s.lent === null) s.lent = side;
        else if (by === s.lent) s.lent = null;
        s.active = by;
        // No delay or second grab. Only an early up over the same printed
        // control can redirect this ordinary pickup before the grip closes.
        if (felt?.cardTarget && shape.id === felt.card.id && atEase(by)) {
          s.feltTap = { id: shape.id, side: by, target: felt.cardTarget, start: s.tick,
            eye: [...headAt], open: felt.open };
        }
        grab(world, by, shape, false, 0, shape.kind === "quarter" && event.shift === true, eye);
      } else if (!BOUND.on && s.leanTo && atEase(by) && shape.kind === "stack" && shape.where === "table" &&
          (shape.owner === "Sal" || shape.owner === "Vince" || shape.owner === "Donnie")) {
        touchStackEdge(world, by, shape);
      } else if (!BOUND.on && by === side && shape.kind === "glass" && shape.id.startsWith(SERVED.id) &&
          world.game.view?.stage === "ante" && !world.game.view.seats.You.cards.length &&
          shape.where === "table" && !slideEnds(world, shape.id) && !s.leanTo && !len(s.lean) &&
          atEase(side) && atEase(other(side)) && world.ui.screen === "seated" && !world.game.over) {
        requestReach(side, shape, "glass");
      } else if (BOUND.on && comesBack(world, shape) && (from(other(by), shape) > BOUND_FULL_M || (!atEase(other(by)) && slidesIn(by, shape)))) {
        // his own stack, card or keys past the reach of both hands: taken by the stroke in reverse (the lead's
        // B1347, 1), the hand at its waiting place inside the bound. One that lies within the other hand's reach
        // is that hand's to take when that hand is at ease (the rules above have given it the mouse by then).
        // WITH THAT HAND BUSY THE FREE HAND TAKES IT, THE SAME WAY (the lead's B1548, 2: "a thing of his that he
        // presses and that lies within the busy hand's reach is taken by the free hand whenever the free hand can
        // reach it"). MEASURED before this, the table's 3b5b7123: the card at place 4 of the fan, stroked by the
        // left hand to (0.065, 0.085) with the fan in the right, came to rest at z 0.0651, 0.8162 m from the left
        // shoulder and 0.7879 m from the right, 2.1 mm inside the right hand's bound; pressed again it was not
        // reached for, lay there, and the game took it when game.commitSeconds were over.
        // "WHENEVER THE FREE HAND CAN REACH IT": the table's slide is read ahead (the port's slideBackAhead, nothing
        // written), and the thing is asked back only where that slide ends within the free hand's reach, by the
        // rule callBack has for taking it there, or where the thing lies in the waiting hand's own catch (the card
        // at place 4 does: no slide is asked for it). Where it would end short the thing is not reached for and does
        // not move, as before. MEASURED without this reading, tests/hands.mouse-reach.test.ts on a merge with
        // 3b5b7123: his keys at their own place, the stack in the left hand, pressed with the right: the slide
        // was asked, ended short, the keys lay 19.15 mm from where they had lain and in no hand.
        if (by !== side && s.lent === null) s.lent = side;
        else if (by === s.lent) s.lent = null;
        s.active = by;
        grab(world, by, shape, true);
      }
    } else if (event.type === "cancel") {
      if (s.helpWaits === true) s.helpWaits = false;
      delete s.glassDown;
      delete h.regrab;
      if (!s.button) return;
      if (h.holds === null) delete h.inspect;
      s.button = false;
      s.looking = false;
      // Like switching hands, but keep this hand active. Do not start a
      // release stroke, or interrupt a release the player already made.
      if (h.mode === "carry" && !h.stroke && !h.sendTo) {
        latchCarry(world, side, h);
        if (interrupted?.side === side && interrupted.id === h.holds && world.game.view?.stage === "keys_offer")
          s.pausedRing = side;
      } else if (h.mode === "reach" && !h.upWaiting && (h.calls || h.line.some((p) => p.then === "carry" || p.tap || p.cigar))) {
        stopPickup(world, side);
      }
    } else if (event.type === "up") {
      checkCardPress(world, true);
      if (s.feltTap && s.button && s.buttonHand === side) checkFeltTap(world, true);
      delete h.regrab;
      s.button = false;
      s.looking = false;
      if (s.glassDown) {
        delete s.glassDown;
        if (onGlass(world)) press("watch", false);
        return;
      }
      if (h.mode === "carry") release(world, side);
      else if (h.mode === "reach" && h.line.some((p) => p.then === "carry")) {
        if (h.holds === null) {
          // let go of the button before the hand had it: the reach is called off
          delete h.inspect;
          play(h, []);
          h.mode = "free";
        } else if (!h.switchedAway) h.upWaiting = true;
      }
    } else if (event.type === "wheel") {
      if (!Number.isFinite(event.dy)) return;
      const notches = -event.dy / N.wheelUnitsPerNotch;
      if (event.shift) turn(world, side, notches >= 0 ? 1 : -1);
      else lift(side, notches * N.wheelMetresPerNotch);
    } else if (event.type === "key") {
      const what = doOf(event.code);
      if (what === null) return;
      if (!event.down) {
        if (what === "tip") {
          s.left.tipping = s.right.tipping = false;
          // (the finger opens; the thing stays in the hand: AIM)
          s.left.squeeze = s.right.squeeze = false;
        }
        if (what === "lean") {
          // B12329: he sits back by E with a served glass in a hand. As after the sustained press (reachReturn),
          // the glass is lifted over the rim of his first drink before the shoulders come home. MEASURED before
          // this (tests/hands.mouse-drink.test.ts, a glass Sal served): the arm's bound asked the wrist to a place
          // that put the tumbler inside his own glass, the hands kept it out, and the wrist stood 0.616 m from its
          // shoulder (the arm: 0.56) for as long as the pointer was still.
          if (s.leanTo !== null && len(s.lean) && !s.reachReturn) {
            const back = (["left", "right"] as const).find((k) => s[k].holds !== null && s[k].holds!.startsWith(SERVED.id) && held(world, s[k])?.kind === "glass");
            if (back) s.reachReturn = back;
          }
          delete s.leanCamera;
          s.leanTo = null;
          for (const hand of [s.left, s.right]) if (hand.line[0]?.bare) {
            hand.mode = "free";
            play(hand, []);
          }
          if (s.recline) s.recline = "return";
        }
        if ((what === "seat" || what === "leave") && s.watchKey === what) releaseWatch();
        return;
      }
      if (!mouseTakesKey(world, event.code, event.focused === true)) return;
      if (s.leanCamera && (what !== "lean" || event.shift)) delete s.leanCamera;
      if (s.pressReach) stopPressReach();
      delete s.glassDown;
      if (what !== "watch" && what !== "help" && what !== "seat" && what !== "leave") cancelWait();
      // (an H that waits for the hand is his last word on the watch only until he presses another of its keys)
      if (what === "watch" || what === "seat" || what === "leave") s.helpWaits = false;
      if (what === "switch" || what === "watch" || what === "help" || what === "seat" || what === "leave") delete s.slidePress;
      if (what === "switch") {
        if (s.watchUp) return; // the left hand is showing the watch
        // A tap on a control and a committed put-down still run to completion.
        if (s.button && s.buttonHand === side && h.mode === "reach" && !h.upWaiting &&
            (h.calls || h.line.some(p => p.then === "carry" || p.cigar))) {
          // Before contact the pickup is called off. A thing already in the
          // fingers is not stopped low over the felt, in the other hand's
          // way: it finishes its lift and is held there until a fresh press.
          if (h.holds !== null && !h.nut && !h.calls && world.hands[side].holds === h.holds &&
              h.line.some(p => p.then === "carry")) h.switchedAway = true;
          else stopPickup(world, side);
        }
        else if (h.holds !== null && !h.line.length && !h.stroke && !h.sendTo) {
          if (h.mode === "carry") latchCarry(world, side, h);
          else latch(h);
        }
        s.active = other(side);
        s.lent = null; // his own choice of hand stands
      } else if (what === "knock") {
        const free = h.holds === null && h.mode === "free" && h.line.length === 0 ? side : s[other(side)].holds === null && s[other(side)].mode === "free" && s[other(side)].line.length === 0 ? other(side) : null;
        if (free) knock(world, free);
      } else if (what === "turn") turn(world, side, 1);
      else if (what === "lift") lift(side, N.wheelMetresPerNotch);
      else if (what === "lower") lift(side, -N.wheelMetresPerNotch);
      else if (what === "tip") {
        const aimedHeld = h.holds !== null ? held(world, h) : null;
        if (h.holds === null) bareReach(world, side, !!event.shift);
        else if (event.shift && aimedHeld && pokerToss(world, aimedHeld)) {
          // B9310: an explicit toss, not a put-down. A miss leaves the grip alone. A
          // latched hand (Tab, blur) must first be picked up with a new mouse press.
          if (s.button) toss(world, side, h, aimedHeld);
        } else if (event.shift && aimedHeld?.kind === "boombox") {
          // Shift and T with the boombox in the hand is Eject (the lead's B9186; `eject`, above). The carrying
          // finger does not close: this press is no play and no stop.
          eject(world, side);
        } else if (aimedHeld && isAimed(aimedHeld)) {
          // a thing that is aimed is squeezed, not tipped (AIM): in the hand that carries it, turned neither to him nor to the men
          if (h.mode === "carry" && TURNS[h.turn] === "down") h.squeeze = true;
        } else if (h.holds !== null && struckOnRail(world, side, h)) {
          // the roll of quarters over the rail: brought down on it (STRIKE), not tipped
        } else if (h.holds !== null && rolledOut(world, side, h)) {
          // the dice over the felt, the pointer on no man: rolled out (ROLL_OUT), not tipped
        } else if (h.holds !== null && worked(aimedHeld)?.tips === false) {
          // a thing the shop works by the finger (WORKED_KINDS): the finger closes on it and it is not tipped
          if (h.mode === "carry") {
            // A quick T down/up can both precede the next simulation tick.
            // The shop decides Play vs Stop. Only preserve a fresh desktop tap
            // on the delivered box in this grip, regardless of the door angle.
            const deck = aimedHeld?.kind === "boombox" && aimedHeld.id === h.holds &&
              event.code === "KeyT" && eventTick === s.tick &&
              !world.game.over && !world.game.view?.nightOver && !world.ui.helpOpen && !world.ui.hold &&
              !world.hands.autoplay && !world.hands.more.bodyWithHead && world.hands[side].tracked &&
              !world.hands.more[side].awaitingOpen && !world.hands.more[side].recovering &&
              !world.hands.more[side].recoveryStep && world.things.list.some(t =>
                t.id === h.holds && t.where === "hand" && t.heldBy === side && deliveredDeck(world, t));
            if ((aimedHeld?.kind === "camera" || deck) && !h.squeeze && s.tick === world.tick &&
                s.button && s.buttonHand === side && world.hands[side].holds === h.holds &&
                world.hands[side].gripBlend === 1) s.shutter = { id: h.holds, side };
            h.squeeze = true;
          }
        } else if (h.holds !== null) {
          // (the tonic: tipped, and the finger with it)
          if (worked(aimedHeld) && h.mode === "carry") h.squeeze = true;
          h.tipping = true;
          // on a glass (not the one in the hand): the vessel's mouth goes over that glass's rim (carry, pourOver)
          const under = pointed(world, side);
          h.pourInto = under && under.kind === "glass" && under.id !== world.hands.left.holds && under.id !== world.hands.right.holds ? under.id : null;
        }
      } else if (what === "lean") {
        if (event.shift) {
          const free = (hand: Hand) => hand.mode === "free" && hand.holds === null && !hand.line.length && !hand.follow;
          if (!s.button && !s.watchUp && !s.leanTo && !len(s.lean) && free(s.left) && free(s.right)) s.recline = "back";
          return;
        }
        // toward the thing the pointer is on, or the place on the felt it points at; kept while the key is down
        if (s.leanTo === null) {
          const pull = pullPointed(world);
          const target = pull ? null : pointed(world, side);
          s.leanTo = pull?.p ?? target?.p ?? theirsPointed(world)?.p ?? aim();
          if (target && restingCamera(world, target) && !s.button && freeForCamera(side) &&
              !facePointed(world, side) && !theirsPointed(world) && world.ui.screen === "seated" && !world.game.over) {
            s.leanTo = [...target.p];
            s.leanCamera = { id: target.id, side };
          }
        }
      }
      else if (what === "watch") {
        if (s.watchWaits) delete s.watchWaits;
        else if (s.watchUp) {
          // W moves only the watch wrist. Keep a confirmed grip in the other
          // hand, but never interrupt its reach, stroke, tool use or press.
          const r = s.right;
          const carrying = (r.mode === "carry" || r.mode === "latched") &&
            r.holds !== null && world.hands.right.holds === r.holds &&
            !r.stroke && !r.sendTo && !r.tipping && !r.squeeze && r.tip === 0;
          const from = r.line[0]?.dialReturnFrom;
          if (from !== undefined && from <= world.ui.helpSince && closedDial(world))
            s.lowerAfterClose = { close: world.ui.helpSince, step: world.game.stepNumber };
          else if (!r.line.length && (r.mode === "free" || carrying)) lowerWatch();
        } else if (s.left.holds === null && s.left.line.length === 0 && s.right.line.length === 0 && s.right.holds === null) {
          raiseWatch();
          if (!s.dialLift && freeLift(world)) s.dialLift = "rising";
        } else if (!s.button && canWait(world)) {
          s.watchWaits = true;
        }
      } else if (what === "seat" || what === "leave") {
        // Wait only for a previous watch finger to withdraw, never for a grip.
        if (!s.watchKey && s.watchUp && world.ui.helpOpen && !s.button && s.right.holds === null &&
            (watchReady() || s.watchAway)) s.watchKey = what;
      } else if (watchReady()) {
        press("watch", false);
      } else if (what === "help" && s.watchWaits) s.helpWaits = "putDown";
      else if (what === "help" && s.watchUp && s.right.holds === null) s.helpWaits = true;
    }
  };
  const turn = (world: Readonly<World>, side: HandSide, by: number) => {
    const h = s[side];
    if (h.holds === null || (h.mode === "latched" && !h.regrab)) return;
    // (a turn that waits, BOOM_TURN, is counted on from, not lost: F twice is two turns)
    const waits = s.turning && s.turning.side === side && s.turning.id === h.holds && s.turning.left === null ? s.turning.to : h.turn;
    const to = (waits + by + TURNS.length) % TURNS.length;
    s.turning = null;
    if (!boomTurn(world, side, to)) h.turn = to;
    // F while re-gripping turns the item, not the felt beneath the pointer.
    if (h.regrab) h.stay = carryPlain(world, side, h, false, held(world, h)?.p) ?? h.stay;
  };
  const lift = (side: HandSide, by: number) => {
    const h = s[side];
    if (h.holds !== null) h.lift = clamp(h.lift + by, 0, N.liftMaxM);
  };

  // When the right hand turns the fan to read or show it, one shortest turn
  // passes through 50 degrees of sideways bend between two good grips. Swing
  // the hand and roll the cards about its local Z axis over the same interval.
  const fanArc = (world: Readonly<World>, side: HandSide, h: Hand, from: Quat, to: Quat) => {
    if (side !== "right" || !h.holds || held(world, h)?.kind !== "fan") return null;
    // The input is rounded after each tick. Remove scale before splitting it:
    // otherwise repeated swings stretch both sections of the drawn sleeve.
    const start = qNorm(from), end = qNorm(to);
    if (qAngle(start, end) < 0.01) return null;
    const delta = qNorm(qMul(qConj(start), end));
    const id: Quat = [0, 0, 0, 1];
    const twist = qNorm([0, 0, delta[2], delta[3]]);
    const swing = qNorm(qMul(delta, qConj(twist)));
    const angle = Math.hypot(qAngle(id, swing), qAngle(id, twist));
    const at = (p: Vec3, t: number): Quat => {
      if (t >= 1) return qSlerp(start, end, 1);
      const q = qNorm(qMul(qMul(start, qSlerp(id, swing, t)), qSlerp(id, twist, t)));
      const arm = norm(sub(elbowFor(side, { p, q, lean: s.lean }, c).elbow, p));
      const lateral = Math.asin(clamp(dot(rot(q, [1, 0, 0]), arm), -1, 1));
      // Start correcting at 18 degrees to leave room for the sleeve to catch
      // up. Limit the correction both by this step and by the turn still to go.
      const excess = Math.abs(lateral) - Math.PI / 10;
      const bow = Math.min(excess, angle * Math.min(t * 0.75, 1 - t));
      return bow > 0 ? qNorm(qMul(q, qAxis([0, 1, 0], Math.sign(lateral) * bow))) : q;
    };
    return { at, share: Math.min(0.22, (4 * Math.PI) / (hz * angle)) };
  };

  // ---- one tick ----
  const move = (world: Readonly<World>, side: HandSide, hoverSide: HandSide) => {
    const h = s[side];
    if (h.fromXR && (h.mode !== "free" || h.holds !== null || h.line.length || h.stroke)) delete h.fromXR;
    // Lowering the watch at full follow speed turned the forearm 26 degrees on the first
    // tick. Ramp both the capped step and the turn, but never slow a new reach or grip.
    let lowering = 1;
    if (side === "left" && s.watchDownAt !== undefined) {
      const u = (s.tick - s.watchDownAt) / ticks(0.12);
      if (u >= 1 || h.mode !== "free" || h.line.length || h.stroke || h.holds !== null) delete s.watchDownAt;
      else lowering = lerp(0.35, 1, u);
    }
    if (h.nut) {
      // the peanut the table made in the closed hand is the thing it holds; a hand that came up with none is free again
      const got = world.hands[side].holds;
      if (h.holds === null && got !== null) {
        h.holds = got;
        h.nut = false;
      } else if (h.line.length === 0) {
        h.nut = false;
        if (h.holds === null) h.mode = "free";
      }
    }
    // The old place can be taken during the descent. Redirect only a
    // still-held box, never after its first free tick.
    const returning = h.line[h.line.length-1];
    if (h.holds && returning?.floorPlace && returning.to) {
      const back = backToFloor(world,side,h,returning.to,returning.floorPlace);
      if (back) putDown(world,side,h,back,null,back,true);
    }
    const ph = h.line[0];
    if (ph) {
      if (h.lineTick === 0) {
        h.from = { p: h.p, q: h.q, pinch: h.pinch, curl: h.curl };
        // The roll stopped the fingers well short of the commanded fist.
        // Open from that physical grip, or the first empty tick closes
        // through the cylinder before the fingers start to open again.
        if (ph.holds === null && h.holds && world.hands[side].holds === h.holds &&
            h.line.at(-1)?.putDownEnd === h.holds && held(world, h)?.kind === "roll")
          h.from.curl = [...world.hands[side].curl];
        if (ph.holds !== undefined) h.holds = ph.holds;
        if (ph.intoFan) h.intoFan = ph.intoFan;
        if (ph.nut) h.nut = true;
      }
      h.lineTick++;
      const u = clamp01(h.lineTick / ph.ticks);
      if (ph.to && h.from) {
        const e = easeOf(ph.ease, u);
        h.p = ph.outsideFirst ? outsidePoint(h.from.p, ph.to.p, ph.lift ?? 0, u)
          : tidy3(add(lerp3(h.from.p, ph.to.p, e), [0, (ph.lift ?? 0) * Math.sin(Math.PI * e), 0]));
        const across = ph.acrossEase?.[h.lineTick];
        if (across !== undefined && across > e) {
          h.p[0] = tidy(lerp(h.from.p[0], ph.to.p[0], across));
          h.p[2] = tidy(lerp(h.from.p[2], ph.to.p[2], across));
        }
        if (ph.bare || s.feltTap?.side === side) h.p = tidy3(onArm(side, h.p));
        const fan = fanArc(world, side, h, h.from.q, ph.to.q);
        h.q = tidyQ(fan ? fan.at(h.p, e) : qSlerp(h.from.q, ph.to.q, e));
        if (ph.about) h.p = tidy3(sub(lerp3(add(h.from.p, rot(h.from.q, ph.about)), add(ph.to.p, rot(ph.to.q, ph.about)), e), rot(h.q, ph.about)));
        if (ph.then === "carry" && h.holds !== null) h.p = underOtherGlass(world, side, h, h.from.p[1]);
        const fingers = ph.opening ?? h.from;
        const progress = ph.opening ? (ph.opening.elapsed + h.lineTick) / ph.opening.ticks : u;
        const f = easeBoth(clamp01(progress * 1.5));
        h.pinch = tidy(lerp(fingers.pinch, ph.to.pinch, f));
        h.curl = fingers.curl.map((v, i) => tidy(lerp(v, ph.to!.curl[i], f))) as FiveFingers;
      }
      // The shoulder moves during the targetless grip blend too, notably
      // when a new press arrives as the player sits back after leaving XR.
      // A roll loses its pressing eye as the fingers open, but its queued
      // withdrawal still uses the requested point, not the reachable one.
      const openingRoll = h.holds === null && h.tookTurn === null && h.line.at(-1)?.putDownEnd;
      if ((h.stackEye || (h.stackPress && (h.tookTurn != null || openingRoll || (s.pressReach?.kind === "roll" && s.pressReach.side === side)))) &&
          h.mode === "reach" && HOVER.onArm && !BOUND.on)
        h.p = tidy3(onArm(side, h.p));
      // E can come up during the grip blend (no phase target), on the
      // way down or as the fingers open. Keep the wrist over the place.
      const floorId = h.holds ?? h.line[h.line.length - 1]?.putDownEnd;
      if (floorId && h.tookAt && h.tookAt[1] < feltY - FLOOR_UNDER_M &&
          port.shape(world, floorId)?.kind === "boombox") {
        const S = shoulderNow(side,c);
        const room = (ARM_FULL_M - 1e-6) ** 2 - (h.p[0]-S[0])**2 - (h.p[2]-S[2])**2;
        if (room >= 0 && h.p[1] < S[1]-Math.sqrt(room)) h.p = tidy3([h.p[0],S[1]-Math.sqrt(room),h.p[2]]);
      }
      if (u >= 1) {
        h.line = h.line.slice(1);
        h.lineTick = 0;
        h.from = null;
        if (ph.then) h.mode = ph.then;
        if (ph.throws && h.holds !== null) h.stroke = { step: ph.throws, left: STROKE.ticks, thrown: true };
        if (ph.then === "carry") h.carried = 0;
        if (ph.then === "carry" && h.switchedAway) {
          h.upWaiting = false;
          latch(h);
          h.stayLean = s.lean;
        }
        if (ph.then === "carry" && h.upWaiting) {
          h.upWaiting = false;
          release(world, side);
        }
        if (ph.cigar && h.holds === null) {
          // the cigar the table laid beside the box: taken as a press on it would be, within the same bound
          const made = cigarOf(world);
          const up = h.upWaiting;
          if (made && made.where === "table" && (!HOVER.onArm || pressReachesAsNow(port, world, made, side) || dist(graspPose(side, c, made).p, shoulderNow(side, c)) <= (BOUND.on ? BOUND_FULL_M : ARM_FULL_M))) {
            grab(world, side, made);
            h.upWaiting = up;
          }
        }
      }
      return;
    }
    if (h.stroke) {
      strokeOn(world, side, h);
      return;
    }
    if (h.mode === "reach") h.mode = "free";
    // A lean changes the ray through a stationary pointer. Until a drag,
    // keep the ring at the end of its lift rather than sending it across.
    if (h.mode === "carry" && s.pressReach?.kind === "keys" && s.pressReach.offeredRing !== "drag" && h.holds === s.pressReach.id) return;
    // follow the aim: a first-order lag with a top speed, so a hand never jumps
    const to = (h.mode === "carry" && standRocket(world, side, h)) || target(world, side, hoverSide);
    const o = s[other(side)];
    let goal = to.p;
    // (his cash is asked no lower than over the lying money under it or on its way: wayOverMoney, B10234)
    // (the way is to where the hand will stand, not past its arm: a place past the bound, or past the arm for what
    // stays on the arm, is drawn in first, by the rules of the step below. MEASURED before this,
    // tests/hands.mouse.test.ts, "the wheel lifts what the hand holds, and lowers it": the place asked lay 88 mm
    // past where the hand stood at its arm's length, by his roll; the hand stood 26 mm higher there, over a roll it
    // does not come to, and the wheel's lift from there was 94.0 mm where that test asks over 100.)
    if (h.mode === "carry" && h.holds !== null) {
      const stands = !HOVER.onArm ? goal : BOUND.on ? onArm(side, goal, BOUND_FULL_M) : servedHeld(world, h) || windingUp(world, h) ? onArm(side, goal) : goal;
      const over = wayOverMoney(world, side, h, stands, to.q)[1] - stands[1];
      if (over > 0) goal = [goal[0], goal[1] + over, goal[2]];
    }
    // keep the wrists apart: the hand the mouse moves goes round the other one
    const carriedFan = side === "right" && h.mode === "carry" && held(world, h)?.kind === "fan" ? TURNS[h.turn] : null;
    // A fan facing the men can brush the raised watch on the way to face up.
    // Give the step the same rounding margin as the face-up path.
    const apart = carriedFan === "men" ? KEEP_M : APART_M;
    // (an empty hand across the felt at its own height, `aside` above. MEASURED before this, this tree's table,
    // the bound on: the keys sent to (0.2, 0.3) by the left hand, both hands then empty and inside each other's
    // keep-off, each stepped over the other tick after tick, the left to 1.0939 m and the right to 0.982 m; and
    // the right hand, put from its place by the left's passing, ended every row at (0.116, 0.948, 0.517), 85 mm
    // over where it stood before, 0.2000 m from the left wrist: the way straight down to its place ran inside the
    // keep-off and each step was put over the other wrist again.)
    const empty = h.mode === "free" && h.holds === null;
    const faceUpFan = carriedFan === "up";
    if (empty) goal = aside(side, goal, o.p);
    else if (faceUpFan) {
      // Pass above a resting wrist, not over a raised watch. Find the
      // clearance at the aim BEFORE drawing it in to the arm. Projecting
      // first and then mirroring every step lifts the cards even with a
      // still pointer and changes the time taken to lay them back down.
      if (o.mode === "free" && o.holds === null) {
        const dx = goal[0] - o.p[0], dz = goal[2] - o.p[2];
        const rise = KEEP_M * KEEP_M - dx * dx - dz * dz;
        if (rise > 0) goal = [goal[0], Math.max(goal[1], o.p[1] + Math.sqrt(rise) + PUSH.overM), goal[2]];
      }
      goal = hoverGoal(side, goal, o.p);
    }
    else if (h.mode !== "watch" && h.mode !== "latched" && h.mode !== "press" && dist(goal, o.p) < apart) {
      const away = sub(goal, o.p);
      const dir = len(away) > 1e-6 ? norm([away[0], Math.max(away[1], 0) + 0.02, away[2]]) : ([0, 1, 0] as Vec3);
      goal = add(o.p, scale(dir, apart));
    }
    // the idle hover stays on the arm (B1237, 2), also where going round the other hand would take it off
    const hovering = side === hoverSide && canHover(side);
    // The shoulder can reach home before the empty wrist finishes
    // following through. Keep the arm bound up to the first hover.
    const followingFan = h.fanFollow && h.mode === "free" && h.follow > 0;
    if (h.follow > 0) h.follow--;
    if (h.fanFollow && (!followingFan || !h.follow)) delete h.fanFollow;
    const wasOnArm = hovering && dist(h.p, shoulderNow(side, c)) <= ARM_FULL_M;
    // what it keeps clear of: where the other hand rests, when the other hand only rests (so the idle hover never
    // pushes the resting hand from its place, and the two never chase each other); else where the other hand is
    // (WHERE IT RESTS IN FACT, the lead's B1455, 3 c: an empty hand at rest is kept over a thing that stands, as
    // below. MEASURED before this, this tree's table: the right hand's rest is asked at (0.140, 0.825, 0.520) and
    // it stands at (0.140, 0.863, 0.520); the left's hover, kept 0.200004 m from the place asked, stood 0.1989 m
    // from the place the right hand stands in, and the right hand ended 1.5 to 10 mm from it.)
    const restOf = target(world, other(side), hoverSide);
    const clearOf = hovering && o.mode === "free" && o.line.length === 0 ? hoverOver(world, restOf.p, restOf.q) : o.p;
    if (hovering) goal = hoverGoal(side, to.p, clearOf);
    // AND OFF WHERE THE OTHER HAND IS GOING (the lead's B1455, 3 b): a hand that only rests gives way to the places
    // of the other hand's line as the line begins, not when the wrist is already within the keep-off. MEASURED
    // before this: the left hand laid a stack at (0.15, 0.45), its wrist 0.105 m from the right's, and the right
    // hand, which gave way at a tick's top step only once the left was inside 0.2 m, was 0.1837 m from it.
    const showing = empty && !hovering && side === "left" && o.line.at(-1)?.showFan;
    if (empty && !hovering) for (const ph of o.line) if (ph.to) {
      // The wrist that lays the cards is lifted by the felt and the rail.
      // Reserve room across the felt for the sweep, not just the low end
      // of the reach. Only the empty, resting hand yields.
      const end = ph.to.p;
      if (showing) {
        const v: Vec3 = [end[0] - o.p[0], 0, end[2] - o.p[2]];
        const u = clamp01(dot(sub(goal, o.p), v) / Math.max(1e-12, dot(v, v)));
        goal = aside(side, goal, [o.p[0] + u * v[0], goal[1], o.p[2] + u * v[2]]);
      } else goal = aside(side, goal, end);
    }
    // AND OUT OF THE BOOMBOX THE OTHER HAND HAS (the lead's B9229; clearOfBoom, above): the place asked, not a step,
    // so the hand comes there by its own lag and top speed
    // (WHILE THAT BOOMBOX IS TURNED, BOOM_TURN: the place reckoned as F was pressed, out of the whole of its way)
    const turned = empty && s.turning && s.turning.side === other(side) ? s.turning : null;
    if (turned) goal = turned.aside;
    const boomAt = empty && !turned ? boomDepth(world, side) : null;
    if (boomAt) {
      const free = (p: Vec3) => boomAt({ ...to, p }) <= 0;
      goal = clearOfBoom(side, goal, free);
      // (AND NOT THROUGH IT TO THAT PLACE: where the straight way there is not clear the hand keeps to the clear
      // place nearest where it is, on its side of the boombox, until the way is clear. MEASURED before this, the
      // place asked already clear: after Tab, on its way to the pointer's place past the boombox, the hand went
      // through it, 6,529 points of skin, 19 ticks.)
      for (let k = 1; k < BOOM_CLEAR.wayParts; k++) {
        if (free(lerp3(h.p, goal, k / BOOM_CLEAR.wayParts))) continue;
        goal = clearOfBoom(side, h.p, free);
        break;
      }
    }
    // A STACK, A CARD OR THE KEYS OVER A PLACE PAST THE BOUND (ruling B1319, 2 c and d): the hand waits with the thing
    // inside the bound, as far inside as the last stroke is long, while the button is held; when the button comes
    // up (h.sendTo) the stroke sends the thing to the pointer's place. (Let go as the hand came to the bound, the
    // thing went to where the pointer was on its way, not to where the button came up.)
    let wait: { id: string; from: Vec3; at: Vec3; u: Vec3 | null; D: number } | null = null;
    const sentAs = strokes(world, h);
    // (a thing held level is reckoned across the felt where it lies in the hand as it is taken and laid, grips.ts,
    // carriedAt: the stroke's line is read from there, its height the thing's own)
    const sentLaid = sentAs && isFlatCore(sentAs) ? gripFor(side, sentAs).takeAt : undefined;
    const sentOver = sentLaid ? add(world.hands[side].wrist.p, rot(world.hands[side].wrist.q, sentLaid)) : null;
    const sent = sentAs && sentOver ? { ...sentAs, p: [sentOver[0], sentAs.p[1], sentOver[2]] as Vec3 } : sentAs;
    const carryingKeys = sent?.kind === "keys";
    // (the lift below has raised the place asked on this tick: the step that comes of it is kept to one wrist step)
    let keysLifted = false;
    if (carryingKeys && h.sendTo === null) {
      // Let him show the keys across the line and still take them back.
      // As he runs out of reach, lift the wrist toward shoulder height
      // instead of stretching the arm. Wind up only on button-up.
      // The lift is what the place across the felt asks: at that height the
      // same arm comes over the place. Past its whole reach across, the wrist
      // is at shoulder height and the arm's length stops it short.
      const S = shoulderNow(side, c);
      const R = strokeReach(sent);
      const under = S[1] - goal[1];
      if (under > 0 && dist(goal, S) > R - 5e-7) {
        const flat = Math.hypot(goal[0] - S[0], goal[2] - S[2]);
        const room = Math.sqrt(Math.max(0, (R - 2e-6) * (R - 2e-6) - flat * flat));
        keysLifted = under - room > 0;
        goal = add(goal, [0, Math.max(0, under - room), 0]);
      }
      goal = onArm(side, goal, R);
    }
    // Do not wind up a slide towards the felt behind the held fan.
    if (sent && (h.sendTo !== null || (!carryingKeys && dist(to.p, shoulderNow(side, c)) > strokeReach(sent) - 5e-7 &&
        !recoveredPeer(world, side, h)))) {
      const a = h.sendTo ?? stationaryCash(h, sent) ?? aim(feltY, h.stackEye);
      const D = Math.hypot(a[0] - sent.p[0], a[2] - sent.p[2]);
      if (D > 1e-6) {
        const u: Vec3 = [(a[0] - sent.p[0]) / D, 0, (a[2] - sent.p[2]) / D];
        const edge = letGoEdge(world, side, h, sent, o.p, onArm(side, to.p, strokeReach(sent)), a);
        // WHERE THE TABLE SAYS WHETHER A LET-GO FLIES (the lead's B1408, 3), the speed is read for the place the
        // thing is let go from, at the bound, not for where the thing is now: by the table's let-go a thing let
        // go over his money or inside a standing thing's outline does not fly, it goes home. MEASURED before
        // this on a merge with the table's let-go: read from where the keys were (over his money, no speed
        // flies) the stroke was taken for the fastest, the hand waited 0.39 m back from the bound, and the keys
        // were let go 28.4 mm inside the ashtray's outline and went home, 414.4 mm from the pointer's place.
        const atEdge: Vec3 = [sent.p[0] + edge[0] - h.p[0], sent.p[1], sent.p[2] + edge[2] - h.p[2]];
        // (And along the line from that place to the pointer's, which stands while the pointer stands: read along
        // the line from where the thing is now, which turns as the hand goes, the speed for a line a standing thing
        // stands in changed from tick to tick. MEASURED on that merge: the keys in the right hand sent to their
        // home at (-0.39, 0.2), the ashtray in the line, the waiting place went between (-0.272, 0.345) and
        // (-0.037, 0.633) every few ticks and the stroke was not made in 102 ticks.)
        const De = Math.hypot(a[0] - atEdge[0], a[2] - atEdge[2]);
        const along: Vec3 = (port.letGoAhead || takesPlace()) && De > 1e-6 ? [(a[0] - atEdge[0]) / De, 0, (a[2] - atEdge[2]) / De] : u;
        const about = takesPlace() ? STROKE.setSpeed : port.letGoAhead ? strokeSpeedAbout(world, h, sent.id, atEdge, along, De, true) : strokeSpeedAbout(world, h, sent.id, sent.p, u, D);
        h.sendAbout = about;
        const needs = ((STROKE.ticks + 1) * about) / hz;
        // the place to wait: back along the line from the bound until the stroke has its room there (the line
        // seldom runs straight out from the shoulder, so the room is read, not taken as the way back)
        const wants = needs * 1.05 + 0.004;
        let back = wants;
        goal = add(edge, scale(along, -back));
        for (let i = 0; i < 8 && roomTo(side, goal, along, sent) < wants; i++) {
          back += wants - roomTo(side, goal, along, sent) + 0.002;
          goal = add(edge, scale(along, -back));
        }
        // Backing away from the edge replaces the earlier carry goal. The
        // place where the hand actually waits may itself be over a pile.
        if (sent.kind === "stack") goal = wayOverMoney(world, side, h, goal, to.q);
        // The last steps may cross a taller pile than the waiting place.
        // Do not wind back down between successive clearance lifts.
        if (h.strokeFloor !== undefined && goal[1] < h.strokeFloor) goal = [goal[0], h.strokeFloor, goal[2]];
        wait = { id: sent.id, from: sent.p, at: goal, u, D };
      } else wait = { id: sent.id, from: sent.p, at: h.p, u: null, D: 0 };
    }
    // THE CARRY BEGINS EVENLY (the lead's B1382, 7 and B1417, 3: 5 mm a tick after a hold). The hand that has taken
    // a thing goes from its hold up to the carry's place by this lag, whose first step is its largest. MEASURED
    // before this, real table, seed 2: the keys' wrist stepped 5.18 mm in the first tick of the carry (19 ticks
    // after the hold; 4.25 mm from their home). So over the carry's first CARRY_EASE_TICKS the lag's share comes
    // in from nothing to its own.
    // (SLOWLY AT FIRST, not in equal parts. MEASURED with equal parts on a scratch merge of the join
    // 81685149, the table's 1e041168 and cd52fb07, tests/hands.mouse-reach, the stroke in reverse: the keys came
    // back to the right hand by the table's slide, the pointer past the bound; on a table that takes a named place
    // the stroke is made at the set speed, its run is 0.167 m and the place the hand waits at lay 170.2 mm from
    // where it took the keys (about 107 mm on a table that takes none): the carry's first two steps were 3.12 and
    // 6.13 mm, the second 20 ticks after the hold, where the bar is 5. In equal parts the first step is as large
    // as the way is long. The share now comes in slowly, then fast, then slowly, and is whole after CARRY_FULL_TICKS
    // of the 12 (x cubed times 6 x squared - 15 x + 10, x the part of those ticks gone): of that way the first
    // steps are 0.32 and 2.17 mm, and the shares of the 12 ticks add up to 7.5 where equal parts add up to 6.5, so
    // the hand is at its place no later. (NOT the square of x, which was here for one commit, 06f88967: its shares
    // add up to 4.5, the hand came 2 ticks later, and tests/hands.mouse-fanrow read a wrist's step of 1.884 mm on
    // tick 61 of the hold, where the bar is 1 from tick 61 and equal parts read 0.774. The same curve over all 12
    // ticks, shares 6.5, read 1.029 there.)
    const easedX = Math.min(1, (h.carried + 1) / CARRY_FULL_TICKS);
    const eased = h.mode === "carry" && h.carried < CARRY_EASE_TICKS ? easedX * easedX * easedX * (easedX * (6 * easedX - 15) + 10) : 1;
    if (h.mode === "carry" && h.carried < 999) h.carried++;
    const fan = fanArc(world, side, h, h.q, to.q);
    const step = scale(sub(goal, h.p), (showing ? 0.5 : fan?.share ?? 0.22) * eased * lowering);
    // Leave the recovery solver's shortening margin in this step rather
    // than banking a near-limit step as extra travel on the next tick.
    const recovering = world.hands.more?.bodyWithHead && !world.hands[side].tracked;
    const ringMove = carryingKeys && s.ringArm === side && h.holds === h.lowKeys;
    // The slow lift protects the grip. Once he lets go for a named stroke
    // from his own side, wind up at the normal wrist speed.
    const slowLift = ringMove && !(h.sendTo && h.ownRing === h.holds);
    const followingCard = h.stackEye && !h.stackPress && s.leanMoved === s.tick;
    const top = ((slowLift ? Math.min(wristStep(hz), 0.60 / hz) : wristStep(hz)) - (recovering ? 1e-6 : 0) -
      (followingCard ? LEAN.mPerSecond / hz : 0)) * lowering;
    const far = len(step);
    let next = add(h.p, far > top ? scale(step, top / far) : step);
    if (wasOnArm) {
      // the idle hover: on the arm and clear of the other hand at every tick, and over a thing that stands
      const on = hoverStep(side, next, clearOf);
      const over = hoverOver(world, on, h.q);
      const asked = over === on ? on : offStep(h.p, over);
      next = hoverStep(side, asked, clearOf);
      // (and no farther than a tick's top step: MEASURED before this, the left hand that had laid a stack at
      // (0.15, 0.45), 0.18 m from the right wrist, turned idle there and stepped 117.0 mm to the keep-off's edge)
      if (dist(next, h.p) > top) next = add(h.p, scale(norm(sub(next, h.p)), top));
      // AND THE OTHER HAND'S KEEP-OFF DOES NOT SEND IT INTO A THING THAT STANDS TALL (the lead's B11402, Dec 18,
      // 2026). That keep-off is laid on after the way round the bottle (hoverOver) and had the last word. MEASURED
      // before this, the whole table, seed 1987 (tests/shop.paid-bottle-after-check.test.ts): the paid whiskey bottle
      // laid by his left arm at (-0.046, 0.398), the pointer's place (0.033, 0.367), the right hand at rest: the left
      // hand, free again after his check, was asked round the bottle to (0.050, 0.453), then out of the right
      // hand's 0.2 m to (-0.057, 0.491), across the bottle; it went through it at 2.19 m/s on ticks 7853 to 7855
      // and the bottle went 1.19 m, off the table's left edge, broken on the floor. So where the place asked was
      // put aside by the other hand's keep-off, and the step as it is at last would stand in such a thing's
      // keep-off across the felt, deeper than the hand stands in one now, the hand stays where it is this tick.
      // (Only there. A hand the other hand's keep-off does not move goes as it did: the hand free beside the beer
      // bottle it has laid stands inside that bottle's keep-off and must go on out of it, MEASURED red on three
      // wider cuts, tests/hands.mouse-letgo.test.ts.)
      if (!clearOfIt(onArm(side, asked), clearOf)) {
        const round = hoverOver(world, next, h.q);
        const deep = Math.hypot(round[0] - next[0], round[2] - next[2]);
        if (deep > 0) {
          const here = hoverOver(world, h.p, h.q);
          if (deep > Math.hypot(here[0] - h.p[0], here[2] - h.p[2])) next = h.p;
        }
      }
    } else if (empty) {
      // (THE TWO DO NOT CLIMB EACH OTHER, the lead's B1552, 2. MEASURED before this, the page's seat-press row, seed
      // 2: his fan held at the pointer's place, the right wrist inside 0.2 m of the left at rest, both hands took
      // the branch below, each sent over the other a top step at a time: both rose 36.67 mm a tick, fell back and
      // rose again while the pointer stood still, and the button's up found the hand at 2.185 m/s, so the fan was
      // thrown and not laid: 0 cards in his row 62 ticks later. tests/hands.mouse-fanrow.test.ts.)
      // an empty hand: aside across the felt, no farther than a tick's top step; where that step would end inside
      // the keep-off and the hand is not inside it, round its edge (roundTo, which adds no height of its own)
      const out = aside(side, next, o.p);
      const short = dist(out, h.p) <= top + 1e-9 ? out : add(h.p, scale(norm(sub(out, h.p)), top));
      next = dist(short, o.p) < apart && dist(h.p, o.p) >= apart - 1e-6 && dist(out, o.p) > 1e-6 ? roundTo(h.p, out, o.p, apart, top) : short;
    } else if (faceUpFan) {
      next = hoverStep(side, next, o.p);
    } else if (h.mode !== "watch" && h.mode !== "latched" && h.mode !== "press" && dist(next, o.p) < apart) {
      // on its way past the other hand: over it, never through it
      const out = sub(next, o.p);
      const over = add(o.p, scale(norm([out[0], Math.abs(out[1]) + 0.03, out[2]]), apart));
      // ROUND IT, NOT ACROSS IT IN ONE TICK (the lead's B1382, 7: no wrist step over 36.67 mm). The place over the
      // other wrist is the mirror of a place under it. MEASURED before this, real table, seed 2, the bound on: the
      // left hand carried a stack toward (0.44, 0) and came to the right wrist's 0.2 m from 63 mm under it, and
      // stepped 156.3 mm up in one tick; let go and on its way back it stepped 44.0, 41.8 and 38.1 mm; the right
      // hand at rest, the left passing 67 mm over it, stepped 169.0 mm up in one tick. So a place over it that is
      // farther than a tick's top step is gone toward round the 0.2 m, a top step at a time.
      next = dist(over, h.p) <= top + 1e-9 ? over : roundTo(h.p, over, o.p, apart, top);
    }
    // A BOTTLE BROUGHT TO A HEAD COMES BACK ON THE ARM (BROUGHT_STANDING). MEASURED before this: the whiskey bottle at
    // Donnie's head at the arm's end, E let go: 3 ticks on, the shoulder gone back under it, the wrist was 73
    // micrometres past the arm for one tick (the lag above goes from where the wrist was). The wrist goes with the arm.
    if (h.mode === "carry" && h.sendTo == null && len(s.lean) > 0) {
      const bottle = held(world, h);
      if (bottle && BROUGHT_STANDING.includes(bottle.kind)) next = onArm(side, next);
    }
    // THE BOUND (rulings B1286, 2 and 3; B1295, 3 (i)): a hand that carries, or goes on after a throw, is asked no
    // farther from its shoulder than the arm and the lean. A carried thing with a way of its own is let go as the
    // hand comes to the bound, with the hand's speed, and goes on by the table's play; a thing with no way stays
    // in the hand, the wrist at the bound.
    // an empty hand on its way back to its arm or to its rest goes over a standing thing too (B1307, 4)
    if (HOVER.onArm && !wasOnArm && h.mode === "free" && h.holds === null) {
      const over = hoverOver(world, next, h.q);
      if (over !== next) next = offStep(h.p, over);
    }
    let opened = false;
    // THE LAST STROKE (above, STROKE): the button is up over a place past the bound, and the hand is where it waits
    if (wait && h.sendTo !== null) {
      if (!wait.u) {
        h.stroke = { step: [0, 0, 0], left: STROKE.ticks, keys: carryingKeys };
        strokeOn(world, side, h);
        return;
      }
      const stood = dist(next, h.p) < 1e-4;
      if (dist(h.p, wait.at) < STROKE.nearM || stood) {
        const room = roomTo(side, h.p, wait.u, sent);
        let full = takesPlace() ? STROKE.setSpeed : strokeSpeed(world, wait.id, wait.from, wait.u, wait.D);
        // what lies low is ridden over (STROKE_RISES_M, above)
        let rise = 0;
        // (AND WHAT THE THING WOULD BE PUT ASIDE BY, the lead's B1455, 2: MEASURED before this, on this tree's table,
        // the keys sent to (0, -0.3) were let go 28 mm over the felt with their edge 45 mm inside the ashtray's
        // outline and 2 mm under its top; the table put them 42 mm to the side on that tick, they went on along a
        // line beside their own and lay 42.5 mm from the place, and the ashtray was moved 5.6 mm. The table's
        // play says where the thing would lie: farther than STROKE_OFF_M from the place, across the felt, the
        // stroke rises as for a let-go that does not fly.)
        if (!takesPlace() && (!strokeFlies(world, wait.id, wait.from, wait.u, full, 0) || offPlace(world, wait.id, wait.from, wait.u, wait.D, full, 0) > STROKE_OFF_M)) {
          for (const up of STROKE_RISES_M) {
            const v = strokeSpeed(world, wait.id, wait.from, wait.u, wait.D, up);
            if (!strokeFlies(world, wait.id, wait.from, wait.u, v, up) || offPlace(world, wait.id, wait.from, wait.u, wait.D, v, up) > STROKE_OFF_M) continue;
            rise = up;
            full = v;
            break;
          }
        }
        // a hand that can come no nearer its waiting place makes the stroke its room allows: the thing falls short
        const v = stood ? Math.min(full, (room * hz) / (STROKE.ticks + 1)) : full;
        const needs = ((STROKE.ticks + 1) * v) / hz;
        if (needs <= room + 1e-9) {
          const stride = tidy3([(wait.u[0] * v) / hz, rise / STROKE.ticks, (wait.u[2] * v) / hz]);
          if (sentAs?.kind === "stack" && sentLaid && takesPlace()) {
            // The table uses the last four steps at release. Clear their
            // supports BEFORE step one, never change speed mid-stroke.
            const wrist = world.hands[side].wrist;
            const supports = everything(world).filter(t => t.where === "table" && t.id !== sentAs.id && isCash(t));
            const floor = { shape: sentAs, turn: qMul(wrist.q, world.hands.more[side].thingInHand?.q ?? qMul(qConj(wrist.q), sentAs.q)), supports };
            const start = add(wrist.p, rot(wrist.q, sentLaid));
            start[1] -= OVER_MONEY_M;
            let up = 0;
            for (let i = 0; i <= STROKE.ticks; ++i) up = Math.max(up, stackLift(add(start, scale(stride, i)), floor));
            h.p = wrist.p;
            if (up > 1e-6) {
              h.p = tidy3(add(wrist.p, [0, Math.min(OVER_MONEY_RISE_M, up), 0]));
              h.strokeFloor = h.p[1];
              return;
            }
          }
          h.stroke = { step: stride, left: STROKE.ticks, keys: carryingKeys };
          strokeOn(world, side, h);
          return;
        }
        // not yet room for the stroke: the hand goes on to its waiting place, where there is
      }
    }
    if (h.mode === "carry" && h.holds !== null) next = heldClear(world, side, h, next, qSlerp(h.q, to.q, 0.22), top);
    // (a tool brought to a head gives way to the head at once: broughtAway)
    if (h.mode === "carry" && h.holds !== null) next = broughtAway(world, side, h, next, qSlerp(h.q, to.q, 0.22), top);
    // A THING SAL SERVED, OR CARDS OR CASH CARRIED TOWARD A MAN, STAYS ON THE ARM: the wrist no farther from its shoulder than the arm as drawn,
    // and brought back onto it no faster than a tick's top step (he sits back from a lean with it in his hand)
    h.pastArm = false;
    if (HOVER.onArm && !BOUND.on && h.mode === "carry" && dist(next, shoulderNow(side, c)) > ARM_FULL_M - 5e-7 &&
        (servedHeld(world, h) || windingUp(world, h))) {
      const on = onArm(side, next);
      next = dist(on, h.p) <= top + 1e-9 ? on : add(h.p, scale(norm(sub(on, h.p)), top));
      h.pastArm = true;
      // B12329: the arm's place is not one that puts a served thing into what stands (heldClear ran before the
      // arm's bound and the bound drew the wrist back in). It goes round, and where the way round is past the arm
      // the wrist waits where it is. MEASURED before this (tests/hands.mouse-drink.test.ts, the pointer on Donnie):
      // the hands kept the tumbler beside his own glass and the wrist stood 0.5651 m from its shoulder on 31 ticks.
      if (servedHeld(world, h)) {
        const S = shoulderNow(side, c);
        const round = heldClear(world, side, h, next, qSlerp(h.q, to.q, 0.22), top);
        if (dist(round, next) > 1e-9) {
          if (dist(round, S) <= ARM_FULL_M - 5e-7) next = round;
          else if (dist(h.p, S) <= ARM_FULL_M - 5e-7) next = h.p;
        }
      }
    }
    // B12357: nor into the glass in the other hand (after the arm's bound: it may have drawn the wrist back in). A
    // wrist the arm holds waits where it is rather than go past the arm.
    if (h.mode === "carry" && h.holds !== null) {
      const out = clearOfOtherGlass(world, side, h, next, qSlerp(h.q, to.q, 0.22), top);
      if (out !== next) next = !h.pastArm || dist(out, shoulderNow(side, c)) <= ARM_FULL_M - 5e-7 ? out : h.p;
    }
    if (HOVER.onArm && BOUND.on && !hovering && (h.mode === "carry" || h.mode === "free") && dist(next, shoulderNow(side, c)) > BOUND_FULL_M - 5e-7) {
      next = onArm(side, next, BOUND_FULL_M);
      const shape = h.mode === "carry" ? held(world, h) : null;
      // the ranking card's way is home (B1295, 3): it is let go when the wrist has stood at the bound as long as the
      // table's mean of a throw is, so that it lies where it is let go
      h.still = shape?.kind === "ranking_card" && dist(next, h.p) < 1e-6 ? h.still + 1 : 0;
      if (shape && hasWay(shape, h.tookAt) && (shape.kind !== "ranking_card" || h.still > STROKE.ticks)) {
        h.holds = null;
        h.mode = "free";
        h.lift = 0;
        h.turn = 0;
        opened = true;
        h.follow = ticks(FOLLOW_S);
      }
    }
    // APART AT THE HEIGHT THE STEP ENDS AT (the lead's B1455, 3 a; tests/hands.mouse-reach-two, the carry across).
    // `aside` keeps an empty hand off the other wrist across the felt at the height its step had THEN; the way over
    // a standing thing (hoverOver, above) changes that height afterwards. MEASURED before this on a merge with the
    // table's 0b28f0af, seed 2: the left hand laid a stack the table answered at (0.2164, 0.2242) and came back past
    // the resting right hand, coming down 4 mm a tick as it went: the wrists stood 199.39 to 199.97 mm apart on 7
    // ticks (the bar: 200). So the keep-off is read once more for the place the step ends at; a place already
    // apart is left as it is, and no step is made longer than a tick's top step by it.
    if (h.mode === "free" && h.holds === null && !hovering) {
      const kept = aside(side, next, o.p);
      if (kept !== next && dist(kept, h.p) <= top + 1e-9) next = kept;
    }
    // The last tracked palm can be level with a pile. After the break tick
    // the wrist still has to cross it, even without a single mouse event.
    // Lift before crossing, as for a standing glass; don't mute real pushes.
    if (h.fromXR) {
      const grip = rot(qSlerp(h.q, to.q, 0.22), PUSH.grip);
      const at = add(next, grip);
      let y = next[1];
      for (const o of everything(world)) {
        if (!isCash(o) || o.where !== "table" ||
            Math.hypot(at[0] - o.p[0], at[2] - o.p[2]) > PUSH.radiusM + o.radius + PUSH.clearM) continue;
        y = Math.max(y, o.p[1] + o.halfHeight + PUSH.belowM + PUSH.overM - grip[1]);
      }
      if (y > next[1]) next = offStep(h.p, [next[0], y, next[2]]);
      if (dist(h.p, next) < 1e-6) delete h.fromXR;
    }
    // (his cash goes over lying money, not through it: overLyingMoney, B10234)
    if (h.mode === "carry" && h.holds !== null && !opened) next = overLyingMoney(world, side, h, next, tidyQ(qSlerp(h.q, to.q, 0.22)));
    const carried = h.mode === "carry" && !opened ? held(world, h) : null;
    if (desktopStack(carried) && TURNS[h.turn] === "down") {
      const q = tidyQ(qSlerp(h.q, to.q, 0.22));
      const up = wayOverMoney(world, side, h, next, q, 0, true);
      if (up[1] > next[1])
        next = up[1] - h.p[1] > top ? [h.p[0], h.p[1] + top, h.p[2]] : offStep(h.p, up);
    }
    // A hand switch parks the stack, not the leaning shoulder. Look ahead
    // to where the arm will need to be when seated, but move only as far as
    // this tick requires. Leave room for the whole low-to-level grip change:
    // lifting only at the edge of a roll made the stack jump, then dip.
    if (s.reachReturn === side && h.mode === "latched") {
      const cash = held(world, h);
      if (cash && desktopStack(cash)) {
        const q = tidyQ(qSlerp(h.q, to.q, 0.22));
        const rest = onArm(side, next, ARM_FULL_M, shoulderOf(side, c));
        const grip = gripFor(side, cash);
        const room = grip.takeAt ? dist(grip.takeAt, grip.thingInHand.p) : 0;
        const clear = rest === next ? next : wayOverMoney(world, side, h, rest, q, room);
        const rise = Math.min(OVER_MONEY_RISE_M, Math.max(0, clear[1] - next[1]));
        const step = onArm(side, [next[0], next[1] + rise, next[2]]);
        next = overLyingMoney(world, side, h, step, q);
      }
    }
    // (a boombox in the hand passes through no furniture by the chair, B9891: the last word on this tick's step, after the arm's)
    const past = h.mode === "carry" && h.holds !== null && !opened ? pastFurniture(world, side, h, next, to.q, top) : null;
    if (past) next = past.p;
    // During the return the old wrist can be outside the NEW shoulder's
    // sphere. A lag step toward a legal goal is then not necessarily legal.
    // Keep the height if possible. If that costs more than one step, start
    // from the nearest point on the sphere and spend the remaining distance
    // toward the goal. Both endpoints of that final step are inside the arm.
    // A detour around the other hand may also leave the arm's sphere.
    // Don't brake a player's face-down flick to fold.
    // Returning from XR can leave a stationary wrist outside the new
    // shoulder sphere, even with an unchanged pointer and a legal goal.
    // The watch only needs the right-hand detour above. Either wrist can
    // present the cards: a left-handed show reached 571.8 mm after a switch.
    const presenting = faceUpFan || (side === "left" && h.mode === "carry" &&
      TURNS[h.turn] === "up" && held(world, h)?.kind === "fan");
    // An empty hover can also outlast a manual lean. The shoulder has
    // already moved this tick (including the last step back to the seat),
    // so wasOnArm can be false even when the previous pose was legal.
    const returningHover = hovering && !wasOnArm && s.leanMoved === s.tick &&
      dist(h.p, shoulderNow(side, c)) <= ARM_FULL_M - 1e-6 + top;
    // The pot has no owner. Its stack cannot take a wager stroke, but it
    // still needs the moving shoulder's limit before the lay starts.
    const potStack = HOVER.onArm && !BOUND.on && carried?.kind === "stack" && carried.owner === null;
    if (potStack || returningHover || followingFan || s.reachReturn || s.rankReach?.side === side || s.pressReach?.kind === "roll" || presenting || layingFan(world, h) || (s.xrReturn && empty) || desktopStack(sentAs) || desktopCard(sentAs) || h.stackEye || s[other(side)].stackEye ||
        ((s.pressReach?.kind === "keys" || s.pressReach?.beside) && side !== s.pressReach.side)) {
      const on = onArm(side, next);
      if (dist(h.p, on) <= top) next = on;
      else {
        const shoulder = shoulderNow(side, c);
        const old = sub(h.p, shoulder);
        const near = len(old) <= ARM_FULL_M - 1e-6 ? h.p : add(shoulder, scale(norm(old), ARM_FULL_M - 1e-6));
        const left = Math.max(0, top - dist(h.p, near));
        next = dist(near, on) <= left ? on : add(near, scale(norm(sub(on, near)), left));
      }
    }
    // Wind up flat until the ring clears the rim in both its current and low seats.
    const overRim = carryingKeys && h.sendTo && sentAs && (underKeys(world, sentAs).length || underKeys(world, sent).length);
    if (overRim && next[1] < h.p[1]) next = [next[0], h.p[1], next[2]];
    if (carryingKeys) next = onArm(side, next, strokeReach(sent));
    // The lifted ring's step is no longer than the wrist's own (B12696; MEASURED before this: 2.406 m/s on the tick
    // the right hand closed on the ring with the pointer already across the felt, the bound off). Both ends are on
    // the arm the ring is carried on, so every place between them is.
    if (keysLifted && dist(next, h.p) > top && dist(h.p, shoulderNow(side, c)) <= strokeReach(sent) + 1e-9) next = add(h.p, scale(sub(next, h.p), top / dist(next, h.p)));
    h.p = tidy3(next);
    // The shoulder can retreat while the other hand is in charge. Keep
    // the reachable position, not the old target out over the pot, or
    // the wrist will spring back there as soon as the lean ends.
    if (s.reachReturn === side && h.mode === "latched" && h.stay && !h.stayLean) {
      const thing = held(world, h);
      if (s.ringArm === side || (thing && isCash(thing) && thing.owner === "You")) h.stay.p = h.p;
    }
    // (an aimed thing is turned for the place the wrist is put at on this tick, not for the place asked: aimedTurnAt)
    if (!overRim && (!past || past.turn > 0)) {
      const aimed = opened ? null : aimedTurnAt(world, side, h, h.p, to.q);
      let rate = lowering * (past?.turn ?? 1);
      if (ringMove && !h.sendTo) rate = Math.min(rate, 3 / (hz * 0.22 * Math.max(qAngle(h.q, aimed ?? to.q), 1e-5)));
      h.q = tidyQ(fan && !opened && !aimed ? fan.at(h.p, fan.share * rate) : qSlerp(h.q, aimed ?? to.q, 0.22 * rate));
    }
    h.pinch = opened ? 0 : tidy(lerp(h.pinch, to.pinch, 0.3));
    h.curl = opened ? CURLS.open : (h.curl.map((v, i) => tidy(lerp(v, to.curl[i], 0.3))) as FiveFingers);
  };
  /** Releases a stale mouse hold or reach when the table/engine reclaimed or cleared the prop (e.g. hand_ended -> next deal). */
  const clearStaleHold = (world: Readonly<World>, side: HandSide) => {
    const h = s[side];
    if (h.holds !== null) {
      const gone = !port.shape(world, h.holds);
      const dropped = h.line.length === 0 && (h.mode === "carry" || h.mode === "latched") && world.hands[side].holds !== h.holds;
      if (gone || dropped) {
        delete h.stand;
        delete h.regrab;
        delete h.inspect;
        h.stroke = null;
        h.sendTo = null;
        delete h.strokeFloor;
        h.sendTurn = 0;
        h.sendAbout = null;
        h.ways = null;
        h.holds = null;
        h.mode = "free";
        h.stay = null;
        h.lift = 0;
        h.turn = 0;
        h.upWaiting = false;
        play(h, []);
      }
    } else if (h.mode === "reach") {
      const target = h.line.find((p) => typeof p.holds === "string")?.holds;
      if (target && !port.shape(world, target)) {
        delete h.inspect;
        h.mode = "free";
        h.upWaiting = false;
        play(h, []);
      }
    }
  };
  /**
   * The hand that asked its thing back (grab, above): once the table has it on its way the hand is sent for it
   * where the way ends, over that place while it comes and down on it when it lies; the hold is then given as any
   * hold is. Where the way ends past this hand's reach the hand goes no farther than its bound and comes back
   * (ruling B1319, 4), and the thing lies nearer for the next press.
   */
  const callBack = (world: Readonly<World>, side: HandSide) => {
    const h = s[side];
    if (!h.calls) return;
    const slide = world.hands.more[side].slide;
    if (!slide || slide.id !== h.calls.id || slide.until < s.tick) {
      // THE THING LAY IN THE WAITING HAND'S OWN CATCH (the hands' system, T.grabReachM from the grip's point): no
      // slide was asked, the system gave the hold as it gives any hold, and the hand keeps it: it closes where it
      // waits and carries. MEASURED before this, on a merge with the table's slide: the keys stroked to
      // (0, 0.06) lay 64 mm from the waiting hand, were given to it on the call's first tick, were let go on the
      // call's last (they fell 6 mm) and the wrist then stepped 27.15 mm in one tick toward them.
      const got = world.hands[side].holds === h.calls.id ? port.shape(world, h.calls.id) : null;
      if (got) {
        const closed = closedFor(gripFor(side, got));
        const at: HandPose = { p: h.p, q: h.q, pinch: h.pinch, curl: h.curl };
        h.tookAt = [got.p[0], h.calls.y, got.p[2]];
        h.tookTurn = null;
        h.calls = null;
        play(h, [
          { to: { ...at, ...closed }, ticks: ticks(0.1), holds: got.id },
          { ticks: ticks(c.hands.checks.blendInSeconds * (got.flat ? 2 : 1)) },
          { to: { ...at, ...closed, p: add(at.p, [0, 0.012, 0]) }, ticks: ticks(0.1), then: "carry" as Mode },
        ]);
        return;
      }
      if (h.line.length === 0) h.calls = null;
      return;
    }
    const shape = port.shape(world, h.calls.id);
    const y = h.calls.y;
    const reach = h.calls.reach;
    h.calls = null;
    h.holds = null; // (the closing names it again)
    if (!shape) return;
    const lies: ThingShape = { ...shape, p: [slide.ends[0], y, slide.ends[1]], where: "table" };
    const comesIn = slide.until - s.tick + 2;
    if (dist(graspPose(side, c, lies).p, shoulderNow(side, c)) <= reach) grab(world, side, lies, false, comesIn);
    else {
      const wait = { ...graspPose(side, c, lies), pinch: 0, curl: CURLS.open };
      wait.p = tidy3(onArm(side, wait.p, reach - BACK_INSIDE_M));
      h.mode = "reach";
      play(h, [{ to: wait, ticks: Math.max(reachTicks(h.p, wait.p), comesIn) }]);
    }
  };
  const stepOnce = (world: Readonly<World>) => {
    delete s.shutter;
    // (every thing's shape is read once in the step: everything, above)
    stepping = true;
    shapesNow = targetsNow = null;
    // (a place named for a let-go is the one tick's)
    s.left.named = null;
    s.right.named = null;
    delete s.left.intoFan;
    delete s.right.intoFan;
    try {
      clearStaleHold(world, "left");
      clearStaleHold(world, "right");
      callBack(world, "left");
      callBack(world, "right");
      // The previous tick's real fingertip hold, not R down. Only the mouse
      // that made the hold turns; a headset owns its own recentering.
      if (s.tick === world.tick && s.watchKey === "seat" && world.hands.presses.includes("watch.seat")) {
        s.seatReturn = { yaw: s.yaw, pitch: s.pitch, start: s.tick };
      }
      if (s.pad && s.tick < world.tick) {
        disarmPad();
        delete s.pad;
      }
      if (s.pad) checkPad(world);
      if (s.dialLift && (!freeLift(world) || (s.dialLift !== "rising" && !world.ui.watchUp))) dropLift();
      const beforeX = s.x, beforeY = s.y;
      while (queue.length > 0 && queue[0].tick <= s.tick) {
        const { event, tick } = queue.shift()!;
        take(world, event, tick);
        // A down may lend the pointer to the nearer hand. Remember it after that choice.
        if (event.type === "down" && s.button) s.buttonHand = s.active;
        if (event.type === "up" || event.type === "cancel") delete s.buttonHand;
        if (event.type === "down" || event.type === "up" || event.type === "cancel") delete s.glassTrail;
      }
      // THE PRESS HELD OVER THE SLIDE (State.slidePress): made on the first tick his slide of the thing is over, and
      // on that tick only, where the thing lies in the picture with nothing before it (the pointer's own pick, read
      // at the thing's place in the picture, is that thing, and no chain and no man's thing is under that place)
      // and a hand of his that is empty and on no line has it
      // within the ordinary press's reach. The pointer need not be on it: the press was on that thing, and it moved.
      // It is one press, made as a press on the thing on this tick is: the same choice of hand, the same way in, the
      // same bound. A thing that is hidden, out of the picture or past the reach on that tick is not gone for, then
      // or when it comes back into the picture or the reach (B10700: no grab on re-entry after a failed handoff).
      if (s.slidePress !== undefined) {
        const lies = port.shape(world, s.slidePress);
        if (!s.button || s.looking || s.watchUp || s.recline || !lies) delete s.slidePress;
        else if (slideEnds(world, lies.id) === 0) {
          delete s.slidePress;
          const at = screenOf(lies.p);
          if (at && Math.abs(at[0]) <= 1 && Math.abs(at[1]) <= 1) {
            const [x, y] = [s.x, s.y];
            s.x = at[0];
            s.y = at[1];
            const reaches = (side: HandSide) => s[side].holds === null && s[side].mode === "free" && s[side].line.length === 0 && s[side].follow === 0 &&
              (!HOVER.onArm || pressReachesAsNow(port, world, lies, side) || dist(graspPose(side, c, lies).p, shoulderNow(side, c)) <= (BOUND.on ? BOUND_FULL_M : ARM_FULL_M));
            if (!pullPointed(world) && !theirsPointed(world) && pointed(world, s.active)?.id === lies.id && (reaches(s.active) || (playersOwn(port, world, lies) && reaches(other(s.active))))) {
              take(world, { type: "down" });
              if (s.button) s.buttonHand = s.active;
            }
            s.x = x;
            s.y = y;
          }
        }
      }
      if (s.pressReach) approachPressed(world);
      if (s.feltTap) checkFeltTap(world);
      // (an Eject press that a hand has left, by this tick's keys and button too, is called off before either moves)
      ejectHeld(world);
      turnHeld(world);
      // The engine advanced without this source (e.g. tracked hands). An R/L
      // key-up in the headset never reaches the mouse. Retire its old hold
      // on the skipped tick, before reading the headset's last contact.
      if (s.tick < world.tick) {
        if (s.watchKey) releaseWatch();
        delete s.seatReturn;
      }
      const home = s.seatReturn;
      if (home) {
        const t = Math.min(1, (s.tick - home.start + 1) / ticks(0.55));
        const left = 1 - t * t * (3 - 2 * t);
        s.yaw = home.yaw * left;
        s.pitch = startPitch + (home.pitch - startPitch) * left;
        if (t === 1) delete s.seatReturn;
      }
      let hoverSide = s.active;
      {
        // the lean follows its keys, no faster than LEAN.mPerSecond; the eyes and the shoulders go with it
        const seated = world.ui.screen === "seated";
        if (!seated || world.game.over) cancelGrip();
        if (!seated) {
          delete s.leanCamera;
          s.leanTo = null;
          if (s.recline) s.recline = "return";
        }
        // (a tool brought to a head: the lean is toward the head of the man the pointer is on, and follows it: BROUGHT)
        if (s.leanTo !== null) {
          const hb = s[s.active];
          const tool = hb.holds !== null && hb.mode === "carry" ? held(world, hb) : null;
          const man = tool && broughtToHead(tool) ? manPointed(world) : null;
          const head = man ? (port.headOf?.(world, man) ?? null) : null;
          if (head) s.leanTo = [head[0], head[1], head[2]];
        }
        // Shift+E: an empty-handed lean away from the table (C12.m01).
        // No named action: activity.ts measures how far and how long.
        // Reach for the stack as the normal grasp plays, then follow a deliberate
        // drag. Hold the shoulder in place while the fingers set the money down.
        // A pointer move that came while his roll was still being picked up never reached the carry-move branch
        // of the move handler, so the carry began with no eye and no shoulder follow. Once the carry has begun,
        // take the standing pointer as that first carry move, on the same conditions as that branch.
        for (const side of ["left", "right"] as const) {
          const h = s[side], item = h.holds !== null ? held(world, h) : null;
          if (HOVER.onArm && !BOUND.on && h.mode === "carry" && item?.kind === "roll" && item.owner === "You" &&
              h.stackPress && h.cashMove === undefined && !h.stackEye && s.button && s.buttonHand === side &&
              world.hands[side].holds === item.id && !s.pressReach && !s.leanTo && !s.recline &&
              !s.looking && !s.watchUp && !s[other(side)].holds && (!len(s.lean) || s.reachReturn === side) &&
              Math.hypot((s.x - h.stackPress[0]) * aspect, s.y - h.stackPress[1]) > 0.02) {
            h.stackEye = [...headAt];
            h.cashMove = s.tick;
          }
        }
        let followStack: Vec3 | null = null;
        let dragPace = 1;
        for (const side of ["left", "right"] as const) {
          const h = s[side];
          // Even a *clear* patch of felt can be beyond the seated arm.
          // Start following the drag before the wrist reaches its limit;
          // retain the seated sightline, not a new aim on each lean tick.
          // Leave cap contact and the player's own E lean in control.
          if (HOVER.onArm && !BOUND.on && !h.stackEye && seated && s.button && s.buttonHand === side &&
              h.mode === "carry" && h.holds && world.hands[side].holds === h.holds && h.turn === 0 &&
              !h.sendTo && !h.lift && !s.leanTo && !s.pressReach && !s.recline && !s.looking &&
              !s.watchUp && !len(s.lean) && !s[other(side)].holds && !s[other(side)].line.length && byPointer(h)) {
            const item = held(world, h);
            if (item?.kind === "bottle_opener" && !capPose(world, side, item)) {
              const goal = carry(world, side, h, true);
              if (goal && dist(goal.p, shoulderNow(side, c)) > ARM_FULL_M &&
                  dist(goal.p, add(shoulderOf(side, c), leanFor(side, goal.p))) < ARM_FULL_M - 1e-6)
                h.stackEye = [...headAt];
            }
          }
          // The whole fan has no named slide. Follow a deliberate crossing
          // with the shoulder, preserving the last actual sightline.
          if (!h.stackEye && seated && s.button && s.buttonHand === side && layingFan(world, h) &&
              world.hands[side].holds === h.holds && !s[other(side)].holds && byPointer(h) &&
              !s.leanTo && !s.recline && !s.pressReach && !s.looking && !s.watchUp && !len(s.lean) &&
              !windingUp(world, h)) {
            const at = aim(), goal = carry(world, side, h, true);
            if (goal && pastHisLine(port.layout(world).lineRadius, at[0], at[2]) &&
                dist(goal.p, shoulderOf(side, c)) > ARM_FULL_M &&
                dist(goal.p, add(shoulderOf(side, c), leanFor(side, goal.p))) < ARM_FULL_M - 1e-6)
              h.stackEye = [...headAt];
          }
          // A named discard slides the rest of the way. Reaching after it
          // would move the player's view across the next card in the fan.
          // Only follow a stopped drag on our side when the intended
          // landing overlaps a physical object, not the empty felt.
          if (!h.stackEye && seated && s.button && s.buttonHand === side && h.mode === "carry" &&
              h.holds && world.hands[side].holds === h.holds && s[other(side)].holds === "fan.You" &&
              !h.inspect && !h.sendTo && !s.leanTo && !s.recline && !s.pressReach && !s.looking &&
              !s.watchUp && !len(s.lean) && TURNS[h.turn] === "down" && byPointer(h) &&
              s.moved !== undefined && s.tick - s.moved >= ticks(FOLLOW_S) &&
              desktopCard(held(world, h)) && !recoveredPeer(world, side, h) && !windingUp(world, h)) {
            const at = aim(), card = held(world, h)!;
            if (pastHisLine(port.layout(world).lineRadius, at[0], at[2])) continue;
            const footprint = outlineOf(at, card.q, card);
            if (!everything(world).some(o => o.where === "table" && o.id !== card.id &&
                !(o.kind === "card" && o.owner === "You" && o.flat) &&
                outlinesMeet(footprint, outlineOf(o.p, o.q, o), 0))) continue;
            const goal = carry(world, side, h, true);
            if (!goal || dist(goal.p, shoulderOf(side, c)) <= ARM_FULL_M ||
                dist(goal.p, add(shoulderOf(side, c), leanFor(side, goal.p))) >= ARM_FULL_M - 1e-6) continue;
            // A grazing edge can slide to adjacent felt. Check the laid grip
            // against every neighbour; the table still owns the named place.
            const now = world.hands[side].wrist, turn = qMul(goal.q, qConj(now.q));
            const centre = add(goal.p, rot(turn, sub(card.p, now.p))), q = qMul(turn, card.q);
            const asked = outlineOf(centre, q, card), layout = port.layout(world);
            const blocks = everything(world).filter(o => o.where === "table" && o.id !== card.id)
              .map(o => outlineOf(o.p, o.q, o));
            let to = centre, flat = asked;
            for (const block of blocks) {
              const shift = offOutline(flat, block, ASIDE.clearM);
              if (shift) flat = outlineOf(to = add(to, shift), q, card);
            }
            if (outlinesMeet(asked, flat, 0) && !pastHisLine(layout.lineRadius, to[0], to[2]) &&
                Math.hypot(to[0], to[2]) + flat.far <= (layout.feltRadius ?? layout.tableRadius) &&
                !blocks.some(o => outlinesMeet(flat, o, 0))) continue;
            h.stackEye = [...headAt];
          }
          if (!h.stackEye) continue;
          if (s.leanTo || s.recline || s.pressReach || h.mode === "free" ||
              (h.holds === null && !h.line.some(p => typeof p.holds === "string"))) {
            if (h.stackPress && len(s.lean) && !s.leanTo && !s.recline && !s.pressReach && !h.holds) s.stackReturn = h.stackEye;
            // Sitting back on the release tick reverses the wrist and
            // sends the cards back towards the player.
            if (h.fanFollow && h.mode === "free" && h.follow === ticks(FOLLOW_S) &&
                seated && !s.leanTo && !s.recline && !s.pressReach && !s.looking && !s.watchUp) {
              followStack = leanFor(side, h.fanFollow);
              s.reachReturn = side;
            }
            delete h.stackEye;
            if (len(s.lean)) s.reachReturn = side;
            continue;
          }
          const grasp = h.line.find(p => typeof p.holds === "string")?.to;
          // A sweep towards a face passes across the pot. Only follow a
          // stopped drag on the felt, never the projection of the throw
          // ray on the far rim. As with the wrist, wind up by sitting back.
          // A roll has no named stroke. Keep the support during its grip
          // and through the sweep, without advancing toward a passing aim.
          const roll = h.tookTurn === null && !!h.stackPress;
          if (grasp) followStack = roll ? s.lean : leanFor(side, grasp.p);
          else if (h.mode === "carry" && !h.sendTo && s.button) {
            // A discard carried back from across the line uses the normal
            // seated release stroke. Keep the last drag ray as he sits back.
            const returningCard = !h.rowPickup && !s[other(side)].holds && desktopCard(held(world, h));
            const goal = returningCard || windingUp(world, h) || (h.loosePickup && recoveredPeer(world, side, h)) ? null : carry(world, side, h, true);
            const alongRay = h.cashMove !== undefined || held(world, h)?.kind === "bottle_opener";
            followStack = goal && alongRay ? wagerLean(side, goal.p) : goal ? leanFor(side, goal.p) : [0, 0, 0];
            // While a stack is coming back from a reach, sitting back
            // during one continuous drag moves the felt under the pointer.
            // Keep the eye still during the sweep, just as for a roll.
            // A stopped drag can lean in again; a throw at a man can wind up.
            const returningBand = s.reachReturn === side && h.stackPress && h.tookTurn != null &&
              h.cashMove !== undefined && desktopStack(held(world, h));
            if ((roll || returningBand) && !goal && manPointed(world) === null) followStack = s.lean;
            // Let the hand lead the eyes. Accelerate into a sustained
            // drag, not the instant the pointer pauses over the pot:
            // the player may still be turning from the felt to a face.
            if (goal && h.cashMove !== undefined) {
              const age = s.tick - h.cashMove;
              dragPace = clamp((age - STROKE.ticks + 1) / Math.max(1, ticks(FOLLOW_S) - STROKE.ticks), 0, 1);
            }
          } else followStack = s.lean;
        }
        // Finish opening and lifting the empty hand above the stack
        // before sitting back. Otherwise the retreating shoulder drags
        // the wrist across the felt during a vertical clearance move.
        if (s.stackReturn && s.reachReturn && !s.leanTo && !s.pressReach && !s.recline &&
            !s.looking && s[s.reachReturn].line.at(-1)?.putDownEnd) followStack = s.lean;
        if (!s.leanTo && !s.pressReach && !s.recline && !s.looking) {
          for (const arm of [s.left, s.right]) {
            const rollLean = arm.line[0]?.rollLean;
            if (rollLean && arm.holds && arm.stackEye) followStack = rollLean;
            const openerLean = arm.line.at(-1)?.openerLean;
            if (openerLean) followStack = openerLean;
          }
        }
        const returningCash = seated && !world.game.over && s.stackReturn && s.reachReturn && !followStack &&
            !s.button && !s.looking && !s.leanTo && !s.pressReach && !s.recline && !s.watchUp &&
            !s.left.holds && !s.right.holds;
        if (returningCash && (s.moved === s.tick || s.stackAimUntil !== undefined) &&
            steadyCashAim(world, pointed(world, s.active))) {
          // A sweep can cross another pile first. Time the pause from
          // the last real pointer movement over a visible pile. A gap
          // lets the eyes move, but never extends the pause on its own.
          if (s.moved === s.tick) s.stackAimUntil = s.tick + ticks(2 * FOLLOW_S);
          if (s.stackAimUntil !== undefined && s.tick < s.stackAimUntil) {
            followStack = s.lean;
            // A press lends visible cash to the nearer empty hand. Let
            // that hand hover over the next stack when adding to a wager,
            // rather than crossing both arms on the press.
            // No loan or queued grip until the actual down rechecks the ray.
            const cash = pointed(world, s.active), away = other(s.active);
            if (cash && (cash.kind === "roll" || (desktopStack(cash) && port.playerMoney(world).some(m => m.pastLine))) &&
                canHover(s.active) && canHover(away)) {
              const from = (by: HandSide) => dist(graspPose(by, c, cash).p, shoulderNow(by, c));
              if (from(away) < from(s.active) - 1e-9) hoverSide = away;
            }
          }
        } else if (returningCash && s.moved === s.tick) {
          // With a wager down, keep the whole return sweep steady. When
          // sorting, the fingers can finish opening halfway through a move
          // to the next pile. Pause for that step only if the move heads
          // for the narrow centre of a band, not merely across its ends.
          // No target survives the step. Only a live hit can start a dwell.
          const money = port.playerMoney(world);
          const adding = money.some(m => m.pastLine);
          const dx = (s.x - beforeX) * aspect, dy = s.y - beforeY;
          const step2 = dx * dx + dy * dy;
          if (step2 > 0 && money.some(m => {
            const at = !m.pastLine && screenOf(m.p);
            if (!at || Math.abs(at[0]) > 1 || Math.abs(at[1]) > 1) return false;
            const x = (at[0] - s.x) * aspect, y = at[1] - s.y;
            if (adding) return Math.hypot(x, y) < Math.hypot(x + dx, y + dy);
            const steps = (x * dx + y * dy) / step2;
            if (steps < 0 || steps > ticks(FOLLOW_S)) return false;
            const pile = everything(world).find(t => t.id === m.id);
            if (!pile?.flatHalf || !desktopStack(pile) || pile.reserved) return false;
            const depth = dot(sub(m.p, headAt), camera().forward);
            const miss = Math.hypot(x - steps * dx, y - steps * dy) * depth * tanHalf;
            return miss < Math.min(...pile.flatHalf) / 4;
          })) followStack = s.lean;
        }
        // Until the fixed lift ends the wrist cannot follow a returning shoulder.
        const ring = s.ringArm && s[s.ringArm];
        // Keep the shoulder still through the stroke from his own side:
        // backing away now would move the wind-up and its release point.
        const liftingRing = ring && s.reachReturn === s.ringArm && (ring.line.some(p => p.then === "carry") ||
          (ring.ownRing === ring.holds && (ring.sendTo || ring.stroke)));
        // A blur cancels the pointer, not the offer. Sitting back would
        // pull the latched grip across the line to stay within arm's reach.
        // Preserve only the existing lean, never an aim or a release.
        if (s.pausedRing && (!seated || world.game.over || world.game.view?.stage !== "keys_offer" ||
            !world.game.view.player?.hasKeys || s.pausedRing !== s.ringArm || s.reachReturn !== s.pausedRing ||
            !ring || ring.mode !== "latched" || !ring.holds || world.hands[s.pausedRing].holds !== ring.holds))
          delete s.pausedRing;
        // Keep the existing stack lean through key dwell instead of backing out and reversing.
        const waitingRing = s.pressReach?.kind === "keys" && s.tick < s.pressReach.begin;
        const auto = s.feltTap?.lean ?? (s.pressReach && s.tick >= s.pressReach.begin ? s.pressReach.lean : liftingRing || s.pausedRing || waitingRing ? s.lean : followStack);
        let to: Vec3 = s.recline === "back" ? [0, 0, LEAN.mostM] : s.leanTo ? leanFor(s.active, s.leanTo) : auto ?? [0, 0, 0];
        if (s.rankReach) {
          const { side, lean } = s.rankReach, rank = s[side];
          if (!seated || world.game.over || s.recline || (!rank.holds && !rank.line.length) ||
              (rank.holds && held(world, rank)?.kind !== "ranking_card")) {
            if (len(s.lean) && !s.leanTo && !rank.holds) s.reachReturn = side;
            delete s.rankReach;
          } else if (!auto) {
            // F reads from the seat. Reverse restores the original
            // press support (or the player's E lean) before laying down.
            // Tab or blur pins this wrist in the room, including mid-lift.
            // Keep its current support too: neither the pickup lean nor E
            // on the other hand should take the eyes through those fingers.
            if (rank.mode === "latched" && TURNS[rank.turn] === "you") to = s.lean;
            else if (rank.mode === "carry" && TURNS[rank.turn] === "you") to = [0, 0, 0];
            else if (!s.leanTo) to = lean;
          }
        }
        const d = sub(to, s.lean);
        // Give a newly lifted tumbler time to come around the first glass.
        // It cannot follow the shoulders through its neighbour on the felt.
        const easingBack = s.reachReturn && !s.leanTo && !s.recline && !auto && (s.left.holds || s.right.holds);
        const leanWas = s.lean;
        // Every lean step is rounded by tidy3, including E and the return.
        // Leave room for half a unit of rounding on each of its three axes.
        const pad = Math.sqrt(3) * 0.5e-7;
        const most = Math.max(0, LEAN.mPerSecond / hz * (easingBack ? 0.5 : dragPace) - pad);
        if (len(d) > 0) {
          const next = tidy3(len(d) <= most ? to : add(s.lean, scale(norm(d), most)));
          if (s.recline === "back") {
            // If either hand is still out over the felt, let it come in
            // before the shoulders move farther than the arms can span.
            const within = (side: HandSide) => dist(s[side].p, add(shoulderOf(side, c), next)) <= ARM_FULL_M;
            if (within("left") && within("right") && headClear(world, add(seatHead, next))) s.lean = next;
          } else if (!s.xrReturn && !s.leanTo && !auto && !s.rankReach) {
            // A press made during the sit-back sends the hand from the
            // leaning shoulder. Hold the shoulder while that hand's wrist,
            // or a place still on its line, would leave the arm by this
            // step; the carry brings the wrist in afterwards (reachReturn).
            const leaves = (side: HandSide) => (s[side].mode === "reach" || s[side].line.length > 0) &&
              [s[side].p, ...s[side].line.flatMap(p => p.to ? [p.to.p] : [] as Vec3[])].some(p =>
                dist(p, shoulderNow(side, c)) <= ARM_FULL_M && dist(p, add(shoulderOf(side, c), next)) > ARM_FULL_M - 5e-7);
            if (!leaves("left") && !leaves("right")) s.lean = next;
          } else if (headClear(world, add(seatHead, next))) s.lean = next;
          else if (s.feltTap?.lean) stopFeltTap();
          else if (auto) stopPressReach();
        }
        if (dist(s.lean, leanWas) > 0) s.leanMoved = s.tick;
        if (s.recline === "return" && !len(s.lean)) delete s.recline;
        for (let i = 0; i < 3; i++) headAt[i] = seatHead[i]! + s.lean[i]!;
        BODY.withHead = len(s.lean) > 0;
      }
      for (const side of ["left", "right"] as const) {
        // the tip of the held thing follows its key: up while it is down and the hand carries, back when it is not
        const h = s[side];
        if (h.holds === null) h.tipping = false;
        if (h.holds === null || h.mode !== "carry" || (TURNS[h.turn] !== "down" && !worked(held(world, h)))) h.squeeze = false;
        // (the glass poured into is forgotten once the vessel is upright and off it: pouredAway)
        if (!h.tipping && h.tip <= 1e-6 && h.pourInto !== null && pouredAway(world, h)) h.pourInto = null;
        // (poured into a glass, the vessel does not begin to lean before its mouth is over that glass)
        const to = h.tipping && h.mode === "carry" && (h.tip > 1e-6 || pourOver(world, h)?.ready !== false) ? USE.mostRad : 0;
        // (a vessel that pours stands up faster than it leans, POUR_BACK_RAD_PER_SECOND; one at his mouth comes back as it went)
        const back = TURNS[h.turn] === "you" ? USE.radPerSecond : POUR_BACK_RAD_PER_SECOND;
        h.tip = tidy(h.tip + clamp(to - h.tip, -back / hz, USE.radPerSecond / hz));
      }
      if (s.watchWaits || s.helpWaits === "putDown") {
        if (s.tick < world.tick || world.game.over || world.ui.screen !== "seated" || s.button ||
            (s.watchWaits ? !canWait(world) : s.right.mode !== "free" || world.hands.right.holds !== null || world.hands.left.holds !== null)) cancelWait();
        else if (s.watchWaits && !s.left.line.length && !s.right.line.length) {
          delete s.watchWaits;
          raiseWatch();
        }
      }
      // Consume at the first free tick, never shorten or replace the tap's line.
      if (s.lowerAfterClose) {
        const { close, step } = s.lowerAfterClose;
        if (!closedDial(world) || world.ui.helpSince !== close || world.game.stepNumber !== step ||
            (s.right.line.length && s.right.line[0]?.dialReturnFrom === undefined)) delete s.lowerAfterClose;
        else if (!s.right.line.length) {
          delete s.lowerAfterClose;
          if (s.right.mode === "free") lowerWatch();
        }
      }
      // a help press that waited for the hand: made now that the watch is up and the hand is free
      if (s.watchAway && !s.right.line.length) delete s.watchAway;
      // Only a completed click follows the moving wrist. Aim the normal fingertip
      // approach once, from the same reading pose as H, never from the rising pose.
      if (s.dialLift === "rising" || s.dialLift === "wait") {
        if (!freeLift(world)) dropLift();
        else if (watchReady()) {
          if (s.dialLift === "wait") press("watch", false);
          delete s.dialLift;
        }
      }
      if (!s.watchUp) {
        if (!s.watchWaits) s.helpWaits = false;
        delete s.watchKey;
      } else if (s.watchKey && (watchReady() || s.right.line[0]?.aboveWatch === s.watchKey)) {
        if (world.ui.helpOpen && !s.button && s.right.holds === null) press(s.watchKey, true);
        else delete s.watchKey;
      } else if (s.helpWaits && watchReady() &&
          // A queued H aims at the settled wrist, not the edge of its rise.
          (s.helpWaits !== "putDown" || dist(s.left.p, watchPose(c, headAt).p) < 0.001)) {
        s.helpWaits = false;
        press("watch", false);
      }
      // Include the approach and the empty hand's withdrawal. The line's
      // turn about the tool and a moving shoulder both come after planning
      // its endpoints. The turned clipper lay used 564.2 mm of a 560 mm arm.
      const toolLine = (h: Hand) => {
        const id = h.holds ?? h.line.at(-1)?.putDownEnd ?? h.line.find(p => p.holds)?.holds;
        const item = id && id.startsWith(SERVED.id) ? port.shape(world, id) : null;
        return item && isBrought(item);
      };
      const toolLeft = toolLine(s.left), toolRight = toolLine(s.right);
      const moveWrist = (side: HandSide, tool: boolean | null, peer: boolean | null) => {
        const hand = s[side], was = hand.p;
        move(world, side, hoverSide);
        if (!HOVER.onArm || BOUND.on || s.xrReturn || hand.fromXR ||
            !(tool || (peer && !hand.holds && hand.mode === "free" && (s.leanMoved === s.tick || s.leanTo)))) return;
        const shoulder = shoulderNow(side, c), radius = ARM_FULL_M - 1e-6;
        const top = wristStep(hz);
        const nearest = (p: Vec3) => dist(p, shoulder) <= radius ? p : add(shoulder, scale(norm(sub(p, shoulder)), radius));
        let target = hand.p;
        if (dist(target, shoulder) > radius) {
          // A turned tool can ask for a wrist below the felt. Keep its
          // chosen patch of felt, raising the wrist instead of sliding it
          // across the table as the fingers open.
          const room = radius ** 2 - (target[0] - shoulder[0]) ** 2 - (target[2] - shoulder[2]) ** 2;
          target = tool && hand.line.at(-1)?.putDownEnd && room >= 0 && target[1] < shoulder[1]
            ? [target[0], shoulder[1] - Math.sqrt(room), target[2]] : nearest(target);
        }
        if (dist(was, target) > top) {
          // The old wrist may be outside the new shoulder sphere. Spend
          // only the remaining step between two points inside that sphere.
          const start = nearest(was);
          const left = Math.max(0, top - dist(was, start));
          if (dist(start, target) > left) target = add(start, scale(norm(sub(target, start)), left));
        }
        hand.p = tidy3(target);
      };
      moveWrist("left", toolLeft, toolRight);
      moveWrist("right", toolRight, toolLeft);
      if (s.xrReturn && !len(s.lean)) delete s.xrReturn;
      if (s.reachReturn && (!len(s.lean) || s.leanTo)) delete s.reachReturn;
      if (s.ringArm && s[s.ringArm].holds === null && s[s.ringArm].mode !== "reach") delete s.ringArm;
      if (!s.reachReturn || s.looking || s.recline || s.pressReach || world.ui.screen !== "seated") delete s.stackReturn;
      if (!s.stackReturn) delete s.stackAimUntil;
    } finally {
      stepping = false;
      shapesNow = targetsNow = null;
    }
  };
  /** The hand holds, settled, a thing the shop works by the finger and the key is up: read on each tick from the world, not kept. */
  const fingerOff: Record<HandSide, boolean> = { left: false, right: false };
  const input = (side: HandSide): HandInput => {
    const h = s[side];
    const wrist: Pose = { p: h.p, q: h.q };
    // (sentTo: the place named for the thing let go this tick, on a table that takes a place; the lead's B1909)
    // (the key that tips, held on a thing that is aimed: the finger is closed on it, AIM)
    // B8966: button-up is the player's choice. The fingers may stay closed for the rest
    // of a reach, a laying or a stroke. A latched grip (Tab or blur) is NOT a release.
    const releasing = h.holds !== null && (h.upWaiting || h.sendTo !== null || h.stroke !== null || h.line.some(p => p.holds === null));
    const quarterFist = h.line[0]?.quarterFist;
    const keyboardKnockStep = h.line.at(-1)?.keyboardKnockStep;
    const liftStack = h.stackPress && h.tookTurn !== null && h.mode === "reach" ? h.holds : null;
    // Read the actual queued grip, not the pointer. Up, cancel and a lost target clear this line.
    const pendingPickup = s.button && s.buttonHand === side && h.holds === null && h.mode === "reach" &&
      h.line[h.line.length - 1]?.then === "carry" ? h.line.find(p => typeof p.holds === "string")?.holds : null;
    const shutter = s.shutter?.side === side && s.shutter.id === h.holds && h.mode === "carry" && !releasing;
    return { tracked: true, wrist, pinch: (h.squeeze || shutter) && h.holds !== null ? 1 : fingerOff[side] && h.holds !== null ? 0 : h.pinch, curl: h.curl, joints: jointsOf(side, wrist, h.pinch, h.curl),
      ...(h.nut && h.holds === null ? {} : { holds: h.holds }), ...(pendingPickup ? { pendingPickup } : {}),
      ...(keyboardKnockStep !== undefined ? { keyboardKnockStep } : {}),
      ...(h.lowKeys && h.lowKeys === h.holds ? { keyContact: s.ringArm === side ? "ring" as const : "hold" as const } :
        h.lowKeys && h.holds === null && h.line[0]?.holds === null && h.lineTick === 1 ? { keyContact: "open" as const } : {}),
      ...(liftStack ? { liftStack } : {}), ...(quarterFist && quarterFist === h.holds ? { quarterFist } : {}), ...(releasing ? { releasing: true } : {}), ...(h.named ? { sentTo: [h.named[0], h.named[1]] as [number, number] } : {}), ...(h.intoFan ? { intoFan: h.intoFan } : {}) };
  };
  const headTurn = (): Quat => {
    const cam = camera();
    return qFacing(cam.forward, scale(cam.up, -1));
  };

  return {
    name: "mouse",
    push(tick, event) {
      if (!isValidTick(tick)) return;
      // kept in the order of their ticks; within a tick, in the order given
      let i = queue.length;
      while (i > 0 && queue[i - 1].tick > tick) i--;
      queue.splice(i, 0, { tick, event });
    },
    screenOf,
    active: () => s.active,
    at(tick: number, world: Readonly<World>): Inputs {
      if (isValidTick(tick)) {
        const targetTick = Math.floor(tick);
        // A session break released both hands. Don't synthesize mouse
        // travel for the intervening ticks already consumed by WebXR.
        const h = world.hands;
        if (targetTick === world.tick && s.tick < targetTick - 1 &&
            h.more.bodyWithHead && !h.left.tracked && !h.right.tracked) {
          // The old desktop gesture ended while XR owned the hands. Cancel
          // would latch an occupied reach. Keep the view and pointer, not
          // the gesture; only events since session end belong to this seat.
          s = {
            tick: targetTick - 1, active: s.lent ?? s.active, x: s.x, y: s.y,
            yaw: s.yaw, pitch: s.pitch, button: false, looking: false,
            // A raw source replacement starts seated. Only an explicit XR exit
            // continues the headset's lean, even if both hands were already lost.
            lean: h.more.xrHandoverAt === targetTick - 1 ? tidy3(sub(h.head.p, seatHead)) : [0, 0, 0], leanTo: null,
            watchUp: false, lent: null, left: hand("left"), right: hand("right"),
          };
          while (queue.length && queue[0].tick < targetTick - 1) queue.shift();
          if (len(s.lean)) s.xrReturn = true;
          for (const side of ["left", "right"] as const) {
            const real = h.more[side].real;
            s[side].fromXR = true;
            s[side].p = [...real.p];
            s[side].q = [...real.q];
          }
          // Process the queued press on the desktop ray that produced it.
        } else if (s.tick < 0) {
          // A new source starts at the wrists already on screen. The
          // resting pose is a destination, not a previous measurement.
          for (const side of ["left", "right"] as const) {
            const { wrist, pinch, curl } = h[side];
            s[side].p = [...wrist.p];
            s[side].q = [...wrist.q];
            s[side].pinch = pinch;
            s[side].curl = [...curl];
          }
        }
        while (s.tick < targetTick) {
          s.tick++;
          stepOnce(world);
        }
      }
      // (a thing worked by the finger, its hold settled: the finger is off it until the key, so the shop hears the key)
      for (const side of ["left", "right"] as const) {
        const h = s[side];
        fingerOff[side] = h.holds !== null && !h.squeeze && world.hands[side].holds === h.holds && Number(world.hands[side].gripBlend) >= 1 && worked(held(world, h)) !== undefined;
      }
      return {
        tick: Math.max(0, s.tick),
        head: { p: [headAt[0], headAt[1], headAt[2]], q: tidyQ(headTurn()) },
        // The default for aiming without a camera is not evidence of what is out of sight.
        ...(options.fovDegrees === fovDeg ? { desktopFovYDegrees: fovDeg } : {}),
        hands: { left: input("left"), right: input("right") }, presses: [],
      };
    },
    save: () => JSON.parse(JSON.stringify({ s, queue })),
    load(state: unknown) {
      const copy = JSON.parse(JSON.stringify(state)) as { s: State; queue: typeof queue };
      s = copy.s;
      // A read of the saved tick does not run stepOnce to restore the eye.
      for (let i = 0; i < 3; i++) headAt[i] = seatHead[i]! + s.lean[i]!;
      // The body flag is the other value stepOnce derives from the lean; it is one flag for the process.
      BODY.withHead = len(s.lean) > 0;
      queue.length = 0;
      queue.push(...copy.queue);
    },
  };
};

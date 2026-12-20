// WHAT THE TABLE ASKS OF A BUILT MAN TO CARRY HIS CARDS AND HIS GLASS (the lead's rulings B505 and B510).
// Sal's way, for Vince and for Donnie: the table reads the man's left hold as it reads Sal's (`readHoldLPose` of
// `man.body.holds.L`, src/scenes/table/draw.ts), asks here for the fan's frame from that pose and gives it to
// `fanCardPose` (src/scenes/table/cards.ts); in a sip it carries its own glass from its rest by the turn and the
// move of the hold of the hand that lifts it, between the steps `grab` and `back` of the performance
// (`salSipGlassPose`, src/scenes/table/glass.ts; each man's steps are in his built/glass.json, in the form of
// src/scenes/sal/built/glass.json).
// Vince's fan uses his own fan mesh as its reference. Donnie's uses his posed fingers: the placeholder
// fan's centre put the real cards through his palm. Both the drawer and the grab target call fanHoldOf.
// No three.js is imported here.
import type { ManState, Quat, Vec3 } from "../../core/world";
import type { Pose } from "../../core/world";
import { qAxis, qMul, qTurn, qUnit } from "../table/kinds";
import { builtDonnieState } from "../donnie/built";
import { performanceAt as donniePerformanceAt } from "../donnie/built/played";
import { donniePropsStateAt } from "../donnie/built/props";
import donnieGlass from "../donnie/built/glass.json";
import salGlass from "../sal/built/glass.json";
import { config } from "../../core/config";
import { builtState as builtVinceState } from "../vince/built";
import { performanceAt as vincePerformanceAt } from "../vince/built/played";
import { propStateFor as vincePropStateFor } from "../vince/puppet/props";
import vinceGlass from "../vince/built/glass.json";

export type HeldMan = "Vince" | "Donnie";

/** The performance and the step a built man shows, as his `drawAt` returns it. */
export interface HeldNow {
  name: string;
  step: number;
  as: string;
}

/** The steps of one sip between which the glass is in the hand (as Sal's rows: carried while grab < step < back). */
export interface GlassRow {
  /** The last step with the glass at rest on the felt; the hold's pose at this step is the one it is carried from. */
  grab: number;
  /** The first step with the glass at rest again. */
  back: number;
  /** The performance's count of steps; a clip of another length carries no glass. */
  steps: number;
}

/** A turn from Euler angles in three.js' default order (XYZ), as the men's own fans are placed. */
const qEuler = (x: number, y: number, z: number): Quat => {
  const c1 = Math.cos(x / 2), c2 = Math.cos(y / 2), c3 = Math.cos(z / 2);
  const s1 = Math.sin(x / 2), s2 = Math.sin(y / 2), s3 = Math.sin(z / 2);
  return [s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 + s1 * s2 * c3, c1 * c2 * c3 - s1 * s2 * s3];
};
const add = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** How far below a card's middle the table's fan turns (FAN.pivotM of src/scenes/table/cards.ts; a test holds the two equal). */
export const FAN_PIVOT_BELOW_MIDDLE_M = 0.075;

interface OwnFan {
  /** The man's own fan group in his left hold: its place and its turn (Euler XYZ). */
  at: Vec3;
  euler: Vec3;
  /** The middle card in the group: its middle and its turn (Euler XYZ). */
  cardAt: Vec3;
  cardEuler: Vec3;
  /** True where the cards' backs are on the card's own +z (the table's frame wants the faces on +z). */
  backsOnPlusZ: boolean;
  /**
   * True where the table's fan stands the other way round from the man's own: half a turn about the cards'
   * upright through the fan's middle, so the faces look where his own fan's backs looked.
   */
  turnedOver: boolean;
}
/**
 * Vince's own fan (src/scenes/vince/puppet/props.ts, buildCardFan): faces on +z. Turned over for the table's
 * cards (the lead's rule B723, Dec 5, 2026: before the showdown no card of a man may be readable from the seat):
 * his own fan's faces, blank, looked to the side of the seat's eye place at every tick it was in his hand
 * (MEASURED by `npm run men:glassnight`, rough, seeds 2, 5, 9: 89,408 of 89,408 ticks, at the most 17.7 degrees
 * off edge-on; at 3x the colour of the pips of three cards could be told on both tiers), and the table's cards
 * are the game's, with their faces. Turned over, the backs look there, as Donnie's and Sal's do.
 *
 * The tilt (the lead's B772 and B799, Dec 5, 2026): his own fan's is [-0.14, 0.16, 0.04]. With it the face of
 * the turned fan stood under 90 degrees from the line to one corner of the seat's box, [0.30, 1.05, 0.55]: 88.6
 * in "call" on the bodies of this branch, and 87.1 in "lean back" on the bodies of the join's 40d0dba3 (the
 * men's 0c520711). The box's every place is held to 90, and the lead asks 91.5 on the join's bodies. Each 0.01
 * rad about the hold's x gives 0.53 degrees there (MEASURED, rough, seeds 2, 5, 9, by a walk of each night with
 * x from -0.14 to -0.02): -0.06 gives 91.38, 91.38 and 91.54, and -0.05, taken here, 91.91, 91.91 and 92.07.
 * It is 0.09 rad (5.2 degrees) from his own fan's tilt.
 */
const VINCE_FAN: OwnFan = { at: [0, 0.05, 0.02], euler: [-0.05, 0.16, 0.04], cardAt: [0, 0.036, 0], cardEuler: [0.08, 0, 0], backsOnPlusZ: false, turnedOver: true };
// Rest the spread on the thumb side of the skinned left hand, clear of the betting hand. This is
// the unlayered middle card, in the hold, rather than the pivot of the old seat-side prop.
const DONNIE_FAN: OwnFan = {
  at: [-0.057441, 0.009329, -0.069884], euler: [-0.585063, 0.285622, -0.634542],
  cardAt: [0, 0, 0], cardEuler: [0, 0, 0], backsOnPlusZ: true, turnedOver: false,
};

/** The fixed step and turn from a left hold's frame to the table's fan frame (z the faces' way, y up the cards). */
const fanInHold = (own: OwnFan): Pose => {
  const qGroup = qEuler(own.euler[0], own.euler[1], own.euler[2]);
  let q = qMul(qGroup, qEuler(own.cardEuler[0], own.cardEuler[1], own.cardEuler[2]));
  // Half a turn about the cards' upright where the backs are on +z: y stays up the cards, z goes to the faces.
  if (own.backsOnPlusZ) q = qMul(q, [0, 1, 0, 0]);
  // The other way round (B723): the same half turn once more or once less; the middle and the upright stay.
  if (own.turnedOver) q = qMul(q, [0, 1, 0, 0]);
  const middle = add(own.at, qTurn(qGroup, own.cardAt));
  const up = qTurn(q, [0, 1, 0]);
  return { p: [middle[0] - up[0] * FAN_PIVOT_BELOW_MIDDLE_M, middle[1] - up[1] * FAN_PIVOT_BELOW_MIDDLE_M, middle[2] - up[2] * FAN_PIVOT_BELOW_MIDDLE_M], q: qUnit(q) };
};
const FAN_IN_HOLD: Readonly<Record<HeldMan, Pose>> = { Vince: fanInHold(VINCE_FAN), Donnie: fanInHold(DONNIE_FAN) };

// Donnie opens the thumb as he reaches into the table, looks at his cards or lowers the wrist.
// Rock the spread about the thumb: a quadratic through the grips measured against the two skins
// at rest, partway open and tipped forward over the felt. Only the last, steep tip needs the
// full travel. Read it from the rise of the hold's x axis; neither a clip name nor a clock is
// available to both the port and the drawer. All distances are room metres.
const donnieFanInHold = (hold: Readonly<Pose>): Pose => {
  const height = hold.p[1] - config.seat.tableHeightM;
  const reach = Math.min(0.42, (0.503 - hold.p[0]) / 0.25);
  const raised = Math.min(0.25, (height - 0.125) / 0.35);
  const lowered = Math.min(0.3, (0.059 - height) / 0.25);
  const tip = (qTurn(hold.q, [1, 0, 0])[1] - 0.01) / 0.3;
  const open = Math.min(1, Math.max(0, reach, raised, lowered, tip));
  if (open === 0) return FAN_IN_HOLD.Donnie;
  const bow = 4 * open * (1 - open);
  const [x, y, z] = DONNIE_FAN.euler;
  return fanInHold({
    ...DONNIE_FAN,
    at: add(DONNIE_FAN.at, [
      0.025929 * open - 0.012095 * bow,
      0.076775 * open + 0.018661 * bow,
      0.002182 * open + 0.003183 * bow,
    ]),
    euler: [
      x + 0.474955 * open + 0.162938 * bow,
      y + 0.660921 * open - 0.212393 * bow,
      z - 0.690327 * open - 0.333642 * bow,
    ],
  });
};

/** The turn from one card to the next in a man's fan (FAN.step of src/scenes/table/cards.ts; a test holds the two equal). */
export const FAN_STEP_RAD = 0.2;

/**
 * The least angle, in degrees, the hold keeps between the faces of a fan in it and the line to any tested place
 * of the seat's box (the lead's ask of B772: 91.5; `FACE_BACK_DEGREES`, 90, is the bar of the tests).
 */
export const FAN_KEPT_BACK_DEGREES = 91.5;

/**
 * The least angle, in degrees, between the faces of a fan in the frame `fan` and the line to any tested place of
 * the seat's box, over the middles of the cards of a fan of one to five (`fanCardPose`: each stands
 * FAN_PIVOT_BELOW_MIDDLE_M up its own upright from the frame's place, the uprights half a FAN_STEP_RAD apart from
 * the one of two cards out to the other; the cards' layers, 0.6 mm each, are not counted).
 */
export const fanFaceToSeat = (fan: Readonly<Pose>): number => {
  const faces = qTurn(fan.q, [0, 0, 1]);
  let least = 180;
  for (let k = -4; k <= 4; k += 1) {
    const up = qTurn(qMul(qAxis(faces, (-k * FAN_STEP_RAD) / 2), fan.q), [0, 1, 0]);
    const at: Vec3 = [fan.p[0] + up[0] * FAN_PIVOT_BELOW_MIDDLE_M, fan.p[1] + up[1] * FAN_PIVOT_BELOW_MIDDLE_M, fan.p[2] + up[2] * FAN_PIVOT_BELOW_MIDDLE_M];
    least = Math.min(least, faceToSeat(at, faces).degrees);
  }
  return least;
};

/** The search of `fanTurnedAway`: its step, and how many times the last step is halved. */
const FAN_AWAY_STEP_RAD = Math.PI / 360;
const FAN_AWAY_HALVINGS = 12;

/**
 * THE FAN'S FRAME TURNED AWAY FROM THE SEAT (the table's builder's read of Dec 15, 2026, 1:56 PM MT: with his row
 * taken up in his swap, Vince's cards showed their faces to the seat's box while his hand rose from his row: seed
 * 2, 908 card steps under 90 degrees, the least 72.9). Where the faces of the fan in `fan` stand under
 * FAN_KEPT_BACK_DEGREES from the line to a tested place, the frame is turned about the cards' upright through its
 * own place (the fan's pivot, which stays in his hand) by the least angle, to either side, that brings them to
 * it; a frame that keeps it is returned as it is, so no pose that kept it is changed. Pure: the frame alone.
 */
export const fanTurnedAway = (fan: Readonly<Pose>): Pose => {
  if (fanFaceToSeat(fan) >= FAN_KEPT_BACK_DEGREES) return { p: fan.p, q: fan.q };
  const up = qTurn(fan.q, [0, 1, 0]);
  const turned = (angle: number): Pose => ({ p: fan.p, q: qUnit(qMul(qAxis(up, angle), fan.q)) });
  for (let k = 1; k * FAN_AWAY_STEP_RAD <= Math.PI; k += 1) {
    for (const side of [1, -1]) {
      let keeps = side * k * FAN_AWAY_STEP_RAD;
      if (fanFaceToSeat(turned(keeps)) < FAN_KEPT_BACK_DEGREES) continue;
      let shows = side * (k - 1) * FAN_AWAY_STEP_RAD;
      for (let i = 0; i < FAN_AWAY_HALVINGS; i += 1) {
        const mid = (keeps + shows) / 2;
        if (fanFaceToSeat(turned(mid)) >= FAN_KEPT_BACK_DEGREES) keeps = mid;
        else shows = mid;
      }
      return turned(keeps);
    }
  }
  return { p: fan.p, q: fan.q };
};

/**
 * The frame of a man's fan of cards for `fanCardPose`, from the pose of his left hold (`readHoldLPose` of
 * `man.body.holds.L`), in the space that pose is in (the table's, in which the seat's box is tested). Pure: the
 * grip follows the hold, and where that would show the cards' faces to the seat's box,
 * turned away from it about the cards' upright (`fanTurnedAway`).
 */
export const fanHoldOf = (man: HeldMan, holdL: Readonly<Pose>): Pose => {
  const inHold = man === "Donnie" ? donnieFanInHold(holdL) : FAN_IN_HOLD[man];
  return fanTurnedAway({ p: add(holdL.p, qTurn(holdL.q, inHold.p)), q: qUnit(qMul(holdL.q, inHold.q)) });
};

/**
 * True at the steps of a performance where the man's cards are not in his left hand, by his own scene's rule
 * (Vince: `propStateFor`, after the push of his fold, standing up, topping up; Donnie: `donniePropsStateAt`,
 * from step 6 of a fold, step 7 of showing his cards, and while he pulls in the pot): the table then lays the
 * cards of his fan face down in his row, as it does Sal's (`salLaysCardsDown`).
 */
export const fanDownAt = (man: HeldMan, now: Readonly<HeldNow>, clips: ReadonlyMap<string, { steps: number }>): boolean =>
  man === "Vince" ? !vincePropStateFor(now.name, now.step, true).showCards : donniePropsStateAt(now as never, clips as never).cards === "table";

/**
 * THE STEP OF A MAN'S SWAP OF CARDS FROM WHICH HIS NEW CARDS ARE HIS HAND'S (the table's builder's YES of Dec 15,
 * 2026, 10:24 AM MT, to the men's ask: "his row taken up when your reader says his hand is at it"). By the
 * performance's name: the first step his left wrist stands at its lowest, down at his row (Vince's swap-cards.1:
 * steps 6 and 7, the wrist 190 mm from the row's middle on the flat; tests/men.swap.test.ts reads it from the
 * file). Donnie has no row here: his swap is drawn after his ask (the lead's B8356; tests/men.donnieswap.test.ts)
 * and names no step, so for him the table's own taking up stays.
 */
export const FAN_UP_STEP: Readonly<Record<HeldMan, Readonly<Record<string, number>>>> = { Vince: { "vince.action.swap-cards.1": 6 }, Donnie: {} };

/**
 * True from the step of the swap of cards drawn (`now`: his `performanceAt`, src/scenes/men/drawn.ts, which names
 * the swap that is drawn after his ask) on which his left hand is down at his row, to the swap's last step: from
 * then the cards of his row are his hand's to take up. False on every other performance and on the steps before:
 * the table then takes his row up as it did (on his turn). Pure: the name and the step alone.
 */
export const fanUpAt = (man: HeldMan, now: Readonly<HeldNow>): boolean => {
  const from = FAN_UP_STEP[man][now.name];
  return from !== undefined && now.as === "PLAYS" && Number.isFinite(now.step) && now.step >= from;
};

/** `fanFlipTicksAt` looks no farther back than this many ticks: at it the fan has stood as it stands for that long or longer. */
export const FAN_FLIP_TICKS_MOST = 16;

/** His slice as it stood through the start before the one it names (`before`, `befores`: world.ts), or null with none before. */
const sliceBefore = (s: Readonly<ManState>): ManState | null => {
  const before = s.befores && s.befores.length > 0 ? s.befores[0] : s.before;
  if (!before) return null;
  const rest = (s.befores ?? []).slice(1);
  return {
    ...s,
    action: before.action,
    variant: before.variant,
    actionSince: before.since,
    actionUntil: s.actionSince,
    lineId: before.line,
    lastLineId: before.line,
    lineSince: before.lineSince,
    lineAtStart: before.line,
    lineSinceAtStart: before.lineSince,
    cut: false,
    cutOf: null,
    before: rest[0] ?? null,
    befores: rest,
  };
};

/**
 * The ticks since the man's fan was last laid down or taken up (`fanDownAt` changed): 0 on the tick it changes,
 * 1 on the next, and FAN_FLIP_TICKS_MOST where it has stood as it stands for that long or longer (the lead's
 * B787, Dec 5, 2026: `fanDown` hangs on the step he plays and cannot say how long ago it changed; the table
 * moves each card between his row and his hand over some ticks with this). A function of his state and the
 * tick alone, nothing kept between frames: what he played on each tick before this one is asked of his own
 * scene's `performanceAt`, with his slice as it is back to the action's start and, before that, as `before`
 * and `befores` say it was (before his first start: the home pose). Where the scene's reading of a start
 * before differs from what was drawn then (a line begun in the middle of an action that names an act), the
 * count is from the reading.
 */
export const fanFlipTicksAt = (man: HeldMan, state: Readonly<ManState>, tick: number, clips: ReadonlyMap<string, { steps: number }>, names: ReadonlySet<string>): number => {
  const k = config.clock.tickHz / config.clock.puppetStepHz;
  const played = man === "Vince" ? vincePerformanceAt : donniePerformanceAt;
  const downAt = (s: Readonly<ManState>, t: number): boolean => fanDownAt(man, played(s, t, k, names), clips);
  const down = downAt(state, tick);
  let slice: Readonly<ManState> = state;
  for (let ago = 1; ago <= FAN_FLIP_TICKS_MOST; ago += 1) {
    const t = tick - ago;
    while (t < slice.actionSince) {
      const before = sliceBefore(slice);
      if (!before) break;
      slice = before;
    }
    if (downAt(slice, t) !== down) return ago - 1;
  }
  return FAN_FLIP_TICKS_MOST;
};

const GLASS_ROWS: Readonly<Record<HeldMan, Readonly<Record<string, GlassRow>>>> = { Vince: vinceGlass.performances, Donnie: donnieGlass.performances };

/** The row of a man's sip that `now` plays, or null: not a sip of his, held and not played, or a clip of another length. */
export const glassRowOf = (man: HeldMan, now: Readonly<HeldNow>, clipSteps?: number): GlassRow | null => {
  if (now.as !== "PLAYS") return null;
  const row = GLASS_ROWS[man][now.name];
  if (!row) return null;
  if (clipSteps !== undefined && clipSteps !== row.steps) return null;
  return row;
};

/** True while the man's hand carries the glass off the felt. */
export const holdsGlassAt = (man: HeldMan, now: Readonly<HeldNow>, clipSteps?: number): boolean => {
  const row = glassRowOf(man, now, clipSteps);
  return row !== null && now.step > row.grab && now.step < row.back;
};

/** The built man as the table uses Sal: his root, his holds, his clips, his pose at a tick and at a step. */
export interface HeldBody {
  root: { updateMatrixWorld(force?: boolean): void };
  body: { holds: { L: unknown; R: unknown } };
  clips: ReadonlyMap<string, { steps: number }>;
  drawAt(world: never, tick: number): { now: HeldNow };
  pose(name: string, step: number): void;
}

export interface ManHolds<M extends HeldBody = HeldBody> {
  name: HeldMan;
  /** The built man (as `builtState().man` of Sal's): `drawAt(world, tick)` gives `{ now }`; `body.holds.L` and `.R`. */
  man: M;
  /** The fan's frame for `fanCardPose` from the pose of `man.body.holds.L`. */
  fanHold(holdL: Readonly<Pose>): Pose;
  /** True at the steps where his cards are not in his hand: the table lays his fan down in his row. */
  fanDown(now: Readonly<HeldNow>): boolean;
  /** The ticks since `fanDown` last changed, from his state (`world.men.<man>`) and the tick: 0 on that tick, FAN_FLIP_TICKS_MOST at the most. */
  fanFlipTicks(state: Readonly<ManState>, tick: number): number;
  /** The hand that lifts the glass: read `man.body.holds[glassHand]` for the carry. */
  glassHand: "L" | "R";
  /** The steps of the sip `now` plays (`grab`, `back`, `steps`), or null. */
  glassRow(now: Readonly<HeldNow>, clipSteps?: number): GlassRow | null;
  /** True while the hand carries the glass (grab < step < back). */
  holdsGlass(now: Readonly<HeldNow>, clipSteps?: number): boolean;
}

/**
 * What the table asks of one built man, or null while his stand-in is drawn (no built files, or one missing):
 * the table then keeps the cards and the glass where its own rules put them.
 */
export const heldBy = (name: HeldMan) => {
  const man = name === "Vince" ? builtVinceState().man : builtDonnieState().man;
  if (!man) return null;
  return {
    name,
    man,
    fanHold: (holdL: Readonly<Pose>) => fanHoldOf(name, holdL),
    fanDown: (now: Readonly<HeldNow>) => fanDownAt(name, now, man.clips),
    fanFlipTicks: (state: Readonly<ManState>, tick: number) => fanFlipTicksAt(name, state, tick, man.clips, man.names),
    glassHand: "R" as const,
    glassRow: (now: Readonly<HeldNow>, clipSteps?: number) => glassRowOf(name, now, clipSteps),
    holdsGlass: (now: Readonly<HeldNow>, clipSteps?: number) => holdsGlassAt(name, now, clipSteps),
  };
};

/**
 * Where the seated player's eye may be (the lead's decision B737, Dec 5, 2026, 7:17 AM MT; neither the code nor
 * the kit had a box): round the seat's eye place `eye`, in metres, `side` to either side (x), `up` and `down`
 * (y), `forward` toward the table's middle (-z) and `back` (+z). The rule it serves (B723): before the showdown
 * no card of a man may be readable from the seat, nor from any place the player's head can reach in this box.
 * Outside the box is not chased now.
 */
export const SEAT_HEAD_BOX = { eye: [0, 1.2, 0.9] as Vec3, side: 0.3, up: 0.15, down: 0.15, forward: 0.35, back: 0.1 } as const;

/** The places of SEAT_HEAD_BOX that are tested: its eye place, its eight corners and the middle of its forward face. */
export const seatHeadPlaces = (box: typeof SEAT_HEAD_BOX = SEAT_HEAD_BOX): Vec3[] => {
  const [x, y, z] = box.eye;
  const places: Vec3[] = [[x, y, z]];
  for (const dx of [-box.side, box.side]) for (const dy of [-box.down, box.up]) for (const dz of [-box.forward, box.back]) places.push([x + dx, y + dy, z + dz]);
  places.push([x, y + (box.up - box.down) / 2, z - box.forward]);
  return places;
};

/**
 * The least angle, in degrees, between a card's face (its normal `face`, a unit vector, from the card's place
 * `at`) and the line from the card to any of the tested places of the box, and that place's number in
 * `seatHeadPlaces` (0 is the eye place).
 */
export const faceToSeat = (at: Vec3, face: Vec3, places: readonly Vec3[] = SEAT_HEAD_PLACES): { degrees: number; place: number } => {
  let most = -2;
  let place = 0;
  for (let i = 0; i < places.length; i += 1) {
    const d: Vec3 = [places[i][0] - at[0], places[i][1] - at[1], places[i][2] - at[2]];
    const cos = (face[0] * d[0] + face[1] * d[1] + face[2] * d[2]) / (Math.hypot(d[0], d[1], d[2]) || 1);
    if (cos > most) {
      most = cos;
      place = i;
    }
  }
  return { degrees: (Math.acos(Math.max(-1, Math.min(1, most))) * 180) / Math.PI, place };
};

/** The tested places of SEAT_HEAD_BOX, made once. */
export const SEAT_HEAD_PLACES: readonly Vec3[] = seatHeadPlaces();

/** A man's card not turned face up by the game must not have its face's normal within this many degrees of the line to any tested place (B723). */
export const FACE_AWAY_DEGREES = 60;

/**
 * And no such card's face is turned to a tested place at all: the angle is never under this (the lead's B772,
 * Dec 5, 2026: to the eye place itself, and from any corner of the box). Under 90 degrees the face's side of
 * the card is the side that place sees, however thin.
 */
export const FACE_BACK_DEGREES = 90;

/** What `mayCarryGlass` reads of a man's state (`world.men.<man>`): the action he is doing, its first tick, and the starts before it, newest first. */
export interface CarryState {
  action: string;
  actionSince: number;
  cut?: boolean;
  cutOf?: { action: string } | null;
  befores?: readonly { action: string; since: number }[];
  /** The puppet's word that he is homing out of a cut start (Sal's `homing`, src/scenes/sal/puppet/system.ts); absent for a man whose character has none. */
  homing?: { action: string } | null;
}

/**
 * The longest a man can carry his glass home after a sip of his was ended, in ticks: one drawn step for each
 * step between `grab` and `back` of his longest row (built/glass.json), and one more for a cut that falls
 * between two steps. Sal walks the sip's own steps on to `back`, one a drawn step (his scene's `5f4c65b4`);
 * Vince and Donnie go back down the way they came, or down the clip's own lowering (the men's builder's
 * mail of 7:14 AM MT, Dec 5, 2026: at the most `max(top - 1 - grab, back - lowers)` steps): neither is longer.
 */
export const sipHomeTicks = (name: "Sal" | HeldMan): number => SIP_HOME_TICKS[name];
const homeTicksOf = (performances: Readonly<Record<string, GlassRow>>): number => {
  const steps = Object.values(performances).reduce((most, row) => Math.max(most, row.back - row.grab), 0) + 1;
  return Math.ceil((steps * config.clock.tickHz) / config.clock.puppetStepHz);
};
const SIP_HOME_TICKS: Readonly<Record<"Sal" | HeldMan, number>> = { Sal: homeTicksOf(salGlass.performances), Vince: homeTicksOf(vinceGlass.performances), Donnie: homeTicksOf(donnieGlass.performances) };

/**
 * True at the ticks a man may have his glass in the hand, so that the table asks him what he plays (B708, 3:
 * a cut sip takes the glass home in the hand, and it is let go only at its place): while the game has him sip,
 * and for `homeTicks` after the start that followed a sip of his, whatever that start was and whatever has
 * started since (the action that cut the sip may itself be cut, or end, before the hand is home: `befores`
 * names the starts back to the sip). A function of his state and the tick alone. What he plays still decides:
 * this only says when he is asked.
 */
export const mayCarryGlass = (state: Readonly<CarryState>, tick: number, homeTicks: number): boolean => {
  // While the puppet says he homes out of a sip he is asked, whatever `befores` still names (the lead's B2748,
  // Dec 7, 2026: `befores` ends at a start that ran 9 puppet steps or more, so in the rest after a longer cutter
  // the sip is gone from it). The puppet's own count bounds it, not `homeTicks`.
  if (state.action === "sip" || state.homing?.action === "sip") return true;
  // The start that followed the one looked at: the action he is doing, then each start before it.
  let followedAt = state.actionSince;
  for (const before of state.befores ?? []) {
    if (tick - followedAt > homeTicks) return false;
    if (before.action === "sip") return true;
    followedAt = before.since;
  }
  // A state with no `befores` (written before the key was): the cut alone says it.
  return state.cut === true && state.cutOf?.action === "sip" && tick - state.actionSince <= homeTicks;
};

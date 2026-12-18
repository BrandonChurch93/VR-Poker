// Scripted hands for the house card: a hand takes the card up off the felt and holds it to the eyes, an index
// fingertip of the other taps what is printed on it, and the card is laid down again (kit/13-SHOP.md, section 3).
// It is an input source like any other: it gives wrists, fingers and what a hand says it holds, and no press.
// The hands system (src/hands) puts the card in the grip, the table keeps it there, and the shop reads the taps
// from the fingertips (src/shop/touch.ts). A take or a test of the card by hands is made with it.
import { config as defaultConfig, type ShowcaseConfig } from "../core/config";
import { stillInputs, type FiveFingers, type HandInput, type HandSide, type InputSource, type Inputs, type Quat, type Vec3, type World } from "../core/world";
import { gripFor } from "../hands/grips";
import { add, clamp01, cross, dot, lerp, lerp3, norm, qConj, qMul, qSlerp, rot, scale, smooth, sub } from "../hands/math";
import { CURLS, closedFor, graspPose, restPose, wristFor, type HandPose } from "../hands/poses";
import type { TablePort } from "../hands/port";
import { HAND, handPoints, qFacing } from "../hands/skeleton";
import { getHouseCardLayout } from "./card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "./touch";

/** One line of a card script. */
export type CardHandStep =
  | { do: "wait"; seconds: number }
  /** Reach for the card where it lies, close on it and hold it up to the eyes. */
  | { do: "take"; hand: HandSide }
  /**
   * Tap what is printed: `press` is the press the spot gives (`shop.tile:lighter`, `shop.category:Smokes`,
   * `shop.buy`, `shop.back`, `shop.card.pick` for a card that is not open). The hand that does not hold the
   * card taps; with the card on the felt, the hand named (the right one when none is).
   */
  | { do: "tap"; press: string; hand?: HandSide }
  /** Lay the held card down where it was taken from and let it go. */
  | { do: "put" }
  | { do: "rest"; hand: HandSide };

interface Phase {
  hand: HandSide;
  ticks: number;
  /** Where the hand goes, worked out when the phase begins. Null: the line cannot be played; it is skipped. */
  to: (world: Readonly<World>) => HandPose | null;
  /** The top of the arc above the straight way, metres. */
  lift?: number;
  /** Set when the phase begins: the hand says it holds this (a thing id), or nothing (null). */
  holds?: string | null;
}

export interface CardHands extends InputSource {
  idle(): boolean;
  /** Lines that could not be played (the card was not there, the spot is not printed on this view). */
  skipped: string[];
}

const other = (side: HandSide): HandSide => (side === "left" ? "right" : "left");
const CARD = "house_card";

/** The read card's turn against a wrist whose fingers point up its face and whose palm looks at the eyes: tipped 6 degrees about its long axis, turned half round its normal. */
const READ_TURN: Quat = qMul([Math.sin((-3 * Math.PI) / 180), 0, 0, Math.cos((-3 * Math.PI) / 180)], [0, 0, 1, 0]);

/** Where the held card's middle is brought to be read, and the wrist that has it there, its face square to the eyes. */
export const readingPose = (side: HandSide, c: ShowcaseConfig, port: TablePort, world: Readonly<World>, eyes: Vec3): HandPose | null => {
  const shape = port.shape(world, CARD);
  if (!shape) return null;
  const grip = gripFor(side, shape);
  const at: Vec3 = [side === "left" ? -0.075 : 0.075, c.seat.tableHeightM + 0.25, 0.47];
  const toEyes = norm(sub(eyes, at));
  // the fingers point up the face: up, less its part along the line to the eyes
  const up: Vec3 = [0, 1, 0];
  const fingers = norm(sub(up, scale(toEyes, dot(up, toEyes))));
  // THE CARD IS TURNED TO THE EYES, NOT THE HAND (Dec 15, 2026: the hands' level hold of the card, FLAT_GRIPS, gave it
  // another turn in the grip, and the wrist turned to the eyes then held its face away from them). The card's own
  // turn when read is what it was under the old hold (READ_TURN); the wrist is that with the grip's own taken out.
  const q = qMul(qMul(qFacing(fingers, toEyes), READ_TURN), qConj(grip.thingInHand.q));
  return { p: wristFor(q, grip.thingInHand.p, at), q, ...closedFor(grip) };
};

/** The wrist that has the index fingertip on a point of the card's face (`off` metres off it along the face's normal). */
export const tapPose = (side: HandSide, point: Vec3, normal: Vec3, off: number): HandPose => {
  // The finger comes onto the face from the tapping hand's own side and from below, so the hand does not cover the print.
  const fromSide: Vec3 = [side === "right" ? -0.45 : 0.45, 0.3, 0];
  const fingers = norm(add(scale(normal, -1), fromSide));
  const acrossCard = cross(normal, fingers);
  const palm = norm(cross(fingers, side === "right" ? acrossCard : scale(acrossCard, -1)));
  const q = qFacing(fingers, palm[1] > 0 ? scale(palm, -1) : palm);
  const tip = handPoints(side, { p: [0, 0, 0], q }, 0, CURLS.point).tips[1];
  const target = add(point, scale(normal, HAND.tipRadius + off));
  return { p: sub(target, tip), q, pinch: 0, curl: CURLS.point };
};

/** Seconds of each part of a line. */
const T = { reach: 0.55, down: 0.25, close: 0.2, settle: 0.45, lift: 0.7, toTap: 0.45, press: 0.14, hold: 0.1, back: 0.25, lower: 0.7, open: 0.2, rest: 0.5 } as const;
/** The script's rest time, in seconds: how long a hand, and the eyes, take from where the world has them to the script's own. */
export const CARD_HANDS_REST_SECONDS: number = T.rest;
/**
 * The ticks one move of the script's eyes takes, to the card when it opens and back when it shuts (the lead's
 * B3725 (3)): the ticks the old move, a tenth of what was left every tick, took to reach 0.99 of the way. 44.
 */
export const CARD_HANDS_GAZE_TICKS: number = Math.ceil(Math.log(0.01) / Math.log(0.9));

export const cardHands = (steps: readonly CardHandStep[], port: TablePort, c: ShowcaseConfig = defaultConfig, startTick = 0): CardHands => {
  const hz = c.clock.tickHz;
  const ticks = (seconds: number) => Math.max(1, Math.round(seconds * hz));
  const eyes: Vec3 = [0, c.seat.eyeHeightM, c.seat.tableDiameterM / 2 + 0.3];
  const skipped: string[] = [];
  const now: Record<HandSide, HandPose & { holds: string | null }> = {
    left: { ...restPose("left", c), holds: null },
    right: { ...restPose("right", c), holds: null },
  };
  let queue: Phase[] = [];
  let next = 0;
  let phase: Phase | null = null;
  let phaseTick = 0;
  let from: HandPose | null = null;
  let to: HandPose | null = null;
  let lastTick = -1;
  // THE SCRIPT BEGINS WHERE THE WORLD HAS THE WRISTS (the lead's B3642 (2)). A take draws its frame 0 from the world
  // before the first step, and the live page stands on that state before Sit down. Begun at its own rest whatever
  // the world held, the script stepped both wrists 120.9 mm on its first tick. So on its first tick each hand is
  // taken from the world as it stands, and goes from there to its rest, eased over the script's own rest time
  // (T.rest), unless a line of the play takes that hand first. No line of a play is lengthened or moved.
  let begun = false;
  const settle: Record<HandSide, { from: HandPose; tick: number } | null> = { left: null, right: null };
  const settleTicks = ticks(T.rest);
  // THE EYES TOO (the lead's B3706 (1)): the script's gaze was its own from the first tick, so the head turned
  // 10.8 degrees on a take's tick 1. The head begins at the world's head and goes to the script's gaze over the
  // same rest time, eased the same way; the gaze itself is not changed.
  let headFrom: Quat | null = null;
  let headTick = 0;
  const begin = (world: Readonly<World>): void => {
    begun = true;
    const q = world.hands?.head?.q;
    if (q && Number.isFinite(q[0]) && Number.isFinite(q[1]) && Number.isFinite(q[2]) && Number.isFinite(q[3])) headFrom = [q[0], q[1], q[2], q[3]];
    for (const side of ["left", "right"] as const) {
      const h = world.hands?.[side];
      if (!h || !h.tracked) continue;
      const pose: HandPose = { p: [h.wrist.p[0], h.wrist.p[1], h.wrist.p[2]], q: [h.wrist.q[0], h.wrist.q[1], h.wrist.q[2], h.wrist.q[3]], pinch: h.pinch, curl: [...h.curl] as FiveFingers };
      now[side] = { ...pose, holds: null };
      settle[side] = { from: pose, tick: 0 };
    }
  };
  const settleOn = (): void => {
    for (const side of ["left", "right"] as const) {
      const s = settle[side];
      if (!s) continue;
      s.tick += 1;
      const k = smooth(clamp01(s.tick / settleTicks));
      const rest = restPose(side, c);
      const hand = now[side];
      hand.p = lerp3(s.from.p, rest.p, k);
      hand.q = qSlerp(s.from.q, rest.q, k);
      hand.pinch = lerp(s.from.pinch, rest.pinch, k);
      hand.curl = s.from.curl.map((v, i) => lerp(v, rest.curl[i], k)) as FiveFingers;
      if (s.tick >= settleTicks) settle[side] = null;
    }
  };
  // where the card lay when it was taken, for `put`
  let lay: { p: Vec3; q: Quat } | null = null;
  // The eyes go to the card while it is open (in the hand, or on the felt), and back to the table when it is shut.
  const ahead: Vec3 = [0, c.seat.tableHeightM + 0.25, -0.2];
  // EACH MOVE BEGINS SLOW AND ENDS SLOW (the lead's B3725 (3)). The move to the card when it opens, and back when
  // it shuts, took a tenth of what was left every tick, so its first tick was its largest. It is one smooth step
  // now, over the ticks the old move took to reach 0.99 of the way, from where the gaze was to where it goes
  // (the card's own place tick by tick, should the hand carry it meanwhile). Between the moves the gaze follows
  // the card as it did, a tenth a tick.
  let gaze: Vec3 = ahead;
  let gazeFrom: Vec3 = ahead;
  let gazeTick = CARD_HANDS_GAZE_TICKS;
  let gazeAtCard = false;
  const look = (world: Readonly<World>): void => {
    const pose = world.shop?.cardOpen ? cardPoseOfWorld(world, c) : null;
    const goal: Vec3 = pose ? pose.p : ahead;
    if ((pose !== null) !== gazeAtCard) {
      gazeAtCard = pose !== null;
      gazeFrom = gaze;
      gazeTick = 0;
    }
    if (gazeTick < CARD_HANDS_GAZE_TICKS) {
      gazeTick += 1;
      gaze = lerp3(gazeFrom, goal, smooth(gazeTick / CARD_HANDS_GAZE_TICKS));
    } else gaze = lerp3(gaze, goal, 0.1);
  };

  const holder = (): HandSide | null => (now.left.holds === CARD ? "left" : now.right.holds === CARD ? "right" : null);
  const stay = (hand: HandSide, seconds: number, holds?: string | null): Phase => ({ hand, ticks: ticks(seconds), to: () => ({ ...now[hand] }), ...(holds !== undefined ? { holds } : {}) });

  /** The phases of one line, or null when it cannot be played now. */
  const phasesOf = (step: CardHandStep, world: Readonly<World>): Phase[] | null => {
    if (step.do === "wait") return [stay("right", step.seconds)];
    if (step.do === "rest") return [{ hand: step.hand, ticks: ticks(T.rest), to: () => restPose(step.hand, c), lift: 0.02 }];
    if (step.do === "take") {
      const shape = port.shape(world, CARD);
      if (!shape || holder()) return null;
      const side = step.hand;
      const grasp = graspPose(side, c, shape);
      const closed = closedFor(gripFor(side, shape));
      lay = { p: [shape.p[0], shape.p[1], shape.p[2]], q: [shape.q[0], shape.q[1], shape.q[2], shape.q[3]] };
      return [
        { hand: side, ticks: ticks(T.reach), to: () => ({ ...grasp, p: add(grasp.p, [0, 0.06, 0.02]) }), lift: 0.03 },
        { hand: side, ticks: ticks(T.down), to: () => grasp },
        { hand: side, ticks: ticks(T.close), to: () => ({ ...grasp, ...closed }), holds: CARD },
        stay(side, T.settle),
        { hand: side, ticks: ticks(T.lift), to: (w) => readingPose(side, c, port, w, eyes), lift: 0.03 },
      ];
    }
    if (step.do === "put") {
      const side = holder();
      const shape = port.shape(world, CARD);
      if (!side || !shape || !lay) return null;
      const place = lay;
      const grip = gripFor(side, shape);
      const closed = closedFor(grip);
      // The card lies as it lay, its face up: the wrist is the card's old pose with the grip's own taken out
      // (the palm comes up under it), a little over the felt, and the fingers open.
      const q = qMul(place.q, qConj(grip.thingInHand.q));
      const over: Vec3 = [place.p[0], c.seat.tableHeightM + shape.halfHeight + 0.03, place.p[2]];
      const down: HandPose = { p: wristFor(q, grip.thingInHand.p, over), q, ...closed };
      return [
        { hand: side, ticks: ticks(T.lower), to: () => down, lift: 0.04 },
        stay(side, 0.15),
        { hand: side, ticks: ticks(T.open), to: () => ({ ...down, pinch: 0, curl: CURLS.open as FiveFingers }), holds: null },
        { hand: side, ticks: ticks(T.back), to: () => ({ ...down, p: add(down.p, [side === "left" ? -0.08 : 0.08, 0.02, 0.1]), pinch: 0, curl: CURLS.open as FiveFingers }) },
        { hand: side, ticks: ticks(T.rest), to: () => restPose(side, c), lift: 0.03 },
      ];
    }
    // a tap
    const held = holder();
    const side = held ? other(held) : (step.hand ?? "right");
    // The place on the face in the card's own terms is kept from the line's start: a tap turns the card to
    // another view, and the finger still has to come off the spot it pressed.
    let uv: [number, number] | null = null;
    const spot = (w: Readonly<World>): { point: Vec3; normal: Vec3 } | null => {
      const pose = cardPoseOfWorld(w, c);
      if (!pose) return null;
      if (uv) return { point: cardPointOfUv(pose, uv[0], uv[1]), normal: rot(pose.q, [0, 1, 0]) };
      const state = cardStateOfWorld(w, c);
      // a card that is not open is tapped in its middle
      const region = step.press === "shop.card.pick" ? (state.open ? null : { uv: [0.4, 0.4, 0.6, 0.6] as const }) : state.open ? getHouseCardLayout(state, c).regions.find((r) => r.press === step.press) : null;
      if (!region) return null;
      const [u0, v0, u1, v1] = region.uv;
      uv = [(u0 + u1) / 2, (v0 + v1) / 2];
      return { point: cardPointOfUv(pose, uv[0], uv[1]), normal: rot(pose.q, [0, 1, 0]) };
    };
    if (!spot(world)) return null;
    const at = (off: number) => (w: Readonly<World>): HandPose | null => {
      const s = spot(w);
      return s ? tapPose(side, s.point, s.normal, off) : null;
    };
    return [
      { hand: side, ticks: ticks(T.toTap), to: at(0.05), lift: 0.02 },
      { hand: side, ticks: ticks(T.press), to: at(-0.002) },
      stay(side, T.hold),
      { hand: side, ticks: ticks(T.back), to: at(0.06) },
    ];
  };

  const advance = (world: Readonly<World>): void => {
    // the phase in hand
    while (true) {
      if (!phase) {
        if (queue.length === 0) {
          if (next >= steps.length) return;
          const step = steps[next++];
          const made = phasesOf(step, world);
          if (!made) {
            skipped.push(`${JSON.stringify(step)}: it cannot be played here`);
            continue;
          }
          queue = made;
        }
        phase = queue.shift()!;
        phaseTick = 0;
        // a line of the play has this hand from here on: it goes from where it stands
        settle[phase.hand] = null;
        from = { p: now[phase.hand].p, q: now[phase.hand].q, pinch: now[phase.hand].pinch, curl: now[phase.hand].curl };
        to = phase.to(world);
        if (!to) {
          skipped.push(`a part of line ${next - 1} could not be played; the line is left`);
          queue = [];
          phase = null;
          continue;
        }
        if (phase.holds !== undefined) now[phase.hand].holds = phase.holds;
      }
      phaseTick += 1;
      const k = smooth(clamp01(phaseTick / phase.ticks));
      const p = lerp3(from!.p, to!.p, k);
      const lifted: Vec3 = [p[0], p[1] + (phase.lift ?? 0) * Math.sin(Math.PI * k), p[2]];
      const hand = now[phase.hand];
      hand.p = lifted;
      hand.q = qSlerp(from!.q, to!.q, k);
      hand.pinch = lerp(from!.pinch, to!.pinch, k);
      hand.curl = from!.curl.map((v, i) => lerp(v, to!.curl[i], k)) as FiveFingers;
      if (phaseTick >= phase.ticks) phase = null;
      return;
    }
  };

  const inputOf = (side: HandSide): HandInput => {
    const h = now[side];
    return { tracked: true, wrist: { p: [h.p[0], h.p[1], h.p[2]], q: [h.q[0], h.q[1], h.q[2], h.q[3]] }, pinch: h.pinch, curl: [...h.curl] as FiveFingers, joints: null, holds: h.holds };
  };

  return {
    name: "scripted",
    skipped,
    idle: () => phase === null && queue.length === 0 && next >= steps.length,
    at(tick: number, world: Readonly<World>): Inputs {
      const inputs = stillInputs(tick, c);
      // stepped once a tick, in order, from the start tick on
      if (tick >= startTick && tick > lastTick) {
        lastTick = tick;
        if (!begun) begin(world);
        advance(world);
        settleOn();
        look(world);
        if (headFrom !== null && ++headTick >= settleTicks) headFrom = null;
      }
      const gazed = qFacing(norm(sub(gaze, eyes)), [0, -1, 0]);
      inputs.head = { p: eyes, q: headFrom !== null ? qSlerp(headFrom, gazed, smooth(clamp01(headTick / settleTicks))) : gazed };
      inputs.hands.left = inputOf("left");
      inputs.hands.right = inputOf("right");
      return inputs;
    },
  };
};

/** The card's plays by hand, each a preset `shop.card.<name>` (src/capture/presets.ts). */
export interface CardPlay {
  what: string;
  seconds: number;
  steps: readonly CardHandStep[];
}
export const CARD_PLAYS: Readonly<Record<string, CardPlay>> = {
  "in-hand": {
    what: "the left hand takes the house card up, the right index taps the tag Bad ideas, the flare's tile, Buy and Back, and the card is laid down again.",
    seconds: 16,
    steps: [
      { do: "wait", seconds: 0.5 },
      { do: "take", hand: "left" },
      { do: "wait", seconds: 0.6 },
      { do: "tap", press: "shop.category:Bad ideas" },
      { do: "wait", seconds: 0.5 },
      { do: "tap", press: "shop.tile:flare" },
      { do: "wait", seconds: 0.6 },
      { do: "tap", press: "shop.buy" },
      { do: "wait", seconds: 0.6 },
      { do: "tap", press: "shop.back" },
      { do: "rest", hand: "right" },
      { do: "wait", seconds: 0.5 },
      { do: "put" },
    ],
  },
  held: {
    what: "the left hand takes the house card up and holds it to the eyes.",
    seconds: 8,
    steps: [
      { do: "wait", seconds: 0.5 },
      { do: "take", hand: "left" },
      { do: "wait", seconds: 30 },
    ],
  },
  "where-it-lies": {
    what: "the right index taps the house card where it lies, then a tile, Buy and Back.",
    // Keep the card in view through Sal's answer to the purchase, not just
    // his introduction to the menu. With the voice list, seed 1987 delivers
    // the lighter on tick 880 and finishes the finder's-fee line on 1187.
    seconds: 20,
    steps: [
      { do: "wait", seconds: 0.5 },
      { do: "tap", press: "shop.card.pick", hand: "right" },
      { do: "wait", seconds: 0.6 },
      { do: "tap", press: "shop.tile:lighter", hand: "right" },
      { do: "wait", seconds: 0.6 },
      { do: "tap", press: "shop.buy", hand: "right" },
      { do: "wait", seconds: 0.6 },
      { do: "tap", press: "shop.back", hand: "right" },
      { do: "rest", hand: "right" },
    ],
  },
};
export const cardPlayNames = (): string[] => Object.keys(CARD_PLAYS);
export const presetOfCardPlay = (name: string): string => `shop.card.${name}`;

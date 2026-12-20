// Scripted hands: a script of what to do, turned into poses tick by tick by hands.motion.
// The eyes go first; a reach is an arc that speeds up and slows before the thing; the fingers open
// on the way; there is a small hold before the grab and a small settle after it; no two reaches
// are alike (the seeded stream "hands.motion"); nothing moves in a straight line or at a constant
// speed. The source is stepped once per tick, in order; its whole state is plain data (save, load).
import type { ShowcaseConfig } from "../../core/config";
import type { Random, StreamState } from "../../core/random";
import type { FiveFingers, HandInput, HandSide, Inputs, InputSource, Pose, Quat, Vec3, World } from "../../core/world";
import { bareSpotNear } from "../bare";
import { stackLift } from "../felt-outline";
import { carriedAt, gripFor, heldAs } from "../grips";
import { add, clamp01, cross, dist, dot, lerp, lerp3, norm, qAngle, qAxis, qConj, qMul, qSlerp, rot, scale, sub, tidy, tidy3, tidyQ } from "../math";
import { CURLS, SEATED_GLASS_TIP, USE, carryPose, closedFor, graspPose, knockPose, lookPose, mouthPose, authoredPressPose, pullPose, reachTurn, restPose, showPose, watchPose, wristFor, type HandPose } from "../poses";
import type { TablePort, ThingShape } from "../port";
import { exposedPrint } from "../print-pile";
import { BOUND, REACH, bodied, leanFor, rideShare, shoulderPull } from "../reach";
import { HAND, handPoints, jointsOf, pinchPointLocal, qFacing } from "../skeleton";
import { elbowFor, shoulderOf } from "../sleeve";
import { MOUSE_LEAN, mouseKeys } from "./mouse";
import { cardStroke, type CardStep } from "./scripted-card";

/** One line of a script. Places on the table are [x, z] in room metres. */
export type ScriptStep =
  | { do: "wait"; seconds: number }
  /** Like an empty-space mouse drag: degrees right/up from the line to the
   * table. Optionally sit back too. Hold for seconds, then ease home. */
  | { do: "gaze"; yawDegrees: number; pitchDegrees: number; seconds: number; backM?: number }
  /** Shift+E, keeping the current bearing. Backward travel (default full)
   * in either step requires both hands empty at rest. Seconds exclude travel. */
  | { do: "recline"; seconds: number; backM?: number }
  /** Reach for a thing and take it. */
  | { do: "take"; hand: HandSide; thing: string }
  /** A held vessel to the lips, tip as with the mouse, right it and draw back. Seconds at full tilt. */
  | { do: "sip"; hand: HandSide; tipDegrees: number; seconds: number }
  /** Lift a held glass upright over [x,z] for seconds, then lower it without letting go. */
  | { do: "toast"; hand: HandSide; at: [number, number]; seconds: number }
  /** Carry what the hand holds to a place on the felt and lay it down; `face` "up" turns the palm up first. */
  | { do: "put"; hand: HandSide; at: [number, number]; face?: "down" | "up"; on?: string }
  /** Throw what the hand holds toward a place on the felt. */
  | { do: "toss"; hand: HandSide; toward: [number, number] }
  /** Let go at once, wherever the hand is (a fumble). */
  | { do: "drop"; hand: HandSide }
  /** Knock on the felt. */
  | { do: "knock"; hand: HandSide; at?: [number, number] }
  /** Hold the fan up to look at it; turn it to face the men for some seconds. */
  | { do: "look"; hand: HandSide }
  | { do: "show"; hand: HandSide; seconds: number }
  /** Pinch the card of this place (0 to 4) out of the fan the other hand holds. */
  | { do: "pull"; hand: HandSide; card: number }
  | { do: "rest"; hand: HandSide }
  | CardStep
  /** Raise or lower the watch (left wrist); press one of its items with the right index for some seconds. */
  | { do: "watch"; up: boolean }
  | { do: "press"; item: "watch" | "seat" | "leave"; seconds: number };

interface Phase {
  hand: HandSide;
  ticks: number;
  to?: HandPose;
  /** The top of the arc above the straight way, and a bow to the side, metres. */
  lift?: number;
  bow?: Vec3;
  /** "even": at one speed from end to end (the last stroke: the table lets a thing go with the mean of the hand's last four ticks). */
  ease?: "both" | "in" | "out" | "even";
  /** Set when the phase begins. */
  holds?: string | null;
  /** Set when the phase begins, for that one tick: the place [x, z] the hand names for the thing it lets go (HandInput.sentTo; the lead's B1909). */
  names?: [number, number];
  /** Set when the phase begins: the fingers the phase's way starts from (letGo: as the grip had them). */
  fingers?: { pinch: number; curl: FiveFingers };
  gaze?: Vec3;
  /** Forward body travel of a card tap, from/to in metres. The wrists stay in room space. */
  cardLean?: [number, number];
  /** A round trip. The saved phase clock alone gives both head and wrists. */
  seated?: { turn?: Quat; back: number; travel: number };
  /** A two-way reach: first look, then lift. The head follows a long toast, not the idle wrist. */
  drink?: {
    turn: Quat; look: number; travel: number; lean: Vec3; peak?: number;
    /** How far the shoulders and gaze had travelled at the last good sample. */
    returning?: { since: number; shoulder: number; eyes: number };
  };
}
interface HandNow extends HandPose {
  holds: string | null;
}
interface State {
  tick: number;
  step: number;
  phases: Phase[];
  phaseTick: number;
  from: HandPose | null;
  left: HandNow;
  right: HandNow;
  gaze: Vec3;
  gazeTo: Vec3;
  stream: StreamState;
  /** How far the head has leaned from its place over the seat, after the shoulder of the hand that reaches (../reach.ts). Kept only on that flag. */
  lean?: Vec3;
  /**
   * A hand that was turned to keep off a standing thing (keptOff): where it ended (`at`) and where it would have
   * ended not turned (`was`). The next reach from `at` takes the time of the way from `was`, so that no line of the
   * night starts on another tick for the turn.
   */
  turned?: Partial<Record<HandSide, { at: Vec3; was: Vec3 }>>;
}
export interface ScriptedHands extends InputSource {
  /** Adds lines to the end of the script. */
  add(steps: readonly ScriptStep[]): void;
  /** True when every line has been played out. */
  idle(): boolean;
  /** What the script believes a hand holds (the hands system may have let it go: the thing was taken away). */
  holding(side: HandSide): string | null;
  /** The line in play and the hand its phase moves, or null between lines (for tests that count by action). */
  doing(): { do: ScriptStep["do"]; hand: HandSide } | null;
  /** Lines that could not be played (the thing was not there), for the report of a run. */
  skipped: string[];
  save(): unknown;
  load(state: unknown): void;
}
export interface ScriptedOptions {
  /** Give no `holds`: only fingers and joints, as a headset's tracked hands would. The hands system then decides by the fingers. */
  fingersOnly?: boolean;
}

const easeBoth = (u: number) => u * u * u * (u * (u * 6 - 15) + 10);
const easeOf = (kind: Phase["ease"], u: number) => (kind === "even" ? u : kind === "in" ? u * u : kind === "out" ? 1 - (1 - u) * (1 - u) : easeBoth(u));
/** The last stroke of a put past the reach's bound (ruling B1319, 2 c and d; ./mouse.ts, STROKE): ticks at one speed, and the fastest it is made. */
const STROKE_TICKS = 4;
const STROKE_MOST = 4.5;
/** The last stroke's one speed on a table whose let-go takes a named place (the lead's B1908, 2), metres a second: the same as the mouse's (mouse.ts, STROKE.setSpeed). */
const STROKE_SET = 2.0;
type Stroke = { wait: HandPose; let: HandPose; gone: HandPose };

export const scriptedHands = (c: ShowcaseConfig, port: TablePort, random: Random, script: readonly ScriptStep[] = [], options: ScriptedOptions = {}): ScriptedHands => {
  const stream = random.stream("hands.motion");
  const hz = c.clock.tickHz;
  const ticks = (seconds: number) => Math.max(1, Math.round(seconds * hz));
  const feltY = c.seat.tableHeightM;
  const headAt: Vec3 = [0, c.seat.eyeHeightM, c.seat.tableDiameterM / 2 + 0.3];
  const steps: ScriptStep[] = [...script];
  const now = (side: HandSide): HandNow => ({ ...restPose(side, c), holds: null });
  let s: State = { tick: -1, step: 0, phases: [], phaseTick: 0, from: null, left: now("left"), right: now("right"), gaze: [0, feltY, 0], gazeTo: [0, feltY, 0], stream: stream.save() };
  const skipped: string[] = [];

  /** A reach from where the hand is to a pose: its time by hands.motion, an arc, a bow of its own. */
  const reach = (hand: HandSide, from: Vec3, to: HandPose, more: Partial<Phase> = {}): Phase => {
    const t = s.turned?.[hand];
    const d = dist(t && dist(from, t.at) < 1e-6 ? t.was : from, to.p);
    const [lo, hi] = c.hands.motion.reachSecondsPerMetre;
    const side = norm(cross(sub(to.p, from), [0, 1, 0]));
    return { hand, to, ticks: Math.max(ticks(0.28), ticks(d * stream.range(lo, hi))), lift: 0.02 + d * stream.range(0.1, 0.18), bow: scale(side, d * stream.range(-0.08, 0.08)), ease: "both", ...more };
  };
  const pause = (hand: HandSide, seconds: number, more: Partial<Phase> = {}): Phase => ({ hand, ticks: ticks(seconds), ...more });
  const eyesFirst = (hand: HandSide, gaze: Vec3): Phase => pause(hand, stream.range(0.1, 0.2), { gaze });
  const heldShape = (world: Readonly<World>, hand: HandSide): ThingShape | null => (s[hand].holds ? port.shape(world, s[hand].holds!) : null);
  const settledDrink = (world: Readonly<World>, hand: HandSide) => {
    const actual = world.hands[hand];
    if (!actual.tracked || actual.gripBlend !== 1 || actual.holds !== s[hand].holds) return null;
    return heldShape(world, hand);
  };

  /** Match the mouse's head clearance over the entire straight segment, not just at the far end. */
  const headWayClear = (world: Readonly<World>, by: Vec3, carried?: string): boolean => {
    const d2 = dot(by, by);
    const blocked = (p: Vec3, r: number) => {
      const t = d2 > 0 ? clamp01(dot(sub(p, headAt), by) / d2) : 0;
      return dist(p, add(headAt, scale(by, t))) < MOUSE_LEAN.headM + r;
    };
    return !port.solids(world).some(b => b.kind === "ball" && blocked(b.c, b.r)) &&
      !port.all(world).some(t => t.id !== carried && blocked(t.p, Math.max(t.radius, t.halfHeight, t.halfLength ?? 0)));
  };

  /** Turns one line into phases. Reads the world for where things are at this moment. */
  const expand = (step: ScriptStep, world: Readonly<World>): Phase[] => {
    switch (step.do) {
      case "wait":
        return [pause("right", step.seconds)];
      case "gaze":
      case "recline": {
        // Non-finite numbers become null in a JSON save. Only an omitted distance means full recline.
        const metres = step.backM === undefined ? (step.do === "recline" ? MOUSE_LEAN.mostM : 0) : step.backM;
        if (!Number.isFinite(metres) || metres < 0 || !Number.isFinite(step.seconds) || step.seconds < 0) return skip(step);
        const back = Math.min(metres, MOUSE_LEAN.mostM);
        if (back) {
          // Do not drag a reach, a held thing or the watch off the table.
          for (const side of ["left", "right"] as const)
            if (s[side].holds || dist(s[side].p, restPose(side, c).p) > 1e-6) return skip(step);
          if (!headWayClear(world, [0, 0, back])) return skip(step);
        }
        let turn: Quat | undefined;
        let degrees = 0;
        if (step.do === "gaze") {
          if (!Number.isFinite(step.yawDegrees) || !Number.isFinite(step.pitchDegrees)) return skip(step);
          const angle = (d: number, limit: number) => Math.max(-limit, Math.min(d, limit)) * Math.PI / 180;
          const { lookYawDegrees, lookPitchDegrees } = mouseKeys.numbers;
          const table = norm(sub([0, feltY, 0.12], headAt));
          const yawed = rot(qAxis([0, 1, 0], angle(-step.yawDegrees, lookYawDegrees)), table);
          const right = norm(cross(yawed, [0, 1, 0]));
          const forward = rot(qAxis(right, angle(step.pitchDegrees, lookPitchDegrees)), yawed);
          turn = qFacing(forward, cross(forward, right));
          degrees = qAngle(headTurn(), turn) * 180 / Math.PI;
        }
        // Peak slope of easeBoth is 15/8. Bound both the turn (180 deg/s)
        // and backward travel, without drawing from hands.motion.
        const travel = Math.ceil(hz * Math.max(0.28, 1.875 * degrees / 180, 1.875 * back / MOUSE_LEAN.mPerSecond));
        const hold = Math.round(step.seconds * hz);
        if (!Number.isSafeInteger(hold + 2 * travel)) return skip(step);
        return [{ hand: "right", ticks: 2 * travel + hold, seated: { turn, back, travel } }];
      }
      case "take": {
        const shape = port.shape(world, step.thing);
        if (!shape) return skip(step);
        const pose = graspPose(step.hand, c, shape);
        const phases = take(world, step.hand, shape, pose, fromOver(step.hand, shape), takenOff(world, step.hand, shape, pose));
        // (phases[1] is the reach to the grip: see overWhatStands)
        if (phases[1]) phases[1] = overWhatStands(world, step.hand, phases[1], shape.id);
        return fromPastIt(world, step.hand, shape, phases);
      }
      case "sip":
      case "toast": {
        const { hand, seconds } = step;
        if (hand !== "left" && hand !== "right") return skip(step);
        const shape = settledDrink(world, hand);
        const hold = Math.round(seconds * hz);
        if (!shape || !Number.isFinite(seconds) || seconds < 0 ||
            !Number.isSafeInteger(hold) || hold > 1e9 - s.tick) return skip(step);
        const { p } = s[hand];
        const shoulder = shoulderOf(hand, c);
        const other = hand === "right" ? "left" : "right";
        const spare = shoulderOf(other, c);
        let lean: Vec3 = [0, 0, 0], aim: Vec3 = [0, feltY, 0.12], peak: number | undefined;
        let raised: HandPose;
        if (step.do === "toast") {
          if (shape.kind !== "glass" || !Array.isArray(step.at) || step.at.length !== 2) return skip(step);
          const [x, z] = step.at;
          if (!Number.isFinite(x) || !Number.isFinite(z) || Math.hypot(x, z) > c.seat.tableDiameterM / 2) return skip(step);
          aim = [x, feltY + shape.halfHeight + 0.31, z];
          raised = carryPose(hand, c, shape, aim);
          // Keep both wrists on their arms. With the wrist and shoulders easing
          // together the straight chord stays inside the longer endpoint radius;
          // reserve another 12 mm for the lift above that chord.
          const [dx, dy, dz] = sub(raised.p, shoulder);
          const easy = Math.sqrt(Math.max(0, MOUSE_LEAN.easyM ** 2 - dy ** 2));
          const need = Math.max(0, Math.hypot(dx, dz) - easy);
          lean = scale(norm([dx, 0, dz]), Math.min(need, MOUSE_LEAN.mostM));
          if (s[other].holds || dist(s[other].p, restPose(other, c).p) > 1e-6 ||
              dist(raised.p, add(shoulder, lean)) + 0.012 > BOUND.armM ||
              dist(s[other].p, add(spare, lean)) > BOUND.armM ||
              !headWayClear(world, lean, shape.id)) return skip(step);
        } else {
          if (!(shape.kind === "glass" || shape.kind === "whiskey_bottle" || shape.kind === "beer_bottle") ||
              !Number.isFinite(step.tipDegrees) || step.tipDegrees < 0) return skip(step);
          peak = Math.min(shape.kind === "glass" ? SEATED_GLASS_TIP : USE.mostRad, step.tipDegrees * Math.PI / 180);
          raised = mouthPose(hand, c, shape, { p: headAt, q: qFacing(norm(sub(aim, headAt)), [0, -1, 0.0001]) }, 0, true);
        }
        if (dist(p, shoulder) + 0.012 > BOUND.armM || dist(s[other].p, spare) > BOUND.armM) return skip(step);
        const turn = qFacing(norm(sub(aim, add(headAt, lean))), [0, -1, 0.0001]);
        const look = Math.max(ticks(0.16), Math.ceil(1.875 * hz * qAngle(headTurn(), turn) / Math.PI));
        const lift = reach(hand, p, raised, { lift: 0.012, bow: [0, 0, 0] });
        const travel = Math.max(ticks(0.45), lift.ticks, Math.ceil(1.875 * hz *
          Math.max(far(lean) / MOUSE_LEAN.mPerSecond, (dist(p, raised.p) + 0.012 * Math.PI) / 2.2)));
        const ramp = Math.ceil((peak ?? 0) * hz / USE.radPerSecond);
        const duration = 2 * (look + travel + ramp) + hold;
        if (duration > 1e9 - s.tick) return skip(step);
        return [{ ...lift, ticks: duration, drink: { turn, look, travel, lean, peak } }];
      }
      case "pull": {
        const card = port.playerCards(world).find((k) => k.place === step.card);
        const shape = card ? port.shape(world, card.id) : null;
        if (!shape) return skip(step);
        // to the card's top edge from the hand's own side and from below the eyes, the forefinger on its face and
        // the thumb behind it (poses.ts, pullPose: ruling B650, 3)
        const hand = step.hand;
        // the fan comes in along his line of sight while his eyes go to the card, and the pulling hand comes to it
        // there: no wrist is asked farther than 0.50 m from its shoulder but in a reach over the felt (ruling B732, 2).
        // The card is where the fan's hand will have carried it; the move takes the eyes' own ticks and nothing from
        // the stream, so the lines the night speaks after a draw keep their ticks (ruling B643, 3)
        const other: HandSide = hand === "left" ? "right" : "left";
        const fan = heldShape(world, other);
        const near = fan && fan.kind === "fan" ? lookPose(other, c, gripFor(other, fan), headAt, undefined, true) : null;
        const turned = near ? qMul(near.q, qConj(s[other].q)) : null;
        const there: ThingShape = near && turned ? { ...shape, p: add(near.p, rot(turned, sub(shape.p, s[other].p))), q: tidyQ(qMul(turned, shape.q)) } : shape;
        const pull = pullPose(step.hand, there);
        const over: HandPose = { ...pull.pose, p: add(pull.pose.p, pull.away) };
        const out: HandPose = { ...over, ...pull.closed };
        // the same draws from the stream, in the same order, as any other take: the lines the night speaks after a
        // pull keep their ticks (ruling B643, 3)
        const give = stream.range(0.004, 0.008);
        const eyes = eyesFirst(hand, there.p);
        const look: Phase = near ? { ...eyes, hand: other, to: near, lift: 0, bow: [0, 0, 0], ease: "both" } : eyes;
        const toOver = reach(hand, s[hand].p, over);
        const toCard = reach(hand, over.p, pull.pose, { lift: 0.002, bow: [0, 0, 0] });
        const hold = pause(hand, stream.range(c.hands.motion.holdBeforeGrabSeconds[0], c.hands.motion.holdBeforeGrabSeconds[1]));
        const sag: Phase = { hand, ticks: ticks(stream.range(0.1, 0.14)), to: { ...out, p: add(out.p, [0, -give, 0]) }, ease: "both", bow: [stream.range(-0.002, 0.002), 0, stream.range(-0.002, 0.002)] };
        const back: Phase = { hand, ticks: ticks(stream.range(0.1, 0.14)), to: out, ease: "both" };
        const draw = reach(hand, pull.pose.p, out, { lift: 0.002, bow: [0, 0, 0] });
        // Keep the times, random draws and both ends of the reach. The raised
        // fan's grip extends fingers that the source's pinch curls away.
        if (near && fan) {
          const grip = gripFor(other, fan);
          const tips = handPoints(other, near, grip.pinch, heldAs(grip, near.q).curl).tips;
          const clear = (p: Vec3) => tips.every((tip) => dist(tip, p) >= HAND.wristRadius + HAND.tipRadius);
          const face = rot(there.q, [0, 1, 0]);
          if (hand === "left" && !clear(pull.pose.p)) {
            // Pivot about the card normal; 5 mm up its centre line keeps the
            // two thumbs apart as the three-card fan closes to two.
            const turn = qAxis(face, (-12 * Math.PI) / 180);
            const at = add(pull.at, rot(there.q, [0, 0, -0.005]));
            const p = add(at, rot(turn, sub(pull.pose.p, pull.at)));
            if (clear(p)) toCard.to = pull.pose = { ...pull.pose, p, q: qMul(turn, pull.pose.q) };
          } else if (hand === "right") {
            // At the opposite edge the wrist clears at the pinch but can
            // clip the holder's thumb on the way in and out. Test the actual arc.
            const clearsArc = (bow: Vec3) => {
              for (let i = 1; i < toCard.ticks; i++) {
                const u = easeBoth(i / toCard.ticks);
                const offset = scale(add(bow, [0, toCard.lift ?? 0, 0]), Math.sin(Math.PI * u));
                if (!clear(add(lerp3(over.p, pull.pose.p, u), offset))) return false;
              }
              return true;
            };
            const around = scale(face, 0.005);
            if (!clearsArc([0, 0, 0]) && clearsArc(around)) toCard.bow = draw.bow = around;
          }
        }
        return [
          look,
          toOver,
          toCard,
          hold,
          { hand, ticks: ticks(0.1), to: { ...pull.pose, ...pull.closed }, holds: shape.id, ease: "both" },
          // the card is drawn out at once, up its own length, before the fingers have closed round it: closed, they
          // would stand through the fan
          draw,
          pause(hand, c.hands.checks.blendInSeconds * 2),
          // the settle, clear of the fan: the hand gives a little under the new weight and comes back
          sag,
          back,
        ];
      }
      case "put": {
        const shape = heldShape(world, step.hand);
        if (!shape) return skip(step);
        const up = step.face === "up";
        // LAID ON THE THING `on` WHERE IT STANDS (the lead's B1747, 3: "the second and later stacks are laid on the
        // pile where it stands, not at the asked place"): read when the put begins, the asked place when that
        // thing is not on the table.
        const base = step.on ? port.shape(world, step.on) : null;
        const over = base && base.where === "table" ? [base.p[0], base.p[2]] : step.at;
        const at: Vec3 = [over[0]!, feltY + shape.halfHeight + (up ? 0.03 : 0.002), over[1]!];
        const pose = carryPose(step.hand, c, shape, at, up ? "up" : "down");
        const sent = strokeTo(world, step.hand, shape, at, up ? "up" : "down", pose);
        if (sent && "near" in sent) return [eyesFirst(step.hand, at), reach(step.hand, s[step.hand].p, sent.near), pause(step.hand, stream.range(0.04, 0.1)), ...letGo(step.hand, sent.near)];
        if (sent) {
          const eyes = eyesFirst(step.hand, at);
          const way = reach(step.hand, s[step.hand].p, sent.wait);
          const stroke = port.letGoTakesPlace === true && shape.kind === "stack"
            ? clearStackStroke(world, step.hand, shape, sent) : sent;
          // As in layDown, time both the approach and the next reach from the unraised poses.
          if (stroke !== sent) s.turned = { ...s.turned, [step.hand]: {
            at: tidy3(add(stroke.gone.p, LET_GO_RISE)), was: tidy3(add(sent.gone.p, LET_GO_RISE)),
          } };
          return [
            eyes,
            { ...way, to: stroke.wait },
            pause(step.hand, stream.range(0.04, 0.1)),
            { hand: step.hand, ticks: STROKE_TICKS, to: stroke.let, ease: "even" },
            { hand: step.hand, ticks: 1, to: stroke.gone, ease: "even", holds: null, ...(port.letGoTakesPlace === true ? { names: [at[0], at[2]] as [number, number] } : {}) },
            ...letGo(step.hand, stroke.gone),
          ];
        }
        // A STACK LAID ON A PILE IS LAID AT THE PILE'S TOP. MEASURED before this, hand.whole, seed 5, on a merge with
        // the table's 2380c62a: the third stack of the pile he gathers at (-0.090, 0.340) was let go with the hand
        // at the height of a stack laid on the felt, 12 mm into the two under it, lay at (-0.090, 0.755, 0.340) on
        // tick 6412 and was at (-0.113, 0.755, 0.349) five ticks later, 24.6 mm off, the hand not having moved; the
        // hand that came for it then stood with a finger's end 9.4 mm inside his roll's outline. The reach keeps
        // the time of the way to the pose on the felt (layDown), so no line of the night moves for it.
        // A ROLL LAID ON HIS PILE TOO (the lead's B8746). MEASURED before this, CALL night seed 1987, hand 3: the roll
        // put `on` his bet's pile of three stacks was let go 12 mm into it, the table set it on the pile's top in
        // that tick (y 0.773 to 0.785), and the hand that drew back 13 ticks later took it 47.6 mm toward him and
        // off the pile. So a roll put on a thing that lies on the table goes by the same top; put at a place of its
        // own it is laid on the felt as before.
        const piled = shape.kind === "stack" || (shape.kind === "roll" && base !== null && base.where === "table");
        const top = piled ? Math.max(feltY, ...port.all(world).filter((o) => o.kind === "stack" && o.where === "table" && o.id !== shape.id && Math.hypot(o.p[0] - at[0], o.p[2] - at[2]) < o.radius).map((o) => o.p[1] + o.halfHeight)) : feltY;
        if (top > feltY + 1e-6) {
          const on: Vec3 = [at[0], at[1] + top - feltY, at[2]];
          return layDown(world, step.hand, shape, on, carryPose(step.hand, c, shape, on, up ? "up" : "down"), pose);
        }
        return layDown(world, step.hand, shape, at, pose);
      }
      case "toss": {
        const shape = heldShape(world, step.hand);
        if (!shape) return skip(step);
        // a swing that speeds up to the let-go, the thing landing near `toward`
        const to: Vec3 = [step.toward[0], feltY, step.toward[1]];
        const start: Vec3 = [s[step.hand].p[0] * 0.6, feltY + 0.2, 0.5];
        const dir = norm([to[0] - start[0], 0, to[2] - start[2]]);
        const far = Math.hypot(to[0] - start[0], to[2] - start[2]);
        const swing = 0.22;
        const speed = stream.range(1.15, 1.3);
        const height = 0.13;
        // let go `flight` metres before the target, so the throw's own speed carries it there
        const flight = speed * Math.sqrt((2 * height) / 9.81);
        const letAt = add(start, scale(dir, Math.max(swing, far - flight)));
        const q = reachTurn(step.hand, c, to, "down", 0);
        const grip = gripFor(step.hand, shape);
        const wind: HandPose = { p: wristFor(q, carriedAt(grip), [letAt[0] - dir[0] * swing, feltY + height + 0.03, letAt[2] - dir[2] * swing]), q, ...closedFor(grip) };
        const out: HandPose = { ...wind, p: wristFor(q, carriedAt(grip), [letAt[0], feltY + height, letAt[2]]) };
        const follow: HandPose = { ...out, p: add(out.p, scale(dir, 0.1)), pinch: 0, curl: CURLS.open };
        const swingTicks = Math.max(4, Math.round(((2 * swing) / speed) * hz));
        return [
          eyesFirst(step.hand, to),
          reach(step.hand, s[step.hand].p, wind),
          { hand: step.hand, to: out, ticks: swingTicks, ease: "in", lift: 0.012 },
          { hand: step.hand, to: follow, ticks: Math.max(4, Math.round(((2 * 0.1) / speed) * hz)), ease: "out", holds: null },
        ];
      }
      case "drop":
        return [{ hand: step.hand, ticks: ticks(0.1), to: { ...s[step.hand], pinch: 0, curl: CURLS.open }, holds: null }];
      case "knock": {
        // A line that names no spot knocks on the bare felt nearest the hand's usual spot: a strike that lands on a thing is no knock.
        const feltR = port.layout(world).feltRadius ?? c.seat.tableDiameterM / 2;
        const usual: Vec3 = [step.hand === "left" ? -0.12 : 0.22, feltY, 0.36];
        const at: Vec3 = step.at ? [step.at[0], feltY, step.at[1]] : bareSpotNear(port, world, step.hand, c, usual, (p) => p[2] >= 0.1 && Math.hypot(p[0], p[2]) <= feltR - 0.05);
        const over = knockPose(step.hand, c, at, stream.range(0.05, 0.07));
        const into = knockPose(step.hand, c, at, -0.006);
        return [
          eyesFirst(step.hand, at),
          reach(step.hand, s[step.hand].p, over),
          pause(step.hand, stream.range(0.05, 0.12)),
          { hand: step.hand, to: into, ticks: ticks(stream.range(0.07, 0.09)), ease: "in" },
          { hand: step.hand, to: over, ticks: ticks(stream.range(0.14, 0.2)), ease: "out", lift: 0.004 },
        ];
      }
      case "look": {
        const shape = heldShape(world, step.hand);
        if (!shape) return skip(step);
        const pose = lookPose(step.hand, c, gripFor(step.hand, shape), headAt);
        return [eyesFirst(step.hand, pose.p), reach(step.hand, s[step.hand].p, pose)];
      }
      case "show": {
        const shape = heldShape(world, step.hand);
        if (!shape) return skip(step);
        const pose = showPose(step.hand, c, gripFor(step.hand, shape));
        return [eyesFirst(step.hand, [0, feltY + 0.4, -0.85]), reach(step.hand, s[step.hand].p, pose, { ticks: ticks(stream.range(0.45, 0.6)), lift: 0.015 }), pause(step.hand, step.seconds)];
      }
      case "rest": {
        const pose = restPose(step.hand, c);
        const way = reach(step.hand, s[step.hand].p, pose, { gaze: [0, feltY, 0] });
        const clear = clearReach(world, step.hand, way, "");
        if (clear || !way.bow) return [clear ?? way];
        // A tall bottle can block even the highest return. Try the other side
        // of the same arc without changing the timing or drawing another reach.
        return [clearReach(world, step.hand, { ...way, bow: scale(way.bow, -1) }, "") ?? way];
      }
      case "tap_card":
      case "squeeze": {
        if (step.hand !== "left" && step.hand !== "right") return skip(step);
        const phases = cardStroke(step, world, c, s[step.hand], heldShape(world, step.hand), ticks);
        if (!phases) return skip(step);
        return step.do === "tap_card" ? [eyesFirst(step.hand, phases[1]!.to.p), ...phases] : phases;
      }
      case "watch": {
        const pose = step.up ? watchPose(c, headAt) : restPose("left", c);
        return [eyesFirst("left", step.up ? pose.p : [0, feltY, 0]), reach("left", s.left.p, pose)];
      }
      case "press": {
        const wrist: Pose = { p: s.left.p, q: s.left.q };
        const ready = authoredPressPose(c, wrist, step.item, 0.05, true);
        const over = authoredPressPose(c, wrist, step.item, 0.05);
        const on = authoredPressPose(c, wrist, step.item, 0);
        // The wrist has already cleared the fingers. Keep a small settling arc here:
        // a second full bow over the raised watch would bend the wrist sideways.
        // Still draw the same motion samples, at the same times, in both directions.
        const approach = (from: Vec3, to: HandPose): Phase => {
          const path = reach("right", from, to);
          return { ...path, lift: (path.lift ?? 0) * 0.05, bow: scale(path.bow ?? [0, 0, 0], 0.05) };
        };
        return [
          eyesFirst("right", on.p),
          reach("right", s.right.p, ready),
          approach(ready.p, over),
          { hand: "right", to: on, ticks: ticks(stream.range(0.16, 0.22)), ease: "both", lift: 0.003 },
          pause("right", step.seconds),
          { hand: "right", to: over, ticks: ticks(stream.range(0.16, 0.22)), ease: "both", lift: 0.003 },
          approach(over.p, ready),
        ];
      }
    }
  };
  /**
   * A THING THAT STANDS IS COME TO FROM OVER IT (the lead's B2816, 1). MEASURED before this, on a merge with the
   * join's 0d91cf4e, night.later, seed 1987, tests/hands.take-standing.test.ts: a take of the player's own glass
   * (left hand, right hand), of a bought glass, of the bought camera and of the bought ball held the thing 0 ticks
   * with the hold asked on 432 to 452 ticks, and a bought lighter was held but pushed 65 mm first. The way to the
   * grasp was one reach with an arc of 20 mm and a tenth to a sixth of its length: the open hand's solid swept
   * into the thing, which lay 72 to 209 mm from where it stood when the fingers closed (the palm's point 0.060 to
   * 0.164 m off its body; a closing hand reaches 0.042 m, tuning.ts grabReachM). The grip table had every one of
   * them as "fist" and the table gave each to the hand's reach: neither was the cause.
   * The grasp of a thing the whole hand takes is now come to from straight over it, the open hand TAKE_OVER_CLEAR_M
   * over the thing's top, then straight down (the `from` of take, below), and the thing is lifted the same way.
   * NOT the roll and not the keys: the player's script takes both today, held, and a second reach draws three more
   * numbers from the stream, which would move every line of the night after it (ruling B1105). Not a stack and not
   * a flat thing: those are pinched.
   */
  const TAKE_OVER_CLEAR_M = 0.04;
  const fromOver = (hand: HandSide, shape: ThingShape): Vec3 | undefined =>
    !shape.flat && shape.kind !== "roll" && shape.kind !== "keys" && gripFor(hand, shape).name === "fist" ? [0, 2 * shape.halfHeight + TAKE_OVER_CLEAR_M, 0] : undefined;
  /**
   * A ROLL OR THE KEYS THAT LIE BETWEEN THE HAND AND THE GRIP ARE COME TO FROM OVER THEM (the joiner's trace of
   * tests/game.endsbyhands, Dec 16, 2026). MEASURED before this, CALL night, seed 1987: the left hand had laid a
   * stack past the line and took roll.You.0, which Sal had slid back to (-0.165, 0.292); its one reach went from
   * (-0.151, 0.165) to the grip's wrist at (-0.213, 0.351), on the player's side of the roll, so the open hand's
   * solid went through the roll and shoved it 188 mm toward him (ticks 14875 to 14889); the fingers closed on
   * nothing and the game refused the push as too few. From his side of the thing (the hand at rest) the same reach
   * meets nothing and is kept as it was.
   * Where the thing's middle lies level between the hand and the grip's wrist, the reach is cut in two: to the
   * grip's pose TAKE_OVER_CLEAR_M over the thing's top, then straight down. The reach's own ticks are shared
   * between the two (`downShare`, no fewer than `leastTicks` each) and no number is drawn, so no tick of the night
   * moves by it (ruling B1105).
   */
  const TAKE_FROM_PAST = { downShare: 0.35, leastTicks: 6 };
  const fromPastIt = (world: Readonly<World>, hand: HandSide, shape: ThingShape, phases: Phase[]): Phase[] => {
    const way = phases[1];
    const to = way?.to;
    if (!way || !to || (shape.kind !== "roll" && shape.kind !== "keys") || shape.where !== "table" || s[hand].holds !== null || way.ticks < 2 * TAKE_FROM_PAST.leastTicks) return phases;
    const back: [number, number] = [s[hand].p[0] - to.p[0], s[hand].p[2] - to.p[2]];
    const far = Math.hypot(back[0], back[1]);
    if (far < 1e-6) return phases;
    const along = ((shape.p[0] - to.p[0]) * back[0] + (shape.p[2] - to.p[2]) * back[1]) / far;
    if (along <= 0 || along >= far) return phases;
    const down = Math.max(TAKE_FROM_PAST.leastTicks, Math.round(way.ticks * TAKE_FROM_PAST.downShare));
    const over: HandPose = { ...to, p: add(to.p, [0, 2 * shape.halfHeight + TAKE_OVER_CLEAR_M, 0]) };
    return [
      phases[0]!,
      overWhatStands(world, hand, { ...way, to: over, ticks: way.ticks - down }),
      { hand, to, ticks: down, ease: "both", lift: 0.002, bow: [0, 0, 0] },
      ...phases.slice(2),
    ];
  };
  const skip = (step: ScriptStep): Phase[] => {
    skipped.push(`${s.tick}: ${JSON.stringify(step)}`);
    return [];
  };
  /** A take. `turned`: the pose takenOff turned the grasp to; the reach keeps the time and the arc of the way to the pose not turned. */
  const take = (world: Readonly<World>, hand: HandSide, shape: ThingShape, asked: HandPose, from?: Vec3, turned?: HandPose): Phase[] => {
    let pose = turned ?? asked;
    const over: HandPose | null = from ? { ...pose, p: add(pose.p, from) } : null;
    const grip = gripFor(hand, shape);
    const closed = closedFor(grip);
    const settle = stream.range(0.004, 0.008);
    const up: Vec3 = [0, 1, 0];
    const eyes = eyesFirst(hand, shape.p);
    const way = over ? [reach(hand, s[hand].p, over), reach(hand, over.p, pose, { lift: 0.002, bow: [0, 0, 0] })] : [{ ...reach(hand, s[hand].p, asked), to: pose }];
    if (!over && shape.kind === "print") {
      way[0] = printReach(world, hand, shape, way[0]!);
      pose = way[0]!.to!;
    }
    const out: Phase[] = [
      eyes,
      ...way,
      pause(hand, stream.range(c.hands.motion.holdBeforeGrabSeconds[0], c.hands.motion.holdBeforeGrabSeconds[1])),
      { hand, ticks: ticks(0.1), to: { ...pose, ...closed }, holds: shape.id, ease: "both" },
      pause(hand, c.hands.checks.blendInSeconds * (shape.flat ? 2 : 1)),
      // the settle: the hand gives a little under the new weight and comes back
      { hand, ticks: ticks(stream.range(0.1, 0.14)), to: { ...pose, ...closed, p: add(pose.p, scale(up, settle + 0.012)) }, ease: "both", bow: [stream.range(-0.002, 0.002), 0, stream.range(-0.002, 0.002)] },
      { hand, ticks: ticks(stream.range(0.1, 0.14)), to: { ...pose, ...closed, p: add(pose.p, scale(up, 0.012)) }, ease: "both" },
      ...(over ? [reach(hand, pose.p, { ...over, ...closed }, { lift: 0.002, bow: [0, 0, 0] })] : []),
    ];
    if (pose !== asked && !over) s.turned = { ...s.turned, [hand]: { at: add(pose.p, scale(up, 0.012)), was: add(asked.p, scale(up, 0.012)) } };
    return out;
  };
  /**
   * A PUT PAST THE REACH'S BOUND (ruling B1319, 2 c, d and 4; on the bound's flag, ../reach.ts BOUND). The hand never
   * goes past its leaned reach: a stack, a card, the fan or the keys whose place asks the wrist farther than the
   * bound is carried to a place short of it, straight toward the player from its place, and sent the rest of the way
   * by the hand's last stroke: STROKE_TICKS ticks at the one speed that carries the thing to its place by the table's
   * own way for a thing let go (TablePort.restOf plays it ahead on a copy), the thing let go on the tick after. The
   * stroke begins as far inside the bound as it is long. Where the table cannot say how the thing would go (the fan
   * is five cards, not one thing of the table's), it is laid down at the bound's edge on that same straight way
   * (`near`). Null: the place is within the reach or the flag is off; the put is then made as it always was. No draw
   * from the stream.
   */
  const strokeTo = (world: Readonly<World>, hand: HandSide, shape: ThingShape, at: Vec3, palm: "down" | "up", pose: HandPose): Stroke | { near: HandPose } | null => {
    // ON A TABLE WHOSE LET-GO TAKES A NAMED PLACE (the lead's B1908, 2; port.letGoTakesPlace) the stroke is made at
    // STROKE_SET and asks the table's play nothing: the place is named on the tick of the let-go (the phase's
    // `names`), and the table brings the thing there. The fan, which is not one thing of the table's, is laid at
    // the bound's edge as before.
    const takes = port.letGoTakesPlace === true;
    if (!BOUND.on || REACH.on || (!port.restOf && !takes)) return null;
    if (shape.kind !== "stack" && shape.kind !== "card" && shape.kind !== "fan" && shape.kind !== "keys") return null;
    const S = shoulderOf(hand, c);
    const R = BOUND.reachM + BOUND.leanMostM - 2e-6;
    if (dist(pose.p, S) <= R) return null;
    const u: Vec3 = [0, 0, -1];
    const poseAt = (z: number) => carryPose(hand, c, shape, [at[0], at[1], z], palm);
    /** How far along `u` from the wrist's place the bound lies, metres. */
    const room = (p: Vec3) => {
      const d = sub(p, S);
      const b = d[2] * u[2];
      const k = b * b - (d[0] * d[0] + d[1] * d[1] + d[2] * d[2] - R * R);
      return k <= 0 ? 0 : Math.max(0, -b + Math.sqrt(k));
    };
    const restBy = (z: number, v: number): number | null => {
      const run = (STROKE_TICKS * v) / hz;
      const r = port.restOf!(world, shape.id, [at[0], at[1], z - run], [0, 0, -v]);
      return r ? z - r[2] : null;
    };
    const speedFor = (z: number): number | null => {
      if (takes) return shape.kind === "fan" ? null : STROKE_SET;
      const D = z - at[2];
      const most = restBy(z, STROKE_MOST);
      if (most === null) return null;
      if (most <= D) return STROKE_MOST;
      let lo = 0;
      let hi = STROKE_MOST;
      for (let i = 0; i < 16; i++) {
        const mid = (lo + hi) / 2;
        if ((restBy(z, mid) ?? 0) < D) lo = mid;
        else hi = mid;
      }
      return (lo + hi) / 2;
    };
    // the bound's edge on the way straight toward the player, then back from it until the stroke has its room
    let lo = at[2];
    let hi = at[2] + 0.5;
    if (dist(poseAt(hi).p, S) > R) return null;
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) / 2;
      if (dist(poseAt(mid).p, S) > R) lo = mid;
      else hi = mid;
    }
    const near = { near: poseAt(hi + 0.002) };
    let z = hi + 0.01;
    for (let i = 0; i < 8; i++) {
      const v = speedFor(z);
      if (v === null) return near;
      const needs = ((STROKE_TICKS + 1) * v) / hz;
      const wait = poseAt(z);
      const has = room(wait.p);
      if (needs <= has - 1e-6) {
        const step = v / hz;
        const let_: HandPose = { ...wait, p: tidy3(add(wait.p, scale(u, STROKE_TICKS * step))) };
        const gone: HandPose = { ...wait, p: tidy3(add(wait.p, scale(u, (STROKE_TICKS + 1) * step))) };
        return { wait, let: let_, gone };
      }
      z += needs - has + 0.004;
    }
    return near;
  };
  // A low wait over the roll held the solid wrist 52 mm up. As soon as it
  // cleared the roll it caught up at 49 mm/tick instead of the stroke's 33.
  // Clear the whole line before starting it, including the pile at its far end.
  const clearStackStroke = (world: Readonly<World>, hand: HandSide, shape: ThingShape, stroke: Stroke): Stroke => {
    const { wait, gone } = stroke;
    const grip = gripFor(hand, shape);
    const turn = qMul(wait.q, world.hands.more[hand].thingInHand?.q ?? grip.thingInHand.q);
    const supports = port.all(world).filter(t => t.where === "table" && t.id !== shape.id && (t.kind === "stack" || t.kind === "roll"));
    // The stack can lower onto the thumb as it crosses each support.
    // Measure its low seat, with room for rounding the wrist and turn.
    const offset = rot(wait.q, carriedAt(grip));
    const lift = (p: Vec3) => stackLift(add(p, offset), { shape, turn, supports });
    const along = (a: Vec3, b: Vec3) => {
      let high = 0;
      for (let i = 0; i <= STROKE_TICKS; i++) high = Math.max(high, lift(lerp3(a, b, i / STROKE_TICKS)));
      return high;
    };
    const end = Math.max(lift(stroke.let.p), lift(gone.p));
    const high = Math.max(along(wait.p, stroke.let.p), end);
    if (high <= 1e-6) return stroke;
    // Carrying the roll's height all the way to release shortens the
    // table's flight and advances the next bet. Keep the last held point
    // on its own support. Spend part of the four equal strides descending,
    // then open level. Recheck the shifted samples; if blocked, stay high.
    const up = (pose: HandPose, by: number, dz = 0): HandPose =>
      ({ ...pose, p: tidy3(add(pose.p, [0, by > 0 ? by + 1e-6 : 0, dz])) });
    const S = shoulderOf(hand, c);
    const run = STROKE_TICKS * STROKE_SET / hz;
    for (const finish of [end, high]) {
      const drop = high - finish;
      if (drop >= run) continue;
      const start = up(wait, high, Math.sqrt(run * run - drop * drop) - run);
      const last = up(stroke.let, finish), open = up(gone, finish);
      if (Math.max(dist(start.p, S), dist(last.p, S), dist(open.p, S)) > BOUND.reachM + BOUND.leanMostM - 1e-6) continue;
      if (along(start.p, last.p) <= 1e-6 && lift(open.p) <= 1e-6) return { wait: start, let: last, gone: open };
    }
    return stroke;
  };
  /**
   * AN EMPTY HAND KEEPS OFF WHAT STANDS (the lead's B1658, 4 a: "an empty hand on its way to rest or to a grip keeps
   * its solid 10 mm clear of every standing thing it does not reach for, or waits above it"). MEASURED before this,
   * hand.whole, tests/hands.keepoff.test.ts: the left hand laying a discard at (-0.07, 0.085) stood with its wrist
   * 27.5 mm from the ashtray's middle and 2.2 mm under its top (seeds 1987, 2, 5, 9), and moved the ashtray 21.6 mm
   * in the night of seed 2 and 129.8 mm in that of seed 5; laying a stack by his piles on seed 5 it stood 31.5 mm from
   * his roll's middle, 24.2 mm under its top. The hand comes at a place from its shoulder (poses.ts, reachTurn), and
   * a thing that stands on that line stands under the wrist.
   *
   * So the pose a thing is laid down with is turned about the thing's own place, the least of KEEP_OFF_TURNS_DEG to
   * either side at which the open hand's solid (the hands' own balls, system.ts: wrist, palm, finger ends,
   * knuckles, the watch's two) is KEEP_OFF_M clear of every thing on the table that is not flat: where it lets
   * go, where it has risen and where letGo takes it after; with the wrist bent no more than KEEP_OFF_BEND_DEG off
   * the forearm as the arm is solved, and no farther from the shoulder than the pose it had. Where no turn alone
   * does, the wrist is raised about the thing's place as well (the least of KEEP_OFF_TIPS_DEG, and with it the
   * least turn; no more than KEEP_OFF_FARTHER_M farther from the shoulder): MEASURED with the turn alone, the first
   * discard's hand at (-0.07, 0.085) stood with its wrist 27.5 mm from the ashtray's middle on 22 to 25 ticks of
   * a night, no turn clearing it. Where neither does, the pose stays. The thing lies turned as the hand is.
   * NOT MENDED HERE: a place that is itself inside a standing thing's outline. MEASURED, seeds 5 and 9: the
   * player's script gathers his stacks at (-0.1, 0.235) (player-script.ts, gather), 62 to 69 mm from the middle
   * of the ashtray, whose radius is 69 mm: the stack is laid on the ashtray's rim and no pose is clear there.
   */
  const KEEP_OFF_M = 0.01;
  const KEEP_OFF_TURNS_DEG = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60];
  const KEEP_OFF_BEND_DEG = 60;
  const KEEP_OFF_TIPS_DEG = [0, 5, 10, 15, 20, 25, 30];
  /** A pose with its wrist raised may stand this much farther from the shoulder than the pose it had, metres. */
  const KEEP_OFF_FARTHER_M = 0.02;
  /** The share of letGo's way back that is the rise alone: the hand comes away upward before it travels (the lead's B1692, 3). */
  const LET_GO_UP_SHARE = 0.55;
  const LET_GO_RISE: Vec3 = [0, 0.035, 0.03];
  const solidClear = (world: Readonly<World>, hand: HandSide, pose: Pose, but: string, pinch = 0, curl: FiveFingers = CURLS.open): number => {
    const points = handPoints(hand, pose, pinch, curl);
    const balls: { c: Vec3; r: number }[] = [
      { c: pose.p, r: HAND.wristRadius },
      { c: add(pose.p, rot(pose.q, HAND.palmCollider)), r: HAND.palmRadius },
      ...points.tips.map((c) => ({ c, r: HAND.tipRadius })),
      ...points.knuckles.map((c) => ({ c, r: HAND.knuckleRadius })),
      ...(hand === "left" ? HAND.watchColliders.map((w) => ({ c: add(pose.p, rot(pose.q, w.at)), r: w.r })) : []),
    ];
    let clear = Infinity;
    for (const o of port.all(world)) {
      if (o.flat || o.where !== "table" || o.id === but) continue;
      const top = o.p[1] + o.halfHeight;
      for (const b of balls) {
        const across = Math.max(0, Math.hypot(b.c[0] - o.p[0], b.c[2] - o.p[2]) - o.radius);
        clear = Math.min(clear, Math.hypot(across, Math.max(0, b.c[1] - top)) - b.r);
      }
    }
    return clear;
  };
  const keptOff = (world: Readonly<World>, hand: HandSide, shape: ThingShape, at: Vec3, pose: HandPose): HandPose => {
    // (the hand lets go closed and opens over LET_GO's first ticks: MEASURED with the open hand alone read, seeds 5
    // and 9, the left hand that had laid a stack at his bet's place stood, on the two ticks after the let-go, with
    // the end of finger 4 half curled 2.0 mm from the ashtray, the wrist 43.6 mm over its top)
    // First a pose clear closed, half open and open; where there is none, of the poses clear open the one that is
    // clearest closed and half open.
    const half = (to: HandPose): FiveFingers => to.curl.map((k, i) => (k + CURLS.open[i]!) / 2) as unknown as FiveFingers;
    const open = (to: HandPose): boolean =>
      solidClear(world, hand, to, shape.id) >= KEEP_OFF_M + 0.001 &&
      solidClear(world, hand, { p: add(to.p, [0, LET_GO_RISE[1], 0]), q: to.q }, shape.id) >= KEEP_OFF_M + 0.001 &&
      solidClear(world, hand, { p: add(to.p, LET_GO_RISE), q: to.q }, shape.id) >= KEEP_OFF_M + 0.001;
    const closing = (to: HandPose): number => Math.min(solidClear(world, hand, to, shape.id, to.pinch, to.curl), solidClear(world, hand, to, shape.id, to.pinch / 2, half(to)));
    let best: HandPose | null = null;
    let bestClear = -Infinity;
    if (open(pose)) {
      bestClear = closing(pose);
      if (bestClear >= KEEP_OFF_M + 0.001) return pose;
      best = pose;
    }
    const inHand = carriedAt(gripFor(hand, shape));
    const S = shoulderOf(hand, c);
    const bend = (to: HandPose): number => (Math.acos(Math.max(-1, Math.min(1, dot(rot(to.q, [0, 0, 1]), norm(sub(elbowFor(hand, { p: to.p, q: to.q }).elbow, to.p)))))) * 180) / Math.PI;
    // the wrist raised about the thing's place (KEEP_OFF_TIPS_DEG), then turned about it: the least tip first, and
    // with it the least turn
    for (const tip of KEEP_OFF_TIPS_DEG)
      for (const deg of tip === 0 ? KEEP_OFF_TURNS_DEG : [0, ...KEEP_OFF_TURNS_DEG])
        for (const way of deg === 0 ? [1] : [1, -1]) {
          const turned = qMul(qAxis([0, 1, 0], (way * deg * Math.PI) / 180), pose.q);
          const out = sub(wristFor(turned, inHand, at), at);
          const flat = Math.hypot(out[0], out[2]);
          const across: Vec3 = flat > 1e-6 ? [out[2] / flat, 0, -out[0] / flat] : [1, 0, 0];
          const q = tidyQ(tip === 0 ? turned : qMul(qAxis(across, (-tip * Math.PI) / 180), turned));
          const to: HandPose = { ...pose, q, p: tidy3(wristFor(q, inHand, at)) };
          if (!(dist(to.p, S) <= dist(pose.p, S) + (tip === 0 ? 1e-6 : KEEP_OFF_FARTHER_M) && bend(to) <= KEEP_OFF_BEND_DEG && open(to))) continue;
          const clear = closing(to);
          if (clear >= KEEP_OFF_M + 0.001) return to;
          if (clear > bestClear + 1e-9) {
            bestClear = clear;
            best = to;
          }
        }
    return best ?? pose;
  };
  /**
   * THE HAND THAT COMES FOR A STACK KEEPS OFF WHAT STANDS BESIDE IT (the lead's B1658, 4 a: "an empty hand on its
   * way ... to a grip keeps its solid 10 mm clear of every standing thing it does not reach for"). MEASURED before
   * this, hand.whole, seed 5, tests/hands.keepoff.test.ts: the left hand that came for a stack of the gathered
   * pile at (-0.090, 0.340) stood with its wrist at (-0.157, 0.447) and the end of its finger 3 inside his roll's
   * outline at (-0.172, 0.292), 9.4 mm inside it at the nearest, on 57 ticks of the night. A stack is round: the
   * grasp is turned about the stack's own middle, the least of KEEP_OFF_TURNS_DEG to either side at which the
   * open hand's solid is KEEP_OFF_M clear of every other thing that stands, with the wrist bent no more than
   * KEEP_OFF_BEND_DEG and no more than KEEP_OFF_FARTHER_M farther from the shoulder. Where no turn does, the
   * grasp stays. No draw from the stream.
   */
  const takenOff = (world: Readonly<World>, hand: HandSide, shape: ThingShape, pose: HandPose): HandPose => {
    // A side grip can miss the arm limit by a fraction of a millimetre at
    // the bottom of a vertical pickup. Turn round the glass, not through it.
    const over = dist(pose.p, shoulderOf(hand, c)) - BOUND.armM;
    if (shape.kind === "glass" && shape.where === "table" && over > 0 && over < 0.005 && rot(shape.q, [0, 1, 0])[1] > 0.999) {
      for (const angle of KEEP_OFF_TURNS_DEG) {
        const yaw = qAxis([0, 1, 0], (hand === "right" ? -1 : 1) * angle * Math.PI / 180);
        const turned = graspPose(hand, c, shape, tidyQ(qMul(yaw, pose.q)));
        if (dist(turned.p, shoulderOf(hand, c)) <= BOUND.armM - 0.001 &&
            solidClear(world, hand, turned, shape.id) >= KEEP_OFF_M &&
            solidClear(world, hand, turned, shape.id, 0, CURLS.fist) >= KEEP_OFF_M) return turned;
      }
    }
    // On the floor beside the chair the usual palm-down pinch can put the wrist below the
    // end of the arm even at full lean. Point the hand along the reach and stop the wrist
    // inside the two bones. The ordinary contact test still decides whether it can close.
    if (REACH.on && shape.where === "floor" && !shape.flat && shape.boxHalf) {
      const shoulder = shoulderOf(hand, c);
      const limit = BOUND.armM + REACH.leanMostM - 0.002;
      const grip = gripFor(hand, shape);
      if (grip.name === "pinch" && dist(pose.p, shoulder) > limit) {
        const offset = carriedAt(grip);
        // Start with the grip at the turn the thing already has. Roll about its long
        // edge only: tilting a long thing down drives one end through the floor.
        const square = qMul(shape.q, qConj(grip.thingInHand.q));
        const axis = rot(shape.q, shape.boxHalf[0] >= shape.boxHalf[2] ? [1, 0, 0] : [0, 0, 1]);
        const from = cross(axis, rot(square, offset));
        const aim = cross(axis, sub(shape.p, shoulder));
        const angle = Math.atan2(dot(axis, cross(from, aim)), dot(from, aim));
        const q = tidyQ(qMul(qAxis(axis, angle), square));
        const arm = sub(wristFor(q, offset, shape.p), shoulder);
        return { ...pose, q, p: tidy3(add(shoulder, scale(arm, limit / Math.max(limit, far(arm))))) };
      }
    }
    if (shape.kind !== "stack" || shape.where !== "table") return pose;
    const ok = (to: HandPose): boolean => solidClear(world, hand, to, shape.id) >= KEEP_OFF_M + 0.001;
    if (ok(pose)) return pose;
    const S = shoulderOf(hand, c);
    const bend = (to: HandPose): number => (Math.acos(Math.max(-1, Math.min(1, dot(rot(to.q, [0, 0, 1]), norm(sub(elbowFor(hand, { p: to.p, q: to.q }).elbow, to.p)))))) * 180) / Math.PI;
    for (const deg of KEEP_OFF_TURNS_DEG)
      for (const way of [1, -1]) {
        const turn = qAxis([0, 1, 0], (way * deg * Math.PI) / 180);
        const to: HandPose = { ...pose, q: tidyQ(qMul(turn, pose.q)), p: tidy3(add(shape.p, rot(turn, sub(pose.p, shape.p)))) };
        if (dist(to.p, S) <= dist(pose.p, S) + KEEP_OFF_FARTHER_M && bend(to) <= KEEP_OFF_BEND_DEG && ok(to)) return to;
      }
    return pose;
  };
  /** A thing laid down with a pose that keptOff may have turned: the reach keeps the time and the arc of the way to the pose not turned (`timed`: to the pose on the felt, for a stack laid on a pile). */
  const layDown = (world: Readonly<World>, hand: HandSide, shape: ThingShape, at: Vec3, pose: HandPose, timed: HandPose = pose): Phase[] => {
    const eyes = eyesFirst(hand, at);
    const way = reach(hand, s[hand].p, timed);
    const wait = pause(hand, stream.range(0.04, 0.1));
    const to = keptOff(world, hand, shape, at, pose);
    const gone = letGo(hand, to, shape);
    if (to !== timed) s.turned = { ...s.turned, [hand]: { at: tidy3(add(to.p, LET_GO_RISE)), was: add(timed.p, LET_GO_RISE) } };
    return [eyes, { ...way, to }, wait, ...gone];
  };
  // THE EMPTY HAND'S WAY TO REST OR TO A GRIP GOES OVER WHAT STANDS (the lead's B1658, 4: "an empty hand on its way to rest or
  // to a grip keeps its solid 10 mm clear of every standing thing it does not reach for, or waits above it").
  // MEASURED before this, hand.whole seed 5, tick 6593: the left hand on its way from a stack laid at his bet's
  // pile to the next stack of his piles (a take of stack.You.9) passed his roll (roll.You.0 at (-0.172, 0.292)) with the end of its thumb 8.8 mm from it, the wrist
  // 31.2 mm over its top, on one tick (15.8 and 13.8 mm on the ticks beside it). The way is read ahead tick by tick
  // as the phase will be played (the same ease, arc, bow and fingers): where the solid comes nearer than
  // KEEP_OFF_M + REST_OVER_MORE_M to a standing thing, the arc is raised by the least of REST_OVER_LIFTS_M that
  // clears it (`but`: the thing reached for). The way's ticks, its bow and its end are kept, and no number is drawn.
  const REST_OVER_LIFTS_M = [0.01, 0.02, 0.03, 0.045, 0.06, 0.08];
  /** The solid hand follows the asked one a little behind (system.ts): the way read ahead is kept this much clearer, metres. */
  const REST_OVER_MORE_M = 0.004;
  const overWhatStands = (world: Readonly<World>, hand: HandSide, ph: Phase, but = ""): Phase =>
    clearReach(world, hand, ph, but) ?? ph;
  const clearReach = (world: Readonly<World>, hand: HandSide, ph: Phase, but: string): Phase | null => {
    const to = ph.to;
    if (!to || s[hand].holds !== null) return ph;
    const from = s[hand];
    const least = (lift: number): number => {
      let clear = Infinity;
      for (let i = 1; i <= ph.ticks; i++) {
        const u = clamp01(i / ph.ticks);
        const e = easeOf(ph.ease, u);
        const arc = Math.sin(Math.PI * e);
        const f = easeBoth(clamp01(u * 1.5));
        const at: Pose = { p: add(lerp3(from.p, to.p, e), add([0, lift * arc, 0], scale(ph.bow ?? [0, 0, 0], arc))), q: qSlerp(from.q, to.q, e) };
        clear = Math.min(clear, solidClear(world, hand, at, but, lerp(from.pinch, to.pinch, f), from.curl.map((v, k) => lerp(v, to.curl[k]!, f)) as unknown as FiveFingers));
      }
      return clear;
    };
    const lift = ph.lift ?? 0;
    if (least(lift) >= KEEP_OFF_M + REST_OVER_MORE_M) return ph;
    for (const more of REST_OVER_LIFTS_M) if (least(lift + more) >= KEEP_OFF_M + REST_OVER_MORE_M) return { ...ph, lift: lift + more };
    return null;
  };
  // B9858: the middle of a developed print can put the wrist straight through
  // the player's drink. Use a free edge of the same sheet instead. Test the
  // real approach, not just the final wrist. Keep the reach's original time,
  // bow and random draws, including the following reach (s.turned in take).
  const printReach = (world: Readonly<World>, hand: HandSide, shape: ThingShape, way: Phase): Phase => {
    const pose = way.to, half = shape.flatHalf;
    if (!pose || !half || shape.where !== "table" || s[hand].holds !== null) return way;
    const tilt = shape.q[0] ** 2 + shape.q[2] ** 2;
    if (Math.min(tilt, 1 - tilt) > 1e-6) return way;
    const grip = gripFor(hand, shape), closed = closedFor(grip);
    const clear = (at: HandPose) => [0, 0.25, 0.5, 0.75, 1].every(k =>
      solidClear(world, hand, at, shape.id, lerp(at.pinch, closed.pinch, k),
        at.curl.map((v, i) => lerp(v, closed.curl[i]!, k)) as FiveFingers) >= KEEP_OFF_M + REST_OVER_MORE_M);
    if (clear(pose)) return way;
    const papers = port.all(world).filter(o => o.kind === "print");
    const free = (p: ThingShape) => (p.owner === "You" || p.owner == null) &&
      world.things.list.some(t => t.id === p.id && t.asleep && !t.data.path && t.heldBy === null);
    if (!free(shape)) return way;
    const pinch = pinchPointLocal(hand), shoulder = shoulderOf(hand, c);
    const limit = Math.min(dist(pose.p, shoulder) + KEEP_OFF_FARTHER_M, BOUND.armM + REACH.leanMostM);
    const offset = carriedAt(grip);
    // Inside each edge, never extend a grip through a sheet above it.
    for (const side of [1, -1]) for (const along of [0, 0.2, -0.2]) {
      for (const [x, z] of [[along, side * 0.85], [side * 0.85, along]] as const) {
        const point = add(add(shape.p, rot(shape.q, [x * half[0], 0, z * half[1]])), [0, 0.014, 0]);
        if (exposedPrint(shape, papers, point, [0, -1, 0], free).id !== shape.id) continue;
        for (const deg of [0, ...KEEP_OFF_TURNS_DEG]) for (const sign of deg ? [1, -1] : [1]) {
          const yaw = qMul(qAxis([0, 1, 0], sign * deg * Math.PI / 180), pose.q);
          const out = scale(rot(yaw, offset), -1);
          for (const tip of KEEP_OFF_TIPS_DEG) {
            const q = tidyQ(qMul(qAxis([out[2], 0, -out[0]], -tip * Math.PI / 180), yaw));
            const p = tidy3(wristFor(q, pinch, point));
            if (dist(p, shoulder) > limit) continue;
            const bend = dot(rot(q, [0, 0, 1]), norm(sub(elbowFor(hand, { p, q }).elbow, p)));
            if (bend < Math.cos(KEEP_OFF_BEND_DEG * Math.PI / 180)) continue;
            const to = { ...pose, p, q };
            if (!clear(to)) continue;
            const path = clearReach(world, hand, { ...way, to }, shape.id);
            if (path) return path;
          }
        }
      }
    }
    return way;
  };
  // UP FIRST, THEN BACK (the lead's B1692, 3, Dec 6, 2026: "the put comes away upward before it travels"). MEASURED
  // before this: the hand that had let go rose 0.035 m and went back 0.03 m in one line, both at once. The line's
  // own ticks are kept, shared between the rise and the way back, so no tick of the night moves.
  // THE FINGERS OPEN FROM WHERE THE GRIP HAD THEM (`held`, a thing laid down). While a thing is held the hand shows
  // the grip's own fingers (system.ts), whatever the source sends closed; let go, it shows the source's. MEASURED
  // before this, hand.whole seeds 1987, 2, 5 and 9, the first discard's put: the left hand held the card with the
  // last three fingers at 0.30, stood at 0.82 on the one tick it let go, then 0.50 and 0.18: closed on nothing for
  // one tick, the end of finger 2 9.8 mm from the ashtray on that tick (tests/hands.keepoff.test.ts, bar 10 mm).
  const letGo = (hand: HandSide, pose: HandPose, held?: ThingShape): Phase[] => {
    const whole = ticks(stream.range(0.16, 0.24));
    const up = Math.max(1, Math.min(whole - 1, Math.round(whole * LET_GO_UP_SHARE)));
    const grip = held && held.kind !== "fan" ? gripFor(hand, held) : null;
    return [
      { hand, ticks: ticks(0.1), to: { ...pose, pinch: 0, curl: CURLS.open }, holds: null, ease: "both", ...(grip ? { fingers: { pinch: grip.pinch, curl: grip.curl } } : {}) },
      { hand, ticks: up, to: { ...pose, pinch: 0, curl: CURLS.open, p: add(pose.p, [0, LET_GO_RISE[1], 0]) }, ease: "both", lift: 0.006 },
      { hand, ticks: whole - up, to: { ...pose, pinch: 0, curl: CURLS.open, p: add(pose.p, LET_GO_RISE) }, ease: "both", lift: 0.006 },
    ];
  };

  /** The place a hand names for the thing it lets go THIS tick (a phase's `names`); null on every other tick. Not in the saved state: it is one tick's. */
  let named: { hand: HandSide; at: [number, number] } | null = null;
  const roundTick = (ph: Phase, at = s.phaseTick) => Math.min(at, ph.ticks - at);
  const drinkAt = (ph: Phase, drink: NonNullable<Phase["drink"]>, at = s.phaseTick) => {
    const { returning, look, travel } = drink;
    if (returning) {
      const way = clamp01((ph.ticks - at) / (ph.ticks - returning.since));
      const share = easeBoth(way);
      return { way, shoulder: share * returning.shoulder, eyes: share * returning.eyes };
    }
    const t = roundTick(ph, at);
    const way = clamp01((t - look) / travel);
    return { way, shoulder: easeBoth(way), eyes: easeBoth(clamp01(t / look)) };
  };
  const stepOnce = (world: Readonly<World>) => {
    named = null;
    stream.load(s.stream);
    while (s.phases.length === 0 && s.step < steps.length) {
      s.phases = expand(steps[s.step++], world);
      s.phaseTick = 0;
      s.from = null;
    }
    const ph = s.phases[0];
    if (ph) {
      const h = s[ph.hand];
      if (s.phaseTick === 0) {
        if (ph.fingers) {
          h.pinch = ph.fingers.pinch;
          h.curl = ph.fingers.curl;
        }
        s.from = { p: h.p, q: h.q, pinch: h.pinch, curl: h.curl };
        if (ph.holds !== undefined) h.holds = ph.holds;
        if (ph.names) named = { hand: ph.hand, at: ph.names };
        if (ph.gaze) s.gazeTo = ph.gaze;
      }
      s.phaseTick++;
      let to = ph.to, way = clamp01(s.phaseTick / ph.ticks);
      if (ph.drink) {
        const { look, travel, turn, peak } = ph.drink;
        const shape = ph.drink.returning ? null : settledDrink(world, ph.hand);
        if (!shape && !ph.drink.returning) {
          // Return from the actual last pose, not the far end of the toast.
          // Ease the wrist and shoulder along the same chord: a hand frozen
          // over the pot would stretch the arm as the player sat back.
          const since = s.phaseTick - 1;
          const { shoulder, eyes } = drinkAt(ph, ph.drink, since);
          ph.drink.returning = { since, shoulder, eyes };
          ph.ticks = since + Math.max(look, travel);
          h.holds = null;
          ph.to = to = { p: h.p, q: h.q, pinch: 0, curl: CURLS.open };
          ph.lift = 0;
          if (s.from) s.from = { ...s.from, pinch: 0, curl: CURLS.open };
        } else if (shape && peak !== undefined) {
          // The table alone decides if liquid flows from the moving lip.
          const tip = Math.min(peak, Math.max(0, roundTick(ph) - look - travel) * USE.radPerSecond / hz);
          to = mouthPose(ph.hand, c, shape, { p: headAt, q: turn }, tip, true);
        }
        way = drinkAt(ph, ph.drink).way;
      }
      if (to && s.from) {
        const e = easeOf(ph.ease, way);
        const arc = Math.sin(Math.PI * e);
        h.p = tidy3(add(lerp3(s.from.p, to.p, e), add([0, (ph.lift ?? 0) * arc, 0], scale(ph.bow ?? [0, 0, 0], arc))));
        h.q = tidyQ(qSlerp(s.from.q, to.q, e));
        // the fingers lead: they are where they are going by two thirds of the way
        const f = easeBoth(clamp01(way * 1.5));
        h.pinch = tidy(lerp(s.from.pinch, to.pinch, f));
        h.curl = s.from.curl.map((v, i) => tidy(lerp(v, to.curl[i], f))) as FiveFingers;
      }
      if (s.phaseTick >= ph.ticks) {
        s.phases = s.phases.slice(1);
        s.phaseTick = 0;
        s.from = null;
      }
    }
    // the eyes: they go to what the hand is about to do, quickly at first
    s.gaze = tidy3(lerp3(s.gaze, s.gazeTo, 0.16));
    // the lean (../reach.ts, on its flag): the head follows the shoulder of the hand that is farther out, REACH.leanMostM
    // at the most. No draw from the stream.
    if (REACH.on && ph?.drink) {
      // This phase already provides a complete, reversible torso path.
      s.lean = undefined;
    } else if (REACH.on) {
      const needs = (["left", "right"] as const).map((side) => leanFor(shoulderOf(side, c), s[side].p));
      let to = far(needs[0]!) >= far(needs[1]!) ? needs[0]! : needs[1]!;
      if (far(to) > REACH.leanMostM) to = scale(to, REACH.leanMostM / far(to));
      let lean = lerp3(s.lean ?? [0, 0, 0], to, REACH.headFollow);
      // THE BODY GOES WITH THE ARM (the lead's B8425; MEASURED before this, hand.whole seed 1987: the head, a share
      // of the way each tick, was behind a quick hand, and the wrist stood 0.6526 and 0.6565 m from the shoulder
      // under the head, 74 ticks past the arm's 0.56): a wrist farther than REACH.stretchM from the shoulder under
      // the head draws the body with it on that tick (../reach.ts, shoulderPull: the drawing's own rule, here in
      // the head the script gives, as a body in a headset gives it), REACH.leanMostM at the most.
      for (let pass = 0; pass < 2; pass++) {
        const pulls = (["left", "right"] as const).map((side) => shoulderPull(add(shoulderOf(side, c), lean), s[side].p));
        const pull = far(pulls[0]!) >= far(pulls[1]!) ? pulls[0]! : pulls[1]!;
        if (!(far(pull) > 0)) break;
        lean = add(lean, pull);
      }
      if (far(lean) > REACH.leanMostM) lean = scale(lean, REACH.leanMostM / far(lean));
      s.lean = tidy3(lean);
    }
    s.stream = stream.save();
  };
  const far = (v: Vec3) => Math.hypot(v[0], v[1], v[2]);
  const cardLean = () => {
    const ph = s.phases[0];
    return !REACH.on && ph?.cardLean ? lerp(ph.cardLean[0], ph.cardLean[1], easeOf(ph.ease, s.phaseTick / ph.ticks)) : 0;
  };
  /** Where the head is: over the seat, and leaned after a reach (on the flag of ../reach.ts). */
  const headNow = (): Vec3 => {
    if (REACH.on && s.lean) return add(headAt, s.lean);
    const forward = cardLean();
    return forward ? add(headAt, [0, 0, -forward]) : headAt;
  };
  /**
   * Where a hand's wrist is given: a hand held up goes with the body that leans for the other hand's reach
   * (../reach.ts, rideShare); a hand on the table, and the hand that reaches, stay where the script has them.
   */
  const wristNow = (side: HandSide): Vec3 => {
    const h = s[side];
    if (!REACH.on || !s.lean) return h.p;
    const own = Math.max(0, 1 - far(leanFor(shoulderOf(side, c), h.p)) / 0.05);
    const share = rideShare(h.p[1] - feltY) * own;
    return share > 0 ? tidy3(add(h.p, scale(s.lean, share))) : h.p;
  };

  const input = (side: HandSide, back: number, follow: boolean): HandInput => {
    const h = s[side];
    const wrist: Pose = { p: wristNow(side), q: h.q };
    if (back) wrist.p = add(wrist.p, [0, 0, back]);
    const out: HandInput = { tracked: true, wrist, pinch: h.pinch, curl: h.curl, joints: jointsOf(side, wrist, h.pinch, h.curl) };
    if (!options.fingersOnly) out.holds = h.holds;
    if (named && named.hand === side) out.sentTo = [named.at[0], named.at[1]];
    // Move the shoulders on this tick only, never a global body flag.
    return follow || cardLean() ? bodied(out) : out;
  };
  const headTurn = (): Quat => qFacing(norm(sub(s.gaze, headNow())), [0, -1, 0.0001]);

  return {
    name: "scripted",
    skipped,
    at(tick: number, world: Readonly<World>): Inputs {
      // stepped once per tick, in order; asking again for the same tick gives the same answer
      if (Number.isFinite(tick) && tick >= 0 && tick <= 1e9) {
        const targetTick = Math.floor(tick);
        while (s.tick < targetTick) {
          s.tick++;
          stepOnce(world);
        }
      }
      // the head looks along its own -z with its -y down: the same frame as a hand's wrist
      const ph = s.phases[0], seated = ph?.seated, drink = ph?.drink;
      const share = seated ? easeBoth(clamp01(roundTick(ph) / seated.travel)) : 0;
      const back = seated ? seated.back * share : 0;
      const motion = drink && drinkAt(ph, drink);
      const lean = drink && motion ? scale(drink.lean, motion.shoulder) : null;
      const p = lean ? add(headAt, lean) : back ? add(headNow(), [0, 0, back]) : headNow();
      const q = drink && motion ? qSlerp(headTurn(), drink.turn, motion.eyes)
        : seated?.turn ? qSlerp(headTurn(), seated.turn, share) : headTurn();
      const follow = back > 0 || (lean !== null && far(lean) > 0);
      return { tick: Math.max(0, s.tick), head: { p, q: tidyQ(q) }, hands: { left: input("left", back, follow), right: input("right", back, follow) }, presses: [] };
    },
    add(more) {
      steps.push(...more);
    },
    idle: () => s.phases.length === 0 && s.step >= steps.length,
    holding: (side) => s[side].holds,
    doing: () => (s.phases.length > 0 && s.step > 0 && s.step <= steps.length ? { do: steps[s.step - 1].do, hand: s.phases[0].hand } : null),
    save: () => JSON.parse(JSON.stringify({ s, steps })),
    load(state) {
      const loaded = JSON.parse(JSON.stringify(state)) as { s: State; steps: ScriptStep[] };
      s = loaded.s;
      steps.length = 0;
      steps.push(...loaded.steps);
    },
  };
};

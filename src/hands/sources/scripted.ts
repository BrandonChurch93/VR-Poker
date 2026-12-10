// Scripted hands: a script of what to do, turned into poses tick by tick by hands.motion.
// The eyes go first; a reach is an arc that speeds up and slows before the thing; the fingers open
// on the way; there is a small hold before the grab and a small settle after it; no two reaches
// are alike (the seeded stream "hands.motion"); nothing moves in a straight line or at a constant
// speed. The source is stepped once per tick, in order; its whole state is plain data (save, load).
import type { ShowcaseConfig } from "../../core/config";
import type { Random, StreamState } from "../../core/random";
import type { FiveFingers, HandInput, HandSide, Inputs, InputSource, Pose, Quat, Vec3, World } from "../../core/world";
import { bareSpotNear } from "../bare";
import { cameraWrapFor, gripFor, lensAcross } from "../grips";
import { add, clamp01, cross, dist, dot, lerp, lerp3, norm, qAxis, qConj, qMul, qSlerp, rot, scale, sub, tidy, tidy3, tidyQ } from "../math";
import { CURLS, carryPose, closedFor, graspPose, knockPose, lookPose, lowestBelowWrist, pressPose, pullPose, reachTurn, restPose, showPose, watchPose, wristFor, type HandPose } from "../poses";
import type { TablePort, ThingShape } from "../port";
import { BOUND, REACH, leanFor, rideShare } from "../reach";
import { HAND, handPoints, jointsOf, qFacing } from "../skeleton";
import { elbowFor, shoulderOf } from "../sleeve";

/** One line of a script. Places on the table are [x, z] in room metres. */
export type ScriptStep =
  | { do: "wait"; seconds: number }
  /** Reach for a thing and take it. */
  | { do: "take"; hand: HandSide; thing: string }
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
  /** Raise or lower the watch (left wrist); press one of its items with the right index for some seconds. */
  | { do: "watch"; up: boolean }
  | { do: "press"; item: "watch" | "seat" | "leave"; seconds: number }
  /**
   * Work what the hand holds by the fist: the index closes on it for some seconds and opens again; the hold stays.
   * `lens`: first the thing is brought to the camera's own pose (LENS, below), its lens toward that man's head, at
   * a place where what it makes falls on clear felt; `keep`: a place [x, z] that fall is kept clear of as well
   * (where the thing will be set down).
   */
  | { do: "work"; hand: HandSide; seconds: number; lens?: "Donnie" | "Vince" | "Sal"; keep?: [number, number] };

/**
 * THE CAMERA'S OWN POSE AND ITS PRESS (the lead's B5234 (5), B5312, B5320 (6), B5342; the bars (C1) to (C13) of
 * pipeline/look/bench/hands_tools/camera_script/BARS.md).
 * The table makes a print on the tick after a snap, level, off the end of the camera's longest side that is nearer
 * the player, 5 mm clear of it, at the camera's height, and lets it go with no speed (src/scenes/table/bought.ts,
 * MADE.besideM; kinds.ts: the camera 120 by 95 by 134 mm, a print 88 by 107 mm). `printOffM`, `printHalfM`: those
 * numbers as the script reckons with them; a row of tests/hands.camera-press.test.ts holds them to the table's.
 * The script alone chooses where the camera is at the press (form (a) of (C6)): of the places tried, one where the
 * print's outline, taken as a circle, falls `clearM` clear of every thing, of the player's line, of the felt's rim
 * and of the other hand where it rests, with the wrist no farther than the arm's reach less `reachSpareM` and bent
 * no more than `bendMostDeg`; of those, the one with the most room round the print.
 * THE HOLDING HAND'S OWN REST PLACE IS NOT COUNTED. MEASURED before this was written (night.later, seeds 1987, 2, 5
 * and 9, places 5 mm apart): the room round the print's circle is 7.5 to 8.8 mm at the most, with the print's middle
 * at (0.151, 0.408 to 0.412), between the house card's circle and the felt's rim; with the right hand's rest place
 * counted as well no place has room (the most -8.2 to -7.7 mm). So the print comes to lie where the right hand
 * rests. Said to the lead with the numbers; nothing of the table's is moved for it (B1829).
 * The lens: its heading is the man's head; its pitch is half the pitch to his head, so that the lens' miss and the
 * camera's lean off upright are the same, each half that pitch ((C4): 10 degrees for each).
 */
export const LENS = {
  printOffM: 0.134 / 2 + 0.107 / 2 + 0.005,
  printHalfM: Math.hypot(0.088, 0.107) / 2,
  clearM: 0.004,
  /** Heights of the camera's middle over the felt, the span of z and of x, and the step between places, metres. */
  heightsM: [0.39, 0.36, 0.33, 0.3, 0.27, 0.24] as readonly number[],
  z: [0.2, 0.6] as readonly [number, number],
  x: [-0.4, 0.4] as readonly [number, number],
  stepM: 0.005,
  reachSpareM: 0.01,
  bendMostDeg: 60,
  /** The most the pitch to the man's head may be, degrees (half of it is the lens' miss and the camera's lean). */
  pitchMostDeg: 16,
  /** The index as the press closes it (the shop hears a closing at 0.7), the seconds it takes to close and to open, and the seconds the hand holds still before it. */
  closed: 0.85,
  closeSeconds: 0.12,
  stillSeconds: 0.25,
} as const;
/** The lines that take a camera with one hand, lift it with its lens toward a man, press once, and set it down where it stood. */
export const cameraLines = (hand: HandSide, thing: string, stood: [number, number], man: "Donnie" | "Vince" | "Sal", seconds = 0.2): ScriptStep[] => [
  { do: "take", hand, thing },
  { do: "work", hand, seconds, lens: man, keep: stood },
  { do: "wait", seconds: 0.4 },
  { do: "put", hand, at: stood },
  { do: "rest", hand },
];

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
  /** The turn in which a camera stood when the wrap took it (the take, below): the put stands it again so ((C9), B5496 (4)). */
  stood?: Partial<Record<HandSide, Quat>>;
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
  /**
   * THE GRIP A SCRIPT'S HAND HAS OF A THING: the camera's wrap in the right hand (the lead's B5463 (3), B5496;
   * ../grips.ts, CAMERA_WRAP), and every other thing's own grip. `closedBy`: the fingers closed on it; the wrap's
   * are its own curls, reckoned against the camera's own shape.
   */
  const gripBy = (hand: HandSide, shape: ThingShape) => cameraWrapFor(hand, shape) ?? gripFor(hand, shape);
  const closedBy = (hand: HandSide, shape: ThingShape): { pinch: number; curl: FiveFingers } => {
    const wrap = cameraWrapFor(hand, shape);
    return wrap ? { pinch: wrap.pinch, curl: wrap.curl } : closedFor(gripFor(hand, shape));
  };

  /** Turns one line into phases. Reads the world for where things are at this moment. */
  const expand = (step: ScriptStep, world: Readonly<World>): Phase[] => {
    switch (step.do) {
      case "wait":
        return [pause("right", step.seconds)];
      case "take": {
        const shape = port.shape(world, step.thing);
        if (!shape) return skip(step);
        // THE WAY IN TO A CAMERA'S WRAP (the lead's B5496 (1), (2): "slide to its right end, fingers forward, close,
        // lift, aim"). The wrist is seated where the wrap has the camera as it stands, so that nothing turns in the
        // hand ((W1)): the open hand, its fingers forward, comes to a place straight over that seat, WRAP_IN.overM
        // clear of the camera's top, comes straight down on to the camera's right end, closes, and lifts it
        // straight up. NOT a slide from beside the end: the table pushes what an empty hand moves toward, low over
        // the felt (src/scenes/table/queries.ts, pushWith). MEASURED, seed 1987, with the hand slid on from 50 mm
        // off the end: the camera pushed 28.1 mm along the slide before the hand had it, and not taken. Straight
        // down there is no push, as in a take from over. The phases and the stream's draws are those of a take
        // from over. The turn it stood in is kept for the put.
        const wrap = shape.where === "table" ? cameraWrapFor(step.hand, shape) : null;
        if (wrap) {
          const q = tidyQ(qMul(shape.q, qConj(wrap.thingInHand.q)));
          const seat: HandPose = { p: tidy3(wristFor(q, wrap.thingInHand.p, shape.p)), q, pinch: 0, curl: CURLS.open };
          s.stood = { ...s.stood, [step.hand]: tidyQ(shape.q) };
          const high = Math.max(0, shape.p[1] + shape.halfHeight + WRAP_IN.overM + lowestBelowWrist(step.hand, q, 0, CURLS.open) - seat.p[1]);
          const phases = take(step.hand, shape, seat, [0, high, 0]);
          if (phases[1]) phases[1] = overWhatStands(world, step.hand, phases[1], shape.id);
          return phases;
        }
        const pose = graspPose(step.hand, c, shape);
        const phases = take(step.hand, shape, pose, fromOver(step.hand, shape), takenOff(world, step.hand, shape, pose));
        // (phases[1] is the reach to the grip: see overWhatStands)
        if (phases[1]) phases[1] = overWhatStands(world, step.hand, phases[1], shape.id);
        return phases;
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
        // (a camera the wrap holds is stood again in the turn it stood in: the wrist follows from the wrap)
        const wrap = cameraWrapFor(step.hand, shape);
        const stoodQ = wrap ? s.stood?.[step.hand] : undefined;
        const wq = wrap && stoodQ ? tidyQ(qMul(stoodQ, qConj(wrap.thingInHand.q))) : null;
        const pose: HandPose = wrap && wq ? { p: tidy3(wristFor(wq, wrap.thingInHand.p, at)), q: wq, ...closedBy(step.hand, shape) } : carryPose(step.hand, c, shape, at, up ? "up" : "down");
        const sent = strokeTo(world, step.hand, shape, at, up ? "up" : "down", pose);
        if (sent && "near" in sent) return [eyesFirst(step.hand, at), reach(step.hand, s[step.hand].p, sent.near), pause(step.hand, stream.range(0.04, 0.1)), ...letGo(step.hand, sent.near)];
        if (sent)
          return [
            eyesFirst(step.hand, at),
            reach(step.hand, s[step.hand].p, sent.wait),
            pause(step.hand, stream.range(0.04, 0.1)),
            { hand: step.hand, ticks: STROKE_TICKS, to: sent.let, ease: "even" },
            { hand: step.hand, ticks: 1, to: sent.gone, ease: "even", holds: null, ...(port.letGoTakesPlace === true ? { names: [at[0], at[2]] as [number, number] } : {}) },
            ...letGo(step.hand, sent.gone),
          ];
        // A STACK LAID ON A PILE IS LAID AT THE PILE'S TOP. MEASURED before this, hand.whole, seed 5, on a merge with
        // the table's 2380c62a: the third stack of the pile he gathers at (-0.090, 0.340) was let go with the hand
        // at the height of a stack laid on the felt, 12 mm into the two under it, lay at (-0.090, 0.755, 0.340) on
        // tick 6412 and was at (-0.113, 0.755, 0.349) five ticks later, 24.6 mm off, the hand not having moved; the
        // hand that came for it then stood with a finger's end 9.4 mm inside his roll's outline. The reach keeps
        // the time of the way to the pose on the felt (layDown), so no line of the night moves for it.
        const top = shape.kind === "stack" ? Math.max(feltY, ...port.all(world).filter((o) => o.kind === "stack" && o.where === "table" && o.id !== shape.id && Math.hypot(o.p[0] - at[0], o.p[2] - at[2]) < o.radius).map((o) => o.p[1] + o.halfHeight)) : feltY;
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
        const grip = gripBy(step.hand, shape);
        const wind: HandPose = { p: wristFor(q, grip.thingInHand.p, [letAt[0] - dir[0] * swing, feltY + height + 0.03, letAt[2] - dir[2] * swing]), q, ...closedBy(step.hand, shape) };
        const out: HandPose = { ...wind, p: wristFor(q, grip.thingInHand.p, [letAt[0], feltY + height, letAt[2]]) };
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
        const pose: HandPose = { ...showPose(step.hand, c, gripBy(step.hand, shape)), ...(cameraWrapFor(step.hand, shape) ? closedBy(step.hand, shape) : {}) };
        return [eyesFirst(step.hand, [0, feltY + 0.4, -0.85]), reach(step.hand, s[step.hand].p, pose, { ticks: ticks(stream.range(0.45, 0.6)), lift: 0.015 }), pause(step.hand, step.seconds)];
      }
      case "work": {
        const shape = heldShape(world, step.hand);
        if (!shape) return skip(step);
        const grip = gripBy(step.hand, shape);
        if (grip.name !== "fist") return skip(step);
        const fist = closedBy(step.hand, shape);
        const out: Phase[] = [];
        let at: Pose = { p: s[step.hand].p, q: s[step.hand].q };
        if (step.lens) {
          const found = lensPose(world, step.hand, shape, step.lens, step.keep);
          if (!found) return skip(step);
          at = found.wrist;
          out.push(eyesFirst(step.hand, found.head), reach(step.hand, s[step.hand].p, { ...at, ...fist }, { ticks: ticks(stream.range(0.45, 0.6)), lift: 0.015 }), pause(step.hand, LENS.stillSeconds));
        }
        out.push(
          { hand: step.hand, to: { ...at, pinch: LENS.closed, curl: fist.curl }, ticks: ticks(LENS.closeSeconds), ease: "both" },
          pause(step.hand, step.seconds),
          { hand: step.hand, to: { ...at, pinch: fist.pinch, curl: fist.curl }, ticks: ticks(LENS.closeSeconds), ease: "both" },
        );
        return out;
      }
      case "rest": {
        const pose = restPose(step.hand, c);
        return [overWhatStands(world, step.hand, reach(step.hand, s[step.hand].p, pose, { gaze: [0, feltY, 0] }))];
      }
      case "watch": {
        const pose = step.up ? watchPose(c, headAt) : restPose("left", c);
        return [eyesFirst("left", step.up ? pose.p : [0, feltY, 0]), reach("left", s.left.p, pose)];
      }
      case "press": {
        const wrist: Pose = { p: s.left.p, q: s.left.q };
        const ready = pressPose(c, wrist, step.item, 0.05, true);
        const over = pressPose(c, wrist, step.item, 0.05);
        const on = pressPose(c, wrist, step.item, 0);
        return [
          eyesFirst("right", on.p),
          reach("right", s.right.p, ready),
          reach("right", ready.p, over),
          { hand: "right", to: on, ticks: ticks(stream.range(0.16, 0.22)), ease: "both", lift: 0.003 },
          pause("right", step.seconds),
          { hand: "right", to: over, ticks: ticks(stream.range(0.16, 0.22)), ease: "both", lift: 0.003 },
          reach("right", over.p, ready),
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
  /** The way in to the camera's wrap: how far clear of the camera's top the open hand's lowest point comes over it before it comes down, metres. */
  const WRAP_IN = { overM: 0.03 };
  const fromOver = (hand: HandSide, shape: ThingShape): Vec3 | undefined =>
    !shape.flat && shape.kind !== "roll" && shape.kind !== "keys" && gripFor(hand, shape).name === "fist" ? [0, 2 * shape.halfHeight + TAKE_OVER_CLEAR_M, 0] : undefined;
  /**
   * Where the wrist stands for the camera's own pose (LENS, above): the held thing as it lies in the hand this tick,
   * turned as the hand turns a camera (grips.ts, lensAcross), its lens toward the man's head. Null: no place of
   * those tried holds every rule. Draws no number.
   */
  const lensPose = (world: Readonly<World>, hand: HandSide, shape: ThingShape, man: "Donnie" | "Vince" | "Sal", keep?: [number, number]): { wrist: Pose; head: Vec3 } | null => {
    const layout = port.layout(world);
    const head = (world.men?.[man]?.headDrawn?.p ?? layout.menEyes[man]) as Vec3;
    const now = world.hands[hand].wrist;
    // (the wrap has the lens along the fingers and turns nothing in the hand; the other hand turns it across, as it did)
    const inHandQ = cameraWrapFor(hand, shape) ? qMul(qConj(now.q as Quat), shape.q) : lensAcross(qMul(qConj(now.q as Quat), shape.q)).q;
    const inHandP = rot(qConj(now.q as Quat), sub(shape.p, now.p as Vec3));
    const roundOf = (t: ThingShape) => (t.flatHalf ? Math.hypot(t.flatHalf[0], t.flatHalf[1]) : t.flat ? Math.hypot(t.radius, t.halfLength ?? t.radius) : t.radius);
    const rounds: { x: number; z: number; r: number }[] = port
      .all(world)
      .filter((t) => t.id !== shape.id)
      .map((t) => ({ x: t.p[0], z: t.p[2], r: roundOf(t) }));
    if (keep) rounds.push({ x: keep[0], z: keep[1], r: roundOf(shape) });
    // the other hand where it rests, and its arm as far as the elbow: the points of the hand, and three along the forearm
    for (const side of ["left", "right"] as const) {
      if (side === hand) continue;
      const rest = restPose(side, c);
      const pts = handPoints(side, rest, rest.pinch, rest.curl);
      const elbow = elbowFor(side, rest, c).elbow;
      for (const pt of [rest.p, ...pts.tips, ...pts.knuckles, lerp3(rest.p, elbow, 1 / 3), lerp3(rest.p, elbow, 2 / 3), elbow]) rounds.push({ x: pt[0], z: pt[2], r: HAND.tipRadius });
    }
    const feltRadius = layout.feltRadius ?? layout.tableRadius;
    const shoulder = shoulderOf(hand, c);
    let best: { wrist: Pose; room: number; bend: number } | null = null;
    const n = (lo: number, hi: number) => Math.round((hi - lo) / LENS.stepM);
    for (const h of LENS.heightsM)
      for (let iz = 0; iz <= n(LENS.z[0], LENS.z[1]); iz++)
        for (let ix = 0; ix <= n(LENS.x[0], LENS.x[1]); ix++) {
          const at: Vec3 = [LENS.x[0] + ix * LENS.stepM, layout.feltY + h, LENS.z[0] + iz * LENS.stepM];
          const to = sub(head, at);
          const level = Math.hypot(to[0], to[2]);
          if (level < 1e-6) continue;
          const pitch = Math.atan2(to[1], level);
          if (Math.abs(pitch) > (LENS.pitchMostDeg * Math.PI) / 180) continue;
          // where the print is made: off the camera's end nearer the player, level
          let off: Vec3 = [to[0] / level, 0, to[2] / level];
          if (off[2] < 0) off = [-off[0], 0, -off[2]];
          const px = at[0] + off[0] * LENS.printOffM;
          const pz = at[2] + off[2] * LENS.printOffM;
          const fromMiddle = Math.hypot(px, pz);
          let room = Math.min(feltRadius - fromMiddle, fromMiddle - layout.lineRadius, (pz - Math.abs(px)) * Math.SQRT1_2);
          for (const r of rounds) room = Math.min(room, Math.hypot(r.x - px, r.z - pz) - r.r);
          room -= LENS.printHalfM;
          if (room < LENS.clearM || (best && room <= best.room)) continue;
          const q = qMul(qAxis([0, 1, 0], Math.atan2(to[0], to[2])), qAxis([1, 0, 0], -pitch / 2));
          const wq = qMul(q, qConj(inHandQ));
          const wrist: Pose = { p: sub(at, rot(wq, inHandP)), q: wq };
          if (dist(wrist.p, shoulder) > REACH.stretchM - LENS.reachSpareM) continue;
          const elbow = elbowFor(hand, wrist, c).elbow;
          const bend = (Math.acos(Math.max(-1, Math.min(1, dot(rot(wq, [0, 0, 1]), norm(sub(elbow, wrist.p)))))) * 180) / Math.PI;
          if (bend > LENS.bendMostDeg) continue;
          best = { wrist: { p: tidy3(wrist.p), q: tidyQ(wrist.q) }, room, bend };
        }
    return best ? { wrist: best.wrist, head } : null;
  };
  const skip = (step: ScriptStep): Phase[] => {
    skipped.push(`${s.tick}: ${JSON.stringify(step)}`);
    return [];
  };
  /** A take. `turned`: the pose takenOff turned the grasp to; the reach keeps the time and the arc of the way to the pose not turned. */
  const take = (hand: HandSide, shape: ThingShape, asked: HandPose, from?: Vec3, turned?: HandPose): Phase[] => {
    const pose = turned ?? asked;
    const over: HandPose | null = from ? { ...pose, p: add(pose.p, from) } : null;
    const closed = closedBy(hand, shape);
    const settle = stream.range(0.004, 0.008);
    const up: Vec3 = [0, 1, 0];
    const out: Phase[] = [
      eyesFirst(hand, shape.p),
      ...(over ? [reach(hand, s[hand].p, over), reach(hand, over.p, pose, { lift: 0.002, bow: [0, 0, 0] })] : [{ ...reach(hand, s[hand].p, asked), to: pose }]),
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
  const strokeTo = (world: Readonly<World>, hand: HandSide, shape: ThingShape, at: Vec3, palm: "down" | "up", pose: HandPose): { wait: HandPose; let: HandPose; gone: HandPose } | { near: HandPose } | null => {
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
    const inHand = gripBy(hand, shape).thingInHand.p;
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
  const overWhatStands = (world: Readonly<World>, hand: HandSide, ph: Phase, but = ""): Phase => {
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
    return ph;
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
    const grip = held && held.kind !== "fan" ? gripBy(hand, held) : null;
    return [
      { hand, ticks: ticks(0.1), to: { ...pose, pinch: 0, curl: CURLS.open }, holds: null, ease: "both", ...(grip ? { fingers: { pinch: grip.pinch, curl: grip.curl } } : {}) },
      { hand, ticks: up, to: { ...pose, pinch: 0, curl: CURLS.open, p: add(pose.p, [0, LET_GO_RISE[1], 0]) }, ease: "both", lift: 0.006 },
      { hand, ticks: whole - up, to: { ...pose, pinch: 0, curl: CURLS.open, p: add(pose.p, LET_GO_RISE) }, ease: "both", lift: 0.006 },
    ];
  };

  /** The place a hand names for the thing it lets go THIS tick (a phase's `names`); null on every other tick. Not in the saved state: it is one tick's. */
  let named: { hand: HandSide; at: [number, number] } | null = null;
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
      const u = clamp01(s.phaseTick / ph.ticks);
      if (ph.to && s.from) {
        const e = easeOf(ph.ease, u);
        const arc = Math.sin(Math.PI * e);
        h.p = tidy3(add(lerp3(s.from.p, ph.to.p, e), add([0, (ph.lift ?? 0) * arc, 0], scale(ph.bow ?? [0, 0, 0], arc))));
        h.q = tidyQ(qSlerp(s.from.q, ph.to.q, e));
        // the fingers lead: they are where they are going by two thirds of the way
        const f = easeBoth(clamp01(u * 1.5));
        h.pinch = tidy(lerp(s.from.pinch, ph.to.pinch, f));
        h.curl = s.from.curl.map((v, i) => tidy(lerp(v, ph.to!.curl[i], f))) as FiveFingers;
      }
      if (u >= 1) {
        s.phases = s.phases.slice(1);
        s.phaseTick = 0;
        s.from = null;
      }
    }
    // the eyes: they go to what the hand is about to do, quickly at first
    s.gaze = tidy3(lerp3(s.gaze, s.gazeTo, 0.16));
    // the lean (../reach.ts, on its flag): the head follows the shoulder of the hand that is farther out, REACH.leanMostM
    // at the most. No draw from the stream.
    if (REACH.on) {
      const needs = (["left", "right"] as const).map((side) => leanFor(shoulderOf(side, c), s[side].p));
      let to = far(needs[0]!) >= far(needs[1]!) ? needs[0]! : needs[1]!;
      if (far(to) > REACH.leanMostM) to = scale(to, REACH.leanMostM / far(to));
      s.lean = tidy3(lerp3(s.lean ?? [0, 0, 0], to, REACH.headFollow));
    }
    s.stream = stream.save();
  };
  const far = (v: Vec3) => Math.hypot(v[0], v[1], v[2]);
  /** Where the head is: over the seat, and leaned after a reach (on the flag of ../reach.ts). */
  const headNow = (): Vec3 => (REACH.on && s.lean ? add(headAt, s.lean) : headAt);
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

  const input = (side: HandSide): HandInput => {
    const h = s[side];
    const wrist: Pose = { p: wristNow(side), q: h.q };
    const out: HandInput = { tracked: true, wrist, pinch: h.pinch, curl: h.curl, joints: jointsOf(side, wrist, h.pinch, h.curl) };
    if (!options.fingersOnly) {
      out.holds = h.holds;
      // a script names this hold (HandInput.byScript): no other source says so
      if (typeof h.holds === "string") out.byScript = true;
    }
    if (named && named.hand === side) out.sentTo = [named.at[0], named.at[1]];
    return out;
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
      const q = headTurn();
      return { tick: Math.max(0, s.tick), head: { p: headNow(), q: tidyQ(q) }, hands: { left: input("left"), right: input("right") }, presses: [] };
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

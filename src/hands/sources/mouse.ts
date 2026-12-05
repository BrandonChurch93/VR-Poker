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
import { standIn } from "../../core/parts";
import type { FiveFingers, HandInput, HandSide, Inputs, InputSource, Pose, Quat, Vec3, World } from "../../core/world";
import { bareSpotNear } from "../bare";
import { gripFor } from "../grips";
import keys from "../mouse-keys.json";
import { add, clamp, clamp01, cross, dist, dot, len, lerp, lerp3, norm, qAxis, qConj, qMul, qSlerp, rot, scale, sub, tidy, tidy3, tidyQ } from "../math";
import { CURLS, carryPose, closedFor, graspPose, knockPose, lookPose, pressPose, reachTurn, restPose, showPose, watchPose, wristFor, type HandPose } from "../poses";
import type { TablePort, ThingShape } from "../port";
import { jointsOf, pinchPointLocal, qFacing } from "../skeleton";
import { handsTuning as T } from "../tuning";

export const mouseKeys = keys;
/**
 * How far outside a card of the lying row a press still takes the row, metres. 1 cm: a little more than the
 * 5.5 mm by which the point the hand closes on (the port's fan shape) lies in front of the cards' near edge,
 * so a press on that point takes the row as it always did, and far less than the 3 cm at which it must not.
 */
export const ROW_RIM_M = 0.01;
export type MouseDo = "switch" | "knock" | "turn" | "lift" | "lower" | "watch" | "help" | "seat" | "leave";
export type MouseEvent =
  /** The pointer, -1 to 1 across the picture and -1 (bottom) to 1 (top). */
  | { type: "move"; x: number; y: number }
  | { type: "down" }
  | { type: "up" }
  | { type: "wheel"; dy: number; shift?: boolean }
  /** `focused`: a control of the page (a button, a link, a field) has the keyboard's focus; the key is the page's then. */
  | { type: "key"; code: string; down: boolean; focused?: boolean };

/**
 * Whether the mouse hands take a key going down: only a key of mouse-keys.json, only while the player is
 * seated (world.ui.screen), and never while a control of the page has the focus (Tab moves the focus and
 * Space presses the focused control there). The page asks this before it stops the key's own doing.
 */
export const mouseTakesKey = (world: Readonly<World>, code: string, focused: boolean): boolean =>
  !focused && world.ui.screen === "seated" && keys.keys.some((k) => k.codes.includes(code));

interface Phase {
  to?: HandPose;
  ticks: number;
  holds?: string | null;
  ease?: "in" | "out" | "both";
  lift?: number;
  /** What the hand is doing once this phase is over. */
  then?: Mode;
}
type Mode = "free" | "reach" | "carry" | "latched" | "watch" | "press";
/** The four turns of a held thing: face down, facing you, facing the men, face up. */
export const TURNS = ["down", "you", "men", "up"] as const;
interface Hand extends HandPose {
  holds: string | null;
  mode: Mode;
  line: Phase[];
  lineTick: number;
  from: HandPose | null;
  /** Where a latched hand stays. */
  stay: HandPose | null;
  lift: number;
  turn: number;
  /** The button came up while the hand was still taking the thing. */
  upWaiting: boolean;
}
interface State {
  tick: number;
  active: HandSide;
  x: number;
  y: number;
  button: boolean;
  looking: boolean;
  yaw: number;
  pitch: number;
  watchUp: boolean;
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

const doOf = (code: string): MouseDo | null => (keys.keys.find((k) => k.codes.includes(code))?.do as MouseDo | undefined) ?? null;
const easeBoth = (u: number) => u * u * u * (u * (u * 6 - 15) + 10);
const easeOf = (kind: Phase["ease"], u: number) => (kind === "in" ? u * u : kind === "out" ? 1 - (1 - u) * (1 - u) : easeBoth(u));
const other = (side: HandSide): HandSide => (side === "left" ? "right" : "left");

export const mouseHands = (c: ShowcaseConfig, port: TablePort, options: MouseOptions = {}): MouseHands => {
  standIn("hands.mouse-hands");
  const hz = c.clock.tickHz;
  const ticks = (seconds: number) => Math.max(1, Math.round(seconds * hz));
  const feltY = c.seat.tableHeightM;
  const headAt: Vec3 = [0, c.seat.eyeHeightM, c.seat.tableDiameterM / 2 + 0.3];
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
  const hand = (side: HandSide): Hand => ({ ...restPose(side, c), holds: null, mode: "free", line: [], lineTick: 0, from: null, stay: null, lift: 0, turn: 0, upWaiting: false });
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
  let s: State = { tick: -1, active: "right", x: 0, y: -0.2, button: false, looking: false, yaw: 0, pitch: startPitch, watchUp: false, left: hand("left"), right: hand("right") };

  // ---- the eyes: looking at the middle of the table, turned by a drag on empty space ----
  const camera = () => {
    const yawed = rot(qAxis([0, 1, 0], s.yaw), toTable);
    const right = norm(cross(yawed, [0, 1, 0]));
    const forward = rot(qAxis(right, s.pitch), yawed);
    return { forward, right, up: cross(right, forward) };
  };
  const ray = (): Vec3 => {
    const cam = camera();
    return norm(add(cam.forward, add(scale(cam.right, s.x * tanHalf * aspect), scale(cam.up, s.y * tanHalf))));
  };
  const screenOf = (point: Vec3): [number, number] | null => {
    if (!point || !Number.isFinite(point[0]) || !Number.isFinite(point[1]) || !Number.isFinite(point[2])) return null;
    const cam = camera();
    const d = sub(point, headAt);
    const z = dot(d, cam.forward);
    if (!Number.isFinite(z) || z <= 1e-6) return null;
    return [dot(d, cam.right) / z / (tanHalf * aspect), dot(d, cam.up) / z / tanHalf];
  };
  /** Where the pointer meets the felt (kept on the table and on the player's reach). */
  const aim = (): Vec3 => {
    const d = ray();
    const t = d[1] < -1e-6 ? (feltY - headAt[1]) / d[1] : 3;
    const p = add(headAt, scale(d, Math.min(t, 3)));
    const r = Math.hypot(p[0], p[2]);
    const max = c.seat.tableDiameterM / 2 - 0.03;
    const k = r > max ? max / r : 1;
    return [p[0] * k, feltY, Math.min(p[2] * k, 0.56)];
  };
  /** The thing the pointer is on, nearest the eyes first. */
  const pointed = (world: Readonly<World>, side: HandSide): ThingShape | null => {
    const d = ray();
    const cards = port.playerCards(world);
    let best: { shape: ThingShape; t: number; off: number } | null = null;
    for (const shape of port.all(world)) {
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
          const t = dot(sub(lying.p, headAt), normal) / fall;
          if (t <= 0) continue;
          const on = rot(qConj(lying.q), sub(add(headAt, scale(d, t)), lying.p));
          if (Math.abs(on[0]) > lying.radius + ROW_RIM_M || Math.abs(on[2]) > lying.halfLength! + ROW_RIM_M) continue;
          const off = Math.hypot(on[0], on[2]);
          if (!best || off < best.off - 1e-9) best = { shape, t, off };
        }
        continue;
      }
      const card = cards.find((k) => k.id === shape.id);
      const held = world.hands.left.holds === shape.id ? "left" : world.hands.right.holds === shape.id ? "right" : null;
      if (held !== null) continue;
      // a card still in a fan is taken only out of a fan the other hand holds
      if (card?.inFan && card.heldBy !== other(side)) continue;
      const to = sub(shape.p, headAt);
      const t = dot(to, d);
      if (t <= 0) continue;
      const off = len(sub(to, scale(d, t)));
      if (off > Math.max(shape.radius, 0.025)) continue;
      // the one the pointer is most squarely on (the cards of a fan overlap); then the nearer one
      if (!best || off < best.off - 1e-9 || (Math.abs(off - best.off) <= 1e-9 && (t < best.t - 1e-9 || (Math.abs(t - best.t) <= 1e-9 && shape.id < best.shape.id)))) best = { shape, t, off };
    }
    return best ? best.shape : null;
  };

  // ---- what each hand aims for when no line is being played ----
  const held = (world: Readonly<World>, h: Hand): ThingShape | null => (h.holds ? port.shape(world, h.holds) : null);
  const carry = (world: Readonly<World>, side: HandSide, h: Hand, onFelt = false): HandPose | null => {
    const shape = held(world, h);
    if (!shape) return null;
    const grip = gripFor(side, shape);
    const turn = onFelt ? (TURNS[h.turn] === "up" ? "up" : "down") : TURNS[h.turn];
    if (turn === "you") return lookPose(side, c, grip, headAt);
    if (turn === "men") return showPose(side, c, grip);
    const a = aim();
    const y = feltY + shape.halfHeight + (onFelt ? (turn === "up" ? 0.03 : 0.002) : 0.03 + h.lift + (turn === "up" ? 0.03 : 0));
    return carryPose(side, c, shape, [a[0], y, a[2]], turn);
  };
  const hover = (side: HandSide): HandPose => {
    const a = aim();
    const q = reachTurn(side, c, a);
    return { p: wristFor(q, pinchPointLocal(side), [a[0], a[1] + 0.08, a[2]]), q, pinch: 0, curl: CURLS.rest };
  };
  const target = (world: Readonly<World>, side: HandSide): HandPose => {
    const h = s[side];
    if (h.mode === "watch") return watchPose(c, headAt);
    if (h.mode === "latched" || h.mode === "press") return h.stay ?? h;
    if (h.mode === "carry") return carry(world, side, h) ?? hover(side);
    if (side === s.active && !s.looking) return hover(side);
    return restPose(side, c);
  };
  const reachTicks = (from: Vec3, to: Vec3) => Math.max(ticks(0.2), ticks(dist(from, to) * c.hands.motion.reachSecondsPerMetre[0]));
  const play = (h: Hand, line: Phase[]) => {
    h.line = line;
    h.lineTick = 0;
    h.from = null;
  };

  // ---- what the events do ----
  const grab = (world: Readonly<World>, side: HandSide, shape: ThingShape) => {
    const h = s[side];
    const grip = gripFor(side, shape);
    const closed = closedFor(grip);
    const inFan = port.playerCards(world).find((k) => k.id === shape.id)?.inFan === true;
    let pose = graspPose(side, c, shape);
    let over: HandPose | null = null;
    if (inFan) {
      // out of a held fan: from over it, on the card's far edge, the palm to its face
      const face = rot(shape.q, [0, 1, 0]);
      const edge = add(shape.p, rot(shape.q, [0, 0, -(shape.radius + 0.018)]));
      const q = qFacing(norm(sub(shape.p, edge)), face);
      pose = { p: wristFor(q, grip.thingInHand.p, edge), q, pinch: 0, curl: CURLS.open };
      over = { ...pose, p: add(pose.p, scale(norm(sub(edge, shape.p)), 0.13)) };
    }
    h.lift = 0;
    h.turn = 0;
    h.upWaiting = false;
    h.mode = "reach";
    play(h, [
      ...(over ? [{ to: over, ticks: reachTicks(h.p, over.p), lift: 0.03 }, { to: pose, ticks: ticks(0.25) }] : [{ to: pose, ticks: reachTicks(h.p, pose.p), lift: 0.03 }]),
      { ticks: ticks(c.hands.motion.holdBeforeGrabSeconds[0]) },
      { to: { ...pose, ...closed }, ticks: ticks(0.1), holds: shape.id },
      { ticks: ticks(c.hands.checks.blendInSeconds * (shape.flat ? 2 : 1)) },
      ...(over ? [{ to: { ...over, ...closed }, ticks: ticks(0.25), then: "carry" as Mode }] : [{ to: { ...pose, ...closed, p: add(pose.p, [0, 0.012, 0]) }, ticks: ticks(0.1), then: "carry" as Mode }]),
    ]);
  };
  const release = (world: Readonly<World>, side: HandSide) => {
    const h = s[side];
    if (h.holds === null) return;
    const speed = len(world.hands.more[side].v);
    const open: HandPose = { p: h.p, q: h.q, pinch: 0, curl: CURLS.open };
    if (speed >= T.putDownMetresPerSecond) {
      // thrown: let go now, the hand's own speed carries the thing
      // (no line is played: the hand goes on moving after the mouse, as a throwing hand follows through)
      h.holds = null;
      h.mode = "free";
      h.pinch = 0;
      h.curl = CURLS.open;
      return;
    }
    const down = carry(world, side, h, true) ?? open;
    h.mode = "reach";
    play(h, [
      { to: down, ticks: Math.max(ticks(0.15), reachTicks(h.p, down.p)) },
      { ticks: ticks(0.05) },
      { to: { ...down, pinch: 0, curl: CURLS.open }, ticks: ticks(0.1), holds: null },
      { to: { ...down, pinch: 0, curl: CURLS.open, p: add(down.p, [0, 0.04, 0.03]) }, ticks: ticks(0.2), lift: 0.006, then: "free" },
    ]);
  };
  const knock = (world: Readonly<World>, side: HandSide) => {
    const h = s[side];
    const a = side === s.active ? aim() : ([side === "left" ? -0.12 : 0.22, feltY, 0.36] as Vec3);
    // Keep the knock on the player's side of the felt (z > 0) and inside the felt radius
    // (clear of the raised rail), even when the mouse pointer is aimed across the table.
    const feltR = port.layout(world).feltRadius ?? c.seat.tableDiameterM / 2;
    const z = clamp(a[2], 0.1, 0.44);
    const maxR = Math.max(0.12, feltR - 0.05);
    const maxX = Math.sqrt(Math.max(0, maxR * maxR - z * z));
    const aimed: Vec3 = [clamp(a[0], -maxX, maxX), feltY, z];
    // on bare felt: a strike that lands on his cards or his glass is no knock, so the fist goes to the bare spot nearest the aim
    const at = bareSpotNear(port, world, side, c, aimed, (p) => p[2] >= 0.1 && p[2] <= 0.44 && Math.hypot(p[0], p[2]) <= maxR);
    const over = knockPose(side, c, at, 0.06);
    const into = knockPose(side, c, at, -0.006);
    play(h, [
      { to: over, ticks: reachTicks(h.p, over.p), lift: 0.02 },
      { ticks: ticks(0.05) },
      { to: into, ticks: ticks(0.08), ease: "in" },
      { to: over, ticks: ticks(0.16), ease: "out", lift: 0.004 },
    ]);
  };
  const press = (item: "watch" | "seat" | "leave", stays: boolean) => {
    const h = s.right;
    const wrist: Pose = { p: s.left.p, q: s.left.q };
    const ready = pressPose(c, wrist, item, 0.05, true);
    const over = pressPose(c, wrist, item, 0.05);
    const on = pressPose(c, wrist, item, 0);
    const to: Phase[] = [
      { to: ready, ticks: reachTicks(h.p, ready.p), lift: 0.03 },
      { to: over, ticks: reachTicks(ready.p, over.p) },
      { to: on, ticks: ticks(0.18), lift: 0.003, then: stays ? "press" : undefined },
    ];
    h.stay = on;
    h.mode = "reach";
    play(h, stays ? to : [...to, { ticks: ticks(0.2) }, ...away(item)]);
  };
  const away = (item: "watch" | "seat" | "leave"): Phase[] => {
    const wrist: Pose = { p: s.left.p, q: s.left.q };
    const ready = pressPose(c, wrist, item, 0.05, true);
    const over = pressPose(c, wrist, item, 0.05);
    return [
      { to: over, ticks: ticks(0.18), lift: 0.003 },
      { to: ready, ticks: reachTicks(over.p, ready.p), then: "free" },
    ];
  };

  const take = (world: Readonly<World>, event: MouseEvent) => {
    const side = s.active;
    const h = s[side];
    if (event.type === "move") {
      if (!Number.isFinite(event.x) || !Number.isFinite(event.y)) return;
      if (s.looking) {
        s.yaw = clamp(s.yaw - (event.x - s.x) * ((N.lookYawDegrees * Math.PI) / 180), (-N.lookYawDegrees * Math.PI) / 180, (N.lookYawDegrees * Math.PI) / 180);
        s.pitch = clamp(s.pitch + (event.y - s.y) * ((N.lookPitchDegrees * Math.PI) / 180), (-N.lookPitchDegrees * Math.PI) / 180, (N.lookPitchDegrees * Math.PI) / 180);
      }
      s.x = clamp(event.x, -1, 1);
      s.y = clamp(event.y, -1, 1);
    } else if (event.type === "down") {
      s.button = true;
      // a hand that is only coming away from a put-down may be sent again at once (a fumble taken back)
      const comingAway = h.holds === null && !s.watchUp && h.line.length > 0 && h.line.every((p, i) => p.holds === undefined || (i === 0 && h.lineTick > 0 && p.holds === null));
      if (h.mode === "watch" || h.mode === "press" || (h.line.length > 0 && !comingAway)) return;
      if (h.holds !== null) {
        h.mode = "carry"; // a latched hand follows the mouse again
        return;
      }
      const shape = pointed(world, side);
      if (shape) grab(world, side, shape);
      else s.looking = true;
    } else if (event.type === "up") {
      s.button = false;
      s.looking = false;
      if (h.mode === "carry") release(world, side);
      else if (h.mode === "reach" && h.line.some((p) => p.then === "carry")) {
        if (h.holds === null) {
          // let go of the button before the hand had it: the reach is called off
          play(h, []);
          h.mode = "free";
        } else h.upWaiting = true;
      }
    } else if (event.type === "wheel") {
      if (!Number.isFinite(event.dy)) return;
      const notches = -event.dy / N.wheelUnitsPerNotch;
      if (event.shift) turn(side, notches >= 0 ? 1 : -1);
      else lift(side, notches * N.wheelMetresPerNotch);
    } else if (event.type === "key") {
      const what = doOf(event.code);
      if (what === null) return;
      if (!event.down) {
        if ((what === "seat" || what === "leave") && (s.right.mode === "press" || (s.right.mode === "reach" && s.right.stay !== null && s.right.line.some((p) => p.then === "press")))) {
          const rest = s.right.mode === "press" ? [] : s.right.line.map((p) => ({ ...p, then: undefined }));
          s.right.mode = "reach";
          s.right.stay = null;
          play(s.right, [...rest, ...away(what)]);
        }
        return;
      }
      if (!mouseTakesKey(world, event.code, event.focused === true)) return;
      if (what === "switch") {
        if (s.watchUp) return; // the left hand is showing the watch
        if (h.holds !== null && h.line.length === 0) {
          h.stay = { p: h.p, q: h.q, pinch: h.pinch, curl: h.curl };
          h.mode = "latched";
        }
        s.active = other(side);
      } else if (what === "knock") {
        const free = h.holds === null && h.mode === "free" && h.line.length === 0 ? side : s[other(side)].holds === null && s[other(side)].mode === "free" && s[other(side)].line.length === 0 ? other(side) : null;
        if (free) knock(world, free);
      } else if (what === "turn") turn(side, 1);
      else if (what === "lift") lift(side, N.wheelMetresPerNotch);
      else if (what === "lower") lift(side, -N.wheelMetresPerNotch);
      else if (what === "watch") {
        if (s.watchUp) {
          if (s.right.mode !== "free" || s.right.line.length > 0) return;
          s.watchUp = false;
          s.left.mode = "free";
        } else if (s.left.holds === null && s.left.line.length === 0 && s.right.line.length === 0 && s.right.holds === null) {
          s.watchUp = true;
          s.left.mode = "watch";
          s.active = "right";
        }
      } else if (s.watchUp && s.right.mode === "free" && s.right.line.length === 0 && dist(s.left.p, watchPose(c, headAt).p) < 0.004) {
        press(what === "help" ? "watch" : what, what !== "help");
      }
    }
  };
  const turn = (side: HandSide, by: number) => {
    const h = s[side];
    if (h.holds !== null) h.turn = (h.turn + by + TURNS.length) % TURNS.length;
  };
  const lift = (side: HandSide, by: number) => {
    const h = s[side];
    if (h.holds !== null) h.lift = clamp(h.lift + by, 0, N.liftMaxM);
  };

  // ---- one tick ----
  const move = (world: Readonly<World>, side: HandSide) => {
    const h = s[side];
    const ph = h.line[0];
    if (ph) {
      if (h.lineTick === 0) {
        h.from = { p: h.p, q: h.q, pinch: h.pinch, curl: h.curl };
        if (ph.holds !== undefined) h.holds = ph.holds;
      }
      h.lineTick++;
      const u = clamp01(h.lineTick / ph.ticks);
      if (ph.to && h.from) {
        const e = easeOf(ph.ease, u);
        h.p = tidy3(add(lerp3(h.from.p, ph.to.p, e), [0, (ph.lift ?? 0) * Math.sin(Math.PI * e), 0]));
        h.q = tidyQ(qSlerp(h.from.q, ph.to.q, e));
        const f = easeBoth(clamp01(u * 1.5));
        h.pinch = tidy(lerp(h.from.pinch, ph.to.pinch, f));
        h.curl = h.from.curl.map((v, i) => tidy(lerp(v, ph.to!.curl[i], f))) as FiveFingers;
      }
      if (u >= 1) {
        h.line = h.line.slice(1);
        h.lineTick = 0;
        h.from = null;
        if (ph.then) h.mode = ph.then;
        if (ph.then === "carry" && h.upWaiting) {
          h.upWaiting = false;
          release(world, side);
        }
      }
      return;
    }
    if (h.mode === "reach") h.mode = "free";
    // follow the aim: a first-order lag with a top speed, so a hand never jumps
    const to = target(world, side);
    const o = s[other(side)];
    let goal = to.p;
    // keep the wrists apart: the hand the mouse moves goes round the other one
    const apart = 0.2;
    if (h.mode !== "watch" && h.mode !== "latched" && h.mode !== "press" && dist(goal, o.p) < apart) {
      const away = sub(goal, o.p);
      const dir = len(away) > 1e-6 ? norm([away[0], Math.max(away[1], 0) + 0.02, away[2]]) : ([0, 1, 0] as Vec3);
      goal = add(o.p, scale(dir, apart));
    }
    const step = scale(sub(goal, h.p), 0.22);
    const top = 2.2 / hz;
    const far = len(step);
    let next = add(h.p, far > top ? scale(step, top / far) : step);
    if (h.mode !== "watch" && h.mode !== "latched" && h.mode !== "press" && dist(next, o.p) < apart) {
      // on its way past the other hand: over it, never through it
      const out = sub(next, o.p);
      next = add(o.p, scale(norm([out[0], Math.abs(out[1]) + 0.03, out[2]]), apart));
    }
    h.p = tidy3(next);
    h.q = tidyQ(qSlerp(h.q, to.q, 0.22));
    h.pinch = tidy(lerp(h.pinch, to.pinch, 0.3));
    h.curl = h.curl.map((v, i) => tidy(lerp(v, to.curl[i], 0.3))) as FiveFingers;
  };
  /** Releases a stale mouse hold or reach when the table/engine reclaimed or cleared the prop (e.g. hand_ended -> next deal). */
  const clearStaleHold = (world: Readonly<World>, side: HandSide) => {
    const h = s[side];
    if (h.holds !== null) {
      const gone = !port.shape(world, h.holds);
      const dropped = h.line.length === 0 && (h.mode === "carry" || h.mode === "latched") && world.hands[side].holds !== h.holds;
      if (gone || dropped) {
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
        h.mode = "free";
        h.upWaiting = false;
        play(h, []);
      }
    }
  };
  const stepOnce = (world: Readonly<World>) => {
    clearStaleHold(world, "left");
    clearStaleHold(world, "right");
    while (queue.length > 0 && queue[0].tick <= s.tick) take(world, queue.shift()!.event);
    move(world, "left");
    move(world, "right");
  };
  const input = (side: HandSide): HandInput => {
    const h = s[side];
    const wrist: Pose = { p: h.p, q: h.q };
    return { tracked: true, wrist, pinch: h.pinch, curl: h.curl, joints: jointsOf(side, wrist, h.pinch, h.curl), holds: h.holds };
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
        while (s.tick < targetTick) {
          s.tick++;
          stepOnce(world);
        }
      }
      return { tick: Math.max(0, s.tick), head: { p: headAt, q: tidyQ(headTurn()) }, hands: { left: input("left"), right: input("right") }, presses: [] };
    },
    save: () => JSON.parse(JSON.stringify({ s, queue })),
    load(state: unknown) {
      const copy = JSON.parse(JSON.stringify(state)) as { s: State; queue: typeof queue };
      s = copy.s;
      queue.length = 0;
      queue.push(...copy.queue);
    },
  };
};

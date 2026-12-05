// A measure, not a test: over a grid of knock spots in the player's two resting boxes, with the table as picture T
// sets it, how often a fist brought down on the felt takes a thing instead of knocking.
//   npx tsx pipeline/look/bench/hands_tools/knock_grid.ts [--out file.json] [--step 0.02]
// The hand starts at rest, is carried over real ticks at a player's speed (hands.motion.reachSecondsPerMetre, its
// middle; eased at both ends, on a low arc) to 6 cm over the spot, and strikes 1 cm into the felt in 5 ticks
// (0.84 m/s at 60 ticks a second), as tests/hands.twohand.test.ts does. Four ways of making the fist:
//   longBefore  the fist is made at the rest place and kept half a second, then carried to the spot
//   before  the fist is made at the rest place and carried to the spot at once
//   at      the open hand is carried to the spot and the fist is made over it, then it strikes
//   during  the open hand is carried to the spot and the fingers close as it comes down
//
// And the knock MOVE (ruling B360, point 3): in each run the move reader is in the engine and the `{ do: "knock" }`
// moves on world.hands.moves are counted (the move the game reads as a check, or at the draw as keeping all five;
// not the sound). Besides the fist's knocks and the takes on purpose:
//   taps    an open hand brought down on each spot, fingertips first, at the knock's own speed, and lifted again
//   cards   an open hand's fingertips brought down on each of his five cards where they lie, then lifted (touch) or
//           slid past the line and lifted (slide); down at the knock's own speed (fast) or eased (slow)
//   stacks  the top stack of each of his two piles taken in the three ways, carried past the line, set down, let go
import { writeFileSync } from "node:fs";
import { config } from "../../../../src/core/config";
import { createEngine } from "../../../../src/core/engine";
import { stillInputs, type FiveFingers, type HandInput, type HandSide, type Inputs, type InputSource, type Pose, type Vec3, type World } from "../../../../src/core/world";
import { gripFor } from "../../../../src/hands/grips";
import { CURLS, closedFor, graspPose, knockPose, reachTurn, restPose, type HandPose } from "../../../../src/hands/poses";
import { qAxis, qMul, rot, toRoom } from "../../../../src/hands/math";
import { movesSystem } from "../../../../src/hands/moves";
import { HAND, handPoints, palmPointLocal, pinchPointLocal } from "../../../../src/hands/skeleton";
import { handsSystem, moreOf } from "../../../../src/hands/system";
import { tablePort } from "../../../../src/hands/table-port";
import { handsTuning as T } from "../../../../src/hands/tuning";
import { system as tableSystem } from "../../../../src/scenes/table";
import { LINE, TABLE } from "../../../../src/scenes/table/layout";
import { setPictureT } from "../../../../src/scenes/table/setup";

const arg = (name: string, d: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : d;
};
const STEP = Number(arg("step", "0.02"));
const OUT = arg("out", "");
const BOX = { x: [0.07, 0.21], z: [0.3, 0.6] };
const HEAD: Pose = { p: [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3], q: [0, 0, 0, 1] };
const HZ = config.clock.tickHz;
const SECONDS_PER_METRE = (config.hands.motion.reachSecondsPerMetre[0] + config.hands.motion.reachSecondsPerMetre[1]) / 2;
const CLOSE_TICKS = 6;
const STRIKE_TICKS = 5;
const HOVER = 0.06;
const INTO = -0.01;
type Way = "longBefore" | "before" | "at" | "during";
const WAYS: Way[] = ["longBefore", "before", "at", "during"];
const KEPT_TICKS = 30;
// --twoTables 1 leaves the table set twice, as tests/hands.twohand.test.ts and tests/hands.fuzz.test.ts had it
const TWO_TABLES = arg("twoTables", "0") === "1";
type TakeWay = "stopThenClose" | "closeArriving" | "closeAsItLands" | "fastThenClose";
const TAKE_WAYS: TakeWay[] = ["stopThenClose", "closeArriving", "closeAsItLands", "fastThenClose"];
const TAKE_FROM = 0.14;
// --oneTake right,0.17,0.34,stopThenClose  follows a single take tick by tick
const ONE_TAKE = arg("oneTake", "");

const toInput = (hp: HandPose): HandInput => ({ tracked: true, wrist: { p: [hp.p[0], hp.p[1], hp.p[2]], q: [hp.q[0], hp.q[1], hp.q[2], hp.q[3]] }, pinch: hp.pinch, curl: [...hp.curl] as FiveFingers, joints: null });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const curlMix = (a: FiveFingers, b: FiveFingers, t: number) => a.map((c, i) => lerp(c, b[i], t)) as FiveFingers;
const smooth = (t: number) => t * t * (3 - 2 * t);
const nlerpQ = (a: Pose["q"], b: Pose["q"], t: number): Pose["q"] => {
  const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
  const q = [lerp(a[0], s * b[0], t), lerp(a[1], s * b[1], t), lerp(a[2], s * b[2], t), lerp(a[3], s * b[3], t)];
  const n = Math.hypot(q[0], q[1], q[2], q[3]);
  return [q[0] / n, q[1] / n, q[2] / n, q[3] / n];
};

/**
 * Picture T on a table set once. The table's own system sets the table when the engine is made, and setPictureT sets
 * one more on top of it (274 things, 201 names: two of each placed thing in one place, which push each other apart
 * when a hand comes by). The list is emptied first so there is one of each.
 */
const setOneTable = (world: World): void => {
  if (!TWO_TABLES) {
    world.things.list = [];
    world.things.made = {};
  }
  setPictureT(world.things);
};

const AFTER_TICKS = 30;
const TIP_RADIUS = HAND.tipRadius;
const TABLE_LINE = LINE.radius;
/** The knock moves the reader told this tick. */
const movesOf = (world: World): number => world.hands.moves.filter((m) => m.do === "knock").length;
/** The grab's own measure of how far a point is beyond a thing's surface. */
const reachOf = (from: Vec3, s: { p: Vec3; q: Pose["q"]; radius: number; halfHeight: number; flat?: boolean }): number => {
  const d: Vec3 = [from[0] - s.p[0], from[1] - s.p[1], from[2] - s.p[2]];
  const off = rot([-s.q[0], -s.q[1], -s.q[2], s.q[3]], d);
  return s.flat ? Math.max(Math.hypot(off[0], off[2]) - s.radius, Math.abs(off[1]) - s.halfHeight) : Math.hypot(d[0], d[1], d[2]) - Math.max(s.radius, s.halfHeight);
};
/** The rule's numbers where the rule has them (B376), else what the ruling starts from: so the tool also runs on the rule before. */
const TOUCH_M = (T as { tapTouchM?: number }).tapTouchM ?? 0.004;
const LIFT_SECONDS = (T as { tapLiftSeconds?: number }).tapLiftSeconds ?? 0.5;
type Shape = NonNullable<ReturnType<typeof tablePort.shape>>;
/** The tool's own measure of a point over a thing on the table (the rule's is in src/hands/system.ts): a card by its sides, anything else by its round. */
/** What is allowed round a thing for a strike to have landed on it: the knuckle's own radius beside a thing that stands up, nothing beside a card that lies flat. */
const padOf = (sh: Shape): number => (sh.flat && sh.p[1] - TABLE.feltY <= 0.002 ? 0 : TIP_RADIUS);
/** A fist by the rule's own words: the last three fingers closed (their mean curl) and the index within 0.25 of them. */
const isFisted = (hp: HandPose): boolean => {
  const last = (hp.curl[2] + hp.curl[3] + hp.curl[4]) / 3;
  return last >= T.grabFist && hp.curl[1] >= last - 0.25;
};
const isOver = (sh: Shape, at: Vec3, pad: number): boolean => {
  if (sh.where !== "table") return false;
  if (!sh.flat) return Math.hypot(at[0] - sh.p[0], at[2] - sh.p[2]) <= sh.radius + pad;
  const off = rot([-sh.q[0], -sh.q[1], -sh.q[2], sh.q[3]], [at[0] - sh.p[0], at[1] - sh.p[1], at[2] - sh.p[2]]);
  return sh.halfLength !== undefined ? Math.abs(off[0]) <= sh.radius + pad && Math.abs(off[2]) <= sh.halfLength + pad : Math.hypot(off[0], off[2]) <= sh.radius + pad;
};
const lyingCards = (world: World): Shape[] => tablePort.playerCards(world).filter((c) => c.onFelt && c.heldBy === null).flatMap((c) => { const sh = tablePort.shape(world, c.id); return sh ? [sh] : []; });
const isShut = (hp: { pinch: number; curl: FiveFingers }) => hp.pinch >= T.grabPinch || (hp.curl[2] + hp.curl[3] + hp.curl[4]) / 3 >= T.grabFist;
/**
 * A strike of the open hand as the tool sees it: how far the nearest takeable thing was from the palm, the grip
 * point or a fingertip of the hand as given (metres beyond its surface), which thing, and how many ticks later the
 * fingers were shut or the hand held a thing (-1: never in the run).
 */
interface Strike { tick: number; nearM: number; near: string | null; struckM: number; tipsM: number; shutAfterTicks: number; heldAfterTicks: number; told: string | null; /** Ticks from the strike to the knock move the reader told (-1: none). */ moveAfterTicks: number; /** By the tool's own measure: the thing the struck point is over (null: bare felt or rail). */ landedOn: string | null; /** By the tool's own measure: a card of his a fingertip was on at the strike (null: none). */ tipOnCard: string | null }
const strikeWatch = (world: World, side: HandSide) => {
  const strikes: Strike[] = [];
  let tick = 0;
  let gripWas: Vec3 | null = null;
  let heldWas: string | null = null;
  const took = { sidewaysMps: -1 };
  const copyOf = (sh: Shape): Shape => ({ ...sh, p: [sh.p[0], sh.p[1], sh.p[2]], q: [sh.q[0], sh.q[1], sh.q[2], sh.q[3]] });
  const layNow = () => ({ cards: lyingCards(world).map(copyOf), things: tablePort.all(world).map(copyOf) });
  let layWas = layNow();
  return {
    strikes,
    /** How fast the given hand's grip point was going over the table, sideways, on the tick it took a thing (-1: took none). */
    took,
    after: (hp: HandPose) => {
      tick++;
      const grip = toRoom({ p: hp.p, q: hp.q }, pinchPointLocal(side));
      const holds = world.hands[side].holds;
      if (holds !== null && heldWas === null && took.sidewaysMps < 0 && gripWas) took.sidewaysMps = Math.round(Math.hypot(grip[0] - gripWas[0], grip[2] - gripWas[2]) * HZ * 1e3) / 1e3;
      gripWas = grip;
      heldWas = holds;
      const lay = layWas;
      layWas = layNow();
      for (const st of strikes) {
        if (st.shutAfterTicks < 0 && isShut(hp)) st.shutAfterTicks = tick - st.tick;
        if (st.heldAfterTicks < 0 && world.hands[side].holds !== null) st.heldAfterTicks = tick - st.tick;
      }
      const last = strikes[strikes.length - 1];
      const now = (moreOf(world)[side] as { strike?: { move: string } | null }).strike;
      if (last && now) last.told = now.move;
      if (last && last.moveAfterTicks < 0 && movesOf(world) > 0) last.moveAfterTicks = tick - last.tick;
      if (!moreOf(world).knocks.some((k) => k.side === side)) return;
      const pts = handPoints(side, { p: hp.p, q: hp.q }, hp.pinch, hp.curl);
      const from: Vec3[] = [toRoom({ p: hp.p, q: hp.q }, palmPointLocal(side)), ...pts.tips];
      let nearM = 9;
      let near: string | null = null;
      for (const p of from) for (const s of tablePort.near(world, p, 0.2, side)) {
        const r = reachOf(p, s);
        if (r < nearM) {
          nearM = r;
          near = s.id;
        }
      }
      // the same from the struck point alone, and from the fingertips alone (for the report: what each choice of points costs)
      const nearestFrom = (points: Vec3[]) => Math.round(Math.min(9, ...points.flatMap((p) => tablePort.near(world, p, 0.2, side).map((sh) => reachOf(p, sh)))) * 1e4) / 1e4;
      const struckM = nearestFrom([moreOf(world).knocks.find((k) => k.side === side)!.at]);
      const tipsM = nearestFrom(pts.tips);
      const told = (moreOf(world)[side] as { strike?: { move: string } | null }).strike;
      const struck = moreOf(world).knocks.find((k) => k.side === side)!.at;
      // the table as it lay before this tick's step (a struck thing may have been pushed by it)
      const cards = lay.cards;
      const landedOn = [...lay.cards, ...lay.things].find((sh) => isOver(sh, struck, padOf(sh)))?.id ?? null;
      const sunk = Math.min(0, ...[...pts.tips.slice(1), ...pts.knuckles].map((p) => p[1] - TIP_RADIUS - TABLE.feltY));
      const tipOnCard = isFisted(hp) ? null : cards.find((c) => pts.tips.some((tip) => tip[1] - TIP_RADIUS - TABLE.feltY - sunk <= TOUCH_M && isOver(c, tip, 0)))?.id ?? null;
      strikes.push({ moveAfterTicks: movesOf(world) > 0 ? 0 : -1, landedOn, tipOnCard, tick, struckM, tipsM, nearM: Math.round(nearM * 1e4) / 1e4, near, shutAfterTicks: isShut(hp) ? 0 : -1, heldAfterTicks: world.hands[side].holds !== null ? 0 : -1, told: told ? told.move : "" });
    },
  };
};

/** An open hand over a spot of the felt, its lowest fingertip or knuckle `above` metres over it (negative: pressed into it). */
const tapPose = (side: HandSide, at: Vec3, above: number, roll = 0): HandPose => {
  // `roll` turns the hand about its own fingers' way, so that its little-finger or its index side comes down first
  const q = roll === 0 ? reachTurn(side, config, at, "down", 0.15) : qMul(reachTurn(side, config, at, "down", 0.15), qAxis([0, 0, 1], roll));
  const pts = handPoints(side, { p: [0, 0, 0], q }, 0, CURLS.rest);
  let low = pts.tips[1];
  for (const p of [...pts.tips.slice(1), ...pts.knuckles]) if (p[1] < low[1]) low = p;
  return { p: [at[0] - low[0], TABLE.feltY + above + TIP_RADIUS - low[1], at[2] - low[2]], q, pinch: 0, curl: CURLS.rest };
};

interface SpotResult { side: HandSide; x: number; z: number; way: Way; carryTicks: number; onFelt: boolean; knocks: number; knockMoves: number; tookSidewaysMps: number; took: string | null; tookKind: string | null; tookWhen: string | null; heldAtStrike: string | null; /** What the first strike landed on by the tool's measure, and what the rule said of it. */ landedOn: string | null; told: string | null; nearest: { id: string; kind: string; gapM: number } | null }

const runSpot = (side: HandSide, x: number, z: number, way: Way): SpotResult => {
  const other: HandSide = side === "left" ? "right" : "left";
  const rest = restPose(side, config);
  let mine: HandInput = toInput(rest);
  const still: HandInput = toInput(restPose(other, config));
  const base = stillInputs(0, config);
  const source: InputSource = { name: "scripted", at: (tick: number): Inputs => ({ ...base, tick, head: HEAD, hands: side === "left" ? { left: mine, right: still } : { left: still, right: mine }, presses: [] }) };
  const engine = createEngine({ seed: 14, config, systems: [handsSystem(tablePort), movesSystem(tablePort), tableSystem], source });
  setOneTable(engine.world);
  const spot: Vec3 = [x, TABLE.feltY, z];
  const above = knockPose(side, config, spot, HOVER);
  const hit = knockPose(side, config, spot, INTO);
  let took: string | null = null;
  let tookWhen: string | null = null;
  let knocks = 0;
  let knockMoves = 0;
  let heldAtStrike: string | null = null;
  const watch = strikeWatch(engine.world, side);
  const step = (hp: HandPose, phase: string) => {
    mine = toInput(hp);
    engine.step(1);
    knockMoves += movesOf(engine.world);
    watch.after(hp);
    const h = engine.world.hands[side].holds;
    if (ONE) {
      const w = engine.world.hands[side].wrist;
      const palmAt = toRoom(w, palmPointLocal(side));
      const g = tablePort.near(engine.world, spot, 0.3, side).map((s) => `${s.id} [${s.p.map((v) => v.toFixed(3)).join(" ")}]`).join("; ");
      console.log(phase, "holds", h, "palm", palmAt.map((v) => v.toFixed(3)).join(" "), "faces", rot(w.q, [0, -1, 0]).map((v) => v.toFixed(2)).join(" "), "|", g);
    }
    if (h !== null && took === null) {
      took = h;
      tookWhen = phase;
    }
    if (phase === "strike" || phase === "stay") {
      if (h !== null) heldAtStrike = h;
      for (const k of moreOf(engine.world).knocks) if (k.side === side) knocks++;
    }
  };
  // the nearest thing to the spot, on the felt's plane, before the hand moves
  let nearest: SpotResult["nearest"] = null;
  for (const s of tablePort.near(engine.world, spot, 0.3, side)) {
    const gap = Math.hypot(s.p[0] - x, s.p[2] - z) - s.radius;
    if (!nearest || gap < nearest.gapM) nearest = { id: s.id, kind: s.kind, gapM: Math.round(gap * 1e4) / 1e4 };
  }
  for (let i = 0; i < 12; i++) step(rest, "rest");
  let curl: FiveFingers = CURLS.rest;
  if (way === "before" || way === "longBefore") {
    for (let i = 1; i <= CLOSE_TICKS; i++) step({ ...rest, curl: curlMix(CURLS.rest, CURLS.knock, i / CLOSE_TICKS) }, "close at rest");
    curl = CURLS.knock;
    if (way === "longBefore") for (let i = 0; i < KEPT_TICKS; i++) step({ ...rest, curl }, "fist kept at rest");
  }
  const far = Math.hypot(above.p[0] - rest.p[0], above.p[1] - rest.p[1], above.p[2] - rest.p[2]);
  const carry = Math.max(8, Math.ceil(far * SECONDS_PER_METRE * HZ));
  for (let i = 1; i <= carry; i++) {
    const t = smooth(i / carry);
    const p = lerp3(rest.p, above.p, t);
    p[1] += 0.03 * Math.sin(Math.PI * (i / carry));
    step({ p, q: nlerpQ(rest.q, above.q, smooth(Math.min(1, (i / carry) * 1.5))), pinch: 0, curl }, "carry");
  }
  if (way === "at") {
    for (let i = 1; i <= CLOSE_TICKS; i++) step({ ...above, curl: curlMix(CURLS.rest, CURLS.knock, i / CLOSE_TICKS) }, "close over the spot");
    curl = CURLS.knock;
  }
  for (let i = 1; i <= STRIKE_TICKS; i++) {
    const t = i / STRIKE_TICKS;
    step({ ...hit, p: lerp3(above.p, hit.p, t), curl: way === "during" ? curlMix(CURLS.rest, CURLS.knock, t) : curl }, "strike");
  }
  for (let i = 0; i < 6; i++) step({ ...hit, curl: CURLS.knock }, "stay");
  // lifted again and kept there, so a move that goes out late is counted too
  for (let i = 1; i <= 8; i++) step({ ...hit, p: lerp3(hit.p, above.p, i / 8), curl: CURLS.knock }, "lift");
  for (let i = 0; i < AFTER_TICKS; i++) step({ ...above, curl: CURLS.knock }, "after");
  const kind = took !== null ? engine.world.things.list.find((t) => t.id === took)?.kind ?? tablePort.shape(engine.world, took)?.kind ?? null : null;
  return { side, x, z, way, carryTicks: carry, onFelt: Math.hypot(x, z) <= TABLE.feltRadius, knocks, knockMoves, tookSidewaysMps: watch.took.sidewaysMps, took, tookKind: kind, tookWhen, heldAtStrike, landedOn: watch.strikes[0]?.landedOn ?? null, told: watch.strikes[0]?.told ?? null, nearest };
};

interface TakeResult { side: HandSide; x: number; z: number; way: TakeWay; thing: string | null; kind: string | null; grip: string | null; gapM: number | null; tookIt: boolean; tookOther: string | null; knocks: number; knockMoves: number; tookSidewaysMps: number; strikes: Strike[] }

// The same spots, a take on purpose: the open hand is carried over the spot as for a knock, rises, goes across to 14 cm
// over the wrist that takes the nearest thing to the spot (graspPose, of the thing where it then is), comes down to
// it and closes with the fingers its grip is taken with (closedFor). Three ways of closing:
//   stopThenClose   comes down eased, stops two ticks, closes over 6 ticks
//   closeArriving   comes down eased and closes over the last 6 ticks of the way down (a controller's grip squeezed as it arrives)
//   closeAsItLands  comes down at the knock's own speed without slowing and closes in one tick as it stops
//   fastThenClose   comes down open at the knock's own speed without slowing, stops two ticks, closes over 6 ticks
const runTake = (side: HandSide, x: number, z: number, way: TakeWay): TakeResult => {
  const other: HandSide = side === "left" ? "right" : "left";
  const rest = restPose(side, config);
  let mine: HandInput = toInput(rest);
  const still: HandInput = toInput(restPose(other, config));
  const base = stillInputs(0, config);
  const source: InputSource = { name: "scripted", at: (tick: number): Inputs => ({ ...base, tick, head: HEAD, hands: side === "left" ? { left: mine, right: still } : { left: still, right: mine }, presses: [] }) };
  const engine = createEngine({ seed: 14, config, systems: [handsSystem(tablePort), movesSystem(tablePort), tableSystem], source });
  setOneTable(engine.world);
  const spot: Vec3 = [x, TABLE.feltY, z];
  let near: { id: string; gap: number } | null = null;
  for (const s of tablePort.near(engine.world, spot, 0.3, side)) {
    const gap = Math.hypot(s.p[0] - x, s.p[2] - z) - s.radius;
    if (!near || gap < near.gap) near = { id: s.id, gap };
  }
  const none: TakeResult = { side, x, z, way, thing: null, kind: null, grip: null, gapM: null, tookIt: false, tookOther: null, knocks: 0, knockMoves: 0, tookSidewaysMps: -1, strikes: [] };
  if (!near) return none;
  let knocks = 0;
  let knockMoves = 0;
  const watch = strikeWatch(engine.world, side);
  const step = (hp: HandPose) => {
    mine = toInput(hp);
    engine.step(1);
    for (const k of moreOf(engine.world).knocks) if (k.side === side) knocks++;
    knockMoves += movesOf(engine.world);
    watch.after(hp);
    if (ONE_TAKE) {
      const w = engine.world.hands[side].wrist;
      const g = near ? tablePort.shape(engine.world, near.id) : null;
      console.log("holds", engine.world.hands[side].holds, "pinch", hp.pinch.toFixed(2), "index", hp.curl[1].toFixed(2), "real wrist", hp.p.map((v) => v.toFixed(3)).join(" "), "drawn palm", toRoom(w, palmPointLocal(side)).map((v) => v.toFixed(3)).join(" "), "faces", rot(w.q, [0, -1, 0]).map((v) => v.toFixed(2)).join(" "), "|", near?.id, g ? g.p.map((v) => v.toFixed(3)).join(" ") : "gone", "knocks", knocks);
    }
  };
  const ticksFor = (a: Vec3, b: Vec3) => Math.max(6, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * SECONDS_PER_METRE * HZ));
  const go = (a: HandPose, b: HandPose, n: number, eased: boolean, fingers: (i: number) => { pinch: number; curl: FiveFingers }) => {
    for (let i = 1; i <= n; i++) {
      const t = eased ? smooth(i / n) : i / n;
      step({ p: lerp3(a.p, b.p, t), q: nlerpQ(a.q, b.q, eased ? smooth(Math.min(1, (i / n) * 1.5)) : t), ...fingers(i) });
    }
  };
  const open = { pinch: 0, curl: CURLS.rest };
  for (let i = 0; i < 12; i++) step(rest);
  const above = knockPose(side, config, spot, HOVER);
  go(rest, { ...above, ...open }, ticksFor(rest.p, above.p), true, () => open);
  // the thing as it is now, after the hand came over the spot
  const shape = tablePort.shape(engine.world, near.id);
  if (!shape) return none;
  const grip = gripFor(side, shape);
  const grasp = graspPose(side, config, shape);
  const over: HandPose = { ...grasp, p: [grasp.p[0], grasp.p[1] + TAKE_FROM, grasp.p[2]] };
  const shut = closedFor(grip);
  const closing = (t: number) => ({ pinch: lerp(0, shut.pinch, t), curl: curlMix(CURLS.rest, shut.curl, t) });
  // up first, then across, as a hand goes round a standing thing and not through it
  const up: HandPose = { ...above, ...open, p: [above.p[0], Math.max(above.p[1], over.p[1]), above.p[2]] };
  go({ ...above, ...open }, up, ticksFor(above.p, up.p), true, () => open);
  go(up, over, ticksFor(up.p, over.p), true, () => open);
  if (way === "stopThenClose") {
    const n = ticksFor(over.p, grasp.p);
    go(over, grasp, n, true, () => open);
    for (let i = 0; i < 2; i++) step({ ...grasp, ...open });
    for (let i = 1; i <= CLOSE_TICKS; i++) step({ ...grasp, ...closing(i / CLOSE_TICKS) });
  } else if (way === "closeArriving") {
    const n = ticksFor(over.p, grasp.p);
    go(over, grasp, n, true, (i) => closing(Math.max(0, (i - (n - CLOSE_TICKS)) / CLOSE_TICKS)));
  } else if (way === "closeAsItLands") {
    const n = Math.max(2, Math.round((TAKE_FROM / ((HOVER - INTO) / STRIKE_TICKS)) ));
    go(over, grasp, n, false, (i) => (i < n ? open : shut));
  } else {
    const n = Math.max(2, Math.round((TAKE_FROM / ((HOVER - INTO) / STRIKE_TICKS)) ));
    go(over, grasp, n, false, () => open);
    for (let i = 0; i < 2; i++) step({ ...grasp, ...open });
    for (let i = 1; i <= CLOSE_TICKS; i++) step({ ...grasp, ...closing(i / CLOSE_TICKS) });
  }
  for (let i = 0; i < AFTER_TICKS; i++) step({ ...grasp, ...shut });
  const h = engine.world.hands[side].holds;
  return { side, x, z, way, thing: shape.id, kind: shape.kind, grip: grip.name, gapM: Math.round(near.gap * 1e4) / 1e4, tookIt: h === shape.id, tookOther: h !== null && h !== shape.id ? h : null, knocks, knockMoves, tookSidewaysMps: watch.took.sidewaysMps, strikes: watch.strikes };
};

/** One hand at the table of picture T with the move reader, the other at rest. */
const seat = (side: HandSide) => {
  const other: HandSide = side === "left" ? "right" : "left";
  const rest = restPose(side, config);
  let mine: HandInput = toInput(rest);
  const still: HandInput = toInput(restPose(other, config));
  const base = stillInputs(0, config);
  const source: InputSource = { name: "scripted", at: (tick: number): Inputs => ({ ...base, tick, head: HEAD, hands: side === "left" ? { left: mine, right: still } : { left: still, right: mine }, presses: [] }) };
  const engine = createEngine({ seed: 14, config, systems: [handsSystem(tablePort), movesSystem(tablePort), tableSystem], source });
  setOneTable(engine.world);
  let knocks = 0;
  let knockMoves = 0;
  const held = new Set<string>();
  const watch = strikeWatch(engine.world, side);
  const step = (hp: HandPose) => {
    mine = toInput(hp);
    engine.step(1);
    for (const k of moreOf(engine.world).knocks) if (k.side === side) knocks++;
    knockMoves += movesOf(engine.world);
    const h = engine.world.hands[side].holds;
    if (h !== null) held.add(h);
    watch.after(hp);
  };
  const ticksFor = (a: Vec3, b: Vec3) => Math.max(6, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * SECONDS_PER_METRE * HZ));
  const go = (a: HandPose, b: HandPose, eased: boolean, fingers: (i: number, n: number) => { pinch: number; curl: FiveFingers }, n = ticksFor(a.p, b.p)) => {
    for (let i = 1; i <= n; i++) {
      const t = eased ? smooth(i / n) : i / n;
      step({ p: lerp3(a.p, b.p, t), q: nlerpQ(a.q, b.q, eased ? smooth(Math.min(1, (i / n) * 1.5)) : t), ...fingers(i, n) });
    }
  };
  return { engine, rest, step, go, ticksFor, strikes: watch.strikes, count: () => ({ knocks, knockMoves, held: [...held] }) };
};
const OPEN = { pinch: 0, curl: CURLS.rest };

type TapWay = "lift" | "stay" | "lateLift";
type TapHand = "open" | "fist";
interface TapResult { side: HandSide; x: number; z: number; hand: TapHand; way: TapWay; onFelt: boolean; knocks: number; knockMoves: number; held: string[]; strikes: Strike[] }
/** Down this long before a late lift: more than the rule's tapLiftSeconds. */
const LATE_TICKS = Math.round(LIFT_SECONDS * HZ) + 6;
const STAY_TICKS = 60;
/**
 * A hand brought down on a spot at the knock's own speed, open (fingertips first) or a fist made before the carry:
 *   lift      a moment there (3 ticks), up again over 8 ticks
 *   stay      stays down a second, to the end of the run
 *   lateLift  stays down longer than the rule's tapLiftSeconds, then up
 */
const runTap = (side: HandSide, x: number, z: number, hand: TapHand = "open", way: TapWay = "lift"): TapResult => {
  const s = seat(side);
  const spot: Vec3 = [x, TABLE.feltY, z];
  const fingers = hand === "open" ? OPEN : { pinch: 0, curl: CURLS.knock };
  const above = hand === "open" ? tapPose(side, spot, HOVER) : knockPose(side, config, spot, HOVER);
  const hit = hand === "open" ? tapPose(side, spot, INTO) : knockPose(side, config, spot, INTO);
  for (let i = 0; i < 12; i++) s.step(s.rest);
  if (hand === "fist") for (let i = 1; i <= CLOSE_TICKS; i++) s.step({ ...s.rest, curl: curlMix(CURLS.rest, CURLS.knock, i / CLOSE_TICKS) });
  if (hand === "fist") for (let i = 0; i < KEPT_TICKS; i++) s.step({ ...s.rest, ...fingers });
  s.go({ ...s.rest, ...fingers }, { ...above, ...fingers }, true, () => fingers);
  s.go({ ...above, ...fingers }, { ...hit, ...fingers }, false, () => fingers, STRIKE_TICKS);
  const down = way === "lift" ? 3 : way === "stay" ? STAY_TICKS : LATE_TICKS;
  for (let i = 0; i < down; i++) s.step({ ...hit, ...fingers });
  if (way !== "stay") {
    s.go({ ...hit, ...fingers }, { ...above, ...fingers }, true, () => fingers, 8);
    for (let i = 0; i < AFTER_TICKS; i++) s.step({ ...above, ...fingers });
  }
  return { side, x, z, hand, way, onFelt: Math.hypot(x, z) <= TABLE.feltRadius, ...s.count(), strikes: s.strikes };
};

interface SlideResult { side: HandSide; x: number; z: number; thing: string | null; took: string | null; knocks: number; knockMoves: number; strikes: Strike[] }
/** An open hand strikes the felt at a spot, slides along the felt to the thing nearest it and closes on it 0.6 s after the strike. */
const runSlideThenClose = (side: HandSide, x: number, z: number): SlideResult => {
  const s = seat(side);
  const spot: Vec3 = [x, TABLE.feltY, z];
  let near: { id: string; gap: number } | null = null;
  for (const t of tablePort.near(s.engine.world, spot, 0.3, side)) {
    const gap = Math.hypot(t.p[0] - x, t.p[2] - z) - t.radius;
    if (!near || gap < near.gap) near = { id: t.id, gap };
  }
  const shape = near ? tablePort.shape(s.engine.world, near.id) : null;
  if (!shape) return { side, x, z, thing: null, took: null, knocks: 0, knockMoves: 0, strikes: [] };
  const above = tapPose(side, spot, HOVER);
  const hit = tapPose(side, spot, INTO);
  const grasp = graspPose(side, config, shape);
  const shut = closedFor(gripFor(side, shape));
  // along the felt: the hand keeps the height it struck at until it is at the thing
  const at: HandPose = { ...grasp, p: [grasp.p[0], Math.min(hit.p[1], grasp.p[1]), grasp.p[2]], ...OPEN };
  for (let i = 0; i < 12; i++) s.step(s.rest);
  s.go(s.rest, above, true, () => OPEN);
  s.go(above, hit, false, () => OPEN, STRIKE_TICKS);
  const slideTicks = Math.round(0.6 * HZ) - CLOSE_TICKS;
  s.go(hit, at, true, () => OPEN, slideTicks);
  for (let i = 1; i <= CLOSE_TICKS; i++) s.step({ ...at, pinch: lerp(0, shut.pinch, i / CLOSE_TICKS), curl: curlMix(CURLS.rest, shut.curl, i / CLOSE_TICKS) });
  for (let i = 0; i < 6; i++) s.step({ ...at, ...shut });
  const up: HandPose = { ...at, ...shut, p: [at.p[0], at.p[1] + HOVER, at.p[2]] };
  s.go({ ...at, ...shut }, up, true, () => shut, 8);
  for (let i = 0; i < AFTER_TICKS; i++) s.step(up);
  return { side, x, z, thing: shape.id, took: s.engine.world.hands[side].holds, ...s.count(), strikes: s.strikes };
};

interface CardResult { side: HandSide; card: string; what: "touch" | "slide"; speed: "fast" | "slow"; /** Where the hand's lowest point lands: on the card, or on bare felt beside his cards with another fingertip on the card. */ lands: "on the card" | "beside"; knocks: number; knockMoves: number; held: string[]; strikes: Strike[] }
/**
 * For a card of his: a spot of bare felt where the open hand's lowest point lands while another of its fingertips is
 * on that card (the hand comes down beside his cards and a finger reaches one). Searched on a 1 cm grid round the
 * card, nearest first; null when the hand has no such place.
 */
const besideSpot = (world: World, side: HandSide, card: string): { at: Vec3; roll: number } | null => {
  const cards = lyingCards(world);
  const all = [...cards, ...tablePort.all(world)];
  const c = cards.find((x) => x.id === card);
  if (!c) return null;
  const found: { at: Vec3; roll: number; d: number }[] = [];
  for (const roll of [0, 0.2, -0.2, 0.35, -0.35]) for (let dx = -0.12; dx <= 0.1201; dx += 0.01) for (let dz = -0.12; dz <= 0.1201; dz += 0.01) {
    const at: Vec3 = [c.p[0] + dx, TABLE.feltY, c.p[2] + dz];
    if (Math.hypot(at[0], at[2]) > TABLE.feltRadius - 0.02) continue;
    if (all.some((sh) => isOver(sh, at, TIP_RADIUS + 0.004))) continue;
    const hp = tapPose(side, at, -0.005, roll);
    const pts = handPoints(side, { p: hp.p, q: hp.q }, 0, CURLS.rest);
    const sunk = Math.min(0, ...[...pts.tips.slice(1), ...pts.knuckles].map((p) => p[1] - TIP_RADIUS - TABLE.feltY));
    // a fingertip well on the card (4 mm inside its sides) and well down (1 mm inside the rule's height)
    if (pts.tips.some((tip) => tip[1] - TIP_RADIUS - TABLE.feltY - sunk <= TOUCH_M - 0.001 && isOver(c, tip, -0.004))) found.push({ at, roll, d: Math.hypot(dx, dz) });
  }
  found.sort((a, b) => Math.abs(a.roll) - Math.abs(b.roll) || a.d - b.d || a.at[0] - b.at[0] || a.at[2] - b.at[2]);
  return found[0] ? { at: found[0].at, roll: found[0].roll } : null;
};
const runCard = (side: HandSide, card: string, what: "touch" | "slide", speed: "fast" | "slow", lands: "on the card" | "beside" = "on the card"): CardResult | null => {
  const s = seat(side);
  const at = tablePort.shape(s.engine.world, card)!.p;
  const beside = lands === "beside" ? besideSpot(s.engine.world, side, card) : null;
  if (lands === "beside" && !beside) return null;
  const spot: Vec3 = beside?.at ?? [at[0], TABLE.feltY, at[2]];
  const above = tapPose(side, spot, HOVER, beside?.roll ?? 0);
  // a fingertip pressed on a card is read some millimetres into the felt by a tracked hand
  const on = tapPose(side, spot, -0.005, beside?.roll ?? 0);
  for (let i = 0; i < 12; i++) s.step(s.rest);
  s.go(s.rest, above, true, () => OPEN);
  if (speed === "fast") s.go(above, on, false, () => OPEN, STRIKE_TICKS);
  else s.go(above, on, true, () => OPEN);
  for (let i = 0; i < 6; i++) s.step(on);
  let last = on;
  if (what === "slide") {
    // straight toward the middle of the table, to 6 cm inside the line
    const far = Math.hypot(spot[0], spot[2]);
    const k = (TABLE_LINE - 0.06) / far;
    const there: HandPose = { ...on, p: [on.p[0] + spot[0] * (k - 1), on.p[1], on.p[2] + spot[2] * (k - 1)] };
    s.go(on, there, true, () => OPEN);
    for (let i = 0; i < 6; i++) s.step(there);
    last = there;
  }
  const up: HandPose = { ...last, p: [last.p[0], last.p[1] + HOVER, last.p[2]] };
  s.go(last, up, true, () => OPEN, 8);
  for (let i = 0; i < AFTER_TICKS; i++) s.step(up);
  return { side, card, what, speed, lands, ...s.count(), strikes: s.strikes };
};

interface StackResult { side: HandSide; stack: string; way: TakeWay; took: string | null; knocks: number; knockMoves: number; strikes: Strike[] }
/** A stack picked up to bet: taken in one of the three ways, lifted, carried past the line, set down, let go, the hand lifted away. */
const runStack = (side: HandSide, stack: string, way: TakeWay): StackResult => {
  const s = seat(side);
  for (let i = 0; i < 12; i++) s.step(s.rest);
  const shape = tablePort.shape(s.engine.world, stack)!;
  const grip = gripFor(side, shape);
  const grasp = graspPose(side, config, shape);
  const shut = closedFor(grip);
  const closing = (t: number) => ({ pinch: lerp(0, shut.pinch, t), curl: curlMix(CURLS.rest, shut.curl, t) });
  const over: HandPose = { ...grasp, ...OPEN, p: [grasp.p[0], grasp.p[1] + TAKE_FROM, grasp.p[2]] };
  s.go(s.rest, over, true, () => OPEN);
  if (way === "stopThenClose") {
    s.go(over, { ...grasp, ...OPEN }, true, () => OPEN);
    for (let i = 0; i < 2; i++) s.step({ ...grasp, ...OPEN });
    for (let i = 1; i <= CLOSE_TICKS; i++) s.step({ ...grasp, ...closing(i / CLOSE_TICKS) });
  } else if (way === "closeArriving") {
    s.go(over, { ...grasp, ...OPEN }, true, (i, n) => closing(Math.max(0, (i - (n - CLOSE_TICKS)) / CLOSE_TICKS)));
  } else if (way === "closeAsItLands") {
    const n = Math.max(2, Math.round(TAKE_FROM / ((HOVER - INTO) / STRIKE_TICKS)));
    s.go(over, { ...grasp, ...OPEN }, false, (i, m) => (i < m ? OPEN : shut), n);
  } else {
    const n = Math.max(2, Math.round(TAKE_FROM / ((HOVER - INTO) / STRIKE_TICKS)));
    s.go(over, { ...grasp, ...OPEN }, false, () => OPEN, n);
    for (let i = 0; i < 2; i++) s.step({ ...grasp, ...OPEN });
    for (let i = 1; i <= CLOSE_TICKS; i++) s.step({ ...grasp, ...closing(i / CLOSE_TICKS) });
  }
  for (let i = 0; i < 10; i++) s.step({ ...grasp, ...shut });
  const took = s.engine.world.hands[side].holds;
  // lifted, carried to a place past the line, set down, let go, lifted away
  const held: HandPose = { ...grasp, ...shut };
  const lifted: HandPose = { ...held, p: [held.p[0], held.p[1] + 0.1, held.p[2]] };
  const dx = 0 - shape.p[0];
  const dz = 0.09 - shape.p[2];
  const overBet: HandPose = { ...lifted, p: [lifted.p[0] + dx, lifted.p[1], lifted.p[2] + dz] };
  const bet: HandPose = { ...overBet, p: [overBet.p[0], TABLE.feltY + (grasp.p[1] - shape.p[1]) + shape.halfHeight, overBet.p[2]] };
  s.go(held, lifted, true, () => shut);
  s.go(lifted, overBet, true, () => shut);
  s.go(overBet, bet, true, () => shut);
  for (let i = 1; i <= CLOSE_TICKS; i++) s.step({ ...bet, pinch: lerp(shut.pinch, 0, i / CLOSE_TICKS), curl: curlMix(shut.curl, CURLS.rest, i / CLOSE_TICKS) });
  const away: HandPose = { ...bet, ...OPEN, p: [bet.p[0], bet.p[1] + 0.1, bet.p[2]] };
  s.go({ ...bet, ...OPEN }, away, true, () => OPEN);
  for (let i = 0; i < AFTER_TICKS; i++) s.step(away);
  return { side, stack, way, took, ...s.count(), strikes: s.strikes };
};

const xs: number[] = [];
const zs: number[] = [];
for (let x = BOX.x[0]; x <= BOX.x[1] + 1e-9; x += STEP) xs.push(Math.round(x * 1000) / 1000);
for (let z = BOX.z[0]; z <= BOX.z[1] + 1e-9; z += STEP) zs.push(Math.round(z * 1000) / 1000);
const rows: SpotResult[] = [];
// --one right,0.19,0.34,at  follows a single spot tick by tick: what is held, where the drawn palm is and faces, the things near
const ONE = arg("one", "");
if (ONE) {
  const [side, x, z, way] = ONE.split(",");
  console.log(JSON.stringify(runSpot(side as HandSide, Number(x), Number(z), way as Way)));
  process.exit(0);
}
if (ONE_TAKE) {
  const [side, x, z, way] = ONE_TAKE.split(",");
  console.log(JSON.stringify(runTake(side as HandSide, Number(x), Number(z), way as TakeWay)));
  process.exit(0);
}
for (const way of WAYS) for (const side of ["left", "right"] as HandSide[]) for (const x of xs) for (const z of zs) rows.push(runSpot(side, side === "left" ? -x : x, z, way));

const takes: TakeResult[] = [];
for (const way of TAKE_WAYS) for (const side of ["left", "right"] as HandSide[]) for (const x of xs) for (const z of zs) takes.push(runTake(side, side === "left" ? -x : x, z, way));
const taps: TapResult[] = [];
for (const [hand, way] of [["open", "lift"], ["fist", "lift"], ["open", "stay"], ["fist", "stay"], ["open", "lateLift"], ["fist", "lateLift"]] as [TapHand, TapWay][])
  for (const side of ["left", "right"] as HandSide[]) for (const x of xs) for (const z of zs) taps.push(runTap(side, side === "left" ? -x : x, z, hand, way));
const slides: SlideResult[] = [];
for (const side of ["left", "right"] as HandSide[]) for (const x of xs) for (const z of zs) slides.push(runSlideThenClose(side, side === "left" ? -x : x, z));
const cardRuns: CardResult[] = [];
const stackRuns: StackResult[] = [];
{
  const look = seat("right").engine.world;
  const cardIds = tablePort.playerCards(look).filter((c) => c.onFelt && c.heldBy === null).map((c) => c.id);
  for (const side of ["left", "right"] as HandSide[]) for (const card of cardIds) for (const what of ["touch", "slide"] as const) for (const speed of ["fast", "slow"] as const) for (const lands of ["on the card", "beside"] as const) { const r = runCard(side, card, what, speed, lands); if (r) cardRuns.push(r); }
  // the top stack of each of his piles short of the line
  const mine = tablePort.playerMoney(look).filter((m) => !m.pastLine);
  const tops = mine.filter((m) => !mine.some((o) => o.id !== m.id && Math.hypot(o.p[0] - m.p[0], o.p[2] - m.p[2]) < 0.03 && o.p[1] > m.p[1]));
  for (const side of ["left", "right"] as HandSide[]) for (const top of tops) for (const way of TAKE_WAYS) stackRuns.push(runStack(side, top.id, way));
}
const strikesOf = (list: { strikes: Strike[] }[]) => list.flatMap((q) => q.strikes);
const spread = (v: number[]) => (v.length ? { n: v.length, min: Math.min(...v), max: Math.max(...v) } : { n: 0 });
const moveSummary = {
  fistKnocks: Object.fromEntries(WAYS.map((way) => { const r = rows.filter((q) => q.way === way); return [way, { spots: r.length, sentOneKnockMove: r.filter((q) => q.knockMoves === 1).length, sentNone: r.filter((q) => q.knockMoves === 0).length, sentMore: r.filter((q) => q.knockMoves > 1).length, struckAndSentNone: r.filter((q) => q.knocks > 0 && q.knockMoves === 0).length, reasons: r.filter((q) => q.knocks > 0 && q.knockMoves === 0).reduce<Record<string, number>>((o, q) => { const k = `${q.landedOn ? `landed on ${q.landedOn}` : "bare"} | the rule: ${q.told}`; o[k] = (o[k] ?? 0) + 1; return o; }, {}) }]; })),
  takesOnPurpose: Object.fromEntries(TAKE_WAYS.map((way) => { const r = takes.filter((q) => q.way === way); return [way, { spots: r.length, sentAKnockMove: r.filter((q) => q.knockMoves > 0).length, struckTheFelt: r.filter((q) => q.knocks > 0).length }]; })),
  // A hand brought down on each spot and (lift) lifted again, (stay) kept down, (lateLift) lifted too late. For each:
  // how many struck, how many of those sent exactly one knock move, and for the rest what the tool's own measure says
  // of the strike (it landed on a thing; a fingertip was on a card of his) beside what the rule said became of it.
  taps: Object.fromEntries((["open", "fist"] as TapHand[]).flatMap((hand) => (["lift", "stay", "lateLift"] as TapWay[]).map((way) => {
    const r = taps.filter((q) => q.hand === hand && q.way === way);
    const struck = r.filter((q) => q.knocks > 0);
    const one = struck.filter((q) => q.knockMoves === 1);
    const none = struck.filter((q) => q.knockMoves === 0);
    const delays = one.map((q) => q.strikes[q.strikes.length - 1]?.moveAfterTicks ?? -1).filter((d) => d >= 0).sort((a, b) => a - b);
    const why = (q: TapResult) => { const st = q.strikes[q.strikes.length - 1]; return st ? (st.landedOn ? `landed on ${st.landedOn}` : st.tipOnCard ? `a fingertip on ${st.tipOnCard}` : "bare") + ` | the rule: ${st.told}` : "?"; };
    const reasons: Record<string, number> = {};
    for (const q of none) reasons[why(q)] = (reasons[why(q)] ?? 0) + 1;
    return [`${hand}, ${way}`, {
      spots: r.length, struck: struck.length, struckOnTheFelt: struck.filter((q) => q.onFelt).length,
      sentOneKnockMove: one.length, sentOneOnTheFelt: one.filter((q) => q.onFelt).length, sentNone: none.length, sentMore: struck.filter((q) => q.knockMoves > 1).length,
      heldAThing: r.filter((q) => q.held.length > 0).length,
      strikeToMoveTicks: delays.length ? { n: delays.length, median: delays[Math.floor(delays.length / 2)], worst: delays[delays.length - 1], least: delays[0] } : { n: 0 },
      struckAndSentNone: reasons,
      spotsThatSentNone: way === "lift" ? none.map((q) => ({ side: q.side, x: q.x, z: q.z, why: why(q) })) : undefined,
    }];
  }))),
  slideThenClose: { spots: slides.length, struck: slides.filter((q) => q.knocks > 0).length, sentAKnockMove: slides.filter((q) => q.knockMoves > 0).length, tookTheThing: slides.filter((q) => q.took !== null && q.took === q.thing).length, tookAnother: slides.filter((q) => q.took !== null && q.took !== q.thing).length, tookNothing: slides.filter((q) => q.took === null).length },
  cardsAtTheDraw: Object.fromEntries((["on the card", "beside"] as const).flatMap((lands) => (["touch", "slide"] as const).flatMap((what) => (["fast", "slow"] as const).map((speed) => { const r = cardRuns.filter((q) => q.what === what && q.speed === speed && q.lands === lands); return [`${what}, ${speed}, the hand lands ${lands}`, { runs: r.length, sentAKnockMove: r.filter((q) => q.knockMoves > 0).length, struckTheFelt: r.filter((q) => q.knocks > 0).length }]; })))),
  stacksToBet: Object.fromEntries(TAKE_WAYS.map((way) => { const r = stackRuns.filter((q) => q.way === way); return [way, { runs: r.length, tookTheStack: r.filter((q) => q.took === q.stack).length, tookAnother: r.filter((q) => q.took !== null && q.took !== q.stack).length, sentAKnockMove: r.filter((q) => q.knockMoves > 0).length, struckTheFelt: r.filter((q) => q.knocks > 0).length }]; })),
  // for the two numbers of the rule: at an open hand's strike on the way to a thing, how far that thing was, and how soon the hand shut
  openStrikesOnTheWayToAThing: (() => {
    const st = [...strikesOf(takes.filter((q) => q.tookIt)), ...strikesOf(stackRuns.filter((q) => q.took !== null)), ...strikesOf(cardRuns)].filter((q) => q.shutAfterTicks !== 0);
    return { strikes: st.length, nearestThingM: spread(st.map((q) => q.nearM)), ticksToShut: spread(st.filter((q) => q.shutAfterTicks > 0).map((q) => q.shutAfterTicks)), neverShut: st.filter((q) => q.shutAfterTicks < 0).length };
  })(),
  // for the carry (B360 2 ii): how fast the hand was going sideways on the tick it took a thing
  sidewaysAtTheTake: {
    takesOnPurposeThatTookTheThing: spread(takes.filter((q) => q.tookIt && q.tookSidewaysMps >= 0).map((q) => q.tookSidewaysMps)),
    knockingFistsThatTookAThing: rows.filter((q) => q.took !== null).map((q) => ({ side: q.side, x: q.x, z: q.z, way: q.way, took: q.took, when: q.tookWhen, sidewaysMps: q.tookSidewaysMps })),
  },
};
const takeSummary: Record<string, unknown> = {};
for (const way of TAKE_WAYS) {
  const r = takes.filter((q) => q.way === way);
  const by = (f: (q: TakeResult) => boolean) => {
    const o: Record<string, number> = {};
    for (const q of r.filter(f)) o[`${q.kind} (${q.grip})`] = (o[`${q.kind} (${q.grip})`] ?? 0) + 1;
    return o;
  };
  takeSummary[way] = {
    spots: r.length,
    tookTheThing: r.filter((q) => q.tookIt).length,
    tookAnotherThing: r.filter((q) => q.tookOther !== null).length,
    tookNothing: r.filter((q) => !q.tookIt && q.tookOther === null).length,
    knockedOnTheWay: r.filter((q) => q.knocks > 0).length,
    tookByKind: by((q) => q.tookIt),
    notTakenByKind: by((q) => !q.tookIt),
  };
}

const summary: Record<string, unknown> = {};
for (const way of WAYS) {
  const r = rows.filter((q) => q.way === way);
  const tookNoKnock = r.filter((q) => q.heldAtStrike !== null && q.knocks === 0);
  const byThing: Record<string, number> = {};
  for (const q of tookNoKnock) byThing[`${q.side}: ${q.heldAtStrike}`] = (byThing[`${q.side}: ${q.heldAtStrike}`] ?? 0) + 1;
  const whenTaken: Record<string, number> = {};
  for (const q of tookNoKnock) whenTaken[q.tookWhen ?? "?"] = (whenTaken[q.tookWhen ?? "?"] ?? 0) + 1;
  summary[way] = {
    spots: r.length,
    knockedAndTookNothing: r.filter((q) => q.took === null && q.knocks > 0).length,
    tookAThingInsteadOfKnocking: tookNoKnock.length,
    tookAThingAndKnocked: r.filter((q) => q.took !== null && q.knocks > 0).length,
    neitherKnockedNorTook: r.filter((q) => q.took === null && q.knocks === 0).length,
    neitherAndTheSpotIsOnTheFelt: r.filter((q) => q.took === null && q.knocks === 0 && q.onFelt).length,
    spotsOnTheFelt: r.filter((q) => q.onFelt).length,
    tookByThing: byThing,
    whenTaken,
    bySide: { left: tookNoKnock.filter((q) => q.side === "left").length, right: tookNoKnock.filter((q) => q.side === "right").length },
  };
}
const out = {
  grid: { box: BOX, stepM: STEP, xs: xs.length, zs: zs.length, spotsPerBox: xs.length * zs.length, boxes: 2 },
  hand: { tickHz: HZ, secondsPerMetre: SECONDS_PER_METRE, hoverM: HOVER, strikeIntoM: INTO, strikeTicks: STRIKE_TICKS, closeTicks: CLOSE_TICKS, fistKeptTicks: KEPT_TICKS, carryTicks: [Math.min(...rows.map((q) => q.carryTicks)), Math.max(...rows.map((q) => q.carryTicks))] },
  table: { feltRadius: TABLE.feltRadius, radius: TABLE.radius, railRise: TABLE.railRise },
  rule: { grabReachM: T.grabReachM, closeWindowSeconds: T.closeWindowSeconds, grabFist: T.grabFist, grabPinch: T.grabPinch, knockMetresPerSecond: T.knockMetresPerSecond, searchedWithinM: 0.2 },
  twoTables: TWO_TABLES,
  summary,
  takeSummary,
  moveSummary,
  rows,
  takes,
  taps,
  slides,
  cardRuns,
  stackRuns,
};
if (OUT) writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
console.log(JSON.stringify({ grid: out.grid, hand: out.hand, table: out.table, rule: out.rule, twoTables: TWO_TABLES, summary, takeSummary, moveSummary }));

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
import { writeFileSync } from "node:fs";
import { config } from "../../../../src/core/config";
import { createEngine } from "../../../../src/core/engine";
import { stillInputs, type FiveFingers, type HandInput, type HandSide, type Inputs, type InputSource, type Pose, type Vec3, type World } from "../../../../src/core/world";
import { gripFor } from "../../../../src/hands/grips";
import { CURLS, closedFor, graspPose, knockPose, restPose, type HandPose } from "../../../../src/hands/poses";
import { rot, toRoom } from "../../../../src/hands/math";
import { palmPointLocal } from "../../../../src/hands/skeleton";
import { handsSystem, moreOf } from "../../../../src/hands/system";
import { tablePort } from "../../../../src/hands/table-port";
import { handsTuning as T } from "../../../../src/hands/tuning";
import { system as tableSystem } from "../../../../src/scenes/table";
import { TABLE } from "../../../../src/scenes/table/layout";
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
type TakeWay = "stopThenClose" | "closeArriving" | "closeAsItLands";
const TAKE_WAYS: TakeWay[] = ["stopThenClose", "closeArriving", "closeAsItLands"];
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

interface SpotResult { side: HandSide; x: number; z: number; way: Way; carryTicks: number; onFelt: boolean; knocks: number; took: string | null; tookKind: string | null; tookWhen: string | null; heldAtStrike: string | null; nearest: { id: string; kind: string; gapM: number } | null }

const runSpot = (side: HandSide, x: number, z: number, way: Way): SpotResult => {
  const other: HandSide = side === "left" ? "right" : "left";
  const rest = restPose(side, config);
  let mine: HandInput = toInput(rest);
  const still: HandInput = toInput(restPose(other, config));
  const base = stillInputs(0, config);
  const source: InputSource = { name: "scripted", at: (tick: number): Inputs => ({ ...base, tick, head: HEAD, hands: side === "left" ? { left: mine, right: still } : { left: still, right: mine }, presses: [] }) };
  const engine = createEngine({ seed: 14, config, systems: [handsSystem(tablePort), tableSystem], source });
  setOneTable(engine.world);
  const spot: Vec3 = [x, TABLE.feltY, z];
  const above = knockPose(side, config, spot, HOVER);
  const hit = knockPose(side, config, spot, INTO);
  let took: string | null = null;
  let tookWhen: string | null = null;
  let knocks = 0;
  let heldAtStrike: string | null = null;
  const step = (hp: HandPose, phase: string) => {
    mine = toInput(hp);
    engine.step(1);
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
  const kind = took !== null ? engine.world.things.list.find((t) => t.id === took)?.kind ?? tablePort.shape(engine.world, took)?.kind ?? null : null;
  return { side, x, z, way, carryTicks: carry, onFelt: Math.hypot(x, z) <= TABLE.feltRadius, knocks, took, tookKind: kind, tookWhen, heldAtStrike, nearest };
};

interface TakeResult { side: HandSide; x: number; z: number; way: TakeWay; thing: string | null; kind: string | null; grip: string | null; gapM: number | null; tookIt: boolean; tookOther: string | null; knocks: number }

// The same spots, a take on purpose: the open hand is carried over the spot as for a knock, rises, goes across to 14 cm
// over the wrist that takes the nearest thing to the spot (graspPose, of the thing where it then is), comes down to
// it and closes with the fingers its grip is taken with (closedFor). Three ways of closing:
//   stopThenClose   comes down eased, stops two ticks, closes over 6 ticks
//   closeArriving   comes down eased and closes over the last 6 ticks of the way down (a controller's grip squeezed as it arrives)
//   closeAsItLands  comes down at the knock's own speed without slowing and closes in one tick as it stops
const runTake = (side: HandSide, x: number, z: number, way: TakeWay): TakeResult => {
  const other: HandSide = side === "left" ? "right" : "left";
  const rest = restPose(side, config);
  let mine: HandInput = toInput(rest);
  const still: HandInput = toInput(restPose(other, config));
  const base = stillInputs(0, config);
  const source: InputSource = { name: "scripted", at: (tick: number): Inputs => ({ ...base, tick, head: HEAD, hands: side === "left" ? { left: mine, right: still } : { left: still, right: mine }, presses: [] }) };
  const engine = createEngine({ seed: 14, config, systems: [handsSystem(tablePort), tableSystem], source });
  setOneTable(engine.world);
  const spot: Vec3 = [x, TABLE.feltY, z];
  let near: { id: string; gap: number } | null = null;
  for (const s of tablePort.near(engine.world, spot, 0.3, side)) {
    const gap = Math.hypot(s.p[0] - x, s.p[2] - z) - s.radius;
    if (!near || gap < near.gap) near = { id: s.id, gap };
  }
  const none: TakeResult = { side, x, z, way, thing: null, kind: null, grip: null, gapM: null, tookIt: false, tookOther: null, knocks: 0 };
  if (!near) return none;
  let knocks = 0;
  const step = (hp: HandPose) => {
    mine = toInput(hp);
    engine.step(1);
    for (const k of moreOf(engine.world).knocks) if (k.side === side) knocks++;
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
  } else {
    const n = Math.max(2, Math.round((TAKE_FROM / ((HOVER - INTO) / STRIKE_TICKS)) ));
    go(over, grasp, n, false, (i) => (i < n ? open : shut));
  }
  for (let i = 0; i < 20; i++) step({ ...grasp, ...shut });
  const h = engine.world.hands[side].holds;
  return { side, x, z, way, thing: shape.id, kind: shape.kind, grip: grip.name, gapM: Math.round(near.gap * 1e4) / 1e4, tookIt: h === shape.id, tookOther: h !== null && h !== shape.id ? h : null, knocks };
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
  rows,
  takes,
};
if (OUT) writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
console.log(JSON.stringify({ grid: out.grid, hand: out.hand, table: out.table, rule: out.rule, twoTables: TWO_TABLES, summary, takeSummary }));

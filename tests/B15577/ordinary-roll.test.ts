// The player's ordinary roll, not the mouse's high wrap beside a pile.
// One fresh night per side. No pose search, presses, named holds or world writes.
import { readFileSync } from "node:fs";
import { Quaternion, Triangle, Vector3 } from "three";
import { beforeAll, expect, it } from "vitest";
import { loadClay, type Group } from "../../pipeline/look/bench/hands_tools/hold_fit";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { seatEyes } from "../../src/core/headset";
import { HAND_SIDES, type HandSide, type Pose, type Vec3 } from "../../src/core/world";
import { readGlb } from "../../src/faces/glb";
import { clearances, underFelt } from "../../src/hands/bench";
import { builtHandPose } from "../../src/hands/built";
import { poseClayHand } from "../../src/hands/clay-pose";
import { depthInHeld, gripFor, highRollSeat, skinPoints } from "../../src/hands/grips";
import { add, dist, qConj, qMul, sub, toLocal, toRoom } from "../../src/hands/math";
import { bodied } from "../../src/hands/reach";
import { HAND, shownCurls, thumbChain } from "../../src/hands/skeleton";
import { shoulderOf, SLEEVE, xrArmPose } from "../../src/hands/sleeve";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { handsTuning } from "../../src/hands/tuning";
import { KINDS } from "../../src/scenes/table/kinds";
import { moneyOf, stacksWorth } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";
import { leaningHead } from "../lean-input";

const id = "roll.You.0", seed = 1987, checks = config.hands.checks;
const [length, diameter] = KINDS.roll!.size;
const half = length / 2, radius = diameter / 2;
type Night = ReturnType<typeof startNight>;
type Drawn = ReturnType<typeof builtHandPose>;

// Independent of the Y-axis wrap solver. In the actual table and GLB frame
// the caps are at x = ±33 mm. Distance to a capped cylinder, including its rim.
function rollSkin(side: HandSide, hand: Drawn, roll: Pose) {
  const curls = shownCurls(hand.pinch, hand.curl);
  let depth = -Infinity, digit = -1;
  for (let f = 0; f < 5; f++) for (const sample of skinPoints(side, f, curls[f]!, hand.around)) {
    const [x, y, z] = toLocal(roll, toRoom(hand.wrist, sample.at));
    const end = Math.abs(x) - half, wall = Math.hypot(y, z) - radius;
    const outside = Math.hypot(Math.max(0, end), Math.max(0, wall)) + Math.min(0, Math.max(end, wall));
    if (!Number.isFinite(sample.skin - outside)) throw Error("nonfinite roll contact");
    if (sample.skin - outside > depth) { depth = sample.skin - outside; digit = f; }
  }
  if (digit < 0) throw Error("empty skin sample");
  return { depth, digit };
}

type Peak = { depth: number; tick: number; vertex: number; group: Group; face: number; local: number[] };
const empty = (): Peak => ({ depth: 0, tick: -1, vertex: -1, group: "palm", face: -1, local: [] });

async function observer(side: HandSide, tier: "rough" | "film") {
  const clay = await loadClay(side, tier);
  const model = readGlb(new Uint8Array(readFileSync(`public/models/table/table_props.${tier}.glb`)));
  const faces: Triangle[] = [];
  let axial = 0, radial = 0;
  for (const prim of model.parts.get(KINDS.roll!.part)!.primitives) {
    const point = (i: number) => new Vector3().fromArray(prim.positions, 3 * prim.indices[i]!);
    for (let j = 0; j < prim.indices.length; j += 3) {
      const face = new Triangle(point(j), point(j + 1), point(j + 2));
      if (!(face.getArea() > 0)) throw Error("invalid roll triangle");
      for (const v of [face.a, face.b, face.c]) {
        axial = Math.max(axial, Math.abs(v.x));
        radial = Math.max(radial, Math.hypot(v.y, v.z));
      }
      faces.push(face);
    }
  }
  expect(axial).toBeCloseTo(half, 6);
  expect(radial).toBeCloseTo(radius, 6);
  const p = new Vector3(), near = new Vector3(), a = new Vector3(), b = new Vector3(), c = new Vector3(), cross = new Vector3();
  const result = { tier, vertices: clay.index.length, faces: faces.length, held: 0, seated: 0,
    digits: empty(), palm: empty(), closedDigits: empty(), closedPalm: empty(), seat: 0, irregular: 0 };
  // For every held tick deform the actual skin, using the same wrist and arm
  // history as the drawing. No interpolation, sampling or static pose substitution.
  function observe(night: Night, hand: Drawn, roll: Pose, seat: Vec3, full: boolean) {
    const w = night.engine.world;
    const history = night.wristsBefore().map(row => xrArmPose(w, row[side]));
    poseClayHand(clay.rig, side, xrArmPose(w, hand.wrist), hand.pinch, hand.curl, hand.around, undefined, history);
    clay.rig.root.updateMatrixWorld(true);
    clay.mesh.skeleton.update();
    const center = new Vector3(...roll.p), back = new Quaternion(...roll.q).invert();
    const target = new Vector3(...toRoom(hand.wrist, seat));
    let gap = Infinity;
    result.held++;
    if (full) result.seated++;
    for (let i = 0; i < clay.index.length; i++) {
      const vertex = clay.index[i]!, group = clay.group[i]!;
      clay.mesh.getVertexPosition(vertex, p).applyMatrix4(clay.mesh.matrixWorld);
      if (!Number.isFinite(p.x + p.y + p.z)) throw Error("nonfinite deformed skin");
      if (full && group === "thumb pad") gap = Math.min(gap, p.distanceTo(target));
      p.sub(center).applyQuaternion(back);
      const peak = group === "palm" ? result.palm : result.digits;
      const closed = group === "palm" ? result.closedPalm : result.closedDigits;
      const previous = full ? Math.min(peak.depth, closed.depth) : peak.depth;
      // All triangles lie in the measured convex envelope. An interior
      // vertex cannot be deeper than its shortest distance to that envelope.
      const limit = radial - previous;
      if (axial - Math.abs(p.x) <= previous || limit <= 0 || p.y * p.y + p.z * p.z >= limit * limit) continue;
      let d2 = Infinity, face = -1, winding = 0;
      for (const [k, t] of faces.entries()) {
        const d = p.distanceToSquared(t.closestPointToPoint(p, near));
        if (!Number.isFinite(d)) throw Error("nonfinite roll distance");
        if (d < d2) { d2 = d; face = k; }
        if (d2 <= previous * previous) break;
        a.subVectors(t.a, p).normalize(); b.subVectors(t.b, p).normalize(); c.subVectors(t.c, p).normalize();
        winding += 2 * Math.atan2(a.dot(cross.crossVectors(b, c)), 1 + a.dot(b) + b.dot(c) + c.dot(a));
      }
      if (d2 <= previous * previous) continue;
      const turns = Math.abs(winding) / (4 * Math.PI);
      if (!Number.isFinite(turns) || Math.abs(turns - Math.round(turns)) > 1e-5) result.irregular++;
      if (turns <= 0.5) continue;
      const row = { tick: w.tick, vertex, group, face, local: p.toArray(), depth: Math.sqrt(d2) };
      if (row.depth > peak.depth) Object.assign(peak, row);
      if (full && row.depth > closed.depth) Object.assign(closed, row);
    }
    if (full) result.seat = Math.max(result.seat, gap);
  }
  return { result, observe };
}

beforeAll(async () => { await readTheList(); });

for (const side of HAND_SIDES) it(`ordinary ${side} roll: take, inspect and replace without a wager`, async () => {
  const tiers = await Promise.all([observer(side, "rough"), observer(side, "film")]);
  const night = startNight({ preset: "night.later", mode: "live", seed, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  const follow = leaningHead();
  night.setSource({ name: "scripted", at(tick, world) {
    const input = hands.at(tick, world);
    if (input.presses.length || HAND_SIDES.some(s => input.hands[s].holds !== undefined || input.hands[s].sentTo !== undefined))
      throw Error("nonphysical command");
    input.head = follow(input);
    for (const s of HAND_SIDES) bodied(input.hands[s]);
    return input;
  } });
  while (w.tick < 4800 && w.game.pending?.actor !== "You") engine.step(1);
  expect(w.game.pending).toMatchObject({ actor: "You", what: "ante" });
  const thing = () => w.things.list.find(t => t.id === id)!;
  expect(thing()).toMatchObject({ kind: "roll", owner: "You", where: "table", heldBy: null, data: { spot: "pile" } });
  const home: Vec3 = [...thing().p], eyes = seatEyes(config), start = w.tick;
  const account = () => {
    const v = w.game.view!;
    const mine = moneyOf(w.things, "You");
    return [w.game.stepNumber, v.potStacks, v.seats.You.stacks, v.totalDollars, w.shop.bought.length,
      mine.length, mine.reduce((sum, t) => sum + stacksWorth(t), 0)];
  };
  const before = account();
  expect(before.every(Number.isFinite)).toBe(true);
  const otherMoney = moneyOf(w.things, "You").filter(t => t.id !== id).map(t => ({ id: t.id, p: [...t.p] as Vec3 }));
  const moved = { id: "", tick: -1, delta: 0 };
  const approach = { firstTouch: -1, firstMotion: -1, depth: -Infinity, digit: -1, tick: -1 };
  let ledgerChange: number[] | null = null;
  const errors: Record<string, number> = {};
  const fail = (label: string) => { errors[label] ??= w.tick; };
  let grab = -1, release = -1, held = 0, full = 0, lift = 0, rest = 0, firstRest = -1, used = 0;
  let rawReach = 0, drawnReach = 0, felt = 0, head = Infinity, handsGap = Infinity, legacy = 0, thumb = 0;
  let preMove = 0, wristError = 0, nearestHigh = Infinity, firstSeat: Pose | null = null;
  const skin = { depth: -Infinity, tick: -1, digit: -1 }, seatedSkin = { ...skin };
  const stages: { tick: number; blend: number; local: Pose; curl: number[]; legacy: number; axial: number }[] = [];
  hands.add([{ do: "take", hand: side, thing: id }, { do: "look", hand: side },
    { do: "wait", seconds: 0.25 }, { do: "put", hand: side, at: [home[0], home[2]] }, { do: "rest", hand: side }]);
  let quiet = 0;
  while (w.tick - start < 1800 && quiet < 120) {
    engine.step(1);
    quiet = hands.idle() ? quiet + 1 : 0;
    const t = thing(), h = w.hands[side], m = moreOf(w)[side], input = engine.lastInputs!;
    const draw = builtHandPose(w, side), lean = sub(input.head.p, eyes);
    const space = clearances(w);
    head = Math.min(head, space.head); handsGap = Math.min(handsGap, space.hands);
    felt = Math.max(felt, underFelt(w, { port: tablePort }));
    for (const s of HAND_SIDES) {
      const raw = input.hands[s], shoulder = add(shoulderOf(s, config), lean);
      if (!raw.tracked || !w.hands[s].tracked || !raw.joints || raw.holds !== undefined || raw.sentTo !== undefined || input.presses.length) fail("input");
      rawReach = Math.max(rawReach, dist(raw.wrist.p, shoulder));
      drawnReach = Math.max(drawnReach, dist(builtHandPose(w, s).wrist.p, shoulder));
      if (w.hands[s].holds !== null && (s !== side || w.hands[s].holds !== id)) fail("otherGrip");
    }
    const ledger = account();
    if (ledger.some((n, i) => n !== before[i]) || w.game.pending?.actor !== "You" || w.game.pending.what !== "ante") {
      fail("ledger");
      ledgerChange ??= ledger;
    }
    for (const m0 of otherMoney) {
      const current = w.things.list.find(piece => piece.id === m0.id);
      if (!current || current.owner !== "You" || current.data.spot !== "pile") { fail("otherMoney"); continue; }
      const delta = dist(current.p, m0.p);
      if (delta > moved.delta) Object.assign(moved, { id: m0.id, tick: w.tick, delta });
    }
    if (t.owner !== "You" || t.data.spot !== "pile" || t.heldBy !== (h.holds === id ? side : null)) fail("ownership");
    if (h.holds !== id) {
      if (grab < 0) {
        preMove = Math.max(preMove, dist(t.p, home));
        const touch = rollSkin(side, draw, t);
        if (approach.firstTouch < 0 && touch.depth >= 0) approach.firstTouch = w.tick;
        if (approach.firstMotion < 0 && preMove > 0) approach.firstMotion = w.tick;
        if (touch.depth > approach.depth) Object.assign(approach, touch, { tick: w.tick });
      } else {
        if (release < 0) {
          release = w.tick;
          const raw = input.hands[side], curl = raw.curl;
          if (raw.pinch > handsTuning.releasePinch || (curl[2] + curl[3] + curl[4]) / 3 > handsTuning.releaseFist)
            fail("involuntary");
        }
        if (t.asleep && firstRest < 0) firstRest = w.tick;
        if (firstRest >= 0) rest = Math.max(rest, dist(home, t.p));
      }
      continue;
    }
    if (release >= 0) fail("regrab");
    if (grab < 0) grab = w.tick;
    held++;
    const settled = h.gripBlend === 1, shape = tablePort.shape(w, id)!, grip = gripFor(side, shape);
    if (t.where !== "hand" || grip.core !== "roll" || !m.wrapped || !m.thingInHand || !m.thingFrom || !shape.rollHalf)
      throw Error(JSON.stringify({ tick: w.tick, where: t.where, core: grip.core, wrapped: m.wrapped, from: m.thingFrom }));
    if (shape.rollHalf[0] !== half || shape.rollHalf[1] !== radius) fail("dimensions");
    nearestHigh = Math.min(nearestHigh, dist(m.thingFrom.p, highRollSeat(side, grip).p));
    const local = { p: toLocal(draw.wrist, t.p), q: qMul(qConj(draw.wrist.q), t.q) };
    wristError = Math.max(wristError, dist(t.p, toRoom(h.wrist, m.thingInHand.p)));
    lift = Math.max(lift, t.p[1] - home[1]);
    const curls = shownCurls(draw.pinch, draw.curl);
    const stock = depthInHeld(side, curls, m.thingInHand, shape, true, draw.around);
    const axis = rollSkin(side, draw, t);
    legacy = Math.max(legacy, stock);
    if (axis.depth > skin.depth) Object.assign(skin, axis, { tick: w.tick });
    if (!firstSeat) stages.push({ tick: w.tick, blend: h.gripBlend, local, curl: [...curls], legacy: stock, axial: axis.depth });
    if (settled) {
      firstSeat ??= local;
      full++;
      if (hands.doing()?.do === "look") used++;
      if (axis.depth > seatedSkin.depth) Object.assign(seatedSkin, axis, { tick: w.tick });
      thumb = Math.max(thumb, dist(thumbChain(side, draw.curl[0], draw.around)[3], grip.thumbSeat) - HAND.tipRadius);
    } else if (firstSeat) fail("reopenedBlend");
    for (const tier of tiers) tier.observe(night, draw, t, grip.thumbSeat, settled);
  }
  const end = thing(), final = dist(end.p, home), limits = checks.skinDeepMm / 1000;
  console.log("ORDINARY_ROLL_METRES", JSON.stringify({ seed, side, start, stop: w.tick, home, before, after: account(),
    grab, release, held, full, used, firstRest, preMove, lift, rest, final, where: end.where, asleep: end.asleep,
    rawReach, drawnReach, felt, handsGap, head, wristError, nearestHigh, legacy, thumb, skin, seatedSkin,
    approach, moved, ledgerChange, stages, errors, skipped: hands.skipped, clay: tiers.map(o => o.result) }));
  expect(quiet).toBe(120);
  expect(hands.skipped).toEqual([]);
  expect(errors).toEqual({});
  expect(grab).toBeGreaterThan(start);
  expect(release - grab).toBe(held);
  expect(firstRest).toBeGreaterThanOrEqual(release);
  expect(used).toBeGreaterThan(0);
  expect(lift).toBeGreaterThan(0.1);
  expect(nearestHigh).toBeGreaterThanOrEqual(1e-6);
  expect(held - full).toBeLessThanOrEqual(Math.round(checks.blendInSeconds * config.clock.tickHz));
  expect(Math.max(rawReach, drawnReach)).toBeLessThanOrEqual(SLEEVE.upperArmM + SLEEVE.forearmM);
  expect(Math.min(handsGap, head)).toBeGreaterThan(0);
  expect(wristError).toBeLessThanOrEqual(1e-6);
  expect(felt).toBeLessThanOrEqual(1e-6);
  expect(end).toMatchObject({ where: "table", heldBy: null, asleep: true, owner: "You", data: { spot: "pile" } });
  expect(Math.max(rest, final) * 1000).toBeLessThanOrEqual(checks.returnToleranceMm);
  expect(legacy).toBeLessThanOrEqual(limits);
  expect(thumb * 1000).toBeLessThanOrEqual(checks.thumbSeatMm);
  for (const { result } of tiers) {
    expect(result.held).toBe(held);
    expect(result.seated).toBe(full);
    expect(result.irregular).toBe(0);
    expect(result.seat * 1000).toBeLessThanOrEqual(checks.thumbSeatMm);
    expect(result.digits.depth, tierLabel(result.tier, "digit")).toBeLessThanOrEqual(limits);
  }
  // Additional geometry controls: neither the enclosing X cylinder nor
  // palm depth alone establishes a violation of the kit's finger clause.
  expect(skin.depth, "true-axis skin envelope").toBeLessThanOrEqual(limits);
  for (const { result } of tiers) expect(result.palm.depth, tierLabel(result.tier, "palm")).toBeLessThanOrEqual(limits);
});

function tierLabel(tier: string, part: string) { return `${tier} roll mesh vs ${part} clay`; }

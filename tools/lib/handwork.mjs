// Hand work from the seat, shared by tools/phase6takes.mjs and tools/phase7take.mjs (the lead's B8376, B8381,
// B8393, Dec 16, 2026: "use a true in-reach grip, aim the real nozzle from the seat with the actual wrist rotation
// and working trigger"; "measure BOTH arms throughout"; "use the game's own lean ... within reach every tick").
//
// Nothing here writes to the world. It gives a take's maker:
//   leaned(inputs)   the head of this tick by the game's own lean (src/hands/reach.ts: leanFor, shoulderPull, its
//                    numbers), after the wrist that is farther out. With lean false the head stays over the seat.
//   meter()          both wrists against their shoulders on every tick: the farthest, the ticks past the arm's two
//                    bones in runs, the wrist the tool leads itself, how far the eyes went; and the faults of it.
//   aimTurn(...)     the least turn of the wrist that puts the held thing's nozzle (src/shop/stream.ts, nozzleOf)
//                    on the middle of a man's head as drawn.
//   workPlan(...)    the led wrist's rows from the settled grip: to a working place within the arm, the finger's
//                    closings there, back to a place where the thing is kept in the hand; poseOf reads a tick of it.
//   closingRead(...) what the nozzle is on, read on the tick before the finger closes.
import { readFileSync } from "node:fs";
import { fromSrc } from "./src.mjs";
import { at } from "./paths.mjs";

export const HANDWORK = {
  /** The share of the arm's two bones the tool sends a working wrist out to, so the elbow keeps a bend. */
  workShare: 0.82,
  /** The farthest a wrist turns from the pose of its take to aim, degrees: past it the take is not an honest hand's. */
  turnMostDeg: 80,
  /** Ticks from the settled grip to the working place, from there to the first closing, and to the place it is kept after. */
  carryTicks: 50,
  settleTicks: 24,
  backTicks: 60,
  /** The share of the way the eyes go each tick to the man the thing is aimed at: the script's own gaze goes by the same share (src/hands/sources/scripted.ts). */
  gazeFollow: 0.16,
  /** The farthest the eyes may be off the man's head as the finger closes, degrees: past it he is not in the middle of the picture. */
  eyesOffMostDeg: 15,
};

const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const deg = (rad) => (rad * 180) / Math.PI;

/** The faults of a take's reach, from the meter's own measures (pure): a wrist past the arm on any tick, the eyes off the seat with no lean, a lean over the game's. */
export const reachFaultsOf = (r) => {
  const out = [];
  for (const sd of ["left", "right"]) {
    if (r[sd].ticksPastArm > 0) {
      const runs = r[sd].runsPastArm.map((x) => `ticks ${x.from} to ${x.to}, ${x.mostM} m, holding ${x.holds ?? "nothing"}`).join("; ");
      out.push(`the ${sd} wrist stood past the arm's ${r.armM} m from its shoulder for ${r[sd].ticksPastArm} ticks (${runs})${r.lean ? "" : ": not reached from the seat without the lean"}`);
    }
  }
  if (!r.lean && r.eyesMovedM > 1e-9) out.push(`the eyes moved ${r.eyesMovedM.toFixed(3)} m from their place over the seat`);
  if (r.lean && r.eyesMovedM > r.leanMostM + 1e-6) out.push(`the lean was ${r.eyesMovedM.toFixed(3)} m: over the game's ${r.leanMostM} m`);
  return out;
};

/**
 * The seat's hand work for one take. `lean` true: the game's own lean (REACH.on is set for the build; `restore()`
 * puts it back). `lean` false is the negative case kept on purpose: the head stays over the seat.
 */
export const handwork = async ({ lean = true } = {}) => {
  const { config } = await fromSrc("core", "config.ts");
  const { tablePort } = await fromSrc("hands", "table-port.ts");
  const { qMul, qNorm, qSlerp, qAngle, rot, lerp3 } = await fromSrc("hands", "math.ts");
  const { shoulderOf, SLEEVE } = await fromSrc("hands", "sleeve.ts");
  const { qFacing } = await fromSrc("hands", "skeleton.ts");
  // The shop's aimed nozzle (src/shop/stream.ts, its B8380): a tree that has none hears a man by nearness alone.
  const stream = await fromSrc("shop", "stream.ts").catch(() => null);
  const reachRule = await fromSrc("hands", "reach.ts");
  // Does the made-up player's script give the leaned head itself (src/hands/sources/scripted.ts drawing the body
  // by shoulderPull, the reader's a536151af)? Then his head is left as the game gives it and only measured.
  const scriptLeans = /\bshoulderPull\b/.test(readFileSync(at("src", "hands", "sources", "scripted.ts"), "utf8"));
  const reachWas = reachRule.REACH.on;
  reachRule.REACH.on = !!lean;
  const leanMostM = reachRule.REACH.leanMostM;
  let leanNow = [0, 0, 0];
  const armM = SLEEVE.upperArmM + SLEEVE.forearmM;
  const feltY = config.seat.tableHeightM;
  const seatHead = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];

  /** The shoulder of a side: its place over the seat, gone with the head by as much as the head is off its own. */
  const shoulderNow = (w, side) => {
    const S = shoulderOf(side, config);
    const h = w.hands.head.p;
    return [S[0] + h[0] - seatHead[0], S[1] + h[1] - seatHead[1], S[2] + h[2] - seatHead[2]];
  };

  /**
   * The man the eyes are on (null: where the script looks). A player looks at the man he aims a thing at: the head
   * turns to the middle of that man's head as drawn, by HANDWORK.gazeFollow of the way each tick, from where the
   * script had it looking; its place stays the lean's. Only inputs.head.q is written, the field the script's own
   * gaze writes.
   */
  let lookMan = null;
  let gazeNow = null;
  const lookAt = (man) => {
    lookMan = man ?? null;
  };
  const norm3 = (v) => {
    const l = Math.hypot(...v) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  };
  const gazed = (inputs, world) => {
    if (!world || (lookMan === null && gazeNow === null)) return inputs;
    const h = inputs.head;
    const fwd = rot(h.q, [0, 0, -1]);
    const own = [h.p[0] + fwd[0], h.p[1] + fwd[1], h.p[2] + fwd[2]];
    const man = lookMan ? world.men?.[lookMan]?.headDrawn?.p ?? null : null;
    if (gazeNow === null) gazeNow = own;
    gazeNow = lerp3(gazeNow, man ?? own, HANDWORK.gazeFollow);
    if (!man && d3(gazeNow, own) < 0.002) {
      gazeNow = null;
      return inputs;
    }
    inputs.head = { ...h, q: qNorm(qFacing(norm3([gazeNow[0] - h.p[0], gazeNow[1] - h.p[1], gazeNow[2] - h.p[2]]), [0, -1, 0.0001])) };
    return inputs;
  };
  /** How far the eyes are off the middle of a man's head as drawn, degrees. */
  const eyesOffDeg = (world, man) => {
    const head = man ? world.men?.[man]?.headDrawn?.p ?? null : null;
    if (!head) return null;
    const e = world.hands.head;
    const fwd = rot(e.q, [0, 0, -1]);
    const to = norm3([head[0] - e.p[0], head[1] - e.p[1], head[2] - e.p[2]]);
    return +deg(Math.acos(Math.max(-1, Math.min(1, fwd[0] * to[0] + fwd[1] * to[1] + fwd[2] * to[2])))).toFixed(1);
  };

  /** The head of this tick: over the seat, and with the lean gone after the wrist that is farther out, as the wrists are given; turned to the man looked at (lookAt), where `world` is given. */
  const leaned = (inputs, world = null, given = false) => {
    if (lean && given) {
      // the head is the game's own on this tick (a script that leans by itself): it is left as given, and the
      // tool's lean goes on from where the game has the body, so a hand-over either way moves no head.
      const h = inputs.head.p;
      leanNow = [h[0] - seatHead[0], h[1] - seatHead[1], h[2] - seatHead[2]].map((v) => (Math.abs(v) < 1e-6 ? 0 : +v.toFixed(6)));
    } else if (lean) leanIn(inputs);
    return gazed(inputs, world);
  };
  const leanIn = (inputs) => {
    const needs = ["left", "right"].map((sd) => reachRule.leanFor(shoulderOf(sd, config), inputs.hands[sd].wrist.p));
    let to = Math.hypot(...needs[0]) >= Math.hypot(...needs[1]) ? needs[0] : needs[1];
    const f = Math.hypot(...to);
    if (f > leanMostM) to = to.map((v) => (v * leanMostM) / f);
    leanNow = lerp3(leanNow, to, reachRule.REACH.headFollow);
    // the arm leads and the body follows, but never by more than the arm has: a wrist that would stand past
    // REACH.stretchM of its shoulder draws the body with it on that tick (the game's own shoulderPull).
    for (const sd of ["left", "right"]) {
      const S = shoulderOf(sd, config);
      const by = reachRule.shoulderPull([S[0] + leanNow[0], S[1] + leanNow[1], S[2] + leanNow[2]], inputs.hands[sd].wrist.p);
      leanNow = [leanNow[0] + by[0], leanNow[1] + by[1], leanNow[2] + by[2]];
    }
    const g = Math.hypot(...leanNow);
    if (g > leanMostM) leanNow = leanNow.map((v) => (v * leanMostM) / g);
    leanNow = leanNow.map((v) => (Math.abs(v) < 1e-6 ? 0 : +v.toFixed(6)));
    inputs.head = { ...inputs.head, p: [seatHead[0] + leanNow[0], seatHead[1] + leanNow[1], seatHead[2] + leanNow[2]] };
    return inputs;
  };

  /**
   * Both arms on every tick. `read(world, t, led)` is called once a tick after the step; `led` names the side of
   * the wrist the tool leads itself on that tick, or null.
   */
  const meter = () => {
    const reach = { armM, left: { mostM: 0, tick: 0, ticksPastArm: 0, runs: [] }, right: { mostM: 0, tick: 0, ticksPastArm: 0, runs: [] }, ownMostM: 0, ownTick: null, eyesMovedM: 0 };
    const read = (world, t, led = null) => {
      for (const side of ["left", "right"]) {
        const far = d3(world.hands[side].wrist.p, shoulderNow(world, side));
        if (far > reach[side].mostM) { reach[side].mostM = far; reach[side].tick = t; }
        if (far > armM) {
          reach[side].ticksPastArm += 1;
          const runs = reach[side].runs;
          const run = runs[runs.length - 1];
          if (run && run.to === t - 1) { run.to = t; run.mostM = Math.max(run.mostM, +far.toFixed(4)); }
          else runs.push({ from: t, to: t, mostM: +far.toFixed(4), holds: world.hands[side].holds ?? null });
        }
        if (led === side && far > reach.ownMostM) { reach.ownMostM = far; reach.ownTick = t; }
      }
      reach.eyesMovedM = Math.max(reach.eyesMovedM, d3(world.hands.head.p, seatHead));
    };
    const measures = () => ({
      armM,
      left: { mostM: +reach.left.mostM.toFixed(4), tick: reach.left.tick, ticksPastArm: reach.left.ticksPastArm, runsPastArm: reach.left.runs },
      right: { mostM: +reach.right.mostM.toFixed(4), tick: reach.right.tick, ticksPastArm: reach.right.ticksPastArm, runsPastArm: reach.right.runs },
      ledMostM: +reach.ownMostM.toFixed(4),
      ledTick: reach.ownTick,
      eyesMovedM: +reach.eyesMovedM.toFixed(6),
      lean: !!lean,
      leanMostM: lean ? leanMostM : 0,
      // the page that draws a take takes the shoulders from the take's own head (src/capture/takebody.ts): no query
      pageAsks: null,
    });
    /** BOTH ARMS, EVERY TICK: every reach of the take counts as the tool's do, the made-up player's own with it. */
    const faults = () => reachFaultsOf(measures());
    return { reach, read, faults, measures };
  };

  /** How far a round body (radius about its own up, half height along it) at `p`, turned `q`, reaches down from its middle, metres. */
  const reachDown = (shape, q) => {
    const up = rot(q, [0, 1, 0]);
    return shape.halfHeight * Math.abs(up[1]) + shape.radius * Math.sqrt(Math.max(0, 1 - up[1] * up[1]));
  };
  /** The least the held thing must stand over the felt while the tool leads it, metres. */
  const CLEAR_M = 0.02;
  /** How far the wrist at `p`, turned `q`, must rise for the thing in it (`inHand`, `shape`) to clear the felt by CLEAR_M: 0 where it does. */
  const riseFor = (p, q, inHand, shape) => {
    const low = p[1] + rot(q, inHand.p)[1] - reachDown(shape, qMul(q, inHand.q)) - feltY;
    return low >= CLEAR_M ? 0 : CLEAR_M - low;
  };

  /** The turn of the wrist at `p` that puts the held thing's nozzle on the middle of the man's head as drawn: the least turn from `base`. */
  const aimTurn = (w, side, p, base, man) => {
    const inHand = w.hands.more?.[side]?.thingInHand;
    const head = w.men?.[man]?.headDrawn?.p;
    const held = w.things.list.find((x) => x.id === w.hands[side].holds);
    if (!stream || !inHand || !head || !held) return base;
    let q = base;
    for (let i = 0; i < 4; i++) {
      const thing = { kind: held.kind, p: [p[0] + rot(q, inHand.p)[0], p[1] + rot(q, inHand.p)[1], p[2] + rot(q, inHand.p)[2]], q: qMul(q, inHand.q) };
      const nozzle = stream.nozzleOf(thing);
      if (!nozzle) return base;
      const to = [head[0] - nozzle.from[0], head[1] - nozzle.from[1], head[2] - nozzle.from[2]];
      const n = Math.hypot(to[0], to[1], to[2]) || 1;
      const b = [to[0] / n, to[1] / n, to[2] / n];
      const a = nozzle.along;
      const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      // the least turn that takes `a` to `b`; where they are opposite, half a turn about the room's up
      const turn = dot < -0.999999 ? [0, 1, 0, 0] : qNorm([c[0], c[1], c[2], 1 + dot]);
      q = qNorm(qMul(turn, q));
    }
    return q;
  };

  /**
   * The led wrist's plan, made on the tick the grip is settled. `from` is the wrist as the source last gave it
   * ({ p, q }); `man` names who the nozzle is turned on, or null; `closings` are [ticks after the settle, ticks
   * closed] rows. Rows { k, p, q | aim } by ticks from the plan's first; `pinch` rows [k, 0 | 1].
   */
  const workPlan = (world, { side, man = null, thingId, from, closings, endPad = 30 }) => {
    const S = shoulderOf(side, config); // the work is done from the seat: the body has sat back by then
    const sign = side === "left" ? -1 : 1;
    const q0 = from.q;
    const shape = tablePort.shape(world, thingId);
    const body = shape ? { radius: shape.radius, halfHeight: shape.halfHeight } : { radius: 0.1, halfHeight: 0.1 };
    const inHand = world.hands.more[side].thingInHand;
    /** A place `out` from the shoulder, `across` (to that hand's own side) and `down` from it, raised until the held thing clears the felt by 20 mm. */
    const placeFor = (out, across, down, turn) => {
      let y = S[1] - down;
      let p = S;
      for (let i = 0; i < 4; i++) {
        const dy = y - S[1];
        const flat = Math.sqrt(Math.max(0, out * out - dy * dy));
        const head = man ? world.men[man].headDrawn?.p : null;
        const to = head ? [head[0] - S[0], head[2] - S[2]] : [sign * across, -1];
        const n = Math.hypot(to[0], to[1]) || 1;
        p = [S[0] + (to[0] / n) * flat, y, S[2] + (to[1] / n) * flat];
        const rise = riseFor(p, turn(p), inHand, body);
        if (rise <= 0) break;
        y = Math.min(S[1] + out * 0.6, y + rise);
      }
      return p;
    };
    const aimed = (p) => (man ? aimTurn(world, side, p, q0, man) : q0);
    const P = placeFor(armM * HANDWORK.workShare, 0.05, 0.02, aimed);
    const K = placeFor(armM * 0.72, 0.1, 0.08, () => q0);
    const k1 = HANDWORK.carryTicks;
    const kW = k1 + HANDWORK.settleTicks;
    const last = closings[closings.length - 1];
    const kEnd = kW + last[0] + last[1] + endPad;
    const pinch = [[0, 0]];
    for (const [at, ticks] of closings) pinch.push([kW + at, 1], [kW + at + ticks, 0]);
    const row = (k, p) => (man ? { k, p, aim: man } : { k, p, q: q0 });
    return {
      side,
      // the thing in the hand, for the felt's clearance on every led tick (poseOf)
      clear: { inHand: { p: [...inHand.p], q: [...inHand.q] }, body },
      rows: [{ k: 0, p: from.p, q: q0 }, row(k1, P), row(kEnd, P), { k: kEnd + HANDWORK.backTicks, p: K, q: q0 }],
      pinch,
      kW,
      kEnd,
      ticks: kEnd + HANDWORK.backTicks + 10,
      closeAt: closings.map(([at]) => kW + at),
      place: { p: P.map((x) => +x.toFixed(4)), fromShoulderM: +d3(P, S).toFixed(4) },
      kept: { p: K.map((x) => +x.toFixed(4)), fromShoulderM: +d3(K, S).toFixed(4) },
      turnDeg: +deg(qAngle(q0, aimed(P))).toFixed(1),
    };
  };

  /**
   * The led wrist `k` ticks into its plan: { p, q, pinch }. Between two rows the place and the turn go smoothly.
   * The aim follows the man's head as it moves (he flinches under the blast), and a turn that would dip the thing
   * into the felt raises the wrist by as much as keeps it CLEAR_M over it: none of that at the plan's first tick
   * (the grip as the script settled it), all of it from the working place on.
   */
  const poseOf = (w, plan, k) => {
    const rows = plan.rows;
    const turnOf = (row, p) => (row.aim ? aimTurn(w, plan.side, p, rows[0].q, row.aim) : row.q);
    let pinch = 0;
    for (const [at, v] of plan.pinch) if (at <= k) pinch = v;
    const cleared = (p, q) => {
      if (!plan.clear) return p;
      const rise = riseFor(p, q, plan.clear.inHand, plan.clear.body) * smooth(k / Math.max(1, rows[1].k));
      return rise > 0 ? [p[0], p[1] + rise, p[2]] : p;
    };
    // the turn is read again at the raised place, so the nozzle stays on the head it is aimed at
    const at = (turnAt, p0) => {
      const p = cleared(p0, turnAt(p0));
      return { p, q: turnAt(p), pinch };
    };
    let a = rows[0];
    for (const b of rows) {
      if (b.k > k) {
        const u = smooth((k - a.k) / (b.k - a.k));
        const from = a;
        return at((p) => qSlerp(turnOf(from, p), turnOf(b, p), u), lerp3(a.p, b.p, u));
      }
      a = b;
    }
    const last = a;
    return at((p) => turnOf(last, p), a.p);
  };

  /** What the nozzle is on, read on the tick before the index finger closes (the engine reads the same pose). `t` is that closing's tick. */
  const closingRead = (world, { side, man, item, t }) => {
    const th = world.hands.more?.[side]?.thing ?? null;
    const head = man ? world.men[man].headDrawn?.p : null;
    const read = stream && th ? stream.streamRead(world, { kind: item, p: th.p, q: th.q }) : null;
    const mine = read ? read.find((r) => r.man === man) ?? null : null;
    return {
      tick: t,
      thingToHeadM: th && head ? +d3(th.p, head).toFixed(4) : null,
      leanM: +d3(world.hands.head.p, seatHead).toFixed(4),
      eyesOffDeg: eyesOffDeg(world, man),
      wristFromShoulderM: +d3(world.hands[side].wrist.p, shoulderNow(world, side)).toFixed(4),
      nozzle: mine ? { alongM: +mine.alongM.toFixed(4), offDeg: +mine.offDeg.toFixed(2), inside: mine.inside } : null,
      named: stream && th ? stream.manInStream(world, { kind: item, p: th.p, q: th.q }) : null,
    };
  };

  /**
   * How far over the felt the held thing stands, mm, where it is over the table (null where it is not): `ball` by
   * the ball of its largest half size about its middle (the bound a fault is counted by: it holds at any turn),
   * `shape` by its own round body at the turn it has (radius about its own up, half height along it).
   */
  const overFelt = (world, side, thingId) => {
    const th = world.hands.more?.[side]?.thing ?? null;
    const shape = tablePort.shape(world, thingId);
    if (!th || !shape || Math.hypot(th.p[0], th.p[2]) >= config.seat.tableDiameterM / 2) return null;
    return {
      ball: Math.round((th.p[1] - Math.max(shape.radius, shape.halfHeight, shape.halfLength ?? 0) - feltY) * 1000),
      shape: Math.round((th.p[1] - reachDown(shape, th.q) - feltY) * 1000),
    };
  };
  const overFeltMm = (world, side, thingId) => overFelt(world, side, thingId)?.ball ?? null;

  return {
    lean: !!lean,
    scriptLeans,
    armM,
    feltY,
    seatHead,
    leanMostM,
    stream,
    shoulderNow,
    leaned,
    meter,
    aimTurn,
    workPlan,
    poseOf,
    closingRead,
    lookAt,
    eyesOffDeg,
    overFelt,
    overFeltMm,
    restore: () => {
      reachRule.REACH.on = reachWas;
    },
  };
};

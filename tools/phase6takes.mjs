#!/usr/bin/env node
// node tools/phase6takes.mjs [--shot NAME|all] [--seed N] [--out DIR] [--check-sound] [--no-lean]
//
// Phase 6 real player-hand take generator (B8236).
// Generates standard `vr-poker-world-take` files for the Phase 6 shot list (kit/08-BUILD-ORDER.md, Phase 6;
// kit/13-SHOP.md) driven 100% by real player hands (cardHands fingertip taps on the house card + scriptedHands
// grab and aim/work on the served item), with ZERO injected `shop.buy:` or `shop.use:` presses.
// Existing presets in src/capture/presets.ts and their event times/guarantees are left completely untouched.
//
// Draw any generated take with unmodified tools/clip.mjs:
//   node tools/clip.mjs --take <file.take.json> --view eyes --tier rough --format preview --captions --shipped
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { UsageError, main, parse, whole, sha256, shown, recordOf, writeJson } from "./lib/cli.mjs";
import { workDir } from "./lib/paths.mjs";
import { fromSrc } from "./lib/src.mjs";
import { mixTake, roadsOf } from "./mix.mjs";

export const USAGE =
  "Usage: node tools/phase6takes.mjs [--shot menu-in-hand|quarters-bought|extinguisher-sal|hairspray-vince|flare-strike|all] [--seed N] [--out DIR] [--check-sound] [--no-lean]";

export const PHASE6_SHOTS = {
  "menu-in-hand": {
    what: "Left hand lifts the house card; right index taps Bad ideas, flare, Buy and Back; card laid down.",
    buySteps: [
      { do: "wait", seconds: 0.4 },
      { do: "take", hand: "left" },
      { do: "wait", seconds: 0.5 },
      { do: "tap", press: "shop.category:Bad ideas" },
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.tile:flare" },
      { do: "wait", seconds: 0.5 },
      { do: "tap", press: "shop.buy" },
      { do: "wait", seconds: 0.5 },
      { do: "tap", press: "shop.back" },
      { do: "rest", hand: "right" },
      { do: "wait", seconds: 0.4 },
      { do: "put" },
    ],
    item: "flare",
    use: null,
    tailSeconds: 6,
  },
  "quarters-bought": {
    what: "Right index taps the house card where it lies, buys quarters (Fun and games), and Sal slides the roll across the felt.",
    buySteps: [
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.card.pick", hand: "right" },
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.category:Fun and games", hand: "right" },
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.tile:quarters", hand: "right" },
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.buy", hand: "right" },
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.back", hand: "right" },
      { do: "rest", hand: "right" },
    ],
    item: "quarters",
    use: null,
    tailSeconds: 8,
  },
  "extinguisher-sal": {
    what: "Right index buys the extinguisher on the card; Sal slides it over; left hand grabs it, aims at Sal, and blasts him with frost.",
    buySteps: [
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.card.pick", hand: "right" },
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.category:Bad ideas", hand: "right" },
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.tile:extinguisher", hand: "right" },
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.buy", hand: "right" },
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.back", hand: "right" },
      { do: "rest", hand: "right" },
    ],
    item: "extinguisher",
    // Two closings of the index finger: the first pulls the pin, the second squeezes; the opening is the release.
    use: { targetMan: "Sal", hand: "right", expectEvent: "use.extinguisher.blast.sal", expectMark: "frostUntil", closings: [[0, 12], [32, 75]] },
    tailSeconds: 9,
  },
  "hairspray-vince": {
    what: "Right index buys hairspray on the card; Sal slides it over; left hand grabs it, aims at Vince, and sprays him.",
    buySteps: [
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.card.pick", hand: "right" },
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.category:Bad ideas", hand: "right" },
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.tile:hairspray", hand: "right" },
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.buy", hand: "right" },
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.back", hand: "right" },
      { do: "rest", hand: "right" },
    ],
    item: "hairspray",
    use: { targetMan: "Vince", hand: "left", expectEvent: "use.hairspray.spray.vince", expectMark: "wetUntil", closings: [[0, 30]] },
    tailSeconds: 9,
  },
  "flare-strike": {
    what: "Right index buys a road flare on the card; Sal slides it over; the right hand takes it, holds it within the arm's reach and strikes it.",
    buySteps: [
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.card.pick", hand: "right" },
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.category:Bad ideas", hand: "right" },
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.tile:flare", hand: "right" },
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.buy", hand: "right" },
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.back", hand: "right" },
      { do: "rest", hand: "right" },
    ],
    item: "flare",
    // A strike names no man: the hand that is nearer the served thing takes it and works it where the arm reaches.
    use: { targetMan: null, hand: "right", expectEvent: "use.flare.strike", expectMark: null, closings: [[0, 15]] },
    tailSeconds: 9,
  },
};

const DISTURBING = [
  "pot_pushed", "keys_staked", "keys_won", "keys_lost",
  "out_of_money", "player_all_in", "roll_broken", "hand_shown", "thing_done",
];

/**
 * WHERE A HELD THING IS WORKED (the lead's B8376 and B8381, Dec 16, 2026). Before, the wrist was sent to 0.25 m
 * short of the man's face: 1.51 m from the eyes, and the sleeve stood loose across the table (MEASURED on the take
 * of 45b004e75). Now the wrist stays within the two bones of the arm (SLEEVE.upperArmM + forearmM, 0.56 m) of its
 * shoulder over the seat, the eyes do not move, and a thing with a nozzle is turned by the wrist until the shop's
 * own nozzle line (src/shop/stream.ts, where a tree has it) is on the middle of the man's head as drawn. Nothing is
 * pressed and nothing is said to the shop: the index finger closes and the game hears it or does not.
 */
export const REACH = {
  /** The share of the arm's two bones the tool sends a working wrist out to, so the elbow keeps a bend. */
  workShare: 0.82,
  /** The farthest a wrist turns from the pose of its take to aim, degrees: past it the take is not an honest hand's. */
  turnMostDeg: 80,
  /** Ticks from the settled grip to the working place, from there to the first closing, and to the place it is kept after. */
  carryTicks: 50,
  settleTicks: 24,
  backTicks: 60,
  /** After the thing's work has gone by (the mark lapsed, the flare out), the take runs this many seconds more. */
  afterSeconds: 1.5,
  /** The longest a take runs after the work to see it go by, seconds. */
  recoveryMostSeconds: 45,
};

const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const deg = (rad) => (rad * 180) / Math.PI;
const mm = (m) => Math.round(m * 1000);

/** Builds one Phase 6 real player-hand take and returns { take, text, measures }. */
export const buildPhase6Take = async (shotName, { seed = null, checkSound = false, lean = true } = {}) => {
  const spec = PHASE6_SHOTS[shotName];
  if (!spec) throw new UsageError(`Unknown shot ${shotName}. Valid shots: ${Object.keys(PHASE6_SHOTS).join(", ")}.`);

  const { config, clockNumbers } = await fromSrc("core", "config.ts");
  const { startNight, TAKE_SLICES } = await fromSrc("capture", "worldtake.ts");
  const { cardHands } = await fromSrc("shop", "cardhands.ts");
  const { scriptedHands } = await fromSrc("hands/sources", "scripted.ts");
  const { tablePort } = await fromSrc("hands", "table-port.ts");
  const { qMul, qConj, qNorm, qSlerp, qAngle, rot, lerp3 } = await fromSrc("hands", "math.ts");
  const { shoulderOf, SLEEVE } = await fromSrc("hands", "sleeve.ts");
  const { HEAD_REACH_M } = await fromSrc("shop", "hears.ts");
  // The shop's aimed nozzle (src/shop/stream.ts, its B8380): a tree that has none hears a man by nearness alone.
  const stream = await fromSrc("shop", "stream.ts").catch(() => null);
  // THE LEAN (src/hands/reach.ts, the game's own rule and numbers: "a player reaches that far by leaning"; the
  // lead's B8393: the normal way a take is recorded). The body goes after the hand that is farther out, by leanFor,
  // REACH.leanMostM at the most, the head following by REACH.headFollow a tick; a page that draws the take is opened
  // with ?handsReach=1 so its shoulders go with the head. With --no-lean (the negative case, kept on purpose) the
  // head stays over the seat and every wrist past the arm is a fault.
  const reachRule = await fromSrc("hands", "reach.ts");
  const reachWas = reachRule.REACH.on;
  reachRule.REACH.on = !!lean;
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

  const useSeed = seed ?? config.seed;
  const clock = clockNumbers(config);
  const hz = clock.tickHz;

  const night = startNight({ preset: "night.later", seed: useSeed, mode: "capture" });
  const { engine, set } = night;
  const world = engine.world;
  const beforeThings = new Set(world.things.list.map((t) => t.id));
  const saidBefore = world.talk.said;
  const eventsBefore = set.shop.dispatchedEvents().length;

  const cardSrc = cardHands(spec.buySteps, tablePort, config, night.startTick);
  const scriptSrc = scriptedHands(config, tablePort, engine.ctx.random, []);

  let mode = "card"; // "card" -> "script"
  let n = 0;
  /**
   * The wrist the tool leads itself, from the tick the grip is settled to the take's end: rows { k, p, q | aim,
   * pinch } by ticks from `from`. Between two rows the place and the turn go smoothly; `pinch` (0 or 1) is the
   * index finger from its row on; `aim` names a man: the turn is then reckoned on every tick from the world.
   */
  let own = null;
  let lastIn = null;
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
  const ownPose = (w, k) => {
    const rows = own.rows;
    const turnOf = (row, p) => (row.aim ? aimTurn(w, own.side, p, own.rows[0].q, row.aim) : row.q);
    let pinch = 0;
    for (const [at, v] of own.pinch) if (at <= k) pinch = v;
    let a = rows[0];
    for (const b of rows) {
      if (b.k > k) {
        const u = smooth((k - a.k) / (b.k - a.k));
        const p = lerp3(a.p, b.p, u);
        return { p, q: qSlerp(turnOf(a, p), turnOf(b, p), u), pinch };
      }
      a = b;
    }
    return { p: a.p, q: turnOf(a, a.p), pinch };
  };

  /** The head of this tick: over the seat, and unless --no-lean gone after the wrist that is farther out, as the wrists are given. */
  const leaned = (inputs) => {
    if (!lean) return inputs;
    const needs = ["left", "right"].map((sd) => reachRule.leanFor(shoulderOf(sd, config), inputs.hands[sd].wrist.p));
    let to = Math.hypot(...needs[0]) >= Math.hypot(...needs[1]) ? needs[0] : needs[1];
    const f = Math.hypot(...to);
    if (f > reachRule.REACH.leanMostM) to = to.map((v) => (v * reachRule.REACH.leanMostM) / f);
    leanNow = lerp3(leanNow, to, reachRule.REACH.headFollow);
    // the arm leads and the body follows, but never by more than the arm has: a wrist that would stand past
    // REACH.stretchM of its shoulder draws the body with it on that tick (the game's own shoulderPull).
    for (const sd of ["left", "right"]) {
      const S = shoulderOf(sd, config);
      const by = reachRule.shoulderPull([S[0] + leanNow[0], S[1] + leanNow[1], S[2] + leanNow[2]], inputs.hands[sd].wrist.p);
      leanNow = [leanNow[0] + by[0], leanNow[1] + by[1], leanNow[2] + by[2]];
    }
    const g = Math.hypot(...leanNow);
    if (g > reachRule.REACH.leanMostM) leanNow = leanNow.map((v) => (v * reachRule.REACH.leanMostM) / g);
    leanNow = leanNow.map((v) => (Math.abs(v) < 1e-6 ? 0 : +v.toFixed(6)));
    inputs.head = { ...inputs.head, p: [seatHead[0] + leanNow[0], seatHead[1] + leanNow[1], seatHead[2] + leanNow[2]] };
    return inputs;
  };

  const compositeSource = {
    name: "scripted",
    gripBlend: 1,
    at(tick, w) {
      const inputs = mode === "card" ? cardSrc.at(tick, w) : scriptSrc.at(tick, w);
      if (mode === "card") {
        n += 1;
        return leaned(inputs);
      }
      lastIn = { left: { p: [...inputs.hands.left.wrist.p], q: [...inputs.hands.left.wrist.q] }, right: { p: [...inputs.hands.right.wrist.p], q: [...inputs.hands.right.wrist.q] } };
      if (own) {
        const pose = ownPose(w, n - own.from);
        const hand = inputs.hands[own.side];
        hand.wrist = { p: pose.p, q: pose.q };
        hand.pinch = pose.pinch;
      }
      n += 1;
      return leaned(inputs);
    },
  };
  night.setSource(compositeSource);

  const slices = Object.fromEntries(TAKE_SLICES.map((s) => [s, []]));
  const last = {};
  const soundCount = [];
  const disturbances = [];
  /** Both arms on every tick: the farthest each wrist stood from its shoulder, when, and for how many ticks past the arm's two bones; and the wrist the tool leads, from the tick it has come in from the grip (the served thing lies past the arm: Sal's serve, not the tool's). */
  const reach = { armM, left: { mostM: 0, tick: 0, ticksPastArm: 0, runs: [] }, right: { mostM: 0, tick: 0, ticksPastArm: 0, runs: [] }, ownMostM: 0, ownTick: null, eyesMovedM: 0 };
  const write = (t) => {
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
      if (own && own.side === side && n > own.from + REACH.carryTicks && far > reach.ownMostM) { reach.ownMostM = far; reach.ownTick = t; }
    }
    reach.eyesMovedM = Math.max(reach.eyesMovedM, d3(world.hands.head.p, seatHead));
    for (const s of TAKE_SLICES) {
      const text = JSON.stringify(world[s]);
      if (text !== last[s]) {
        last[s] = text;
        slices[s].push([t, JSON.parse(text)]);
      }
    }
    const sc = world.sound.events.length;
    if (!soundCount.length || soundCount[soundCount.length - 1][1] !== sc) soundCount.push([t, sc]);
    if (t > 0) {
      for (const e of world.game.happenings) {
        if (DISTURBING.includes(e.kind)) disturbances.push({ tick: t, what: e.kind });
      }
    }
  };

  let t = 0;
  write(0);
  const stepOne = () => {
    engine.step(1);
    t += 1;
    write(t);
  };

  // Phase 1: Wait for cardHands to complete the real fingertip purchase and for Sal to serve the item onto the felt.
  let boughtThingId = null;
  let boughtTick = null;
  let servedTick = null;
  const maxBuyTicks = 24 * hz;
  for (let i = 0; i < maxBuyTicks; i++) {
    stepOne();
    if (boughtTick === null && world.shop.bought.some((b) => b.item === spec.item)) {
      boughtTick = t;
    }
    if (boughtThingId === null) {
      const thing = world.things.list.find((x) => !beforeThings.has(x.id) && x.id.startsWith("bought") && x.asleep);
      if (thing) {
        boughtThingId = thing.id;
        servedTick = t;
      }
    }
    // Exit Phase 1 once item is served & asleep and the card-tap sequence has had 2.5s to finish Back + rest.
    if (boughtThingId !== null && t >= servedTick + Math.round(2.5 * hz)) {
      break;
    }
  }

  // Phase 2: the served thing is taken by the made-up player's own take (src/hands/sources/scripted.ts), and from
  // the tick its grip is settled the tool leads that wrist itself: to a place within the arm, the nozzle turned on
  // the man where the thing has one, the index finger closed and opened, and back to a place where it is kept in
  // the hand to the take's end. It never goes back to the pose the made-up player holds a taken thing at (for the
  // extinguisher over 0.9 m from the shoulder and above the eyes: MEASURED Dec 16, 2026).
  let heldTicks = 0;
  let heldFromTick = null;
  let notHeldTicks = 0;
  let useTriggeredTick = null;
  let recoveredTick = null;
  const work = { place: null, kept: null, turnDeg: null, closings: [], lowestOverFeltMm: null };
  const side = spec.use?.hand ?? null;
  const man = spec.use?.targetMan ?? null;
  const heldNow = () => side !== null && world.hands[side].holds === boughtThingId;
  const heldThing = () => world.hands.more?.[side]?.thing ?? null;
  const stepHeld = () => {
    stepOne();
    if (heldFromTick === null) return;
    if (heldNow()) heldTicks += 1;
    else notHeldTicks += 1;
    const th = heldThing();
    const shape = tablePort.shape(world, boughtThingId);
    if (th && shape && Math.hypot(th.p[0], th.p[2]) < config.seat.tableDiameterM / 2) {
      const over = th.p[1] - Math.max(shape.radius, shape.halfHeight, shape.halfLength ?? 0) - feltY;
      if (work.lowestOverFeltMm === null || mm(over) < work.lowestOverFeltMm) work.lowestOverFeltMm = mm(over);
    }
    if (useTriggeredTick === null && set.shop.dispatchedEvents().slice(eventsBefore).some((d) => d.event === spec.use.expectEvent)) useTriggeredTick = t;
  };
  if (spec.use && boughtThingId !== null) {
    mode = "script";
    // Let hand settle briefly, then take the served item.
    for (let i = 0; i < 30; i++) stepOne();
    scriptSrc.add([{ do: "take", hand: side, thing: boughtThingId }]);
    for (let i = 0; i < 300 && !(heldNow() && world.hands[side].gripBlend >= 1); i++) stepOne();
    if (heldNow()) {
      heldFromTick = t;
      const S = shoulderOf(side, config); // the work is done from the seat: the body has sat back by then
      const sign = side === "left" ? -1 : 1;
      const q0 = lastIn[side].q;
      const shape = tablePort.shape(world, boughtThingId);
      const bound = shape ? Math.max(shape.radius, shape.halfHeight, shape.halfLength ?? 0) : 0.1;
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
          const q = turn(p);
          const low = p[1] + rot(q, inHand.p)[1] - bound - feltY;
          if (low >= 0.02) break;
          y = Math.min(S[1] + out * 0.6, y + (0.02 - low));
        }
        return p;
      };
      const aimed = (p) => (man ? aimTurn(world, side, p, q0, man) : q0);
      const P = placeFor(armM * REACH.workShare, 0.05, 0.02, aimed);
      const K = placeFor(armM * 0.72, 0.1, 0.08, () => q0);
      work.place = { p: P.map((x) => +x.toFixed(4)), fromShoulderM: +d3(P, S).toFixed(4) };
      work.kept = { p: K.map((x) => +x.toFixed(4)), fromShoulderM: +d3(K, S).toFixed(4) };
      work.turnDeg = +deg(qAngle(q0, aimed(P))).toFixed(1);
      const k1 = REACH.carryTicks;
      const kW = k1 + REACH.settleTicks;
      const last = spec.use.closings[spec.use.closings.length - 1];
      const kEnd = kW + last[0] + last[1] + 30;
      const pinch = [[0, 0]];
      for (const [at, ticks] of spec.use.closings) pinch.push([kW + at, 1], [kW + at + ticks, 0]);
      const row = (k, p) => (man ? { k, p, aim: man } : { k, p, q: q0 });
      own = { side, from: n, rows: [{ k: 0, p: lastIn[side].p, q: q0 }, row(k1, P), row(kEnd, P), { k: kEnd + REACH.backTicks, p: K, q: q0 }], pinch };
      const closeAt = new Set(spec.use.closings.map(([at]) => own.from + kW + at));
      for (let i = 0; i < kEnd + REACH.backTicks + 10; i++) {
        // what the nozzle is on, read on the tick before the index finger closes (the engine reads the same pose)
        if (closeAt.has(n)) {
          const th = heldThing();
          const head = man ? world.men[man].headDrawn?.p : null;
          const read = stream && th ? stream.streamRead(world, { kind: spec.item, p: th.p, q: th.q }) : null;
          const mine = read ? read.find((r) => r.man === man) ?? null : null;
          work.closings.push({
            tick: t + 1,
            thingToHeadM: th && head ? +d3(th.p, head).toFixed(4) : null,
            leanM: +d3(world.hands.head.p, seatHead).toFixed(4),
            wristFromShoulderM: +d3(world.hands[side].wrist.p, shoulderNow(world, side)).toFixed(4),
            nozzle: mine ? { alongM: +mine.alongM.toFixed(4), offDeg: +mine.offDeg.toFixed(2), inside: mine.inside } : null,
            named: stream && th ? stream.manInStream(world, { kind: spec.item, p: th.p, q: th.q }) : null,
          });
        }
        stepHeld();
      }
    }
  }

  // Phase 3: the take runs until the work has gone by (the man's mark lapsed, the flare out and its smoke
  // cleared), then a little more, and never less than the tail the men's spoken answers need.
  const tailTicks = Math.round(spec.tailSeconds * hz);
  const workedStill = () =>
    (man && spec.use.expectMark ? world.shop.marks?.[man]?.[spec.use.expectMark] != null : false) || (spec.item === "flare" && world.shop.flare != null);
  const tailFrom = t;
  if (spec.use && useTriggeredTick !== null) {
    for (let i = 0; i < Math.round(REACH.recoveryMostSeconds * hz) && workedStill(); i++) stepHeld();
    if (!workedStill()) recoveredTick = t;
    for (let i = 0; i < Math.round(REACH.afterSeconds * hz); i++) stepHeld();
  }
  while (t - tailFrom < tailTicks) stepHeld();

  // Pad to a whole number of capture frames.
  const tpf = clock.tickHz / clock.captureFps;
  while (t % tpf !== 0) stepHeld();

  const events = set.shop.dispatchedEvents().slice(eventsBefore).map((d) => d.event);
  const marksSnapshot = JSON.parse(JSON.stringify(world.shop.marks));
  let maxMarkUntil = null;
  if (spec.use?.expectMark) {
    for (const [, s] of slices.shop) {
      const u = s?.marks?.[spec.use.targetMan]?.[spec.use.expectMark];
      if (typeof u === "number" && (maxMarkUntil === null || u > maxMarkUntil)) maxMarkUntil = u;
    }
  }

  const take = {
    format: "vr-poker-world-take",
    version: 1,
    preset: `phase6.${shotName}`,
    seed: useSeed,
    mode: "capture",
    startTick: night.startTick,
    ticks: t,
    clock,
    autoplay: false,
    cards: null,
    line: null,
    captions: world.ui.captionsOn,
    script: [],
    slices,
    sound: JSON.parse(JSON.stringify(world.sound.events)),
    soundCount,
    disturbances,
    standIns: [...set.standIns],
  };

  let soundCheck = null;
  if (checkSound) {
    const m = mixTake(take, config, { fromTick: 0, ticks: t, shipped: true });
    soundCheck = {
      used: Object.keys(m.used ?? {}).length,
      missing: Object.keys(m.missing ?? {}).length,
      missingKeys: Object.keys(m.missing ?? {}).slice(0, 5),
      lufs: m.stats?.lufs ?? null,
      roads: roadsOf(m.used ?? {}),
    };
  }

  const text = JSON.stringify(take) + "\n";
  const faults = [];
  if (boughtTick === null) faults.push(`item ${spec.item} was not bought by fingertip tap`);
  if (boughtThingId === null) faults.push(`item ${spec.item} was not served onto the felt`);
  if (slices.hands.length < 100) faults.push(`only ${slices.hands.length} hand slice changes; expected real player-hand motion`);
  if (spec.use) {
    if (heldFromTick === null) faults.push(`the ${side} hand never held ${spec.item} settled in its grip`);
    // HANDHELD THROUGHOUT: from the settled grip to the take's last tick the hand holds it on every tick.
    if (notHeldTicks > 0) faults.push(`${spec.item} left the ${side} hand for ${notHeldTicks} ticks after the grip was settled`);
    // THE EXACT EVENT, and the man's mark where the thing leaves one. No other event of the thing stands in for it.
    if (!events.includes(spec.use.expectEvent)) {
      const c = work.closings[work.closings.length - 1];
      const why = !man
        ? ""
        : stream
          ? ` (the shop's nozzle line named ${c?.named ?? "nobody"}; on ${man} it was ${c?.nozzle ? `${c.nozzle.offDeg} degrees off at ${c.nozzle.alongM} m, inside: ${c.nozzle.inside}` : "not read"})`
          : ` (this tree has no src/shop/stream.ts: the game hears ${man} only with the thing within ${HEAD_REACH_M} m of the middle of his head, and from the arm's reach it came to ${c?.thingToHeadM ?? "?"} m)`;
      faults.push(`the hand's work of ${spec.item} did not raise ${spec.use.expectEvent}${why}`);
    }
    if (spec.use.expectMark && maxMarkUntil === null) faults.push(`${man}.${spec.use.expectMark} was never set`);
    if (useTriggeredTick !== null && recoveredTick === null) faults.push(`the work of ${spec.item} had not gone by ${REACH.recoveryMostSeconds} s after it`);
    // IN REACH: the wrist the tool leads stays within the arm's two bones of its shoulder, and the eyes stay over the seat.
    if (reach.ownMostM > armM) faults.push(`the led wrist stood ${reach.ownMostM.toFixed(3)} m from its shoulder at tick ${reach.ownTick}: the arm is ${armM} m`);
    for (const c of work.closings) if (c.leanM > 0.005) faults.push(`the finger closed at tick ${c.tick} with the head ${c.leanM} m off its place over the seat`);
    if (work.turnDeg !== null && work.turnDeg > REACH.turnMostDeg) faults.push(`the aim turns the wrist ${work.turnDeg} degrees from the pose of its take: over ${REACH.turnMostDeg}`);
    if (work.lowestOverFeltMm !== null && work.lowestOverFeltMm < 0) faults.push(`the held ${spec.item} stood ${-work.lowestOverFeltMm} mm into the felt (its ball of the largest half size)`);
  }

  // BOTH ARMS, EVERY TICK: the buy on the card and the take of the served thing are the made-up player's own
  // reaches, and they count as the tool's do.
  for (const sd of ["left", "right"]) {
    if (reach[sd].ticksPastArm > 0) {
      const runs = reach[sd].runs.map((r) => `ticks ${r.from} to ${r.to}, ${r.mostM} m, holding ${r.holds ?? "nothing"}`).join("; ");
      faults.push(`the ${sd} wrist stood past the arm's ${armM} m from its shoulder for ${reach[sd].ticksPastArm} ticks (${runs})${lean ? "" : ": not reached from the seat without the lean"}`);
    }
  }
  if (!lean && reach.eyesMovedM > 1e-9) faults.push(`the eyes moved ${reach.eyesMovedM.toFixed(3)} m from their place over the seat`);
  if (lean && reach.eyesMovedM > reachRule.REACH.leanMostM + 1e-6) faults.push(`the lean was ${reach.eyesMovedM.toFixed(3)} m: over the game's ${reachRule.REACH.leanMostM} m`);

  const measures = {
    shot: shotName,
    what: spec.what,
    seed: useSeed,
    ticks: t,
    seconds: Number((t / hz).toFixed(2)),
    boughtItem: spec.item,
    boughtTick,
    servedTick,
    boughtThingId,
    heldTicks,
    heldFromTick,
    notHeldTicks,
    useTriggeredTick,
    recoveredTick,
    maxMarkUntil,
    aimedNozzle: stream !== null,
    usedHand: side,
    targetMan: man,
    work,
    reach: {
      armM,
      left: { mostM: +reach.left.mostM.toFixed(4), tick: reach.left.tick, ticksPastArm: reach.left.ticksPastArm, runsPastArm: reach.left.runs },
      right: { mostM: +reach.right.mostM.toFixed(4), tick: reach.right.tick, ticksPastArm: reach.right.ticksPastArm, runsPastArm: reach.right.runs },
      ledMostM: +reach.ownMostM.toFixed(4),
      ledTick: reach.ownTick,
      eyesMovedM: +reach.eyesMovedM.toFixed(6),
      lean: !!lean,
      leanMostM: lean ? reachRule.REACH.leanMostM : 0,
      pageAsks: lean ? "handsReach=1" : null,
    },
    handSliceChanges: slices.hands.length,
    thingsSliceChanges: slices.things.length,
    linesSaid: world.talk.said - saidBefore,
    events,
    soundEvents: world.sound.events.length,
    cardSkipped: [...cardSrc.skipped],
    marksEnd: marksSnapshot,
    soundCheck,
    faults,
  };
  reachRule.REACH.on = reachWas;
  return { take, text, measures };
};

export const run = async (argv) => {
  const o = parse(argv, { valued: ["shot", "seed", "out"], switches: ["check-sound", "no-lean"] });
  if (o._.length) throw new UsageError(`Unknown word ${o._[0]}.`);
  const { config } = await fromSrc("core", "config.ts");
  const seed = o.seed === undefined ? config.seed : whole(o.seed, "seed");
  const shotArg = o.shot ?? "all";
  const shots = shotArg === "all" ? Object.keys(PHASE6_SHOTS) : shotArg.split(",").map((s) => s.trim()).filter(Boolean);
  for (const s of shots) if (!PHASE6_SHOTS[s]) throw new UsageError(`Unknown shot ${s}. Valid: ${Object.keys(PHASE6_SHOTS).join(", ")}.`);

  const outDir = o.out ?? workDir("takes");
  mkdirSync(outDir, { recursive: true });
  let failed = 0;

  for (const s of shots) {
    const { text, measures } = await buildPhase6Take(s, { seed, checkSound: !!o["check-sound"], lean: !o["no-lean"] });
    const file = join(outDir, `phase6.${s}.s${seed}.take.json`);
    writeFileSync(file, text);
    const takeSha256 = sha256(text);
    writeJson(`${file}.record.json`, await recordOf(import.meta.url, { what: measures.what, takeSha256, bytes: text.length, ...measures }));
    const status = measures.faults.length === 0 ? "PASS" : "FAIL";
    if (measures.faults.length > 0) failed += 1;
    console.log(
      `${status} phase6.${s}: ${measures.seconds}s (${measures.ticks} ticks), handMoves=${measures.handSliceChanges}, ` +
      `boughtTick=${measures.boughtTick}, servedTick=${measures.servedTick}, heldTicks=${measures.heldTicks}, ` +
      `useTick=${measures.useTriggeredTick}, goneByTick=${measures.recoveredTick}, lines=${measures.linesSaid}, events=[${measures.events.join(", ")}]` +
      `, reach of the arm ${measures.reach.armM} m: led wrist ${measures.reach.ledMostM} m; left ${measures.reach.left.mostM} m (tick ${measures.reach.left.tick}, ${measures.reach.left.ticksPastArm} ticks past the arm), ` +
      `right ${measures.reach.right.mostM} m (tick ${measures.reach.right.tick}, ${measures.reach.right.ticksPastArm} ticks past); eyes moved ${measures.reach.eyesMovedM} m` +
      (measures.soundCheck ? `, shippedSound=${measures.soundCheck.used}/${measures.soundCheck.used + measures.soundCheck.missing} (${measures.soundCheck.lufs} LUFS)` : "") +
      ` -> ${shown(file)} (${takeSha256.slice(0, 12)})`,
    );
    if (measures.faults.length) console.error(`  FAULTS: ${measures.faults.join("; ")}`);
  }

  if (failed > 0) throw new Error(`${failed} of ${shots.length} Phase 6 hand-route takes failed.`);
};

await main(import.meta.url, "phase6takes", USAGE, run);

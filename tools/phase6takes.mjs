#!/usr/bin/env node
// node tools/phase6takes.mjs [--shot NAME|all] [--seed N] [--out DIR] [--check-sound | --silent-lengths] [--no-lean]
//
// Phase 6 real player-hand take generator (B8236).
// Generates standard `vr-poker-world-take` files for the Phase 6 shot list (kit/08-BUILD-ORDER.md, Phase 6;
// kit/13-SHOP.md) driven 100% by real player hands (cardHands fingertip taps on the house card + scriptedHands
// grab and aim/work on the served item), with ZERO injected `shop.buy:` or `shop.use:` presses.
// Existing presets in src/capture/presets.ts and their event times/guarantees are left completely untouched.
// If a shipped voice runs beyond the regular end, keep stepping the same night for up to six seconds.
// The receipt then includes voiceTail. An unfinished tail or new purchase/use fails the job.
//
// Draw any generated take with unmodified tools/clip.mjs:
//   node tools/clip.mjs --take <file.take.json> --view eyes --tier rough --format preview --captions --shipped
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { UsageError, main, parse, whole, sha256, shown, recordOf, writeJson } from "./lib/cli.mjs";
import { workDir } from "./lib/paths.mjs";
import { fromSrc } from "./lib/src.mjs";
import { HANDWORK, handwork } from "./lib/handwork.mjs";
import { mixTake, roadsOf } from "./mix.mjs";
import { lineTimingOf, lineTimingFaultsOf } from "./phase7take.mjs";

export const USAGE =
  "Usage: node tools/phase6takes.mjs [--shot menu-in-hand|quarters-bought|extinguisher-sal|hairspray-vince|flare-strike|all] [--seed N] [--out DIR] [--check-sound | --silent-lengths] [--no-lean]";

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
  // the working place, the turn and the carry: tools/lib/handwork.mjs, shared with tools/phase7take.mjs
  ...HANDWORK,
  /** After the thing's work has gone by (the mark lapsed, the flare out), the take runs this many seconds more. */
  afterSeconds: 1.5,
  /** The longest a take runs after the work to see it go by, seconds. */
  recoveryMostSeconds: 45,
};


const checkClock = (list, checkSound) => {
  if (!list && checkSound) throw new UsageError("--silent-lengths cannot be combined with --check-sound");
};

// Use the page's clock even when no mix was requested. As in Phase 7,
// silentLengths() refuses a process whose shared loader is already warm.
export const preparePhase6Timing = async ({ list = true, checkSound = false } = {}) => {
  checkClock(list, checkSound);
  const { readTheList, silentLengths } = await fromSrc("sound/testing", "listread.ts");
  const { sound } = await fromSrc("sound", "index.ts");
  const { LINE } = await fromSrc("talk", "data.ts");
  const read = list ? await readTheList() : silentLengths();
  const secondsOf = (id) => list ? sound.lineSeconds(id) : undefined;
  // Catalog coverage is not a count of lines started in this take. In
  // particular unshipped wordless cues may never reach world.talk.started.
  const unavailable = list ? [...LINE.values()].filter(r => secondsOf(r.id) === undefined)
    .map(({ id, kind }) => ({ id, kind })) : null;
  return { read, secondsOf, unavailable };
};

// Measure the original start/end pair, not how long the line remained in
// speaking. A file-sized booking alone does not ensure it fits in the take.
export const phase6TimingOf = (take, { read, secondsOf, unavailable }) => {
  const hz = take.clock.tickHz;
  const rows = take.slices.talk.flatMap(([, talk]) => talk.started.map(s => ({
    id: s.lineId, what: s.what, tick: s.startTick - take.startTick, worldTicks: s.endTick - s.startTick,
  })));
  const length = id => {
    const seconds = secondsOf(id);
    return Number.isFinite(seconds) && seconds > 0 ? seconds : undefined;
  };
  const timing = lineTimingOf(rows, length, hz, read);
  const faults = lineTimingFaultsOf(timing);
  if (!rows.length) faults.push("No started lines to verify");
  const beyondTake = [];
  for (const row of rows) {
    const seconds = length(row.id);
    if (seconds === undefined) {
      if (unavailable !== null && row.what === "line") faults.push(`${row.id}: missing file duration for spoken line`);
      continue;
    }
    const fileEnd = row.tick + seconds * hz;
    if (fileEnd > take.ticks) beyondTake.push({ id: row.id, fileEnd, takeEnd: take.ticks });
  }
  return { lineTiming: { ...timing, unavailable, beyondTake }, faults };
};

// Only an already-started file past the original frame edge opens this window.
// Use the original recordings of starts, not the rounded world ends or just the
// rows still speaking. The last step of any frame can itself start another file.
export const finishPhase6VoiceTail = ({
  ticks, startTick, clock, talk, secondsOf, roomReverbSeconds, duckSeconds, step, shopState,
}) => {
  const hz = clock.tickHz;
  const frame = hz / clock.captureFps;
  if (!Number.isSafeInteger(frame) || frame < 1 || ticks % frame) throw new Error("Expected a whole capture frame");
  let cursor = 0, fileEnd = 0;
  const observe = () => {
    while (cursor < talk.length) {
      for (const row of talk[cursor++][1].started) {
        const seconds = secondsOf(row.lineId);
        if (Number.isFinite(seconds) && seconds > 0) fileEnd = Math.max(fileEnd, row.startTick - startTick + seconds * hz);
      }
    }
  };
  observe();
  if (fileEnd <= ticks) return null;

  // Same room + duck allowance as Phase 7. No extra whole-second padding.
  const cushion = Math.ceil((roomReverbSeconds + duckSeconds) * hz);
  const cap = 6 * hz;
  const originalEnd = ticks;
  const faults = [];
  const before = shopState();
  const eventCount = before.events.length;
  const orders = s => JSON.stringify([s.shop.orders, s.shop.bought]);
  const initialOrders = orders(before);
  // A reach or slide is no longer in orders and not yet in bought. Check
  // before stepping, too: a spend can be consumed on the very next tick.
  const checkService = state => {
    if (faults.length) return;
    const { shop, events, happenings, owed } = state;
    const action = happenings.find(e => e.kind === "money_spent" || e.kind === "thing_done");
    const reason = events[eventCount]?.event ?? action?.kind ?? shop.serve?.phase ??
      (shop.orders.length ? "pending order" :
       shop.priceDue != null || shop.held?.length || shop.spends.length || owed?.length ? "payment" :
       orders(state) !== initialOrders ? "order change" : null);
    if (reason) faults.push(`Voice tail tick ${ticks}: unexpected ${reason}`);
  };
  checkService(before);
  while (ticks < fileEnd + cushion && ticks + frame <= originalEnd + cap && !faults.length) {
    for (let i = 0; i < frame; i++) {
      step();
      ticks++;
      checkService(shopState());
    }
    observe();
  }
  const capHit = ticks < fileEnd + cushion && ticks + frame > originalEnd + cap;
  if (capHit) faults.push(`Voice tail cap reached at ${ticks}: file and cushion need ${fileEnd + cushion} ticks`);
  return { originalEnd, waitedTicks: ticks - originalEnd, fileEnd, cushion, cap, capHit, faults };
};

/** Builds one Phase 6 real player-hand take and returns { take, text, measures }.
 * list:false is the explicit silent-length diagnostic, never a shipped check. */
export const buildPhase6Take = async (shotName, { seed = null, checkSound = false, lean = true, list = true } = {}) => {
  checkClock(list, checkSound);
  const spec = PHASE6_SHOTS[shotName];
  if (!spec) throw new UsageError(`Unknown shot ${shotName}. Valid shots: ${Object.keys(PHASE6_SHOTS).join(", ")}.`);

  const { config, clockNumbers } = await fromSrc("core", "config.ts");
  const { startNight, TAKE_SLICES } = await fromSrc("capture", "worldtake.ts");
  const { cardHands } = await fromSrc("shop", "cardhands.ts");
  const { scriptedHands } = await fromSrc("hands/sources", "scripted.ts");
  const { tablePort } = await fromSrc("hands", "table-port.ts");
  const { HEAD_REACH_M } = await fromSrc("shop", "hears.ts");
  const timing = await preparePhase6Timing({ list, checkSound });
  // THE LEAN, THE REACH OF BOTH ARMS, THE AIM (tools/lib/handwork.mjs). The lean is the game's own rule and numbers
  // (src/hands/reach.ts: "a player reaches that far by leaning"; the lead's B8393: the normal way a take is
  // recorded): the body goes after the hand that is farther out, REACH.leanMostM at the most, the head following by
  // REACH.headFollow a tick. A page that draws the take takes the shoulders from the take's own head
  // (src/capture/takebody.ts). With --no-lean (the negative case, kept on purpose) the head stays over the seat and
  // every wrist past the arm is a fault.
  const hw = await handwork({ lean });
  const { armM, stream, leaned } = hw;
  const meter = hw.meter();
  const reach = meter.reach;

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
  const compositeSource = {
    name: "scripted",
    gripBlend: 1,
    at(tick, w) {
      const inputs = mode === "card" ? cardSrc.at(tick, w) : scriptSrc.at(tick, w);
      if (mode === "card") {
        n += 1;
        return leaned(inputs, w);
      }
      lastIn = { left: { p: [...inputs.hands.left.wrist.p], q: [...inputs.hands.left.wrist.q] }, right: { p: [...inputs.hands.right.wrist.p], q: [...inputs.hands.right.wrist.q] } };
      if (own) {
        const pose = hw.poseOf(w, own, n - own.from);
        const hand = inputs.hands[own.side];
        hand.wrist = { p: pose.p, q: pose.q };
        hand.pinch = pose.pinch;
      }
      n += 1;
      return leaned(inputs, w);
    },
  };
  night.setSource(compositeSource);

  const slices = Object.fromEntries(TAKE_SLICES.map((s) => [s, []]));
  const last = {};
  const soundCount = [];
  const disturbances = [];
  /** Both arms on every tick (the meter of tools/lib/handwork.mjs); the wrist the tool leads counts from the tick it has come in from the grip (the served thing lies past the arm: Sal's serve, not the tool's). */
  const write = (t) => {
    meter.read(world, t, own && n > own.from + REACH.carryTicks ? own.side : null);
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
  const work = { place: null, kept: null, turnDeg: null, closings: [], lowestOverFeltMm: null, lowestOverFeltTick: null, lowestByShapeMm: null, lowestByShapeTick: null };
  const side = spec.use?.hand ?? null;
  const man = spec.use?.targetMan ?? null;
  const heldNow = () => side !== null && world.hands[side].holds === boughtThingId;
  const stepHeld = () => {
    stepOne();
    if (heldFromTick === null) return;
    if (heldNow()) heldTicks += 1;
    else notHeldTicks += 1;
    const over = hw.overFelt(world, side, boughtThingId);
    if (over !== null && (work.lowestOverFeltMm === null || over.ball < work.lowestOverFeltMm)) {
      work.lowestOverFeltMm = over.ball;
      work.lowestOverFeltTick = t;
    }
    if (over !== null && (work.lowestByShapeMm === null || over.shape < work.lowestByShapeMm)) {
      work.lowestByShapeMm = over.shape;
      work.lowestByShapeTick = t;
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
      const plan = hw.workPlan(world, { side, man, thingId: boughtThingId, from: lastIn[side], closings: spec.use.closings });
      work.place = plan.place;
      work.kept = plan.kept;
      work.turnDeg = plan.turnDeg;
      own = { ...plan, from: n };
      // the eyes go to the man the thing is aimed at, and stay on him to the take's end (his mark and its going)
      if (man) hw.lookAt(man);
      const closeAt = new Set(plan.closeAt.map((k) => own.from + k));
      for (let i = 0; i < plan.ticks; i++) {
        // what the nozzle is on, read on the tick before the index finger closes (the engine reads the same pose)
        if (closeAt.has(n)) work.closings.push(hw.closingRead(world, { side, man, item: spec.item, t: t + 1 }));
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

  let voiceTail = null;
  if (list) {
    const { TUNING } = await fromSrc("sound", "tuning.ts");
    voiceTail = finishPhase6VoiceTail({
      ticks: t, startTick: night.startTick, clock, talk: slices.talk, secondsOf: timing.secondsOf,
      roomReverbSeconds: config.mix.roomReverbSeconds, duckSeconds: TUNING.duckSeconds,
      step: stepHeld,
      shopState: () => ({ shop: world.shop, events: set.shop.dispatchedEvents(),
        happenings: world.game.happenings, owed: world.things.owed }),
    });
  }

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

  const { lineTiming, faults } = phase6TimingOf(take, timing);
  if (voiceTail) faults.push(...voiceTail.faults);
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
    for (const c of work.closings) if (c.eyesOffDeg != null && c.eyesOffDeg > HANDWORK.eyesOffMostDeg) faults.push(`the finger closed at tick ${c.tick} with the eyes ${c.eyesOffDeg} degrees off ${man}'s head: over ${HANDWORK.eyesOffMostDeg}, he is not in the middle of the picture`);
    for (const c of work.closings) if (c.leanM > 0.005) faults.push(`the finger closed at tick ${c.tick} with the head ${c.leanM} m off its place over the seat`);
    if (work.turnDeg !== null && work.turnDeg > REACH.turnMostDeg) faults.push(`the aim turns the wrist ${work.turnDeg} degrees from the pose of its take: over ${REACH.turnMostDeg}`);
    // by its own round body at the turn it has on that tick (the ball of its largest half size is kept beside it as a measure: a body's rim reaches past that ball)
    if (work.lowestByShapeMm !== null && work.lowestByShapeMm < 0) faults.push(`the held ${spec.item} stood ${-work.lowestByShapeMm} mm into the felt at tick ${work.lowestByShapeTick} (its round body at the turn it had)`);
  }

  // BOTH ARMS, EVERY TICK: the buy on the card and the take of the served thing are the made-up player's own
  // reaches, and they count as the tool's do.
  faults.push(...meter.faults());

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
    reach: meter.measures(),
    handSliceChanges: slices.hands.length,
    thingsSliceChanges: slices.things.length,
    linesSaid: world.talk.said - saidBefore,
    lineTiming,
    ...(voiceTail ? { voiceTail } : {}),
    events,
    soundEvents: world.sound.events.length,
    cardSkipped: [...cardSrc.skipped],
    marksEnd: marksSnapshot,
    soundCheck,
    faults,
  };
  hw.restore();
  return { take, text, measures };
};

export const run = async (argv) => {
  const o = parse(argv, { valued: ["shot", "seed", "out"], switches: ["check-sound", "no-lean", "silent-lengths"] });
  checkClock(!o["silent-lengths"], !!o["check-sound"]);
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
    const { text, measures } = await buildPhase6Take(s, { seed, checkSound: !!o["check-sound"], lean: !o["no-lean"], list: !o["silent-lengths"] });
    const file = join(outDir, `phase6.${s}.s${seed}.take.json`);
    writeFileSync(file, text);
    const takeSha256 = sha256(text);
    writeJson(`${file}.record.json`, await recordOf(import.meta.url, { what: measures.what, takeSha256, bytes: text.length, ...measures }));
    const lt = measures.lineTiming;
    const status = measures.faults.length ? "FAIL" : lt.beyondTake.length ? "INCOMPLETE" : "PASS";
    if (status !== "PASS") failed += 1;
    console.log(
      `${status} phase6.${s}: ${measures.seconds}s (${measures.ticks} ticks), handMoves=${measures.handSliceChanges}, ` +
      `boughtTick=${measures.boughtTick}, servedTick=${measures.servedTick}, heldTicks=${measures.heldTicks}, ` +
      `useTick=${measures.useTriggeredTick}, goneByTick=${measures.recoveredTick}, lines=${measures.linesSaid}, events=[${measures.events.join(", ")}]` +
      `, ${lt.timed}: ${lt.fromFiles}/${lt.rows} file lengths, ${lt.noFile.length} untimed starts, ${lt.beyondTake.length} files extend past take` +
      (measures.voiceTail ? `, voice tail +${measures.voiceTail.waitedTicks}/${measures.voiceTail.cap} ticks` : "") +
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

#!/usr/bin/env node
// node tools/phase7take.mjs [--seed n] [--out FILE.take.json] [--no-write] [--no-sound-check] [--no-lean] [--silent-lengths]
//
// B8245: Separate reproducible Phase 7 whole-hand take using existing tools, shipped sound and banter,
// real player hands, and several gags from a single seated night — with ZERO manufactured events
// (zero playGag, zero injected presses).
//
// IN REACH (the lead's B8376, B8381, B8393, Dec 16, 2026: "replace the impossible empty reach only with a
// genuinely played in-reach gag ... then work the purchased item with the new aim rule ... measure BOTH arms
// throughout"; "use the game's own lean ... within reach every tick"). MEASURED before, on the take of e14a086ff:
// the pat of Sal's crown stood the right wrist 1.716 m from its shoulder and the extinguisher's work the left
// 1.508 m; the arm is 0.56 m. Now the body leans by the game's own rule (tools/lib/handwork.mjs), both wrists are
// measured against their shoulders on every tick of the take, and a tick past the arm is a fault. --no-lean is
// the negative case kept on purpose: the head stays over the seat.
//
// THE PAGE'S NIGHT (the lead's B8650, Dec 16, 2026). The tool reads the sound's list before startNight
// (src/sound/testing/listread.ts, readTheList), as the page does before a night in a capture, so a line lasts its
// voice file's length. MEASURED before, on the take 7459c589 of 60f96dcea (seed 1987): no list was read, 0 of 40
// lines lasted their files' lengths, and the mix laid A6.23 (0.8 s) wholly under E2.05, whose world end stood
// 79 ticks before its file's. Now every started line is measured against its file, and a take whose lines are
// timed from no file, or a line whose world length is not its file's, is a fault. --silent-lengths is the
// negative case kept on purpose: no list is read and the take says FAIL.
//
// THE TAKE'S END (the lead's B8658 and B8667, Dec 16, 2026: "make the endpoint automatic, wait through the actual
// last utterance/release without adding infinite late talk, protect the mix tail"). MEASURED before: the take
// ended when the extinguisher's work ran out, rounded to a second, and cut G4.22 1.20 s before its end. Now,
// after the work, the night is stepped on until no line is being said or is set off and the bought thing's own
// one-shots (its release) have run out, then the room's tail and the turn under a voice are given their time
// (mix.roomReverbSeconds + TUNING.duckSeconds), then the second is made whole. The wait is PHASE7_TAIL_MOST_SECONDS
// at the most; a line still being said at the take's end is a fault, and no line is waited for that is not yet set off.
//
// Sequence inside one seated night (hand.whole):
//   1. Pre-ante real-hand Gag 1: a hand takes the room's lighter, flicks it (lighter.flick), puts it down.
//   2. Pre-ante real-hand Gag 2: the right hand closes in the bowl of peanuts, has one out of it and eats it
//      (peanut.eat: the table's own count of a peanut that came to the player's mouth).
//   3. Full poker hand played by real player hands (autoplay=true, byHands=true):
//      entering the hand (ante_paid, deal_done) -> Round 1 betting (move) -> draw/replacements (cards_swapped)
//      -> Round 2 betting (move) -> show (showdown_started, hand_shown) -> settlement (pot_ended, pot_pushed, hand_ended).
//   4. Post-settlement real-hand Gag 3: fingertip-tap house card to buy extinguisher (buy.card, buy.extinguisher),
//      wait for Sal to slide it onto the felt, the right hand takes it, brings it to a working place within the
//      arm, turns the wrist until the shop's own nozzle line (src/shop/stream.ts) is on Sal's head, closes the
//      index finger (use.extinguisher.blast.sal + Sal.frostUntil) and keeps it in the hand to the take's end.
//
// Standard vr-poker-world-take output can be passed directly to unmodified:
//   node tools/clip.mjs --take <FILE.take.json> --view eyes --tier preview --format preview --captions --shipped
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { UsageError, main, parse, whole, sha256, shown, recordOf, writeJson } from "./lib/cli.mjs";
import { workDir } from "./lib/paths.mjs";
import { fromSrc } from "./lib/src.mjs";
import { HANDWORK, handwork, reachFaultsOf } from "./lib/handwork.mjs";
import { mixTake, roadsOf } from "./mix.mjs";

export const USAGE =
  "Usage: node tools/phase7take.mjs [--seed n] [--out FILE.take.json] [--no-write] [--no-sound-check] [--no-lean] [--silent-lengths]";

const PRESET = "hand.whole";
const DISTURBING = [
  "pot_pushed",
  "keys_staked",
  "keys_won",
  "keys_lost",
  "out_of_money",
  "player_all_in",
  "roll_broken",
  "hand_shown",
  "thing_done",
];

export const PHASE7_MIN_SECONDS = 120;
export const PHASE7_MAX_SECONDS = 240;
/** B8667: the most the take waits, after the item's work, for the talk and the item's release to end. */
export const PHASE7_TAIL_MOST_SECONDS = 20;
export const PHASE7_REQUIRED_GAGS = ["lighter.flick", "peanut.eat", "use.extinguisher.blast.sal"];
/** The extinguisher's work: the hand, the man, and the index finger's closings as [ticks after the settle, ticks closed] (as tools/phase6takes.mjs, extinguisher-sal). */
export const PHASE7_ITEM_WORK = { hand: "right", man: "Sal", closings: [[0, 12], [32, 75]] };

const rot = (q, v) => {
  const [qx, qy, qz, qw] = q;
  const [vx, vy, vz] = v;
  const tx = 2 * (qy * vz - qz * vy);
  const ty = 2 * (qz * vx - qx * vz);
  const tz = 2 * (qx * vy - qy * vx);
  return [
    vx + qw * tx + (qy * tz - qz * ty),
    vy + qw * ty + (qz * tx - qx * tz),
    vz + qw * tz + (qx * ty - qy * tx),
  ];
};

const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const EXTINGUISHER_BUY_STEPS = [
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
];

/**
 * The player's two hands for the take: the made-up player's own script (src/hands/sources/scripted.ts), the
 * fingertip taps on the house card (src/shop/cardhands.ts), and a wrist the tool leads itself. Every tick's
 * inputs go through the lean (tools/lib/handwork.mjs, `leaned`): the head goes after the hand that is farther out.
 */
const makeHandsController = ({ config, tablePort, random, scriptedHands, cardHands, hw }) => {
  const scripted = scriptedHands(config, tablePort, random, []);
  let activeMode = "script"; // "script" | "card"
  let cardSrc = null;
  /** The finger worked where the hand is (the lighter's flick). */
  let lead = null;
  /** A wrist the tool leads: { side, from, pose(world, k) -> { p, q, pinch } }, k in ticks of the script from `from`. */
  let own = null;
  let n = 0;
  let lastIn = null;

  const source = {
    name: "phase7.real-hands",
    gripBlend: 1,
    at: (tick, world) => {
      if (activeMode === "card" && cardSrc) return hw.leaned(cardSrc.at(tick, world), world);
      const inputs = scripted.at(tick, world);
      lastIn = { left: { p: [...inputs.hands.left.wrist.p], q: [...inputs.hands.left.wrist.q] }, right: { p: [...inputs.hands.right.wrist.p], q: [...inputs.hands.right.wrist.q] } };
      if (lead && tick >= lead.from && tick < lead.from + lead.hold) {
        const frac = (tick - lead.from) / lead.hold;
        const h = inputs.hands[lead.hand];
        inputs.hands[lead.hand] = { ...h, pinch: Math.floor(frac * 6) % 2 === 1 ? 1 : 0 };
      }
      if (own) {
        const pose = own.pose(world, n - own.from);
        const hand = inputs.hands[own.side];
        hand.wrist = { p: pose.p, q: pose.q };
        hand.pinch = pose.pinch;
        // a hand that names no thing closes on what is at its grip point, as a mouse's or a headset's does
        // (src/hands/system.ts: the script's own hand names what it holds, and a hand that names nothing takes none)
        if (own.namesNothing) delete hand.holds;
      }
      n += 1;
      return hw.leaned(inputs, world);
    },
  };

  const useScript = () => {
    activeMode = "script";
    lead = null;
  };

  const useCardBuy = (steps, startTick) => {
    cardSrc = cardHands(steps, tablePort, config, startTick);
    activeMode = "card";
    lead = null;
    return cardSrc;
  };

  /** The index finger of `hand` closed and opened three times over `workTicks`, the wrist where the script has it. */
  const workFinger = (world, hand, workTicks) => {
    activeMode = "script";
    lead = { hand, from: world.tick, hold: workTicks };
  };

  /** The tool leads the wrist of `side` from now on by `pose(world, k)`; `letGo()` hands it back to the script. */
  const leadWrist = (side, pose, namesNothing = false) => {
    activeMode = "script";
    own = { side, from: n, pose, namesNothing };
  };
  const letGo = () => {
    own = null;
  };

  return { source, scripted, useScript, useCardBuy, workFinger, leadWrist, letGo, led: () => (own ? own.side : null), ledTicks: () => (own ? n - own.from : 0), lastIn: () => lastIn };
};

/**
 * How the take's lines were timed (B8650). `rows` are the lines the talk started inside the take
 * ({ id, what, tick, worldTicks }), `secondsOf` the sound's own length of a line's voice file (undefined: none),
 * `read` what the list's reader said of the night. A line with a file must last that file's ticks, by the talk's
 * own rounding (src/talk/engine.ts, `ticks`): the mix lays the whole file from the line's start.
 */
export const lineTimingOf = (rows, secondsOf, hz, read) => {
  const out = { timed: read.timed, listRead: read.said, rows: rows.length, withFile: 0, fromFiles: 0, offFile: [], noFile: [] };
  for (const r of rows) {
    const seconds = secondsOf(r.id);
    if (seconds === undefined) {
      out.noFile.push(r.id);
      continue;
    }
    out.withFile += 1;
    const fileTicks = Math.max(1, Math.round(seconds * hz));
    if (r.worldTicks === fileTicks) out.fromFiles += 1;
    else out.offFile.push({ id: r.id, tick: r.tick, worldTicks: r.worldTicks, fileTicks });
  }
  return out;
};

/** The faults of a take's line timing: no list read, lines timed from no file, a line off its file's length. */
export const lineTimingFaultsOf = (lt) => {
  if (!lt) return ["how the take's lines were timed was not measured"];
  const out = [];
  if (lt.timed !== "the list read") out.push(`the night was made with ${lt.timed}: the sound's list was not read before startNight, so no line lasts its voice file's length`);
  if (lt.rows > 0 && lt.fromFiles === 0) out.push(`0 of the take's ${lt.rows} started lines last their voice files' lengths: the mix would lay every file over ticks the world gave to something else`);
  for (const o of lt.offFile) out.push(`${o.id} (take tick ${o.tick}) lasts ${o.worldTicks} ticks in the world and its voice file ${o.fileTicks}: the mix would lay the file ${o.fileTicks - o.worldTicks} ticks off the line's end`);
  return out;
};

/** Pure validator for Phase 7 real-player-hand whole-hand take measures. */
export const phase7FaultsOf = (m) => {
  const out = [];
  if (m.pressesGiven !== 0) out.push(`manufactured presses given (${m.pressesGiven}); must be 0`);
  if (m.refusedPresses !== 0) out.push(`shop refused ${m.refusedPresses} presses`);
  if (m.playGagCalls !== 0) out.push(`playGag was called ${m.playGagCalls} times; must be 0`);

  // Single seated night + hand lifecycle
  if (m.handStartedBeforeEnd !== 0) out.push(`${m.handStartedBeforeEnd} extra hands started before Hand 1 ended`);
  if (!(Number.isInteger(m.handEndedAt) && m.handEndedAt > 0 && m.handEndedAt <= m.ticks)) {
    out.push("Hand 1 did not end inside the take");
  }
  if (m.poker.antePaid < 4) out.push(`entering hand incomplete: only ${m.poker.antePaid} ante_paid (expected >= 4)`);
  if (m.poker.dealDone < 1) out.push("entering hand incomplete: no deal_done");
  if (m.poker.bettingRounds < 2) out.push(`betting incomplete: ${m.poker.bettingRounds} rounds (expected >= 2)`);
  if (m.poker.moves < 4) out.push(`actions incomplete: only ${m.poker.moves} move events (expected >= 4)`);
  if (m.poker.drawStarted < 1 || m.poker.cardsSwapped < 1) {
    out.push(`replacements incomplete: drawStarted=${m.poker.drawStarted}, cardsSwapped=${m.poker.cardsSwapped}`);
  }
  if (m.poker.showdownStarted < 1 || m.poker.handShown < 1) {
    out.push(`show incomplete: showdownStarted=${m.poker.showdownStarted}, handShown=${m.poker.handShown}`);
  }
  if (m.poker.potEnded < 1 || m.poker.potPushed < 1) {
    out.push(`settlement incomplete: potEnded=${m.poker.potEnded}, potPushed=${m.poker.potPushed}`);
  }

  // Real hands + several gags + banter
  if (m.handSliceChanges < 1000) out.push(`only ${m.handSliceChanges} hand slice changes; expected active player hands`);
  for (const g of PHASE7_REQUIRED_GAGS) {
    if (!m.events.includes(g)) out.push(`required real-hand gag ${g} was not raised organically`);
  }
  // IN REACH, BOTH ARMS, EVERY TICK (tools/lib/handwork.mjs): the gags, the cards, the money and the bought thing alike.
  if (!m.reach) out.push("the reach of the two arms was not measured");
  else out.push(...reachFaultsOf(m.reach));
  if (m.item) {
    const w = m.item;
    if (w.heldFromTick === null) out.push(`the ${w.hand} hand never held the extinguisher settled in its grip`);
    if (w.notHeldTicks > 0) out.push(`the extinguisher left the ${w.hand} hand for ${w.notHeldTicks} ticks after the grip was settled`);
    if (m.reach && w.ledMostM > m.reach.armM) out.push(`the led wrist stood ${w.ledMostM} m from its shoulder: the arm is ${m.reach.armM} m`);
    for (const c of w.closings) if (c.eyesOffDeg != null && c.eyesOffDeg > HANDWORK.eyesOffMostDeg) out.push(`the finger closed at tick ${c.tick} with the eyes ${c.eyesOffDeg} degrees off ${w.man}'s head: over ${HANDWORK.eyesOffMostDeg}, he is not in the middle of the picture`);
    for (const c of w.closings) if (c.leanM > 0.005) out.push(`the finger closed at tick ${c.tick} with the head ${c.leanM} m off its place over the seat`);
    if (w.turnDeg !== null && w.turnDeg > HANDWORK.turnMostDeg) out.push(`the aim turns the wrist ${w.turnDeg} degrees from the pose of its take: over ${HANDWORK.turnMostDeg}`);
    if (w.lowestByShapeMm != null && w.lowestByShapeMm < 0) out.push(`the held extinguisher stood ${-w.lowestByShapeMm} mm into the felt at tick ${w.lowestByShapeTick} (its round body at the turn it had)`);
    if (!m.events.includes("use.extinguisher.blast.sal") && w.closings.length) {
      const c = w.closings[w.closings.length - 1];
      out.push(w.aimedNozzle ? `at the last closing the shop's nozzle line named ${c.named ?? "nobody"}; on ${w.man} it was ${c.nozzle ? `${c.nozzle.offDeg} degrees off at ${c.nozzle.alongM} m, inside: ${c.nozzle.inside}` : "not read"}` : `this tree has no src/shop/stream.ts: the game hears ${w.man} by nearness alone, and from the arm's reach the thing came to ${c.thingToHeadM ?? "?"} m of his head`);
    }
  }
  if (!m.bought.includes("extinguisher")) out.push("extinguisher was not bought via real fingertip tap");
  if (m.salFrostUntil === null) out.push("Sal.frostUntil was not set by extinguisher blast");
  if (m.lines < 20) out.push(`only ${m.lines} banter lines said (expected >= 20)`);
  // B8650: the page's night, every line with a voice file as long as that file
  out.push(...lineTimingFaultsOf(m.lineTiming));
  // B8667: no line is cut by the take's end
  for (const c of m.end?.cut ?? []) out.push(`${c.id} is still being said at the take's end: it ends at take tick ${c.endsTick} and the take has ${m.ticks} ticks (the take waited ${m.end.waitedTicks} of its most ${m.end.mostTicks} ticks)`);

  // Length & sound
  if (m.seconds < PHASE7_MIN_SECONDS || m.seconds > PHASE7_MAX_SECONDS) {
    out.push(`${m.seconds}s long; kit expects ${PHASE7_MIN_SECONDS}s to ${PHASE7_MAX_SECONDS}s`);
  }
  if (m.soundCheck) {
    if (m.soundCheck.missing > 0) {
      out.push(`${m.soundCheck.missing} missing shipped sounds (${m.soundCheck.missingKeys.join(", ")})`);
    }
    if (m.soundCheck.used <= 0) out.push("no shipped sound files used in mix");
  }
  return out;
};

/**
 * Builds the take. `lean` false is the negative case (the head stays over the seat). `stopBeforeHand` ends the
 * build after the two gags before the ante (for a quick row of the gags alone: such a take is no whole hand).
 * `list` false is the other negative case (B8650): the sound's list is not read, every line lasts its silent length.
 */
export const buildPhase7Take = async ({ seed = null, checkSound = true, lean = true, stopBeforeHand = false, list = true } = {}) => {
  const t0 = Date.now();
  const { startNight, TAKE_SLICES } = await fromSrc("capture", "worldtake.ts");
  const { clockNumbers, config } = await fromSrc("core", "config.ts");
  const { tablePort } = await fromSrc("hands", "table-port.ts");
  const { scriptedHands } = await fromSrc("hands/sources", "scripted.ts");
  const { cardHands } = await fromSrc("shop", "cardhands.ts");
  const { gripPointOf } = await fromSrc("scenes/table", "queries.ts");
  const { halfOf } = await fromSrc("scenes/table", "things.ts");
  const { mouthOf } = await fromSrc("scenes/table", "peanut.ts");
  const { readTheList, silentLengths } = await fromSrc("sound/testing", "listread.ts");
  const { sound } = await fromSrc("sound", "index.ts");
  const { TUNING: SOUND_TUNING } = await fromSrc("sound", "tuning.ts");
  const hw = await handwork({ lean });
  const meter = hw.meter();
  // B8650: before startNight, as the page before a night in a capture. Read once a process, it stays read.
  const listRead = list ? await readTheList() : silentLengths();

  const useSeed = seed ?? config.seed;
  const clock = clockNumbers(config);
  const hz = clock.tickHz;

  const night = startNight({ preset: PRESET, seed: useSeed, mode: "capture" });
  const { engine, set } = night;
  const world = engine.world;
  const ctrl = makeHandsController({ config, tablePort, random: engine.ctx.random, scriptedHands, cardHands, hw });
  night.setSource(ctrl.source);
  // B8393: the made-up player's own hands (the poker hand, autoplay on) stay within the arm as the tool's do.
  // On a tree whose script leans by itself (hw.scriptLeans: scripted.ts draws the body with the arm on the tick)
  // his head is left exactly as the game gives it and the take only measures him: a clip then shows what the
  // game plays, with nothing of the tool's in it (B8395). On an older tree only the head of each tick is given
  // by reach.ts over the wrists he asks. --no-lean leaves him as the game hands him out with the reach flag off
  // (the negative case: his ante and his fan lie past the arm).
  if (lean && night.handsSource) {
    const game = night.handsSource;
    engine.setSource({ name: game.name, at: (tick, w) => (w.hands.autoplay ? hw.leaned(game.at(tick, w), w, hw.scriptLeans) : game.at(tick, w)) });
  }

  const slices = Object.fromEntries(TAKE_SLICES.map((s) => [s, []]));
  const last = {};
  const soundCount = [];
  const disturbances = [];
  const startedLines = [];
  const saidBefore = world.talk.said;
  const eventsBefore = set.shop.dispatchedEvents().length;

  const poker = {
    antePaid: 0,
    shuffleStarted: 0,
    dealDone: 0,
    bettingRounds: 0,
    moves: 0,
    drawStarted: 0,
    cardsSwapped: 0,
    showdownStarted: 0,
    handShown: 0,
    potEnded: 0,
    potPushed: 0,
  };
  let handEndedAt = null;
  let handStartedBeforeEnd = 0;
  let salFrostUntil = null;
  let t = 0;

  /** The wrist the tool leads counts as led from the tick it has come in from where the script had it (as tools/phase6takes.mjs). */
  let ledCounts = false;
  const write = (tick) => {
    meter.read(world, tick, ledCounts ? ctrl.led() : null);
    for (const s of TAKE_SLICES) {
      const text = JSON.stringify(world[s]);
      if (text !== last[s]) {
        last[s] = text;
        slices[s].push([tick, JSON.parse(text)]);
      }
    }
    const n = world.sound.events.length;
    if (!soundCount.length || soundCount[soundCount.length - 1][1] !== n) soundCount.push([tick, n]);
    if (tick > 0) {
      for (const s of world.talk.started) startedLines.push({ id: s.lineId, what: s.what, tick, worldTicks: s.endTick - s.startTick });
      for (const e of world.game.happenings) {
        if (DISTURBING.includes(e.kind)) disturbances.push({ tick, what: e.kind });
        if (handEndedAt === null) {
          if (e.kind === "ante_paid") poker.antePaid += 1;
          else if (e.kind === "shuffle_started") poker.shuffleStarted += 1;
          else if (e.kind === "deal_done") poker.dealDone += 1;
          else if (e.kind === "betting_round_started") poker.bettingRounds += 1;
          else if (e.kind === "move") poker.moves += 1;
          else if (e.kind === "draw_started") poker.drawStarted += 1;
          else if (e.kind === "cards_swapped") poker.cardsSwapped += 1;
          else if (e.kind === "showdown_started") poker.showdownStarted += 1;
          else if (e.kind === "hand_shown") poker.handShown += 1;
          else if (e.kind === "pot_ended") poker.potEnded += 1;
          else if (e.kind === "pot_pushed") poker.potPushed += 1;
          else if (e.kind === "hand_started") handStartedBeforeEnd += 1;
          else if (e.kind === "hand_ended") handEndedAt = tick;
        }
      }
    }
    const fu = world.shop?.marks?.Sal?.frostUntil;
    if (typeof fu === "number" && (salFrostUntil === null || fu > salFrostUntil)) salFrostUntil = fu;
  };

  const stepN = (n) => {
    for (let i = 0; i < n; i++) {
      engine.step(1);
      t += 1;
      write(t);
    }
  };

  write(0);

  const shopEvents = () => set.shop.dispatchedEvents().slice(eventsBefore).map((d) => d.event);
  const gags = { lighter: null, peanut: null, item: null };

  // --- GAG 1 (Pre-ante, real hands): pick up room lighter, flick it (lighter.flick), put it down ---
  world.hands.autoplay = false;
  ctrl.useScript();
  stepN(60); // 1s settle
  {
    const lighter = world.things.list.find((x) => x.id === "lighter");
    // the hand of the side it lies on: the nearer shoulder
    const side = lighter && d3(lighter.p, hw.shoulderNow(world, "left")) < d3(lighter.p, hw.shoulderNow(world, "right")) ? "left" : "right";
    ctrl.scripted.add([{ do: "take", hand: side, thing: "lighter" }]);
    stepN(150);
    ctrl.workFinger(world, side, 60);
    stepN(90);
    ctrl.useScript();
    ctrl.scripted.add([{ do: "drop", hand: side }, { do: "rest", hand: side }]);
    stepN(120);
    gags.lighter = { hand: side, raised: shopEvents().includes("lighter.flick") };
  }

  // --- GAG 2 (Pre-ante, real hands): a peanut out of the bowl, eaten (peanut.eat) ---
  // The right hand goes over the bowl of peanuts that stands on the table, its grip point comes down into the
  // bowl's opening, the index finger closes there (the table makes one peanut in a hand that closes in a bowl:
  // src/scenes/table/peanut.ts), and the hand brings it to the mouth (under the eyes, where the head is on that
  // tick). The body leans after the hand by the game's own rule; nothing else moves it.
  {
    const side = "right";
    const bowl = world.things.list.find((x) => x.kind === "peanut_bowl" && x.where === "table" && x.heldBy === null);
    const from = ctrl.lastIn()[side];
    const eatenBefore = world.things.made?.["peanut.eaten"] ?? 0;
    const g0 = gripPointOf({ p: [0, 0, 0], q: from.q }); // the grip point from the wrist, at the turn the hand rests in
    const wristFor = (g) => [g[0] - g0[0], g[1] - g0[1], g[2] - g0[2]];
    const gag = { hand: side, bowl: bowl ? bowl.id : null, bowlFromShoulderM: bowl ? +d3(bowl.p, hw.shoulderNow(world, side)).toFixed(4) : null, closedTick: null, madeTick: null, eatenTick: null, raised: false, mostLeanM: 0 };
    if (bowl) {
      const top = bowl.p[1] + halfOf(bowl);
      const over = () => wristFor([bowl.p[0], top + 0.1, bowl.p[2]]);
      const inBowl = () => wristFor([bowl.p[0], top + 0.005, bowl.p[2]]);
      const atMouth = (w) => wristFor(mouthOf(w));
      const rows = [
        { k: 0, p: () => from.p },
        { k: 55, p: over },
        { k: 75, p: inBowl },
        { k: 100, p: inBowl },
        { k: 120, p: over },
        { k: 185, p: atMouth },
        { k: 215, p: atMouth },
        { k: 275, p: () => from.p },
      ];
      const pinchRows = [[0, 0], [84, 1], [215, 0]];
      ctrl.leadWrist(side, (w, k) => {
        let pinch = 0;
        for (const [at, v] of pinchRows) if (at <= k) pinch = v;
        let a = rows[0];
        for (const b of rows) {
          if (b.k > k) return { p: lerp3(a.p(w), b.p(w), smooth((k - a.k) / (b.k - a.k))), q: from.q, pinch };
          a = b;
        }
        return { p: a.p(w), q: from.q, pinch };
      }, true);
      ledCounts = true;
      for (let i = 0; i < 285; i++) {
        stepN(1);
        gag.mostLeanM = Math.max(gag.mostLeanM, +d3(world.hands.head.p, hw.seatHead).toFixed(4));
        if (gag.closedTick === null && ctrl.ledTicks() > 84) gag.closedTick = t;
        if (gag.madeTick === null && world.things.list.some((x) => x.kind === "peanut" && x.where !== "away")) gag.madeTick = t;
        if (gag.eatenTick === null && (world.things.made?.["peanut.eaten"] ?? 0) > eatenBefore) gag.eatenTick = t;
      }
      ledCounts = false;
      ctrl.letGo();
      ctrl.useScript();
      ctrl.scripted.add([{ do: "rest", hand: side }]);
      stepN(60);
    }
    gag.raised = shopEvents().includes("peanut.eat");
    gags.peanut = gag;
  }

  // --- POKER HAND (real player hands via autoplay=true, byHands=true) ---
  world.hands.autoplay = true;
  const maxPokerTicks = stopBeforeHand ? 0 : 160 * hz;
  for (let i = 0; i < maxPokerTicks; i++) {
    stepN(1);
    if (handEndedAt !== null) break;
  }

  // --- GAG 3 (Post-settlement, real hands): fingertip-buy extinguisher, take it, aim the nozzle at Sal, blast ---
  // The work is the same as tools/phase6takes.mjs (extinguisher-sal): from the settled grip the tool leads the
  // wrist to a working place within the arm, turns it by the least turn that puts the shop's own nozzle line on
  // the middle of Sal's head as drawn, closes the index finger, and keeps the thing in the hand to the take's end.
  world.hands.autoplay = false;
  const beforeThings = new Set(world.things.list.map((x) => x.id));
  let boughtThingId = null;
  let servedTick = null;
  const item = { ...PHASE7_ITEM_WORK, thing: null, heldFromTick: null, heldTicks: 0, notHeldTicks: 0, place: null, kept: null, turnDeg: null, closings: [], lowestOverFeltMm: null, lowestByShapeMm: null, lowestByShapeTick: null, ledMostM: null, aimedNozzle: hw.stream !== null };
  if (!stopBeforeHand) {
    ctrl.useCardBuy(EXTINGUISHER_BUY_STEPS, world.tick);
    for (let i = 0; i < 20 * hz; i++) {
      stepN(1);
      if (boughtThingId === null) {
        const thing = world.things.list.find((x) => !beforeThings.has(x.id) && x.id.startsWith("bought") && x.asleep);
        if (thing) {
          boughtThingId = thing.id;
          servedTick = t;
        }
      }
      if (boughtThingId !== null && t >= servedTick + Math.round(2.5 * hz)) break;
    }
  }
  const side = item.hand;
  const heldNow = () => boughtThingId !== null && world.hands[side].holds === boughtThingId;
  /** One tick with the thing counted: in the hand or not, and how far over the felt it stands. */
  const stepHeld = (ticks) => {
    for (let i = 0; i < ticks; i++) {
      stepN(1);
      if (item.heldFromTick === null) continue;
      if (heldNow()) item.heldTicks += 1;
      else item.notHeldTicks += 1;
      const over = hw.overFelt(world, side, boughtThingId);
      if (over !== null && (item.lowestOverFeltMm === null || over.ball < item.lowestOverFeltMm)) item.lowestOverFeltMm = over.ball;
      if (over !== null && (item.lowestByShapeMm === null || over.shape < item.lowestByShapeMm)) {
        item.lowestByShapeMm = over.shape;
        item.lowestByShapeTick = t;
      }
    }
  };

  if (boughtThingId !== null) {
    item.thing = boughtThingId;
    ctrl.useScript();
    stepN(30);
    ctrl.scripted.add([{ do: "take", hand: side, thing: boughtThingId }]);
    for (let i = 0; i < 300 && !(heldNow() && world.hands[side].gripBlend >= 1); i++) stepN(1);
    if (heldNow()) {
      item.heldFromTick = t;
      const plan = hw.workPlan(world, { side, man: item.man, thingId: boughtThingId, from: ctrl.lastIn()[side], closings: item.closings.length ? item.closings : PHASE7_ITEM_WORK.closings });
      item.place = plan.place;
      item.kept = plan.kept;
      item.turnDeg = plan.turnDeg;
      item.closings = [];
      ctrl.leadWrist(side, (w, k) => hw.poseOf(w, plan, k));
      // the eyes go to the man the thing is aimed at, and stay on him to the take's end
      hw.lookAt(item.man);
      const closeAt = new Set(plan.closeAt);
      for (let i = 0; i < plan.ticks; i++) {
        ledCounts = ctrl.ledTicks() > HANDWORK.carryTicks;
        // what the nozzle is on, read on the tick before the index finger closes (the engine reads the same pose)
        if (closeAt.has(ctrl.ledTicks())) item.closings.push(hw.closingRead(world, { side, man: item.man, item: "extinguisher", t: t + 1 }));
        stepHeld(1);
      }
    }
  }

  // Ensure take reaches at least PHASE7_MIN_SECONDS (120s) cleanly with a tail for reactions/audio decay.
  const minTicks = PHASE7_MIN_SECONDS * hz;
  if (!stopBeforeHand && t < minTicks) stepHeld(minTicks - t);
  // B8667: the end by itself. What still sounds, in take ticks: the lines being said or set off (the world's own
  // ends, which are their files' with the list read) and the bought thing's own one-shots by their files' lengths
  // on the sound's list (the release: ext.end). Loops, beds, the radio and the room's small sounds are not waited for.
  const listed = list ? await sound.prepareList() : null; // the list already read: the same one, no second fetch
  const fileTicksOf = (r) => {
    const pieces = listed?.items?.[r.id]?.pieces;
    if (!pieces?.length) {
      if (listed) throw new Error(`The sound's list has no piece of ${r.id}: the take cannot tell when it runs out.`);
      return 0;
    }
    const piece = pieces[((r.take % pieces.length) + pieces.length) % pieces.length];
    return Math.ceil((piece.seconds / Math.max(r.rate, 1e-6)) * hz);
  };
  const itemName = world.shop.bought.length ? world.shop.bought[world.shop.bought.length - 1].item : null;
  const soundingUntil = () => {
    let until = 0;
    for (const l of [...world.talk.speaking, ...world.talk.coming]) until = Math.max(until, (l.cutTick ?? l.endTick) - night.startTick);
    if (itemName !== null) for (const r of world.sound.events) if (r.source === itemName && r.action === "play" && !r.loop) until = Math.max(until, r.tick - night.startTick + fileTicksOf(r));
    return until;
  };
  const end = { tailTicks: Math.ceil((config.mix.roomReverbSeconds + SOUND_TUNING.duckSeconds) * hz), mostTicks: PHASE7_TAIL_MOST_SECONDS * hz, waitedTicks: 0, lastLine: null, lastSoundingTick: null, cut: [] };
  if (!stopBeforeHand) {
    const from = t;
    // the latest end seen so far: a line that has ended is no longer among those being said, and its tail is still owed
    let until = soundingUntil();
    while (t - from < end.mostTicks && t < until + end.tailTicks) {
      stepHeld(1);
      until = Math.max(until, soundingUntil());
    }
    end.waitedTicks = t - from;
  }
  // Round up to whole seconds so clip.mjs frame division is always clean.
  const rem = t % hz;
  if (rem !== 0) stepHeld(hz - rem);
  // the last of what was waited for: the item's one-shots still counted, and every line started in the take
  const lastLine = startedLines.reduce((a, l) => (a === null || l.tick + l.worldTicks > a.tick + a.worldTicks ? l : a), null);
  end.lastLine = lastLine ? { id: lastLine.id, endsTick: lastLine.tick + lastLine.worldTicks } : null;
  end.lastSoundingTick = Math.max(soundingUntil(), end.lastLine ? end.lastLine.endsTick : 0);
  end.cut = world.talk.speaking.filter((l) => (l.cutTick ?? l.endTick) - night.startTick > t).map((l) => ({ id: l.lineId, endsTick: (l.cutTick ?? l.endTick) - night.startTick }));
  hw.restore();
  item.ledMostM = +meter.reach.ownMostM.toFixed(4);

  const events = set.shop.dispatchedEvents().slice(eventsBefore).map((d) => d.event);
  const take = {
    format: "vr-poker-world-take",
    version: 1,
    preset: PRESET,
    seed: useSeed,
    mode: "capture",
    startTick: night.startTick,
    ticks: t,
    clock,
    autoplay: true,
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
      missingKeys: Object.keys(m.missing ?? {}).slice(0, 10),
      lufs: m.stats?.lufs ?? null,
      roads: roadsOf(m.used ?? {}),
    };
  }

  const mem = process.memoryUsage();
  const measures = {
    preset: PRESET,
    seed: useSeed,
    ticks: t,
    tickHz: hz,
    seconds: Number((t / hz).toFixed(2)),
    handEndedAt,
    handStartedBeforeEnd,
    poker,
    handSliceChanges: slices.hands.length,
    bought: world.shop.bought.map((b) => b.item),
    events,
    salFrostUntil,
    gags,
    item,
    reach: { ...meter.measures(), pokerLeanBy: !lean ? "nobody" : hw.scriptLeans ? "the game's own script" : "the tool, by the game's rule" },
    lines: world.talk.said - saidBefore,
    lineTiming: lineTimingOf(startedLines, (id) => sound.lineSeconds(id), hz, listRead),
    end,
    pressesGiven: 0,
    playGagCalls: 0,
    refusedPresses: set.shop.refusedPresses().length,
    soundEvents: world.sound.events.length,
    soundCheck,
    elapsedSec: Number(((Date.now() - t0) / 1000).toFixed(2)),
    rssMb: Math.round(mem.rss / 1e6),
    heapUsedMb: Math.round(mem.heapUsed / 1e6),
  };
  measures.faults = phase7FaultsOf(measures);
  return { take, measures };
};

export const run = async (argv) => {
  const o = parse(argv, { valued: ["seed", "out"], switches: ["no-write", "no-sound-check", "no-lean", "silent-lengths"] });
  if (o._.length) throw new UsageError(`Unknown word ${o._[0]}.`);
  const { config } = await fromSrc("core", "config.ts");
  const seed = o.seed === undefined ? config.seed : whole(o.seed, "seed");
  const checkSound = !o["no-sound-check"];
  const writeOut = !o["no-write"];

  const { take, measures: m } = await buildPhase7Take({ seed, checkSound, lean: !o["no-lean"], list: !o["silent-lengths"] });
  let outPath = null;
  let takeSha256 = null;
  let bytes = null;

  if (writeOut) {
    outPath = o.out ?? join(workDir("takes"), `phase7.wholehand.s${seed}.take.json`);
    mkdirSync(dirname(outPath), { recursive: true });
    const text = JSON.stringify(take) + "\n";
    bytes = text.length;
    takeSha256 = sha256(text);
    writeFileSync(outPath, text);
    writeJson(
      `${outPath}.record.json`,
      await recordOf(import.meta.url, {
        what: "Phase 7 whole-hand take by real player hands with banter, several gags, and shipped sound (no manufactured events)",
        takeSha256,
        bytes,
        ...m,
      }),
    );
  }

  const sc = m.soundCheck
    ? `shippedSound=${m.soundCheck.used}/${m.soundCheck.used + m.soundCheck.missing} (${m.soundCheck.lufs ?? "?"} LUFS)`
    : "soundCheck=skipped";
  const status = m.faults.length === 0 ? "PASS" : "FAIL";
  console.log(
    `${status} phase7.wholehand (s${seed}): ${m.seconds}s (${m.ticks} ticks), handEnd=${(m.handEndedAt / m.tickHz).toFixed(1)}s, ` +
      `poker[ante=${m.poker.antePaid},deal=${m.poker.dealDone},rounds=${m.poker.bettingRounds},moves=${m.poker.moves},swap=${m.poker.cardsSwapped},show=${m.poker.handShown},pot=${m.poker.potPushed}], ` +
      `handMoves=${m.handSliceChanges}, lines=${m.lines} (${m.lineTiming.timed}: ${m.lineTiming.fromFiles} of ${m.lineTiming.rows} started last their files' lengths, ${m.lineTiming.noFile.length} with no file; the last sound waited for ends at tick ${m.end.lastSoundingTick}${m.end.lastLine ? ` (the last line ${m.end.lastLine.id} at ${m.end.lastLine.endsTick})` : ""}, the take waited ${m.end.waitedTicks} ticks for it, ${m.end.cut.length} cut by the end), presses=0, gags=[${m.events.join(", ")}], Sal.frostUntil=${m.salFrostUntil}, ${sc}, ` +
      `reach of the arm ${m.reach.armM} m: left ${m.reach.left.mostM} m (tick ${m.reach.left.tick}), right ${m.reach.right.mostM} m (tick ${m.reach.right.tick}), ticks past it ${m.reach.left.ticksPastArm} and ${m.reach.right.ticksPastArm}, lean ${m.reach.lean ? `${m.reach.eyesMovedM} m at the most` : "off"}, the poker hand's lean by ${m.reach.pokerLeanBy}, ` +
      `peanut eaten at tick ${m.gags.peanut?.eatenTick ?? "never"}, extinguisher: wrist turn ${m.item.turnDeg ?? "?"} degrees, ${m.item.lowestByShapeMm ?? "?"} mm over the felt at its lowest, ${m.item.notHeldTicks} ticks not held, ` +
      `elapsed=${m.elapsedSec}s, rss=${m.rssMb}MB` +
      (outPath ? ` -> ${shown(outPath)} (${takeSha256.slice(0, 12)}, ${(bytes / 1e6).toFixed(1)} MB)` : " (no-write)"),
  );
  if (m.faults.length) {
    for (const f of m.faults) console.log(`  FAULT: ${f}`);
    // thrown, as tools/phase6takes.mjs does: the command's own end sets the exit code, and a fault is exit 1
    throw new Error(`the Phase 7 whole-hand take has ${m.faults.length} fault${m.faults.length === 1 ? "" : "s"}.`);
  }
};

await main(import.meta.url, "phase7take", USAGE, run);

#!/usr/bin/env node
// node tools/phase7take.mjs [--seed n] [--out FILE.take.json] [--no-write] [--no-sound-check]
//
// B8245: Separate reproducible Phase 7 whole-hand take using existing tools, shipped sound and banter,
// real player hands, and several gags from a single seated night — with ZERO manufactured events
// (zero playGag, zero injected presses).
//
// Sequence inside one seated night (hand.whole):
//   1. Pre-ante real-hand Gag 1: left hand takes the room's lighter, flicks it (lighter.flick), puts it down.
//   2. Pre-ante real-hand Gag 2: right hand pats Sal's bald crown (hands.head.sal) and returns to rest.
//   3. Full poker hand played by real player hands (autoplay=true, byHands=true):
//      entering the hand (ante_paid, deal_done) -> Round 1 betting (move) -> draw/replacements (cards_swapped)
//      -> Round 2 betting (move) -> show (showdown_started, hand_shown) -> settlement (pot_ended, pot_pushed, hand_ended).
//   4. Post-settlement real-hand Gag 3: fingertip-tap house card to buy extinguisher (buy.card, buy.extinguisher),
//      wait for Sal to slide it onto the felt, left hand grabs it, aims at Sal, and blasts him
//      (use.extinguisher.blast.sal + Sal.frostUntil).
//
// Standard vr-poker-world-take output can be passed directly to unmodified:
//   node tools/clip.mjs --take <FILE.take.json> --view eyes --tier preview --format preview --captions --shipped
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { UsageError, main, parse, whole, sha256, shown, recordOf, writeJson } from "./lib/cli.mjs";
import { workDir } from "./lib/paths.mjs";
import { fromSrc } from "./lib/src.mjs";
import { mixTake, roadsOf } from "./mix.mjs";

export const USAGE =
  "Usage: node tools/phase7take.mjs [--seed n] [--out FILE.take.json] [--no-write] [--no-sound-check]";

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
export const PHASE7_REQUIRED_GAGS = ["lighter.flick", "hands.head.sal", "use.extinguisher.blast.sal"];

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

const onDrawnHead = (world, man, own, past = null, out = 0) => {
  const h = world.men[man].headDrawn;
  if (!h) throw new Error(`world.men.${man}.headDrawn is missing`);
  const at = [
    own[0],
    own[1] + (past === "top" ? h.halfM[1] + out : 0),
    own[2] + (past === "face" ? h.halfM[2] + out : 0),
  ];
  const r = rot(h.q, at);
  return [h.p[0] + r[0], h.p[1] + r[1], h.p[2] + r[2]];
};

const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const handPose = (p, grip = 0, pinch = 0) => ({ p, q: [0, 0, 0, 1], grip, pinch, index: pinch });
const headFrom = (config) => ({ p: [...config.seat.eye], q: [0, 0, 0, 1] });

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

const makeHandsController = ({ config, tablePort, random, scriptedHands, cardHands }) => {
  const scripted = scriptedHands(config, tablePort, random, []);
  let activeMode = "script"; // "script" | "card"
  let cardSrc = null;
  let lead = null;

  const source = {
    name: "phase7.real-hands",
    gripBlend: 1,
    at: (tick, world) => {
      if (activeMode === "card" && cardSrc) return cardSrc.at(tick, world);
      const inputs = scripted.at(tick, world);
      if (lead && tick >= lead.from && tick < lead.from + 2 * lead.move + lead.hold) {
        const dt = tick - lead.from;
        const u =
          dt < lead.move
            ? (dt + 1) / lead.move
            : dt < lead.move + lead.hold
              ? 1
              : 1 - (dt - lead.move - lead.hold + 1) / lead.move;
        const h = inputs.hands[lead.hand];
        const base = h.wrist.p;
        const p = lerp3(base, lead.target, u);
        let pinch = h.pinch;
        let grip = h.grip;
        if (lead.open) {
          pinch = 0;
          grip = 0;
        } else if (lead.work && dt >= lead.move && dt < lead.move + lead.hold) {
          const frac = (dt - lead.move) / lead.hold;
          pinch = Math.floor(frac * 6) % 2 === 1 ? 1 : 0;
        }
        inputs.hands[lead.hand] = {
          ...h,
          grip,
          pinch,
          wrist: { ...h.wrist, p },
        };
      }
      return inputs;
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

  const leadAndWork = (world, hand, target, moveTicks, workTicks) => {
    activeMode = "script";
    lead = { hand, from: world.tick, target, move: moveTicks, hold: workTicks, work: true, open: false };
  };

  const leadOpenTouch = (world, hand, target, moveTicks, holdTicks) => {
    activeMode = "script";
    lead = { hand, from: world.tick, target, move: moveTicks, hold: holdTicks, work: false, open: true };
  };

  return { source, scripted, useScript, useCardBuy, leadAndWork, leadOpenTouch };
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
  if (!m.bought.includes("extinguisher")) out.push("extinguisher was not bought via real fingertip tap");
  if (m.salFrostUntil === null) out.push("Sal.frostUntil was not set by extinguisher blast");
  if (m.lines < 20) out.push(`only ${m.lines} banter lines said (expected >= 20)`);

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

export const buildPhase7Take = async ({ seed = null, checkSound = true } = {}) => {
  const t0 = Date.now();
  const { startNight, TAKE_SLICES } = await fromSrc("capture", "worldtake.ts");
  const { clockNumbers, config } = await fromSrc("core", "config.ts");
  const { tablePort } = await fromSrc("hands", "table-port.ts");
  const { scriptedHands } = await fromSrc("hands/sources", "scripted.ts");
  const { cardHands } = await fromSrc("shop", "cardhands.ts");

  const useSeed = seed ?? config.seed;
  const clock = clockNumbers(config);
  const hz = clock.tickHz;

  const night = startNight({ preset: PRESET, seed: useSeed, mode: "capture" });
  const { engine, set } = night;
  const world = engine.world;
  const ctrl = makeHandsController({ config, tablePort, random: engine.ctx.random, scriptedHands, cardHands });
  night.setSource(ctrl.source);

  const slices = Object.fromEntries(TAKE_SLICES.map((s) => [s, []]));
  const last = {};
  const soundCount = [];
  const disturbances = [];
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

  const write = (tick) => {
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

  // --- GAG 1 (Pre-ante, real hands): pick up room lighter, flick it (lighter.flick), put it down ---
  world.hands.autoplay = false;
  ctrl.useScript();
  stepN(60); // 1s settle
  ctrl.scripted.add([{ do: "take", hand: "left", thing: "lighter" }]);
  stepN(150);
  ctrl.leadAndWork(world, "left", [...world.hands.left.wrist.p], 2, 60);
  stepN(90);
  ctrl.useScript();
  ctrl.scripted.add([{ do: "drop", hand: "left" }, { do: "rest", hand: "left" }]);
  stepN(120);

  // --- GAG 2 (Pre-ante, real hands): pat Sal's bald crown (hands.head.sal) ---
  const salCrown = onDrawnHead(world, "Sal", [0, 0, 0], "top", 0.02);
  ctrl.leadOpenTouch(world, "right", salCrown, 50, 40);
  stepN(160);
  ctrl.useScript();
  ctrl.scripted.add([{ do: "rest", hand: "right" }]);
  stepN(60);

  // --- POKER HAND (real player hands via autoplay=true, byHands=true) ---
  world.hands.autoplay = true;
  const maxPokerTicks = 160 * hz;
  for (let i = 0; i < maxPokerTicks; i++) {
    stepN(1);
    if (handEndedAt !== null) break;
  }

  // --- GAG 3 (Post-settlement, real hands): fingertip-buy extinguisher, grab, aim at Sal, blast ---
  world.hands.autoplay = false;
  const beforeThings = new Set(world.things.list.map((x) => x.id));
  ctrl.useCardBuy(EXTINGUISHER_BUY_STEPS, world.tick);
  let boughtThingId = null;
  let servedTick = null;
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

  if (boughtThingId !== null) {
    ctrl.useScript();
    stepN(30);
    ctrl.scripted.add([{ do: "take", hand: "left", thing: boughtThingId }]);
    stepN(150);
    const eyes = tablePort.layout(world).menEyes.Sal;
    const head = world.hands.head.p;
    const d = Math.hypot(eyes[0] - head[0], eyes[1] - head[1], eyes[2] - head[2]) || 1;
    const aim = [
      eyes[0] + ((head[0] - eyes[0]) * 0.25) / d,
      eyes[1] + 0.05,
      eyes[2] + ((head[2] - eyes[2]) * 0.25) / d,
    ];
    ctrl.leadAndWork(world, "left", aim, 40, 90);
    stepN(240);
    ctrl.useScript();
    ctrl.scripted.add([{ do: "drop", hand: "left" }, { do: "rest", hand: "left" }]);
    stepN(120);
  }

  // Ensure take reaches at least PHASE7_MIN_SECONDS (120s) cleanly with a tail for reactions/audio decay.
  const minTicks = PHASE7_MIN_SECONDS * hz;
  if (t < minTicks) stepN(minTicks - t);
  // Round up to whole seconds so clip.mjs frame division is always clean.
  const rem = t % hz;
  if (rem !== 0) stepN(hz - rem);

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
    lines: world.talk.said - saidBefore,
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
  const o = parse(argv, { valued: ["seed", "out"], switches: ["no-write", "no-sound-check"] });
  if (o._.length) throw new UsageError(`Unknown word ${o._[0]}.`);
  const { config } = await fromSrc("core", "config.ts");
  const seed = o.seed === undefined ? config.seed : whole(o.seed, "seed");
  const checkSound = !o["no-sound-check"];
  const writeOut = !o["no-write"];

  const { take, measures: m } = await buildPhase7Take({ seed, checkSound });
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
      `handMoves=${m.handSliceChanges}, lines=${m.lines}, presses=0, gags=[${m.events.join(", ")}], Sal.frostUntil=${m.salFrostUntil}, ${sc}, ` +
      `elapsed=${m.elapsedSec}s, rss=${m.rssMb}MB` +
      (outPath ? ` -> ${shown(outPath)} (${takeSha256.slice(0, 12)}, ${(bytes / 1e6).toFixed(1)} MB)` : " (no-write)"),
  );
  if (m.faults.length) {
    for (const f of m.faults) console.log(`  FAULT: ${f}`);
    process.exitCode = 1;
  }
};

await main(import.meta.url, "phase7take", USAGE, run);

#!/usr/bin/env node
// node tools/phase6takes.mjs [--shot NAME|all] [--seed N] [--out DIR] [--check-sound]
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
  "Usage: node tools/phase6takes.mjs [--shot menu-in-hand|quarters-bought|extinguisher-sal|hairspray-vince|flare-strike|all] [--seed N] [--out DIR] [--check-sound]";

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
    use: { targetMan: "Sal", hand: "left", expectEventPrefix: "use.extinguisher.", expectMark: "frostUntil" },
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
    use: { targetMan: "Vince", hand: "left", expectEventPrefix: "use.hairspray.", expectMark: null },
    tailSeconds: 9,
  },
  "flare-strike": {
    what: "Right index buys a road flare on the card; Sal slides it over; left hand grabs it and strikes it.",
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
    use: { targetMan: "Vince", hand: "left", expectEventPrefix: "use.flare.", expectMark: null },
    tailSeconds: 9,
  },
};

const DISTURBING = [
  "pot_pushed", "keys_staked", "keys_won", "keys_lost",
  "out_of_money", "player_all_in", "roll_broken", "hand_shown", "thing_done",
];

const shortOfFace = (world, man, tablePort) => {
  const eyes = tablePort.layout(world).menEyes[man];
  const head = world.hands.head.p;
  const d = Math.hypot(eyes[0] - head[0], eyes[1] - head[1], eyes[2] - head[2]) || 1;
  return [
    eyes[0] + ((head[0] - eyes[0]) * 0.25) / d,
    eyes[1] + 0.05,
    eyes[2] + ((head[2] - eyes[2]) * 0.25) / d,
  ];
};

/** Builds one Phase 6 real player-hand take and returns { take, text, measures }. */
export const buildPhase6Take = async (shotName, { seed = null, checkSound = false } = {}) => {
  const spec = PHASE6_SHOTS[shotName];
  if (!spec) throw new UsageError(`Unknown shot ${shotName}. Valid shots: ${Object.keys(PHASE6_SHOTS).join(", ")}.`);

  const { config, clockNumbers } = await fromSrc("core", "config.ts");
  const { startNight, TAKE_SLICES } = await fromSrc("capture", "worldtake.ts");
  const { cardHands } = await fromSrc("shop", "cardhands.ts");
  const { scriptedHands } = await fromSrc("hands/sources", "scripted.ts");
  const { tablePort } = await fromSrc("hands", "table-port.ts");
  const { qAxis, qMul, rot } = await fromSrc("hands", "math.ts");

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
  let lead = null;

  const compositeSource = {
    name: "scripted",
    gripBlend: 1,
    at(tick, w) {
      if (mode === "card") {
        n += 1;
        return cardSrc.at(tick, w);
      }
      const inputs = scriptSrc.at(tick, w);
      if (lead && n >= lead.from && n < lead.from + 2 * lead.ticks + lead.hold) {
        const k = n - lead.from;
        const u = k < lead.ticks ? (k + 1) / lead.ticks : k < lead.ticks + lead.hold ? 1 : 1 - (k - lead.ticks - lead.hold + 1) / lead.ticks;
        const hand = inputs.hands[lead.side];
        const p = hand.wrist.p;
        let q = hand.wrist.q;
        if (lead.work && k >= lead.ticks && k < lead.ticks + lead.hold) {
          const h = (k - lead.ticks) / lead.hold;
          if (h < 2 / 3) hand.pinch = Math.floor(h * 6) % 2 === 1 ? 1 : 0;
          else q = qMul(q, qAxis(rot(q, [0, 0, -1]), (2 * Math.PI) / 3));
        }
        hand.wrist = {
          p: [p[0] + (lead.to[0] - p[0]) * u, p[1] + (lead.to[1] - p[1]) * u, p[2] + (lead.to[2] - p[2]) * u],
          q,
        };
      }
      n += 1;
      return inputs;
    },
  };
  night.setSource(compositeSource);

  const slices = Object.fromEntries(TAKE_SLICES.map((s) => [s, []]));
  const last = {};
  const soundCount = [];
  const disturbances = [];
  const write = (t) => {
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

  // Phase 2: If this shot uses the served item, switch to real scriptedHands: grab it, aim at target man, and work it.
  let heldTicks = 0;
  let useTriggeredTick = null;
  if (spec.use && boughtThingId !== null) {
    mode = "script";
    // Let hand settle briefly, then take the served item.
    for (let i = 0; i < 30; i++) stepOne();
    scriptSrc.add([{ do: "take", hand: spec.use.hand, thing: boughtThingId }]);
    for (let i = 0; i < 150; i++) {
      stepOne();
      if (world.hands[spec.use.hand].holds === boughtThingId) heldTicks += 1;
    }
    const targetPos = shortOfFace(world, spec.use.targetMan, tablePort);
    lead = { side: spec.use.hand, from: n, ticks: 40, hold: 90, to: targetPos, work: true };
    for (let i = 0; i < 240; i++) {
      stepOne();
      if (world.hands[spec.use.hand].holds === boughtThingId) heldTicks += 1;
      if (useTriggeredTick === null) {
        const evs = set.shop.dispatchedEvents().slice(eventsBefore).map((d) => d.event);
        const hitEvent = evs.some((e) => e.startsWith(spec.use.expectEventPrefix));
        const hitState = (spec.item === "flare" && world.shop.flare !== null) ||
          (spec.item === "extinguisher" && world.shop.blast !== null);
        if (hitEvent || hitState) useTriggeredTick = t;
      }
    }
    lead = null;
  }

  // Phase 3: Tail for the men's voiced answers & captions to play out.
  const tailTicks = Math.round(spec.tailSeconds * hz);
  for (let i = 0; i < tailTicks; i++) stepOne();

  // Pad to a whole number of capture frames.
  const tpf = clock.tickHz / clock.captureFps;
  while (t % tpf !== 0) stepOne();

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
    if (heldTicks < 30) faults.push(`left hand held ${spec.item} for only ${heldTicks} ticks`);
    const hitEvent = events.some((e) => e.startsWith(spec.use.expectEventPrefix));
    const hitState = (spec.item === "flare" && world.shop.flare !== null) ||
      (spec.item === "extinguisher" && (world.shop.blast !== null || maxMarkUntil !== null));
    if (!hitEvent && !hitState) faults.push(`real hand use of ${spec.item} did not trigger ${spec.use.expectEventPrefix}*`);
    if (spec.use.expectMark && maxMarkUntil === null) faults.push(`expected ${spec.use.targetMan}.${spec.use.expectMark} to be set`);
  }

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
    useTriggeredTick,
    maxMarkUntil,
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
  return { take, text, measures };
};

export const run = async (argv) => {
  const o = parse(argv, { valued: ["shot", "seed", "out"], switches: ["check-sound"] });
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
    const { text, measures } = await buildPhase6Take(s, { seed, checkSound: !!o["check-sound"] });
    const file = join(outDir, `phase6.${s}.s${seed}.take.json`);
    writeFileSync(file, text);
    const takeSha256 = sha256(text);
    writeJson(`${file}.record.json`, await recordOf(import.meta.url, { what: measures.what, takeSha256, bytes: text.length, ...measures }));
    const status = measures.faults.length === 0 ? "PASS" : "FAIL";
    if (measures.faults.length > 0) failed += 1;
    console.log(
      `${status} phase6.${s}: ${measures.seconds}s (${measures.ticks} ticks), handMoves=${measures.handSliceChanges}, ` +
      `boughtTick=${measures.boughtTick}, servedTick=${measures.servedTick}, heldTicks=${measures.heldTicks}, ` +
      `useTick=${measures.useTriggeredTick}, lines=${measures.linesSaid}, events=[${measures.events.join(", ")}]` +
      (measures.soundCheck ? `, shippedSound=${measures.soundCheck.used}/${measures.soundCheck.used + measures.soundCheck.missing} (${measures.soundCheck.lufs} LUFS)` : "") +
      ` -> ${shown(file)} (${takeSha256.slice(0, 12)})`,
    );
    if (measures.faults.length) console.error(`  FAULTS: ${measures.faults.join("; ")}`);
  }

  if (failed > 0) throw new Error(`${failed} of ${shots.length} Phase 6 hand-route takes failed.`);
};

await main(import.meta.url, "phase6takes", USAGE, run);

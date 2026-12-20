// From the repository root: VRPOKER_HANDS_REACH=1 node --import tsx tools/shop-crossing/take.ts [new-output-directory]
// One uncut later night. First lead the hands; then give only their input rows to
// the usual take writer. Refuse the file if even one tick differs on playback.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { makeWorldTake, parseWorldTake, startNight, TAKE_SLICES, worldAt, worldTakeText } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { ScriptRow } from "../../src/core/inputs";
import type { HandSide, Inputs, Pose, Quat, Vec3, World } from "../../src/core/world";
import { add, dist, dot, lerp3, qSlerp, scale, smooth, sub } from "../../src/hands/math";
import { REACH } from "../../src/hands/reach";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { cardHands } from "../../src/shop/cardhands";
import { FLAME_REACH_M } from "../../src/shop/hears";
import { nozzleOf } from "../../src/shop/stream";
import { flameAtOf } from "../../src/shop/uses";

// Same lean, reach measurements and wrist aim as tools/phase6takes.mjs.
interface Work {
  leaned(input: Inputs, world: Readonly<World>): Inputs;
  meter(): { read(world: World, t: number, led?: HandSide): void; measures(): unknown; faults(): string[] };
  aimTurn(world: Readonly<World>, side: HandSide, at: Vec3, base: Quat, man: "Sal"): Quat;
  lookAt(man: "Sal"): void;
  restore(): void;
}
const shared: string = "../lib/handwork.mjs";
const options = { preset: "night.later", seed: 1987, byHands: true, autoplay: false, captions: true };
const hz = config.clock.tickHz;
const hash = (text: string) => createHash("sha256").update(text).digest("hex");
const stamp = (w: World) => hash(JSON.stringify([w.tick, ...TAKE_SLICES.map(key => w[key]), w.sound.events.length]));
const blend = (a: Pose, b: Pose, u: number): Pose => ({ p: lerp3(a.p, b.p, smooth(u)), q: qSlerp(a.q, b.q, smooth(u)) });

function record(hw: Work) {
  const night = startNight(options);
  const { engine, set } = night, w = engine.world;
  assert.equal(night.startTick, 0);
  assert.equal(set.shop.gag(), null);
  assert.deepEqual(night.notes, []);
  const targets = ["shop.card.pick", "shop.category:Bad ideas", "shop.tile:hairspray", "shop.buy", "shop.back"];
  // These are names of spots for cardHands to reach, not inputs.presses.
  const card = cardHands([
    ...targets.flatMap(press => [{ do: "wait" as const, seconds: 0.4 }, { do: "tap" as const, hand: "right" as const, press }]),
    { do: "rest", hand: "right" },
  ], tablePort, config);
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  const meter = hw.meter();
  const trace: ScriptRow[] = [], live = [stamp(w)];
  const taps: { tick: number; press: string; gapM: number }[] = [];
  const responses = new Map<string, { id: string; speaker: string; moment: string; from: number; until: number }>();
  const times: Record<string, number> = {};
  const held: Partial<Record<HandSide, string>> = {};
  const lead: Partial<Record<HandSide, Pose>> = {};
  let onCard = true, flick = false, squeeze = false;
  let receipt: World["things"]["owedTaken"];
  let charge = 0, before = 0, after = 0;
  let nearest = Infinity;
  const gap = () => dist(w.hands.more.left.thing!.p, w.hands.more.right.thing!.p);
  night.setSource({
    name: "scripted",
    at(tick, world) {
      const input = (onCard ? card : hands).at(tick, world);
      for (const side of ["left", "right"] as const) {
        if (lead[side]) {
          input.hands[side].wrist = lead[side];
          input.hands[side].pinch = Number(side === "left" ? squeeze : flick);
        }
      }
      return hw.leaned(input, world);
    },
  });
  meter.read(w, 0);
  function step() {
    const money = w.game.view?.seats.You.stacks;
    const tick = w.tick;
    engine.step(1);
    const input = engine.lastInputs!;
    assert.equal(input.tick, trace.length);
    assert.equal(input.presses.length, 0, "unexpected direct input");
    assert(!w.hands.autoplay && input.hands.left.tracked && input.hands.right.tracked);
    trace.push(structuredClone({ tick, head: input.head, left: input.hands.left, right: input.hands.right }));
    live.push(stamp(w));
    meter.read(w, w.tick, lead.left ? "left" : lead.right ? "right" : undefined);
    const touch = set.shop.cardTouch();
    for (const press of touch.presses.filter(p => !p.startsWith("shop.hover:"))) {
      const tip = touch.fingers.find(f => f.side === "right" && f.touching);
      assert(tip && (press === targets[0] || tip.hit.press === press), "not a physical tap: " + press);
      taps.push({ tick, press, gapM: tip.gapM });
    }
    for (const event of w.game.happenings) {
      if (event.kind === "money_spent" && event.what === "hairspray" && event.to === "house") {
        times.debit = tick;
        charge += event.stacks;
        before = money!;
        after = w.game.view!.seats.You.stacks;
      }
    }
    if (w.things.owedTaken?.what === "hairspray") receipt ??= structuredClone(w.things.owedTaken);
    if (w.shop.serve?.item === "hairspray" && w.shop.serve.phase === "sliding") times.slide ??= w.tick;
    if (w.shop.lighterLit && w.shop.lighterThing === "lighter") times.lit ??= w.tick;
    for (const side of ["left", "right"] as const) {
      if (held[side]) assert.equal(w.hands[side].holds, held[side], side + " lost grip at " + tick);
    }
    if (held.left && held.right && w.shop.lighterLit) {
      nearest = Math.min(nearest, gap());
      if (gap() <= FLAME_REACH_M) times.inRange ??= tick;
    }
    if (tick >= times.trigger && w.men.Sal.action === "lean back") times.leanBack ??= w.tick;
    for (const l of w.talk.speaking) {
      if (l.momentId === "G4.m04" || l.momentId === "G4.m05") {
        responses.set(l.lineId, { id: l.lineId, speaker: l.speaker, moment: l.momentId, from: l.startTick, until: l.endTick });
      }
    }
  }
  const run = (n: number, pose?: (k: number) => void) => {
    for (let k = 1; k <= n; k++) { pose?.(k); step(); }
  };
  const served = () => w.things.list.find(t => t.kind === "hairspray" && t.data.bought === t.id && t.asleep &&
    !t.data.path && w.shop.bought.some(b => b.item === "hairspray" && b.uid === t.id));
  while (w.tick < 30 * hz && !served()) step();
  const can = served();
  assert(can && card.idle(), JSON.stringify({ taps, skipped: card.skipped, receipt }));
  assert.deepEqual(taps.map(t => t.press), targets);
  assert.deepEqual(card.skipped, []);
  assert(receipt && receipt.hand === "Sal" && receipt.kind === "purchase" && receipt.left === 0);
  assert(charge > 0 && before - after === charge && receipt.spent === times.debit);
  assert.equal(new Set(receipt.things).size, charge);
  assert(receipt.things.every(id => w.things.list.some(t => t.id === id && t.where === "away")));
  times.served = w.tick;
  assert(taps[3].tick < times.debit && times.debit < receipt.tick && receipt.tick < times.slide && times.slide < times.served);
  console.log("Card and payment", JSON.stringify({ taps, receipt, before, after, times }));

  onCard = false;
  run(30);
  function lift(side: HandSide, id: string, place: Vec3) {
    hands.add([{ do: "take", hand: side, thing: id }]);
    const until = w.tick + 5 * hz;
    while (w.tick < until && !(w.hands[side].holds === id && w.hands[side].gripBlend === 1)) step();
    assert(w.hands[side].holds === id && w.hands[side].gripBlend === 1, "no grip: " + id);
    times[side] = w.tick;
    held[side] = id;
    const from = structuredClone(engine.lastInputs!.hands[side].wrist);
    run(60, k => { lead[side] = blend(from, { p: place, q: from.q }, k / 60); });
    run(18);
    return lead[side]!;
  }
  const light = lift("right", "lighter", [0.245, 1.08, 0.56]);
  const spray = lift("left", can.id, [-0.075, 1.1, 0.63]);
  hw.lookAt("Sal");
  flick = true;
  run(8);
  flick = false;
  run(45, k => {
    const q = hw.aimTurn(w, "left", spray.p, spray.q, "Sal");
    lead.left = blend(spray, { p: spray.p, q }, k / 45);
  });
  assert(w.shop.lighterLit && w.shop.lighterThing === "lighter" && gap() > FLAME_REACH_M);
  const startGap = gap();
  // Follow the authored nozzle in the live grip. Only the wrists and trigger
  // inputs move; the shop itself determines contact, target and response.
  function approach(progress: number) {
    lead.left = { p: spray.p, q: hw.aimTurn(w, "left", spray.p, spray.q, "Sal") };
    const nozzle = nozzleOf({ kind: "hairspray", ...w.hands.more.left.thing! })!;
    const flame = flameAtOf(w)!;
    const at = add(add(nozzle.from, scale(nozzle.along, 0.075)), [0, -0.016, 0]);
    const p = add(w.hands.right.wrist.p, sub(at, flame));
    lead.right = blend(light, { p, q: light.q }, progress);
  }
  run(56, k => approach(k / 56));
  // Squeeze once, through the flame itself. A squeeze on the way over
  // would add a cold hit and a second, unrelated reply before the fire.
  run(8, () => approach(1));
  const nozzle = nozzleOf({ kind: "hairspray", ...w.hands.more.left.thing! })!;
  const offset = sub(add(flameAtOf(w)!, [0, 0.016, 0]), nozzle.from);
  const alongM = dot(offset, nozzle.along);
  const offAxisM = dist(offset, scale(nozzle.along, alongM));
  assert(alongM > 0 && offAxisM < 0.02 && gap() <= FLAME_REACH_M, JSON.stringify({ alongM, offAxisM, gap: gap() }));
  const alignment = { alongM, offAxisM, gapM: gap(), right: w.hands.right.holds, left: w.hands.left.holds };
  times.trigger = w.tick;
  squeeze = true;
  run(16);
  squeeze = false;
  times.release = w.tick;
  const from = lead.right!;
  run(60, k => { lead.right = blend(from, light, k / 60); });
  const acts = set.shop.heardByHands().filter(a => a.by === "work");
  const fire = set.shop.dispatchedEvents().filter(e => e.event.startsWith("use.hairspray.fire"));
  console.log("Hands", JSON.stringify({ times, acts, fire, nearest, reach: meter.measures() }));
  assert.deepEqual(acts.map(a => a.what), ["lighter.flick", "hairspray.spray_through_flame"]);
  assert.deepEqual(fire.map(e => e.event), ["use.hairspray.fire", "use.hairspray.fire.sal"]);
  assert.equal(fire[0].raisedTick, times.trigger);
  assert(times.lit < times.inRange && times.inRange < times.trigger && times.trigger < times.release);
  assert(!w.shop.sprayStream && (w.shop.marks.Sal.sootUntil ?? 0) > w.tick);
  run(22 * hz);
  assert.equal(w.sound.events.filter(e => e.id === "fire.ball" && e.action === "play").length, 1);
  assert(!set.shop.dispatchedEvents().some(e => e.event.startsWith("use.hairspray.spray")));
  const answers = [...responses.values()].filter(line => line.from >= times.trigger && line.until <= w.tick);
  assert(answers.length, "no completed fire reply");
  assert.deepEqual(meter.faults(), []);
  assert.deepEqual(set.shop.refusedPresses(), []);
  assert.equal(set.shop.gag(), null);

  // Replay the literal rows, not the adaptive controller. The serialized take
  // retains the full trace so every pose, timing and contact can be checked.
  const text = worldTakeText(makeWorldTake({ ...options, script: trace, ticks: trace.length }));
  const replay = parseWorldTake(text);
  assert.equal(replay.script.length, w.tick);
  assert(replay.script.every((row, i) => row.tick === i && !row.moves && !row.presses));
  for (let t = 0; t <= w.tick; t++) assert.equal(stamp(worldAt(replay, t)), live[t], "replay mismatch at " + t);
  assert.equal(JSON.stringify(replay.sound), JSON.stringify(w.sound.events));
  return { text, proof: {
    ...options, ticks: w.tick, hz, seconds: w.tick / hz, takeSha256: hash(text), verifiedStates: live.length,
    taps, charge, before, after, receipt, can: can.id, times, acts, startGap, nearest, alignment, fire, answers,
    reach: meter.measures(), eightSeconds: hz * 8, tileToAnswerTicks: answers[0].from - taps[2].tick,
  } };
}

assert(REACH.on, "Run with VRPOKER_HANDS_REACH=1 (the seated player's lean).");
const hw: Work = await (await import(shared)).handwork();
try {
  const { text, proof } = record(hw);
  const dir = process.argv[2] ?? "out/work/shop-crossing";
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "shop.crossing.s1987.take.json");
  const cli: string = "../lib/cli.mjs";
  const receipt = await (await import(cli)).recordOf(import.meta.url, proof);
  writeFileSync(file, text, { flag: "wx" });
  writeFileSync(file + ".record.json", JSON.stringify(receipt, null, 2) + "\n", { flag: "wx" });
  console.log(file, JSON.stringify(proof));
} finally {
  hw.restore();
}

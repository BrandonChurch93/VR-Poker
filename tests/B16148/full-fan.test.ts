// A full fan leaves on the draw. The headset frame is the ONLY input to the live engine.
// Unlike the split packet in B15076, no card stays behind and no discard is requested.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { stillInputs, type HandSide, type Vec3 } from "../../src/core/world";
import { add, dist, lerp3, sub } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { CURLS } from "../../src/hands/poses";
import { REACH } from "../../src/hands/reach";
import { jointsOf } from "../../src/hands/skeleton";
import { shoulderOf } from "../../src/hands/sleeve";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { cardsOf, handOf, rowCardPose } from "../../src/scenes/table/cards";
import { TABLE } from "../../src/scenes/table/layout";
import { FAN_ID } from "../../src/scenes/table/queries";
import { isFree } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { leaningHead } from "../lean-input";

beforeAll(async () => { await readTheList(); });

for (const mode of ["controller", "tracked"] as const) {
  it(mode + ": all five thrown right during the draw return free and lift again", () => {
    const seed = 1987, hz = config.clock.tickHz, limit = Math.round(config.shop.returnSeconds * hz);
    const live = startNight({ preset: "night.later", mode: "live", seed, byHands: true, autoplay: false });
    const { engine } = live, w = engine.world;
    assert.equal(w.seed, seed);
    const plan = scriptedHands(config, tablePort, createRandom(seed), [], { fingersOnly: true });
    const base = stillInputs(0, config), lean = leaningHead();
    let sweep = -1, lastWrist: Vec3 | undefined, peakStep = 0, maxLean = 0, maxArm = 0;
    const sides = ["left", "right"] as const;
    const source = headsetSource((tick, world) => {
      const sample = plan.at(tick, world);
      // Chest-high wind-up, lateral stroke, open before the end, follow through.
      // These are poses in the sensor rig, not velocities or targets passed to the table.
      if (sweep >= 0) {
        const i = sweep++, right = sample.hands.right;
        const wind: Vec3 = [0.16, 1.06, 0.59], out: Vec3 = [0.52, 1.11, 0.59];
        const p = i < 24 ? lerp3(right.wrist.p, wind, i / 24)
          : i <= 32 ? lerp3(wind, out, (i - 24) / 8)
          : lerp3(out, right.wrist.p, Math.min(1, (i - 32) / 30));
        sample.hands.right = { ...right, wrist: { ...right.wrist, p },
          ...(i >= 31 ? { pinch: 0, curl: CURLS.open } : {}) };
        if (lastWrist) peakStep = Math.max(peakStep, dist(p, lastWrist));
        lastWrist = [...p];
      }
      const head = lean(sample);
      if (sweep >= 0) {
        maxLean = Math.max(maxLean, dist(head.p, base.head.p));
        const shift = sub(head.p, base.head.p);
        for (const side of sides)
          maxArm = Math.max(maxArm, dist(sample.hands[side].wrist.p, add(shoulderOf(side), shift)));
      }
      const sensor = (side: HandSide) => {
        const h = sample.hands[side];
        return mode === "controller" ? { ...emulatedController(h), joints: null }
          : { grip: null, trigger: 0, squeeze: 0, joints: jointsOf(side, h.wrist, h.pinch, h.curl) };
      };
      return { head, left: sensor("left"), right: sensor("right") };
    }, base);
    live.setSource(source);

    const marks: Record<string, number> = {}, encounters: unknown[] = [], antes: number[] = [];
    const mine = () => handOf(w.things, "You");
    const prompt = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
    const report = () => JSON.stringify({ mode, seed, marks, tick: w.tick, pending: w.game.pending, peakStep, maxLean, maxArm,
      holds: sides.map(s => w.hands[s].holds), skipped: plan.skipped, encounters,
      cards: mine().map(c => [c.id, c.data.slot, c.data.spot, c.heldBy, c.where, c.p]) });
    let observe: (() => void) | undefined;
    const step = () => {
      engine.step(1);
      const input = engine.lastInputs!;
      assert(!input.presses.length && !w.hands.presses.length && !w.hands.autoplay);
      for (const side of sides) {
        const h = input.hands[side];
        assert(source.kinds()[side] === mode && h.tracked && h.holds === undefined && h.sentTo === undefined);
        assert(mode === "controller" ? h.joints === null : h.joints?.length === 175);
      }
      const deck = cardsOf(w.things);
      assert(deck.length === 52 && new Set(deck.map(c => c.id)).size === 52 &&
        new Set(deck.map(c => c.data.rank + ":" + c.data.suit)).size === 52);
      for (const e of w.game.happenings) {
        if (e.kind === "ante_paid" && e.seat === "You") antes.push(e.dollars);
        if (e.kind === "move_refused" || e.kind === "money_spent") assert.fail(JSON.stringify(e) + report());
      }
      observe?.();
    };
    const until = (done: () => boolean, ticks = 90 * hz) => {
      while (!done() && ticks-- > 0) step();
      if (!done()) assert.fail(report());
    };
    const play = (...steps: ScriptStep[]) => {
      plan.add(steps);
      step();
      until(() => plan.idle());
      assert.deepEqual(plan.skipped, []);
    };
    const lift = () => play({ do: "take", hand: "right", thing: FAN_ID }, { do: "look", hand: "right" });
    const holdingFive = () => w.hands.right.holds === FAN_ID && w.hands.left.holds === null &&
      mine().length === 5 && mine().every(c => c.heldBy === "right" && c.where === "hand" &&
        c.data.spot === "fan" && c.p[1] > TABLE.feltY);
    until(() => prompt("ante"));
    play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
    until(() => prompt("turn"));
    assert.deepEqual(antes, [config.game.anteStacks * config.game.stackValue]);
    play({ do: "knock", hand: "right" }, { do: "rest", hand: "right" });
    until(() => prompt("draw"));
    marks.draw = w.tick;
    const view = () => w.game.view!;
    const account = () => [view().totalDollars, view().potDollars, view().potStacks,
      ...Object.values(view().seats).flatMap(s => [s.dollars, s.stacks])];
    const ledger = account(), faces = JSON.stringify(view().seats.You.cards);
    const hand = view().handNumber, number = w.game.stepNumber;
    const five = mine().map((c, slot) => ({ id: c.id, slot, flight: -1, out: -1, path: -1,
      home: -1, errorMm: -1, farM: 0, pass: "" }));
    assert.equal(five.length, 5);
    let watching = false;
    observe = () => {
      const tick = w.tick - 1, cards = mine();
      if (!prompt("draw") || w.game.stepNumber !== number || view().handNumber !== hand ||
          JSON.stringify(view().seats.You.cards) !== faces || cards.length !== 5 ||
          w.hands.reading.length || w.hands.moves.some(m => m.do !== "thing")) assert.fail(report());
      assert.deepEqual(account(), ledger);
      for (const e of w.game.happenings)
        if (["cards_swapped", "move", "ante_paid", "stacks_returned", "hand_ended", "hand_started"].includes(e.kind))
          assert.fail(JSON.stringify(e) + report());
      for (const r of five) {
        const c = cards[r.slot], face = view().seats.You.cards[r.slot];
        if (c.id !== r.id || c.owner !== "You" || c.data.slot !== r.slot ||
            c.data.rank !== face.rank || c.data.suit !== face.suit) assert.fail(report());
        if (!watching) continue;
        const flight = w.things.cardThrows?.find(f => f.id === r.id);
        if (flight && r.flight < 0) {
          assert(flight.held === FAN_ID && flight.tick === tick && c.where === "air" && isFree(c), report());
          r.flight = tick;
        }
        if (r.flight < 0) continue;
        for (const e of w.things.happened) if (e.id === c.id && (e.what === "hit" || e.what === "landed")) {
          encounters.push([tick, c.id, e.what, e.on]);
          if (r.path < 0 || e.what === "hit") assert.fail(report());
        }
        if (c.where === "air" && isFree(c)) {
          const d = Math.hypot(c.p[0], c.p[2]);
          r.farM = Math.max(r.farM, d);
          if (r.out < 0 && d > TABLE.radius) r.out = tick;
        }
        if (r.path < 0 && c.data.path && c.data.spot === "row") r.path = tick;
        if (typeof c.data.passMan === "string") r.pass = c.data.passMan;
        const mm = 1000 * dist(c.p, rowCardPose("You", r.slot, false).p);
        const down = isFree(c) && c.asleep && c.where === "table" && c.data.spot === "row" &&
          c.data.faceUp === false && mm <= config.hands.checks.returnToleranceMm;
        if (r.home < 0 && down) { r.home = tick; r.errorMm = mm; }
        if (r.home >= 0 && !down) assert.fail(report());
      }
    };
    lift();
    assert(holdingFive(), report());
    marks.lift = w.tick;
    watching = true;
    sweep = 0;
    until(() => sweep >= 64 && five.every(r => r.home >= 0), limit + 65);
    // End the pose planner's old grip with the sensor already open; no world hand is commanded.
    play({ do: "drop", hand: "right" });
    sweep = -1;
    play({ do: "rest", hand: "right" });
    console.log(JSON.stringify({ mode, phase: "back", five, encounters }));
    assert(!w.things.cardThrows?.length && sides.every(s => !w.hands[s].holds), report());
    assert(maxArm <= REACH.stretchM + 1e-6 && maxLean <= REACH.leanMostM + 1e-6, report());
    for (const r of five)
      assert(r.flight === five[0].flight && r.flight >= marks.lift && r.out >= r.flight &&
        r.path > r.out && r.home > r.path && r.home - r.flight <= limit, JSON.stringify(five) + report());
    watching = false;
    lift();
    assert(holdingFive(), report());
    marks.liftAgain = w.tick;
    console.log(JSON.stringify({ mode, seed, marks, hand, number, antes, ledger, finalLedger: account(),
      limit, peakStep, maxArm, maxLean, five, encounters, again: mine().map(c => [c.id, c.p[1]]) }));
  }, 90_000);
}

import assert from "node:assert/strict";
import { measure } from "./measure";
import { it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { stillInputs, type Vec3 } from "../../src/core/world";
import { add, dist, dot, lerp3, norm, rot, sub } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { REACH } from "../../src/hands/reach";
import { shoulderOf } from "../../src/hands/sleeve";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { FAN_ID, rowCardPose } from "../../src/scenes/table";
import { cardsOf, handOf } from "../../src/scenes/table/cards";
import { insideReach, TABLE } from "../../src/scenes/table/layout";
import { isFree } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { leaningHead } from "../lean-input";

it("at the draw, toss four off the side while keeping the fifth pinched, then exchange that fifth only", async () => {
  const list = await readTheList();
  const pad = await measure("Vince");
  const n = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const w = n.engine.world, hz = config.clock.tickHz, limit = hz * config.shop.returnSeconds;
  const plan = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  const lean = leaningHead(), base = stillInputs(0, config);
  let sweep = -1, reserve = false, maxLean = 0, maxArm = 0, speed = 0;
  let prev: Vec3 | undefined;
  // Only gripSpace, trigger, squeeze and head cross the input boundary. A short
  // lateral stroke at chest height, away from the fold line and the men.
  const source = headsetSource((tick, world) => {
    const a = plan.at(tick, world);
    const hand = a.hands.left, i = sweep;
    if (i >= 0) {
      const wind: Vec3 = [-0.18, 1.06, 0.56], out: Vec3 = [-0.54, 1.11, 0.56];
      hand.wrist.p = i < 24 ? lerp3(hand.wrist.p, wind, i / 24)
        : i <= 32 ? lerp3(wind, out, (i - 24) / 8)
        : lerp3(out, hand.wrist.p, Math.min(1, (i - 32) / 30));
      if (prev) speed = Math.max(speed, hz * dist(prev, hand.wrist.p));
      prev = [...hand.wrist.p];
      sweep++;
    }
    const head = lean(a), offset = sub(head.p, base.head.p);
    if (reserve) {
      maxLean = Math.max(maxLean, dist(head.p, base.head.p));
      for (const side of ["left", "right"] as const)
        maxArm = Math.max(maxArm, dist(a.hands[side].wrist.p, add(shoulderOf(side), offset)));
    }
    const left = emulatedController(hand), right = emulatedController(a.hands.right);
    if (i >= 31) left.trigger = left.squeeze = 0;
    if (reserve) right.trigger = 1;
    return { head, left: { ...left, joints: null }, right: { ...right, joints: null } };
  }, stillInputs(0, config));
  n.setSource(source);
  const prompt = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const mine = () => handOf(w.things, "You"), view = () => w.game.view!;
  const money = () => [view().totalDollars, view().potDollars, ...Object.values(view().seats).map(s => s.dollars)];
  const crossed: number[][] = [], swaps: number[] = [], cues: unknown[] = [];
  const marks: Record<string, number> = {};
  const log = () => JSON.stringify({ tick: w.tick, marks, pending: w.game.pending, crossed, swaps, cues, speed, maxLean, maxArm,
    hands: [w.hands.left.holds, w.hands.right.holds], mine: mine().map(t => [t.id,t.data.slot,t.where,t.data.spot,t.heldBy,t.p]) });
  let check: (() => void) | undefined;
  const step = () => {
    n.engine.step(1);
    const input = n.engine.lastInputs!;
    assert(!input.presses.length && !w.hands.presses.length && !w.hands.autoplay);
    assert(source.kinds().right === "controller" && source.kinds().left === "controller");
    const deck = cardsOf(w.things);
    assert.equal(deck.length, 52);
    assert.equal(new Set(deck.map(c => c.id)).size, 52);
    assert.equal(new Set(deck.map(c => c.data.rank + ":" + c.data.suit)).size, 52);
    for (const m of w.hands.moves) if (m.do === "cards_past_line") crossed.push([...m.cards]);
    for (const e of w.game.happenings) {
      if (e.kind === "money_spent" || e.kind === "move_refused" || (e.kind === "move" && e.seat === "You" && e.move === "fold"))
        assert.fail(JSON.stringify(e) + log());
      if (e.kind === "cards_swapped" && e.seat === "You") swaps.push(e.count);
    }
    check?.();
  };
  const until = (done: () => boolean, count = 90 * hz) => {
    while (!done() && count-- > 0) step();
    if (!done()) assert.fail(log());
  };
  const play = (...rows: ScriptStep[]) => {
    plan.add(rows);
    step();
    until(() => plan.idle());
    assert.deepEqual(plan.skipped, []);
  };
  until(() => prompt("ante"));
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  until(() => prompt("turn"));
  play({ do: "take", hand: "left", thing: FAN_ID }, { do: "look", hand: "left" });
  play({ do: "knock", hand: "right" }, { do: "rest", hand: "right" });
  until(() => prompt("draw"));
  marks.draw = w.tick;
  const original = mine(), ids = original.map(t => t.id), fifth = original[4];
  const ledger = money(), faces = JSON.stringify(view().seats.You.cards), number = w.game.stepNumber;
  const match = () => mine().length === 5 && mine().every((c,i) => c.owner === "You" && c.data.slot === i &&
    c.data.rank === view().seats.You.cards[i].rank && c.data.suit === view().seats.You.cards[i].suit);
  const four = original.slice(0,4).map((card,i) => ({ card, row: rowCardPose("You",i,false).p,
    launch: -1, edge: -1, reach: -1, exit: -1, back: -1, home: -1, mm: -1, far: 0,
    handbacks: 0, nearest: Infinity, furthestHomeAngle: 0, handsSampled: 0, reversal: [] as number[] }));
  const stable = () => {
    if (!prompt("draw") || w.game.stepNumber !== number || !match() || mine().some((t,i) => t.id !== ids[i])
      || JSON.stringify(view().seats.You.cards) !== faces || crossed.length || swaps.length ||
      w.hands.moves.some(m => m.do !== "thing") || w.hands.reading.length) assert.fail(log());
    assert.deepEqual(money(), ledger);
  };
  check = stable;
  play({ do: "pull", hand: "right", card: 4 });
  assert(w.hands.left.holds === FAN_ID && w.hands.right.holds === fifth.id && four.every(r => r.card.heldBy === "left"), log());
  reserve = true;
  marks.split = w.tick;
  check = () => {
    stable();
    assert(w.hands.right.holds === fifth.id && fifth.heldBy === "right" && fifth.where === "hand" &&
      n.engine.lastInputs!.hands.right.pinch === 1, log());
    const tick = w.tick - 1;
    if (four.some(r => r.back >= 0 || r.card.data.path) && four.some(r => r.home < 0))
      pad.sample(w,original.slice(0,4));
    for (const r of four) {
      const c = r.card, [x,,z] = c.p;
      for (const e of w.things.happened) if (e.id === c.id && (e.what === "hit" || e.what === "came_back" || e.what === "landed")) {
        cues.push([tick,c.id,e.what,e.on]);
        if (e.what === "hit" && ["Sal","Vince","Donnie"].includes(e.on)) assert.fail("intercept: " + log());
      }
      if (w.things.cardThrows?.some(h => h.id === c.id && h.held === FAN_ID) && r.launch < 0) r.launch = tick;
      if (isFree(c)) {
        r.far = Math.max(r.far, Math.hypot(x,z));
        if (Math.hypot(x,z) > TABLE.radius && r.edge < 0) r.edge = tick;
        if (!insideReach([x,z]) && r.reach < 0) r.reach = tick;
        if (r.exit < 0 && (r.edge >= 0 || r.reach >= 0)) r.exit = tick;
      }
      if (r.exit < 0) continue;
      if (r.back < 0 && c.data.path) { r.back = tick; r.reversal = [...c.p]; }
      if (r.home < 0) {
        for (const man of Object.values(w.men)) {
          if (man.handback?.id === c.id) r.handbacks++;
          for (const hand of [man.handL, man.handR]) if (hand) {
            r.handsSampled++;
            r.nearest = Math.min(r.nearest, dist(hand,c.p));
          }
        }
        for (const h of [n.engine.lastInputs!.head, w.hands.head]) {
          const cos = dot(norm(sub(r.row,h.p)), rot(h.q,[0,0,-1]));
          r.furthestHomeAngle = Math.max(r.furthestHomeAngle, Math.acos(Math.max(-1,Math.min(1,cos))) * 180/Math.PI);
        }
      }
      const mm = 1000 * dist(c.p, r.row);
      const home = c.where === "table" && isFree(c) && c.asleep && c.data.spot === "row" &&
        c.data.faceUp === false && mm <= config.hands.checks.returnToleranceMm;
      if (r.home < 0 && home) { r.home = tick; r.mm = mm; }
      if (r.home >= 0) assert(home, log());
    }
  };
  sweep = 0;
  until(() => sweep >= 64 && four.every(r => r.home >= 0), limit + 65);
  play({ do: "drop", hand: "left" }, { do: "rest", hand: "left" });
  marks.recovered = w.tick;
  const receipt = four.map(({card,row,...r}) => ({ id: card.id, ...r, elapsed: r.home - r.exit }));
  console.log(JSON.stringify({ list: list.said, ids, ledger, receipt, limit, ...JSON.parse(log()) }));
  for (const r of four) assert(r.launch >= marks.split && r.launch <= r.exit && r.exit < r.home && r.home - r.exit <= limit, log());
  assert(!w.things.cardThrows?.length && !w.hands.left.holds && maxArm <= REACH.stretchM + 1e-6 && maxLean <= REACH.leanMostM + 1e-6, log());
  reserve = false;
  // Only a real post-draw opponent action can change the pending accounts.
  // Reconcile every seat and the pot on the very tick of each move.
  const expected = [...ledger], entries: unknown[] = [];
  const seats = Object.keys(view().seats);
  check = () => {
    for (const e of w.game.happenings) if (e.kind === "move") {
      const index = seats.indexOf(e.seat);
      assert(swaps.length === 1 && e.round === "after_draw" && e.seat !== "You" && index >= 0 && e.dollars >= 0, log());
      expected[index + 2] -= e.dollars;
      expected[1] += e.dollars;
      entries.push([w.tick - 1,e.seat,e.move,e.dollars]);
    }
    assert.deepEqual(money(), expected);
    assert.equal(expected.slice(1).reduce((a,b) => a+b), ledger[0]);
  };
  play({ do: "put", hand: "right", at: [-0.07, 0.085] }, { do: "rest", hand: "right" });
  until(() => swaps.length === 1 && prompt("turn") && view().stage === "after_draw" && match() && mine().every(c => !c.data.path));
  marks.turn = w.tick;
  assert.deepEqual(crossed, [[4]]);
  assert.deepEqual(swaps, [1]);
  assert.equal(fifth.data.spot, "discards");
  assert(mine().every((c,i) => i === 4 ? !ids.includes(c.id) : c.id === ids[i]));
  console.log(JSON.stringify({ seats, entries, ledger: money(), ...JSON.parse(log()) }));
  pad.finish(original.slice(0,4));
}, 90_000);

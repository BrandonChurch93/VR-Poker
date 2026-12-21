// B15006 row 154. Two natural turns; only head and 25 joints per hand enter the night.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type HandSide, type SpokenLine } from "../../src/core/world";
import { gripFor } from "../../src/hands/grips";
import { add, dot, lerp3, norm, qSlerp, rot, sub, toLocal } from "../../src/hands/math";
import { carryPose, closedFor, CURLS, graspPose, knockPose, lookPose, pressPose, restPose, watchPose, wristFor, type HandPose } from "../../src/hands/poses";
import { JOINT, jointPlace, jointsOf, pinchPointLocal } from "../../src/hands/skeleton";
import { trackedHands } from "../../src/hands/sources/tracked";
import { moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { touchedSpot } from "../../src/hands/watch";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { sound } from "../../src/sound";
import { readTheList } from "../../src/sound/testing/listread";
import { helpOnWrist, helpSheetAt } from "../../src/ui/help";
import { handNamePlate } from "../../src/ui/system";

beforeAll(async () => { console.log((await readTheList()).said); });
const hz = config.clock.tickHz, felt = config.seat.tableHeightM;
const up = (h: HandPose, y: number): HandPose => ({ ...h, p: add(h.p, [0, y, 0]) });

for (const card of [true, false]) {
  const [fact, moment, line, man] = card
    ? ["ranking_card.pickup", "B11.m01", "B11.02", "Vince"]
    : ["watch.help", "B11.m02", "B11.05", "Sal"];
  it(fact + ": tracked reading, no hidden rank, resume with one check", () => {
    const night = startNight({ preset: "night.later", seed: 2, mode: "live", byHands: true, autoplay: false });
    const { engine } = night, w = engine.world, first = stillInputs(0, config);
    const rest = { left: restPose("left", config), right: restPose("right", config) };
    const pose = { ...rest };
    const head = { ...first.head };
    const joints = (s: HandSide) => jointsOf(s, pose[s], pose[s].pinch, pose[s].curl);
    let lost = false;
    night.setSource(trackedHands(() => ({
      head, left: joints("left"), right: lost ? null : joints("right"),
    }), first));
    const balance = () => {
      const v = w.game.view!;
      return [v.handNumber, v.stage, v.seats.You.dollars, v.potDollars,
        worthOf(moneyOf(w.things, "You")), worthOf(potOf(w.things))];
    };
    const paper = () => w.things.list.find(t => t.id === "ranking_card")!;
    const hinge = () => (w.ui as { rankingOpen?: number }).rankingOpen;
    const facts: [string, number][] = [], taps: number[] = [], starts: SpokenLine[] = [];
    const moves: string[] = [], antes: number[] = [];
    let frozen: ReturnType<typeof balance> | undefined;
    let contactAllowed = false, checking = false, firstHold = -1, seatTicks = 0;
    function step(n: number) {
      for (let i = 0; i < n; i++) {
        const t = w.tick;
        engine.step(1);
        const input = engine.lastInputs!;
        assert(!w.hands.autoplay && !input.presses.length);
        assert.equal(input.hands.left.joints?.length, 175);
        assert.equal(input.hands.right.joints?.length, lost ? undefined : 175);
        assert.equal(w.shop.bought.length + w.shop.orders.length + w.shop.spends.length, 0);
        for (const e of w.game.happenings) {
          assert(e.kind !== "money_spent" && e.kind !== "move_refused", JSON.stringify(e));
          if (e.kind === "ante_paid" && e.seat === "You") antes.push(e.stacks);
          if (e.kind === "move" && e.seat === "You") {
            assert(checking);
            moves.push(e.move);
          }
        }
        if (frozen) {
          assert.deepEqual(balance(), frozen);
          assert.equal(w.game.pending?.actor, "You");
          assert.equal(w.game.pending?.what, "turn");
          assert.equal(w.ui.handName, null);
          assert.equal(handNamePlate(w, config), null);
          if (card) assert(!w.ui.helpOpen);
          else assert.equal(hinge(), 0);
        }
        if (paper()?.where === "hand" && firstHold < 0) {
          assert(card && contactAllowed && paper().heldBy === "right" && w.hands.right.holds === paper().id);
          firstHold = t;
        }
        if (moreOf(w).watch.touching === "seat") seatTicks++;
        for (const press of w.hands.presses) {
          assert(!card && contactAllowed && press === "watch.help" && w.ui.watchUp);
          const tip = jointPlace(input.hands.right.joints!, JOINT["index-finger-tip"]);
          const wrist = input.hands.left.wrist;
          assert.equal(touchedSpot(config, toLocal(wrist, tip), !w.ui.helpOpen, wrist), "watch");
          taps.push(t);
        }
        for (const m of w.hands.moves) if (m.do === "thing" && ["ranking_card.pickup", "watch.help"].includes(m.name)) {
          assert.equal(m.name, fact);
          assert.equal(m.happenedTick, t);
          assert.equal(card ? firstHold : taps[0], t);
          if (!card) assert(w.ui.helpOpen);
          facts.push([m.name, t]);
        }
        for (const l of [...w.talk.coming, ...w.talk.started]) if (l.lineId.startsWith("B11.")) {
          assert.equal(facts.length, 1);
          assert.equal(l.lineId, line);
          assert.equal(l.momentId, moment);
        }
        for (const l of w.talk.started) if (l.lineId.startsWith("B11.")) {
          starts.push(l);
          console.log(JSON.stringify({ facts, l, play: w.sound.events.filter(e => e.id === line) }));
        }
      }
    }
    function go(s: HandSide, to: HandPose, n: number) {
      const from = pose[s];
      for (let i = 1; i <= n; i++) {
        pose[s] = { ...to, p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
        step(1);
      }
    }
    function wait(what: "ante" | "turn" | "draw") {
      const ready = () => w.game.pending?.actor === "You" && w.game.pending.what === what;
      for (let i = 0; i < 120 * hz && !ready(); i++) step(1);
      assert(ready(), JSON.stringify(w.game.pending));
    }
    // Physical ante and knock paths follow table.draw-xr-live; no move or hold assignments.
    wait("ante");
    step(30);
    const pile = w.things.list.filter(t => t.kind === "stack" && t.owner === "You" &&
      t.where === "table" && t.data.spot === "pile").sort((a, b) => b.p[1] - a.p[1])[0];
    const stack = tablePort.shape(w, pile.id)!, reach = graspPose("left", config, stack);
    go("left", up(reach, 0.12), 32);
    go("left", reach, 16);
    step(6);
    pose.left = { ...reach, ...closedFor(gripFor("left", stack)) };
    step(30);
    assert.equal(w.hands.left.holds, pile.id);
    go("left", up(pose.left, 0.14), 16);
    const pay = carryPose("left", config, stack, [0, felt + 0.045, 0.09]);
    go("left", up(pay, 0.1), 40);
    go("left", pay, 14);
    step(20);
    pose.left = { ...pay, pinch: 0, curl: CURLS.open };
    step(10);
    go("left", up(pose.left, 0.15), 12);
    go("left", rest.left, 32);
    wait("turn");
    assert.deepEqual(antes, [1]);
    assert.equal(w.game.view!.stage, "before_draw");
    assert.equal(w.game.view!.toCallStacks, 0);
    assert(w.game.view!.seats.You.handName && w.game.view!.seats.You.cards?.length === 5);
    frozen = balance();
    const turn = w.tick;
    step(120);
    let evidence;
    if (card) {
      const shape = tablePort.shape(w, "ranking_card")!, g = gripFor("right", shape);
      // As in hands.guide-edges, lean and put the actual pinch on the paper.
      // The wrist that centres a carried guide is not the point that pinches one.
      const lean = add(first.head.p, [0, -0.03375, -0.225]);
      function bend(toPaper: boolean) {
        for (let i = 1; i <= 24; i++) {
          const u = toPaper ? i / 24 : 1 - i / 24;
          head.p = lerp3(first.head.p, lean, u);
          head.q = [-Math.sin(0.225 * u), 0, 0, Math.cos(0.225 * u)];
          step(1);
        }
      }
      bend(true);
      const open = graspPose("right", config, shape);
      open.p = wristFor(open.q, pinchPointLocal("right"), add(shape.p, [0.048, 0.008, 0.028]));
      const pinch = { ...open, ...closedFor(g) };
      go("right", up(open, 0.12), 36);
      go("right", open, 16);
      step(24);
      assert.equal(hinge(), 0);
      assert.equal(facts.length, 0);
      contactAllowed = true;
      pose.right = pinch;
      step(30);
      assert.equal(w.hands.right.holds, shape.id);
      go("right", up(pinch, 0.16), 20);
      bend(false);
      go("right", lookPose("right", config, g, first.head.p, shape.kind), 42);
      step(180);
      const p = paper(), facing = dot(rot(p.q, [0, 1, 0]), norm(sub(first.head.p, p.p)));
      evidence = { held: p.heldBy, hinge: hinge(), rise: p.p[1] - felt, facing };
      console.log(JSON.stringify(evidence));
      assert(p.where === "hand" && p.heldBy === "right" && hinge() === 1);
      assert(evidence.rise > 0.1 && facing > 0.6, JSON.stringify(evidence));
      bend(true);
      go("right", up(pinch, 0.16), 42);
      go("right", pinch, 20);
      pose.right = open;
      step(18);
      go("right", up(open, 0.14), 18);
      bend(false);
      go("right", rest.right, 36);
      step(60);
      assert.equal(paper().where, "table");
      assert.equal(hinge(), 0);
    } else {
      const dial = watchPose(config, first.head.p);
      go("left", dial, 40);
      step(60);
      assert(w.ui.watchUp && !w.ui.helpOpen);
      const point = (item: "watch" | "seat" | "leave", off: number) => pressPose(config, dial, item, off);
      // Tracking resumes already touching the button. Only withdrawal and a fresh crossing may open help.
      lost = true;
      step(4);
      pose.right = point("watch", 0);
      lost = false;
      step(36);
      go("right", point("watch", 0.06), 12);
      step(15);
      assert(!w.ui.helpOpen && !facts.length && !taps.length);
      contactAllowed = true;
      const tap = () => {
        go("right", point("watch", 0), 10);
        step(10);
        go("right", point("watch", 0.06), 10);
        step(25);
      };
      tap();
      assert(w.ui.helpOpen && w.ui.watchUp && !w.ui.helpFold?.foldedDown);
      const height = helpSheetAt(w, config)?.heightM;
      assert.equal(height, helpOnWrist(config).heightM);
      evidence = { height, hiddenRank: w.ui.handName, missingTicks: 4 };
      go("right", { ...rest.right, curl: CURLS.open }, 28);
      step(120);
      assert(!moreOf(w).right.awaitingOpen);
      // Stay above both labels on approach and withdrawal (hands.watch-reconnect).
      go("right", point("watch", 0.08), 30);
      go("right", point("leave", 0.068), 16);
      go("right", point("seat", 0.068), 10);
      go("right", point("seat", 0), 16);
      step(10);
      go("right", point("seat", 0.068), 12);
      console.log(JSON.stringify({ evidence, seatTicks, taps, watch: moreOf(w).watch }));
      assert(seatTicks > 0 && seatTicks < hz && w.ui.helpOpen);
      go("right", point("leave", 0.068), 12);
      go("right", point("watch", 0.06), 18);
      tap();
      assert(!w.ui.helpOpen);
      go("right", rest.right, 32);
      go("left", rest.left, 36);
    }
    step(60);
    assert.equal(w.hands.right.holds, null);
    assert.equal(taps.length, card ? 0 : 2);
    assert.equal(facts.length, 1);
    assert.equal(starts.length, 1);
    frozen = undefined;
    checking = true;
    const knock = knockPose("left", config, [0.201, felt, 0.244], -0.014);
    go("left", up(rest.left, 0.2), 16);
    go("left", { ...up(knock, 0.15), curl: CURLS.open }, 36);
    go("left", up(knock, 0.15), 8);
    step(5);
    go("left", knock, 10);
    step(2);
    go("left", up(knock, 0.15), 10);
    go("left", up(rest.left, 0.18), 34);
    wait("draw");
    assert.deepEqual(moves, ["check"]);
    assert.deepEqual(antes, [1]);
    assert.equal(starts.length, 1);
    assert.equal(facts.length, 1);
    const l = starts[0], seconds = sound.lineSeconds(line);
    assert(seconds && !l.notLoaded && l.what === "line" && l.speaker === man);
    assert.equal(l.setOffTick, facts[0][1]);
    assert(l.startTick >= facts[0][1]);
    assert.equal(l.endTick - l.startTick, Math.round(seconds * hz));
    const plays = w.sound.events.filter(e => e.action === "play" && e.kind === "line" && e.id.startsWith("B11."));
    assert.equal(plays.length, 1);
    const play = plays[0];
    assert(play.id === line && play.tick === l.startTick && play.gain > 0 && !play.silent);
    console.log(JSON.stringify({ turn, facts, taps, seatTicks, evidence, l, seconds, play, antes, moves, draw: w.tick }));
  }, 45_000);
}

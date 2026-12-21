// QA5 / kit 02, B4. Match the mouse case in hands.qa5-fold-reply.test.ts
// by hand and cause, not absolute ticks: the two reaches take different times.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type HandSide, type SpokenLine, type Vec3 } from "../../src/core/world";
import { gripFor } from "../../src/hands/grips";
import { add, lerp3, qSlerp } from "../../src/hands/math";
import { carryPose, closedFor, CURLS, graspPose, restPose, type HandPose } from "../../src/hands/poses";
import { jointsOf } from "../../src/hands/skeleton";
import { trackedHands } from "../../src/hands/sources/tracked";
import { tablePort } from "../../src/hands/table-port";
import { cardsAt } from "../../src/scenes/table/cards";
import { moneyOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";

it("25-joint hands: Sal distinguishes the free fold from folds five and eight", async () => {
  console.log((await readTheList()).said);
  const night = startNight({ preset: "night.first", mode: "live", seed: 2, byHands: true, autoplay: false });
  const e = night.engine, w = e.world, first = stillInputs(0, config);
  const pose = { left: restPose("left", config), right: restPose("right", config) };
  const joints = (side: HandSide) => jointsOf(side, pose[side], pose[side].pinch, pose[side].curl);
  const source = trackedHands(() => ({ head: first.head, left: joints("left"), right: joints("right") }), first);
  let samples = 0;
  night.setSource({
    name: source.name,
    at(tick, world) {
      const frame = source.at(tick, world);
      for (const h of Object.values(frame.hands)) {
        if (!h.tracked || h.joints?.length !== 175 || h.holds !== undefined || h.sentTo !== undefined ||
            h.pendingPickup !== undefined || h.liftStack !== undefined || frame.presses.length)
          throw Error("not fingers alone at " + tick);
      }
      samples++;
      return frame;
    },
  });

  const { startMoney, stackValue, anteStacks, menTopUp, triggers } = config.game;
  const ante = stackValue * anteStacks;
  const paid: number[] = [], pushed: number[] = [], folds: number[] = [], crossed: number[] = [], ended: number[] = [];
  const costs: number[] = [], freeHands: number[] = [], lines: SpokenLine[] = [];
  const plays: [string, number, number][] = [], topUps: [string, number, number, number][] = [];
  const grips: [string, number, number][] = [];
  let added = 0, checked = 0;
  function step(n: number, done = () => false) {
    for (let i = 0; i < n && !done(); i++) {
      // Unlike talk.started, the sound log is append-only across ticks.
      const tick = w.tick, before = w.sound.events.length;
      e.step(1);
      for (const m of w.hands.moves) {
        if (m.do === "push_stacks") {
          expect(m.stacks).toBe(1);
          pushed.push(tick);
        } else if (m.do === "cards_past_line") {
          expect(m.cards).toEqual([0, 1, 2, 3, 4]);
          crossed.push(tick);
        } else if (m.do !== "thing") throw Error(JSON.stringify({ tick, m }));
      }
      for (const a of w.game.happenings) {
        if (a.kind === "move_refused") throw Error(JSON.stringify(a));
        if (a.kind === "man_tops_up") {
          expect(a.dollars).toBe(menTopUp);
          added += a.dollars;
          topUps.push([a.man, a.hand, a.tick, a.dollars]);
        }
        if (a.kind === "ante_paid" && a.seat === "You") {
          expect([a.hand, a.dollars, a.tick]).toEqual([paid.length + 1, ante, pushed[paid.length]]);
          paid.push(a.tick);
        }
        if (a.kind === "move" && a.seat === "You") {
          expect([a.hand, a.move, a.tick]).toEqual([folds.length + 1, "fold", crossed[folds.length]]);
          expect(a.foldedWhenCheckWasFree).toBe(costs[folds.length] === 0);
          if (a.foldedWhenCheckWasFree) freeHands.push(a.hand);
          folds.push(a.tick);
        }
        if (a.kind === "hand_ended") {
          expect(a.hand).toBe(ended.length + 1);
          expect(a.tick).toBeGreaterThan(folds[ended.length]);
          expect(a.dollarsAfter.You).toBe(startMoney - ante * a.hand);
          ended.push(a.tick);
        }
      }
      const v = w.game.view!, cards = w.things.list.filter(c => c.kind === "card");
      const gross = Object.values(v.seats).reduce((n, seat) => n + seat.dollars, v.potDollars);
      if (w.mode !== "live" || w.hands.autoplay || v.nightOver || v.seats.You.dollars !== startMoney - ante * paid.length ||
          gross - added !== 800 || cards.length !== 52 || new Set(cards.map(c => c.id)).size !== 52 ||
          new Set(cards.map(c => c.data.rank + ":" + c.data.suit)).size !== 52)
        throw Error(JSON.stringify({ tick, gross, added, paid, cards: cards.length, you: v.seats.You.dollars }));
      checked++;
      for (const l of w.talk.started) if (l.lineId.startsWith("B4.")) {
        expect(l).toMatchObject({ speaker: "Sal", what: "line", startTick: tick });
        expect(l.notLoaded).not.toBe(true);
        expect(l.endTick).toBeGreaterThan(tick);
        expect(w.talk.speaking.some(s => s.lineId === l.lineId)).toBe(true);
        lines.push({ ...l });
      }
      for (const p of w.sound.events.slice(before)) if (p.kind === "line" && p.action === "play" && p.id.startsWith("B4.")) {
        expect(p.tick).toBe(tick);
        expect(p.silent).not.toBe(true);
        expect(p.gain).toBeGreaterThan(0);
        plays.push([p.id, p.tick, p.gain]);
      }
    }
  }
  function carry(side: HandSide, id: string, at: Vec3) {
    // Shapes locate the fingers. Only their joint arrays cross the input boundary.
    const shape = tablePort.shape(w, id)!, open = graspPose(side, config, shape);
    const up = (p: HandPose, y: number) => ({ ...p, p: add(p.p, [0, y, 0]) });
    function go(to: HandPose, ticks: number) {
      const from = pose[side];
      for (let i = 1; i <= ticks; i++) {
        const u = i / ticks;
        pose[side] = { ...to, p: lerp3(from.p, to.p, u), q: qSlerp(from.q, to.q, u) };
        step(1);
      }
    }
    go(up(open, .12), 32); go(open, 16); step(6);
    expect(w.hands[side].holds).toBeNull();
    pose[side] = { ...open, ...closedFor(gripFor(side, shape)) };
    step(30);
    expect(w.hands[side].holds).toBe(id);
    const held = w.tick;
    if (side === "right") expect(tablePort.playerCards(w).filter(c => c.inFan && c.heldBy === side)).toHaveLength(5);
    go(up(pose[side], .14), 16);
    const put = carryPose(side, config, shape, at);
    go(up(put, .1), 40); go(put, 14); step(20);
    expect(w.hands[side].holds).toBe(id);
    pose[side] = { ...put, pinch: 0, curl: CURLS.open };
    step(10);
    expect(w.hands[side].holds).toBeNull();
    grips.push([id, held, w.tick]);
    go(up(pose[side], .15), 12); go(restPose(side, config), 32);
    const past = tablePort.pastTheLine(w);
    if (side === "left") expect(past.money.map(m => m.id)).toEqual([id]);
    else expect(past.cards.filter(c => c.onFelt && !c.faceUp).map(c => c.place)).toEqual([0, 1, 2, 3, 4]);
  }
  function wait(hand: number, what: "ante" | "turn") {
    step(12000, () => w.game.pending?.actor === "You" && w.game.pending.what === what);
    step(60);
    expect(w.game.pending).toMatchObject({ actor: "You", what });
    expect(w.game.view!.handNumber).toBe(hand);
  }
  try {
    expect(triggers.foldsInARow).toEqual([5, 8]);
    const felt = config.seat.tableHeightM;
    for (let hand = 1; hand <= 8; hand++) {
      wait(hand, "ante");
      const stack = moneyOf(w.things, "You").filter(t => t.kind === "stack" && t.where === "table" && !t.data.path)
        .sort((a,b) => b.p[1] - a.p[1] || a.p[0] - b.p[0])[0];
      carry("left", stack.id, [-.065, felt + .045, .074]);
      wait(hand, "turn");
      expect(paid).toHaveLength(hand);
      expect(w.game.view).toMatchObject({ turn: "You", stage: "before_draw" });
      costs.push(w.game.view!.toCallStacks);
      expect(cardsAt(w.things, "row", "You")).toHaveLength(5);
      carry("right", "fan.You", [0, felt + .035, .06]);
      step(500, () => folds.length === hand);
      expect(folds).toHaveLength(hand);
      step(12000, () => ended.length === hand);
      expect(ended).toHaveLength(hand);
    }
    wait(9, "ante");
    expect(samples).toBe(checked);
    expect(paid).toEqual(pushed);
    expect(folds).toEqual(crossed);
    expect(freeHands).toEqual([1, 2, 4, 7]);
    expect(lines.map(l => [l.momentId, l.lineId, l.setOffTick])).toEqual([
      ["B4.m03", "B4.07", folds[0]], // free check, not a streak
      ["B4.m01", "B4.01", folds[4]], ["B4.m02", "B4.04", folds[7]],
    ]);
    expect(plays.map(([id, tick]) => [id, tick])).toEqual(lines.map(l => [l.lineId, l.startTick]));
    for (const l of lines) {
      expect(l.startTick).toBeGreaterThanOrEqual(l.setOffTick!);
      expect(l.startTick).toBeLessThan(ended[folds.indexOf(l.setOffTick!)]);
    }
  } finally {
    console.log(JSON.stringify({ samples, checked, grips, paid, pushed, costs, folds, crossed, freeHands, ended, topUps,
      hand: w.game.view?.handNumber, pending: w.game.pending, you: w.game.view?.seats.You.dollars,
      gross: w.game.view?.totalDollars, lines, plays, past: tablePort.pastTheLine(w) }));
  }
}, 150_000);

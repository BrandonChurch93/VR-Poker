// QA 5, B9. Match the mouse's unpaid-ante controls with two tracked hands.
// Only poses go into trackedHands. Neither mode is given an action or a hold.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type FiveFingers, type HandSide, type Vec3 } from "../../src/core/world";
import { add, dist, lerp, lerp3, norm, qSlerp, rot, scale, smooth, sub } from "../../src/hands/math";
import { carryPose, CURLS, graspPose, reachTurn, restPose, wristFor, type HandPose } from "../../src/hands/poses";
import { jointPlace, jointsOf, TIP_JOINTS } from "../../src/hands/skeleton";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { mouseHands, MOUSE_LEAN } from "../../src/hands/sources/mouse";
import { trackedHands } from "../../src/hands/sources/tracked";
import { tablePort } from "../../src/hands/table-port";
import { kindOf } from "../../src/scenes/table/kinds";
import { LINE } from "../../src/scenes/table/layout";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { grabbable, gripPointOf, HAND, reachOf } from "../../src/scenes/table/queries";
import { sound } from "../../src/sound";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => console.log((await readTheList()).said));
const seats = ["You", "Vince", "Sal", "Donnie"] as const;
const arm = SLEEVE.upperArmM + SLEEVE.forearmM;
const hz = config.clock.tickHz;
const up = (h: HandPose, dy: number): HandPose => ({ ...h, p: add(h.p, [0, dy, 0]) });
const closed = (h: HandPose): HandPose => ({ ...h, pinch: 1, curl: CURLS.pinchRest });
const open = (h: HandPose): HandPose => ({ ...h, pinch: 0, curl: CURLS.open });

for (const mode of ["tracked", "mouse"] as const) {
  const cases = mode === "tracked" ? ["pot", "Vince", "Donnie", "Sal", "Donnie-offset", "Donnie-clear"] as const
    : ["pot", "Vince", "Donnie", "Sal", "pot-carry"] as const;
  it.each(cases)(mode + ": reach for %s, then post one ante", scenario => {
    const target = scenario === "Donnie-offset" || scenario === "Donnie-clear" ? "Donnie" : scenario === "pot-carry" ? "pot" : scenario;
    const n = startNight({ preset: "night.later", seed: 2, mode: "live", byHands: true, autoplay: false });
    const { engine } = n, w = engine.world, v = gameViews["room.v1"];
    const m = mouseHands(config, tablePort, {
      aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(v.aim, v.from),
    });
    const first = stillInputs(0, config);
    const hands = { left: open(restPose("left", config)), right: open(restPose("right", config)) };
    const joints = (s: HandSide) => jointsOf(s, hands[s], hands[s].pinch, hands[s].curl);
    let lean: Vec3 = [0, 0, 0];
    n.setSource(mode === "mouse" ? m : trackedHands(() => ({
      head: { ...first.head, p: add(first.head.p, lean) }, left: joints("left"), right: joints("right"),
    }), first));
    while (w.tick < 1800 && w.game.pending?.actor !== "You") engine.step(1);
    engine.step(120);
    assert.deepEqual(w.game.pending, { actor: "You", what: "ante" });
    const side = target === "Vince" || target === "Sal" ? "left" : "right";
    const shoulder = shoulderOf(side);
    const cash = () => [...seats.map(s => worthOf(moneyOf(w.things, s))), worthOf(potOf(w.things))];
    const ledger = () => [...seats.map(s => w.game.view!.seats[s].stacks), w.game.view!.potStacks];
    const dollars = (a: number[]) => a.reduce((s, x) => s + x, 0) * config.game.stackValue;
    const before = ledger(), prompt = w.game.stepNumber;
    assert.deepEqual(cash(), before);
    const pool = target === "pot" ? potOf(w.things) : moneyOf(w.things, target);
    const item = pool.filter(t => t.kind === "stack" && t.where === "table" && !t.data.path)
      .sort((a, b) => b.p[1] - a.p[1] || dist(a.p, shoulder) - dist(b.p, shoulder))[0];
    assert(item);
    const start: Vec3 = [...item.p];
    const bottle = w.things.list.find(t => t.id === "whiskey_bottle")!;
    const bottleStart: Vec3 = [...bottle.p];
    let bottleMove = 0, movedAt = -1;
    const expected = { pot: "B9.01", Vince: "B9.07", Sal: "B9.09", Donnie: "B9.11" }[target];
    const seconds = sound.lineSeconds(expected);
    assert(seconds && seconds > 0);
    const contacts: unknown[][] = [], facts: unknown[][] = [], lines: unknown[][] = [], paid: unknown[][] = [];
    const holds = new Set<string>(), anteHolds = new Set<string>();
    let peak = 0, reach = 0, speed = 0, headSpeed = 0, maxMove = 0, pinch = 0;
    let out = -1, back = -1, closing = -1, proxyGap = Infinity, tipGap = Infinity;
    let paying = false;
    let worst: unknown, close: unknown, rendered = 0, over = 0;
    function step(ticks: number) {
      for (let i = 0; i < ticks; i++) {
        const tick = w.tick, head = [...w.hands.head.p] as Vec3;
        const wrists = { left: [...w.hands.left.wrist.p] as Vec3, right: [...w.hands.right.wrist.p] as Vec3 };
        engine.step(1);
        assert(!w.hands.autoplay && !engine.lastInputs!.presses.length);
        const shift = sub(w.hands.head.p, first.head.p);
        peak = Math.max(peak, dist(w.hands.head.p, first.head.p));
        headSpeed = Math.max(headSpeed, hz * dist(w.hands.head.p, head));
        for (const s of ["left", "right"] as const) {
          const h = w.hands[s], input = engine.lastInputs!.hands[s];
          if (mode === "tracked") assert(input.tracked && input.joints?.length === 175 && input.holds === undefined);
          const d = dist(add(shoulderOf(s), shift), h.wrist.p);
          if (d > arm + 0.000002) over++;
          if (d > reach) {
            reach = d;
            worst = [tick, s, h.holds, ...h.wrist.p, ...shift, dist(add(shoulderOf(s), shift), input.wrist.p)];
          }
          speed = Math.max(speed, hz * dist(wrists[s], h.wrist.p));
          if (h.holds) (paying ? anteHolds : holds).add(h.holds);
        }
        const paper = cash(), balances = ledger();
        assert.equal(dollars(paper), 800, "paper tick " + tick);
        assert.equal(dollars(balances), 800, "book tick " + tick);
        assert.equal(item.owner, target === "pot" ? null : target);
        assert.equal(item.data.spot, target === "pot" ? "pot" : "pile");
        if (target !== "pot") assert(item.where === "table" && item.heldBy === null);
        if (!paying) {
          assert.equal(w.game.stepNumber, prompt);
          assert.deepEqual(paper, before);
          assert.deepEqual(balances, before);
          maxMove = Math.max(maxMove, dist(item.p, start));
          bottleMove = Math.max(bottleMove, dist(bottle.p, bottleStart));
          if (bottleMove > 0.001 && movedAt < 0) movedAt = tick;
          const h = w.hands[side];
          // system.ts changes the displayed pinch when a held stack lies
          // flat across the fingers. Check the actual source's close.
          const source = engine.lastInputs!.hands[side];
          rendered = Math.max(rendered, h.pinch);
          pinch = Math.max(pinch, source.pinch);
          if (closing < 0 && source.pinch >= 0.7) {
            closing = tick;
            proxyGap = reachOf(item, gripPointOf(h.wrist));
            const j = engine.lastInputs!.hands[side].joints;
            if (j) tipGap = Math.min(...TIP_JOINTS.map(k => reachOf(item, jointPlace(j, k))));
            const more = w.hands.more[side];
            close = { at: gripPointOf(h.wrist), tracked: h.tracked, told: more.closedAt, waiting: more.awaitingOpen,
              bottle: [...bottle.p], bottleStart, movedAt,
              nearest: grabbable(w.things, gripPointOf(h.wrist)).slice(0, 3).map(o => [o.id, o.distance]) };
          }
        }
        if (target === "pot") {
          const radius = Math.hypot(item.p[0], item.p[2]);
          if (out < 0 && radius > LINE.potDiscRadius) out = tick;
          if (out >= 0 && back < 0 && radius <= LINE.potDiscRadius && !item.heldBy) back = tick;
        }
        for (const r of w.things.happened) if (r.what === "grabbed" || r.cue === "pot.take")
          contacts.push([tick, r.what, r.id, r.on, r.cue]);
        for (const e of w.game.happenings) {
          if (e.kind === "thing_done" && /^(money\.take\.pot|hands\.grab\.money\.)/.test(e.name))
            facts.push([e.happenedTick, e.tick, e.name]);
          if (e.kind === "ante_paid" && e.seat === "You") paid.push([tick, e.stacks]);
        }
        for (const l of w.talk.started) if (l.lineId.startsWith("B9.")) {
          const plays = w.sound.events.filter(e => e.tick === tick && e.id === l.lineId &&
            e.kind === "line" && e.action === "play" && !e.silent);
          lines.push([l.setOffTick, l.startTick, l.speaker, l.lineId, plays.length]);
          assert(!l.notLoaded && l.startTick === tick);
        }
      }
    }
    // Interpolate both body and wrist. The endpoint bounds also bound every
    // intermediate shoulder-to-wrist distance (convex combination).
    function go(s: HandSide, to: HandPose, ticks: number) {
      const from = hands[s], initial = lean, sh = shoulderOf(s);
      const body = scale(norm(sub(to.p, sh)), Math.max(0, dist(to.p, sh) - (arm - 0.001)));
      for (let k = 1; k <= ticks; k++) {
        const u = smooth(k / ticks);
        lean = lerp3(initial, body, u);
        hands[s] = {
          p: lerp3(from.p, to.p, u), q: qSlerp(from.q, to.q, u), pinch: lerp(from.pinch, to.pinch, u),
          curl: from.curl.map((c, f) => lerp(c, to.curl[f], u)) as FiveFingers,
        };
        step(1);
      }
    }
    const key = (code: string, down: boolean) => m.push(w.tick, { type: "key", code, down });
    const select = (s: HandSide) => {
      if (s !== m.active()) { key("Tab", true); step(1); key("Tab", false); step(20); }
      assert.equal(m.active(), s);
    };
    let x = 0, y = -0.2;
    function point(p: Vec3) {
      const xy = m.screenOf(p), a = x, b = y;
      assert(xy && Math.max(...xy.map(Math.abs)) <= 1, JSON.stringify({ scenario, tick: w.tick, p, xy, contacts, lines }));
      const [u, v] = xy;
      for (let k = 1; k <= 24; k++) {
        x = lerp(a, u, k / 24); y = lerp(b, v, k / 24);
        m.push(w.tick, { type: "move", x, y }); step(1);
      }
      step(10);
    }
    if (mode === "mouse") {
      select(side);
      point(item.p); key("KeyE", true); step(90); point(item.p);
      m.push(w.tick, { type: "down" }); step(90);
      if (scenario === "pot") { key("KeyE", false); step(65); point([0.1, 0.74, 0.3]); }
      if (scenario === "pot-carry") { point([0.1, 0.74, 0.3]); step(65); }
      m.push(w.tick, { type: "up" }); key("KeyE", false);
    } else {
      const shape = tablePort.shape(w, item.id)!;
      let aim = graspPose(side, config, shape);
      if (target !== "pot" && scenario !== "Donnie-offset") {
        // A man's stack cannot be lifted. Pinch just over it; for the
        // far seat reach toward the near corner, never extend the arm.
        const [a, b, c] = kindOf(item.kind).size;
        const corner = [-1, 1].flatMap(i => [-1, 1].map(j =>
          add(start, rot(item.q, [i * a / 2, b / 2, j * c / 2]))))
          .sort((p, q) => dist(p, shoulder) - dist(q, shoulder))[0];
        const at = target === "Sal" ? corner : add(start, [0, 0.025, 0]);
        const q = reachTurn(side, config, at, "down", 0);
        const p = wristFor(q, HAND.gripOffset, at);
        aim = { ...aim, q, p: lerp3(shoulder, p, Math.min(1, (arm - 0.001 + MOUSE_LEAN.mostM) / dist(p, shoulder))) };
      }
      // Approach from the middle, not through the tall bottle in front of
      // Donnie's right-hand pile. Same close tick as the mouse control.
      const clear = scenario === "Donnie-clear";
      const waypoint: HandPose = { ...aim, p: [0.152, 0.98, 0.17] };
      if (clear) {
        const q = reachTurn(side, config, [1.06, 0.8, 0.095], "down", 0);
        aim = { ...aim, q, p: wristFor(q, HAND.gripOffset, add(start, [0, 0.025, -0.022])) };
        go(side, waypoint, 82);
      }
      go(side, up(aim, 0.12), 76); go(side, aim, 22); step(6);
      go(side, closed(aim), 10); step(36);
      if (target === "pot") {
        go(side, up(closed(aim), 0.12), 22);
        go(side, carryPose(side, config, shape, [0.1, 0.84, 0.3]), 48);
        step(12);
      }
      go(side, open(hands[side]), 10); go(side, up(hands[side], 0.1), 20);
      if (clear) go(side, waypoint, 50);
      go(side, open(restPose(side, config)), 76);
    }
    step(400);
    assert.deepEqual(w.game.pending, { actor: "You", what: "ante" });
    assert(!w.hands.left.holds && !w.hands.right.holds);
    paying = true;
    const own = tablePort.shape(w, "stack.You.14")!;
    if (mode === "mouse") {
      select("left"); point(own.p); m.push(w.tick, { type: "down" }); step(90);
      point([-0.04, 0.74, 0.09]); m.push(w.tick, { type: "up" });
    } else {
      const take = graspPose("left", config, own);
      go("left", up(take, 0.12), 40); go("left", take, 22); step(6);
      go("left", closed(take), 10); step(30); go("left", up(closed(take), 0.14), 22);
      const pay = carryPose("left", config, own, [-0.04, 0.785, 0.09]);
      go("left", up(pay, 0.1), 44); go("left", pay, 18); step(20);
      go("left", open(pay), 10); go("left", up(open(pay), 0.15), 22);
      go("left", open(restPose("left", config)), 48);
    }
    for (let i = 0; i < 3000 && !(w.game.pending?.actor === "You" && w.game.pending.what === "turn"); i++) step(1);
    console.log(JSON.stringify({ mode, scenario, id: item.id, start, peak, reach, speed, headSpeed, maxMove, pinch,
      rendered, close, worst, over, bottleMove,
      closing, proxyGap, tipGap, contacts, facts, lines, seconds, holds: [...holds], out, back,
      anteHolds: [...anteHolds], paid, tick: w.tick, pending: w.game.pending, before, ledger: ledger(), cash: cash() }));
    assert(peak <= MOUSE_LEAN.mostM + 0.000002 && reach <= arm + 0.000002);
    if (mode === "tracked") assert(speed < 1.5 && headSpeed < 0.75);
    assert(pinch > 0.7 && closing >= 0);
    assert.deepEqual([...anteHolds], [own.id]);
    assert.equal(paid.length, 1);
    assert.equal(paid[0][1], 1);
    assert.deepEqual(w.game.pending, { actor: "You", what: "turn" });
    assert.deepEqual(cash(), ledger());
    assert.equal(ledger()[0], before[0] - 1);
    assert.equal(contacts.length, 1);
    const cause = Number(contacts[0][0]), event = target === "pot" ? cause : cause + 1;
    if (target === "pot") {
      assert.deepEqual(contacts[0], [cause, "activity", item.id, "pot", "pot.take"]);
      assert.deepEqual([...holds], [item.id]);
      assert(out >= cause && back > out && Math.hypot(item.p[0], item.p[2]) <= LINE.potDiscRadius);
    } else {
      assert.deepEqual(contacts[0], [cause, "grabbed", item.id, target, undefined]);
      assert(holds.size === 0 && maxMove < 0.001);
    }
    assert.deepEqual(facts, [[cause, event, target === "pot" ? "money.take.pot" : "hands.grab.money." + target.toLowerCase()]]);
    assert.deepEqual(lines, [[cause, event, target === "pot" ? "Sal" : target, expected, 1]]);
    if (scenario === "Donnie-clear") assert(cause === 695 && bottleMove < 0.001);
  }, 60000);
}

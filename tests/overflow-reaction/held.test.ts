// A two-controller pour, through the live hand reader. No assigned grips, game moves or world writes.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type Thing, type Vec3 } from "../../src/core/world";
import { gripFor } from "../../src/hands/grips";
import { add, lerp3, qAxis, qMul, qSlerp, rot, sub } from "../../src/hands/math";
import { carryPose, closedFor, CURLS, graspPose, restPose, type HandPose } from "../../src/hands/poses";
import { tablePort } from "../../src/hands/table-port";
import { litresOf, mouthPointOf, POUR, rimOf } from "../../src/scenes/table/pour";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";

beforeAll(async () => { console.log((await readTheList()).said); });

for (const overflow of [false, true]) it(`holds both vessels, ${overflow ? "overfills" : "stops early"}, then antes`, () => {
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, init = stillInputs(0, config);
  const hands = { left: restPose("left", config), right: restPose("right", config) };
  const pad = (s: HandSide) => ({ ...emulatedController({ wrist: hands[s], pinch: hands[s].pinch, curl: hands[s].curl }), joints: null });
  let lean: Vec3 = [0, 0, 0];
  const source = headsetSource(() => ({
    head: { ...init.head, p: add(init.head.p, lean) }, left: pad("left"), right: pad("right"),
  }), init);
  night.setSource(source);
  const cues: [string, number][] = [], lines: [string, string, number, number][] = [];
  const events: [string, number][] = [], plays: [string, number][] = [];
  const paid: number[] = [], pushes: number[] = [];
  const step = (n = 1) => {
    for (let i = 0; i < n; i++) {
      const tick = w.tick;
      engine.step(1);
      if (engine.lastInputs!.presses.length || w.hands.presses.length || w.hands.autoplay) throw Error("Unexpected input");
      for (const h of w.things.happened) if (h.what === "activity" && h.cue?.startsWith("pour.")) {
        expect([h.id, h.on, w.hands.right.holds, w.hands.left.holds]).toEqual(["whiskey_bottle", "You", "whiskey_bottle", "glass.You"]);
        cues.push([h.cue, tick]);
      }
      for (const l of w.talk.started) if (l.lineId.startsWith("C2.")) {
        expect(l.startTick).toBe(tick);
        expect(l.notLoaded).not.toBe(true);
        if (l.setOffTick === undefined) throw Error("Missing pour trigger for " + l.lineId);
        lines.push([l.lineId, l.speaker, l.setOffTick, tick]);
      }
      for (const e of w.sound.events) if (e.tick === tick && e.action === "play" && !e.silent &&
        (e.id.startsWith("C2.") || e.id === "pour.glug" || e.id === "pour.overflow")) plays.push([e.id, tick]);
      for (const m of w.hands.moves) if (m.do === "push_stacks") pushes.push(tick);
      for (const e of w.game.happenings) {
        if (e.kind === "move_refused") throw Error(JSON.stringify(e));
        if (e.kind === "thing_done" && e.name.startsWith("pour.")) {
          expect(e.happenedTick).toBe(tick);
          events.push([e.name, tick]);
        }
        if (e.kind === "ante_paid" && e.seat === "You") paid.push(tick);
      }
    }
  };
  const go = (side: HandSide, to: HandPose, n: number, body = lean) => {
    const from = hands[side], base = lean;
    for (let i = 1; i <= n; i++) {
      lean = lerp3(base, body, i / n);
      hands[side] = { ...to, p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
      step();
    }
  };
  const up = (p: HandPose, y: number) => ({ ...p, p: add(p.p, [0, y, 0]) });
  const take = (side: HandSide, t: Thing, body: Vec3) => {
    const shape = tablePort.shape(w, t.id)!, p = graspPose(side, config, shape);
    const tall = t.kind === "whiskey_bottle";
    if (tall) go(side, up(hands[side], 0.35), 24, body);
    go(side, up(p, tall ? 0.36 : 0.16), 42, body);
    go(side, p, tall ? 34 : 18);
    step(6);
    hands[side] = { ...p, ...closedFor(gripFor(side, shape)) };
    step(28);
    expect(w.hands[side].holds).toBe(t.id);
    go(side, up(hands[side], 0.16), 18);
    return shape;
  };
  const put = (side: HandSide, p: HandPose) => {
    go(side, up(p, 0.15), 35);
    go(side, p, 18);
    step(15);
    hands[side] = { ...p, pinch: 0, curl: CURLS.open };
    step(10);
    expect(w.hands[side].holds).toBeNull();
    go(side, up(hands[side], side === "right" ? 0.36 : 0.15), 28);
    go(side, restPose(side, config), 30);
  };
  step(268);
  const ante = { actor: "You", what: "ante" };
  expect(w.game.pending).toEqual(ante);
  const before = w.game.view!.seats.You.dollars;
  const glass = w.things.list.find(t => t.id === "glass.You")!;
  const bottle = w.things.list.find(t => t.id === "whiskey_bottle")!;
  const fill = Number(glass.data.fill), stock = Number(bottle.data.fill);
  const glassHome: Vec3 = [...glass.p], bottleHome: Vec3 = [...bottle.p];
  const g = take("left", glass, [0.15, -0.03, -0.27]);
  go("left", carryPose("left", config, g, [-0.04, 0.94, 0.4]), 36, [0, 0, -0.19]);
  const b = take("right", bottle, [0.06, -0.02, -0.24]);
  step(10);
  // Rotate the wrist about the lip, lowering it toward the glass as the bottle tips.
  const upright = hands.right, lip = sub(mouthPointOf(bottle), upright.p);
  const tilt = (amount: number) => {
    const delta = qAxis([0, 0, 1], amount * Math.PI * 0.56);
    const at = add(rimOf(glass), [0, 0.38 - amount * 0.26, 0]);
    return { ...upright, q: qMul(delta, upright.q), p: sub(at, rot(delta, lip)) };
  };
  go("right", tilt(0), 38, [0, 0, -0.18]);
  for (let i = 1; i <= 48; i++) go("right", tilt(i / 48), 1);
  step(overflow ? 230 : 48);
  for (let i = 47; i >= 0; i--) go("right", tilt(i / 48), 1);
  step(30);
  const into = (Number(glass.data.fill) - fill) * litresOf(glass.kind);
  const lost = (stock - Number(bottle.data.fill)) * litresOf(bottle.kind);
  const wet = Number(bottle.data.wetL ?? 0);
  expect(source.kinds()).toEqual({ left: "controller", right: "controller" });
  expect([glass.heldBy, bottle.heldBy]).toEqual(["left", "right"]);
  expect(into).toBeGreaterThanOrEqual(POUR.saidAtL);
  expect(lost).toBeCloseTo(into + wet, 8);
  if (overflow) {
    expect(glass.data.fill).toBe(1);
    expect(wet).toBeGreaterThan(0);
    expect(bottle.data.wetOn).toBe("felt");
    expect(Number(bottle.data.wetX)).toBeCloseTo(glass.p[0], 5);
    expect(Number(bottle.data.wetZ)).toBeCloseTo(glass.p[2], 5);
  } else {
    expect(Number(glass.data.fill)).toBeLessThan(1);
    expect(wet).toBe(0);
  }
  put("right", carryPose("right", config, b, add(bottleHome, [0, 0.004, 0])));
  go("left", hands.left, 20, [0.15, -0.03, -0.27]);
  put("left", carryPose("left", config, g, add(glassHome, [0, 0.004, 0])));
  step(480);
  expect(w.game.pending).toEqual(ante);
  expect(w.game.view!.seats.You.dollars).toBe(before);
  expect(paid).toEqual([]);
  expect(pushes).toEqual([]);
  const stack = w.things.list.filter(t => t.kind === "stack" && t.owner === "You" && t.data.spot === "pile")
    .sort((a, b) => b.p[1] - a.p[1])[0];
  const cash = take("left", stack, [0, 0, -0.21]);
  put("left", carryPose("left", config, cash, [0, config.seat.tableHeightM + 0.045, 0.09]));
  step(90);
  const now = w.game.view!.seats.You.dollars;
  console.log(JSON.stringify({ overflow, into, lost, wet, cues, events, lines, plays, paid, pushes, before, now, pending: w.game.pending }));
  expect(paid).toHaveLength(1);
  expect(pushes).toEqual(paid);
  expect(now).toBe(before - config.game.anteStacks * config.game.stackValue);
  expect(w.game.pending).toEqual({ actor: "Sal", what: "deal" });
  expect(night.set.shop.dispatchedEvents().filter(e => e.event.startsWith("hands.drink."))).toEqual([]);
  expect(cues.map(c => c[0])).toEqual(overflow ? ["pour.own", "pour.overfill"] : ["pour.own"]);
  expect(events).toEqual(cues);
  expect(plays.filter(([id]) => id.startsWith("pour."))).toEqual(cues.map(([cue, tick]) =>
    [cue === "pour.own" ? "pour.glug" : "pour.overflow", tick]));
  // C2.m02 cuts in ahead of a waiting C2.m01. Both level-2 moments keep the tick of their own cause.
  expect(lines.filter(([id]) => id === "C2.01").map(l => l.slice(0, 3))).toEqual([["C2.01", "Sal", cues[0][1]]]);
  expect(lines.filter(([id]) => id !== "C2.01").map(l => l.slice(0, 3))).toEqual(overflow ? [
    ["C2.03", "Sal", cues[1][1]], ["C2.04", "Vince", cues[1][1]], ["C2.05", "Sal", cues[1][1]],
  ] : []);
  expect(plays.filter(([id]) => id.startsWith("C2."))).toEqual(lines.map(([id, , , tick]) => [id, tick]));
});

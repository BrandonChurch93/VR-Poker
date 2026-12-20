// B13964: same wrist approach and 60 mm stroke as hands.lamp-chain,
// through sessionInputs. No named presses or writes to game, hands or lamp.
import assert from "node:assert/strict";
import { it } from "vitest";
import { sessionInputs } from "../src/capture/headset";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource, noHeadsetHand, type HeadsetFrame } from "../src/core/headset";
import { stillInputs, type Pose, type Vec3 } from "../src/core/world";
import { add, dist, lerp3, sub } from "../src/hands/math";
import { GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { lampPlaces } from "../src/scenes/room/room";
import { readTheList } from "../src/sound/testing/listread";

it.each(["right", "left"] as const)("%s controller: losing the chain requires a fresh close before the next switch", async (side) => {
  await readTheList();
  const n = startNight({ preset: "night.later", seed: 2, mode: "live", byHands: true, autoplay: false });
  const e = n.engine, w = e.world;
  const handle = lampPlaces(w.room).handle;
  const head: Pose = { p: add(handle, [0, -0.25, 0.45]), q: [0,0,0,1] };
  const sign = side === "right" ? 1 : -1;
  const rest = add(handle, [sign * 0.25, -0.30, 0.30]);
  const controller = (at: Vec3, trigger: number) => ({
    grip: { p: sub(at, GRIP_TO_WRIST), q: head.q }, trigger, squeeze: 0, joints: null,
  });
  const frame: HeadsetFrame = { head, left: controller(add(handle, [-0.25,-0.30,0.30]), 0), right: controller(add(handle, [0.25,-0.30,0.30]), 0) };
  n.setSource(sessionInputs(headsetSource(() => frame, stillInputs(0, config)), () => frame));
  for (let i = 0; i < 7200 && w.game.pending?.actor !== "You"; i++) e.step(1);
  assert.equal(w.game.pending?.actor, "You");
  const prompt = JSON.stringify([w.game.pending, w.game.stepNumber]);
  const clicks: number[] = [], swings: number[] = [], releases: number[] = [], events: unknown[] = [], toggles: number[] = [];
  let at = rest, lostHeld = 0, resumedHeld = 0, latched = 0, recovering = 0, moved = 0;
  const lamp = () => w.room.lamp;
  const go = (label: string, to: Vec3, trigger: number, count: number) => {
    const from = at;
    for (let i = 1; i <= count; i++) {
      const t = w.tick;
      at = lerp3(from, to, i / count);
      frame[side] = label === "lost" ? noHeadsetHand() : controller(at, trigger);
      const old = lamp().pulls, held = lamp().chainHeldBy;
      e.step(1);
      const h = w.hands[side], m = w.hands.more[side], l = lamp();
      assert(!e.lastInputs!.presses.length && !w.hands.autoplay);
      assert.equal(JSON.stringify([w.game.pending, w.game.stepNumber]), prompt);
      if (label === "lost" || label === "return") {
        assert(!m.chain && l.chainPull === 0 && l.chainArmed);
      }
      if (label === "lost") {
        assert(!h.tracked);
        if (l.chainHeldBy) lostHeld++;
      }
      if (label === "return") {
        assert(h.tracked && e.lastInputs!.hands[side].pinch === 1);
        if (l.chainHeldBy) resumedHeld++;
        if (m.awaitingOpen) latched++;
        if (m.recoveryStep) recovering++;
        moved = Math.max(moved, dist(m.real.p, to));
      }
      if (l.pulls !== old) {
        assert.equal(l.changedAt, t);
        toggles.push(t);
      }
      if (label === "open" && held === side && l.chainHeldBy === null) releases.push(t);
      for (const s of w.sound.events) if (s.tick === t && s.action === "play") {
        if (s.id === "lamp.chain") clicks.push(t);
        if (s.id === "lamp.swing") swings.push(t);
      }
      for (const x of w.hands.moves) if (x.do === "thing" && x.name.startsWith("lamp.")) events.push([t,x.name,x.happenedTick]);
      if (old !== l.pulls || held !== l.chainHeldBy || (i === 1 && ["lost","return"].includes(label))) {
        console.log(label, t, { tracked:h.tracked, pinch:h.pinch, recovery:!!m.recoveryStep, wait:!!m.awaitingOpen,
          handsGrip:!!m.chain, roomGrip:l.chainHeldBy, pull:l.chainPull, on:l.on, pulls:l.pulls });
      }
    }
  };
  const grasp = () => {
    const by = add(lampPlaces(w.room).handle, [sign * 0.02,-0.03,0.09]);
    go("reach", by, 0, 40);
    go("close", by, 1, 12);
    assert.equal(lamp().chainHeldBy, side);
    return add(by, [0,-0.06,0]);
  };
  const withdraw = () => {
    go("open", at, 0, 30);
    assert.equal(lamp().chainHeldBy, null);
    go("withdraw", rest, 0, 40);
    go("quiet", rest, 0, 60);
  };
  const deliberate = () => {
    const was = lamp().pulls;
    const bottom = grasp();
    go("deliberate", bottom, 1, 20);
    go("hold", bottom, 1, 10);
    assert.equal(lamp().pulls, was + 1);
    withdraw();
  };
  deliberate();
  const bottom = grasp(), before = lamp().pulls;
  // Right returns 60 mm lower; left returns at the handle, inside grab range.
  const resume = side === "right" ? bottom : at;
  go("lost", resume, 1, 20);
  go("return", resume, 1, 35);
  const after = lamp().pulls;
  withdraw();
  deliberate();
  console.log({ before, after, lostHeld, resumedHeld, latched, recovering, moved, toggles, clicks, swings, releases, events });
  assert(latched === 35 && recovering > 0 && moved < 0.000001);
  assert.equal(after, before, "a closed return is not a pull");
  assert.equal(lostHeld + resumedHeld, 0);
  assert.deepEqual(clicks, toggles);
  assert.deepEqual(swings, releases);
  assert.equal(releases.length, 2);
  assert.equal(toggles.length, 2);
}, 25_000);

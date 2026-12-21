// One real offer per comparison. Only session events and WebXR-shaped input
// samples reach the running game, including the fresh grip after a blocked drop.
import assert from "node:assert/strict";
import type { WebGLRenderer } from "three";
import { afterEach, beforeAll, it, vi } from "vitest";
import { sessionInputs, startHeadsetSession } from "../../src/capture/headset";
import { startNight } from "../../src/capture/worldtake";
import { LOSE_H1, shortBrokeConfig } from "../helpers/keys-decks";
import { pokerKeys, readShortcut } from "../../src/hands/shortcuts";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type Pose } from "../../src/core/world";
import { lerp3, qSlerp } from "../../src/hands/math";
import { carryPose, CURLS, graspPose, restPose, type HandPose } from "../../src/hands/poses";
import { JOINT_NAMES, jointPlace, jointsOf, jointTurn } from "../../src/hands/skeleton";
import { isClosed, moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { isPastLineOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";

beforeAll(async () => { await readTheList(); });
afterEach(() => { vi.unstubAllGlobals(); });
const pose = ({ p: [x,y,z], q }: Pose) => ({
  transform: { position: { x,y,z }, orientation: { x:q[0], y:q[1], z:q[2], w:q[3] } },
});
const open = (h: HandPose): HandPose => ({ ...h, pinch: 0, curl: CURLS.open });
const controller = (h: HandPose) => emulatedController({ wrist: h, pinch: h.pinch, curl: h.curl });
const pad = (handedness: string) => ({ handedness, gripSpace: {}, gamepad: { buttons: [{ value: 0 }, { value: 0 }] } });

for (const kind of ["controller", "tracked"] as const)
for (const route of ["deliberate", "obscured-open", "first-visible-open", "held-then-open", "open-then-interrupt"] as const)
it(kind + " / " + route + ": a visible deliberate opening is needed to stake", async () => {
  // The address takes only the five player cards, not the entire fixture deck.
  const config = shortBrokeConfig();
  const cards = [1,5,9,13,17].map(i => LOSE_H1[i]);
  const n = startNight({ preset: "keys.offer", seed: 7, config, cards, mode: "live", autoplay: false });
  const w = n.engine.world, first = stillInputs(0, config);
  const offer = w.game.waitingSince, deadline = w.game.nextStepTick;
  assert.deepEqual([n.seed, n.notes, w.game.view!.stage, w.game.pending?.what], [7, [], "keys_offer", "stake_keys"]);
  assert(w.game.happenings.some(e => e.kind === "keys_offered"));
  const ring = w.things.list.find(t => t.kind === "keys")!;
  const beyond = () => isPastLineOf("You", [ring.p[0], ring.p[2]]);
  const left = pad("left"), right = pad("right");
  const palm = { handedness: "left", hand: new Map(JOINT_NAMES.map((name,i) => [name,{ i }] as const)) };
  const owner = kind === "controller" ? left : palm;
  const device = Object.assign(new EventTarget(), { visibilityState: "visible", inputSources: [owner, right] });
  let space: unknown = { getOffsetReferenceSpace: () => new EventTarget() }, current: unknown;
  const renderer = { xr: {
    enabled: false, isPresenting: true, setSession: async () => {}, setReferenceSpaceType() {},
    getReferenceSpace: () => space, setReferenceSpace: (s: unknown) => { space = s; }, getFrame: () => current,
  } } as unknown as WebGLRenderer;
  vi.stubGlobal("XRRigidTransform", class {});
  const xr = await startHeadsetSession({ xr: { requestSession: async () => device }, renderer, config,
    onEnd() { throw Error("unexpected end"); } });
  const reader = headsetSource(() => xr.latest(), first);
  n.setSource(sessionInputs(reader, () => xr.latest()));
  const rest = open(restPose("left", config)), idle = controller(open(restPose("right", config)));
  const frame = (h: HandPose) => {
    const c = controller(h), js = jointsOf("left", h, h.pinch, h.curl);
    left.gamepad.buttons[0].value = c.trigger;
    left.gamepad.buttons[1].value = c.squeeze;
    current = {
      session: device, getViewerPose: () => ({ ...pose(first.head), views: [] }),
      getPose: (s: object) => {
        assert(s === left.gripSpace || s === right.gripSpace);
        return pose(s === left.gripSpace ? c.grip : idle.grip);
      },
      getJointPose: ({ i }: { i: number }) => pose({ p: jointPlace(js,i), q: jointTurn(js,i) }),
    };
    return xr.frame(current);
  };
  assert.equal(frame(rest), false); // first seating callback
  const changes: [number,string][] = [], blocked: number[] = [], readings: number[] = [];
  const moves: [number,string][] = [], events: [number,string][] = [], trace: unknown[] = [];
  let samples = 0, hold = -1, released = -1, intent = -1;
  const visibility = (state: string) => {
    changes.push([w.tick,state]);
    device.visibilityState = state;
    device.dispatchEvent(Object.assign(new Event("visibilitychange"), { session: device }));
  };
  const feed = (h: HandPose, frames: number, note?: string) => {
    for (let i = 0; i < frames; i++) {
      const t = w.tick;
      assert.equal(t, n.startTick + samples);
      assert.equal(device.inputSources[0], owner);
      assert(frame(h));
      const latest = xr.latest()!;
      assert(!latest.handGapSerial?.left && !latest.handGapSerial?.right && !latest.viewerUnavailable);
      n.engine.step(1);
      xr.drawn();
      samples++;
      const sample = n.engine.lastInputs!, l = sample.hands.left;
      assert.equal(sample.tick, t);
      assert.equal(reader.kinds().left, kind);
      assert.equal(l.joints?.length ?? 0, kind === "tracked" ? 175 : 0);
      assert(l.tracked && sample.hands.right.tracked && w.hands.left.tracked && w.hands.right.tracked);
      assert(!sample.xrViewerGap && sample.xrHandoverAt === undefined && !w.hands.autoplay);
      assert(!sample.presses.length && !w.hands.presses.length && l.holds === undefined && l.sentTo === undefined);
      if (sample.xrWatchBlocked) blocked.push(t);
      if (w.hands.left.holds === ring.id && ring.heldBy === "left") {
        if (hold < 0) hold = t;
      } else if (hold >= 0 && released < 0) released = t;
      const gesture = moreOf(w).reader.keysGesture;
      if (gesture === "released" && intent < 0) intent = t;
      if (w.hands.reading.some(r => r.input.do === "stake_keys")) readings.push(t);
      for (const m of w.hands.moves) if (m.do !== "thing") moves.push([t,m.do]);
      for (const e of w.game.happenings)
        if (["keys_staked","keys_kept","move_refused","night_ended"].includes(e.kind)) events.push([t,e.kind]);
      if ((note && i === 0) || t === hold || t === released || t === readings[0] || events.at(-1)?.[0] === t)
        trace.push({ t, note: i === 0 ? note : undefined, visibility: device.visibilityState,
          blocked: !!sample.xrWatchBlocked, closed: isClosed(l), pinch: l.pinch, squeeze: latest.left.squeeze,
          gesture, holds: w.hands.left.holds, by: ring.heldBy, p: [...ring.p], beyond: beyond(), stage: w.game.view!.stage });
    }
  };
  const travel = (a: HandPose, b: HandPose) => {
    for (let i = 1; i <= 36; i++) feed({ ...b, p: lerp3(a.p,b.p,i/36), q: qSlerp(a.q,b.q,i/36) }, 1);
  };
  try {
    feed(rest,30);
    const shape = tablePort.shape(w,ring.id)!;
    const from = graspPose("left",config,shape), to = carryPose("left",config,shape,[0,.854,.04]);
    travel(rest,open(from));
    feed(from,16);
    const closed = { ...from, pinch: to.pinch, curl: to.curl };
    feed(closed,18,"close");
    assert.equal(w.hands.left.holds,ring.id);
    travel(closed,to);
    feed(to,12,"across");
    assert(beyond() && ring.heldBy === "left" && isClosed(n.engine.lastInputs!.hands.left));
    assert.equal(moreOf(w).reader.keysGesture,"left");
    const edge = w.tick;
    const interrupt = () => {
      // No intervening sample, source change or missing hand.
      visibility("hidden");
      visibility("visible");
    };
    if (route === "obscured-open") {
      visibility("visible-blurred");
      feed(open(to),3,"open obscured");
      visibility("visible");
      feed(open(to),1,"visible again");
    } else {
      if (route === "held-then-open" || route === "first-visible-open") interrupt();
      if (route === "held-then-open") {
        feed(to,12,"visible still closed");
        assert.equal(ring.heldBy,"left");
      }
      feed(open(to),1,"open visible");
      if (route === "open-then-interrupt") interrupt();
    }
    feed(open(to),200);
    const expected = route === "deliberate" ? [] : route === "obscured-open" ?
      [edge,edge+1,edge+2,edge+3] : [route === "open-then-interrupt" ? edge+1 : edge];
    assert.deepEqual(blocked,expected);
    assert.equal(released, edge + (route === "held-then-open" ? 12 : 0));
    const accepted = (at: number) => {
      assert.equal(intent,at);
      assert(readings.length > 0 && readings[0] >= at);
      const due = readings[0] + Math.round(config.game.commitSeconds * config.clock.tickHz);
      assert.deepEqual(moves,[[due,"stake_keys"]]);
      assert.deepEqual(events,[[due,"keys_staked"]]);
      assert(w.game.view!.keysHand);
    };
    if (route === "deliberate" || route === "held-then-open" || route === "open-then-interrupt") {
      accepted(released);
      return;
    }
    assert.deepEqual({ moves,events,readings }, { moves: [], events: [], readings: [] });
    assert.equal(intent,-1);
    assert.equal(w.game.pending?.what,"stake_keys");
    assert.equal(w.game.nextStepTick,deadline);
    assert.equal(w.game.waitingSince,offer);
    assert(w.game.view!.player.hasKeys && ring.asleep && !ring.heldBy && beyond());
    // A fresh desktop shortcut is eligible once settled. Do not inject one
    // into XR: demonstrate the separate physical path with the same reader.
    const key = pokerKeys().press(w,"y");
    assert(key && !tablePort.keyStakeAway?.(w));
    assert.deepEqual(readShortcut(w,key,config.game.anteStacks),{ do: "stake_keys" });
    const again = graspPose("left",config,tablePort.shape(w,ring.id)!);
    travel(open(to),again);
    feed(again,16);
    const grip = { ...again, pinch: to.pinch, curl: to.curl };
    feed(grip,18,"fresh close");
    assert.equal(w.hands.left.holds,ring.id);
    assert.equal(ring.heldBy,"left");
    travel(grip,to);
    feed(to,12);
    assert.equal(moreOf(w).reader.keysGesture,"left");
    const fresh = w.tick;
    feed(open(to),200,"fresh open");
    accepted(fresh);
  } finally {
    console.log("B16203 " + JSON.stringify({ kind,route,offer,deadline,start:n.startTick,samples,changes,blocked,
      hold,released,intent,reading:readings[0],moves,events,trace }));
  }
}, 60_000);

// A real contact is audible even if the gesture cannot decide the hand.
// Only session callbacks supply input once the ordinary preset reaches betting.
import assert from "node:assert/strict";
import type { WebGLRenderer } from "three";
import { afterEach, beforeAll, it, vi } from "vitest";
import { sessionInputs, startHeadsetSession } from "../../src/capture/headset";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type Pose } from "../../src/core/world";
import { add, lerp3, qSlerp } from "../../src/hands/math";
import { CURLS, knockPose, restPose, type HandPose } from "../../src/hands/poses";
import { JOINT_NAMES, jointPlace, jointsOf, jointTurn } from "../../src/hands/skeleton";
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
for (const edge of ["obscured", "strike", "middle", "lift", "after", "viewer"] as const)
it(kind + " / " + edge + ": only an uninterrupted tap checks or keeps five", async () => {
  const n = startNight({ preset: "hand.before-draw", seed: 2, mode: "live", byHands: true, autoplay: false });
  const w = n.engine.world, first = stillInputs(0,config);
  assert.deepEqual([n.seed,n.notes],[2,[]]);
  let viewer = true;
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
      session: device, getViewerPose: () => viewer ? ({ ...pose(first.head), views: [] }) : null,
      getPose: (s: object) => {
        assert(s === left.gripSpace || s === right.gripSpace);
        return pose(s === left.gripSpace ? c.grip : idle.grip);
      },
      getJointPose: ({ i }: { i: number }) => pose({ p: jointPlace(js,i), q: jointTurn(js,i) }),
    };
    return xr.frame(current);
  };
  assert.equal(frame(rest), false); // first seating callback
  const down = knockPose("left",config,[0.201,config.seat.tableHeightM,0.244],-0.014);
  const up = { ...down, p: add(down.p,[0,.08,0]) };
  const blocked: number[] = [], gaps: number[] = [], contacts: number[] = [], sounds: number[] = [];
  const lifts: number[] = [], moves: number[] = [], decisions: [number,string][] = [];
  const trials: { what: string; at: number; interrupted: boolean; fresh: number | null }[] = [];
  const visibility = (state: string) => {
    device.visibilityState = state;
    device.dispatchEvent(Object.assign(new Event("visibilitychange"),{ session: device }));
  };
  const interrupt = () => { visibility("hidden"); visibility("visible"); };
  const feed = (h: HandPose, count = 1) => {
    for (let i = 0; i < count; i++) {
      const t = w.tick;
      assert.equal(device.inputSources[0],owner);
      assert(frame(h));
      n.engine.step(1);
      xr.drawn();
      const sample = n.engine.lastInputs!;
      assert.equal(sample.tick,t);
      assert.equal(reader.kinds().left,kind);
      assert(sample.hands.left.tracked && w.hands.left.tracked && w.hands.right.tracked);
      assert(!sample.presses.length && !w.hands.presses.length && !w.hands.autoplay);
      if (sample.xrWatchBlocked) blocked.push(t);
      if (sample.xrViewerGap) gaps.push(t);
      for (const k of w.hands.more.knocks) if (k.side === "left") contacts.push(t);
      for (const k of w.hands.more.knockMoves) if (k.side === "left") lifts.push(t);
      for (const m of w.hands.moves) if (m.do === "knock") moves.push(t);
      for (const e of w.game.happenings) {
        if (e.kind === "move_refused") decisions.push([t,e.reason]);
        if (e.kind === "move" && e.seat === "You") decisions.push([t,e.move]);
        if (e.kind === "cards_swapped" && e.seat === "You") decisions.push([t,"swap:" + e.count]);
      }
      for (const e of w.sound.events)
        if (e.tick === t && e.id === "table.knock" && e.action === "play" && e.source === null) sounds.push(t);
    }
  };
  const negative = edge !== "after" && edge !== "viewer";
  const ready = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  function exercise(what: "turn" | "draw") {
    for (let i = 0; i < 5_000 && !ready(what); i++) feed(up);
    assert(ready(what),JSON.stringify(w.game.pending));
    if (what === "turn") assert.equal(w.game.view!.toCallStacks,0);
    feed(up,120);
    const at = w.tick;
    if (edge === "obscured") visibility("visible-blurred");
    if (edge === "strike") interrupt();
    feed(down);
    if (edge === "obscured") visibility("visible");
    if (edge === "middle") interrupt();
    feed(down,2);
    if (edge === "lift") interrupt();
    if (edge === "viewer") viewer = false;
    feed(up);
    viewer = true;
    if (edge === "after") interrupt();
    feed(up,3);
    // Observe an erroneous decision on the original code, then continue to
    // draw. Only a still-pending decision gets a second, clear gesture.
    const interrupted = ready(what);
    let fresh: number | null = null;
    if (interrupted) {
      feed(down); // bounce inside the original 18-tick cooldown
      feed(up,36);
      assert(ready(what));
      fresh = w.tick;
      feed(down,3);
      feed(up,4);
    }
    trials.push({ what, at, interrupted, fresh });
  }
  try {
    feed(rest,35);
    for (let i = 1; i <= 36; i++) feed({ ...open(up), p: lerp3(rest.p,up.p,i/36), q:qSlerp(rest.q,up.q,i/36) });
    feed(up,8);
    exercise("turn");
    exercise("draw");
    feed(up,25);
    const expected = trials.map(({at,fresh}) => (fresh ?? at) + 3);
    assert.deepEqual(decisions,[[expected[0],"check"],[expected[1],"swap:0"]]);
    assert.deepEqual(lifts,expected);
    assert.deepEqual(moves,expected);
    assert.deepEqual(contacts,trials.flatMap(({at,fresh}) => fresh === null ? [at] : [at,fresh]));
    assert.deepEqual(sounds,contacts);
    assert.deepEqual(gaps,edge === "viewer" ? trials.map(t => t.at+3) : []);
    assert.deepEqual(blocked,trials.flatMap(({at}) => edge === "viewer" ? [] : edge === "obscured" ?
      [at,at+1] : [at+({strike:0,middle:1,lift:3,after:4})[edge]]));
    assert.deepEqual(trials.map(t => t.interrupted),[negative,negative],"visibility must cancel only unfinished taps");
  } finally {
    console.log("B16218 " + JSON.stringify({kind,edge,start:n.startTick,blocked,gaps,trials,contacts,sounds,lifts,moves,decisions}));
  }
}, 60_000);

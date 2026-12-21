// B16219: production visibility events and each hand reader, not assigned
// inhibition bits. The visible ante and short placement are physical releases.
import assert from "node:assert/strict";
import type { WebGLRenderer } from "three";
import { afterEach, beforeAll, it, vi } from "vitest";
import { sessionInputs, startHeadsetSession } from "../../src/capture/headset";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type Pose, type Vec3 } from "../../src/core/world";
import { gripFor } from "../../src/hands/grips";
import { add, lerp3, qSlerp } from "../../src/hands/math";
import { carryPose, closedFor, CURLS, graspPose, wristFor, type HandPose } from "../../src/hands/poses";
import { JOINT_NAMES, jointPlace, jointsOf, jointTurn } from "../../src/hands/skeleton";
import { isClosed } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { HAND, gripPointOf, isPastLineOf } from "../../src/scenes/table";
import { isMoney, moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";

beforeAll(async () => { await readTheList(); });
afterEach(() => { vi.unstubAllGlobals(); });
const pose = ({ p: [x,y,z], q }: Pose) => ({
  transform: { position: { x,y,z }, orientation: { x:q[0], y:q[1], z:q[2], w:q[3] } },
});
const pad = (handedness: string) => ({ handedness, gripSpace: {}, gamepad: { buttons: [{ value: 0 }, { value: 0 }] } });

for (const kind of ["controller", "tracked"] as const)
for (const route of ["visible", "blur", "high", "coast", "entry and reuse"] as const)
it(kind + " empty palm: " + route, async () => {
  const night = startNight({ mode: "live", preset: "night.first", seed: 2, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, first = stillInputs(0,config);
  const rest: HandPose = { ...first.hands.left.wrist, pinch: 0, curl: CURLS.open };
  const idle = emulatedController(first.hands.right), left = pad("left"), right = pad("right");
  const palm = { handedness: "left", hand: new Map(JOINT_NAMES.map((name,i) => [name,{ i }] as const)) };
  const owner = kind === "controller" ? left : palm;
  const device = Object.assign(new EventTarget(), { visibilityState: "visible", inputSources: [owner,right] });
  let h = rest, space: unknown = { getOffsetReferenceSpace: () => new EventTarget() }, current: unknown;
  const renderer = { xr: {
    enabled: false, isPresenting: true, setSession: async () => {}, setReferenceSpaceType() {},
    getReferenceSpace: () => space, setReferenceSpace: (s: unknown) => { space = s; }, getFrame: () => current,
  } } as unknown as WebGLRenderer;
  vi.stubGlobal("XRRigidTransform", class {});
  const xr = await startHeadsetSession({ xr: { requestSession: async () => device }, renderer, config,
    onEnd() { throw Error("unexpected end"); } });
  const reader = headsetSource(() => xr.latest(), first);
  night.setSource(sessionInputs(reader, () => xr.latest()));
  const frame = () => {
    const c = emulatedController({ wrist: h, pinch: h.pinch, curl: h.curl });
    const js = jointsOf("left", h, h.pinch, h.curl);
    left.gamepad.buttons[0].value = c.trigger;
    left.gamepad.buttons[1].value = c.squeeze;
    current = {
      session: device, getViewerPose: () => ({ ...pose(first.head), views: [] }),
      getPose: (s: object) => pose(s === left.gripSpace ? c.grip : idle.grip),
      getJointPose: ({ i }: { i: number }) => pose({ p: jointPlace(js,i), q: jointTurn(js,i) }),
    };
    return xr.frame(current);
  };
  assert.equal(frame(), false);
  const transitions: [number,string][] = [];
  let blocked = false, observe: ((t: number) => void) | undefined;
  const visibility = (state: "visible" | "visible-blurred") => {
    transitions.push([w.tick,state]);
    device.visibilityState = state;
    device.dispatchEvent(Object.assign(new Event("visibilitychange"), { session: device }));
    blocked = true; // Also the first tick of a fresh visible callback.
  };
  function step(count: number) {
    for (let i = 0; i < count; i++) {
      const t = w.tick;
      assert(frame());
      engine.step(1);
      xr.drawn();
      const sample = engine.lastInputs!, l = sample.hands.left;
      assert.equal(device.inputSources[0], owner);
      assert.equal(reader.kinds().left, kind);
      assert.equal(!!sample.xrWatchBlocked, blocked);
      if (device.visibilityState === "visible") blocked = false;
      assert(!sample.xrViewerGap && !xr.latest()!.handGapSerial?.left && !w.hands.autoplay);
      assert(l.tracked && sample.hands.right.tracked && w.hands.left.tracked && w.hands.right.tracked);
      assert(!sample.presses.length && !w.hands.presses.length && l.holds === undefined && l.sentTo === undefined);
      observe?.(t);
    }
  }
  function wait(what: "ante" | "turn") {
    const ready = () => w.game.pending?.actor === "You" && w.game.pending.what === what;
    for (let i = 0; i < 120 * config.clock.tickHz && !ready(); i++) step(1);
    step(30);
    assert(ready());
  }
  function go(to: HandPose, count: number) {
    const from = h;
    for (let i = 1; i <= count; i++) {
      h = { ...to, p: lerp3(from.p,to.p,i/count), q: qSlerp(from.q,to.q,i/count) };
      step(1);
    }
  }
  const up = (p: HandPose, dy: number): HandPose => ({ ...p, p: add(p.p,[0,dy,0]) });
  function place(at: Vec3) {
    const obj = moneyOf(w.things,"You").filter(t => t.kind === "stack" && t.where === "table").sort((a,b) => b.p[1]-a.p[1])[0];
    const shape = tablePort.shape(w,obj.id)!, p = graspPose("left",config,shape);
    go(up(p,.12),32); go(p,16); step(6);
    h = { ...p, ...closedFor(gripFor("left",shape)) };
    step(30);
    assert.equal(w.hands.left.holds,obj.id);
    go(up(h,.14),16);
    const to = carryPose("left",config,shape,at);
    go(up(to,.10),40); go(to,14); step(20);
    assert.equal(w.hands.left.holds,obj.id);
    h = { ...h, curl: CURLS.open, pinch: 0 };
    step(10); go(up(h,.15),12);
    return obj;
  }

  const felt = config.seat.tableHeightM, view = () => w.game.view!;
  wait("ante");
  place([0,felt+.045,.09]); go(rest,32);
  wait("turn");
  const prompt = structuredClone(w.game.pending);
  assert.deepEqual([view().stage,view().toCallStacks],["before_draw",0]);
  const obj = place([-.01,felt+.009,.225]);
  step(35);
  // Aim the hand relative to the solver's actual landing, not the held center.
  const origin = [...obj.p], past = () => isPastLineOf("You",[obj.p[0],obj.p[2]]);
  const busy = () => tablePort.playerThingsBusy(w,"money");
  const ledger = () => [view().seats.You.dollars, view().potDollars, worthOf(moneyOf(w.things,"You")), worthOf(potOf(w.things))];
  const quiet = () => {
    assert.deepEqual(w.game.pending,prompt);
    assert.deepEqual(ledger(),[190,40,19,4]);
    assert.deepEqual(obj.p,origin);
    assert(!busy() && !past() && obj.asleep && obj.owner === "You" && obj.data.spot === "pile");
    assert(!w.hands.reading.length && !w.hands.moves.length);
  };
  const at = (i: number): HandPose => {
    const q: Pose["q"] = [0,0,0,1];
    const p = wristFor(q,HAND.gripOffset,[origin[0],felt+.027+(route === "high" ? .15 : 0),origin[2]+.070-.010*i]);
    return { p,q,pinch:0,curl:CURLS.open };
  };
  const reuse = route === "entry and reuse";
  const startPose = at(reuse ? -2 : 0);
  observe = quiet;
  go(up(startPose,.12),32); go(startPose,24); step(80);
  const start = w.tick, soundStart = w.sound.events.length;
  const pushes: number[] = [], bets: number[] = [], readings: number[] = [];
  let touch = -1, cross = -1, settled = -1, lastBusy = -1;
  let protect = route === "blur" || route === "high" || reuse;
  const annotation = () => [obj.data.byX,obj.data.byZ,obj.data.pushed];
  const before = annotation();
  observe = t => {
    const l = engine.lastInputs!.hands.left, p = w.things.handWas.left.p;
    assert(!isClosed(l) && !w.hands.more.left.recoveryStep && !w.hands.more.left.recovering);
    assert(w.hands.left.holds === null && w.hands.right.holds === null && obj.heldBy === null);
    // The table records each solved grip even on a blocked tick.
    assert.deepEqual(p,gripPointOf(w.hands.left.wrist));
    assert(Math.abs(p[2]-gripPointOf(l.wrist)[2]) < 1e-5);
    assert.equal(view().totalDollars,800);
    assert.equal(worthOf(w.things.list.filter(o => isMoney(o) && o.data.spot !== "gone")) * config.game.stackValue,800);
    if (protect) {
      quiet();
      assert.deepEqual(annotation(),before);
    }
    if (touch < 0 && !obj.asleep && obj.data.byX === p[0] && obj.data.byZ === p[2]) touch = t;
    if (cross < 0 && past()) cross = t;
    if (!pushes.length && busy()) lastBusy = t;
    if (settled < 0 && past() && obj.asleep && !busy()) settled = t;
    if (w.hands.reading.some(r => r.input.do === "push_stacks")) readings.push(t);
    for (const move of w.hands.moves) {
      assert.deepEqual(move,{ do:"push_stacks", stacks:1 });
      pushes.push(t);
    }
    for (const e of w.game.happenings) {
      assert(!["move_refused","stacks_returned","money_spent"].includes(e.kind));
      if (e.kind !== "move" || e.seat !== "You") continue;
      assert.deepEqual([e.move,e.dollars,e.stacks],["bet",10,1]);
      assert.deepEqual(ledger(),[180,50,18,5]);
      assert.equal(obj.data.spot,"pot");
      assert.equal(view().turn,"Vince");
      bets.push(t);
    }
  };
  if (protect) visibility("visible-blurred");
  step(2);
  if (reuse) {
    // Start 90 mm away (outside 76.5 mm). Enter under blur, push on the
    // first fresh visible frame, then stop. No delayed impulse on recovery.
    assert(w.things.handWas.left.p[2]-origin[2] > .089);
    go(at(0),2);
    visibility("visible");
    go(at(1),1); step(3); go(at(0),1); step(2);
    protect = false;
  }
  const sweep = w.tick;
  go(at(14),14);
  if (route === "coast") {
    // An extra forward step would accelerate the still-moving stack. Its
    // trajectory and original wager must instead match the visible stop.
    assert(past() && !obj.asleep);
    visibility("visible-blurred");
    go(at(15),1);
  }
  step(180);
  const sounds = w.sound.events.slice(soundStart).filter(e => e.action === "play");
  const cue = sounds.filter(e => e.id === "money.push").map(e => e.tick);
  console.log(JSON.stringify({ kind,route,start,transitions,sweep,touch,cross,lastBusy,settled,
    reading:readings[0],pushes,bets,cue,brush:sounds.filter(e => e.id === "felt.brush").map(e => e.tick),
    cash:view().seats.You.dollars,spot:obj.data.spot,end:obj.p }));
  if (protect) {
    assert.deepEqual([touch,cross,settled],[-1,-1,-1]);
    assert.deepEqual([pushes,bets,readings,cue],[[],[],[],[]]);
    return;
  }
  assert.equal(touch,sweep);
  assert.equal(cross,sweep+12);
  assert.equal(settled,sweep+21);
  assert.equal(lastBusy,settled-1);
  assert.equal(readings[0],settled);
  assert.equal(Math.round(config.game.commitSeconds * config.clock.tickHz),72);
  assert.deepEqual(pushes,[settled+72]);
  assert.deepEqual(bets,pushes);
  assert.deepEqual(cue,bets);
  assert(Math.abs(obj.p[2]-.044277068723555926) < 1e-7);
});

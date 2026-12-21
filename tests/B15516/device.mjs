// Test-side IWER only. Loaded before the unmodified built page so that its
// devicechange listener and its initial support check see the same XRSystem.
import { installEmulator } from "../../tools/emulator/xr-emulator.ts";
import { emulatedController, gripOffset, setForGrip } from "../../tools/emulator/controllers-map.ts";
import { config } from "../../src/core/config.ts";
import { outOfRoom } from "../../src/core/headset.ts";
import { graspPose, carryPose, restPose, CURLS } from "../../src/hands/poses.ts";
import { add, lerp3, qAxis, qSlerp } from "../../src/hands/math.ts";
import { kindOf, plainRadius } from "../../src/scenes/table/kinds.ts";
import { LINE } from "../../src/scenes/table/layout.ts";

const em = installEmulator();
const { device, pump } = em;
const sides = ["left", "right"];
const opening = { left: [-0.22, 1, -0.32], right: [0.22, 1, -0.32] };
const identity = [0, 0, 0, 1];
const pitch = qAxis([1, 0, 0], -0.47);
const set = (object, pose) => {
  object.position.set(...pose.p);
  object.quaternion.set(...pose.q);
};
device.primaryInputMode = "controller";
set(device, { p: [0, 1.2, 0], q: pitch });
for (const side of sides) set(device.controllers[side], { p: opening[side], q: identity });

const inputs = [], requests = [], events = [], offsets = {};
let session, seat, stackId, gate;
// Opt-in observation only: keep the initial visit's player-only event stream
// distinct so that all its one-call assertions remain in force.
let seats;
const cardKey = t => t.id + ":" + t.data.rank + t.data.suit;
const localHand = cards => cards.filter(c => c.data.seat === "You" &&
  c.data.spot !== "deck" && c.data.spot !== "discards").map(cardKey).sort();
const ask = navigator.xr.requestSession.bind(navigator.xr);
navigator.xr.requestSession = async (mode, options) => {
  requests.push({ mode, options, active: navigator.userActivation.isActive });
  return session = await ask(mode, options);
};
for (const type of ["click", "keydown", "keyup"]) addEventListener(type, e => {
  inputs.push({ type, target: e.target.id, trusted: e.isTrusted, key: e.key, tick: window.vrPoker?.state().tick });
}, true);

const game = () => window.vrPoker;
const world = () => game().state();
const check = (ok, message) => {
  if (!ok) throw Error(message + " at tick " + world().tick);
};
const ledger = w => {
  const v = w.game.view;
  const you = v.seats.You;
  return {
    seed: w.seed, night: v.nightNumber, hand: v.handNumber, round: v.round,
    step: w.game.stepNumber, pending: w.game.pending, turnStarted: v.turnStartedTick,
    price: v.toCallDollars, owed: v.toCallStacks, past: v.player.stacksPastTheLine,
    cash: you.dollars, roundPaid: you.putInThisRoundStacks, handPaid: you.putInThisHandStacks,
    pot: v.potDollars, all: Object.values(v.seats).map(s => s.dollars), cards: you.cards,
  };
};
const stack = () => world().things.list.find(t => t.id === stackId);
const snapshot = () => {
  const w = world(), xr = game().headset.state(), t = stack();
  const cards = w.things.list.filter(t => t.kind === "card");
  return {
    tick: w.tick, mode: w.mode, auto: w.hands.autoplay, page: document.body.dataset.page,
    seated: game().seated(), xr: xr.on, presenting: xr.presenting, frames: xr.frames,
    sources: xr.hands, holds: sides.map(s => w.hands[s].holds),
    tracked: sides.map(s => w.hands[s].tracked), closed: sides.map(s => w.hands[s].pinch),
    ledger: w.game.view && ledger(w), deck: cards.length, identities: new Set(cards.map(c => c.id)).size,
    faces: new Set(cards.map(c => c.data.rank + ":" + c.data.suit)).size,
    ...(seats && {
      seats, deckMap: cards.map(cardKey).sort(), localHand: localHand(cards),
      controllerButtons: xr.on ? Array.from(session.inputSources, s => ({
        side: s.handedness, trigger: s.gamepad?.buttons[0]?.value, squeeze: s.gamepad?.buttons[1]?.value,
      })) : [],
    }),
    stack: t && { id: t.id, p: t.p, held: t.heldBy, spot: t.data.spot, owner: t.owner, asleep: t.asleep,
      across: Math.hypot(t.p[0], t.p[2]) < LINE.radius },
    events, requests, inputs,
  };
};

// Step the documented test clock one tick at a time, including the first
// tracking-loss tick. A fixed controller pose persists between XR frames.
function advance(count, until) {
  for (let i = 0; i < count; i++) {
    const w = game().step(1), v = w.game.view;
    if (v) {
      check(v.totalDollars === 800 && Object.values(v.seats).reduce((n, s) => n + s.dollars, v.potDollars) === 800, "cash drift");
      if (gate) check(JSON.stringify(ledger(w)) === gate, "unpaid decision changed without fresh input");
    }
    for (const e of w.game.happenings) {
      if (seats && ["move", "turn_started", "betting_round_ended", "draw_turn_started"].includes(e.kind))
        seats.push(structuredClone(e));
      if ((e.seat === "You" && ["ante_paid", "turn_started", "move", "cards_swapped"].includes(e.kind)) ||
          ["move_refused", "money_spent", "stacks_returned"].includes(e.kind)) events.push(structuredClone(e));
    }
    if (until && w.game.pending?.actor === "You" && w.game.pending.what === until) return;
  }
  check(!until, "did not reach " + until);
}

const wrist = Object.fromEntries(sides.map(s => [s, restPose(s, config)]));
let head = { p: [0, 1.2, 0.9], q: pitch };
function sample() {
  set(device, outOfRoom(seat, head));
  for (const s of sides) {
    const c = device.controllers[s], h = wrist[s];
    const { grip, trigger, squeeze } = emulatedController({ wrist: h, pinch: h.pinch, curl: h.curl });
    set(c, setForGrip(outOfRoom(seat, grip), offsets[s]));
    c.updateButtonValue("trigger", trigger);
    c.updateButtonValue("squeeze", squeeze);
  }
  pump.step();
  advance(3);
  const status = game().headset.state();
  check(status.on && status.presenting && sides.every(s => status.hands[s] === "controller" && world().hands[s].tracked), "lost valid controller pose");
}
async function calibrate() {
  seat = game().headset.state().seat;
  const floor = await session.requestReferenceSpace("local-floor");
  // The IWER controller origin is a ray, not the grip. Measure each offset
  // from an actual XRFrame, then invert only that rigid transform.
  session.requestAnimationFrame((_, frame) => {
    for (const source of session.inputSources) {
      const s = source.handedness;
      const { position: p, orientation: q } = frame.getPose(source.gripSpace, floor).transform;
      offsets[s] = gripOffset({ p: opening[s], q: identity }, { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] });
    }
  });
  pump.step();
  check(sides.every(s => offsets[s]), "missing grip calibration");
  sample();
  return { device: em.profile, version: em.version, seat, offsets, head: game().headset.state().head };
}

// First look down, approach from above, close on the exposed stack, lift,
// and bring it inside the line. The second reach stops with the grip CLOSED.
function move(side, target, frames, look = head) {
  const from = wrist[side], start = head;
  for (let i = 1; i <= frames; i++) {
    const u = i / frames;
    wrist[side] = { ...target, p: lerp3(from.p, target.p, u), q: qSlerp(from.q, target.q, u) };
    head = { p: lerp3(start.p, look.p, u), q: qSlerp(start.q, look.q, u) };
    sample();
  }
}
const lean = { p: [-0.07, 1.17, 0.76], q: qAxis([1, 0, 0], -0.68) };
const up = (h, y) => ({ ...h, p: add(h.p, [0, y, 0]) });
function reach(side) {
  const t = world().things.list.filter(t => t.kind === "stack" && t.owner === "You" &&
      t.where === "table" && t.data.spot === "pile" && !t.heldBy && !t.data.path)
    .sort((a, b) => b.p[1] - a.p[1] || b.p[0] - a.p[0])[0];
  check(t, "no exposed stack");
  stackId = t.id;
  const k = kindOf(t.kind);
  const shape = { id: t.id, kind: t.kind, p: [...t.p], q: [...t.q], radius: plainRadius(k),
    halfHeight: k.size[1] / 2, flatHalf: [k.size[0] / 2, k.size[2] / 2], flat: true, where: t.where, owner: t.owner };
  const grasp = graspPose(side, config, shape);
  const carry = carryPose(side, config, shape, [0, config.seat.tableHeightM + 0.10, 0.095]);
  move(side, wrist[side], 5, lean);
  move(side, up(grasp, 0.12), side === "left" ? 12 : 17);
  move(side, grasp, 7);
  advance(6);
  const closed = { ...grasp, pinch: carry.pinch, curl: carry.curl };
  move(side, closed, 1);
  advance(27);
  check(world().hands[side].holds === stackId, "did not pick up " + stackId + "; held " + world().hands[side].holds);
  move(side, up(closed, 0.14), 7);
  move(side, carry, 14);
  advance(15);
  const now = snapshot();
  check(now.holds[sides.indexOf(side)] === stackId && now.stack.held === side && now.stack.across, "stack not held inside line");
}
function releaseAnte() {
  const hand = wrist.left;
  const opened = { ...hand, pinch: 0, curl: CURLS.open };
  move("left", opened, 1);
  advance(20);
  check(!world().hands.left.holds, "ante release did not open");
  move("left", up(opened, 0.08), 5);
  move("left", restPose("left", config), 13, { p: [0, 1.2, 0.9], q: pitch });
}
async function leave() {
  // End the actual emulated session, not a game command. The runtime
  // remains present but no longer offers immersive modes to the next Sit.
  await session.end();
  const modes = device.supportedSessionModes;
  modes.splice(0, modes.length, "inline");
  navigator.xr.dispatchEvent(new Event("devicechange"));
  return navigator.xr.isSessionSupported("immersive-vr");
}
window.visit15516 = {
  pump: () => pump.step(), calibrate, snapshot, reach, releaseAnte, advance, leave,
  recordSeats: () => { seats = []; },
  guard: on => { gate = on ? JSON.stringify(ledger(world())) : null; },
  stereo: () => { const image = game().headset.still(); pump.step(); return image; },
};

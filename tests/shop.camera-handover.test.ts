import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource, noHeadsetHand } from "../src/core/headset";
import { createRandom } from "../src/core/random";
import { stillInputs, type HandSide, type Pose } from "../src/core/world";
import { add, lerp3, qSlerp, rot, sub } from "../src/hands/math";
import { scriptFor } from "../src/hands/player-script";
import { carryPose, graspPose, restPose } from "../src/hands/poses";
import { GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { stepToDelivered } from "./shop.delivered-helper";

// At 60 Hz a fresh grip may catch for 15 ticks inclusive. The table offers
// the released camera two ticks after the owner opens or disappears.
it.each([
  ["release", 15, true], ["release", 16, false],
  ["loss", 15, true], ["loss", 16, false],
  ["return", 15, false], ["return", 16, false],
  ["trigger", 15, false], ["trigger+grip", 15, false],
] as const)("camera: %s, grip age %i", (mode, age, catches) => {
  const night = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const w = night.engine.world;
  const script = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  night.setSource(script);
  const step = () => night.engine.step();
  const wait = (what: string) => {
    for (let i = 0; i < 2400; i++) {
      if (w.game.pending?.actor === "You" && w.game.pending.what === what) return;
      step();
    }
    throw Error("Missing " + what);
  };
  wait("ante");
  script.add(scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  wait("turn");
  // One ordinary Buy input for the fixture. Record every debit and poker move from here.
  const buy = w.tick, debits: number[] = [];
  night.setSource({ name: "scripted", at(t, world) {
    const input = script.at(t, world);
    return t === buy ? { ...input, presses: ["shop.buy:camera"] } : input;
  } });
  const advance = (n = 1) => {
    for (let i = 0; i < n; i++) {
      step();
      for (const e of w.game.happenings) {
        if (e.kind === "money_spent") debits.push(e.dollars);
        if (e.kind === "move_refused" || (e.kind === "move" && e.seat === "You")) throw Error(e.kind);
      }
    }
  };
  const delivery = stepToDelivered(w, advance, "camera");
  expect(delivery.gaveUp).toBeNull();
  const id = delivery.uid!, shape = () => tablePort.shape(w, id)!;
  script.add([{ do: "take", hand: "left", thing: id }]);
  for (let i = 0; i < 240 && !script.idle(); i++) advance();
  expect(w.hands.left.holds).toBe(id);

  const wrist = { left: w.hands.more.left.real, right: w.hands.more.right.real };
  const squeeze = { left: 1, right: 0 }, lost = { left: false, right: false };
  let trigger = 0;
  const hand = (s: HandSide) => {
    const { p, q } = wrist[s];
    return lost[s] ? noHeadsetHand() : { joints: null, grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q },
      squeeze: squeeze[s], trigger: s === "right" ? trigger : 0 };
  };
  const head = w.hands.head;
  night.setSource(headsetSource(() => ({ head, left: hand("left"), right: hand("right") }), stillInputs(0, config)));
  const go = (s: HandSide, to: Pose, ticks: number) => {
    const from = wrist[s];
    for (let i = 1; i <= ticks; i++) {
      wrist[s] = { p: lerp3(from.p, to.p, i / ticks), q: qSlerp(from.q, to.q, i / ticks) };
      advance();
    }
  };
  go("left", carryPose("left", config, shape(), [-.08, .94, .38]), 44);
  const target = graspPose("right", config, shape());
  const inbound = mode === "trigger" || mode === "trigger+grip";
  const returning = mode === "return" || inbound;
  lost.right = returning;
  go("right", { p: add(target.p, [.045, 0, 0]), q: target.q }, 44);
  expect(w.hands.right.tracked).toBe(!lost.right);
  const close = w.tick;
  lost.right = false; squeeze.right = mode === "trigger" ? 0 : 1;
  trigger = inbound ? 1 : 0; advance(age - 2);
  expect(w.hands.left.holds).toBe(id);
  expect(w.hands.more.right.closedAt).toBe(returning ? -1 : close);
  expect(!!w.hands.more.right.awaitingOpen).toBe(returning);
  if (mode === "release") squeeze.left = 0;
  else lost.left = true;
  advance(2);
  expect(w.hands.right.holds).toBeNull();
  expect(w.tick - close).toBe(age);
  // The catch is decided before the owner returns. No transient steal or shutter on return.
  for (let i = 0; i <= 70; i++) {
    if (i === 1) lost.left = false;
    advance();
    expect(w.hands.left.holds).toBeNull();
    expect(w.hands.right.holds).toBe(catches ? id : null);
    expect(w.shop.flashTick).toBeNull();
  }

  trigger = squeeze.left = squeeze.right = 0; advance(45);
  expect(w.hands.right.holds).toBeNull();
  expect(w.hands.more.right.awaitingOpen).toBeUndefined();
  go("left", restPose("left", config), 38);
  const at = graspPose("right", config, shape());
  go("right", { p: add(at.p, [0, .142, 0]), q: at.q }, 30);
  if (inbound) {
    // Start the trigger out of range. It may take the camera, not work it.
    const indexDown = w.tick;
    trigger = 1; squeeze.right = mode === "trigger" ? 0 : 1; advance(3);
    expect(w.hands.right.holds).toBeNull();
    expect(w.hands.more.right.closedAt).toBe(indexDown);
    go("right", at, 12); advance();
    expect(w.hands.right.holds).toBe(id);
    squeeze.right = 1; advance(35);
    expect(w.shop.flashTick).toBeNull();
    trigger = 0; advance(12);
  } else {
    go("right", at, 20); squeeze.right = 1; advance(25);
  }
  expect(w.hands.right.holds).toBe(id);
  const shot = w.tick;
  trigger = 1; advance(6);
  expect(w.shop.flashTick).toBe(shot);
  expect(night.set.shop.heardByHands().filter(e => e.what === "camera.snap").map(e => e.tick)).toEqual([shot]);
  expect(debits).toEqual([40]);
  expect(w.game.pending).toMatchObject({ actor: "You", what: "turn" });
});

import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource, readHeadsetFrame } from "../../src/core/headset";
import { stillInputs, type Pose, type Vec3 } from "../../src/core/world";
import { add, dist, lerp3, qAxis, qMul, qSlerp, rot, sub, toRoom } from "../../src/hands/math";
import { graspPose, restPose } from "../../src/hands/poses";
import { HAND } from "../../src/hands/skeleton";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { BOOM_DOOR, doorShareOf } from "../../src/shop/boomdoor";
import { BOOM_KEYS, keyUnder, type BoomKey } from "../../src/shop/boomkeys";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, fingerOnCard, indexTipOf } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";
import { waitForBoombox } from "../helpers/wait-for-boombox";

// Adapted from tests/seated-tape/controller.test.ts at fec3d08d4.
// The stock test stays untouched. Private inputs are never needed by CI.
// @ts-expect-error local JavaScript measurement adapter
import { harness } from "./candidate.mjs";
// @ts-expect-error local JavaScript reader
import { retained } from "./retained.mjs";
const enabled = process.env.B16978_PRIVATE === "1";
beforeAll(async () => {
  if (enabled) console.log((await readTheList({root:process.env.B16978_LIST_ROOT})).said);
});

const pose = ({ p: [x, y, z], q }: Pose) => ({
  transform: { position: { x, y, z }, orientation: { x: q[0], y: q[1], z: q[2], w: q[3] } },
});

it.runIf(enabled).each(["left", "right"] as const)("a returning %s controller cannot play, eject or stop Donnie's tape until the finger lifts and presses again", async side => {
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const w = night.engine.world, first = stillInputs(0, config);
  let other: Pose = restPose(side === "left" ? "right" : "left", config);
  let wrist: Pose = restPose(side, config), lean: Vec3 = [0, 0, 0], missing = false;
  const grip = ({ p, q }: Pose) => pose({ p: sub(p, rot(q, GRIP_TO_WRIST)), q });
  const sources = ["left", "right"].map(handedness => ({
    handedness, gripSpace: handedness, gamepad: { buttons: [{ value: 0 }, { value: 0 }] },
  }));
  const xr = headsetSource(() => readHeadsetFrame({
    getViewerPose: () => pose({ p: add(first.head.p, lean), q: first.head.q }),
    getPose: space => space !== side ? grip(other) : missing ? null : grip(wrist),
  }, sources, null), first);
  night.setSource(xr);
  const meter = await harness(night.set.shop.engine(),retained()[1]);
  const step = (n: number) => {
    for(let i=0;i<n;i++){
      night.engine.step(1);
      meter.draw(w);
      meter.audio.advance(1/60);
    }
  };
  const move = (to: Pose, n: number, body = lean) => {
    const from = wrist, start = lean;
    for (let i = 1; i <= n; i++) {
      wrist = { p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
      lean = lerp3(start, body, i / n);
      step(1);
    }
  };
  const point = (at: Vec3, q: Pose["q"]) => ({
    p: sub(at, indexTipOf(side, { p: [0, 0, 0], q }, 0, [0.3, 0.25, 0.3, 0.3, 0.3])), q,
  });
  move(wrist, 30, [0, 0, -0.26]);
  for (const goal of ["open", "Fun and games", "boombox", "buy", "back"]) {
    const face = cardPoseOfWorld(w)!, state = cardStateOfWorld(w);
    const uv = goal === "open" ? [0.5, 0.5, 0.5, 0.5] : getHouseCardLayout(state).regions.find(r => r.id === goal || r.kind === goal)!.uv;
    const center = cardPointOfUv(face, (uv[0] + uv[2]) / 2, (uv[1] + uv[3]) / 2);
    const q = qMul(qAxis([0, 0, 1], side === "left" ? -0.63 : 0.63), qAxis([1, 0, 0], -0.70));
    const at = (y: number) => point(add(center, rot(face.q, [0, HAND.tipRadius + y, 0])), q);
    move(at(0.055), Math.max(10, Math.ceil(dist(wrist.p, at(0.055).p) / 0.02)));
    move(at(0.0002), 8);
    expect(fingerOnCard(w, side, face, state).touching, goal).toBe(true);
    move(at(0.055), 8);
  }
  waitForBoombox(w, step);
  const box = w.things.list.find(t => t.kind === "boombox")!;
  expect(box.where).toBe("floor");
  expect(box.data?.bought).toBe(w.shop.bought[0].uid);
  const keyPose = (key: BoomKey, height: number, dx = 0) => point(toRoom(box, [
    BOOM_KEYS.x[key] + dx, BOOM_KEYS.topY + BOOM_KEYS.upM + HAND.tipRadius + height, BOOM_KEYS.z,
  ]), qAxis([1, 0, 0], -1.25));
  const reach = () => {
    move({ p: [0.42, 0.88, 0.81], q: wrist.q }, 45, [0, 0, 0]);
    move(keyPose("play", 0.075), 40, [side === "left" ? 0.24 : 0.1, -0.26, 0]);
  };
  reach();
  const room = () => night.set.shop.engine().recovery.room;
  const counts = (id: string) => w.sound.events.filter(e => e.id === id && e.source === "thing:" + box.id && e.action === "play").length;
  // At 60 Hz the 10 mm between two key edges can pass between samples.
  // Slide without one clear tick. A continuous tracked slide must still work.
  const slide = () => {
    move(keyPose("stop", 0, -0.016), 3);
    expect(keyUnder(w, side)?.key).toBe("stop");
    move(keyPose("play", 0, 0.016), 1);
    expect(keyUnder(w, side)?.key).toBe("play");
    step(5);
  };
  const press = (key: BoomKey) => {
    const up = keyPose(key, 0.075), down = keyPose(key, 0);
    move(up, 12);
    expect(keyUnder(w, side)).toBeNull();
    const before = counts("tape.buttons"), playing = w.shop.boomboxPlaying, open = room().tapeDoorOpen;
    missing = true;
    move(down, 8);
    expect(xr.kinds()[side]).toBe("lost");
    expect(counts("tape.buttons")).toBe(before);
    missing = false;
    // The last measured controller position was clear. Contact during the
    // clay wrist's catch-up must not issue a command, even if it lingers.
    let recoveringContact = false;
    for (let i = 0; i < 12; i++) {
      step(1);
      if (w.hands.more?.[side].recoveryStep && keyUnder(w, side)?.key === key) recoveringContact = true;
    }
    expect(recoveringContact).toBe(true);
    expect(keyUnder(w, side)).toEqual({ thing: box.id, key });
    expect.soft([counts("tape.buttons"), w.shop.boomboxPlaying, room().tapeDoorOpen, room().radioDucked],
      key + " during tracking recovery").toEqual([before, playing, open, playing]);
    if (key === "stop") {
      slide();
      expect.soft(counts("tape.buttons"), "recovery needs a clear tick").toBe(before);
    }
    move(up, 8);
    expect(keyUnder(w, side)).toBeNull();
    move(down, 8);
    step(BOOM_DOOR.openTicks + BOOM_DOOR.shutTicks);
    expect(keyUnder(w, side)).toEqual({ thing: box.id, key });
    expect.soft(counts("tape.buttons"), key + " after deliberate contact").toBe(before + 1);
    expect(w.shop.boomboxPlaying).toBe(key === "play");
    expect(room().radioDucked).toBe(key === "play");
    expect(doorShareOf(w)).toBe(key === "eject" ? 1 : 0);
    if (key === "stop") {
      slide();
      expect(w.shop.boomboxPlaying).toBe(true);
      expect.soft(counts("tape.buttons"), "ordinary slide").toBe(before + 2);
    }
    move(up, 8);
  };
  press("play");
  expect(counts("tape.load")).toBe(0);
  press("eject");
  // Bring this hand back to rest before the opposite hand reseats the tape.
  move({ p: [0.42, 0.88, 0.81], q: wrist.q }, 40, [0, 0, 0]);
  move(restPose(side, config), 40);
  [wrist, other] = [other, wrist];
  side = side === "left" ? "right" : "left";
  reach();
  expect(doorShareOf(w)).toBe(1);
  press("play");
  expect(counts("tape.load")).toBe(1);
  expect(counts(config.music.tape.id)).toBe(2);
  press("stop");
  // After the tracked slide to Play, take the same box by its handle.
  const before = counts("tape.buttons");
  const take = graspPose(side, config, tablePort.shape(w, box.id)!);
  move(take, 16);
  step(5);
  const squeeze = sources.find(s => s.handedness === side)!.gamepad.buttons[1];
  squeeze.value = 1;
  step(24);
  expect(w.hands[side].holds).toBe(box.id);
  missing = true;
  step(4);
  expect(w.hands[side].holds).toBeNull();
  missing = false;
  step(25);
  expect(w.hands[side].holds).toBeNull();
  expect(w.hands.more?.[side].awaitingOpen).toBe(true);
  squeeze.value = 0;
  step(8);
  expect(w.hands.more?.[side].awaitingOpen).not.toBe(true);
  expect(counts("tape.buttons")).toBe(before);
  expect(w.shop.boomboxPlaying).toBe(true);
  expect(room().radioDucked).toBe(true);

  const load = w.sound.events.find(e=>e.id==="tape.load" && e.source==="thing:"+box.id)!;
  const eject = w.sound.events.filter(e=>e.id==="tape.buttons" && e.source==="thing:"+box.id)[1];
  expect(meter.attacks.map((a:{tick:number;window:{part:string}})=>[a.tick,a.window.part])).toEqual([
    [eject.tick,"T1"],[load.tick,"T2"],[load.tick+BOOM_DOOR.shutTicks,"T3"]
  ]);
  console.log("Controller marker ticks",eject.tick,load.tick,load.tick+BOOM_DOOR.shutTicks);
  meter.close();
});

import { expect, it } from "vitest";
import { xrListenerHead } from "../../src/capture/headset";
import { noHeadsetHand } from "../../src/core/headset";
import type { FrameInfo, Pose } from "../../src/core/world";
import { createSound } from "../../src/sound/index";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite, stepNight } from "../../src/sound/testing/night";

const live = { seated: true, stepped: false, playingTake: false };
const head: Pose = { p: [0.13, 1.28, 0.76], q: [0.5, 0.5, -0.5, 0.5] };
const viewer = { head, left: noHeadsetHand(), right: noHeadsetHand() };

it("uses this room's valid viewer without requiring stereo history or retaining the last room", () => {
  expect(xrListenerHead(viewer, live)).toBe(head);
  expect(xrListenerHead(null, live)).toBeUndefined();
  expect(xrListenerHead({ ...viewer, head: null }, live)).toBeUndefined();
  expect(xrListenerHead({ ...viewer, viewerUnavailable: true }, live)).toBeUndefined();
  expect(xrListenerHead(viewer, { ...live, stepped: true })).toBeUndefined();
  expect(xrListenerHead(viewer, { ...live, playingTake: true })).toBeUndefined();
  expect(xrListenerHead(viewer, { ...live, seated: false })).toBeUndefined();
  const recentered: Pose = { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] };
  expect(xrListenerHead({ ...viewer, head: recentered }, live)).toBe(recentered);
});

it("moves only the live listener on a repeat draw, not the world, starts or capture", async () => {
  const audio = new FakeAudio(), site = madeUpSite();
  const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes, log: () => {} }, { shipped: true });
  await sound.prepare();
  await sound.parts().loader?.idle();
  sound.sitDown();
  await settle();
  const world = stepNight(1987, "live", 2, { system: sound.system, quietTable: true });
  const frame: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: -1, seed: 1987, tier: "rough", diagnostic: "none", captions: true };
  const draw = (f: FrameInfo) => sound.system.draw?.(world, f);
  const l = audio.listener;
  const pose = () => [l.positionX, l.positionY, l.positionZ, l.forwardX, l.forwardY, l.forwardZ, l.upX, l.upY, l.upZ].map(a => a.value);
  draw(frame);
  const baseline = pose(), before = JSON.stringify(world), count = audio.starts.length;
  expect(count).toBeGreaterThan(0);
  const xr = { ...frame, xrListenerHead: xrListenerHead(viewer, live) };
  draw({ ...xr, frame: 0 });
  expect(pose()).toEqual(baseline);
  draw(xr);
  expect(pose()).toEqual([...head.p, 0, 1, 0, 1, 0, 0]);
  draw(frame);
  expect(pose()).toEqual(baseline);
  expect(JSON.stringify(world)).toEqual(before);
  expect(audio.starts).toHaveLength(count);
});

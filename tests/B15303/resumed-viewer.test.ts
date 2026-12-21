// sessionInputs supplies an interrupted tick before ordinary input resumes.
// A viewer is a separate observation from either hand and stereo projection.
import { expect, it } from "vitest";
import { sessionInputs } from "../../src/capture/headset";
import { config } from "../../src/core/config";
import { headsetSource, readHeadsetFrame, type HeadsetFrame } from "../../src/core/headset";
import { emptyWorld, stillInputs } from "../../src/core/world";

const resumed = (rotation: number | null = 1): HeadsetFrame => {
  const position = { x: .08, y: 1.15, z: .72 };
  const frame = readHeadsetFrame({
    getViewerPose: () => rotation === null ? null : {
      transform: { position, orientation: { x: 0, y: 0, z: 0, w: rotation } },
    },
  }, [], {});
  frame.left.grip = stillInputs(0, config).hands.left.wrist;
  frame.right.grip = stillInputs(0, config).hands.right.wrist;
  return frame;
};

const cases: [string, HeadsetFrame | null, boolean][] = [
  ["healthy, no stereo", resumed(), false],
  ["null viewer", resumed(null), true],
  ["missing head without browser metadata", { ...resumed(), head: null }, true],
  ["repaired zero rotation", resumed(0), true],
  ["repaired nonunit rotation", resumed(2), true],
  ["valid viewer after a missed callback", { ...resumed(), viewerGapSerial: 1 }, true],
  ["desktop handover, no XR frame", null, false],
];

it.each(cases)("immediate session break: %s", (_name, frame, gap) => {
  const world = emptyWorld(config, config.seed, "live");
  const last = stillInputs(11, config);
  const queue = ["queued"];
  let latest = frame, observed = 0;
  const source = headsetSource(() => latest, last);
  const live = sessionInputs({
    get name() { return source.name; },
    at(t, w) { return { ...source.at(t, w), presses: queue.splice(0) }; },
    observe(t, w) { observed++; source.at(t, w); },
  }, () => latest);
  live.endSession(last);
  const interrupted = live.at(12, world);
  expect(interrupted.head).toEqual(frame?.head ?? last.head);
  expect(interrupted.xrHandoverAt).toBe(frame ? undefined : 12);
  expect(interrupted.stereoView).toBeNull();
  expect(interrupted.hands.left.tracked).toBe(false);
  expect(interrupted.hands.right.tracked).toBe(false);
  expect(interrupted.presses).toEqual([]);
  expect(queue).toEqual(["queued"]);
  expect(observed).toBe(frame ? 1 : 0);
  expect.soft(interrupted.xrViewerGap).toBe(gap ? true : undefined);

  // Observation must not acknowledge a pending serial. The first ordinary
  // tick handles it, not the next healthy tick with the same counter.
  latest = { ...resumed(), viewerGapSerial: frame?.viewerGapSerial };
  const ordinary = live.at(13, world);
  expect(ordinary.xrViewerGap).toBe(frame?.viewerGapSerial ? true : undefined);
  expect(ordinary.hands.left.tracked && ordinary.hands.right.tracked).toBe(true);
  expect(ordinary.presses).toEqual(["queued"]);
  const same = live.at(14, world);
  expect(same.xrViewerGap).toBeUndefined();
  expect(same.presses).toEqual([]);
  latest = { ...resumed(), viewerGapSerial: (frame?.viewerGapSerial ?? 0) + 1 };
  expect(live.at(15, world).xrViewerGap).toBe(true);
  expect(live.at(16, world).xrViewerGap).toBeUndefined();
  expect(last.xrViewerGap).toBeUndefined();
});

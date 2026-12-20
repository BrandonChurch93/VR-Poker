import { expect, it } from "vitest";
import { PerspectiveCamera } from "three";
import { config } from "../../src/core/config";
import { emptyWorld, stillInputs, type Inputs } from "../../src/core/world";
import { sessionInputs } from "../../src/capture/headset";
import { desktopEyesInput, eyesFovDegrees } from "../../src/capture/views";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";

const y = eyesFovDegrees(config, 1);
const sample = (): Inputs => ({ ...stillInputs(12, config), desktopFovYDegrees: y, desktopFovXDegrees: 1 });
const absent = (s: Inputs) => {
  expect(s).not.toHaveProperty("desktopFovXDegrees");
  expect(s).not.toHaveProperty("desktopFovYDegrees");
};

it("derives a fresh width even when the input still has another frame's X", () => {
  const s = sample();
  for (const [w, h] of [[512, 1024], [701, 701], [1820, 600]]) {
    const current = desktopEyesInput(s, 12, w, h, true);
    const matrix = new PerspectiveCamera(y, w / h).projectionMatrix.elements;
    expect(current.desktopFovXDegrees).toBeCloseTo(Math.atan(1 / matrix[0]) * 360 / Math.PI, 10);
    expect(current.desktopFovYDegrees).toBe(y);
    expect(current.hands).toBe(s.hands);
  }
  expect(s.desktopFovXDegrees).toBe(1);
});

it("rejects stale ticks, stale Y, X alone, invalid dimensions and an ineligible view", () => {
  const s = sample();
  absent(desktopEyesInput(s, 13, 800, 600, true));
  absent(desktopEyesInput(s, 12, 800, 600, false));
  absent(desktopEyesInput({ ...stillInputs(12, config), desktopFovXDegrees: 90 }, 12, 800, 600, true));
  for (const bad of [0, -1, NaN, Infinity, -Infinity]) {
    absent(desktopEyesInput(s, 12, bad, 600, true));
    absent(desktopEyesInput(s, 12, 800, bad, true));
    absent(desktopEyesInput({ ...s, desktopFovYDegrees: bad }, 12, 800, 600, true));
  }
  for (const bad of [undefined, 180, y + 1])
    absent(desktopEyesInput({ ...s, desktopFovYDegrees: bad }, 12, 800, 600, true));
});

it("neither a fallback mouse nor still inputs certify the drawn view", () => {
  const w = emptyWorld(config, 1987, "live", "night.later");
  const raw = mouseHands(config, tablePort).at(0, w);
  absent(desktopEyesInput(raw, 0, 900, 600, true));
  absent(desktopEyesInput(stillInputs(0, config), 0, 900, 600, true));
});

it("never turns common headset angles or a session break into desktop exclusion edges", () => {
  const w = emptyWorld(config, 1987, "live", "night.later");
  const headsetField = { fovXDegrees: 92, fovYDegrees: 80, minDepthM: .15 };
  const xr = desktopEyesInput({ ...sample(), headsetField }, 12, 640, 480, true);
  absent(xr);
  expect(xr.headsetField).toBe(headsetField);
  absent(desktopEyesInput({ ...sample(), xrHandoverAt: 12 }, 12, 640, 480, true));
  const source = sessionInputs({ name: "mouse", at: t =>
    desktopEyesInput({ ...sample(), tick: t }, t, 640, 480, true) }, () => null);
  source.endSession(sample());
  const interrupted = source.at(13, w);
  expect(interrupted.xrHandoverAt).toBe(13);
  absent(interrupted);
  expect(source.at(14, w).desktopFovXDegrees).toBeGreaterThan(y);
});

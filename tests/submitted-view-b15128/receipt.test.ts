import { expect, it } from "vitest";
import { desktopEyesInput, desktopSubmissions } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type DesktopSample, type Inputs } from "../../src/core/world";

const picture = (): DesktopSample => ({
  head: { p: [0, 1.2, .9], q: [0, 0, 0, 1] },
  fovXDegrees: 92, fovYDegrees: 70,
});
const mouse = (tick: number) => desktopEyesInput({
  ...stillInputs(tick, config), desktopFovYDegrees: config.formats.seatFovDegrees,
}, tick, 480, 270, true);

it("only a submission replaces history, including a draw with no game steps", () => {
  const d = desktopSubmissions(), camera = picture();
  expect(d.at(mouse(0), 0)).toBeNull();
  d.submitted(camera);
  camera.head.p[0] = .5;
  for (let i = 1; i <= 8; i++) expect(d.at(mouse(i), i)).toEqual({ tick: i, previous: picture() });
  d.submitted(camera);
  d.submitted({ ...camera, fovXDegrees: 110 });
  expect(d.at(mouse(9), 9)?.previous).toEqual({ ...camera, fovXDegrees: 110 });
  d.clear();
  expect(d.at(mouse(10), 10)).toBeNull();
});

it("rejects mixed, stale and invalid facts; a bad submission cannot leave a usable old picture", () => {
  const d = desktopSubmissions(), input = mouse(2);
  d.submitted(picture());
  expect(d.at(input, 3)).toBeNull();
  for (const bad of [{ stereoView: null }, { xrHandoverAt: 2 }, { desktopView: null },
    { desktopFovXDegrees: Infinity }, { desktopFovYDegrees: 0 }])
    expect(d.at({ ...input, ...bad }, 2)).toBeNull();
  const carried = { ...input, desktopView: d.at(input, 2) };
  expect(desktopEyesInput(carried, 2, 480, 270, false).desktopView).toBeNull();
  d.submitted({ ...picture(), fovYDegrees: NaN });
  expect(d.at(input, 2)).toBeNull();
  d.submitted({ ...picture(), head: { p: [0, 1, 2], q: [0, 0, 0, 0] } });
  expect(d.at(input, 2)).toBeNull();
});

it("replays identical recorded input facts independent of step grouping; no history in the world", () => {
  const d = desktopSubmissions();
  const facts = Array.from({ length: 12 }, (_, tick) => {
    if (tick === 2 || tick === 9) d.submitted(picture());
    if (tick === 8) d.clear();
    const sample = mouse(tick);
    return { ...sample, desktopView: d.at(sample, tick) };
  });
  const run = (groups: number[]) => {
    const { engine } = startNight({ preset: "night.first", mode: "live", seed: 1987, autoplay: false, byHands: true });
    const seen: Inputs[] = [];
    engine.setSource({ name: "mouse", at(tick) {
      const next = structuredClone(facts[tick]!);
      seen.push(next);
      return next;
    } });
    for (const n of groups) engine.step(n);
    expect(seen).toEqual(facts);
    const text = JSON.stringify(engine.world);
    expect(text).not.toContain('"desktopView"');
    return text;
  };
  expect(run([4, 4, 4])).toBe(run([1, 7, 2, 2]));
});

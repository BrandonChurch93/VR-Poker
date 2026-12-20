// Invalid optional distances must not become an omitted (full) recline
// when the queued script passes through JSON before its next tick.
import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";

const values = [NaN, Infinity, -Infinity, null, 0, undefined];
for (const action of ["recline", "gaze"] as const) it.each(values)(action + " backM=%s: direct and queued JSON agree", backM => {
  const { engine } = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const w = engine.world;
  const make = () => scriptedHands(config, tablePort, createRandom(1987));
  const direct = make(), restored = make();
  const step: ScriptStep = action === "recline" ? { do: action, seconds: 2 }
    : { do: action, yawDegrees: 30, pitchDegrees: 30, seconds: 2 };
  // null is malformed JSON input, not a legal ScriptStep field.
  const queued = backM === undefined ? step : { ...step, backM } as ScriptStep;
  direct.add([queued, { do: "wait", seconds: 2 }]);
  restored.load(JSON.parse(JSON.stringify(direct.save())));
  const expected = direct.at(80, w);
  const actual = restored.at(80, w);
  const invalid = backM !== undefined && !Number.isFinite(backM);
  const home = make().at(80, w);
  expect(direct.skipped).toHaveLength(invalid ? 1 : 0);
  expect(expected.head.p[2] - home.head.p[2]).toBeCloseTo(action === "recline" && backM === undefined ? 0.45 : 0, 7);
  if (invalid) expect(expected).toEqual(home);
  if (!invalid && action === "gaze") expect(expected.head.q).not.toEqual(home.head.q);
  expect(actual.head).toEqual(expected.head);
  expect(actual).toEqual(expected);
  expect(restored.skipped).toEqual(direct.skipped);
});

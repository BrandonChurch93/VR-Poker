import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { standInUnitsOf, type ManInfo } from "../src/capture/meninfo";
// @ts-expect-error tools/clip.mjs is plain ESM without a .d.ts file
import { mergeStandInUnits } from "../tools/clip.mjs";

const UNITS = Object.keys(config.units);

const builtMan = (): ManInfo => ({ drawn: "built", why: "loaded", set: "rough" });
const standInMan = (): ManInfo => ({ drawn: "stand-in", why: "files missed limit", set: null });

describe("clip record standIns (B1333 (4)) and drawnAlone measurement (B1337 (4))", () => {
  it("returns an empty list when all 7 units are built on the game scene", () => {
    const first = standInUnitsOf({
      units: UNITS,
      hasGameScene: true,
      stageStandIns: UNITS,
      men: { Sal: builtMan(), Vince: builtMan(), Donnie: builtMan() },
      standInSystems: ["moves"],
    });
    const last = standInUnitsOf({
      units: UNITS,
      hasGameScene: true,
      stageStandIns: UNITS,
      men: { Sal: builtMan(), Vince: builtMan(), Donnie: builtMan() },
      standInSystems: [],
    });
    expect(first).toEqual([]);
    expect(last).toEqual([]);
    expect(mergeStandInUnits(first, last, UNITS)).toEqual([]);
  });

  it("names only units drawn as stand-ins at the clip's first or last frame", () => {
    const first = standInUnitsOf({
      units: UNITS,
      hasGameScene: true,
      men: { Sal: builtMan(), Vince: standInMan(), Donnie: builtMan() },
      standInSystems: [],
    });
    const last = standInUnitsOf({
      units: UNITS,
      hasGameScene: true,
      men: { Sal: builtMan(), Vince: builtMan(), Donnie: standInMan() },
      standInSystems: [],
    });
    expect(first).toEqual(["vince"]);
    expect(last).toEqual(["donnie"]);
    expect(mergeStandInUnits(first, last, UNITS)).toEqual(["vince", "donnie"]);
  });

  it("reports all 7 phase-0 units when no game scene is active", () => {
    const phase0 = standInUnitsOf({
      units: UNITS,
      hasGameScene: false,
      stageStandIns: UNITS,
      men: null,
      standInSystems: null,
    });
    expect(phase0).toEqual(UNITS);
    expect(phase0.length).toBe(7);
  });

  it("measures drawnAlone in tools/clip.mjs by re-drawing the first frame after the last frame (never hardcoded true)", () => {
    const src = readFileSync(resolve("tools/clip.mjs"), "utf8");
    expect(src).not.toMatch(/\bdrawnAlone:\s*true\b/);
    expect(src).toContain("drawnAloneMeasured");
    expect(src).toContain("recheckSha256 === firstFrameSha256");
    expect(src).toContain("state.standInsFirst");
    expect(src).toContain("state.standInsLast");
  });
});

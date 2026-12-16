// Verifies that src/main.ts wires `?camera=` directly from gameViews (src/capture/views.ts),
// so every documented fixed view works from URL query parameters without silent repair warnings.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { gameViewNames, gameViews } from "../src/capture/views";
import { readAddress, type Known } from "../src/core/address";

const known: Known = {
  modes: ["live", "autopilot", "capture", "probe", "face"],
  stubModes: [],
  tiers: ["rough", "preview", "film"],
  presets: ["night.first"],
  views: ["none", "standins", "normals", "linear"],
  cameras: ["eyes", ...gameViewNames()],
  lines: [],
  gags: [],
  defaults: {
    mode: "live",
    tier: "rough",
    preset: "night.first",
    view: "none",
    camera: "eyes",
    seed: 1987,
    width: 1280,
    height: 720,
    captions: true,
  },
};

describe("src/main.ts ?camera= sync with gameViews", () => {
  it("src/main.ts derives cameras from gameViewNames() instead of a stale hardcoded list", () => {
    const source = readFileSync(resolve("src/main.ts"), "utf8");
    expect(source).toContain('import { gameViewNames } from "./capture/views"');
    expect(source).toContain('cameras: ["eyes", ...gameViewNames()]');
  });

  it("readAddress accepts eyes and every registered view in gameViews with no repair notes", () => {
    for (const cam of ["eyes", ...Object.keys(gameViews)]) {
      const addr = readAddress(`?camera=${encodeURIComponent(cam)}`, known);
      expect(addr.camera).toBe(cam);
      expect(addr.notes).toEqual([]);
    }
  });
});

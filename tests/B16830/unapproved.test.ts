// Use the actual production register, without the other suite's test-only approval.
import { afterEach, expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { forgetActFiles, giveActFile } from "../../src/faces/acts";
import { faceAt } from "../../src/faces/face";
import { gestureMouth } from "../../src/faces/gesture-pulse";
import { readPerformance } from "../../src/faces/performance";
import { gestureAliases } from "../../src/sound/gesture-approval";

afterEach(forgetActFiles);

it("a staged but unapproved cut never changes a single field of the silent 73-frame act", () => {
  const id = "F1.43", name = id + "." + "a".repeat(64);
  expect(gestureAliases().get(id)).not.toBe(name);
  const row = { v: 1, id, kind: "sound", man: "Donnie", silent: true, frames: 73, hz: 60, seconds: 1.2,
    timing: { from: "silent" }, curves: { browDownLeft: 125, mouthPucker: 40 } };
  const canonical = readPerformance(row)!;
  giveActFile(canonical);
  const staged = readPerformance({ ...row, silent: false, id: name, timing: { from: "pulses" },
    curves: { jawOpen: 245 } })!;
  const lines = { get: vi.fn((key: string) => key === id ? canonical : key === name ? staged : null) };
  for (const mode of ["live", "capture"] as const) {
    const w = emptyWorld(config, 16830, mode);
    w.men.Donnie.witness = { id, since: 400 };
    for (w.tick = 400; w.tick <= 472; w.tick++) {
      const base = faceAt({ man: "Donnie", world: w, tick: w.tick, config });
      expect(gestureMouth(w, w.tick, base, config, lines)).toBe(base);
    }
  }
  expect(lines.get).not.toHaveBeenCalledWith(name);
});

// As in capture.review-memory: hold scene construction and stub GPU objects.
// Keep the stage, session input selection, mouse, hands, and engine real.
import { afterEach, expect, it, vi } from "vitest";
import { PerspectiveCamera } from "three";
import { createStage } from "../../src/capture/api";
import * as worldtake from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Inputs } from "../../src/core/world";

vi.mock("three", async original => ({
  ...await original<typeof import("three")>(),
  WebGLRenderer: class {
    debug = {};
    shadowMap = {};
    info = {};
    setSize() {}
    setPixelRatio() {}
    setOpaqueSort() {}
  },
}));
vi.mock("../../src/core/sampler", () => ({ Sampler: class {} }));
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const open = (view = "eyes") => {
  vi.stubGlobal("window", new EventTarget());
  const start = vi.spyOn(worldtake, "startNight");
  const api = createStage({
    mode: "live", tier: "rough", seed: 1987, preset: "night.later", presetNamed: true,
    width: 640, height: 480, view, diagnostic: "none", captions: true,
    beforeBuild: () => new Promise(() => {}),
    canvas: Object.assign(new EventTarget(), { getContext: () => ({}) }) as unknown as HTMLCanvasElement,
  });
  const engine = (start.mock.results[0].value as worldtake.StartedNight).engine;
  const read = () => {
    engine.step(1);
    return engine.lastInputs!;
  };
  return { api, engine, read };
};
const absent = (s: Inputs) => {
  expect(s).not.toHaveProperty("desktopFovYDegrees");
  expect(s).not.toHaveProperty("desktopFovXDegrees");
};

it("live eyes follow both resize directions immediately, without resetting the night", () => {
  const { api, read } = open();
  const measured: number[] = [];
  for (const [w, h] of [[640, 480], [420, 900], [1900, 610], [420, 900]]) {
    expect(api.setFormat(w, h)).toEqual({ width: w, height: h });
    const s = read();
    const camera = new PerspectiveCamera(config.formats.seatFovDegrees, w / h);
    const x = Math.atan(1 / camera.projectionMatrix.elements[0]) * 360 / Math.PI;
    expect(s.desktopFovXDegrees).toBeCloseTo(x, 10);
    expect(s.desktopFovYDegrees).toBe(camera.fov);
    measured.push(s.desktopFovXDegrees!);
  }
  console.log("desktop fields", measured);
  expect(measured[1]).toBeLessThan(measured[0]);
  expect(measured[2]).toBeGreaterThan(measured[0]);
  expect(measured[3]).toBe(measured[1]);
  api.setCamera([0, 1, 1], [0, 1, 0], config.formats.seatFovDegrees);
  absent(read());
  api.setCamera(null);
  expect(read().desktopFovXDegrees).toBe(measured[1]);
});

it.each(["room.v1", "not-a-camera"])("no desktop edges for named or fallback view %s", view => {
  const { api, read } = open(view);
  absent(read());
  api.setFormat(400, 990);
  absent(read());
});

it("a live farewell drops both fields even though it keeps the last pose", () => {
  const { engine, api, read } = open();
  // Advance the engine, not api.step: the latter deliberately disables live fades.
  engine.step(300);
  api.press("watch.leave");
  for (let i = 0; i < 6000 && !engine.world.game.over; i++) engine.step(1);
  expect(engine.world.game.over).toBe(true);
  const prior = engine.lastInputs!;
  expect(prior.desktopFovXDegrees).toBeGreaterThan(0);
  const held = read();
  expect(held.head).toEqual(prior.head);
  expect(held.presses).toEqual([]);
  absent(held);
  absent(read());
});

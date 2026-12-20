// Real createStage canvas listeners, headset session, engine.follow and input
// adapters. Synthetic XR poses and submission counts; no GPU or device proof.
import { afterEach, expect, it, vi } from "vitest";
import { createStage } from "../../src/capture/api";
import * as headset from "../../src/capture/headset";
import * as nights from "../../src/capture/worldtake";
import { clockNumbers } from "../../src/core/config";
import { pair } from "../stereo-view-b14950/viewer";

let callback: (ms: number, frame: unknown) => void;
let active: unknown;
vi.mock("three", async importOriginal => ({
  ...await importOriginal<typeof import("three")>(),
  WebGLRenderer: class {
    debug = {};
    shadowMap = {};
    info = {
      memory: {}, render: { calls: 0 },
      reset: () => { this.info.render.calls = 0; },
    };
    private space = Object.assign(new EventTarget(), { getOffsetReferenceSpace: () => new EventTarget() });
    xr = {
      enabled: false, isPresenting: false,
      setReferenceSpaceType() {},
      setSession: async () => { this.xr.isPresenting = true; },
      getReferenceSpace: () => this.space,
      setReferenceSpace: (s: typeof this.space) => { this.space = s; },
      getFrame: () => active,
    };
    setSize() {}
    setPixelRatio() {}
    setOpaqueSort() {}
    getContext() { return { isContextLost: () => false }; }
    setAnimationLoop(loop: typeof callback) { callback = loop; }
    render() { this.info.render.calls++; }
  },
}));
vi.mock("../../src/core/sampler", () => ({ Sampler: class { releaseTargets() {} } }));
vi.mock("../../src/capture/gamescene", () => ({
  buildGameScene: async () => ({ aim() {}, draw() {}, paint: () => () => {} }),
}));
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("loss and restoration between XR callbacks invalidate both edges before a new pair can reach TABLE", async () => {
  vi.stubGlobal("window", new EventTarget());
  vi.stubGlobal("document", new EventTarget());
  vi.stubGlobal("XRRigidTransform", class {
    constructor(readonly position: unknown, readonly orientation: unknown) {}
  });
  const canvas = Object.assign(new EventTarget(), { getContext: () => ({}) });
  const device = Object.assign(new EventTarget(), { visibilityState: "visible", inputSources: [] });
  const start = vi.spyOn(nights, "startNight");
  const open = vi.spyOn(headset, "startHeadsetSession");
  const api = createStage({
    mode: "live", tier: "rough", seed: 1987, preset: "night.later", presetNamed: true,
    width: 640, height: 480, view: "eyes", diagnostic: "none", captions: true,
    canvas: canvas as unknown as HTMLCanvasElement, compileAhead: false,
    holdTimers: { set: () => 1, clear() {} },
  });
  await api.ready;
  await api.headset.start({ requestSession: async () => device });
  api.sit();
  const { engine } = start.mock.results[0].value as nights.StartedNight;
  const session: headset.HeadsetSession = await open.mock.results[0].value;
  let ms = 0;
  const next = (x: number) => {
    active = { session: device, getViewerPose: () => pair(x) };
    try { callback(ms, active); } finally { active = null; }
    ms += 1000 / clockNumbers().tickHz;
    return engine.lastInputs?.stereoView;
  };
  next(0); // place room; no step
  expect(next(.1)).toBeNull(); // first submitted picture
  const before = next(.2);
  expect(before?.head.p[0]).toBe(.2);
  expect(before?.previous.head.p[0]).toBe(.1);
  const tick = engine.world.tick;
  const discard = vi.spyOn(session, "discardView");
  const loss = new Event("webglcontextlost", { cancelable: true });
  canvas.dispatchEvent(loss);
  expect(loss.defaultPrevented).toBe(true);
  expect(api.contextHold.state().lost).toBe(true);
  const onLoss = discard.mock.calls.length;
  // The emulator pump can deliver no callback at all during a short loss.
  canvas.dispatchEvent(new Event("webglcontextrestored"));
  const onRestore = discard.mock.calls.length - onLoss;
  expect(api.contextHold.state().lost).toBe(false);
  expect(engine.world.tick).toBe(tick);
  const resumed = next(.3);
  expect(engine.world.tick).toBe(tick + 1);
  const fresh = next(.4);
  const result = { onLoss, onRestore, resumedNull: resumed === null, freshPair:
    fresh?.previous.head.p[0] === .3 && fresh.head.p[0] === .4 && fresh.tick === tick + 1 };
  console.log("B14967 synthetic transitions", JSON.stringify(result));
  expect(result).toEqual({ onLoss: 1, onRestore: 1, resumedNull: true, freshPair: true });
});

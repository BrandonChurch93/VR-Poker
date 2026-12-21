import { afterEach, expect, it, vi } from "vitest";
import { createStage, defaultGamePreset, modeNames, stubModeNames, tierNames } from "../../src/capture/api";
import { readAddress } from "../../src/core/address";
import type { World } from "../../src/core/world";
import { summarise } from "../../src/ui/page/meter";

// Real stage, night, inputs, gate, meter and context events. No GL or real time.
const driver = vi.hoisted(() => ({
  pump: (_ms: number) => { throw Error("no animation loop"); },
  render: vi.fn(), skippedSound: vi.fn(),
}));
vi.mock("three", async original => ({
  ...await original<typeof import("three")>(),
  WebGLRenderer: class {
    debug = {};
    shadowMap = {};
    info = { reset() {}, render: { calls: 1 }, memory: {} };
    constructor(private options: { context: WebGL2RenderingContext }) {}
    getContext() { return this.options.context; }
    setAnimationLoop(loop: typeof driver.pump) { driver.pump = loop; }
    setSize() {}
    setPixelRatio() {}
    setOpaqueSort() {}
  },
}));
vi.mock("../../src/core/sampler", () => ({ Sampler: class {
  setSize() {}
  compileAsync() {}
  compileRest() {}
  render() { driver.render(); }
} }));
vi.mock("../../src/capture/gamescene", async () => {
  const { Scene, PerspectiveCamera } = await import("three");
  return { buildGameScene: () => ({
    scene: new Scene(), camera: new PerspectiveCamera(), aim() {}, draw() {}, paint: () => () => {},
  }) };
});
vi.mock("../../src/capture/fencedsound", async original => {
  const { syncFencedSound } = await original<typeof import("../../src/capture/fencedsound")>();
  return { syncFencedSound(...args: Parameters<typeof syncFencedSound>) {
    driver.skippedSound(args[0].world.tick, args[1]);
    return syncFencedSound(...args);
  } };
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

for (const query of ["", "?stats=1", "?mode=probe", "?mode=probe&stats=1"]) {
  it.each([false, true])((query || "plain") + " seated slow draws, syncLiveFrames=%s", async sync => {
    let ms = 0;
    vi.spyOn(performance, "now").mockImplementation(() => ms);
    vi.stubGlobal("document", Object.assign(new EventTarget(), { hidden: false }));
    vi.stubGlobal("window", new EventTarget());
    const address = readAddress(query, {
      modes: modeNames, stubModes: stubModeNames, tiers: tierNames, presets: [defaultGamePreset],
      views: ["none"], cameras: ["eyes"], lines: [], gags: [],
      defaults: { mode: "live", tier: "rough", preset: defaultGamePreset, seed: 6,
        width: 1280, height: 720, view: "none", camera: "eyes", captions: true },
    });
    let held = false;
    const gl = {
      SYNC_STATUS: 11, SIGNALED: 12, UNSIGNALED: 13,
      isContextLost: () => false, readPixels: vi.fn(), flush: vi.fn(),
      fenceSync: vi.fn(() => ({})), deleteSync: vi.fn(),
      getSyncParameter: vi.fn((_fence: unknown, parameter: number) => {
        expect(parameter).toBe(11);
        return held ? 13 : 12;
      }),
    };
    const canvas = Object.assign(new EventTarget(), { getContext: () => gl }) as unknown as HTMLCanvasElement;
    const stamps: number[] = [];
    const api = createStage({
      ...address, seed: 6, view: address.camera, diagnostic: address.view, canvas,
      continuousIdle: address.stats || address.mode === "probe", syncLiveFrames: sync,
      onDrawn: (_, stamp) => stamps.push(stamp), holdTimers: { set: () => 1, clear() {} },
    });
    await api.ready;
    const world = () => api.state() as World;
    const pump = (dt: number) => { ms += dt; driver.pump(ms); };
    const lobby = query ? 2 : 1;
    pump(17); pump(17);
    expect([world().tick, stamps.length, driver.render.mock.calls.length]).toEqual([0, lobby, lobby]);
    expect(api.sit()).toBe(0);
    pump(17);
    expect([world().tick, stamps.length, gl.fenceSync.mock.calls.length]).toEqual([1, lobby + 1, 0]);
    // First fast submission, then a 180 ms gap: arm the real 8-draw rolling gate.
    pump(180);
    const armed = gl.fenceSync.mock.calls.length;
    const start = world().tick;
    expect(start).toBe(5);
    held = true;
    expect(api.press("watch.help")).toBe(1);
    pump(17);
    expect(world().hands.presses).toContain("watch.help");
    pump(17);
    expect(world().hands.presses).not.toContain("watch.help");
    expect(world().tick).toBe(start + 2);
    const heldDraws = driver.render.mock.calls.length - lobby - 2;
    held = false;
    pump(17);
    const seat = stamps.slice(lobby);
    const trace = {
      armed, heldDraws, polls: gl.getSyncParameter.mock.results.map(r => r.value),
      releases: gl.deleteSync.mock.calls.length, flushes: gl.flush.mock.calls.length,
      sound: driver.skippedSound.mock.calls.slice(), seat, intervals: summarise(seat)?.frames,
    };
    expect(world().tick).toBe(8);
    expect(stamps.length).toBe(driver.render.mock.calls.length);
    // Lose the context with a fresh fence outstanding; it must never be polled after restore.
    const beforeLoss = [stamps.length, gl.getSyncParameter.mock.calls.length];
    canvas.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
    held = true;
    pump(80);
    expect(api.press("watch.help")).toBe(0);
    expect(world().tick).toBe(8);
    expect([stamps.length, gl.getSyncParameter.mock.calls.length]).toEqual(beforeLoss);
    canvas.dispatchEvent(new Event("webglcontextrestored"));
    pump(17);
    expect([world().tick, stamps.length, gl.getSyncParameter.mock.calls.length])
      .toEqual([8, beforeLoss[0] + 1, beforeLoss[1]]);
    const afterRestore = gl.fenceSync.mock.calls.length;
    pump(180);
    const rearmed = gl.fenceSync.mock.calls.length - afterRestore;
    pump(17);
    const resumed = stamps.length - beforeLoss[0];
    expect(world().tick).toBe(13);
    api.stand();
    const beforeLobby = stamps.length;
    pump(17); pump(17);
    expect([world().tick, stamps.length - beforeLobby]).toEqual([13, lobby]);
    expect(api.sit()).toBe(13);
    held = false;
    pump(17);
    expect(world().tick).toBeGreaterThan(13);
    expect(stamps.length).toBe(beforeLobby + lobby + 1);
    expect(gl.readPixels.mock.calls.length).toBe(sync ? stamps.length : 0);
    console.log(JSON.stringify({ query, sync, lobby, trace, rearmed, resumed }));
    expect({ trace, rearmed, resumed }).toEqual(sync ? {
      trace: { armed: 0, heldDraws: 2, polls: [], releases: 0, flushes: 0, sound: [],
        seat: [51, 231, 248, 265, 282], intervals: 4 }, rearmed: 0, resumed: 3,
    } : {
      trace: { armed: 1, heldDraws: 0, polls: [13, 13, 12], releases: 1, flushes: 2,
        sound: [[6, 1], [7, 1]], seat: [51, 231, 282], intervals: 2 }, rearmed: 1, resumed: 2,
    });
  });
}

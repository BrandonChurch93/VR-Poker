import { afterEach, expect, it, vi } from "vitest";
import { createStage, defaultGamePreset } from "../../src/capture/api";
import type { World } from "../../src/core/world";

// M45 desktop session: same time between valid pictures, with and without a
// callback during the outage. Run the actual loop, tick clock, game and gate.
const device = vi.hoisted(() => ({ callback: null as null | ((ms: number) => void), draws: 0 }));
vi.mock("three", async original => ({
  ...await original<typeof import("three")>(),
  WebGLRenderer: class {
    debug = {};
    shadowMap = {};
    info = { reset() {}, render: { calls: 1 }, memory: {} };
    constructor(private options: { context: WebGL2RenderingContext }) {}
    getContext() { return this.options.context; }
    setAnimationLoop(callback: typeof device.callback) { device.callback = callback; }
    setSize() {}
    setPixelRatio() {}
    setOpaqueSort() {}
  },
}));
vi.mock("../../src/core/sampler", () => ({ Sampler: class {
  setSize() {}
  compileAsync() {}
  compileRest() {}
  render() { device.draws++; }
} }));
vi.mock("../../src/capture/gamescene", async () => {
  const { Scene, PerspectiveCamera } = await import("three");
  return { buildGameScene: () => ({
    scene: new Scene(), camera: new PerspectiveCamera(), aim() {}, draw() {}, paint: () => () => {},
  }) };
});
afterEach(() => {
  device.callback = null;
  device.draws = 0;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it.each(["no loss", "callback during loss", "between callbacks"])("%s: desktop context and outstanding fence", async scenario => {
  const outage = scenario !== "no loss";
  let ms = 0, lost = false, generation = 0, held = false;
  vi.spyOn(performance, "now").mockImplementation(() => ms);
  vi.stubGlobal("document", Object.assign(new EventTarget(), { hidden: false }));
  vi.stubGlobal("window", new EventTarget());
  type Fence = { id: number; generation: number };
  const fences: Fence[] = [], polls: number[] = [], releases: number[] = [], stamps: number[] = [];
  const gl = {
    SYNC_STATUS: 11, SIGNALED: 12, UNSIGNALED: 13, SYNC_GPU_COMMANDS_COMPLETE: 14,
    isContextLost: () => lost, flush: vi.fn(), readPixels: vi.fn(),
    fenceSync(condition: number, flags: number) {
      expect([condition, flags, lost]).toEqual([14, 0, false]);
      const fence = { id: fences.length + 1, generation };
      fences.push(fence);
      return fence;
    },
    getSyncParameter(fence: Fence, parameter: number) {
      expect(parameter).toBe(11);
      polls.push(fence.id);
      // Record even a stale access. Do not turn an invalid handle into a
      // held frame: the resumed clock check must stand on its own.
      if (fence.generation !== generation) return null;
      return held ? 13 : 12;
    },
    deleteSync(fence: Fence) { releases.push(fence.id); },
  };
  const canvas = Object.assign(new EventTarget(), { getContext: () => gl }) as unknown as HTMLCanvasElement;
  const api = createStage({
    mode: "live", seed: 6, preset: defaultGamePreset, tier: "rough", captions: true,
    width: 1280, height: 720, view: "eyes", diagnostic: "none", canvas,
    onDrawn: (_, stamp) => stamps.push(stamp), holdTimers: { set: () => 1, clear() {} },
  });
  await api.ready;
  const world = () => api.state() as World;
  const pump = (time: number) => { ms = time; device.callback!(time); };
  pump(17);
  expect(api.sit()).toBe(0);
  pump(34);
  pump(214);
  expect([world().tick, device.draws, fences, polls]).toEqual([5, 3, [{ id: 1, generation: 0 }], []]);
  if (outage) {
    lost = true;
    const loss = new Event("webglcontextlost", { cancelable: true });
    canvas.dispatchEvent(loss);
    expect(loss.defaultPrevented).toBe(true);
    expect(api.contextHold.state()).toMatchObject({ lost: true, waiting: true, losses: 1 });
    if (scenario === "callback during loss") pump(274);
    expect(api.press("watch.help")).toBe(0);
    expect([world().tick, device.draws, polls, releases]).toEqual([5, 3, [], []]);
    ms = 334;
    generation++;
    lost = false;
    canvas.dispatchEvent(new Event("webglcontextrestored"));
    expect(api.contextHold.state()).toMatchObject({ lost: false, waiting: false, restores: 1, ends: 0 });
  }
  pump(334);
  const first = { tick: world().tick, fences: fences.length, polls: [...polls], releases: [...releases] };
  expect([device.draws, stamps.at(-1)]).toEqual([4, 334]);
  expect(api.press("watch.help")).toBe(1);
  pump(351);
  expect(world().tick).toBe(first.tick + 1);
  expect(world().hands.presses).toContain("watch.help");
  pump(531);
  expect(world().hands.presses).not.toContain("watch.help");
  const fresh = fences.at(-1)!;
  expect(fresh.id).toBeGreaterThan(1);
  expect(fresh.generation).toBe(generation);
  held = true;
  pump(548);
  expect([polls.at(-1), device.draws, world().tick]).toEqual([fresh.id, 6, first.tick + 6]);
  held = false;
  pump(565);
  expect([polls.at(-1), releases.at(-1), device.draws, world().tick]).toEqual([fresh.id, fresh.id, 7, first.tick + 7]);
  expect(stamps).toEqual([17, 34, 214, 334, 351, 531, 565]);
  expect(gl.flush.mock.calls.length).toBe(fences.length);
  expect(gl.readPixels).not.toHaveBeenCalled();
  console.log(JSON.stringify({ scenario, first, fences, polls, releases, stamps, finalTick: world().tick }));
  expect(first).toEqual(outage
    ? { tick: 5, fences: 1, polls: [], releases: [] }
    : { tick: 9, fences: 2, polls: [1], releases: [1] });
  if (outage) {
    expect(polls).not.toContain(1);
    expect(releases).not.toContain(1);
  }
});

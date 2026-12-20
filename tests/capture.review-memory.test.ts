import { afterEach, expect, it, vi } from "vitest";
import { createStage, defaultGamePreset, modeNames, stubModeNames, tierNames } from "../src/capture/api";
import { readAddress } from "../src/core/address";
import { STORAGE_KEY, type Store } from "../src/core/storage";
import type { World } from "../src/core/world";
import { writeMemory } from "../src/talk";

// Run the stage's real inputs, clock and pagehide listener. Never build a scene or draw a frame.
vi.mock("three", async importOriginal => ({
  ...await importOriginal<typeof import("three")>(),
  WebGLRenderer: class {
    debug = {};
    shadowMap = {};
    info = {};
    setSize() {}
    setPixelRatio() {}
    setOpaqueSort() {}
  },
}));
vi.mock("../src/core/sampler", () => ({ Sampler: class {} }));
afterEach(() => vi.unstubAllGlobals());

const original = writeMemory({ nightsPlayed: 17, lastNightBust: true, heard: ["fictional.story"] });
const open = (query: string) => {
  const page = new EventTarget();
  let saved = original;
  const store: Store = {
    getItem: vi.fn((key: string) => key === STORAGE_KEY ? saved : null),
    setItem: vi.fn((key: string, text: string) => {
      expect(key).toBe(STORAGE_KEY);
      saved = text;
    }),
  };
  vi.stubGlobal("window", page);
  vi.stubGlobal("localStorage", store);
  const address = readAddress(query, {
    modes: modeNames, stubModes: stubModeNames, tiers: tierNames,
    presets: [defaultGamePreset, "night.later"], views: ["none"], cameras: ["eyes"], lines: [], gags: [],
    defaults: { mode: "live", tier: "rough", preset: defaultGamePreset, seed: 1987, width: 640, height: 360, view: "none", camera: "eyes", captions: true },
  });
  const stage = (parsed: typeof address) => createStage({
    ...parsed, seed: parsed.seed ?? 1987, diagnostic: "none", beforeBuild: () => new Promise(() => {}),
    canvas: Object.assign(new EventTarget(), { getContext: () => ({}) }) as unknown as HTMLCanvasElement,
  });
  const api = stage(address);
  const refresh = () => {
    vi.stubGlobal("window", new EventTarget());
    return stage(address).state() as World;
  };
  const state = () => api.state() as World;
  const leave = (hide: boolean) => {
    api.step(300);
    api.press("watch.leave");
    for (let i = 0; i < 3000 && !state().game.view?.nightOver; i++) api.step();
    expect(state().game.view?.nightOver).toBe(true);
    expect(state().game.over).toBe(false);
    if (hide) page.dispatchEvent(new Event("pagehide"));
    const writesAtFarewell = vi.mocked(store.setItem).mock.calls.length;
    for (let i = 0; i < 3000 && !state().game.over; i++) api.step();
    expect(state().game.over).toBe(true);
    api.stand();
    page.dispatchEvent(new Event("pagehide"));
    return writesAtFarewell;
  };
  const record = () => ({
    reads: vi.mocked(store.getItem).mock.calls.length, writes: vi.mocked(store.setItem).mock.calls.length,
    saved: JSON.parse(saved).nightsPlayed, unchanged: saved === original,
  });
  return { api, state, leave, record, refresh };
};

const untouched = { reads: 0, writes: 0, saved: 17, unchanged: true };
it.each([
  ["?preset=night.later", 3, true],
  ["?preset=night.first", 0, false],
  ["?preset=unknown", 0, true],
  ["?mode=probe&preset=night.later", 3, false],
  ["?mode=autopilot", 0, false],
] as const)("%s keeps review play out of the visitor's history", (query, nights, hide) => {
  const { api, state, leave, record } = open(query);
  const start = state().talk.memory.nightsPlayed;
  const writesAtFarewell = leave(hide);
  const end = state().talk.memory.nightsPlayed;
  if (query !== "?mode=autopilot") expect(api.again()).toBe(true);
  api.reset(99);
  const result = { start, end, writesAtFarewell, reset: state().talk.memory.nightsPlayed, ...record() };
  console.log(query, JSON.stringify(result));
  expect(result).toEqual({ start: nights, end: nights + 1, writesAtFarewell: 0, reset: nights, ...untouched });
});

it("an explicit reset from live play selects a preset even for later seed-only resets", () => {
  const { api, state, leave, record, refresh } = open("");
  expect(state().talk.memory.nightsPlayed).toBe(17);
  api.reset(7, "night.later");
  const start = state().talk.memory.nightsPlayed;
  leave(true);
  expect(api.again()).toBe(true);
  const result = { start, again: state().talk.memory.nightsPlayed, ...record(), refreshed: refresh().talk.memory.nightsPlayed };
  console.log("live -> reset(night.later)", JSON.stringify(result));
  expect(result).toEqual({ start: 3, again: 3, ...untouched, reads: 1, refreshed: 17 });
});

it.each(["?seed=1987", "?tier=rough", "?mode=probe"])("%s keeps ordinary history across seats", query => {
  const { api, state, leave, record } = open(query);
  expect(state().talk.memory.nightsPlayed).toBe(17);
  const hide = query.startsWith("?seed");
  expect(leave(hide)).toBe(hide ? 1 : 0);
  expect(api.again()).toBe(true);
  expect(state().talk.memory.nightsPlayed).toBe(18);
  console.log(query, JSON.stringify(record()));
  expect(record()).toEqual({ reads: 2, writes: 1, saved: 18, unchanged: false });
});

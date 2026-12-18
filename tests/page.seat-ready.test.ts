import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getPackProgress, onPageShutdown, pageShutDown, resetPackCaches } from "../src/core/packs";
import { waitForSeat } from "../src/ui/page/seat-ready";

const gate = <T>() => {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
};
const ready = () => Promise.resolve();
const make = () => {
  const api = { state: vi.fn(() => ({ tick: 1, talk: { started: [{ what: "line", lineId: "E1.01" }] } })) };
  const opening = new AbortController();
  const stage = gate<typeof api>();
  const portraits = gate<void>();
  const sound = {
    stats: vi.fn(() => ({ loader: { files: 100, loaded: 12, onShelf: 5, buttonDone: false } })),
    buttonReady: vi.fn(ready),
    isLineLoaded: vi.fn((_id: string) => true),
    want: vi.fn(),
  };
  const wait = waitForSeat(stage.promise, opening, sound, ready, () => portraits.promise);
  return { api, stage, opening, portraits, sound, wait };
};

let events: Record<string, (e: { persisted: boolean }) => void>;
beforeEach(() => {
  resetPackCaches();
  vi.useFakeTimers();
  events = {};
  vi.stubGlobal("addEventListener", (name: string, fn: (e: { persisted: boolean }) => void) => {
    events[name] = fn;
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  resetPackCaches();
});

describe("the first live seat", () => {
  it("drops the progress timer if startup itself rejects, preserving the original error", async () => {
    const { stage, sound, wait } = make();
    const noGL = new Error("no-webgl2");
    stage.reject(noGL);
    await expect(wait).rejects.toBe(noGL);
    expect(sound.buttonReady).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("stops on a failed first draw even though a deferred gate can never open", async () => {
    const { api, stage, sound, opening, wait } = make();
    stage.resolve(api);
    await vi.advanceTimersByTimeAsync(300);
    expect(sound.stats).toHaveBeenCalledTimes(3);
    expect(getPackProgress().pct).toBeGreaterThan(0);
    const failed = new Error("first draw");
    opening.abort(failed);
    await expect(wait).rejects.toBe(failed);
    expect(api.state).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("keeps a deferred load failure a failure and clears the progress timer", async () => {
    const { api, stage, portraits, wait } = make();
    stage.resolve(api);
    await vi.advanceTimersByTimeAsync(1);
    portraits.reject(new Error("portrait load"));
    await expect(wait).rejects.toThrow("portrait load");
    expect(api.state).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("leaving before startup ends the wait; the late stage cannot start other asks", async () => {
    const { stage, api, sound, wait } = make();
    events.pagehide!({ persisted: false });
    await expect(wait).rejects.toMatchObject({ name: "AbortError" });
    stage.resolve(api);
    await vi.advanceTimersByTimeAsync(5000);
    expect(sound.buttonReady).not.toHaveBeenCalled();
    expect(sound.stats).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("leaving while portraits are pending cannot kick off an opening line later", async () => {
    const { stage, api, portraits, sound, wait } = make();
    stage.resolve(api);
    await vi.advanceTimersByTimeAsync(100);
    expect(sound.buttonReady).toHaveBeenCalledOnce();
    events.pagehide!({ persisted: false });
    await expect(wait).rejects.toMatchObject({ name: "AbortError" });
    portraits.resolve();
    await vi.advanceTimersByTimeAsync(5000);
    expect(api.state).not.toHaveBeenCalled();
    expect(sound.want).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("leaving mid-decode removes both timers without another demand for the line", async () => {
    const { stage, api, portraits, sound, wait } = make();
    sound.isLineLoaded.mockReturnValue(false);
    stage.resolve(api);
    portraits.resolve();
    await vi.advanceTimersByTimeAsync(1);
    expect(sound.want).toHaveBeenCalledWith(["E1.01"]);
    expect(vi.getTimerCount()).toBe(2);
    events.pagehide!({ persisted: false });
    await expect(wait).rejects.toMatchObject({ name: "AbortError" });
    expect(vi.getTimerCount()).toBe(0);
    await vi.advanceTimersByTimeAsync(5000);
    expect(sound.want).toHaveBeenCalledOnce();
  });

  it("a cached page still waits for the portrait and the first line; completion unsubscribes", async () => {
    const { stage, api, portraits, opening, sound, wait } = make();
    sound.isLineLoaded.mockReturnValue(false);
    stage.resolve(api);
    events.pagehide!({ persisted: true });
    await vi.advanceTimersByTimeAsync(5000);
    expect(api.state).not.toHaveBeenCalled();
    events.pageshow!({ persisted: true });
    expect(pageShutDown()).toBe(false);
    portraits.resolve();
    await vi.advanceTimersByTimeAsync(1);
    expect(sound.want).toHaveBeenCalledOnce();
    sound.isLineLoaded.mockReturnValue(true);
    await vi.advanceTimersByTimeAsync(5);
    await expect(wait).resolves.toBeUndefined();
    expect(vi.getTimerCount()).toBe(0);
    events.pagehide!({ persisted: false });
    expect(opening.signal.aborted).toBe(false);
  });

  it("checks the next night's own line on a press, without restarting progress", async () => {
    const { stage, api, portraits, opening, sound, wait } = make();
    stage.resolve(api);
    portraits.resolve();
    await wait;
    api.state.mockReturnValue({ tick: 1, talk: { started: [{ what: "line", lineId: "F1.45" }] } });
    sound.isLineLoaded.mockReturnValue(false);
    const second = waitForSeat(stage.promise, opening, sound, ready, ready, "press");
    await vi.advanceTimersByTimeAsync(1);
    expect(sound.want).toHaveBeenCalledWith(["F1.45"]);
    expect(vi.getTimerCount()).toBe(1);
    events.pagehide!({ persisted: true });
    events.pageshow!({ persisted: true });
    sound.isLineLoaded.mockReturnValue(true);
    await vi.advanceTimersByTimeAsync(5);
    await second;
    expect(sound.stats).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it.each(["download", "decode"])("a permanent exit cancels even the next press during %s", async (during) => {
    const { stage, api, portraits, opening, sound, wait } = make();
    stage.resolve(api);
    portraits.resolve();
    await wait;
    const next = gate<void>();
    sound.isLineLoaded.mockReturnValue(false);
    const pressed = waitForSeat(stage.promise, opening, sound, ready, () => next.promise, "press");
    if (during === "decode") next.resolve();
    await vi.advanceTimersByTimeAsync(1);
    events.pagehide!({ persisted: false });
    await expect(pressed).rejects.toMatchObject({ name: "AbortError" });
    next.resolve();
    await vi.advanceTimersByTimeAsync(5000);
    expect(sound.want).toHaveBeenCalledTimes(during === "decode" ? 1 : 0);
    expect(sound.stats).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("drops cancelled and old listeners, calls current listeners once, and handles a late subscription", async () => {
    const retired = vi.fn();
    const current = vi.fn();
    const late = vi.fn();
    onPageShutdown(retired);
    resetPackCaches();
    const off = onPageShutdown(retired);
    off();
    onPageShutdown(current);
    events.pagehide!({ persisted: false });
    events.pagehide!({ persisted: false });
    onPageShutdown(late);
    expect(retired).not.toHaveBeenCalled();
    expect(current).toHaveBeenCalledOnce();
    expect(late).toHaveBeenCalledOnce();
    const { wait, sound } = make();
    await expect(wait).rejects.toMatchObject({ name: "AbortError" });
    expect(sound.stats).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});

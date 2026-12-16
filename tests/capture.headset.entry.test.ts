// The press, permission prompt and renderer can finish in different orders. These are
// browser-shaped fakes, not measurements on a headset. No timers or real-time waits.
import { describe, expect, it, vi } from "vitest";
import type * as THREE from "three";
import { reserveHeadset, startHeadsetSession } from "../src/capture/headset";
import { config } from "../src/core/config";

const gate = <T>() => {
  let finish!: (value: T) => void;
  const wait = new Promise<T>((resolve) => (finish = resolve));
  return { wait, finish };
};

const device = () => {
  const events = new EventTarget();
  const close = () => void events.dispatchEvent(new Event("end"));
  const end = vi.fn(async () => close());
  const session = Object.assign(events, { end, inputSources: [] });
  const requestSession = vi.fn(async (_mode: string, _init: unknown) => session);
  const bind = vi.fn(async (_session: unknown) => {});
  const xr = { enabled: false, setReferenceSpaceType: vi.fn(), setSession: bind, getReferenceSpace: vi.fn<() => unknown>(() => ({})) };
  const renderer = { xr } as unknown as THREE.WebGLRenderer;
  const onEnd = vi.fn();
  const press = () => reserveHeadset(() => ({ requestSession }));
  const start = (request = press()) => startHeadsetSession({ xr: request, renderer, config, onEnd });
  return { close, session, end, requestSession, bind, xr, onEnd, press, start };
};

describe("Sit down owns its headset request until the renderer takes it", () => {
  it("asks once in the press, keeps the granted session, then reports a real end exactly once", async () => {
    const d = device();
    const press = d.press();
    expect(d.requestSession.mock.calls).toEqual([["immersive-vr", { requiredFeatures: ["local-floor"], optionalFeatures: ["hand-tracking"] }]]);
    const active = await d.start(press);
    press.release();
    expect(d.requestSession).toHaveBeenCalledTimes(1);
    expect(d.bind).toHaveBeenCalledWith(d.session);
    expect(d.xr.setReferenceSpaceType).toHaveBeenCalledWith("local-floor");
    expect(active.ended()).toBe(false);
    expect(d.end).not.toHaveBeenCalled();
    await active.end();
    d.close();
    await active.end();
    expect(d.end).toHaveBeenCalledTimes(1);
    expect(d.onEnd).toHaveBeenCalledTimes(1);
    expect(active.ended()).toBe(true);
    expect(active.frame({})).toBe(false);
  });

  it.each(["getter", "throw", "reject", "missing"])("allows page play after a %s refusal, without touching the renderer", async (kind) => {
    const d = device();
    const press = reserveHeadset(() => {
      if (kind === "getter") throw new Error("blocked");
      if (kind === "missing") return undefined;
      return { requestSession: () => {
        if (kind === "throw") throw new Error("refused");
        return Promise.reject(new Error("declined"));
      } };
    });
    await expect(d.start(press)).rejects.toThrow();
    press.release();
    expect(d.bind).not.toHaveBeenCalled();
    expect(d.onEnd).not.toHaveBeenCalled();
  });

  it.each(["before", "after"])("returns a grant that arrives %s a failed room or sound start, even if release runs twice", async (when) => {
    const d = device();
    const grant = gate<typeof d.session>();
    const registered = gate<void>();
    const returned = gate<void>();
    const add = d.session.addEventListener.bind(d.session);
    d.session.addEventListener = (...args) => { add(...args); registered.finish(); };
    d.end.mockImplementation(async () => { returned.finish(); throw new Error("already gone"); });
    d.requestSession.mockReturnValue(grant.wait);
    const press = d.press();
    if (when === "before") {
      grant.finish(d.session);
      await registered.wait;
    }
    press.release();
    press.release();
    if (when === "after") grant.finish(d.session);
    await returned.wait;
    await expect(d.start(press)).rejects.toThrow(/unavailable/);
    expect(d.end).toHaveBeenCalledTimes(1);
    expect(d.bind).not.toHaveBeenCalled();
    expect(d.onEnd).not.toHaveBeenCalled();
  });

  it("does not bind or end twice when a device closes while opening lines load", async () => {
    const d = device();
    const registered = gate<void>();
    const add = d.session.addEventListener.bind(d.session);
    d.session.addEventListener = (...args) => { add(...args); registered.finish(); };
    const press = d.press();
    await registered.wait;
    d.close();
    await expect(d.start(press)).rejects.toThrow(/unavailable/);
    press.release();
    expect(d.bind).not.toHaveBeenCalled();
    expect(d.end).not.toHaveBeenCalled();
    expect(d.onEnd).not.toHaveBeenCalled();
  });

  it.each(["space type", "binding", "missing floor", "ended", "pending"])("restores flat play on %s setup failure, without stopping fallback sound", async (kind) => {
    const d = device();
    if (kind === "space type") d.xr.setReferenceSpaceType.mockImplementation(() => { throw new Error("bad space"); });
    if (kind === "binding") d.bind.mockRejectedValue(new Error("bind failed"));
    if (kind === "missing floor") d.xr.getReferenceSpace.mockReturnValue(null);
    if (kind === "ended" || kind === "pending") d.bind.mockImplementation(async () => {
      d.close();
      if (kind === "pending") await new Promise<void>(() => {});
    });
    const press = d.press();
    await expect(d.start(press)).rejects.toThrow();
    press.release();
    expect(d.xr.enabled).toBe(false);
    expect(d.end).toHaveBeenCalledTimes(kind === "ended" || kind === "pending" ? 0 : 1);
    d.close();
    expect(d.onEnd).not.toHaveBeenCalled();
  });
});

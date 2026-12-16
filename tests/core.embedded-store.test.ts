import { afterEach, describe, expect, it, vi } from "vitest";
import { browserStore } from "../src/core/storage";

describe("the embedded game leaves browser storage alone", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("never even reads the storage property, including when a browser would allow it", () => {
    vi.stubGlobal("__VR_POKER_EMBEDDED__", true);
    vi.stubGlobal("localStorage", null);
    const get = vi.fn(() => ({ getItem: () => null, setItem: () => {} }));
    Object.defineProperty(globalThis, "localStorage", { configurable: true, get });
    expect(browserStore()).toBeNull();
    expect(get).not.toHaveBeenCalled();
  });

  it("leaves the standalone game's device store available", () => {
    const store = { getItem: () => null, setItem: () => {} };
    vi.stubGlobal("__VR_POKER_EMBEDDED__", false);
    vi.stubGlobal("localStorage", store);
    expect(browserStore()).toBe(store);
  });
});

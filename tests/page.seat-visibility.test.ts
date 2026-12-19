import { afterEach, describe, expect, it, vi } from "vitest";
import { watchSeatVisibility } from "../src/ui/page/seat-visibility";

function tab(hidden = false) {
  const page = Object.assign(new EventTarget(), { hidden });
  const keys = new EventTarget();
  vi.stubGlobal("document", page);
  vi.stubGlobal("window", keys);
  return {
    change(hide: boolean) {
      page.hidden = hide;
      page.dispatchEvent(new Event("visibilitychange"));
    },
    press(type: string, trusted = true) {
      const event = new Event(type);
      if (trusted) Object.defineProperty(event, "isTrusted", { value: true });
      keys.dispatchEvent(event);
    },
  };
}

afterEach(() => vi.unstubAllGlobals());

describe("seated desktop visibility", () => {
  it("sees a tab hidden before sitting, but not blur, a headset or the lobby", () => {
    const t = tab(true);
    let desktop = true;
    const sync = vi.fn(async (_hidden: boolean) => true);
    const leave = watchSeatVisibility(() => desktop, sync);
    t.change(false);
    t.press("blur");
    t.press("keydown");
    desktop = false;
    t.change(true);
    t.change(false);
    leave();
    desktop = true;
    t.change(true);
    expect(sync.mock.calls).toEqual([[true], [false]]);
  });

  it.each(["pointerdown", "keydown"])("retries a refused return only on a visible trusted %s", async (type) => {
    const t = tab(true);
    const sync = vi.fn(async (_hidden: boolean) => true).mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    const leave = watchSeatVisibility(() => true, sync);
    t.change(false);
    await Promise.resolve();
    t.press(type, false);
    expect(sync.mock.calls).toEqual([[true], [false]]);
    t.press(type);
    t.press(type);
    await Promise.resolve();
    t.press(type);
    expect(sync.mock.calls).toEqual([[true], [false], [false]]);
    leave();
  });

  it("ignores a late refusal after a reversal or a new seat", async () => {
    const t = tab();
    let resolve!: (ok: boolean) => void;
    const late = new Promise<boolean>((done) => { resolve = done; });
    const sync = vi.fn(async (_hidden: boolean) => true).mockReturnValueOnce(late);
    const leave = watchSeatVisibility(() => true, sync);
    t.change(true);
    t.change(false);
    resolve(false);
    await late;
    t.press("pointerdown");
    expect(sync.mock.calls).toEqual([[false], [true], [false]]);
    leave();
    const stop = watchSeatVisibility(() => true, sync.mockResolvedValueOnce(false));
    stop();
    await Promise.resolve();
    t.press("keydown");
    expect(sync).toHaveBeenCalledTimes(4);
  });
});

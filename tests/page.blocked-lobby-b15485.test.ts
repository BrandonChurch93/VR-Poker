// B15485: the real lobby with the Page boundary and frame queue of page.test.ts.
// No browser, WebGL drawing, host request or actual headset. Exercise the normal
// end-of-night return, not just the policy classifier or an XR session ending.
import { afterEach, expect, it, vi } from "vitest";
import { copy } from "../src/copy";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

it.each([
  { visitor: "desktop", denied: true, xr: false, warning: "" },
  { visitor: "Quest", denied: false, xr: true, warning: "" },
  { visitor: "Quest", denied: true, xr: false, warning: copy.page.headsetNotHere },
])("returns focus and the correct lobby status for $visitor, denied=$denied", async ({ visitor, denied, xr, warning }) => {
  const ids = new Map<string, ElementStub>();
  let focused: ElementStub | null = null;
  class ElementStub extends EventTarget {
    dataset: Record<string, string> = {};
    textContent = "";
    hidden = false;
    disabled = false;
    setAttribute(name: string, value: string) {
      if (name === "id") ids.set(value, this);
      if (name === "hidden") this.hidden = true;
    }
    getAttribute() { return null; }
    append() {}
    prepend() {}
    replaceWith() {}
    focus() { focused = this; }
    blur() { focused = null; }
    getContext() { return { getExtension: () => null, getParameter: () => "stub" }; }
  }
  ids.set("stage", new ElementStub());
  const doc = {
    body: new ElementStub(),
    createElement: () => new ElementStub(),
    getElementById: (id: string) => ids.get(id) ?? null,
    featurePolicy: { allowsFeature: () => !denied },
  };
  const win = Object.assign(new EventTarget(), { document: doc, top: {} });
  if (!denied) win.top = win;
  const frames: FrameRequestCallback[] = [];
  vi.stubGlobal("window", win);
  vi.stubGlobal("document", doc);
  vi.stubGlobal("location", new URL("https://preview--p--framedtest.pplx.app/"));
  vi.stubGlobal("navigator", { userAgent: visitor });
  vi.stubGlobal("HTMLImageElement", ElementStub);
  vi.stubGlobal("fetch", async () => ({ ok: false }));
  vi.stubGlobal("matchMedia", () => Object.assign(new EventTarget(), { matches: false }));
  vi.stubGlobal("requestAnimationFrame", (fn: FrameRequestCallback) => frames.push(fn));
  const { buildPage } = await import("../src/ui/page/page");
  const page = buildPage();
  let fadeDone = false;
  const sitDown = vi.fn(async () => ({ seed: 1, nightNumber: 1 }));
  const standUp = vi.fn();
  page.attach({
    mode: "live", ready: Promise.resolve(), canHeadset: async () => visitor === "Quest",
    sitDown, standUp, readyForLobby: () => fadeDone, onSessionEnd: () => {},
    world: () => { throw new Error("A full Page must wait for the room fade"); },
  });
  await Promise.resolve();
  const sit = ids.get("sit")!;
  const say = ids.get("say")!;
  expect(page.state()).toBe("first");
  expect(say.textContent).toBe(warning);
  expect(doc.body.dataset.ownPage).toBe(denied ? "unavailable" : undefined);
  sit.dispatchEvent(new Event("click"));
  await Promise.resolve();
  expect(sitDown).toHaveBeenCalledWith({ headset: xr });
  expect(page.state()).toBe("seated");
  frames.shift()!(1);
  expect(standUp).not.toHaveBeenCalled();
  fadeDone = true;
  frames.shift()!(2);
  expect(standUp).toHaveBeenCalledTimes(1);
  expect(page.state()).toBe("first");
  expect(ids.get("panel")!.hidden).toBe(false);
  expect(sit.disabled).toBe(false);
  expect(focused).toBe(sit);
  expect(say.textContent).toBe([copy.page.over, warning].filter(Boolean).join(" "));
});

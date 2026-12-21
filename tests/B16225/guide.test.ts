// B16225: adapted from B15665; real lobby, synthetic Page and DOM. No browser, network, XR session or drawing.
import { afterEach, expect, it, vi } from "vitest";
import { copy } from "../../src/copy";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

interface Options {
  visitor?: string;
  frame?: "private" | "public";
  policy?: boolean;
  supported?: boolean;
  narrow?: boolean;
  probe?: boolean;
}

async function lobby(o: Options = {}) {
  const ids = new Map<string, ElementStub>();
  class ElementStub extends EventTarget {
    dataset: Record<string, string> = {};
    style = {};
    textContent = "";
    hidden = false;
    disabled = false;
    links: ElementStub[] = [];
    children: ElementStub[] = [];
    constructor(readonly tag: string) { super(); }
    setAttribute(name: string, value: string) {
      if (name === "id") ids.set(value, this);
      if (name === "hidden") this.hidden = true;
    }
    getAttribute() { return null; }
    append(...children: unknown[]) {
      for (const child of children) {
        if (typeof child === "string") this.textContent += child;
        if (child instanceof ElementStub) {
          this.children.push(child);
          this.links.push(...(child.tag === "a" ? [child] : child.links));
        }
      }
    }
    prepend() {}
    replaceWith() {}
    focus() {}
    blur() {}
    getContext() { return { getExtension: () => null, getParameter: () => "stub" }; }
  }
  ids.set("stage", new ElementStub("div"));
  const doc = {
    body: new ElementStub("body"),
    createElement: (tag: string) => new ElementStub(tag),
    getElementById: (id: string) => ids.get(id) ?? null,
    featurePolicy: o.policy === undefined ? undefined : { allowsFeature: () => o.policy },
  };
  const win = Object.assign(new EventTarget(), { document: doc, top: {} });
  if (!o.frame) win.top = win;
  const xr = new EventTarget();
  const nav = {
    userAgent: o.visitor ?? "Quest",
    xr,
  };
  vi.stubGlobal("window", win);
  vi.stubGlobal("addEventListener", win.addEventListener.bind(win));
  vi.stubGlobal("document", doc);
  const url = new URL(o.frame === "private" ? "https://fixture.pplx.app/" : "https://example.org/");
  if (o.probe) url.search = "?mode=probe";
  vi.stubGlobal("location", url);
  vi.stubGlobal("navigator", nav);
  vi.stubGlobal("HTMLImageElement", ElementStub);
  vi.stubGlobal("fetch", async () => ({ ok: false }));
  vi.stubGlobal("matchMedia", () => Object.assign(new EventTarget(), { matches: !!o.narrow }));
  vi.stubGlobal("requestAnimationFrame", () => 1);
  const { buildPage } = await import("../../src/ui/page/page");
  const page = buildPage();
  const start = vi.fn(async () => ({ seed: 1, nightNumber: 1 }));
  page.attach({
    mode: o.probe ? "probe" : "live", ready: Promise.resolve(),
    canHeadset: () => o.supported === undefined ? new Promise<boolean>(() => {}) : Promise.resolve(o.supported),
    sitDown: start, standUp: () => {}, readyForLobby: () => true, onSessionEnd: () => {},
    world: () => { throw new Error("No game in this fixture"); },
  });
  await new Promise<void>(resolve => setImmediate(resolve));
  return { get: (id: string) => ids.get(id)!, start };
}

const h = copy.howTo;
const denial = copy.page.headsetTrackingDenied;
const cases: [string, Options, string[], boolean][] = [
  ["top denied pending", { policy: false }, [denial], false],
  ["top denied despite support", { policy: false, visitor: "OculusBrowser", narrow: true, supported: true }, [denial], false],
  ["top allowed", { policy: true, supported: true }, [h.headset], true],
  ["policy unknown", {}, [h.headset], true],
  ["unsupported", { policy: true, supported: false }, [h.headset], false],
  ["desktop denied", { visitor: "desktop", policy: false }, [h.headset], false],
  ["desktop default", { visitor: "desktop" }, [h.headset], false],
  ["probe denied", { probe: true, policy: false }, [h.headset], false],
  ["private denied", { frame: "private", policy: false }, [h.headsetNotHere], false],
  ["public denied", { frame: "public", policy: false }, [h.headset, h.headsetFramed], false],
];

it.each(cases)("%s: guide and next press", async (_, options, expected, immersive) => {
  const { get, start } = await lobby(options);
  const words = get("how-to").children.map(child => child.textContent);
  expect(words).toContain(h.help);
  const from = words.indexOf(h.headsetTitle);
  expect(from).toBeGreaterThanOrEqual(0);
  expect(words.slice(from + 1, words.indexOf(h.mouseTitle))).toEqual(expected);
  if (!options.frame) {
    expect(get("how-own-page")).toBeUndefined();
    expect(get("panel").links).toHaveLength(0);
    expect(get("say").textContent === denial).toBe(expected[0] === denial);
  }
  if (!options.probe) {
    get("sit").dispatchEvent(new Event("click"));
    expect(start).toHaveBeenCalledExactlyOnceWith({ headset: immersive });
  }
});

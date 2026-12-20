import { afterEach, expect, it, vi } from "vitest";
import { readAddress, type Known } from "../src/core/address";
import { copy } from "../src/copy";
import { ui } from "../src/ui/tuning";

// Exercise the real boot -> mount -> meter path, without loading the game or drawing a frame.
vi.mock("../src/ui/system", () => ({ system: {} }));
const known: Known = {
  modes: ["live", "capture", "autopilot", "probe"], stubModes: ["face"], tiers: ["rough"],
  presets: ["night.first"], views: ["none"], cameras: ["eyes"], lines: [], gags: [],
  defaults: { mode: "live", tier: "rough", preset: "night.first", view: "none", camera: "eyes", seed: 1, width: 1280, height: 720, captions: true },
};
afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

const lobby = async (search: string) => {
  const outputs = new Set<ElementStub>();
  class ElementStub extends EventTarget {
    id = "";
    dataset = {};
    textContent = "";
    attrs = new Map<string, string>();
    setAttribute(key: string, value: string) {
      this.attrs.set(key, value);
      if (key === "id") this.id = value;
    }
    getAttribute(key: string) { return this.attrs.get(key) ?? null; }
    append(...children: (ElementStub | string)[]) {
      for (const child of children) {
        if (typeof child === "string") this.textContent += child;
        else if (child.id === "stats") outputs.add(child);
      }
    }
    prepend() {}
    replaceWith() {}
    remove() { outputs.delete(this); }
    getContext() { return null; }
  }
  vi.stubGlobal("window", new EventTarget());
  vi.stubGlobal("location", new URL("https://example.invalid/" + search));
  vi.stubGlobal("navigator", { userAgent: "" });
  vi.stubGlobal("HTMLImageElement", ElementStub);
  vi.stubGlobal("document", {
    body: new ElementStub(), createElement: () => new ElementStub(),
    getElementById: (id: string) => id === "stage" ? new ElementStub() : null,
  });
  vi.stubGlobal("fetch", async () => ({ ok: false }));
  vi.stubGlobal("matchMedia", () => Object.assign(new EventTarget(), { matches: false }));
  vi.stubGlobal("requestAnimationFrame", () => 0);
  const { buildPage } = await import("../src/ui/page/page");
  const { mountPage } = await import("../src/ui");
  const page = buildPage();
  const parsed = readAddress(search, known);
  const mount = (stats?: boolean) => mountPage({
    mode: parsed.mode, stats, ready: Promise.resolve(), canHeadset: async () => false,
    sitDown: async () => { throw Error("unexpected sit"); }, standUp() {}, onSessionEnd() {},
    world: () => { throw Error("unexpected world read"); },
  });
  return { parsed, page, mount, outputs };
};

it.each(["?stats", "?stats=", "?stats=true", "?stats=1", "?stats=on", "?stats=yes", "?stats=%20YES%20", "?mode=probe&stats=on"])(
  "parsed stats: one non-interactive readout for %s", async (search) => {
    const { parsed, mount, outputs } = await lobby(search);
    expect(parsed.stats).toBe(true);
    mount(parsed.stats);
    expect(outputs.size).toBe(1);
    const [meter] = outputs;
    expect(meter.textContent).toBe(copy.stats.waiting);
    expect(meter.getAttribute("aria-label")).toBe(copy.stats.name);
    expect(meter.getAttribute("tabindex")).toBeNull();
  },
);
it.each(["", "?stats=0", "?stats=false", "?stats=no", "?stats=OFF", "?stats=invalid", "?mode=probe", "?stats=0&stats=yes"])(
  "parsed stats: no readout for %s", async (search) => {
    const { parsed, mount, outputs } = await lobby(search);
    expect(parsed.stats).toBe(false);
    expect(parsed.notes.some((line) => line.includes("stats="))).toBe(search === "?stats=invalid");
    mount(parsed.stats);
    expect(outputs.size).toBe(0);
  },
);
it.each(["capture", "autopilot", "face"])("parsed stats: %s stays bare", async (mode) => {
  const { page, parsed, mount, outputs } = await lobby("?mode=" + mode + "&stats=1");
  mount(parsed.stats);
  expect(page.state()).toBe("bare");
  expect(outputs.size).toBe(0);
});
it("parsed stats: standalone boot survives direct mount; an explicit false overrides it", async () => {
  const { mount, outputs } = await lobby("?stats=1");
  expect(outputs.size).toBe(1);
  mount();
  expect(outputs.size).toBe(1);
  mount(false);
  expect(outputs.size).toBe(0);
});
it("parsed stats: a supplied true enables frame reporting independently of raw search", async () => {
  const { mount, page, outputs } = await lobby("?stats=0&tier=rough");
  mount(true);
  for (let i = 0; i < ui.stats.every * 2; i++) page.noteFrame(i * 12.5);
  expect([...outputs][0].textContent).toBe(copy.stats.line("12.5", "12.5", "80.0", "rough"));
});

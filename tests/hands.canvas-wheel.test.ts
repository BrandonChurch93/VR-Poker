// Wheel axes enter through the actual canvas listener. Only the page's loaders and
// renderer are substituted; the mouse, grip, active hand and money are simulated by the game.
import { expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import type { Page } from "../src/core/world";
import { handsBench } from "../src/hands/bench";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";

it("respects desktop wheel direction, cash height and browser-owned gestures", async () => {
  const bench = handsBench({ seed: 5 });
  const { world, table } = bench;
  table.setMoney(world, 8);
  const mouse = mouseHands(config, table.port);
  bench.engine.setSource(mouse);
  const routed: MouseEvent[] = [];
  let seated = false, page!: Page;
  const stage = {
    ready: Promise.resolve(), state: () => world, seated: () => seated,
    again: () => false, sit: () => { seated = true; world.ui.screen = "seated"; },
    headset: { state: () => ({ on: false }) },
    contextHold: { state: () => ({ lost: false }) },
    mouse(e: MouseEvent) { routed.push(e); mouse.push(world.tick, e); return true; },
  };
  const win = new EventTarget();
  const canvas = Object.assign(new EventTarget(), {
    style: {}, getBoundingClientRect: () => ({ left: 10, top: 20, width: 1280, height: 720 }),
  });
  const note = { style: { setProperty() {} }, textContent: "", hidden: false };
  const doc = Object.assign(new EventTarget(), {
    hidden: false, body: {}, activeElement: null as unknown,
    getElementById: (id: string) => id === "view" ? canvas : note,
    createElement: () => ({ getContext: () => ({ getExtension: () => null }) }),
  });
  vi.stubGlobal("document", doc);
  vi.stubGlobal("window", win);
  vi.stubGlobal("location", { search: "?seed=17" });
  const noop = () => {};
  vi.doMock("virtual:vr-poker-facts", () => ({ default: { files: [] } }));
  vi.doMock("../src/core/validate", () => ({ assertConfig: noop }));
  vi.doMock("../src/capture/api", () => ({
    modeNames: ["live"], tierNames: ["rough"], stubModeNames: [], diagnostics: ["none"],
    defaultGamePreset: "night.first", defaultPreset: "night.first",
    createStage: () => stage,
  }));
  vi.doMock("../src/ui", () => ({ mountPage: (p: Page) => { page = p; }, showFailedStart: noop, noteFrame: noop, showGameFrame: noop }));
  vi.doMock("../src/ui/faceview", () => ({ faceViewerLoader: () => null }));
  vi.doMock("../src/faces/store", () => ({ deferFaces: noop, beginDeferredFaces: noop }));
  vi.doMock("../src/ui/portraits-defer", () => ({ deferPortraits: noop, beginDeferredPortraits: noop }));
  vi.doMock("../src/world/baked", () => ({ preloadBakedPictures: noop }));
  vi.doMock("../src/core/prefetch", () => ({ prefetchGlbs: noop }));
  vi.doMock("../src/sound", () => ({ SOUND_IS_SHIPPED: false, NoSoundError: Error,
    sound: { sitDown: noop, standUp: noop, visibility: async () => true, beginLoading: noop } }));

  const id = "stack.You.1";
  const stack = () => table.port.shape(world, id)!;
  const run = (n: number) => { for (let i = 0; i < n; i++) bench.tick(); };
  let x = 0, y = -0.2;
  const send = (deltaX: number, deltaY: number, shiftKey = false, ctrlKey = false, metaKey = false) => {
    const before = routed.length;
    const e = Object.assign(new Event("wheel", { cancelable: true }), {
      clientX: 10 + (x + 1) * 640, clientY: 20 + (1 - y) * 360,
      deltaX, deltaY, shiftKey, ctrlKey, metaKey, deltaMode: 0,
    });
    canvas.dispatchEvent(e);
    return { blocked: e.defaultPrevented, events: routed.slice(before) };
  };
  const ignored = { blocked: false, events: [] };
  try {
    await import("../src/main");
    await page.ready;
    expect(send(-100, 0, true)).toEqual(ignored);
    expect(send(0, -300)).toEqual(ignored);
    await page.sitDown();
    // Same centred aim, settled grip and physical thresholds as hands.mouse.test.ts.
    for (let i = 1; i <= 24; i++) {
      const aim = mouse.screenOf(stack().p)!;
      const u = i / 24, ease = u * u * (3 - 2 * u);
      x = aim[0] * ease;
      y = -0.2 + (aim[1] + 0.2) * ease;
      mouse.push(world.tick, { type: "move", x, y });
      run(1);
    }
    run(15);
    mouse.push(world.tick, { type: "down" });
    run(1);
    for (let i = 0; i < 240 && world.hands[mouse.active()].holds !== id; i++) run(1);
    run(60);
    const side = mouse.active();
    expect(world.hands[side].holds).toBe(id);
    const pose = () => {
      const h = (mouse.save() as { s: Record<string, { turn: number; lift: number }> }).s[side];
      return [h.turn, h.lift];
    };
    expect(pose()).toEqual([0, 0]);
    const baseline = stack().p[1];
    for (const dy of [-300, 300]) {
      const result = send(0, dy);
      expect(result.blocked).toBe(true);
      expect(result.events.map(e => e.type)).toEqual(["wheel"]);
      expect(result.events[0]).toEqual({ type: "wheel", dy, shift: false });
      run(36);
      const height = stack().p[1] - baseline;
      console.log("CASH", dy, side, height, pose());
      if (dy < 0) expect(height).toBeGreaterThan(0.1);
      else expect(Math.abs(height)).toBeLessThan(0.01);
      expect(world.hands[side].holds).toBe(id);
    }
    const turns: number[] = [];
    for (const [dx, dy, wanted] of [[0, -100, 1], [0, 100, 0], [100, -100, 1], [-100, 100, 0],
      [-100, 0, 1], [100, 0, 0]]) {
      const result = send(dx, dy, true);
      run(1);
      turns.push(pose()[0]);
      expect.soft(result.blocked).toBe(true);
      expect.soft(result.events.map(e => e.type)).toEqual(["wheel"]);
      expect.soft(result.events[0], "Shift axes " + [dx, dy]).toEqual({ type: "wheel", dy: dy || dx, shift: true });
      expect.soft(pose(), "cash turn " + [dx, dy]).toEqual([wanted, 0]);
      expect(world.hands[side].holds).toBe(id);
    }
    console.log("TURNS vertical mixed horizontal", turns);
    const cases: [string, number, number, boolean, boolean?, boolean?][] = [
      ["ctrl", 0, -100, false, true], ["meta", 0, -100, true, false, true],
      ["plain horizontal", 100, 0, false], ["zero", 0, 0, false], ["Shift zero", 0, 0, true],
      ["bad Y", 100, NaN, true], ["bad X", Infinity, 0, true], ["plain infinity", 0, Infinity, false],
    ];
    for (const [name, ...args] of cases) {
      const before = pose();
      const result = send(...args);
      run(1);
      console.log("IGNORE", name, result.blocked, result.events.length, before, pose());
      expect.soft(result, name).toEqual(ignored);
      expect.soft(pose(), name + " unchanged hand").toEqual(before);
    }
    expect(world.hands[side].holds).toBe(id);
  } finally {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  }
}, 60000);

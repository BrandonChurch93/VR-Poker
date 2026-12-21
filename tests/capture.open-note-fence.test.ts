// B15607. Real main listeners, createStage loop, fence gate, live engine, table,
// prompt, formatting and sound slot. Only the renderer reports a held fence.
// No browser, pixels or audible output are claimed by this test.
import { expect, it, vi } from "vitest";
import type { Page, World } from "../src/core/world";
import type { Card } from "../src/game/events";
import { indexOf } from "../src/game/cards";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { system as soundSlot } from "../src/sound";
import * as words from "../src/capture/pagewords";

const device = vi.hoisted(() => ({
  loop: null as null | ((stamp: number) => void),
  now: 0, renders: 0, fences: 0, polls: 0, flushes: 0, releases: 0, held: true,
}));
const sync = {};
const gl = {
  SYNC_STATUS: 0x9114, UNSIGNALED: 0x9118, SIGNALED: 0x9119,
  SYNC_GPU_COMMANDS_COMPLETE: 0x9117,
  isContextLost: () => false,
  getExtension: () => null,
  fenceSync(condition: number, flags: number) {
    if (condition !== this.SYNC_GPU_COMMANDS_COMPLETE || flags !== 0) throw Error("unexpected fence");
    device.fences++;
    return sync;
  },
  getSyncParameter(fence: object, name: number) {
    if (fence !== sync || name !== this.SYNC_STATUS) throw Error("unexpected poll");
    device.polls++;
    return device.held ? this.UNSIGNALED : this.SIGNALED;
  },
  flush() { device.flushes++; },
  deleteSync(fence: object) {
    if (fence !== sync) throw Error("unexpected release");
    device.releases++;
  },
};
vi.mock("three", async original => ({
  ...await original<typeof import("three")>(),
  WebGLRenderer: class {
    shadowMap = {};
    debug = {};
    xr = { isPresenting: false };
    info = { reset() {}, memory: {}, render: { calls: 0 } };
    setSize() {}
    setPixelRatio() {}
    setOpaqueSort() {}
    getContext() { return gl; }
    setAnimationLoop(loop: typeof device.loop) { device.loop = loop; }
  },
}));
vi.mock("../src/core/sampler", () => ({
  Sampler: class {
    setSize() {}
    async compileAsync() {}
    compileRest() {}
    // Make the first sample slow enough to arm the real hysteresis gate.
    render() { device.now += 80; device.renders++; }
  },
}));
vi.mock("../src/capture/gamescene", async () => {
  const { Scene, PerspectiveCamera } = await import("three");
  return { buildGameScene: async () => ({
    scene: new Scene(), camera: new PerspectiveCamera(), views: {},
    aim() {}, draw() {}, paint: () => () => {}, standIns: () => [],
  }) };
});

it("keeps the open desktop note current on followed, unsignalled frames without revealing a replacement in flight", async () => {
  await readTheList();
  // Load the real stage and game systems before substituting the page's loaders.
  const { createStage } = await import("../src/capture/api");
  const lines = vi.spyOn(words, "tableLine");
  expect(typeof soundSlot.draw).toBe("function");
  const heard = vi.spyOn(soundSlot as Required<Pick<typeof soundSlot, "draw">>, "draw");
  const frame = vi.fn();
  let page!: Page, content = "", writes = 0;
  const note = {
    hidden: false, style: { setProperty() {} },
    get textContent() { return content; },
    set textContent(text: string) { writes++; content = text; },
  };
  const win = Object.assign(new EventTarget(), { setTimeout, clearTimeout });
  const canvas = Object.assign(new EventTarget(), { style: {}, getContext: () => gl });
  const doc = Object.assign(new EventTarget(), {
    body: {}, hidden: false, activeElement: canvas, querySelector: () => null,
    getElementById: (id: string) => id === "view" ? canvas : note,
    createElement: () => canvas,
  });
  vi.stubGlobal("document", doc);
  vi.stubGlobal("window", win);
  vi.stubGlobal("location", { search: "?seed=17" });
  const noop = () => {};
  vi.doMock("virtual:vr-poker-facts", () => ({ default: { files: [] } }));
  vi.doMock("../src/core/validate", () => ({ assertConfig: noop }));
  vi.doMock("../src/ui", () => ({ mountPage: (p: Page) => { page = p; }, noteFrame: frame, showGameFrame: noop, showFailedStart: noop }));
  vi.doMock("../src/ui/faceview", () => ({ faceViewerLoader: () => null }));
  vi.doMock("../src/faces/store", () => ({ deferFaces: noop, beginDeferredFaces: noop }));
  vi.doMock("../src/ui/portraits-defer", () => ({ deferPortraits: noop, beginDeferredPortraits: noop }));
  vi.doMock("../src/world/baked", () => ({ preloadBakedPictures: noop }));
  vi.doMock("../src/core/prefetch", () => ({ prefetchGlbs: noop }));
  vi.doMock("../src/sound", () => ({ SOUND_IS_SHIPPED: false, NoSoundError: Error,
    sound: { sitDown: noop, standUp: noop, visibility: async () => true, beginLoading: noop } }));
  const tap = (key: string) => {
    const code = key === "`" ? "Backquote" : key === "3" ? "Digit3" : "Key" + key.toUpperCase();
    for (const name of ["keydown", "keyup"])
      win.dispatchEvent(Object.assign(new Event(name, { cancelable: true }), { key, code }));
  };
  try {
    await import("../src/main");
    await page.ready;
    const api = (win as unknown as { vrPoker: ReturnType<typeof createStage> }).vrPoker;
    const w = api.state() as World;
    const loop = device.loop!;
    expect(typeof loop).toBe("function");
    let stamp = 100000;
    const picture = () => {
      const clock = vi.spyOn(performance, "now").mockImplementation(() => device.now);
      try { loop(stamp); } finally { clock.mockRestore(); }
    };
    const counts = () => [lines.mock.calls.length, writes, frame.mock.calls.length, device.renders, heard.mock.calls.length];
    const initial = w.tick;
    picture(); // frozen lobby, before the seat
    const idle = counts();
    loop(stamp);
    expect(counts()).toEqual(idle);
    expect([api.seated(), w.tick, device.fences]).toEqual([false, initial, 0]);
    await page.sitDown();
    expect(page.world()).toBe(w);
    picture();
    expect([api.seated(), device.fences, device.flushes, note.hidden]).toEqual([true, 1, 1, true]);
    const stepMs = 1000 / config.clock.tickHz;
    const advance = () => { stamp += stepMs; loop(stamp); };
    const hidden = counts();
    advance();
    expect([device.polls, w.tick - initial, heard.mock.calls.length - hidden[4]]).toEqual([1, 1, 1]);
    expect(counts().slice(0, 4)).toEqual(hidden.slice(0, 4));
    tap("`");
    expect(note.hidden).toBe(false);
    const open = counts();
    loop(stamp); // poll, no tick
    expect([device.polls, ...counts()]).toEqual([2, ...open]);
    doc.hidden = true;
    advance();
    expect([device.polls, w.tick, ...counts()]).toEqual([2, initial + 1, ...open]);
    doc.hidden = false;
    // Dropped origin after hidden: the first visible callback cannot catch up.
    advance();
    expect([device.polls, w.tick, ...counts()]).toEqual([3, initial + 1, ...open]);
    let followed = 0;
    const tick = () => {
      const before = w.tick, polls = device.polls;
      advance();
      if (w.tick !== before + 1 || device.polls !== polls + 1) throw Error("lost tick or poll at " + before);
      followed++;
    };
    const mine = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
    const until = (what: string) => {
      for (let n = 0; n < 7000 && !mine(what); n++) tick();
      expect(mine(what), "live prompt " + what).toBe(true);
    };
    until("ante");
    const ante = w.tick;
    expect.soft(content, "open note follows first decision").toContain("pot $30 | you $200 | You: ante");
    tap("a"); tick(); until("turn");
    const turn = w.tick;
    expect.soft(content, "payment and next decision without a picture").toContain("pot $40 | you $190 | 5s Qd Qh 7h 5h | You: turn");
    tap("b"); tick(); until("draw");
    const draw = w.tick;
    expect.soft(content, "draw prompt").toContain("You: draw");
    const hand = () => w.game.view!.seats.You.cards as readonly Card[];
    const old = hand().map(indexOf);
    tap("3");
    expect(content).toContain("5s Qd [Qh] 7h 5h");
    tap("d");
    // Independent oracle: the rules name the new card before Sal moves it.
    // Inspect its physical object, never cardsStillDealt or the note formatter.
    let deck = 0, path = 0, moving = 0, landed = 0, stale = 0, early = 0, replacement = -1;
    let origin: number[] | undefined;
    const cards = (): string[] => content.match(/\b(?:10|[2-9JQKA])[cdhs]\b/g) ?? [];
    for (let n = 0; n < 1800 && !landed; n++) {
      tick();
      const fresh = hand().map(indexOf).filter(i => !old.includes(i));
      if (!fresh.length) continue;
      if (fresh.length !== 1) throw Error("expected one replacement");
      replacement = fresh[0];
      const card = w.things.list.find(t => t.kind === "card" && t.data.index === replacement)!;
      if (card.data.path) {
        path++;
        if (origin && (card.p[0] !== origin[0] || card.p[2] !== origin[2])) moving++;
      } else if (card.data.spot === "deck") {
        deck++;
        origin ??= [...card.p];
      }
      else if (card.where === "table" && card.asleep) landed = w.tick;
      if (!landed) {
        if (cards().length) stale++;
        const next = hand().find(c => indexOf(c) === replacement)!;
        if (cards().includes((next.rank > 10 ? "JQKA"[next.rank - 11] : String(next.rank)) + next.suit)) early++;
      }
    }
    console.log("FENCED", { ante, turn, draw, followed, polls: device.polls, renders: device.renders,
      sounds: heard.mock.calls.length - open[4], writes: writes - open[1], deck, path, moving, landed, replacement, stale, early });
    expect(deck).toBeGreaterThan(0);
    expect(path).toBeGreaterThan(0);
    expect(moving).toBeGreaterThan(0);
    expect(landed).toBeGreaterThan(draw);
    expect(early, "replacement must not be disclosed before landing").toBe(0);
    expect.soft(stale, "no old cards while the replacement is pending").toBe(0);
    expect.soft(cards()).toEqual(hand().map(c => (c.rank > 10 ? "JQKA"[c.rank - 11] : String(c.rank)) + c.suit));
    expect.soft(content).not.toContain("[Qh]");
    expect([device.polls, device.fences, device.flushes, device.releases]).toEqual([3 + followed, 1, 1, 0]);
    expect([frame.mock.calls.length, device.renders, heard.mock.calls.length]).toEqual([open[2], open[3], open[4] + followed]);
    expect(w.tick - initial).toBe(followed + 1);
    // Ordinary signalled picture: a single formatter and frame notification, not two.
    device.held = false;
    const before = counts();
    stamp += stepMs;
    picture();
    expect([lines.mock.calls.length - before[0], frame.mock.calls.length - before[2], device.renders - before[3],
      device.releases, device.fences, device.flushes]).toEqual([1, 1, 1, 1, 2, 2]);
    device.held = true;
    api.step(0);
    const paused = [w.tick, ...counts()], polls = device.polls;
    advance();
    expect(device.polls).toBe(polls + 1);
    expect([w.tick, ...counts()]).toEqual(paused);
    canvas.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
    try {
      expect(api.contextHold.state().lost).toBe(true);
      advance();
      expect([device.polls, w.tick, ...counts()]).toEqual([polls + 1, ...paused]);
    } finally { canvas.dispatchEvent(new Event("webglcontextrestored")); }
    console.log("CONTROLS idle hidden-note hidden-tab zero-tick normal stepped lost passed");
  } finally {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  }
}, 80000);

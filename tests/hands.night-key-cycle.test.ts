// One page, two nights. Run main.ts's real listeners, pokerKeys, mouse and the live game.
// No renderer or DOM: the stage adapter forwards inputs at tick boundaries (capture/api.ts).
// Native dialog dismissal and browser focus traversal belong to tools/keyboardpass.mjs.
import { expect, it, vi } from "vitest";
import { nightKeeper, startsAgain } from "../src/capture/remember";
import { tableLine } from "../src/capture/pagewords";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Page, World } from "../src/core/world";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

it("one desktop listener set: masked and repeated keys, same-draw reseat, win, watch leave and next night", async () => {
  await readTheList();
  const keeper = nightKeeper("live", () => null);
  const make = () => {
    const n = startNight({ mode: "live", seed: 17, preset: "night.first", byHands: true, autoplay: false, memory: keeper.start() });
    const mouse = mouseHands(config, tablePort);
    const queue: string[] = [];
    n.setSource({ name: "mouse", at(t, w) {
      const sample = mouse.at(t, w);
      return queue.length ? { ...sample, presses: [...sample.presses, ...queue.splice(0)] } : sample;
    } });
    return { n, mouse, queue };
  };
  let current = make(), seated = false, page!: Page;
  let notify!: (w: World, ms: number) => void;
  const world = () => current.n.engine.world;
  const sent: string[] = [], routed: MouseEvent[] = [], decisions: unknown[] = [];
  const stage = {
    ready: Promise.resolve(), state: world, seated: () => seated, drawn: () => null,
    contextHold: { state: () => ({ lost: false }) },
    headset: { state: () => ({ on: false }), end: async () => {} },
    sit: () => { seated = true; },
    stand: () => { seated = false; keeper.keep(world()); },
    again: () => {
      if (!startsAgain(world())) return false;
      keeper.keep(world());
      current = make();
      return true;
    },
    press: (name: string) => { sent.push(name); return current.queue.push(name); },
    mouse: (e: MouseEvent) => { routed.push(e); current.mouse.push(world().tick, e); return true; },
  };
  const removed: string[] = [];
  const win = new EventTarget(), canvas = Object.assign(new EventTarget(), {
    style: {}, removeAttribute: (name: string) => { removed.push(name); },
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
    createStage: (o: {onDrawn: typeof notify}) => { notify = o.onDrawn; return stage; },
  }));
  vi.doMock("../src/ui", () => ({ mountPage: (p: Page) => { page = p; }, showFailedStart: noop, noteFrame: noop, showGameFrame: noop }));
  vi.doMock("../src/ui/faceview", () => ({ faceViewerLoader: () => null }));
  vi.doMock("../src/faces/store", () => ({ deferFaces: noop, beginDeferredFaces: noop }));
  vi.doMock("../src/ui/portraits-defer", () => ({ deferPortraits: noop, beginDeferredPortraits: noop }));
  vi.doMock("../src/world/baked", () => ({ preloadBakedPictures: noop }));
  vi.doMock("../src/core/prefetch", () => ({ prefetchGlbs: noop }));
  vi.doMock("../src/sound", () => ({ SOUND_IS_SHIPPED: false, NoSoundError: Error,
    sound: { sitDown: noop, standUp: noop, visibility: async () => true, beginLoading: noop } }));
  const key = (key: string, repeat = false, up = false, ctrlKey = false) => {
    const code = key === "`" ? "Backquote" : key === "Escape" ? key : /^\d$/.test(key) ? "Digit" + key : "Key" + key.toUpperCase();
    const e = Object.assign(new Event(up ? "keyup" : "keydown", { cancelable: true }), { key, code, repeat, ctrlKey });
    win.dispatchEvent(e);
    return e.defaultPrevented;
  };
  const tap = (k: string) => { key(k); key(k, false, true); };
  let shows = 0;
  const greetings: string[] = [];
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++) {
      current.n.engine.step(1);
      const w = world();
      for (const move of w.hands.moves) decisions.push([w.tick, move]);
      for (const event of w.game.happenings) {
        if (event.kind === "player_showed_after_win") shows++;
        if (event.kind === "line_said" && event.line.lineId.startsWith("E3.")) greetings.push(event.line.lineId);
      }
    }
  };
  const until = (condition: () => boolean) => {
    for (let i = 0; !condition() && i < 7000; i++) step();
    expect(condition(), JSON.stringify(world().game.pending)).toBe(true);
  };
  const mine = (what: string) => world().game.pending?.actor === "You" && world().game.pending?.what === what;
  const close = async () => {
    const before = removed.length;
    page.standUp(); await Promise.resolve(); expect(seated).toBe(false);
    expect(removed.slice(before)).toEqual(["tabindex"]);
  };
  try {
    await import("../src/main");
    await page.ready;
    tap("Escape"); tap("a"); tap("w");
    expect([sent, routed]).toEqual([[], []]);
    await page.sitDown();
    until(() => mine("ante"));
    for (const focus of ["BUTTON","INPUT","A","SUMMARY","TEXTAREA","SELECT"]) {
      doc.activeElement = { tagName: focus };
      tap("a"); tap("h"); tap("w");
    }
    doc.activeElement = { isContentEditable: true };
    tap("a");
    doc.activeElement = canvas;
    key("a", true); key("a", false, false, true);
    expect([sent, routed]).toEqual([[], []]);
    // B15601: the last submitted frame was the ante. The live engine advances
    // the same world in place; do not notify another draw before opening the note.
    const live = world();
    notify(live, 0);
    const ante = tableLine(live, config.game.stackValue);
    expect(ante).toContain("You: ante");
    expect(ante).toContain("you $200");
    expect(note.hidden).toBe(true);
    expect(note.textContent).toContain(ante);
    tap("a"); step();
    until(() => mine("turn"));
    expect(world()).toBe(live);
    const turn = tableLine(world(), config.game.stackValue);
    expect(turn).toContain("You: turn");
    expect(turn).not.toBe(ante);
    const turnTick = live.tick;
    tap("`");
    expect(note.hidden).toBe(false);
    expect.soft(note.textContent, "open on the current decision, not the old ante").toContain(turn);
    expect.soft(note.textContent, "the old prompt must not remain").not.toContain("You: ante");
    expect([live.tick, sent.length]).toEqual([turnTick, 1]);
    tap("`");
    expect(note.hidden).toBe(true);
    key("b", true);
    expect(sent).toHaveLength(1);
    tap("b"); step();
    until(() => mine("draw"));
    // Start with a fresh unmarked picture. No engine step or draw notification
    // between these taps: the next D would submit the selection immediately.
    notify(world(), 1);
    tap("`");
    expect(note.hidden).toBe(false);
    const drawTick = world().tick;
    expect(note.textContent).toContain(tableLine(world(), config.game.stackValue));
    // Even when the seed, hand, night, phase and step match, standing must clear a marked place.
    tap("3"); key("3", true);
    const first = world();
    const clean = tableLine(first, config.game.stackValue);
    const marked = tableLine(first, config.game.stackValue, [2]);
    expect(marked).not.toBe(clean);
    expect.soft(note.textContent, "mark before another picture").toContain(marked);
    tap("3");
    expect.soft(note.textContent, "remove the mark before another picture").toContain(clean);
    tap("3");
    expect.soft(note.textContent, "restore the mark before another picture").toContain(marked);
    expect([first.tick, sent.length, mine("draw")]).toEqual([drawTick, 2, true]);
    tap("`");
    expect(note.hidden).toBe(true);
    notify(first, 0);
    expect(note.textContent).toContain(marked);
    await close();
    tap("d"); tap("b");
    await page.sitDown();
    expect(world()).toBe(first);
    expect(sent).toHaveLength(2);
    key("4", true);
    notify(first, 1);
    expect(note.textContent).toContain(clean);
    expect(note.textContent).not.toContain(marked);
    tap("d");
    expect(sent.at(-1)).toMatch(/:draw:d$/);
    step();
    for (let i = 0; i < 2; i++) {
      until(() => mine("turn"));
      tap("b"); step();
    }
    until(() => world().game.view?.stage === "pot");
    expect(world().game.view?.showdown).toMatchObject({ endedBy: "everyone_folded", winners: ["You"] });
    const atWin = sent.length;
    key("s", true); tap("a"); tap("b");
    expect(sent).toHaveLength(atWin);
    tap("s"); step(); tap("s"); step();
    expect(shows).toBe(1);
    expect(sent).toHaveLength(atWin + 1);
    until(() => mine("ante"));
    tap("w"); step(90);
    key("h"); key("h", true); key("h", false, true); step(180);
    expect(world().ui.helpOpen).toBe(true);
    expect(key("Escape")).toBe(false);
    doc.activeElement = { tagName: "BUTTON" };
    tap("a"); tap("l");
    doc.activeElement = canvas;
    key("a", true); step(120);
    expect(mine("ante")).toBe(true);
    expect(world().ui.helpOpen).toBe(true);
    // Interrupt after actual fingertip contact, before the watch can accept the full hold.
    for (const loss of ["blur", "visibilitychange", "pagehide"]) {
      key("l");
      until(() => world().ui.hold?.item === "leave");
      const contact = world().tick;
      if (loss === "visibilitychange") {
        doc.hidden = true; doc.dispatchEvent(new Event(loss));
        doc.hidden = false; doc.dispatchEvent(new Event(loss));
      } else win.dispatchEvent(Object.assign(new Event(loss), { persisted: true }));
      expect(routed.slice(-2)).toEqual([{ type: "key", code: "KeyL", down: false }, { type: "cancel" }]);
      key("l", true); step(150);
      expect([world().ui.hold, mine("ante"), world().game.view?.nightOver]).toEqual([null, true, false]);
      console.log("INTERRUPT", loss, contact, world().tick);
      key("l", false, true);
    }
    key("l"); key("l", true);
    until(() => world().game.over);
    expect(world().game.view?.nightEndReason).toBe("left");
    await close();
    const count = sent.length, moved = decisions.length;
    tap("a"); key("l", true);
    await page.sitDown();
    expect(world()).not.toBe(first);
    key("l", true); key("l", false, true);
    until(() => mine("ante"));
    expect(world().game.view?.nightNumber).toBe(2);
    expect(world().game.view?.seats.You.dollars).toBe(config.game.startMoney);
    expect(greetings.length).toBeGreaterThan(0);
    key("a", true); key("b", true); step(80);
    expect([sent.length, decisions.length, world().ui.helpOpen, mine("ante")]).toEqual([count, moved, false, true]);
    tap("a"); step();
    expect(sent).toHaveLength(count + 1);
    expect(world().hands.moves).toEqual([{ do: "push_stacks", stacks: 1 }]);
  } finally {
    console.log("KEY-CYCLE", JSON.stringify({ sent, routed, decisions, shows, greetings, tick: world().tick,
      pending: world().game.pending, night: world().game.view?.nightNumber, end: world().game.view?.nightEndReason }));
    vi.unstubAllGlobals();
  }
}, 100000);

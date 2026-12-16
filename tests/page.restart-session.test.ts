// B8405, B8413, B8429, B8552: the same leaving as tests/page.restart.test.ts, in a session of the WebXR emulator (iwer, Meta
// Quest 3 profile) in the workspace's headless browser. The session stays on through the farewell, the night is kept
// once at its end, only then the session ends; "Sit down" after that is a fresh night in a new session. A session
// lost in the middle of the farewell is not the night's end: the same night goes on. Every frame and every tick is
// stepped by the test (vrPokerEmulator.play); the bars are ticks and counts, the waits are on the page's state.
// BOUNDED STEREO DRAW SAMPLING (B8552): during long synchronous playTo loops (~663 ticks), queuing 663 full SwiftShader
// stereo rasterizations before onEnd's gl.readPixels drain exceeds 900 s in software WebGL. This test keeps all 663
// ticks, all 663 presented XR callbacks, both eyes' camera/uniform traversal, and full stereo WebGL rasterization at
// bounded samples (entry, nightOver, mid, final, and every frame outside playTo including sitInSession and sessionOff),
// skipping only WebGL raster calls (draw*/clear) on intermediate farewell frames. Unlike a full 663-stereo-render run,
// GPU memory or driver-state drift appearing only after hundreds of consecutive rasterized stereo frames is not covered
// here (uncovered hazard; stereo rasterization over 20 frames is covered by tests/engine.headset.test.ts).
// THE EMULATOR IS NOT A HEADSET: what a real Quest 3 does stays UNKNOWN.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createServer, type ViteDevServer } from "vite";
import type { Browser, Page as BrowserPage } from "playwright-core";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { closeBrowser, launch } from "../tools/lib/browser.mjs";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { freePort } from "../tools/lib/page.mjs";
import { waitForEmulatedFirstFrame } from "./engine.headset.helpers";

const SEED = 1987;
const KEY = "vr-poker.memory";
/** The farewell's guard, in ticks (MEASURED with no browser on seed 1987: 662 from the leaving to game.over). */
const FAREWELL_CAP_TICKS = 3000;
/* eslint-disable @typescript-eslint/no-explicit-any */
interface Look {
  tick: number;
  seed: number;
  seated: boolean;
  page: string | undefined;
  on: boolean;
  presenting: boolean;
  nightOver: boolean;
  over: boolean;
  nights: number;
  stored: number | null;
  sets: number;
}
/** Runs in the page before its own code: counts memory writes and adds a test-only draw-skip gate for bounded stereo sampling (B8552). */
const counted = () => {
  const w = window as any;
  w.__sets = 0;
  w.__skipDraws = false;
  const set = Storage.prototype.setItem;
  Storage.prototype.setItem = function (this: Storage, k: string, v: string) {
    if (k === "vr-poker.memory") w.__sets++;
    return set.call(this, k, v);
  };
  const methods = ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced", "drawRangeElements", "clear"];
  for (const proto of [WebGL2RenderingContext?.prototype, WebGLRenderingContext?.prototype]) {
    if (!proto) continue;
    for (const name of methods) {
      const orig = (proto as any)[name];
      if (typeof orig !== "function") continue;
      (proto as any)[name] = function (...args: unknown[]) {
        if (w.__skipDraws) return;
        return orig.apply(this, args);
      };
    }
  }
};
const look = (page: BrowserPage): Promise<Look> =>
  page.evaluate((key) => {
    const v = (window as any).vrPoker;
    const w = v.state();
    const h = v.headset.state();
    const text = window.localStorage.getItem(key);
    return {
      tick: w.tick,
      seed: w.seed,
      seated: v.seated(),
      page: document.body.dataset.page,
      on: h.on,
      presenting: h.presenting,
      nightOver: !!w.game.view?.nightOver,
      over: w.game.over,
      nights: w.talk.memory.nightsPlayed,
      stored: text ? JSON.parse(text).nightsPlayed : null,
      sets: (window as any).__sets,
    };
  }, KEY);
const pause = () => new Promise<void>((r) => setTimeout(r, 5));
/** One frame of the session, and the page's own promises get their turn. */
const pumpOnce = (page: BrowserPage) =>
  page.evaluate(async () => {
    await new Promise<void>((r) => queueMicrotask(r));
    (window as any).vrPokerEmulator.pump(1);
  });
/** "Sit down" is pressed and frames are pumped until the room is placed and the player sits in a session. */
const sitInSession = async (page: BrowserPage, label: string): Promise<Look> => {
  await page.click("#sit");
  const placed = () =>
    page.evaluate(() => {
      const v = (window as any).vrPoker;
      const h = v.headset.state();
      return !!(h.seat && h.head && h.presenting && v.seated() && document.body.dataset.page === "seated");
    });
  let pumps = 0;
  // The guard: 6,000 looks of 5 ms each. A fresh night's opening lines are decoded before the session starts.
  for (; pumps < 6000 && !(await placed()); pumps++) {
    await pumpOnce(page);
    await pause();
  }
  const now = await look(page);
  if (!(await placed())) throw new Error(`${label}: not seated in a session after ${pumps} pumped frames: ${JSON.stringify(now)}`);
  console.log(`MEASURED ${label}: seated in a session after ${pumps} pumped frames, tick ${now.tick}, night ${now.nights + 1}`);
  return now;
};
/** Frames are pumped until the session is off, the player has stood up and the page shows "Sit down"; then the ticks stand still. */
const sessionOff = async (page: BrowserPage, label: string) => {
  const off = () =>
    page.evaluate(() => {
      const v = (window as any).vrPoker;
      const h = v.headset.state();
      return !h.on && !h.presenting && !v.seated() && document.body.dataset.page === "first";
    });
  let pumps = 0;
  for (; pumps < 2000 && !(await off()); pumps++) {
    await pumpOnce(page);
    await pause();
  }
  if (!(await off())) throw new Error(`${label}: the session is still on after ${pumps} pumped frames: ${JSON.stringify(await look(page))}`);
  const before = await look(page);
  await page.evaluate(() => (window as any).vrPokerEmulator.pump(5));
  const after = await look(page);
  const sit = await page.evaluate(() => {
    const b = document.getElementById("sit") as HTMLButtonElement;
    const box = b.getBoundingClientRect();
    return { shown: box.width > 0 && box.height > 0 && getComputedStyle(b).visibility !== "hidden", disabled: b.disabled };
  });
  console.log(`MEASURED ${label}: the session was off after ${pumps} pumped frames, at tick ${after.tick}`);
  return { pumps, stopped: before.tick === after.tick, sit, ...after };
};
/**
 * Plays on, one tick and one frame of the session at a time, to the first tick that `until` names (the leaving read
 * by the game, or the night's end) or to the cap. `early` counts the ticks of the farewell (the night left, not yet
 * over) on which the session was off, the player stood, the page was not the seated page, or the memory was written.
 */
const playTo = (page: BrowserPage, until: "nightOver" | "over", cap: number, extra = 0) =>
  page.evaluate(
    ([to, n, more]) => {
      const win = window as any;
      const v = win.vrPoker;
      const e = win.vrPokerEmulator;
      const sets = () => win.__sets as number;
      const out = {
        from: v.state().tick as number,
        to: -1,
        nightOverAt: -1,
        overAt: -1,
        ticks: 0,
        frames: 0,
        fullStereoFrames: 0,
        drawSkippedFrames: 0,
        lostTicks: 0,
        early: 0,
        setsBefore: sets(),
        setsAfter: -1,
        onAtEnd: false,
        seatedAtEnd: false,
      };
      let left = -1;
      try {
        for (let i = 0; i < (n as number) && left !== 0; i++) {
          // B8552: keep full stereo WebGL rasterization at entry, mid, and final sample ticks; skip only raster draw*/clear
          // on intermediate ticks while keeping every XR callback, both eyes' traversal, and every game tick intact.
          const sampleStereo = i < 2 || i === 330 || i === 660 || left === 1;
          win.__skipDraws = !sampleStereo;
          const r = e.play(1);
          if (sampleStereo) out.fullStereoFrames++;
          else out.drawSkippedFrames++;
          out.ticks += r.to - r.from;
          out.frames += r.frames;
          out.lostTicks += r.lostTicks;
          const w = v.state();
          const h = v.headset.state();
          if (out.nightOverAt < 0 && w.game.view?.nightOver) out.nightOverAt = w.tick;
          if (out.overAt < 0 && w.game.over) out.overAt = w.tick;
          if (w.game.view?.nightOver && !w.game.over && (!h.presenting || !v.seated() || document.body.dataset.page !== "seated" || sets() !== out.setsBefore)) out.early++;
          if (left > 0) left--;
          else if (to === "over" ? w.game.over : !!w.game.view?.nightOver) left = more as number;
          // Read in the same call as the last step: the session's next frame has not come yet.
          out.onAtEnd = h.presenting;
          out.seatedAtEnd = v.seated();
        }
      } finally {
        win.__skipDraws = false;
      }
      out.to = v.state().tick;
      out.setsAfter = sets();
      return out;
    },
    [until, cap, extra] as const,
  );

describe("the night's end in a session of the WebXR emulator (Quest 3 profile; the emulator is not a headset)", () => {
  let server: ViteDevServer;
  let browser: Browser;
  let page: BrowserPage;
  let consoleLines: string[] = [];

  beforeAll(async () => {
    const port = await freePort();
    server = await createServer({ server: { port, strictPort: true, host: "127.0.0.1", hmr: false, watch: null }, logLevel: "silent", clearScreen: false, optimizeDeps: { include: ["iwer"] } });
    await server.listen();
    const opened = await launch({ width: 1280, height: 720 });
    browser = opened.browser;
    page = opened.page;
    consoleLines = opened.consoleLines;
    await page.addInitScript(counted);
    await page.goto(`http://127.0.0.1:${port}/?xr=emulator&seed=${SEED}&tier=rough&w=640&h=360`, { waitUntil: "load" });
    await page.waitForFunction(() => "vrPoker" in window && "vrPokerEmulator" in window, null, { timeout: 120_000 });
    await waitForEmulatedFirstFrame(page, "the night's end in a session, setup");
    await page.evaluate(() => {
      const e = (window as any).vrPokerEmulator;
      e.input("hand");
      e.setHead({ p: [0, 1.5, 0], q: [0, 0, 0, 1] });
      e.pump(2);
    });
  }, 300_000);
  afterAll(async () => {
    await closeBrowser(browser);
    if (server?.httpServer && "closeAllConnections" in server.httpServer) server.httpServer.closeAllConnections();
    await server?.close();
  });

  it("left by the watch: the session stays on through the farewell, the night is kept once at its end, then the session ends; Sit down again is a fresh night in a new session", async () => {
    const first = await sitInSession(page, "night 1");
    expect(first).toMatchObject({ seed: SEED, nights: 0, over: false, nightOver: false, sets: 0, stored: null });
    const warm = await page.evaluate(() => (window as any).vrPokerEmulator.play(40));
    expect(warm.frames).toBe(40);

    // The watch's leave. To the night's end: a frame of the session on every tick, and nothing early.
    await page.evaluate(() => (window as any).vrPoker.press("watch.leave"));
    const farewell = await playTo(page, "over", FAREWELL_CAP_TICKS);
    console.log(`MEASURED the emulator, not a headset: the farewell in a session: ${JSON.stringify(farewell)}`);
    expect(farewell.nightOverAt).toBeGreaterThan(farewell.from);
    expect(farewell.overAt).toBeGreaterThan(farewell.nightOverAt);
    expect(farewell.frames).toBe(farewell.ticks);
    expect(farewell.early).toBe(0);
    // Kept at the step that ended the night, once, with the session still on: its next frame ends it.
    expect(farewell.setsAfter - farewell.setsBefore).toBe(1);
    expect(farewell.onAtEnd).toBe(true);
    expect(farewell.seatedAtEnd).toBe(true);

    const ended = await sessionOff(page, "after the farewell");
    expect(ended.stopped).toBe(true);
    expect(ended.sit).toEqual({ shown: true, disabled: false });
    expect(ended).toMatchObject({ over: true, sets: 1, stored: 1 });

    // Sit down again: a fresh night (the same seed, named in the address), its count one more, in a new session.
    const second = await sitInSession(page, "night 2");
    expect(second).toMatchObject({ seed: SEED, nights: 1, over: false, nightOver: false, sets: 1, stored: 1 });
    expect(second.tick).toBeLessThan(farewell.from);
    const more = await page.evaluate(() => (window as any).vrPokerEmulator.play(20));
    expect(more.frames).toBe(20);
    expect(more.to - more.from).toBe(20);
    expect(more.from).toBeLessThan(farewell.from);

    // Ended by the page's own code in the middle of the night: nothing is kept, and the night is not over.
    const p = page.evaluate(() => (window as any).vrPoker.headset.end().then(() => true));
    const midway = await sessionOff(page, "night 2 ended midway");
    expect(await p).toBe(true);
    expect(midway).toMatchObject({ over: false, sets: 1, stored: 1, stopped: true });
    expect(consoleLines.filter((line) => /^(error|pageerror|warning)/.test(line))).toEqual([]);
  }, 900_000);

  it("the session lost in the middle of the farewell is not the night's end: Sit down goes on with the same night, which is kept once when its farewell is said", async () => {
    const linesBefore = consoleLines.length;
    const sat = await sitInSession(page, "the night in progress");
    expect(sat.over).toBe(false);
    await page.evaluate(() => (window as any).vrPokerEmulator.play(20));
    await page.evaluate(() => (window as any).vrPoker.press("watch.leave"));
    // To the leaving and 5 ticks into the farewell.
    const left = await playTo(page, "nightOver", 600, 5);
    expect(left.nightOverAt).toBeGreaterThan(left.from);
    expect(left.overAt).toBe(-1);
    expect(left.early).toBe(0);
    expect(left.setsAfter).toBe(sat.sets);

    // The device ends the session, as the headset's own button does (the emulator ends it; no headset is pressed).
    const quit = page.evaluate(() => (window as any).vrPokerEmulator.quit().then(() => true));
    const lost = await sessionOff(page, "the session lost in the farewell");
    expect(await quit).toBe(true);
    expect(lost).toMatchObject({ over: false, nightOver: true, sets: sat.sets, stored: sat.nights, nights: sat.nights + 1, stopped: true });
    expect(lost.sit).toEqual({ shown: true, disabled: false });

    // Sit down: the same night, from its tick, still in its farewell.
    const back = await sitInSession(page, "back in the farewell");
    expect(back).toMatchObject({ seed: sat.seed, stored: sat.nights, nights: lost.nights, over: false, nightOver: true, sets: sat.sets });
    expect(back.tick).toBeGreaterThanOrEqual(lost.tick);
    const rest = await playTo(page, "over", FAREWELL_CAP_TICKS);
    console.log(`MEASURED the emulator, not a headset: the rest of a farewell after the session was lost: ${JSON.stringify(rest)}`);
    expect(rest.from).toBeGreaterThanOrEqual(lost.tick);
    expect(rest.overAt).toBeGreaterThan(rest.from);
    expect(rest.frames).toBe(rest.ticks);
    expect(rest.early).toBe(0);
    expect(rest.setsAfter - rest.setsBefore).toBe(1);
    const ended = await sessionOff(page, "after the rest of the farewell");
    expect(ended).toMatchObject({ over: true, sets: sat.sets + 1, stored: sat.nights + 1, stopped: true });
    expect(consoleLines.slice(linesBefore).filter((line) => /^(error|pageerror|warning)/.test(line))).toEqual([]);
  }, 900_000);
});

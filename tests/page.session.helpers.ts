// A live visitor in the WebXR emulator. A named capture preset deliberately
// supplies its own history; it cannot test return visits using browser storage.
import { createServer } from "vite";
import type { Browser, Page as BrowserPage } from "playwright-core";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { closeBrowser, launch } from "../tools/lib/browser.mjs";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { freePort } from "../tools/lib/page.mjs";
import { waitForEmulatedFirstFrame } from "./engine.headset.helpers";
import type { FrameInterface } from "../src/capture/api";
import type { installEmulated } from "../src/capture/emulated";
import type { Pose, World } from "../src/core/world";

export interface Visitor {
  vrPoker: Pick<FrameInterface, "headset" | "seated"> & { state(): World; step(n: number): World };
  vrPokerEmulator: ReturnType<typeof installEmulated>;
  __sets: number;
}

export const FAREWELL_CAP_TICKS = 3000;
const KEY = "vr-poker.memory";
interface Look {
  tick: number;
  seed: number;
  seated: boolean;
  page: string | undefined;
  on: boolean;
  presenting: boolean;
  nightOver: boolean;
  over: boolean;
  nightNumber: number | undefined;
  nights: number;
  stored: number | null;
  sets: number;
}
/** Runs in the page before its own code: counts the writes of the memory's key. */
const counted = () => {
  const w = window as unknown as Visitor;
  w.__sets = 0;
  const set = Storage.prototype.setItem;
  Storage.prototype.setItem = function (this: Storage, k: string, v: string) {
    if (k === "vr-poker.memory") w.__sets++;
    return set.call(this, k, v);
  };
};
const look = (page: BrowserPage): Promise<Look> =>
  page.evaluate((key) => {
    const v = (window as unknown as Visitor).vrPoker;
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
      nightNumber: w.game.view?.nightNumber,
      nights: w.talk.memory.nightsPlayed,
      stored: text ? JSON.parse(text).nightsPlayed : null,
      sets: (window as unknown as Visitor).__sets,
    };
  }, KEY);
const pause = () => new Promise<void>((r) => setTimeout(r, 5));
/** One frame of the session, and the page's own promises get their turn. */
const pumpOnce = (page: BrowserPage) =>
  page.evaluate(async () => {
    await new Promise<void>((r) => queueMicrotask(r));
    (window as unknown as Visitor).vrPokerEmulator.pump(1);
  });
/** "Sit down" is pressed and frames are pumped until the room is placed and the player sits in a session. */
export const sitInSession = async (page: BrowserPage, label: string): Promise<Look> => {
  await page.click("#sit");
  const placed = () =>
    page.evaluate(() => {
      const v = (window as unknown as Visitor).vrPoker;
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
  console.log(`MEASURED ${label}: seated in a session after ${pumps} pumped frames, tick ${now.tick}, night ${now.nightNumber}`);
  return now;
};
/** Frames are pumped until the session is off, the player has stood up and the page shows "Sit down"; then the ticks stand still. */
export const sessionOff = async (page: BrowserPage, label: string) => {
  const off = () =>
    page.evaluate(() => {
      const v = (window as unknown as Visitor).vrPoker;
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
  await page.evaluate(() => (window as unknown as Visitor).vrPokerEmulator.pump(5));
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
 * `size` is the browser window's size. The emulator draws each eye half the window wide and the whole window
 * high, so a smaller window is a smaller picture for the software renderer and nothing else. A window no wider than
 * the page's phone width (ui.page.phoneMaxWidthPx) gets the phone's page, which has no "Sit down".
 */
export async function openVisitor(label: string, seed: number, head: Pose, size: { width: number; height: number } = { width: 1280, height: 720 }) {
  const port = await freePort();
  const server = await createServer({
    server: { port, strictPort: true, host: "127.0.0.1", hmr: false, watch: null },
    logLevel: "silent", clearScreen: false, optimizeDeps: { include: ["iwer"] },
  });
  let browser: Browser | undefined;
  const close = async () => {
    try {
      if (browser) await closeBrowser(browser);
    } finally {
      const http = server.httpServer;
      if (http && "closeAllConnections" in http) http.closeAllConnections();
      await server.close();
    }
  };
  try {
    await server.listen();
    const opened = await launch({ width: size.width, height: size.height });
    browser = opened.browser;
    const page: BrowserPage = opened.page;
    page.setDefaultTimeout(120_000);
    await page.addInitScript(counted);
    await page.goto(`http://127.0.0.1:${port}/?xr=emulator&seed=${seed}&tier=rough&w=640&h=360`, { waitUntil: "load" });
    await page.waitForFunction(() => "vrPoker" in window && "vrPokerEmulator" in window, null, { polling: 100 });
    await waitForEmulatedFirstFrame(page, label);
    await page.evaluate(h => {
      const e = (window as unknown as Visitor).vrPokerEmulator;
      e.input("hand");
      e.setHead(h);
      e.pump(2);
    }, head);
    return { page, consoleLines: opened.consoleLines as string[], close };
  } catch (err) {
    await close();
    throw err;
  }
}

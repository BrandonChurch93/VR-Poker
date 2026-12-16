// B8662 real-browser (?xr=emulator) witnesses on 8be15baf5 (F):
// 1. Controller hot-plug mid-session: session starts with empty inputSources (hands lost),
//    then controllers appear mid-session -> transitions cleanly lost -> controller with zero errors
//    and zero spurious player moves.
// 2. Session end (quit) while in live session and re-entry via "Sit down":
//    returns to lobby ("first"), re-enters presenting XR cleanly, conserves totalDollars=800,
//    zero duplicate player actions, zero console/page errors.
// Note: headless Chromium + iwer WebXR emulator only; physical Quest 3 headset remains UNKNOWN.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createServer, type ViteDevServer } from "vite";
import type { Browser, Page as BrowserPage } from "playwright-core";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { closeBrowser, launch } from "../tools/lib/browser.mjs";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { freePort } from "../tools/lib/page.mjs";
import { config } from "../src/core/config";
import type { Pose } from "../src/core/world";
import { waitForEmulatedFirstFrame } from "./engine.headset.helpers";

describe("B8662 real-browser hot-plug and session end/re-entry", () => {
  let server: ViteDevServer;
  let browser: Browser;
  let page: BrowserPage;
  let consoleLines: string[] = [];
  let url = "";

  const openPage = async (seed: number, label: string) => {
    await page.goto(`${url}/?xr=emulator&seed=${seed}&tier=rough&w=320&h=180`, { waitUntil: "load", timeout: 60_000 });
    await page.waitForFunction(() => "vrPoker" in window && "vrPokerEmulator" in window, null, { timeout: 120_000 });
    await waitForEmulatedFirstFrame(page, label);
  };

  const sitAndWaitForXR = async (head: Pose) => {
    await page.evaluate((h) => {
      const e = (window as unknown as { vrPokerEmulator: { input(m: "hand" | "controller"): void; setHead(p: Pose): void; pump(n: number): number } }).vrPokerEmulator;
      e.input("controller");
      e.setHead(h);
      e.pump(2);
    }, head);
    await page.click("#sit");
    type HS = { on: boolean; presenting: boolean; seat: unknown; head: unknown; hands: { left: string; right: string } | null };
    let state = await page.evaluate(() => (window as unknown as { vrPoker: { headset: { state(): HS } } }).vrPoker.headset.state());
    for (let i = 0; i < 400 && !(state.seat && state.head && (await page.evaluate(() => (window as unknown as { vrPoker: { seated(): boolean } }).vrPoker.seated()))); i++) {
      state = await page.evaluate(async () => {
        await new Promise<void>((r) => queueMicrotask(r));
        (window as unknown as { vrPokerEmulator: { pump(n: number): number } }).vrPokerEmulator.pump(1);
        return (window as unknown as { vrPoker: { headset: { state(): HS } } }).vrPoker.headset.state();
      });
    }
    return state;
  };

  beforeAll(async () => {
    const port = await freePort();
    server = await createServer({ server: { host: "127.0.0.1", port, strictPort: true }, logLevel: "silent" });
    await server.listen();
    url = `http://127.0.0.1:${port}`;
    const launched = (await launch({ width: 1280, height: 720 })) as { browser: Browser; page: BrowserPage; consoleLines: string[] };
    browser = launched.browser;
    page = launched.page;
    consoleLines = launched.consoleLines;
  }, 90_000);

  afterAll(async () => {
    await closeBrowser(browser);
    await server?.close();
  });

  it("1. real-browser controller hot-plug: starts with empty inputSources (lost), hot-plugs controllers mid-session cleanly with zero errors", async () => {
    const errors: string[] = [];
    const onErr = (e: Error) => errors.push(String(e));
    page.on("pageerror", onErr);
    const consoleStart = consoleLines.length;
    try {
      await openPage(1987, "B8662-hotplug");

      // Intercept requestSession so we start with empty inputSources (no controllers plugged in),
      // then hot-plug the real emulated controllers mid-session.
      await page.evaluate(() => {
        const w = window as unknown as { __b8662HideInputs?: boolean };
        w.__b8662HideInputs = true;
        const xr = navigator.xr as unknown as { requestSession: (mode: string, init?: unknown) => Promise<XRSession> };
        const orig = xr.requestSession.bind(xr);
        xr.requestSession = async (mode: string, init?: unknown) => {
          const sess = await orig(mode, init);
          const desc = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(sess), "inputSources");
          if (desc?.get) {
            Object.defineProperty(sess, "inputSources", {
              configurable: true,
              get() {
                return w.__b8662HideInputs ? [] : desc.get!.call(sess);
              },
            });
          }
          return sess;
        };
      });

      const head: Pose = { p: [0, config.seat.eyeHeightM, 0], q: [0, 0, 0, 1] };
      await sitAndWaitForXR(head);

      const beforePlug = await page.evaluate(() => {
        const vr = (window as unknown as { vrPoker: { headset: { state(): { presenting: boolean; hands: { left: string; right: string } | null } }; step(n: number): { tick: number; game: { view: { totalDollars: number } } } } }).vrPoker;
        const em = (window as unknown as { vrPokerEmulator: { pump(n: number): number } }).vrPokerEmulator;
        for (let i = 0; i < 3; i++) {
          em.pump(1);
          vr.step(1);
        }
        const st = vr.headset.state();
        const world = vr.step(0);
        return { presenting: st.presenting, hands: st.hands, totalDollars: world.game.view.totalDollars };
      });
      expect(beforePlug.presenting).toBe(true);
      expect(beforePlug.hands).toEqual({ left: "lost", right: "lost" });
      expect(beforePlug.totalDollars).toBe(800);

      // Hot-plug both controllers mid-session!
      const afterPlug = await page.evaluate(() => {
        (window as unknown as { __b8662HideInputs?: boolean }).__b8662HideInputs = false;
        const vr = (window as unknown as { vrPoker: { headset: { state(): { presenting: boolean; hands: { left: string; right: string } | null } }; step(n: number): { game: { view: { totalDollars: number }; happenings: { seat?: string }[] } } } }).vrPoker;
        const em = (window as unknown as { vrPokerEmulator: { pump(n: number): number } }).vrPokerEmulator;
        const youEvents: unknown[] = [];
        for (let i = 0; i < 3; i++) {
          em.pump(1);
          const world = vr.step(1);
          for (const e of world.game.happenings) if (e.seat === "You") youEvents.push(e);
        }
        const st = vr.headset.state();
        return { presenting: st.presenting, hands: st.hands, youEvents, totalDollars: vr.step(0).game.view.totalDollars };
      });
      expect(afterPlug.presenting).toBe(true);
      expect(afterPlug.hands).toEqual({ left: "controller", right: "controller" });
      expect(afterPlug.youEvents).toEqual([]);
      expect(afterPlug.totalDollars).toBe(800);
      expect(errors).toEqual([]);
      const errLogs = consoleLines.slice(consoleStart).filter((l) => l.startsWith("[error]"));
      expect(errLogs).toEqual([]);
      console.log(`MEASURED B8662 browser hot-plug: before=${JSON.stringify(beforePlug.hands)} after=${JSON.stringify(afterPlug.hands)} totalDollars=${afterPlug.totalDollars}`);
    } finally {
      page.off("pageerror", onErr);
    }
  }, 120_000);

  it("2. real-browser session end (quit) mid-session and re-entry via Sit down: clean lobby recovery, presenting re-entry, zero duplicate actions, totalDollars=800", async () => {
    const errors: string[] = [];
    const onErr = (e: Error) => errors.push(String(e));
    page.on("pageerror", onErr);
    const consoleStart = consoleLines.length;
    try {
      await openPage(2, "B8662-reentry");
      const head: Pose = { p: [0, config.seat.eyeHeightM, 0], q: [0, 0, 0, 1] };
      await sitAndWaitForXR(head);

      const beforeQuit = await page.evaluate(async () => {
        const vr = (window as unknown as { vrPoker: { step(n: number): { tick: number; game: { view: { stage: string; totalDollars: number } } }; headset: { state(): { on: boolean; presenting: boolean } } } }).vrPoker;
        const em = (window as unknown as { vrPokerEmulator: { pump(n: number): number; quit(): Promise<void> } }).vrPokerEmulator;
        em.pump(2);
        vr.step(30);
        const w = vr.step(0);
        await em.quit();
        return { tick: w.tick, totalDollars: w.game.view.totalDollars, onAfterQuit: vr.headset.state().on };
      });
      expect(beforeQuit.totalDollars).toBe(800);
      expect(beforeQuit.onAfterQuit).toBe(false);
      await page.evaluate(() => {
        (window as unknown as { vrPokerEmulator: { pump(n: number): number } }).vrPokerEmulator.pump(4);
      });
      expect(await page.evaluate(() => document.body.dataset.page)).toBe("first");

      // Re-enter via "Sit down" button!
      await sitAndWaitForXR(head);

      const afterReentry = await page.evaluate(() => {
        const vr = (window as unknown as { vrPoker: { headset: { state(): { on: boolean; presenting: boolean; hands: { left: string; right: string } | null } }; step(n: number): { tick: number; hands: { left: { holds: string | null }; right: { holds: string | null } }; game: { view: { totalDollars: number }; happenings: { seat?: string }[] } } } }).vrPoker;
        const em = (window as unknown as { vrPokerEmulator: { pump(n: number): number } }).vrPokerEmulator;
        const youEvents: unknown[] = [];
        for (let i = 0; i < 3; i++) {
          em.pump(1);
          const w = vr.step(1);
          for (const e of w.game.happenings) if (e.seat === "You") youEvents.push(e);
        }
        const st = vr.headset.state();
        const w = vr.step(0);
        return {
          on: st.on,
          presenting: st.presenting,
          hands: st.hands,
          leftHolds: w.hands.left.holds,
          rightHolds: w.hands.right.holds,
          tick: w.tick,
          totalDollars: w.game.view.totalDollars,
          youEvents,
        };
      });

      expect(afterReentry.on).toBe(true);
      expect(afterReentry.presenting).toBe(true);
      expect(afterReentry.hands).toEqual({ left: "controller", right: "controller" });
      expect(afterReentry.leftHolds).toBeNull();
      expect(afterReentry.rightHolds).toBeNull();
      expect(afterReentry.tick).toBeGreaterThan(beforeQuit.tick);
      expect(afterReentry.totalDollars).toBe(800);
      expect(afterReentry.youEvents).toEqual([]);
      expect(errors).toEqual([]);
      const errLogs = consoleLines.slice(consoleStart).filter((l) => l.startsWith("[error]"));
      expect(errLogs).toEqual([]);
      console.log(
        `MEASURED B8662 browser quit->reentry: tick=${beforeQuit.tick}->${afterReentry.tick} presenting=${afterReentry.presenting} hands=${JSON.stringify(afterReentry.hands)} totalDollars=${afterReentry.totalDollars}`,
      );
    } finally {
      page.off("pageerror", onErr);
    }
  }, 120_000);
});

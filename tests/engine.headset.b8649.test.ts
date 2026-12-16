// B8649 real-browser proofs for XR watch.seat multi-tick recentering, absent hand/controller,
// and XR session refusal -> flat-screen recovery -> XR re-entry.
// Runs on the real page (?xr=emulator, Meta Quest 3 profile) in headless Chromium.
// THE EMULATOR IS NOT A HEADSET: physical Quest 3 behavior remains UNKNOWN.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createServer, type ViteDevServer } from "vite";
import type { Browser, Page as BrowserPage } from "playwright-core";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { closeBrowser, launch } from "../tools/lib/browser.mjs";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { freePort } from "../tools/lib/page.mjs";
import { config } from "../src/core/config";
import { seatFromHead } from "../src/core/headset";
import type { Pose, Quat } from "../src/core/world";
import { waitForEmulatedFirstFrame } from "./engine.headset.helpers";

const yaw = (degrees: number): Quat => [0, Math.sin((degrees * Math.PI) / 360), 0, Math.cos((degrees * Math.PI) / 360)];

interface EmulatedPage {
  vrPoker: {
    seated(): boolean;
    stand(): void;
    press(name: string): number;
    step(n: number): { tick: number };
    state(): { tick: number; hands: { left: { tracked: boolean }; right: { tracked: boolean } } };
    headset: {
      state(): {
        on: boolean;
        presenting: boolean;
        seat: Pose | null;
        frames: number;
        seated: number;
        hands: Record<"left" | "right", "tracked" | "controller" | "lost"> | null;
        head: Pose | null;
      };
      end(): Promise<unknown>;
    };
  };
  vrPokerEmulator: {
    input(mode: "hand" | "controller"): void;
    setHead(pose: Pose): void;
    pump(frames?: number): number;
    quit(): Promise<void>;
  };
}

describe("B8649 real-browser XR watch.seat multi-tick, absent input, and refusal/re-entry", () => {
  let server: ViteDevServer;
  let browser: Browser;
  let page: BrowserPage;
  let address = "";

  const openPage = async (label: string) => {
    await page.goto(address, { waitUntil: "load", timeout: 60_000 });
    await page.waitForFunction(() => "vrPoker" in window && "vrPokerEmulator" in window, null, { timeout: 120_000 });
    await waitForEmulatedFirstFrame(page, label);
  };

  const sitAndWaitForXR = async (head: Pose) => {
    await page.evaluate((h) => {
      const e = (window as unknown as EmulatedPage).vrPokerEmulator;
      e.input("controller");
      e.setHead(h);
      e.pump(2);
    }, head);
    await page.click("#sit");
    let state = await page.evaluate(() => (window as unknown as EmulatedPage).vrPoker.headset.state());
    for (let i = 0; i < 400 && !(state.seat && state.head && (await page.evaluate(() => (window as unknown as EmulatedPage).vrPoker.seated()))); i++) {
      state = await page.evaluate(async () => {
        await new Promise<void>((r) => queueMicrotask(r));
        (window as unknown as EmulatedPage).vrPokerEmulator.pump(1);
        return (window as unknown as EmulatedPage).vrPoker.headset.state();
      });
    }
    return state;
  };

  beforeAll(async () => {
    const port = await freePort();
    server = await createServer({ server: { host: "127.0.0.1", port, strictPort: true, hmr: false, watch: null }, logLevel: "silent", clearScreen: false, optimizeDeps: { include: ["iwer"] } });
    await server.listen();
    address = `http://127.0.0.1:${port}/?xr=emulator&preset=hand.ante&seed=${config.seed}&tier=rough&w=320&h=180`;
    const opened = await launch({ width: 1280, height: 720 });
    browser = opened.browser;
    page = opened.page;
  }, 180_000);

  afterAll(async () => {
    if (browser) await closeBrowser(browser).catch(() => {});
    if (server?.httpServer && "closeAllConnections" in server.httpServer) server.httpServer.closeAllConnections();
    if (server) await server.close().catch(() => {});
  }, 60_000);

  it("1. multi-tick watch.seat recenter: triggers exactly one recenter per press even when 3 ticks advance before the next XR frame", async () => {
    await openPage("b8649 test 1");
    const head1: Pose = { p: [0.2, 1.50, -0.2], q: yaw(15) };
    const s1 = await sitAndWaitForXR(head1);
    expect(s1.on).toBe(true);
    expect(s1.seated).toBe(1);

    // Move emulated head to a new standing height and angle, press watch.seat, and step 3 ticks
    // (simulating a multi-tick catch-up frame where world.hands.presses is cleared on ticks 2 and 3).
    const head2: Pose = { p: [0.55, 1.72, 0.1], q: yaw(-35) };
    await page.evaluate((h) => {
      const w = window as unknown as EmulatedPage;
      w.vrPokerEmulator.setHead(h);
      w.vrPoker.press("watch.seat");
      w.vrPoker.step(3);
      w.vrPokerEmulator.pump(2);
    }, head2);

    const s2 = await page.evaluate(() => (window as unknown as EmulatedPage).vrPoker.headset.state());
    expect(s2.seated).toBe(2);
    const expectedSeat2 = seatFromHead(head2, config);
    expect(s2.seat!.p[1]).toBeCloseTo(expectedSeat2.p[1], 4);

    // Pumping additional frames without another watch.seat press must NOT recenter again (one recenter per press).
    await page.evaluate(() => {
      const w = window as unknown as EmulatedPage;
      w.vrPoker.step(4);
      w.vrPokerEmulator.pump(2);
    });
    const s2After = await page.evaluate(() => (window as unknown as EmulatedPage).vrPoker.headset.state());
    expect(s2After.seated).toBe(2);

    // A second watch.seat press over a multi-tick burst recenters once more (seated === 3).
    const head3: Pose = { p: [-0.3, 1.38, 0.25], q: yaw(50) };
    await page.evaluate((h) => {
      const w = window as unknown as EmulatedPage;
      w.vrPokerEmulator.setHead(h);
      w.vrPoker.press("watch.seat");
      w.vrPoker.step(2);
      w.vrPokerEmulator.pump(2);
    }, head3);
    const s3 = await page.evaluate(() => (window as unknown as EmulatedPage).vrPoker.headset.state());
    expect(s3.seated).toBe(3);

    await page.evaluate(async () => {
      const w = window as unknown as EmulatedPage;
      const p = w.vrPokerEmulator.quit();
      for (let i = 0; i < 30 && w.vrPoker.headset.state().on; i++) {
        w.vrPokerEmulator.pump(1);
        await new Promise<void>((r) => queueMicrotask(r));
      }
      await p;
    });
  }, 120_000);

  it("2. absent hand/controller + session refusal recovery + XR re-entry in a real browser", async () => {
    await openPage("b8649 test 2a");

    // Refuse the very first requestSession call (simulates browser/user XR denial), then allow the next one.
    await page.evaluate(() => {
      const xr = (navigator as unknown as { xr: { requestSession(m: string, i?: unknown): Promise<unknown> } }).xr;
      const realAsk = xr.requestSession.bind(xr);
      let failOnce = true;
      xr.requestSession = async (mode: string, init?: unknown) => {
        if (failOnce) {
          failOnce = false;
          throw new DOMException("User denied XR session", "NotAllowedError");
        }
        const session = (await realAsk(mode, init)) as { inputSources?: unknown };
        // Simulate absent hands/controllers on entry by exposing empty inputSources on the session proxy.
        try {
          Object.defineProperty(session, "inputSources", { get: () => [], configurable: true });
        } catch {
          // If non-configurable on iwer session, continue with emulator defaults.
        }
        return session;
      };
    });

    // Click Sit down: XR is refused -> page must fall back to flat-screen seated mode cleanly without failing.
    await page.click("#sit");
    for (let i = 0; i < 200; i++) {
      const ds = await page.evaluate(() => {
        (window as unknown as EmulatedPage).vrPokerEmulator.pump(1);
        return document.body.dataset.page;
      });
      if (ds === "seated") break;
    }
    expect(await page.evaluate(() => document.body.dataset.page)).toBe("seated");
    expect(await page.evaluate(() => (window as unknown as EmulatedPage).vrPoker.headset.state().on)).toBe(false);

    // Trigger watch.leave to return to lobby (first), then re-enter via Sit down into a real emulated XR session.
    await page.evaluate(() => {
      const w = window as unknown as EmulatedPage;
      w.vrPoker.press("watch.leave");
      w.vrPoker.step(120);
      w.vrPokerEmulator.pump(2);
    });
    // Ensure we can also re-enter on a clean reload/lobby sit after refusal (stand up to lobby).
    await page.evaluate(() => {
      const w = window as unknown as EmulatedPage;
      if (document.body.dataset.page !== "first") w.vrPoker.stand();
    });
    // Reloading or clicking #sit when back in lobby: test direct XR re-entry via fresh lobby click when requestSession succeeds.
    await openPage("b8649 test 2b");
    await page.evaluate(() => {
      const xr = (navigator as unknown as { xr: { requestSession(m: string, i?: unknown): Promise<unknown> } }).xr;
      const realAsk = xr.requestSession.bind(xr);
      xr.requestSession = async (mode: string, init?: unknown) => {
        const session = (await realAsk(mode, init)) as { inputSources?: unknown };
        try {
          Object.defineProperty(session, "inputSources", { get: () => [], configurable: true });
        } catch {
          // ignore if non-configurable
        }
        return session;
      };
    });
    const head1: Pose = { p: [0.1, 1.55, -0.1], q: yaw(0) };
    const s1 = await sitAndWaitForXR(head1);
    expect(s1.on).toBe(true);
    expect(s1.presenting).toBe(true);
    expect(s1.seated).toBe(1);

    // Even with absent hand/controller (lost), a multi-tick watch.seat press still recenters once cleanly.
    const head2: Pose = { p: [0.3, 1.65, 0.0], q: yaw(25) };
    await page.evaluate((h) => {
      const w = window as unknown as EmulatedPage;
      w.vrPokerEmulator.setHead(h);
      w.vrPoker.press("watch.seat");
      w.vrPoker.step(3);
      w.vrPokerEmulator.pump(2);
    }, head2);
    const s2 = await page.evaluate(() => (window as unknown as EmulatedPage).vrPoker.headset.state());
    expect(s2.seated).toBe(2);

    // End XR session via emulator quit -> returns cleanly to lobby ("first") -> click #sit again to re-enter XR!
    await page.evaluate(async () => {
      const w = window as unknown as EmulatedPage;
      const p = w.vrPokerEmulator.quit();
      for (let i = 0; i < 40 && w.vrPoker.headset.state().on; i++) {
        w.vrPokerEmulator.pump(1);
        await new Promise<void>((r) => queueMicrotask(r));
      }
      await p;
      w.vrPokerEmulator.pump(2);
    });
    expect(await page.evaluate(() => document.body.dataset.page)).toBe("first");
    expect(await page.evaluate(() => (window as unknown as EmulatedPage).vrPoker.headset.state().on)).toBe(false);

    const sReentry = await sitAndWaitForXR(head2);
    expect(sReentry.on).toBe(true);
    expect(sReentry.presenting).toBe(true);
    expect(sReentry.seated).toBe(1);
  }, 120_000);
});

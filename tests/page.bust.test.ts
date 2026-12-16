// B8947: play from a full purse to the keys offer on the live desktop page. Only the clock
// is accelerated. The deck, money, controls, opponents, farewell and restart are the game's.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createServer, type ViteDevServer } from "vite";
import type { Page } from "playwright-core";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
// @ts-expect-error JS helper shared with the tools
import { launch } from "../tools/lib/browser.mjs";
// @ts-expect-error JS helper shared with the tools
import { freePort } from "../tools/lib/page.mjs";

type Live = Window & { vrPoker: { ready: Promise<unknown>; seated(): boolean; state(): World; step(n: number): World } };
let server: ViteDevServer;
let port: number;
beforeAll(async () => {
  port = await freePort();
  server = await createServer({ server: { port, strictPort: true, host: "127.0.0.1", hmr: false, watch: null }, logLevel: "silent", clearScreen: false });
  await server.listen();
}, 120_000);
afterAll(async () => {
  if (server?.httpServer && "closeAllConnections" in server.httpServer) server.httpServer.closeAllConnections();
  await server?.close();
});

const sit = async (page: Page) => {
  await page.click("#sit");
  await page.waitForFunction(() => (window as unknown as Live).vrPoker.seated() && document.body.dataset.page === "seated");
};

// Stop at the very next decision, settlement or end. Passing the offer without a key
// press must not make the player stake the keys. A missed key must not be tried again.
const next = (page: Page, until: "decision" | "settlement" | "end" = "decision") =>
  page.evaluate((until) => {
    const api = (window as unknown as Live).vrPoker;
    for (let i = 0; i < 8000; i++) {
      const w = api.step(1);
      const { view, pending, over } = w.game;
      if (!view || w.hands.autoplay || !api.seated() || w.mode !== "live") throw Error("Lost the player's live seat");
      if (over || (until !== "end" && view.nightOver) || (until === "decision" && pending?.actor === "You")) {
        return {
          tick: w.tick, hand: view.handNumber, bank: view.seats.You.dollars, keys: view.player.hasKeys,
          what: pending?.what, keysHand: view.keysHand, reason: view.nightEndReason, over,
          nights: w.talk.memory.nightsPlayed, bust: w.talk.memory.lastNightBust,
        };
      }
    }
    throw Error("No " + until + " within 8000 ticks");
  }, until);

const play = async (seed: number, choice: (page: Page, offerTick: number) => Promise<void>) => {
  const { page, close, consoleLines }: { page: Page; close(): Promise<void>; consoleLines: string[] } = await launch({ frameLimit: true });
  try {
    page.setDefaultTimeout(120_000);
    await page.goto(`http://127.0.0.1:${port}/?seed=${seed}&w=384&h=216`);
    await page.waitForFunction(() => (window as unknown as Live).vrPoker?.ready);
    await page.evaluate(() => (window as unknown as Live).vrPoker.ready);
    await sit(page);
    // Both seeds lose two hands betting and raising, keeping all five, then showing.
    for (const hand of [1, 2]) {
      const ante = await next(page);
      expect(ante).toMatchObject({ hand, what: "ante", bank: hand === 1 ? 200 : 100, keys: true, nights: 0 });
      await page.keyboard.press("a");
      for (const key of "bbdbbs") {
        const at = await next(page);
        expect(at).toMatchObject({ hand, what: key === "b" ? "turn" : key === "d" ? "draw" : "show", keysHand: false });
        await page.keyboard.press(key);
      }
    }
    const offer = await next(page);
    expect(offer).toMatchObject({ hand: 3, what: "stake_keys", keysHand: true, bank: 0, keys: true, over: false, nights: 0 });
    await choice(page, offer.tick);
    expect(consoleLines.filter((line) => /^(pageerror|error):/.test(line))).toEqual([]);
  } finally {
    await close();
  }
};

describe("a natural bust at the desktop table", () => {
  it("leaving the keys alone keeps them, finishes the farewell seated and starts night two on Sit down", async () => {
    await play(5, async (page, offerTick) => {
      const farewell = await next(page, "settlement");
      expect(farewell.tick - offerTick).toBe(config.game.keysHoldSeconds * config.clock.tickHz);
      expect(farewell).toMatchObject({ reason: "kept_keys", keys: true, over: false, bank: 0, nights: 1, bust: true });
      const end = await next(page, "end");
      expect(end).toMatchObject({ reason: "kept_keys", over: true, nights: 1 });
      expect(end.tick).toBeGreaterThan(farewell.tick);
      await page.waitForFunction(() => !(window as unknown as Live).vrPoker.seated() && document.body.dataset.page === "first");
      await sit(page);
      const fresh = await page.evaluate(() => {
        const w = (window as unknown as Live).vrPoker.state();
        return { tick: w.tick, night: w.game.view?.nightNumber, nights: w.talk.memory.nightsPlayed, bank: w.game.view?.seats.You.dollars,
          over: w.game.over, reason: w.game.view?.nightEndReason, autoplay: w.hands.autoplay };
      });
      expect(fresh).toMatchObject({ night: 2, nights: 1, bank: 200, over: false, reason: null, autoplay: false });
      expect(fresh.tick).toBeLessThan(end.tick);
      await page.waitForFunction((tick) => (window as unknown as Live).vrPoker.state().tick > tick, fresh.tick);
    });
  }, 300_000);

  it("Y stakes the keys, winning returns them and the next ordinary ante spends only one stack", async () => {
    await play(96, async (page) => {
      await page.keyboard.press("y");
      expect(await next(page)).toMatchObject({ hand: 3, what: "draw", keysHand: true, keys: false, bank: 0 });
      await page.keyboard.press("d");
      expect(await next(page)).toMatchObject({ hand: 3, what: "show", keysHand: true, keys: false });
      await page.keyboard.press("s");
      expect(await next(page)).toMatchObject({ hand: 4, what: "ante", bank: 150, keys: true, keysHand: false, nights: 0, over: false });
      await page.keyboard.press("a");
      expect(await next(page)).toMatchObject({ hand: 4, what: "turn", bank: 140, keys: true, nights: 0, over: false });
    });
  }, 300_000);
});

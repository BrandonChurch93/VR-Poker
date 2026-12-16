// B8396, B8399, B8405: the real page in the workspace's headless browser (a desktop browser, not a headset):
// a night is left by the watch, its farewell runs to the night's end, the night is kept once, and "Sit down"
// pressed again in the same page is a fresh night. With storage, with storage that throws, after a reload.
// The waits are on what the page says (a guard's time-out only fails the test); every bar is in ticks or counts.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createServer, type ViteDevServer } from "vite";
import type { Browser, Page as BrowserPage } from "playwright-core";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { closeBrowser, launch } from "../tools/lib/browser.mjs";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { freePort } from "../tools/lib/page.mjs";

const SEED = 1987;
const KEY = "vr-poker.memory";
/* eslint-disable @typescript-eslint/no-explicit-any */
interface Look {
  tick: number;
  seed: number;
  seated: boolean;
  page: string | undefined;
  say: string;
  started: boolean;
  nightOver: boolean;
  over: boolean;
  nights: number;
  stored: number | null;
  sets: number;
}
/** Runs in the page before its own code: counts the writes of the memory's key; with `refuse`, every read and write of the storage throws. */
const counted = (refuse: boolean) => {
  const w = window as any;
  w.__sets = 0;
  const set = Storage.prototype.setItem;
  const get = Storage.prototype.getItem;
  Storage.prototype.setItem = function (this: Storage, k: string, v: string) {
    if (k === "vr-poker.memory") w.__sets++;
    if (refuse) throw new DOMException("refused", "SecurityError");
    return set.call(this, k, v);
  };
  Storage.prototype.getItem = function (this: Storage, k: string) {
    if (refuse) throw new DOMException("refused", "SecurityError");
    return get.call(this, k);
  };
};
const look = (page: BrowserPage): Promise<Look> =>
  page.evaluate((key) => {
    const v = (window as any).vrPoker;
    const w = v.state();
    let stored: number | null = null;
    try {
      const text = window.localStorage.getItem(key);
      stored = text ? JSON.parse(text).nightsPlayed : null;
    } catch {
      stored = null;
    }
    return {
      tick: w.tick,
      seed: w.seed,
      seated: v.seated(),
      page: document.body.dataset.page,
      say: document.getElementById("say")?.textContent ?? "",
      started: w.game.started,
      nightOver: !!w.game.view?.nightOver,
      over: w.game.over,
      nights: w.talk.memory.nightsPlayed,
      stored,
      sets: (window as any).__sets,
    };
  }, KEY);

let server: ViteDevServer;
let port = 0;
beforeAll(async () => {
  port = await freePort();
  server = await createServer({ server: { port, strictPort: true, host: "127.0.0.1", hmr: false, watch: null }, logLevel: "silent", clearScreen: false });
  await server.listen();
}, 120_000);
afterAll(async () => {
  if (server?.httpServer && "closeAllConnections" in server.httpServer) server.httpServer.closeAllConnections();
  await server?.close();
});

const address = (more = "") => `http://127.0.0.1:${port}/?seed=${SEED}&tier=rough&w=640&h=360${more}`;
const load = async (page: BrowserPage, more = "") => {
  await page.goto(address(more), { waitUntil: "load" });
  await page.waitForFunction(() => (window as any).vrPoker?.ready, null, { timeout: 180_000 });
  await page.evaluate(() => (window as any).vrPoker.ready);
  await page.waitForFunction(() => document.body.dataset.picture === "game", null, { timeout: 180_000 });
};
const sit = async (page: BrowserPage) => {
  await page.click("#sit");
  await page.waitForFunction(() => (window as any).vrPoker.seated() && document.body.dataset.page === "seated", null, { timeout: 180_000 });
  return look(page);
};
/** The watch's leave is pressed; the page follows real time by itself until it has stood up. What was seen on the way, by ticks. */
const leaveUnstepped = (page: BrowserPage) =>
  page.evaluate(async () => {
    const v = (window as any).vrPoker;
    const seen = { pressedAt: v.state().tick, leftAt: -1, overAt: -1, looksInFarewell: 0, stoodInFarewell: 0, storedInFarewell: 0, guard: false };
    v.press("watch.leave");
    const t0 = performance.now();
    while (v.seated() || !v.state().game.over) {
      const w = v.state();
      if (seen.leftAt < 0 && w.game.view?.nightOver) seen.leftAt = w.tick;
      if (seen.leftAt >= 0 && !w.game.over) {
        seen.looksInFarewell++;
        if (!v.seated() || document.body.dataset.page !== "seated") seen.stoodInFarewell++;
        if ((window as any).__sets > 0) seen.storedInFarewell++;
      }
      if (seen.overAt < 0 && w.game.over) seen.overAt = w.tick;
      if (performance.now() - t0 > 240_000) {
        seen.guard = true;
        break;
      }
      await new Promise<void>((r) => setTimeout(r, 10));
    }
    if (seen.overAt < 0 && v.state().game.over) seen.overAt = v.state().tick;
    return seen;
  });
/** The same leaving with every tick stepped by the test (vrPoker.step), 30 at a time: no frame of the page is needed for the night to be kept. */
const leaveStepped = (page: BrowserPage) =>
  page.evaluate(() => {
    const v = (window as any).vrPoker;
    const seen = { pressedAt: v.state().tick, leftAt: -1, overAt: -1, setsBefore: (window as any).__sets, setsAtOver: -1, steps: 0 };
    v.press("watch.leave");
    for (let i = 0; i < 200 && !v.state().game.over; i++) {
      v.step(i === 0 ? 1 : 30);
      seen.steps++;
      if (seen.leftAt < 0 && v.state().game.view?.nightOver) seen.leftAt = v.state().tick;
    }
    if (v.state().game.over) seen.overAt = v.state().tick;
    // Read in the same call as the last step: no frame has been drawn since.
    seen.setsAtOver = (window as any).__sets;
    return seen;
  });
const stoodUp = (page: BrowserPage) => page.waitForFunction(() => !(window as any).vrPoker.seated() && document.body.dataset.page === "first", null, { timeout: 120_000 });
const tickPast = (page: BrowserPage, tick: number) => page.waitForFunction((t) => (window as any).vrPoker.state().tick >= t, tick, { timeout: 120_000 });

/** One browser and one page at a time (the software GPU's memory): opened for a describe, closed after it. */
const opened = (refuse: boolean) => {
  const held: { browser: Browser | null; page: BrowserPage | null; errors: string[] } = { browser: null, page: null, errors: [] };
  beforeAll(async () => {
    const o = await launch({ width: 1280, height: 720 });
    held.browser = o.browser;
    held.page = o.page;
    o.page.setDefaultTimeout(180_000);
    o.page.on("pageerror", (e: Error) => held.errors.push(String(e)));
    await o.page.addInitScript(counted, refuse);
    await load(o.page);
  }, 400_000);
  afterAll(async () => {
    if (held.browser) await closeBrowser(held.browser);
  });
  return held;
};

describe("the real page: a night left, kept once, and sat down to again (B8396, B8399, B8405)", () => {
  const held = opened(false);
  const errors = held.errors;
  let first: BrowserPage;
  beforeAll(() => {
    first = held.page!;
  });

  it("unstepped: the farewell runs seated to game.over, the night is written once, the second Sit down is night 2 from tick 0 and plays on; a reload is night 3", async () => {
    const t0 = Date.now();
    const sat = await sit(first);
    expect(sat).toMatchObject({ seed: SEED, nights: 0, stored: null, sets: 0, over: false, started: true });
    await tickPast(first, 120);
    const left = await leaveUnstepped(first);
    await stoodUp(first);
    const after = await look(first);
    console.log(`MEASURED unstepped, seed ${SEED}: leave pressed at tick ${left.pressedAt}, nightOver seen at ${left.leftAt}, game.over seen at ${left.overAt}, ${left.looksInFarewell} looks in the farewell (stood up in ${left.stoodInFarewell}, written in ${left.storedInFarewell}); stood at tick ${after.tick}; ${Date.now() - t0} ms`);
    expect(left.guard).toBe(false);
    expect(left.leftAt).toBeGreaterThan(left.pressedAt);
    expect(left.overAt).toBeGreaterThan(left.leftAt + 60);
    expect(left.looksInFarewell).toBeGreaterThan(0);
    expect(left.stoodInFarewell).toBe(0);
    expect(left.storedInFarewell).toBe(0);
    expect(after).toMatchObject({ seated: false, page: "first", over: true, nights: 1, stored: 1, sets: 1 });
    expect(after.say.length).toBeGreaterThan(0);
    // Stood up: no tick runs.
    await first.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
    expect((await look(first)).tick).toBe(after.tick);

    // "Sit down" again in the same page: a fresh night, the same named seed, from what the first left.
    const again = await sit(first);
    expect(again.tick).toBeLessThan(after.tick);
    expect(again).toMatchObject({ seed: SEED, seated: true, page: "seated", over: false, nightOver: false, started: true, nights: 1, sets: 1 });
    await tickPast(first, again.tick + 120);
    const playing = await look(first);
    expect(playing).toMatchObject({ seated: true, page: "seated", over: false, sets: 1 });

    // Left again: kept once more, as night 2.
    const left2 = await leaveUnstepped(first);
    await stoodUp(first);
    const after2 = await look(first);
    expect(left2.guard).toBe(false);
    expect(left2.stoodInFarewell).toBe(0);
    expect(after2).toMatchObject({ seated: false, over: true, nights: 2, stored: 2, sets: 2 });

    // The page loaded anew in the same browser: night 3 from the storage.
    await load(first);
    const reloaded = await sit(first);
    expect(reloaded).toMatchObject({ seed: SEED, nights: 2, stored: 2, sets: 0, over: false });
    expect(errors).toEqual([]);
    console.log(`MEASURED unstepped whole bar: ${Date.now() - t0} ms; second sit at tick ${again.tick}, second night over at ${left2.overAt}`);
  }, 900_000);

  it("stepped: the tick that ends the night writes it, with no frame drawn; standing up writes nothing more; Sit down again follows real time", async () => {
    const before = await look(first);
    expect(before).toMatchObject({ seated: true, nights: 2, sets: 0 });
    const left = await leaveStepped(first);
    console.log(`MEASURED stepped, seed ${SEED}: leave pressed at tick ${left.pressedAt}, nightOver at ${left.leftAt}, game.over by tick ${left.overAt} in ${left.steps} steps; writes ${left.setsBefore} before, ${left.setsAtOver} at the over step`);
    expect(left.leftAt).toBe(left.pressedAt + 1);
    expect(left.overAt).toBeGreaterThan(left.leftAt + 60);
    expect(left.setsAtOver).toBe(left.setsBefore + 1);
    await stoodUp(first);
    const after = await look(first);
    expect(after).toMatchObject({ seated: false, over: true, nights: 3, stored: 3, sets: 1 });
    const again = await sit(first);
    expect(again).toMatchObject({ seed: SEED, nights: 3, over: false, sets: 1 });
    expect(again.tick).toBeLessThan(after.tick);
    await tickPast(first, again.tick + 60);
    expect(await look(first)).toMatchObject({ seated: true, page: "seated", sets: 1 });
    expect(errors).toEqual([]);
  }, 600_000);
});

describe("the real page where the browser's storage is refused (an embedded preview, a private window)", () => {
  const held = opened(true);
  it("storage that throws on every read and write: no page error, night 2 on the second Sit down in the same page, night 1 after a reload", async () => {
    const page = held.page!;
    const own = held.errors;
    const sat = await sit(page);
    expect(sat).toMatchObject({ nights: 0, stored: null, over: false });
    const left = await leaveStepped(page);
    expect(left.overAt).toBeGreaterThan(left.leftAt);
    // One write was tried, and refused.
    expect(left.setsAtOver).toBe(left.setsBefore + 1);
    await stoodUp(page);
    const again = await sit(page);
    expect(again).toMatchObject({ seed: SEED, seated: true, nights: 1, stored: null, over: false, sets: 1 });
    await tickPast(page, again.tick + 60);
    expect(await look(page)).toMatchObject({ seated: true, page: "seated" });
    await load(page);
    const reloaded = await sit(page);
    expect(reloaded).toMatchObject({ nights: 0, stored: null, over: false });
    expect(own).toEqual([]);
  }, 900_000);
});

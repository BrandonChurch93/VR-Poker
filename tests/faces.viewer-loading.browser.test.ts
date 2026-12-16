// Start from the actual URL. Withhold a response rather than depending on
// network speed, and observe the browser's media clock, not a stub decoder.
import { expect, it } from "vitest";
import { createServer } from "vite";
import type { Browser, Page, Route } from "playwright-core";
// @ts-expect-error JavaScript helpers shared with the capture tools
import { closeBrowser, launch } from "../tools/lib/browser.mjs";
// @ts-expect-error JavaScript server utility
import { freePort } from "../tools/lib/page.mjs";
import type { FaceViewer } from "../src/faces/viewer";

type FacePage = Window & {
  vrPoker: { ready: Promise<void>; viewer(): Promise<FaceViewer> };
  observedVoices: HTMLMediaElement[];
  previousRow: Promise<void>;
};

it("does not lose an early Play press to a silent row or let an old response replace a new selection", async () => {
  const port = await freePort();
  const server = await createServer({
    server: { host: "127.0.0.1", port, strictPort: true, hmr: false, watch: null },
    logLevel: "silent", clearScreen: false,
  });
  let browser: Browser | undefined;
  const blocked: Route[] = [];
  try {
    await server.listen();
    const opened: { browser: Browser; page: Page } = await launch({ width: 960, height: 540, frameLimit: true });
    browser = opened.browser;
    const { page } = opened;
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.addInitScript(() => {
      const win = window as unknown as FacePage;
      win.observedVoices = [];
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        win.observedVoices.push(this);
        return play.call(this);
      };
    });
    await page.route(/\/faces\/C6\.(21|10)\.json$/, r => { blocked.push(r); });
    await page.goto(`http://127.0.0.1:${port}/?mode=face&man=Vince&line=C6.21`, { timeout: 90_000 });
    await expect.poll(() => blocked.length, { timeout: 60_000 }).toBe(1);
    const play = page.locator("#faces button", { hasText: "Play with sound" });
    const time = page.locator("#faces input[type=range]").first();
    const status = page.locator("#faces pre");
    await page.waitForFunction(() => document.querySelector("#faces pre")?.textContent?.includes("row C6.21:"));
    expect(await status.textContent()).toContain("Loading performance");
    expect(await status.textContent()).not.toContain("NO FILE");
    expect(await play.isDisabled()).toBe(true);
    expect(await time.isDisabled()).toBe(true);
    expect(await page.evaluate(() => (window as unknown as FacePage).observedVoices.length)).toBe(0);
    await blocked.shift()!.continue();
    await page.evaluate(async () => { await (window as unknown as FacePage).vrPoker.ready; });
    expect(await status.textContent()).toContain("silent false, timing from checked");
    expect(Number(await time.getAttribute("max"))).toBeCloseTo(235 / 60, 4);
    expect(await play.isEnabled()).toBe(true);
    // Resolve the viewer once outside the poll. A Promise is truthy even
    // when it will resolve to false, and must not satisfy waitForFunction.
    const viewer = await page.evaluateHandle(() => (window as unknown as FacePage).vrPoker.viewer());
    await play.click();
    const running = await page.waitForFunction(v => {
      const win = window as unknown as FacePage;
      const sound = win.observedVoices.at(-1);
      const line = v.face()?.line;
      if (!sound || sound.paused || !(sound.currentTime > 0) ||
          line?.id !== "C6.21" || line.state !== "playing" || !(line.frame > 0)) return false;
      return { active: win.observedVoices.filter(a => !a.paused).length, row: line.id };
    }, viewer, { timeout: 60_000 });
    expect(await running.jsonValue()).toEqual({ active: 1, row: "C6.21" });
    await running.dispose();
    await viewer.dispose();
    await page.locator("#faces button", { hasText: "Stop" }).click();
    expect(await page.evaluate(() => (window as unknown as FacePage).observedVoices.every(v => v.paused))).toBe(true);

    await page.evaluate(async () => {
      const win = window as unknown as FacePage;
      const viewer = await win.vrPoker.viewer();
      win.previousRow = viewer.setLine("C6.10");
      await viewer.play();
    });
    await expect.poll(() => blocked.length, { timeout: 30_000 }).toBe(1);
    expect(await play.isDisabled()).toBe(true);
    await page.evaluate(async () => {
      const v = await (window as unknown as FacePage).vrPoker.viewer();
      await v.setMan("Sal");
      await v.setLine("D2.10");
      v.setStepped(false);
      v.at(0.5);
    });
    await blocked.shift()!.continue();
    const readout = await page.evaluate(async () => {
      const win = window as unknown as FacePage;
      await win.previousRow;
      const v = await win.vrPoker.viewer();
      v.draw();
      return { text: document.querySelector("#faces pre")?.textContent, frame: v.face()?.line.frame };
    });
    expect(readout.text).toContain("row D2.10:");
    expect(readout.text).toContain("smooth");
    expect(readout.frame).toBeCloseTo(30);
    expect(await play.isEnabled()).toBe(true);
    expect(await time.isEnabled()).toBe(true);
    await page.evaluate(async () => {
      const v = await (window as unknown as FacePage).vrPoker.viewer();
      await v.setLine("missing-row");
      v.draw();
    });
    expect(await status.textContent()).toContain("row missing-row: NO FILE");
    expect(errors).toEqual([]);
  } finally {
    for (const r of blocked) await r.abort().catch(() => {});
    if (browser) await closeBrowser(browser);
    if (server.httpServer && "closeAllConnections" in server.httpServer) server.httpServer.closeAllConnections();
    await server.close();
  }
}, 240_000);

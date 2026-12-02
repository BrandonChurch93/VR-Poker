// The real page at a desktop, in the workspace's headless browser (a desktop browser, not a headset): after
// "Sit down" the view rests on room.v1's line, the player's own cards lie low in the picture under the page's
// note, and a real press there still takes them. Ticks are stepped by the test; nothing waits on wall time.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createServer, type ViteDevServer } from "vite";
import type { Browser, Page as BrowserPage } from "playwright-core";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { launch } from "../tools/lib/browser.mjs";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { freePort } from "../tools/lib/page.mjs";

interface Read {
  tick: number;
  actor: string | null;
  what: string | null;
  holds: [string | null, string | null];
}
describe("the seated page at a desktop", () => {
  let server: ViteDevServer;
  let browser: Browser;
  let page: BrowserPage;
  const errors: string[] = [];
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const read = (): Promise<Read> =>
    page.evaluate(() => {
      const w = (window as any).vrPoker.state();
      const p = w.game.pending;
      return { tick: w.tick, actor: p ? p.actor : null, what: p ? p.what : null, holds: [w.hands.left.holds, w.hands.right.holds] };
    });
  const step = (n: number) => page.evaluate((k) => void (window as any).vrPoker.step(k), n);
  const until = async (what: string) => {
    let s = await read();
    for (let i = 0; i < 400 && !(s.actor === "You" && s.what === what); i++) {
      await step(30);
      s = await read();
    }
    return s;
  };

  beforeAll(async () => {
    const port = await freePort();
    server = await createServer({ server: { port, strictPort: true, host: "127.0.0.1", hmr: false, watch: null }, logLevel: "silent", clearScreen: false });
    await server.listen();
    const opened = await launch({ width: 1280, height: 720 });
    browser = opened.browser;
    page = opened.page;
    page.on("pageerror", (e: Error) => errors.push(String(e)));
    await page.goto(`http://127.0.0.1:${port}/?seed=2`, { waitUntil: "load" });
    await page.waitForFunction(() => (window as any).vrPoker?.ready);
    await page.evaluate(() => (window as any).vrPoker.ready);
    await page.click("#sit");
    await page.waitForFunction(() => (window as any).vrPoker.seated());
  }, 120_000);
  afterAll(async () => {
    await browser?.close();
    await server?.close();
  });

  it("rests on room.v1's line, and a press on the player's own cards under the note takes them", async () => {
    await until("ante");
    await page.keyboard.press("a");
    const turn = await until("turn");
    expect(turn.what).toBe("turn");
    // Given as text, so that the page's own import of the table's module runs in the page as it is written.
    const at = (await page.evaluate(`(async () => {
      const table = await import("/src/scenes/table/index.ts");
      const v = window.vrPoker;
      const w = v.state();
      const [x, y, z, qw] = w.hands.head.q;
      const down = (Math.atan2(2 * (y * z - qw * x), Math.hypot(2 * (x * z + qw * y), 1 - 2 * (x * x + y * y))) * 180) / Math.PI;
      const row = table.cardsAt(w.things, "row", "You");
      const scr = v.mouseAt(row[0].p);
      const box = document.getElementById("view").getBoundingClientRect();
      const px = [box.left + ((scr[0] + 1) / 2) * box.width, box.top + ((1 - scr[1]) / 2) * box.height];
      const note = document.getElementById("note").getBoundingClientRect();
      return { down, cards: row.length, scr, px, underNote: px[0] >= note.left && px[0] <= note.right && px[1] >= note.top && px[1] <= note.bottom };
    })()`)) as { down: number; cards: number; scr: [number, number]; px: [number, number]; underNote: boolean };
    /* eslint-enable @typescript-eslint/no-explicit-any */
    expect(at.down).toBeCloseTo(10.1, 1);
    expect(at.cards).toBe(5);
    // the middle of the first card is in the picture, low, and under the note
    expect(at.scr[1]).toBeGreaterThan(-1);
    expect(at.scr[1]).toBeLessThan(-0.7);
    expect(at.underNote).toBe(true);
    await page.mouse.move(at.px[0], at.px[1]);
    await step(20);
    expect((await read()).holds).toEqual([null, null]);
    await page.mouse.down();
    await step(300);
    expect((await read()).holds).toEqual([null, "fan.You"]);
    await page.mouse.up();
    await step(60);
    expect(errors).toEqual([]);
  }, 240_000);
});

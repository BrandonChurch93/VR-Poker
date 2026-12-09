// A sound list with a bad row, on the real page (the lead's ruling B114), in the workspace's headless
// browser (a desktop browser, not a headset). The sound's check at load (src/sound, the manager's call M39)
// stops prepare() with a SoundListError when a row that plays through a band has a loudness and no
// lufsAfterBand. The page builds nothing for it: the rejection takes the road a wrong config takes. The note
// reads copy.loadFailed and then the reason's own sentence, which names the row, and window.vrPoker.failed
// carries the same words for a helper command. The list given here is the shipped one with that one number
// taken out of one row; no file of the repo is written. Nothing is played and nobody hears a sound.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createServer, type ViteDevServer } from "vite";
import type { Browser, Page as BrowserPage } from "playwright-core";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { launch } from "../tools/lib/browser.mjs";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { freePort } from "../tools/lib/page.mjs";
import { config } from "../src/core/config";
import { copy } from "../src/copy";

/* eslint-disable @typescript-eslint/no-explicit-any */
describe("a sound list with a bad row, on the real page (B114)", () => {
  let server: ViteDevServer;
  let base = "";
  const open: Browser[] = [];
  /** The radio's first piece of music: it plays through the speaker's band. */
  const row = config.music.radio[0].id;

  /** Opens the real page; `list` is given in the place of the site's own list when it is not null. */
  const openPage = async (list: string | null): Promise<BrowserPage> => {
    const opened = await launch({ width: 1280, height: 720 });
    open.push(opened.browser);
    const page: BrowserPage = opened.page;
    if (list !== null) await page.route("**/audio/manifest.json", (route: { fulfill(r: object): Promise<void> }) => route.fulfill({ contentType: "application/json", body: list }));
    await page.goto(`${base}/?seed=2`, { waitUntil: "load" });
    return page;
  };
  const read = (page: BrowserPage) =>
    page.evaluate(async () => {
      const v = (window as any).vrPoker;
      const ready: string = await v.ready.then(
        () => "ready",
        (e: unknown) => `rejected: ${e instanceof Error ? e.message : String(e)}`,
      );
      return { failed: (v.failed ?? null) as string | null, ready, note: document.getElementById("note")?.textContent ?? null, page: document.body.dataset.page ?? null, say: document.querySelector("#panel p")?.textContent ?? null };
    });

  beforeAll(async () => {
    const port = await freePort();
    server = await createServer({ server: { port, strictPort: true, host: "127.0.0.1", hmr: false, watch: null }, logLevel: "silent", clearScreen: false });
    await server.listen();
    base = `http://127.0.0.1:${port}`;
  }, 120_000);
  // B4198 (3c), a TEST change, the same as tests/page.contextlost's (fc4f7f78): the browsers and the server are
  // closed inside the last case's own body and its own limit when the file is read whole; this hook then has
  // nothing left to close. No limit is changed. Why: in a read of the whole page group (Dec 8, 2026, the third
  // reader's, STATED by the lead) both cases passed and the file was marked failed about 10 s after its last
  // case. A read that leaves the last case out still closes here, under the hook's own 10 s.
  let closed = false;
  const closeAll = async () => {
    if (closed) return;
    closed = true;
    // Each browser this test started is closed by its own handle (B130).
    for (const browser of open) await browser.close();
    await server?.close();
  };
  afterAll(async () => {
    await closeAll();
  });

  it("the note reads copy.loadFailed and the reason's sentence naming the row, and window.vrPoker.failed carries it", async () => {
    const list = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
    const pieces: Record<string, unknown>[] = list.items[row].pieces;
    // The shipped row is whole: it has both numbers. The bad row is the same row with lufsAfterBand taken out.
    expect(pieces.length).toBeGreaterThan(0);
    for (const piece of pieces) {
      expect(typeof piece.lufs, row).toBe("number");
      expect(typeof piece.lufsAfterBand, row).toBe("number");
      delete piece.lufsAfterBand;
    }
    const page = await openPage(JSON.stringify(list));
    await page.waitForFunction(() => typeof (window as any).vrPoker?.failed === "string", null, { timeout: 90_000 });
    const got = await read(page);
    console.log(`a bad row (${row}): the note reads ${JSON.stringify(got.note)}; the page's state "${got.page}", its sentence ${JSON.stringify(got.say)}`);
    const failed = got.failed ?? "";
    // copy.loadFailed, one space, then the reason's sentence.
    expect(failed.startsWith(`${copy.loadFailed} `)).toBe(true);
    const reason = failed.slice(copy.loadFailed.length + 1);
    expect(reason).toContain(row);
    expect(reason).toContain("lufsAfterBand");
    // The note shows the same words, and the page's promise is rejected with them.
    expect(got.note).toBe(failed);
    expect(got.ready).toBe(`rejected: ${failed}`);
  }, 180_000);

  it("with the shipped list as it is, the same page starts and nothing has failed", async () => {
    try {
    const page = await openPage(readFileSync("public/audio/manifest.json", "utf8"));
    await page.waitForFunction(() => (window as any).vrPoker?.ready, null, { timeout: 90_000 });
    const got = await read(page);
    expect(got.ready).toBe("ready");
    expect(got.failed).toBeNull();
    expect(got.note ?? "").not.toContain(copy.loadFailed);
    } finally {
      // The last case: the close is inside this body and this case's limit (B4198 (3c)); the lines above are
      // left at their own indent so that the change reads as these few lines.
      await closeAll();
    }
  }, 180_000);
});

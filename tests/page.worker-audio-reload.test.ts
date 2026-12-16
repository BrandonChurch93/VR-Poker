import { it, expect } from "vitest";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
// @ts-expect-error Node build tool
import { packDistAssets } from "../tools/pack-assets.mjs";
// @ts-expect-error Node host tool
import { serve } from "../tools/hostcheck.mjs";
// @ts-expect-error Node browser tool
import { launch } from "../tools/lib/browser.mjs";

// A zero-byte or short 200 can be in Cache Storage even when the server
// sends no-store. Exercise the worker actually written by the packer, not
// just the options our fetch stub sees. This is the standalone XR site.
it("B9288: one reload replaces a damaged audio pack and normal visits remain warm", async () => {
  const dir = mkdtempSync(join(tmpdir(), "poker-worker-audio-"));
  try {
    mkdirSync(join(dir, "audio/opus/voice"), { recursive: true });
    writeFileSync(join(dir, "audio/opus/voice/A1.01.ogg"), "the entire line");
    const { cacheName } = packDistAssets({ distDir: dir, commitSha: "workerproof" });
    const file: string = JSON.parse(readFileSync(join(dir, "packs/manifest.json"), "utf8")).audioPacks[0];
    expect(file).toMatch(/^packs\/audio-/);
    writeFileSync(join(dir, "index.html"), '<!doctype html><title>Pack recovery</title>');
    const host = await serve(dir);
    try {
      const { page, close } = await launch({ width: 320, height: 180, frameLimit: true });
      try {
        await page.goto(host.address);
        await page.evaluate(async () => {
          await navigator.serviceWorker.register("./sw.js");
          await navigator.serviceWorker.ready;
        });
        await page.waitForFunction(() => !!navigator.serviceWorker.controller);
        const read = await page.evaluate(async ({ file, cacheName }: { file: string; cacheName: string }) => {
          const c = await caches.open(cacheName);
          await c.put(file, new Response("the"));
          const warm = await (await fetch(file)).text();
          const retry = await (await fetch(file, { cache: "reload" })).text();
          return { warm, retry };
        }, { file, cacheName });
        expect(read).toEqual({ warm: "the", retry: "the entire line" });
        expect(host.asked.has(file)).toBe(true);
        await page.waitForFunction(async ({ file, cacheName }: { file: string; cacheName: string }) =>
          (await (await (await caches.open(cacheName)).match(file))?.text()) === "the entire line",
          { file, cacheName }, { timeout: 5000 });
        // If another request goes to the host instead of the worker, it sees other bytes.
        writeFileSync(join(dir, file), "a different line");
        expect(await page.evaluate(async (name: string) => (await fetch(name)).text(), file)).toBe("the entire line");
      } finally {
        await close();
      }
    } finally {
      await host.close();
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}, 60_000);

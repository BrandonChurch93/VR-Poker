// B2523 (2) & (3): Live-path shader check off + async pre-compile during load, and omitting
// the 1 px gl.readPixels sync stall on live frames alone (capture mode and still() keep both).
// Bars:
//   (a) On a live load (?seed=1987, rough), shader compile/link/infoLog time before Sit down
//       is under 1,000 ms on SwiftShader, with 0 getProgramInfoLog / getShaderInfoLog calls,
//       0 live-frame 1x1 gl.readPixels calls, and 0 console/page errors.
//   (b) Capture mode (?mode=capture) keeps checkShaderErrors on and keeps the 1x1 readPixels sync.
//   (c) Stills after Sit down are byte-for-byte equal with vs without the live-path changes on
//       both rough and film tiers.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import crypto from "node:crypto";
import { createServer, type ViteDevServer } from "vite";
import type { Browser, BrowserContext } from "playwright-core";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { launch } from "../tools/lib/browser.mjs";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { freePort } from "../tools/lib/page.mjs";

interface GlProbe {
  compileShaderMs: number;
  linkProgramMs: number;
  getProgramInfoLogMs: number;
  getShaderInfoLogMs: number;
  getProgramInfoLogCalls: number;
  getShaderInfoLogCalls: number;
  getProgramParameterLinkCalls: number;
  readPixels1x1Calls: number;
  programCount: number;
}

const GL_PROBE_SCRIPT = () => {
  const probe: GlProbe = {
    compileShaderMs: 0,
    linkProgramMs: 0,
    getProgramInfoLogMs: 0,
    getShaderInfoLogMs: 0,
    getProgramInfoLogCalls: 0,
    getShaderInfoLogCalls: 0,
    getProgramParameterLinkCalls: 0,
    readPixels1x1Calls: 0,
    programCount: 0,
  };
  (window as unknown as { __glProbe: GlProbe }).__glProbe = probe;
  const proto = WebGL2RenderingContext.prototype;

  const origCompile = proto.compileShader;
  proto.compileShader = function (shader: WebGLShader) {
    const t0 = performance.now();
    const r = origCompile.call(this, shader);
    probe.compileShaderMs += performance.now() - t0;
    return r;
  };

  const origLink = proto.linkProgram;
  proto.linkProgram = function (program: WebGLProgram) {
    const t0 = performance.now();
    const r = origLink.call(this, program);
    probe.linkProgramMs += performance.now() - t0;
    probe.programCount++;
    return r;
  };

  const origProgLog = proto.getProgramInfoLog;
  proto.getProgramInfoLog = function (program: WebGLProgram) {
    const t0 = performance.now();
    const r = origProgLog.call(this, program);
    probe.getProgramInfoLogMs += performance.now() - t0;
    probe.getProgramInfoLogCalls++;
    return r;
  };

  const origShaderLog = proto.getShaderInfoLog;
  proto.getShaderInfoLog = function (shader: WebGLShader) {
    const t0 = performance.now();
    const r = origShaderLog.call(this, shader);
    probe.getShaderInfoLogMs += performance.now() - t0;
    probe.getShaderInfoLogCalls++;
    return r;
  };

  const origProgParam = proto.getProgramParameter;
  proto.getProgramParameter = function (program: WebGLProgram, pname: GLenum) {
    if (pname === 0x8b82) probe.getProgramParameterLinkCalls++;
    return origProgParam.call(this, program, pname);
  };

  const origReadPixels = proto.readPixels;
  proto.readPixels = function (...args: unknown[]) {
    if (args[2] === 1 && args[3] === 1) probe.readPixels1x1Calls++;
    return (origReadPixels as (...a: unknown[]) => void).apply(this, args);
  };
};

const sha256 = (data: string) => crypto.createHash("sha256").update(data).digest("hex");

describe("B2523 (2) & (3): live first-frame shader compile and 1 px read", () => {
  let server: ViteDevServer;
  let browser: Browser;
  let baseUrl: string;

  beforeAll(async () => {
    const port = await freePort();
    server = await createServer({
      server: { port, strictPort: true, host: "127.0.0.1", hmr: false, watch: null },
      logLevel: "silent",
      clearScreen: false,
    });
    await server.listen();
    baseUrl = `http://127.0.0.1:${port}`;
    const opened = await launch({ width: 1280, height: 720 });
    browser = opened.browser;
    await opened.page.close();
  }, 60_000);

  afterAll(async () => {
    await browser?.close();
    await server?.close();
  }, 60_000);

  const openFresh = async (opts?: { disableTrial?: boolean }): Promise<{ ctx: BrowserContext; errors: string[]; page: Awaited<ReturnType<BrowserContext["newPage"]>> }> => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(120_000);
    const errors: string[] = [];
    page.on("pageerror", (e: Error) => errors.push(`pageerror: ${String(e)}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
    });
    await page.addInitScript(GL_PROBE_SCRIPT);
    if (opts?.disableTrial) {
      await page.addInitScript(() => {
        (window as unknown as { __vrPokerFirstFrameTrial?: boolean }).__vrPokerFirstFrameTrial = false;
      });
    }
    return { ctx, page, errors };
  };

  it("live path skips shader error checks, compiles under 1,000 ms before Sit down, omits live 1 px readPixels, and logs 0 errors", async () => {
    const { ctx, page, errors } = await openFresh();
    try {
      await page.goto(`${baseUrl}/?seed=1987`, { waitUntil: "load" });
      await page.waitForFunction(
        () => document.body.getAttribute("data-picture") === "game",
        undefined,
        { polling: 50, timeout: 90_000 },
      );
      const probe = await page.evaluate(() => (window as unknown as { __glProbe: GlProbe }).__glProbe);
      const shaderTotalMs = probe.compileShaderMs + probe.linkProgramMs + probe.getProgramInfoLogMs + probe.getShaderInfoLogMs;
      console.log(
        `B2523 live rough MEASURED: programs=${probe.programCount} total=${shaderTotalMs.toFixed(1)}ms ` +
          `(compile=${probe.compileShaderMs.toFixed(1)}ms link=${probe.linkProgramMs.toFixed(1)}ms ` +
          `progLog=${probe.getProgramInfoLogMs.toFixed(1)}ms/${probe.getProgramInfoLogCalls} ` +
          `shaderLog=${probe.getShaderInfoLogMs.toFixed(1)}ms/${probe.getShaderInfoLogCalls}) ` +
          `readPixels1x1=${probe.readPixels1x1Calls}`,
      );
      expect(errors).toEqual([]);
      expect(probe.getProgramInfoLogCalls).toBe(0);
      expect(probe.getShaderInfoLogCalls).toBe(0);
      expect(probe.readPixels1x1Calls).toBe(0);
      expect(shaderTotalMs).toBeLessThan(1000);
    } finally {
      await ctx.close();
    }
  }, 120_000);

  it("capture mode keeps checkShaderErrors on and keeps the 1 px readPixels sync read", async () => {
    const { ctx, page, errors } = await openFresh();
    try {
      await page.goto(`${baseUrl}/?mode=capture&preset=night.first&seed=1987&tier=rough`, { waitUntil: "load" });
      await page.waitForFunction(() => (window as unknown as { vrPoker?: { ready?: Promise<unknown> } }).vrPoker?.ready);
      await page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);
      await page.evaluate(() => (window as unknown as { vrPoker: { still: (v: string) => string } }).vrPoker.still("eyes"));
      const probe = await page.evaluate(() => (window as unknown as { __glProbe: GlProbe }).__glProbe);
      expect(errors).toEqual([]);
      expect(probe.getProgramInfoLogCalls).toBeGreaterThan(0);
      expect(probe.readPixels1x1Calls).toBeGreaterThan(0);
    } finally {
      await ctx.close();
    }
  }, 120_000);

  for (const tier of ["rough", "film"] as const) {
    it(`still after Sit down is byte-for-byte equal with and without the live-path changes (${tier})`, async () => {
      const captureLive = async (disableTrial: boolean) => {
        const { ctx, page, errors } = await openFresh({ disableTrial });
        try {
          const t0 = Date.now();
          // Start on rough so only a single film frame is drawn on SwiftShader after Sit down;
          // setTier("film") rebuilds the film scene and runs compileAsync on the live path.
          await page.goto(`${baseUrl}/?seed=1987${tier === "film" ? "&w=160&h=90" : ""}`, { waitUntil: "load" });
          await page.waitForFunction(
            () => document.body.getAttribute("data-picture") === "game",
            undefined,
            { polling: 50, timeout: 120_000 },
          );
          const readyMs = Date.now() - t0;
          const png = await page.evaluate(async (targetTier: "rough" | "film") => {
            const v = (window as unknown as {
              vrPoker: {
                sit: () => number;
                stand: () => void;
                step: (n: number) => unknown;
                setTier: (t: string) => Promise<string>;
                still: (view: string) => string;
              };
            }).vrPoker;
            if (targetTier === "film") await v.setTier("film");
            v.sit();
            v.step(1);
            return v.still("eyes");
          }, tier);
          console.log(`B2523 still ${tier} disableTrial=${disableTrial}: ready=${readyMs}ms total=${Date.now() - t0}ms`);
          expect(errors).toEqual([]);
          return png;
        } finally {
          await ctx.close();
        }
      };

      const withTrial = await captureLive(false);
      const withoutTrial = await captureLive(true);
      console.log(`B2523 still ${tier} MEASURED: with=${sha256(withTrial)} without=${sha256(withoutTrial)} bytes=${withTrial.length}`);
      expect(sha256(withTrial)).toBe(sha256(withoutTrial));
      expect(withTrial).toBe(withoutTrial);
    }, 420_000);
  }

  it("B2599 (2): baked pictures and all 11 tier .glb fetches start in parallel beside sound.prepare with 0 duplicate .glb fetches", async () => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await ctx.newPage();
    try {
      const cdp = await ctx.newCDPSession(page);
      await cdp.send("Network.enable");
      await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
      await page.addInitScript(() => {
        performance.setResourceTimingBufferSize(3000);
      });
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      page.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text());
      });

      await page.goto(`${baseUrl}/?seed=1987`, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => document.body?.dataset?.picture === "game", undefined, {
        polling: 50,
        timeout: 120_000,
      });

      const timing = await page.evaluate(() => {
        const entries = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
        const manifest = entries.find((e) => e.name.includes("audio/manifest.json"));
        const baked = entries.find((e) => e.name.includes("baked/manifest.json"));
        const glbs = entries
          .filter((e) => e.name.endsWith(".glb"))
          .map((e) => ({ name: e.name.split("/").pop() ?? e.name, start: e.startTime, end: e.responseEnd }));
        return {
          manifestStart: manifest?.startTime ?? -1,
          bakedStart: baked?.startTime ?? -1,
          glbs,
        };
      });

      expect(errors).toEqual([]);
      expect(timing.manifestStart, "audio/manifest.json must be requested").toBeGreaterThan(0);
      expect(timing.bakedStart, "baked/manifest.json must be requested").toBeGreaterThan(0);
      expect(timing.glbs.length, "all 11 tier .glb files must be fetched exactly once").toBe(11);
      const uniqueNames = new Set(timing.glbs.map((g) => g.name));
      expect(uniqueNames.size, "no .glb may be fetched twice").toBe(11);

      const glbStarts = timing.glbs.map((g) => g.start);
      const minGlb = Math.min(...glbStarts);
      const maxGlb = Math.max(...glbStarts);
      const bakedLag = timing.bakedStart - timing.manifestStart;
      const glbSpread = maxGlb - minGlb;
      const glbLag = maxGlb - timing.manifestStart;

      console.log(
        `B2599 (2) MEASURED startup order: manifestStart=${timing.manifestStart.toFixed(1)}ms ` +
          `bakedLag=${bakedLag.toFixed(1)}ms glbSpread=${glbSpread.toFixed(1)}ms glbLag=${glbLag.toFixed(1)}ms`,
      );

      expect(bakedLag, "baked/manifest.json must start beside sound.prepare (within 250 ms)").toBeLessThan(250);
      expect(glbSpread, "all 11 .glb fetches must kick off together (within 250 ms)").toBeLessThan(250);
      expect(glbLag, "all 11 .glb fetches must start beside sound.prepare (within 250 ms)").toBeLessThan(250);
    } finally {
      await ctx.close();
    }
  }, 180_000);
});

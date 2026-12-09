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

  // B4241 (1), a TEST change, the same as tests/page.contextlost's (fc4f7f78) and tests/page.soundlist's
  // (d3731cbf): the browser and the server of this group are closed inside this group's last case's own body and its own limit when the
  // file is read whole; this hook then has nothing left to close. No limit is changed. Why: files of this shape
  // fell on "Hook timed out in 10000ms" in whole reads of the page group (Dec 8, 2026, the third reader's,
  // STATED by the lead); this file has not been seen to fall that way. A read that leaves the last case out
  // still closes here, under the hook's own limit.
  let closed = false;
  const closeAll = async () => {
    if (closed) return;
    closed = true;
    await browser?.close();
    await server?.close();
  };
  afterAll(async () => {
    await closeAll();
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

  it("B2806: frames of 11 ms for 600 frames give 0 fenceSync calls", async () => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    try {
      const page = await ctx.newPage();
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
      page.on("console", (m) => {
        if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
      });
      await page.addInitScript(() => {
        const w = window as unknown as Record<string, unknown>;
        const state = { active: false, now: 0, fenceCalls: 0, rafQueue: [] as FrameRequestCallback[] };
        w.__b2806 = state;
        const origNow = performance.now.bind(performance);
        performance.now = () => (state.active ? state.now : origNow());
        const origRaf = window.requestAnimationFrame.bind(window);
        let nextId = 100000;
        window.requestAnimationFrame = (cb: FrameRequestCallback) => {
          if (!state.active) return origRaf(cb);
          state.rafQueue.push(cb);
          return ++nextId;
        };
        const origFence = WebGL2RenderingContext.prototype.fenceSync;
        WebGL2RenderingContext.prototype.fenceSync = function (cond: number, flags: number) {
          if (state.active) state.fenceCalls++;
          return origFence.call(this, cond, flags);
        };
        const origGetSync = WebGL2RenderingContext.prototype.getSyncParameter;
        WebGL2RenderingContext.prototype.getSyncParameter = function (sync: WebGLSync, pname: number) {
          if (state.active && pname === this.SYNC_STATUS) return this.SIGNALED;
          return origGetSync.call(this, sync, pname);
        };
        for (const fn of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"] as const) {
          const orig = WebGL2RenderingContext.prototype[fn] as (...a: unknown[]) => unknown;
          (WebGL2RenderingContext.prototype as unknown as Record<string, unknown>)[fn] = function (...a: unknown[]) {
            if (state.active) return;
            return orig.apply(this, a);
          };
        }
        w.__b2806Run = (steps: readonly number[]) => {
          state.active = true;
          state.now = origNow();
          state.fenceCalls = 0;
          const perFrame: number[] = [];
          for (const dt of steps) {
            state.now += dt;
            const q = state.rafQueue.splice(0);
            const before = state.fenceCalls;
            for (const cb of q) cb(state.now);
            perFrame.push(state.fenceCalls - before);
          }
          state.active = false;
          return { totalFences: state.fenceCalls, perFrame };
        };
      });

      await page.goto(`${baseUrl}/?seed=1987&tier=rough`, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: boolean } }).vrPoker?.ready), {
        timeout: 120_000,
      });
      await page.waitForFunction(() => {
        const b = document.querySelector<HTMLButtonElement>("#sit");
        return Boolean(b && !b.disabled);
      }, { timeout: 120_000 });
      await page.evaluate(() => {
        const w = window as unknown as { __b2806: { active: boolean; now: number; rafQueue: FrameRequestCallback[] } };
        w.__b2806.now = performance.now();
        w.__b2806.active = true;
      });
      await page.click("#sit", { noWaitAfter: true });
      await page.waitForFunction(() => (window as unknown as { __b2806: { rafQueue: unknown[] } }).__b2806.rafQueue.length > 0, {
        timeout: 10_000,
      });
      const res = await page.evaluate(() => {
        const w = window as unknown as { __b2806Run: (steps: number[]) => { totalFences: number; perFrame: number[] } };
        return w.__b2806Run(Array.from({ length: 600 }, () => 11));
      });
      console.log(`B2806 11ms x 600 MEASURED: totalFences=${res.totalFences}`);
      expect(errors).toEqual([]);
      expect(res.totalFences).toBe(0);
    } finally {
      await ctx.close();
    }
  }, 180_000);

  it("B2806: frames of 3,000 ms arm a fence on each drawn frame, then turn off again below 33 ms", async () => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    try {
      const page = await ctx.newPage();
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
      page.on("console", (m) => {
        if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
      });
      await page.addInitScript(() => {
        const w = window as unknown as Record<string, unknown>;
        const state = { active: false, now: 0, fenceCalls: 0, rafQueue: [] as FrameRequestCallback[] };
        w.__b2806 = state;
        const origNow = performance.now.bind(performance);
        performance.now = () => (state.active ? state.now : origNow());
        const origRaf = window.requestAnimationFrame.bind(window);
        let nextId = 100000;
        window.requestAnimationFrame = (cb: FrameRequestCallback) => {
          if (!state.active) return origRaf(cb);
          state.rafQueue.push(cb);
          return ++nextId;
        };
        const origFence = WebGL2RenderingContext.prototype.fenceSync;
        WebGL2RenderingContext.prototype.fenceSync = function (cond: number, flags: number) {
          if (state.active) state.fenceCalls++;
          return origFence.call(this, cond, flags);
        };
        const origGetSync = WebGL2RenderingContext.prototype.getSyncParameter;
        WebGL2RenderingContext.prototype.getSyncParameter = function (sync: WebGLSync, pname: number) {
          if (state.active && pname === this.SYNC_STATUS) return this.SIGNALED;
          return origGetSync.call(this, sync, pname);
        };
        for (const fn of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"] as const) {
          const orig = WebGL2RenderingContext.prototype[fn] as (...a: unknown[]) => unknown;
          (WebGL2RenderingContext.prototype as unknown as Record<string, unknown>)[fn] = function (...a: unknown[]) {
            if (state.active) return;
            return orig.apply(this, a);
          };
        }
        w.__b2806Run = (steps: readonly number[]) => {
          state.active = true;
          state.now = origNow();
          state.fenceCalls = 0;
          const perFrame: number[] = [];
          for (const dt of steps) {
            state.now += dt;
            const q = state.rafQueue.splice(0);
            const before = state.fenceCalls;
            for (const cb of q) cb(state.now);
            perFrame.push(state.fenceCalls - before);
          }
          state.active = false;
          return { totalFences: state.fenceCalls, perFrame };
        };
      });

      await page.goto(`${baseUrl}/?seed=1987&tier=rough`, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: boolean } }).vrPoker?.ready), {
        timeout: 120_000,
      });
      await page.waitForFunction(() => {
        const b = document.querySelector<HTMLButtonElement>("#sit");
        return Boolean(b && !b.disabled);
      }, { timeout: 120_000 });
      await page.evaluate(() => {
        const w = window as unknown as { __b2806: { active: boolean; now: number; rafQueue: FrameRequestCallback[] } };
        w.__b2806.now = performance.now();
        w.__b2806.active = true;
      });
      await page.click("#sit", { noWaitAfter: true });
      await page.waitForFunction(() => (window as unknown as { __b2806: { rafQueue: unknown[] } }).__b2806.rafQueue.length > 0, {
        timeout: 10_000,
      });
      const res = await page.evaluate(() => {
        const w = window as unknown as { __b2806Run: (steps: number[]) => { totalFences: number; perFrame: number[] } };
        return w.__b2806Run([...Array.from({ length: 10 }, () => 3000), ...Array.from({ length: 20 }, () => 11)]);
      });
      const slowFrames = res.perFrame.slice(1, 10);
      const lastFastFrames = res.perFrame.slice(20);
      console.log(
        `B2806 3000ms->11ms MEASURED: slowFences=${slowFrames.reduce((a, b) => a + b, 0)}/${slowFrames.length} lastFastFences=${lastFastFrames.reduce((a, b) => a + b, 0)}/${lastFastFrames.length}`,
      );
      expect(errors).toEqual([]);
      expect(slowFrames.every((c) => c === 1)).toBe(true);
      expect(lastFastFrames.every((c) => c === 0)).toBe(true);
    } finally {
      await ctx.close();
    }
  }, 180_000);

  it("B2806: emulated Quest 3 headset session makes 0 fenceSync calls", async () => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    try {
      const page = await ctx.newPage();
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
      page.on("console", (m) => {
        if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
      });
      await page.addInitScript(() => {
        const w = window as unknown as Record<string, unknown>;
        const hs = { total: 0, inSession: 0, active: false };
        w.__hsFence = hs;
        const origFence = WebGL2RenderingContext.prototype.fenceSync;
        WebGL2RenderingContext.prototype.fenceSync = function (cond: number, flags: number) {
          hs.total++;
          if (hs.active) hs.inSession++;
          return origFence.call(this, cond, flags);
        };
      });
      await page.goto(`${baseUrl}/?xr=emulator&preset=hand.ante&seed=2&tier=rough&w=640&h=360`, { waitUntil: "load" });
      await page.waitForFunction(
        () =>
          Boolean(
            (window as unknown as { vrPoker?: { ready?: Promise<unknown> }; vrPokerEmulator?: unknown }).vrPoker?.ready &&
              (window as unknown as { vrPokerEmulator?: unknown }).vrPokerEmulator,
          ),
        { timeout: 120_000 },
      );
      await page.evaluate(async () => {
        const w = window as unknown as {
          vrPoker: { ready: Promise<unknown> };
          vrPokerEmulator: { pump: (n: number) => void };
        };
        await w.vrPoker.ready;
        for (let i = 0; i < 400 && document.body.dataset.picture !== "game"; i++) {
          await new Promise<void>((r) => queueMicrotask(r));
          w.vrPokerEmulator.pump(1);
        }
      });
      await page.waitForFunction(() => {
        const b = document.querySelector<HTMLButtonElement>("#sit");
        return Boolean(b && !b.disabled);
      }, { timeout: 120_000 });
      await page.evaluate(() => {
        (window as unknown as { __hsFence: { active: boolean } }).__hsFence.active = true;
      });
      await page.click("#sit");
      for (let i = 0; i < 400; i++) {
        const ok = await page.evaluate(async () => {
          await new Promise<void>((r) => queueMicrotask(r));
          const w = window as unknown as {
            vrPokerEmulator: { pump: (n: number) => void };
            vrPoker: { seated: () => boolean; headset: { state: () => { seat: unknown; head: unknown; presenting: boolean } } };
          };
          w.vrPokerEmulator.pump(1);
          const st = w.vrPoker.headset.state();
          return Boolean(st.seat && st.head && st.presenting && w.vrPoker.seated());
        });
        if (ok) break;
      }
      const hs = await page.evaluate(() => {
        const w = window as unknown as {
          vrPokerEmulator: { play: (n: number) => { frames: number } };
          __hsFence: { total: number; inSession: number };
        };
        const played = w.vrPokerEmulator.play(20);
        return { ...w.__hsFence, playedFrames: played.frames };
      });
      console.log(`B2806 headset fenceSync MEASURED: total=${hs.total} inSession=${hs.inSession} playedFrames=${hs.playedFrames}`);
      expect(errors).toEqual([]);
      expect(hs.playedFrames).toBe(20);
      expect(hs.inSession).toBe(0);
      expect(hs.total).toBe(0);
    } finally {
      await ctx.close();
      // This group's last case: the close is inside this body and this case's limit (B4241 (1)).
      await closeAll();
    }
  }, 180_000);
});

describe("B2931: headset teardown closes inside 10,000 ms at 1280x720", () => {
  it("browser.close() and server.close() finish inside 10,000 ms after headset.end() with 50 pump ticks at 1280x720", async () => {
    const port = await freePort();
    const srv = await createServer({
      server: { port, strictPort: true, host: "127.0.0.1", hmr: false, watch: null },
      logLevel: "silent",
      clearScreen: false,
      optimizeDeps: { include: ["iwer"] },
    });
    await srv.listen();
    const opened = await launch({ width: 1280, height: 720 });
    const br = opened.browser as Browser;
    const page = opened.page;
    let closed = false;
    try {
      await page.goto(`http://127.0.0.1:${port}/?xr=emulator&preset=hand.ante&seed=2&tier=rough&w=1280&h=720`, {
        waitUntil: "load",
      });
      await page.waitForFunction(
        () =>
          Boolean(
            (window as unknown as { vrPoker?: { ready?: Promise<unknown> }; vrPokerEmulator?: unknown }).vrPoker?.ready &&
              (window as unknown as { vrPokerEmulator?: unknown }).vrPokerEmulator,
          ),
        { timeout: 120_000 },
      );
      await page.evaluate(async () => {
        const w = window as unknown as {
          vrPoker: { ready: Promise<unknown> };
          vrPokerEmulator: { pump: (n: number) => void };
        };
        await w.vrPoker.ready;
        for (let i = 0; i < 400 && document.body.dataset.picture !== "game"; i++) {
          await new Promise<void>((r) => queueMicrotask(r));
          w.vrPokerEmulator.pump(1);
        }
      });
      await page.evaluate(() => {
        const e = (window as unknown as {
          vrPokerEmulator: {
            input: (m: string) => void;
            setHead: (h: { p: number[]; q: number[] }) => void;
            pump: (n: number) => void;
          };
        }).vrPokerEmulator;
        e.input("hand");
        e.setHead({ p: [0.2, 1.55, -0.3], q: [0, Math.sin((30 * Math.PI) / 360), 0, Math.cos((30 * Math.PI) / 360)] });
        e.pump(2);
      });
      await page.click("#sit");
      for (let i = 0; i < 400; i++) {
        const ok = await page.evaluate(async () => {
          await new Promise<void>((r) => queueMicrotask(r));
          const w = window as unknown as {
            vrPokerEmulator: { pump: (n: number) => void };
            vrPoker: { seated: () => boolean; headset: { state: () => { seat: unknown; head: unknown; presenting: boolean } } };
          };
          w.vrPokerEmulator.pump(1);
          const st = w.vrPoker.headset.state();
          return Boolean(st.seat && st.head && st.presenting && w.vrPoker.seated());
        });
        if (ok) break;
      }
      await page.evaluate(() => {
        (window as unknown as { vrPokerEmulator: { play: (n: number) => unknown } }).vrPokerEmulator.play(20);
      });
      await page.evaluate(async () => {
        const w = window as unknown as {
          vrPoker: { headset: { end: () => Promise<unknown> } };
          vrPokerEmulator: { pump: (n: number) => void };
        };
        const p = w.vrPoker.headset.end();
        for (let i = 0; i < 50; i++) {
          w.vrPokerEmulator.pump(1);
          await new Promise<void>((r) => queueMicrotask(r));
        }
        await p;
      });
      const t0 = performance.now();
      await br.close();
      const browserCloseMs = performance.now() - t0;
      const t1 = performance.now();
      await srv.close();
      const serverCloseMs = performance.now() - t1;
      closed = true;
      const totalMs = browserCloseMs + serverCloseMs;
      console.log(
        `B2931 1280x720 close MEASURED: browserCloseMs=${browserCloseMs.toFixed(0)} serverCloseMs=${serverCloseMs.toFixed(0)} totalMs=${totalMs.toFixed(0)}`,
      );
      expect(totalMs).toBeLessThan(10_000);
    } finally {
      if (!closed) {
        await br.close().catch(() => {});
        await srv.close().catch(() => {});
      }
    }
  }, 240_000);
});

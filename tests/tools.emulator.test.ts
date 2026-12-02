// THE EMULATOR'S FRAME PUMP NAMES A LOST WEBGL CONTEXT (the lead's word, Dec 2, 2026).
// The fault it names: in a whole run tests/engine.headset.test.ts once stopped with "Cannot read properties
// of null (reading '0')" inside the emulated session's frame (iwer, onDeviceFrame). That frame reads the
// context's clear colour, and a lost context gives null for it. Held here, in a real headless browser:
//   1. while the context is whole the pump hands frames on and the session's own callback runs;
//   2. after the context is made to lose itself (WEBGL_lose_context) the next step throws the plain
//      sentence, with the frame's number and the seconds since the session began, and hands nothing on;
//   3. the step after that throws it again: the pump does not go on and does not try again;
//   4. with the pump told of no session, the same lost context gives the session's own TypeError: that is
//      the fault as it was met, so the sentence names the right thing;
//   5. a context lost before the session's first frame cannot be seen beforehand (the layer is not yet the
//      session's): the frame throws, the pump reads the context then, and says the same sentence with the
//      session's TypeError kept as its cause.
// This names the fault. It does not mend it, and it does not say why a context was lost in a whole run.
//
// AN EXPECTED LOSS (the manager's call M45; the lead's word, Dec 2, 2026, 9:47 AM MT). The five above stand
// as the default. With the way on (`installEmulator({ expectContextLoss: true })` or `pump.expectLoss()`):
//   6. a loss forced by WEBGL_lose_context is not thrown: the pump hands no frame on while the context is
//      lost, looks again at every step, and hands frames on again after `webglcontextrestored`; no step
//      throws, the emulated session's own frame included; `pump.held()` says how many steps were held back
//      and for how many seconds;
//   7. a context that stays lost is held for as long as the pump is stepped, with nothing thrown, so a
//      clock of the game's own can end the session; the end closes the hold; turned off again, the pump
//      throws its sentence as before;
//   8. a context lost before the session's first frame: the frame's TypeError is dropped and kept in the
//      record, and the frames go on after the restore.
//
// THE FRAMES HANDED ON TO A LOST CONTEXT (the lead's word, Dec 2, 2026, 9:58 AM MT). A way of its own, off by
// default (`installEmulator({ handOnLostContext: true })` or `pump.handOnLost()`):
//   9. while the context is lost the session's frame is called at every step, with a viewer's pose and
//      nothing thrown, the emulated session's clear of the picture turned off for that time and set back
//      after; `pump.held()` counts those frames apart (`handedOnLost`), none is held back; after the
//      restore the frames go on;
//  10. a fault of the page's own frame on the lost context is not lost: the emulated session catches a
//      session's frame that throws and writes it with console.error, and the pump counts that
//      (`handedOnFaults`, `lastHandedOnFault`); a plain window frame that throws is thrown by the pump in
//      the plain sentence with that frame's words; with the way off again the hold holds, and with both
//      off the default's sentence is thrown as before.
// The emulator is not a headset. What a real Quest 3 does stays UNKNOWN.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { build } from "vite";
// @ts-expect-error a plain .mjs tool, no types
import { launch } from "../tools/lib/browser.mjs";
// @ts-expect-error a plain .mjs tool, no types
import { serveDirs } from "../tools/lib/frozen.mjs";
import type { Emulator } from "../tools/emulator/xr-emulator";

declare const xrEmulator: { installEmulator(options?: { expectContextLoss?: boolean; handOnLostContext?: boolean }): Emulator; LOST_CONTEXT: string };
interface Page {
  goto(url: string, o?: object): Promise<unknown>;
  evaluate<T>(f: () => T | Promise<T>): Promise<T>;
}
type Answer = {
  lostWord: string;
  framesWhole: number;
  ranWhole: number;
  lostFlag: boolean;
  first: string | null;
  framesAfterFirst: number;
  second: string | null;
  framesAfterSecond: number;
  unwatched: string | null;
};

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
let dir = "";
let page: Page;
let close = async () => {};
let address = "";

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "tools-emulator-"));
  await build({ configFile: false, logLevel: "silent", publicDir: false, build: { outDir: dir, emptyOutDir: false, minify: false, lib: { entry: join(repo, "tools", "emulator", "xr-emulator.ts"), formats: ["iife"], name: "xrEmulator", fileName: () => "emulator.js" } } });
  writeFileSync(join(dir, "index.html"), '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="emulator.js"></script>');
  const served = await serveDirs([dir]);
  const opened = await launch({ width: 320, height: 200 });
  page = opened.page as Page;
  address = served.address;
  await page.goto(address, { waitUntil: "load" });
  close = async () => {
    await Promise.race([opened.browser.close(), new Promise((done) => setTimeout(done, 5_000))]);
    await served.close();
  };
}, 120_000);
afterAll(async () => {
  await close();
  if (dir) rmSync(dir, { recursive: true, force: true });
});

describe("the emulator's frame pump and a lost WebGL context", () => {
  it("hands frames on while the context is whole, then says plainly that it is lost, and stops", async () => {
    const a: Answer = await page.evaluate(async () => {
      type Xr = { requestSession(mode: string): Promise<{ updateRenderState(s: object): void; requestAnimationFrame(f: () => void): number }> };
      const emulator = xrEmulator.installEmulator();
      const canvas = document.createElement("canvas");
      document.body.appendChild(canvas);
      const gl = canvas.getContext("webgl2", { xrCompatible: true }) as WebGL2RenderingContext;
      const session = await (navigator as unknown as { xr: Xr }).xr.requestSession("immersive-vr");
      const Layer = (window as unknown as { XRWebGLLayer: new (s: object, g: object) => object }).XRWebGLLayer;
      session.updateRenderState({ baseLayer: new Layer(session, gl) });
      let frames = 0;
      const loop = () => {
        frames += 1;
        session.requestAnimationFrame(loop);
      };
      session.requestAnimationFrame(loop);
      let ranWhole = 0;
      for (let i = 0; i < 5; i++) ranWhole += emulator.pump.step();
      const framesWhole = frames;

      gl.getExtension("WEBGL_lose_context")!.loseContext();
      const lostFlag = gl.isContextLost();
      const tryStep = (): string | null => {
        try {
          emulator.pump.step();
          return null;
        } catch (fault) {
          return String((fault as Error).message);
        }
      };
      const first = tryStep();
      const framesAfterFirst = frames;
      const second = tryStep();
      const framesAfterSecond = frames;
      // The fault as it was met: the pump told of no session hands the frame on, and the session's own
      // read of the clear colour fails.
      emulator.pump.watch(null);
      const unwatched = tryStep();
      return { lostWord: xrEmulator.LOST_CONTEXT, framesWhole, ranWhole, lostFlag, first, framesAfterFirst, second, framesAfterSecond, unwatched };
    });

    // 1. whole: the session's callback ran, once a step once the layer was set.
    expect(a.ranWhole).toBeGreaterThanOrEqual(5);
    expect(a.framesWhole).toBeGreaterThanOrEqual(3);
    // 2. lost: the plain sentence, the frame's number, the seconds; no frame handed on.
    expect(a.lostFlag).toBe(true);
    expect(a.lostWord).toBe("The WebGL context is lost");
    expect(a.first).toMatch(/^The WebGL context is lost: frame 6 of the session, \d+\.\d\d s after it began \(seen before the frame was handed on\)\./);
    expect(a.framesAfterFirst).toBe(a.framesWhole);
    // 3. again, the same frame's number: it did not go on.
    expect(a.second).toMatch(/^The WebGL context is lost: frame 6 of the session, /);
    expect(a.framesAfterSecond).toBe(a.framesWhole);
    // 4. the fault as it was met, when nothing looks first.
    expect(a.unwatched).toMatch(/Cannot read properties of null \(reading '0'\)/);
  }, 60_000);

  it("names it too when the context is lost before the session's first frame, where only the frame itself can show it", async () => {
    // A fresh page: the first test left its pump and its session behind.
    await page.goto(address, { waitUntil: "load" });
    const a = await page.evaluate(async () => {
      type Xr = { requestSession(mode: string): Promise<{ updateRenderState(s: object): void; requestAnimationFrame(f: () => void): number }> };
      const emulator = xrEmulator.installEmulator();
      const canvas = document.createElement("canvas");
      document.body.appendChild(canvas);
      const gl = canvas.getContext("webgl2", { xrCompatible: true }) as WebGL2RenderingContext;
      const session = await (navigator as unknown as { xr: Xr }).xr.requestSession("immersive-vr");
      const Layer = (window as unknown as { XRWebGLLayer: new (s: object, g: object) => object }).XRWebGLLayer;
      // The layer waits for the session's next frame to become the one it draws to: until then the pump
      // cannot see its context.
      session.updateRenderState({ baseLayer: new Layer(session, gl) });
      gl.getExtension("WEBGL_lose_context")!.loseContext();
      let frames = 0;
      session.requestAnimationFrame(() => {
        frames += 1;
      });
      try {
        emulator.pump.step();
        return { message: null as string | null, cause: null as string | null, frames };
      } catch (fault) {
        const f = fault as Error & { cause?: Error };
        return { message: String(f.message), cause: f.cause ? String(f.cause.message) : null, frames };
      }
    });
    expect(a.message).toMatch(/^The WebGL context is lost: frame 1 of the session, \d+\.\d\d s after it began \(lost while the frame ran\)\./);
    expect(a.cause).toMatch(/Cannot read properties of null \(reading '0'\)/);
    expect(a.frames).toBe(0);
  }, 60_000);
});

describe("the emulator's frame pump when a lost WebGL context is expected (M45)", () => {
  it("holds the frames back with nothing thrown, and hands them on again after the restore; its record says how many and how long", async () => {
    await page.goto(address, { waitUntil: "load" });
    const a = await page.evaluate(async () => {
      type Xr = { requestSession(mode: string): Promise<{ updateRenderState(s: object): void; requestAnimationFrame(f: () => void): number }> };
      const emulator = xrEmulator.installEmulator({ expectContextLoss: true });
      const canvas = document.createElement("canvas");
      document.body.appendChild(canvas);
      const gl = canvas.getContext("webgl2", { xrCompatible: true }) as WebGL2RenderingContext;
      const events: string[] = [];
      // The game's part (M45): preventDefault on the loss, or no restore can happen.
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        events.push("lost");
      });
      const restored = new Promise<void>((done) => canvas.addEventListener("webglcontextrestored", () => {
        events.push("restored");
        done();
      }));
      const faults: string[] = [];
      window.addEventListener("error", (e) => faults.push(String(e.message)));
      const session = await (navigator as unknown as { xr: Xr }).xr.requestSession("immersive-vr");
      const Layer = (window as unknown as { XRWebGLLayer: new (s: object, g: object) => object }).XRWebGLLayer;
      session.updateRenderState({ baseLayer: new Layer(session, gl) });
      let frames = 0;
      const loop = () => {
        frames += 1;
        session.requestAnimationFrame(loop);
      };
      session.requestAnimationFrame(loop);
      // A plain window loop of the page beside the session's: held back too.
      let plain = 0;
      const plainLoop = () => {
        plain += 1;
        window.requestAnimationFrame(plainLoop);
      };
      window.requestAnimationFrame(plainLoop);
      const thrown: string[] = [];
      const step = (): number => {
        try {
          return emulator.pump.step();
        } catch (fault) {
          thrown.push(String((fault as Error).message));
          return -1;
        }
      };
      for (let i = 0; i < 5; i++) step();
      const whole = { frames, plain, held: emulator.pump.held() };

      const ext = gl.getExtension("WEBGL_lose_context")!;
      ext.loseContext();
      const lostFlag = gl.isContextLost();
      const ranHeld: number[] = [];
      for (let i = 0; i < 4; i++) {
        ranHeld.push(step());
        await new Promise((done) => setTimeout(done, 30));
      }
      const during = { frames, plain, pending: emulator.pump.pending(), held: emulator.pump.held() };

      ext.restoreContext();
      await Promise.race([restored, new Promise((done) => setTimeout(done, 5_000))]);
      const backFlag = gl.isContextLost();
      const ranAfter: number[] = [];
      for (let i = 0; i < 3; i++) ranAfter.push(step());
      const after = { frames, plain, held: emulator.pump.held() };
      return { whole, lostFlag, ranHeld, during, backFlag, ranAfter, after, thrown, faults, events };
    });

    // whole: frames go, nothing held, the way is on.
    expect(a.whole.frames).toBeGreaterThanOrEqual(3);
    expect(a.whole.held).toMatchObject({ expected: true, frames: 0, seconds: 0, losses: 0, restores: 0, holding: false, sinceFrame: null, faults: 0, lastFault: null });
    // lost: four steps, none ran a callback, none threw; neither loop moved; the callbacks wait.
    expect(a.lostFlag).toBe(true);
    expect(a.ranHeld).toEqual([0, 0, 0, 0]);
    expect(a.during.frames).toBe(a.whole.frames);
    expect(a.during.plain).toBe(a.whole.plain);
    expect(a.during.pending).toBeGreaterThanOrEqual(2);
    expect(a.during.held).toMatchObject({ frames: 4, losses: 1, restores: 0, holding: true, sinceFrame: 6, faults: 0 });
    expect(a.during.held.seconds).toBeGreaterThanOrEqual(0.09); // three waits of 30 ms between the four held steps
    // restored: the frames go on, one a step, for both loops; the emulated session's own frame threw nothing.
    expect(a.events).toEqual(["lost", "restored"]);
    expect(a.backFlag).toBe(false);
    for (const n of a.ranAfter) expect(n).toBeGreaterThanOrEqual(2);
    expect(a.after.frames).toBe(a.whole.frames + 3);
    expect(a.after.plain).toBe(a.whole.plain + 3);
    expect(a.after.held).toMatchObject({ frames: 4, losses: 1, restores: 1, holding: false, faults: 0, lastFault: null });
    expect(a.after.held.seconds).toBeGreaterThanOrEqual(a.during.held.seconds);
    expect(a.thrown).toEqual([]);
    expect(a.faults).toEqual([]);
  }, 60_000);

  it("goes on holding a context that stays lost, throws nothing, lets the session be ended, and throws again once the way is off", async () => {
    await page.goto(address, { waitUntil: "load" });
    const a = await page.evaluate(async () => {
      type Session = { updateRenderState(s: object): void; requestAnimationFrame(f: () => void): number; end(): Promise<void>; addEventListener(t: string, f: () => void): void };
      type Xr = { requestSession(mode: string): Promise<Session> };
      const emulator = xrEmulator.installEmulator();
      const canvas = document.createElement("canvas");
      document.body.appendChild(canvas);
      const gl = canvas.getContext("webgl2", { xrCompatible: true }) as WebGL2RenderingContext;
      canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
      const open = async () => {
        const session = await (navigator as unknown as { xr: Xr }).xr.requestSession("immersive-vr");
        const Layer = (window as unknown as { XRWebGLLayer: new (s: object, g: object) => object }).XRWebGLLayer;
        session.updateRenderState({ baseLayer: new Layer(session, gl) });
        return session;
      };
      const session = await open();
      let frames = 0;
      const loop = () => {
        frames += 1;
        session.requestAnimationFrame(loop);
      };
      session.requestAnimationFrame(loop);
      const tryStep = (): string | number => {
        try {
          return emulator.pump.step();
        } catch (fault) {
          return String((fault as Error).message);
        }
      };
      for (let i = 0; i < 5; i++) emulator.pump.step();
      const framesWhole = frames;
      // The call a test makes before it forces the loss.
      emulator.pump.expectLoss();
      gl.getExtension("WEBGL_lose_context")!.loseContext();
      const steps: (string | number)[] = [];
      for (let i = 0; i < 40; i++) {
        steps.push(tryStep());
        if (i % 10 === 9) await new Promise((done) => setTimeout(done, 50));
      }
      const long = emulator.pump.held();
      // The way off while the context is still lost: the default's sentence, as before.
      emulator.pump.expectLoss(false);
      const off = tryStep();
      emulator.pump.expectLoss(true);
      const on = tryStep();
      // The game's own clock ends the session (here: the test does). The emulated session ends on a lost context.
      let ended = false;
      let endFault: string | null = null;
      session.addEventListener("end", () => {
        ended = true;
      });
      try {
        await session.end();
      } catch (fault) {
        endFault = String((fault as Error).message);
      }
      const afterEnd = emulator.pump.held();
      // No session: a plain frame of the page is handed on again, the context still lost.
      let plain = 0;
      window.requestAnimationFrame(() => {
        plain += 1;
      });
      const plainStep = tryStep();
      return { framesWhole, framesAfter: frames, steps, long, off, on, ended, endFault, afterEnd, plain, plainStep, stillLost: gl.isContextLost() };
    });
    expect(a.steps).toEqual(new Array(40).fill(0));
    expect(a.framesAfter).toBe(a.framesWhole);
    expect(a.long).toMatchObject({ expected: true, frames: 40, losses: 1, restores: 0, holding: true, sinceFrame: 6, faults: 0 });
    expect(a.long.seconds).toBeGreaterThanOrEqual(0.19);
    expect(a.off).toMatch(/^The WebGL context is lost: frame 6 of the session, \d+\.\d\d s after it began \(seen before the frame was handed on\)\./);
    expect(a.on).toBe(0);
    expect(a.endFault).toBeNull();
    expect(a.ended).toBe(true);
    expect(a.afterEnd).toMatchObject({ frames: 41, losses: 1, restores: 0, holding: false });
    expect(a.stillLost).toBe(true);
    expect(a.plain).toBe(1);
    expect(typeof a.plainStep).toBe("number");
  }, 60_000);

  it("drops the frame's own fault when the context was lost before the session's first frame, keeps its words, and goes on after the restore", async () => {
    await page.goto(address, { waitUntil: "load" });
    const a = await page.evaluate(async () => {
      type Xr = { requestSession(mode: string): Promise<{ updateRenderState(s: object): void; requestAnimationFrame(f: () => void): number }> };
      const emulator = xrEmulator.installEmulator({ expectContextLoss: true });
      const canvas = document.createElement("canvas");
      document.body.appendChild(canvas);
      const gl = canvas.getContext("webgl2", { xrCompatible: true }) as WebGL2RenderingContext;
      canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
      const restored = new Promise<void>((done) => canvas.addEventListener("webglcontextrestored", () => done()));
      const session = await (navigator as unknown as { xr: Xr }).xr.requestSession("immersive-vr");
      const Layer = (window as unknown as { XRWebGLLayer: new (s: object, g: object) => object }).XRWebGLLayer;
      session.updateRenderState({ baseLayer: new Layer(session, gl) });
      const ext = gl.getExtension("WEBGL_lose_context")!;
      ext.loseContext();
      let frames = 0;
      const loop = () => {
        frames += 1;
        session.requestAnimationFrame(loop);
      };
      session.requestAnimationFrame(loop);
      const thrown: string[] = [];
      const step = (): number => {
        try {
          return emulator.pump.step();
        } catch (fault) {
          thrown.push(String((fault as Error).message));
          return -1;
        }
      };
      const first = step();
      const second = step();
      const held = emulator.pump.held();
      const framesHeld = frames;
      // The loss's event is delivered in a task of its own. A restore asked for before it (before the
      // page's preventDefault) does not happen: MEASURED here, no `webglcontextrestored` came in 5 s.
      await new Promise((done) => setTimeout(done, 30));
      ext.restoreContext();
      await Promise.race([restored, new Promise((done) => setTimeout(done, 5_000))]);
      for (let i = 0; i < 3; i++) step();
      return { first, second, held, framesHeld, frames, after: emulator.pump.held(), thrown };
    });
    expect(a.thrown).toEqual([]);
    expect(a.first).toBe(0);
    expect(a.second).toBe(0);
    expect(a.framesHeld).toBe(0);
    expect(a.held).toMatchObject({ frames: 2, losses: 1, holding: true, sinceFrame: 1, faults: 1 });
    expect(a.held.lastFault).toMatch(/Cannot read properties of null \(reading '0'\)/);
    expect(a.frames).toBe(3);
    expect(a.after).toMatchObject({ frames: 2, losses: 1, restores: 1, holding: false, faults: 1 });
  }, 60_000);
});

describe("the emulator's frame pump when it is told to hand frames on to a lost WebGL context", () => {
  it("calls the session's frame on the lost context with nothing thrown, the session's frame clear off for that time, and counts those frames apart", async () => {
    await page.goto(address, { waitUntil: "load" });
    const a = await page.evaluate(async () => {
      type Frame = { getViewerPose(space: object): unknown };
      type Xr = { requestSession(mode: string): Promise<{ updateRenderState(s: object): void; requestAnimationFrame(f: (t: number, frame: Frame) => void): number; requestReferenceSpace(kind: string): Promise<object> }> };
      const emulator = xrEmulator.installEmulator({ handOnLostContext: true });
      const canvas = document.createElement("canvas");
      document.body.appendChild(canvas);
      const gl = canvas.getContext("webgl2", { xrCompatible: true }) as WebGL2RenderingContext;
      canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
      const restored = new Promise<void>((done) => canvas.addEventListener("webglcontextrestored", () => done()));
      const session = await (navigator as unknown as { xr: Xr }).xr.requestSession("immersive-vr");
      const Layer = (window as unknown as { XRWebGLLayer: new (s: object, g: object) => object }).XRWebGLLayer;
      session.updateRenderState({ baseLayer: new Layer(session, gl) });
      const space = await session.requestReferenceSpace("local");
      let frames = 0;
      let poses = 0;
      let lostSeen = 0; // frames of the page's own that ran while the context was lost
      const loop = (_time: number, frame: Frame) => {
        frames += 1;
        if (frame.getViewerPose(space)) poses += 1;
        if (gl.isContextLost()) lostSeen += 1;
        session.requestAnimationFrame(loop);
      };
      session.requestAnimationFrame(loop);
      const thrown: string[] = [];
      const step = (): number => {
        try {
          return emulator.pump.step();
        } catch (fault) {
          thrown.push(String((fault as Error).message));
          return -1;
        }
      };
      const clear = () => emulator.device.frameClearEnabled;
      for (let i = 0; i < 5; i++) step();
      const whole = { frames, poses, clear: clear(), held: emulator.pump.held() };

      const ext = gl.getExtension("WEBGL_lose_context")!;
      ext.loseContext();
      const ranLost: number[] = [];
      for (let i = 0; i < 6; i++) {
        ranLost.push(step());
        await new Promise((done) => setTimeout(done, 30));
      }
      const during = { frames, poses, lostSeen, clear: clear(), held: emulator.pump.held() };

      ext.restoreContext();
      await Promise.race([restored, new Promise((done) => setTimeout(done, 5_000))]);
      const backFlag = gl.isContextLost();
      for (let i = 0; i < 3; i++) step();
      const after = { frames, poses, lostSeen, clear: clear(), held: emulator.pump.held() };
      return { whole, ranLost, during, backFlag, after, thrown };
    });
    expect(a.thrown).toEqual([]);
    expect(a.whole.clear).toBe(true);
    expect(a.whole.held).toMatchObject({ handOn: true, handedOnLost: 0, handedOnSeconds: 0, handingOn: false, expected: false, frames: 0 });
    // lost: six steps, six frames of the page's own, each with a pose, each on the lost context.
    expect(a.ranLost).toEqual([1, 1, 1, 1, 1, 1]);
    expect(a.during.frames).toBe(a.whole.frames + 6);
    expect(a.during.poses).toBe(a.whole.poses + 6);
    expect(a.during.lostSeen).toBe(6);
    expect(a.during.clear).toBe(false);
    expect(a.during.held).toMatchObject({ handedOnLost: 6, handingOn: true, frames: 0, holding: false, losses: 0, faults: 0 });
    expect(a.during.held.handedOnSeconds).toBeGreaterThanOrEqual(0.15); // five waits of 30 ms between the six steps
    // restored: the frames go on, the session's clear is on again, the count of lost frames stands.
    expect(a.backFlag).toBe(false);
    expect(a.after.frames).toBe(a.during.frames + 3);
    expect(a.after.lostSeen).toBe(6);
    expect(a.after.clear).toBe(true);
    expect(a.after.held).toMatchObject({ handedOnLost: 6, handingOn: false, frames: 0, holding: false });
    expect(a.after.held.handedOnSeconds).toBeGreaterThanOrEqual(a.during.held.handedOnSeconds);
  }, 60_000);

  it("does not drop a fault of the page's own frame on the lost context; off again, the hold holds; both off, the default throws", async () => {
    await page.goto(address, { waitUntil: "load" });
    const a = await page.evaluate(async () => {
      type Xr = { requestSession(mode: string): Promise<{ updateRenderState(s: object): void; requestAnimationFrame(f: () => void): number }> };
      const emulator = xrEmulator.installEmulator();
      const canvas = document.createElement("canvas");
      document.body.appendChild(canvas);
      const gl = canvas.getContext("webgl2", { xrCompatible: true }) as WebGL2RenderingContext;
      canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
      const session = await (navigator as unknown as { xr: Xr }).xr.requestSession("immersive-vr");
      const Layer = (window as unknown as { XRWebGLLayer: new (s: object, g: object) => object }).XRWebGLLayer;
      session.updateRenderState({ baseLayer: new Layer(session, gl) });
      let frames = 0;
      let careless = false;
      const loop = () => {
        frames += 1;
        session.requestAnimationFrame(loop);
        // A page that does not look before it reads: on a lost context this read gives null.
        if (careless) (gl.getParameter(gl.COLOR_CLEAR_VALUE) as Float32Array)[0].toFixed(1);
      };
      session.requestAnimationFrame(loop);
      const tryStep = (): string | number => {
        try {
          return emulator.pump.step();
        } catch (fault) {
          return String((fault as Error).message);
        }
      };
      for (let i = 0; i < 5; i++) emulator.pump.step();
      emulator.pump.handOnLost();
      gl.getExtension("WEBGL_lose_context")!.loseContext();
      const careful = tryStep(); // frame 6: handed on, nothing thrown
      const afterCareful = emulator.pump.held();
      careless = true;
      const caught = tryStep(); // frame 7: the session's frame throws; the emulated session catches it
      careless = false;
      const afterCareless = emulator.pump.held();
      window.requestAnimationFrame(() => {
        throw new Error("the page's own plain frame");
      });
      const fault = tryStep(); // frame 8: a plain window frame throws; the pump throws it on
      const framesHanded = frames;
      const clearWhileOn = emulator.device.frameClearEnabled;
      emulator.pump.handOnLost(false);
      const clearOff = emulator.device.frameClearEnabled;
      emulator.pump.expectLoss();
      const held = tryStep();
      emulator.pump.expectLoss(false);
      const plain = tryStep();
      return { careful, afterCareful, caught, afterCareless, fault, framesHanded, frames, clearWhileOn, clearOff, held, plain, record: emulator.pump.held() };
    });
    expect(a.careful).toBe(1);
    expect(a.afterCareful).toMatchObject({ handedOnLost: 1, handedOnFaults: 0, lastHandedOnFault: null });
    expect(a.caught).toBe(1); // not thrown: the emulated session caught it
    expect(a.afterCareless.handedOnLost).toBe(2);
    expect(a.afterCareless.handedOnFaults).toBe(1);
    expect(a.afterCareless.lastHandedOnFault).toMatch(/Cannot read properties of null \(reading '0'\)/);
    expect(a.fault).toMatch(/^The WebGL context is lost: frame 8 of the session, \d+\.\d\d s after it began \(handed on to the lost context as asked, and the frame threw\): the page's own plain frame$/);
    expect(a.framesHanded).toBe(8);
    expect(a.clearWhileOn).toBe(false);
    expect(a.clearOff).toBe(true);
    expect(a.held).toBe(0);
    expect(a.plain).toMatch(/^The WebGL context is lost: frame 8 of the session, \d+\.\d\d s after it began \(seen before the frame was handed on\)\./);
    expect(a.frames).toBe(8);
    expect(a.record).toMatchObject({ handOn: false, handedOnLost: 2, handedOnFaults: 1, handingOn: false, expected: false, frames: 1, losses: 1, holding: true });
  }, 60_000);
});

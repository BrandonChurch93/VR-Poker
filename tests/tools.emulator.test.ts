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

declare const xrEmulator: { installEmulator(): Emulator; LOST_CONTEXT: string };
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

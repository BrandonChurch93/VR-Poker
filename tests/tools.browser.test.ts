// THE BROWSER'S FRAME LIMIT, AND A PICTURE OF A PAGE THAT DRAWS IN ITS OWN LOOP (step 9 of the hand-over).
// The fault: `page.screenshot` did not come back on the face viewer's bench page (src/faces/HANDOVER.md).
// MEASURED cause, on a small page of my own, Dec 2, 2026: with the capture flags the browser has no frame
// limit, a requestAnimationFrame loop runs some thousands of frames a second, the software GPU falls behind
// and the screenshot waits behind those frames (timed out at 15 s). With the frame limit left on it came
// back in 77 ms. Held here:
//   1. the default arguments are the capture's, unchanged: both flags are in them;
//   2. `frameLimit: true` leaves out those two flags and nothing else;
//   3. in a real browser started with `frameLimit: true`, a page drawing in its own loop runs at a screen's
//      pace and `page.screenshot` comes back.
// The failing case is not run here: it holds the software GPU in a hard loop for the whole wait.
import { afterAll, describe, expect, it } from "vitest";
// @ts-expect-error a plain .mjs tool, no types
import { FRAME_LIMIT_OFF, argsFor, browserArgs, launch } from "../tools/lib/browser.mjs";

let close = async () => {};
afterAll(async () => {
  await close();
});

/** A page that draws two small quads a frame in its own loop, as a bench page does. */
const LOOP_PAGE = `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#202326"><canvas id="c" width="640" height="360"></canvas><script>
const gl = document.getElementById("c").getContext("webgl2");
const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return s; };
const p = gl.createProgram();
gl.attachShader(p, sh(gl.VERTEX_SHADER, "#version 300 es\\nvoid main(){ vec2 v = vec2(float((gl_VertexID<<1)&2), float(gl_VertexID&2)); gl_Position = vec4(v*2.0-1.0, 0.0, 1.0); }"));
gl.attachShader(p, sh(gl.FRAGMENT_SHADER, "#version 300 es\\nprecision highp float; out vec4 o; uniform float u; void main(){ float a = 0.0; for (int i = 0; i < 8; i++) a += sin(gl_FragCoord.x*0.01*float(i)+u)*cos(gl_FragCoord.y*0.01*float(i)); o = vec4(fract(a), 0.3, 0.2, 1.0); }"));
gl.linkProgram(p); gl.useProgram(p);
const u = gl.getUniformLocation(p, "u");
let n = 0;
const tick = () => { n++; gl.uniform1f(u, n); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.drawArrays(gl.TRIANGLES, 0, 3); requestAnimationFrame(tick); };
window.frames = () => n;
tick();
</script>`;

describe("the browser's arguments", () => {
  it("are the capture's by default: the frame limit is off", () => {
    expect(argsFor()).toEqual(browserArgs);
    for (const flag of FRAME_LIMIT_OFF) expect(argsFor()).toContain(flag);
    expect(FRAME_LIMIT_OFF).toEqual(["--disable-gpu-vsync", "--disable-frame-rate-limit"]);
  });
  it("leave the frame limit on when asked, and change nothing else", () => {
    const kept = argsFor({ frameLimit: true, extraArgs: ["--one-more"] });
    for (const flag of FRAME_LIMIT_OFF) expect(kept).not.toContain(flag);
    expect(kept).toEqual([...browserArgs.filter((a: string) => !FRAME_LIMIT_OFF.includes(a)), "--one-more"]);
    expect(kept.length).toBe(browserArgs.length - 2 + 1);
  });
});

describe("a page that draws in its own loop, with the frame limit on", () => {
  it("runs at a screen's pace and its picture comes back", async () => {
    const opened = await launch({ width: 640, height: 360, frameLimit: true });
    // Only the browser started here is closed, by its own handle.
    close = async () => {
      await Promise.race([opened.browser.close(), new Promise((done) => setTimeout(done, 5_000))]);
    };
    const page = opened.page as { setContent(html: string): Promise<void>; evaluate<T>(f: () => T): Promise<T>; screenshot(o: { timeout: number }): Promise<Buffer> };
    await page.setContent(LOOP_PAGE);
    const before = await page.evaluate(() => (window as unknown as { frames(): number }).frames());
    await new Promise((done) => setTimeout(done, 500));
    const after = await page.evaluate(() => (window as unknown as { frames(): number }).frames());
    // A screen's pace: far under the thousands a second of a browser with no frame limit. 0.5 s at 60 a
    // second is 30; four times that is still a limit.
    expect(after - before).toBeGreaterThan(0);
    expect(after - before).toBeLessThan(120);
    const t0 = Date.now();
    const picture = await page.screenshot({ timeout: 5_000 });
    expect(Date.now() - t0).toBeLessThan(5_000);
    expect(picture.length).toBeGreaterThan(1_000);
    expect(picture.subarray(1, 4).toString("latin1")).toBe("PNG");
  }, 60_000);
});

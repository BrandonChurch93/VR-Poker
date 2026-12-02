// The grade in a headset session (src/core/headsetgrade.ts; kit/04-LOOK.md, section 5: "a single grade
// across the project"; kit/REQUESTS.md, row 5). A session draws straight to the headset, so the grade runs
// at the end of every material. Held here:
//   - the shader text carries the Sampler's order and the grade's numbers; a neutral grade leaves three.js's
//     text alone; other numbers a second time are refused; a three.js without the line stops loudly;
//   - in the workspace's headless desktop browser, one small scene drawn the page's way (the Sampler) and the
//     session's way (the same shader a session's frame runs) is the same picture to within 2 of 255 a
//     channel, with a grade that is not neutral, and that grade does move the picture.
// No headset and no emulator is in this test, and the emulator is not a headset: what a session looks like
// in a real headset is UNKNOWN until one is worn.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createServer, type ViteDevServer } from "vite";
import * as THREE from "three";
import { CUSTOM_TONE_LINE, forgetHeadsetGrade, gradeAfterCurve, headsetGradeGlsl, isNeutralGrade, useHeadsetGrade, type HeadsetGrade } from "../src/core/headsetgrade";
// @ts-expect-error a plain .mjs helper of the tools, without types
import { launch } from "../tools/lib/browser.mjs";
// @ts-expect-error a plain .mjs helper of the tools, without types
import { freePort } from "../tools/lib/page.mjs";

const NEUTRAL: HeadsetGrade = { exposure: 1, toneCurve: "aces", gain: [1, 1, 1], lift: [0, 0, 0], saturation: 1 };
const WARM: HeadsetGrade = { exposure: 1.1, toneCurve: "aces", gain: [1.08, 1, 0.9], lift: [0.02, 0.01, 0], saturation: 0.8 };

describe("the grade in a headset session: the shader text", () => {
  it("says the Sampler's order with the grade's numbers", () => {
    expect(headsetGradeGlsl(WARM)).toBe(
      [
        "vec3 CustomToneMapping( vec3 color ) {",
        "\tcolor = ACESFilmicToneMapping( color );",
        "\tcolor = color * vec3( 1.08, 1.0, 0.9 ) + vec3( 0.02, 0.01, 0.0 );",
        "\tfloat gradeLuma = dot( color, vec3( 0.2126, 0.7152, 0.0722 ) );",
        "\tcolor = mix( vec3( gradeLuma ), color, 0.8 );",
        "\treturn saturate( color );",
        "}",
      ].join("\n"),
    );
    expect(headsetGradeGlsl({ ...WARM, toneCurve: "none" })).toContain("color = saturate( toneMappingExposure * color );");
    expect(() => headsetGradeGlsl({ ...WARM, saturation: Number.NaN })).toThrow(/not finite/);
  });

  it("the sums after the curve are gain, lift, then saturation about the luma, cut to 0..1", () => {
    expect(gradeAfterCurve([0.5, 0.5, 0.5], NEUTRAL)).toEqual([0.5, 0.5, 0.5]);
    const got = gradeAfterCurve([0.5, 0.25, 1], WARM);
    const lit = [0.5 * 1.08 + 0.02, 0.25 + 0.01, 0.9];
    const luma = 0.2126 * lit[0] + 0.7152 * lit[1] + 0.0722 * lit[2];
    lit.forEach((v, i) => expect(got[i]).toBeCloseTo(luma + (v - luma) * 0.8, 12));
    expect(gradeAfterCurve([1, 1, 1], { ...NEUTRAL, gain: [2, 2, 2] })).toEqual([1, 1, 1]);
  });

  it("a neutral grade leaves three.js's text alone and takes the renderer's own curve", () => {
    forgetHeadsetGrade();
    const chunks = { tonemapping_pars_fragment: `before\n${CUSTOM_TONE_LINE}\nafter` };
    const renderer = { toneMapping: THREE.NoToneMapping as THREE.ToneMapping, toneMappingExposure: 0 };
    expect(isNeutralGrade(NEUTRAL)).toBe(true);
    expect(useHeadsetGrade(renderer, NEUTRAL, chunks)).toBe(THREE.ACESFilmicToneMapping);
    expect(renderer).toEqual({ toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1 });
    expect(chunks.tonemapping_pars_fragment).toBe(`before\n${CUSTOM_TONE_LINE}\nafter`);
  });

  it("another grade replaces the one line once, is refused with other numbers, and stops loudly where the line is not there", () => {
    forgetHeadsetGrade();
    const chunks = { tonemapping_pars_fragment: `before\n${CUSTOM_TONE_LINE}\nafter` };
    const renderer = { toneMapping: THREE.NoToneMapping as THREE.ToneMapping, toneMappingExposure: 0 };
    expect(isNeutralGrade(WARM)).toBe(false);
    expect(useHeadsetGrade(renderer, WARM, chunks)).toBe(THREE.CustomToneMapping);
    expect(renderer).toEqual({ toneMapping: THREE.CustomToneMapping, toneMappingExposure: 1.1 });
    expect(chunks.tonemapping_pars_fragment).toBe(`before\n${headsetGradeGlsl(WARM)}\nafter`);
    // The same numbers again: nothing more is replaced.
    useHeadsetGrade(renderer, WARM, chunks);
    expect(chunks.tonemapping_pars_fragment).toBe(`before\n${headsetGradeGlsl(WARM)}\nafter`);
    expect(() => useHeadsetGrade(renderer, { ...WARM, saturation: 0.5 }, chunks)).toThrow(/other numbers/);
    forgetHeadsetGrade();
    expect(() => useHeadsetGrade(renderer, WARM, { tonemapping_pars_fragment: "nothing to replace" })).toThrow(/no CustomToneMapping line/);
    forgetHeadsetGrade();
  });

  it("this three.js has the line", () => {
    expect((THREE.ShaderChunk as unknown as Record<string, string>).tonemapping_pars_fragment).toContain(CUSTOM_TONE_LINE);
  });
});

describe("the grade in a headset session: the picture, in the headless desktop browser", () => {
  let server: ViteDevServer;
  let browser: { close(): Promise<void> };
  let page: { goto(url: string, o?: unknown): Promise<unknown>; evaluate(code: string): Promise<unknown> };
  let base = "";
  const errors: string[] = [];

  beforeAll(async () => {
    const port = await freePort();
    server = await createServer({ server: { port, strictPort: true, host: "127.0.0.1", hmr: false, watch: null }, logLevel: "silent", clearScreen: false });
    await server.listen();
    base = `http://127.0.0.1:${port}`;
    const opened = await launch({ width: 320, height: 240 });
    browser = opened.browser;
    page = opened.page;
    opened.page.on("pageerror", (e: Error) => errors.push(String(e)));
  }, 120_000);
  afterAll(async () => {
    await browser?.close();
    await server?.close();
  });

  const draw = async (grade: HeadsetGrade) => {
    // A fresh load each time: the shader text is set once a page load.
    await page.goto(`${base}/CREDITS.md`, { waitUntil: "load" });
    return (await page.evaluate(`(async () => { const m = await import("/tests/engine.headsetgrade.page.ts"); return m.run(${JSON.stringify(grade)}); })()`)) as { page: number[]; session: number[]; plain: number[]; toneMapping: number; size: number };
  };
  const apart = (a: number[], b: number[]) => {
    let worst = 0;
    let sum = 0;
    let count = 0;
    for (let i = 0; i < a.length; i++) {
      if (i % 4 === 3) continue;
      const d = Math.abs(a[i] - b[i]);
      worst = Math.max(worst, d);
      sum += d;
      count++;
    }
    return { worst, mean: sum / count };
  };

  it("a grade that is not neutral: the session's way is the page's way to within 2 of 255, and the grade moves the picture", async () => {
    const got = await draw(WARM);
    expect(got.toneMapping).toBe(THREE.CustomToneMapping);
    expect(got.page.length).toBe(got.size * got.size * 4);
    // The picture is not one flat colour.
    expect(new Set(got.page.filter((_, i) => i % 4 === 0)).size).toBeGreaterThan(20);
    const same = apart(got.session, got.page);
    const moved = apart(got.plain, got.page);
    console.log(`a grade that is not neutral, ${got.size}x${got.size}: the session's way against the page's way, worst ${same.worst} of 255, mean ${same.mean.toFixed(3)}; with no grade against the page's way, worst ${moved.worst}, mean ${moved.mean.toFixed(3)}`);
    expect(same.worst).toBeLessThanOrEqual(2);
    expect(moved.mean).toBeGreaterThan(3);
    expect(errors).toEqual([]);
  }, 120_000);

  it("the neutral grade of today: the session's way is the page's way to within 2 of 255", async () => {
    const got = await draw(NEUTRAL);
    expect(got.toneMapping).toBe(THREE.ACESFilmicToneMapping);
    const same = apart(got.session, got.page);
    console.log(`the neutral grade, ${got.size}x${got.size}: the session's way against the page's way, worst ${same.worst} of 255, mean ${same.mean.toFixed(3)}`);
    expect(same.worst).toBeLessThanOrEqual(2);
    expect(errors).toEqual([]);
  }, 120_000);
});

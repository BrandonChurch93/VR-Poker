// M178 (Call 271) point 3: Every room material's WebGL2 shader program must compile and link cleanly
// on both `rough` and `film` tiers, with zero THREE.WebGLProgram errors and non-black walls in room.v1.
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

type Tier = "rough" | "film";

interface ShaderCheckResult {
  tier: Tier;
  compiledCount: number;
  linkedCount: number;
  shaderErrors: string[];
  consoleShaderErrors: string[];
  wallSampleRgb: [number, number, number];
}

const checkTier = async (tier: Tier): Promise<ShaderCheckResult> => {
  const site = await frozenSite();
  const served = await serveDirs([site.dir, site.publicDir]);
  const { browser, page, consoleLines } = await launch({ width: 320, height: 180 });
  try {
    await page.addInitScript(() => {
      const errors: string[] = [];
      let compiled = 0;
      let linked = 0;
      const w = window as unknown as {
        __shaderAudit?: { errors: string[]; compiled: () => number; linked: () => number };
      };
      w.__shaderAudit = { errors, compiled: () => compiled, linked: () => linked };
      const proto = WebGL2RenderingContext.prototype;
      const origCompile = proto.compileShader;
      proto.compileShader = function (shader: WebGLShader) {
        origCompile.call(this, shader);
        compiled += 1;
        if (!this.getShaderParameter(shader, this.COMPILE_STATUS)) {
          const log = this.getShaderInfoLog(shader) || "unknown compile error";
          errors.push(`compileShader failed: ${log}`);
        }
      };
      const origLink = proto.linkProgram;
      proto.linkProgram = function (program: WebGLProgram) {
        origLink.call(this, program);
        linked += 1;
        if (!this.getProgramParameter(program, this.LINK_STATUS)) {
          const log = this.getProgramInfoLog(program) || "unknown link error";
          errors.push(`linkProgram failed: ${log}`);
        }
      };
    });

    const q = new URLSearchParams({
      mode: "capture",
      tier,
      w: "320",
      h: "180",
      seed: "1987",
      preset: "hand.before-draw",
    });
    await page.goto(`${served.address}?${q}`, { waitUntil: "load" });
    await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready), null, {
      timeout: 120000,
    });

    const result = await page.evaluate(async () => {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const v = (window as any).vrPoker;
      await v.ready;
      const v1DataUrl: string = v.still("room.v1");
      v.still("room.v2");
      const img = new Image();
      img.src = v1DataUrl;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      // Sample back wall above phone (~x 2000/2720, y 100/1530 => ~235, 12 at 320x180)
      const sx = Math.round((2050 / 2720) * img.width);
      const sy = Math.round((100 / 1530) * img.height);
      const d = ctx.getImageData(sx, sy, 1, 1).data;
      const audit = (window as any).__shaderAudit;
      return {
        compiledCount: audit.compiled() as number,
        linkedCount: audit.linked() as number,
        shaderErrors: [...audit.errors] as string[],
        wallSampleRgb: [d[0], d[1], d[2]] as [number, number, number],
      };
      /* eslint-enable @typescript-eslint/no-explicit-any */
    });

    const consoleShaderErrors = consoleLines.filter((line: string) =>
      /THREE\.WebGLProgram|Shader Error|ERROR:\s*0:|Failed to link/i.test(line),
    );
    return { tier, ...result, consoleShaderErrors };
  } finally {
    await browser.close().catch(() => {});
    await served.close().catch(() => {});
  }
};

describe("room WebGL2 shader compile and link check (M178)", () => {
  // Both tiers boot an independent browser, renderer and scene. Give each
  // its own deadline so a slow first boot never eats the other's test time.
  for (const tier of ["rough", "film"] as Tier[]) {
    it(`compiles and links every ${tier} room program with walls visibly drawn`, async () => {
      const r = await checkTier(tier);
      console.log(
        `[room.shaders] tier=${r.tier} compiled=${r.compiledCount} linked=${r.linkedCount} shaderErrors=${r.shaderErrors.length} consoleShaderErrors=${r.consoleShaderErrors.length} wallRgb=[${r.wallSampleRgb.join(",")}]`,
      );
      expect(r.compiledCount).toBeGreaterThan(0);
      expect(r.linkedCount).toBeGreaterThan(0);
      expect(r.shaderErrors).toEqual([]);
      expect(r.consoleShaderErrors).toEqual([]);
      // Back wall above phone must not be black (uncompiled wall shader drops it to [0..3, 0..1, 0])
      expect(Math.max(...r.wallSampleRgb)).toBeGreaterThan(30);
    }, 180000);
  }
});

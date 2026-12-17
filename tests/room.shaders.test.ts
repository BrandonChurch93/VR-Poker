// M178 (Call 271) point 3: Every room material's WebGL2 shader program must compile and link cleanly
// on both `rough` and `film` tiers, with zero THREE.WebGLProgram errors and non-black walls in room.v1.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { DEVELOP, PER, PRESET, SNAP, T0, frameOf, load, type Pictures } from "./shop.printpicture.rows";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

type Tier = "rough" | "film";

interface ShaderCheckResult {
  tier: Tier;
  compiledCount: number;
  linkedCount: number;
  printSlots: number;
  snap: Pick<Pictures, "lensTicks" | "prints">;
  lensTicks: number[];
  partTicks: number[];
  late: string[];
  developed: Pictures["prints"];
  glErrors: string[];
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
      let printSlots = 0;
      const contexts = new Set<WebGL2RenderingContext>();
      const glErrors: string[] = [];
      const w = window as unknown as {
        __shaderAudit?: {
          errors: string[];
          compiled: () => number;
          linked: () => number;
          printSlots: () => number;
          check: (at: string) => string[];
        };
      };
      w.__shaderAudit = {
        errors, compiled: () => compiled, linked: () => linked, printSlots: () => printSlots,
        check: (at) => {
          for (const gl of contexts) {
            if (gl.isContextLost()) glErrors.push(at + ": WebGL context lost");
            const code = gl.getError();
            if (code !== gl.NO_ERROR) glErrors.push(at + ": WebGL error 0x" + code.toString(16));
          }
          return glErrors;
        },
      };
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
        contexts.add(this);
        linked += 1;
        if (!this.getProgramParameter(program, this.LINK_STATUS)) {
          const log = this.getProgramInfoLog(program) || "unknown link error";
          errors.push(`linkProgram failed: ${log}`);
        } else if (this.getUniformLocation(program, "uPrintMaps[0]") !== null) {
          // Only an active sampler array in a linked program counts, not the shader's source text.
          const count = this.getProgramParameter(program, this.ACTIVE_UNIFORMS) as number;
          for (let i = 0; i < count; i++) {
            const u = this.getActiveUniform(program, i);
            if (u?.name === "uPrintMaps[0]" && u.type === this.SAMPLER_2D) printSlots = u.size;
          }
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

    const wallSampleRgb = await page.evaluate(async () => {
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
      (window as any).__shaderAudit.check("room");
      return [d[0], d[1], d[2]] as [number, number, number];
      /* eslint-enable @typescript-eslint/no-explicit-any */
    });

    // The room alone does not exercise the print material. Use the same served camera, clock
    // and take as the picture tests. Rough draws the lens in parts; don't seek past those frames.
    // Film renders the entire lens after the first eye sample. Check that it really did so
    // before seeking to the developed photo: the intervening frames add no shader program.
    const finalTick = T0 + DEVELOP + config.clock.tickHz;
    await load(page, [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: T0, presses: [SNAP] }], finalTick + PER);
    const frames = Array.from({ length: tier === "rough" ? 6 : 1 }, (_, i) => frameOf(T0 + (i + 1) * PER));
    frames.push(frameOf(finalTick));
    const result = await page.evaluate(async (plan: number[]) => {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const w = window as any;
      const audit = w.__shaderAudit;
      let snap: Pictures | undefined;
      for (const frame of plan) {
        await w.vrPoker.still("eyes", frame);
        audit.check("print frame " + frame);
        if (!snap) snap = w.vrPokerShop.printPictures();
      }
      if (!snap) throw new Error("No camera frame drawn");
      const pictures: Pictures = w.vrPokerShop.printPictures();
      return {
        compiledCount: audit.compiled() as number,
        linkedCount: audit.linked() as number,
        printSlots: audit.printSlots() as number,
        snap: { lensTicks: snap.lensTicks, prints: snap.prints },
        lensTicks: pictures.lensTicks,
        partTicks: (pictures.parts ?? []).map((part) => part.tick),
        late: pictures.late,
        developed: pictures.prints,
        glErrors: audit.check("developed") as string[],
        shaderErrors: [...audit.errors] as string[],
      };
      /* eslint-enable @typescript-eslint/no-explicit-any */
    }, frames);

    const consoleShaderErrors = consoleLines.filter((line: string) =>
      /THREE\.WebGLProgram|Shader Error|ERROR:\s*0:|Failed to link|WebGL: INVALID_|GL_INVALID_|GL_OUT_OF_MEMORY/i.test(line),
    );
    return { tier, ...result, wallSampleRgb, consoleShaderErrors };
  } finally {
    await browser.close().catch(() => {});
    await served.close().catch(() => {});
  }
};

describe("room WebGL2 shader compile and link check (M178)", () => {
  // Both tiers boot an independent browser, renderer and scene. Give each
  // its own deadline so a slow first boot never eats the other's test time.
  for (const tier of ["rough", "film"] as Tier[]) {
    it(`compiles and links every ${tier} room program with walls and a developed photo drawn`, async () => {
      const r = await checkTier(tier);
      console.log(
        `[room.shaders] tier=${r.tier} compiled=${r.compiledCount} linked=${r.linkedCount} shaderErrors=${r.shaderErrors.length} consoleShaderErrors=${r.consoleShaderErrors.length} wallRgb=[${r.wallSampleRgb.join(",")}]`,
        `${PRESET} printSlots=${r.printSlots} glErrors=${r.glErrors.length} parts=[${r.partTicks.join(",")}] developed=${JSON.stringify(r.developed)}`,
      );
      expect(r.compiledCount).toBeGreaterThan(0);
      expect(r.linkedCount).toBeGreaterThan(0);
      expect(r.shaderErrors).toEqual([]);
      expect(r.consoleShaderErrors).toEqual([]);
      expect(r.glErrors).toEqual([]);
      expect(r.printSlots).toBe(config.shop.printsKept);
      expect(r.snap.lensTicks).toEqual([T0 + PER]);
      expect(r.snap.prints).toHaveLength(1);
      expect(r.snap.prints[0]?.share).toBeCloseTo(PER / DEVELOP, 9);
      expect(r.lensTicks).toEqual(r.snap.lensTicks);
      expect(r.late).toEqual([]);
      expect(r.partTicks[0]).toBe(T0 + PER);
      if (tier === "film") {
        expect(r.snap.prints[0]?.picture).toBe(true);
        expect(r.partTicks).toEqual([T0 + PER]);
      }
      expect(r.developed).toMatchObject([{ picture: true, share: 1, drawn: 1 }]);
      // Back wall above phone must not be black (uncompiled wall shader drops it to [0..3, 0..1, 0])
      expect(Math.max(...r.wallSampleRgb)).toBeGreaterThan(30);
    }, 180000);
  }
});

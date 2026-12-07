// B1515 (3), B1913 (2), B1915 (3), B1984 (4), B1998 (2):
// Sal's rough body (sal_clay_skin) must mask its in-shader skin grade to skin pixels only (0 extra draws),
// keeping his wine tie, cream shirt, and vest within 6 Lab of film at rest from the seat while keeping his
// hand skin's Lab within 1.0 of the unmasked graded rough baseline drawn in the same run.
import { execFileSync } from "node:child_process";
import * as THREE from "three";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import { buildLights, type LightsNow } from "../src/world";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

type Lab = [number, number, number];
type Box = readonly [number, number, number, number];

const labDist = (a: Lab, b: Lab): number =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// 1280x720 seat `eyes` crops on hand.ante (seed 42):
const BOXES_1280 = {
  tie: [632, 362, 650, 384] as const,
  shirt: [620, 356, 629, 368] as const,
  vest: [604, 360, 622, 390] as const,
  handL: [556, 362, 590, 380] as const,
  handR: [716, 376, 740, 394] as const,
};

// Same 16:9 seat `eyes` crops scaled to 384x216 (0.3x) so film + rough finish well under half of 120 s:
const CLOTH_W = 384;
const CLOTH_H = 216;
const scaleBox = ([x0, y0, x1, y1]: Box, sx: number, sy: number): Box => [
  Math.round(x0 * sx),
  Math.round(y0 * sy),
  Math.max(Math.round(x0 * sx) + 1, Math.round(x1 * sx)),
  Math.max(Math.round(y0 * sy) + 1, Math.round(y1 * sy)),
];
const CLOTH_BOXES_SCALED = {
  tie: scaleBox(BOXES_1280.tie, CLOTH_W / 1280, CLOTH_H / 720),
  shirt: scaleBox(BOXES_1280.shirt, CLOTH_W / 1280, CLOTH_H / 720),
  vest: scaleBox(BOXES_1280.vest, CLOTH_W / 1280, CLOTH_H / 720),
  handL: scaleBox(BOXES_1280.handL, CLOTH_W / 1280, CLOTH_H / 720),
  handR: scaleBox(BOXES_1280.handR, CLOTH_W / 1280, CLOTH_H / 720),
};

const SAL_ROUGH_MASK_RE = /float bsMask = smoothstep\(0\.22, 0\.28, diffuseColor\.r\)[^";]+;/g;

const headCommit = (): string => {
  try {
    return execFileSync("git", ["rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim();
  } catch {
    return "unknown";
  }
};

const frame = (tier: "rough" | "film"): FrameInfo => ({
  tick: 0,
  shutter: 0,
  next: null,
  frame: 0,
  seed: 42,
  tier,
  diagnostic: "none",
  captions: false,
});

const now = (): LightsNow => ({ lamp: 1, neon: 1, bulb: [0, 1.61, 0], pivot: [0, 2.4, 0] });

const compileFrag = (mat: THREE.MeshStandardMaterial): string => {
  const shader = {
    uniforms: {} as Record<string, { value: unknown }>,
    vertexShader: "#include <common>\n#include <begin_vertex>\n#include <beginnormal_vertex>\n#include <worldpos_vertex>",
    fragmentShader: "#include <common>\n#include <color_fragment>\n#include <roughnessmap_fragment>\n#include <lights_fragment_end>",
  };
  mat.onBeforeCompile(shader as never, {} as never);
  return shader.fragmentShader;
};

const fmtLab = (l: Lab): string => `[${l[0].toFixed(2)}, ${l[1].toFixed(2)}, ${l[2].toFixed(2)}]`;

describe("B1515 (3) Sal rough body in-shader skin mask", () => {
  /* eslint-disable @typescript-eslint/no-explicit-any */
  let site: { dir: string; publicDir: string };
  let served: { address: string; close: () => Promise<void> };
  let browser: any;
  let page: any;
  let siteBuiltAt = "";
  let siteCommit = "";
  let rendererInfo = { ua: "", unmaskedRenderer: "" };

  beforeAll(async () => {
    siteCommit = headCommit();
    siteBuiltAt = new Date().toISOString();
    site = await frozenSite();
    served = await serveDirs([site.dir, site.publicDir]);
    const launched = await launch({ width: 1280, height: 720 });
    browser = launched.browser;
    page = launched.page;
    rendererInfo = await page.evaluate(() => {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2") || c.getContext("webgl");
      const dbg = gl?.getExtension("WEBGL_debug_renderer_info");
      return {
        ua: navigator.userAgent,
        unmaskedRenderer: dbg && gl ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : String(gl?.getParameter(gl.RENDERER) ?? "unknown"),
      };
    });
  }, 60_000);

  afterAll(async () => {
    await page?.goto("about:blank").catch(() => {});
    await browser?.close().catch(() => {});
    await served?.close().catch(() => {});
  });

  const sampleAnte = async (
    tier: "rough" | "film",
    width: number,
    height: number,
    boxes: Record<string, Box>,
    opts: { unmasked?: boolean } = {},
  ): Promise<{ labs: Record<string, Lab>; patched: number }> => {
    await page.setViewportSize({ width, height });
    await page.unrouteAll().catch(() => {});
    let patched = 0;
    if (opts.unmasked) {
      await page.route("**/*.js", async (route: any) => {
        const resp = await route.fetch();
        let body: string = await resp.text();
        if (SAL_ROUGH_MASK_RE.test(body)) {
          body = body.replace(SAL_ROUGH_MASK_RE, "float bsMask = 1.0;");
          patched++;
        }
        await route.fulfill({ response: resp, body });
      });
    }
    const url = `${served.address}?mode=capture&preset=hand.ante&seed=42&tier=${tier}&w=${width}&h=${height}`;
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
    const labs: Record<string, Lab> = await page.evaluate(async (argBoxes: Record<string, Box>) => {
      const api = (window as any).vrPoker;
      await api.ready;
      api.step(2);
      const dataUrl: string = api.still("eyes");
      const img = new Image();
      await new Promise<void>((res, rej) => {
        img.onload = () => res();
        img.onerror = () => rej(new Error("img load failed"));
        img.src = dataUrl;
      });
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
      const out: Record<string, Lab> = {};
      for (const [k, [x0, y0, x1, y1]] of Object.entries(argBoxes)) {
        const d = ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
        let l = 0;
        let a = 0;
        let b = 0;
        const n = d.length / 4;
        for (let i = 0; i < d.length; i += 4) {
          const r = lin(d[i]! / 255);
          const g = lin(d[i + 1]! / 255);
          const bl = lin(d[i + 2]! / 255);
          const x = (r * 0.4124564 + g * 0.3575761 + bl * 0.1804375) / 0.95047;
          const y = r * 0.2126729 + g * 0.7151522 + bl * 0.072175;
          const z = (r * 0.0193339 + g * 0.119192 + bl * 0.9503041) / 1.08883;
          const fx = f(x);
          const fy = f(y);
          const fz = f(z);
          l += 116 * fy - 16;
          a += 500 * (fx - fy);
          b += 200 * (fy - fz);
        }
        out[k] = [l / n, a / n, b / n];
      }
      return out;
    }, boxes);
    await page.unrouteAll().catch(() => {});
    return { labs, patched };
  };

  it("gates sal_clay_skin with a vertex-color skin mask on rough while keeping film unmasked", () => {
    const rootRough = new THREE.Group();
    const salRough = new THREE.MeshStandardMaterial({ name: "sal_clay_skin" });
    rootRough.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), salRough));
    buildLights(rootRough, [0, 1.61, 0]).set(now(), frame("rough"));
    const roughFrag = compileFrag(salRough);
    expect(roughFrag).toContain("bsSkinMask");
    expect(roughFrag).not.toContain("float bsMask = 1.0;");
    expect(roughFrag).toContain("diffuseColor.r - diffuseColor.g");

    const rootFilm = new THREE.Group();
    const salFilm = new THREE.MeshStandardMaterial({ name: "sal_clay_skin" });
    rootFilm.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), salFilm));
    buildLights(rootFilm, [0, 1.61, 0]).set(now(), frame("film"));
    const filmFrag = compileFrag(salFilm);
    expect(filmFrag).toContain("float bsMask = 1.0;");
  });

  it(
    "keeps Sal's rough hand skin within 1.0 Lab of unmasked graded rough in one run (1280x720)",
    async () => {
      const { labs: roughLab } = await sampleAnte("rough", 1280, 720, BOXES_1280, { unmasked: false });
      const { labs: unmaskedLab, patched } = await sampleAnte("rough", 1280, 720, BOXES_1280, { unmasked: true });
      expect(patched, "unmasked baseline must patch bsMask in the served bundle").toBeGreaterThan(0);

      const handLShift = labDist(roughLab.handL!, unmaskedLab.handL!);
      const handRShift = labDist(roughLab.handR!, unmaskedLab.handR!);
      console.log(
        `[B1515 rough 1280x720] commit=${siteCommit} site=${site.dir} built=${siteBuiltAt} renderer="${rendererInfo.unmaskedRenderer}" ` +
          `tie=${fmtLab(roughLab.tie!)} shirt=${fmtLab(roughLab.shirt!)} vest=${fmtLab(roughLab.vest!)} ` +
          `handL=${fmtLab(roughLab.handL!)} handR=${fmtLab(roughLab.handR!)} ` +
          `handLShift=${handLShift.toFixed(3)} handRShift=${handRShift.toFixed(3)}`,
      );
      expect(handLShift, `handL shift=${handLShift.toFixed(2)}`).toBeLessThanOrEqual(1.0);
      expect(handRShift, `handR shift=${handRShift.toFixed(2)}`).toBeLessThanOrEqual(1.0);
    },
    120_000,
  );

  it(
    "keeps Sal's rough tie, shirt, and vest within 6 Lab of film at rest in one run",
    async () => {
      const { labs: roughLab } = await sampleAnte("rough", CLOTH_W, CLOTH_H, CLOTH_BOXES_SCALED);
      const { labs: filmLab } = await sampleAnte("film", CLOTH_W, CLOTH_H, CLOTH_BOXES_SCALED);

      const tieDe = labDist(roughLab.tie!, filmLab.tie!);
      const shirtDe = labDist(roughLab.shirt!, filmLab.shirt!);
      const vestDe = labDist(roughLab.vest!, filmLab.vest!);
      console.log(
        `[B1515 rough vs film ${CLOTH_W}x${CLOTH_H}] commit=${siteCommit} renderer="${rendererInfo.unmaskedRenderer}" ` +
          `tieDe=${tieDe.toFixed(2)} shirtDe=${shirtDe.toFixed(2)} vestDe=${vestDe.toFixed(2)} ` +
          `rough=(tie=${fmtLab(roughLab.tie!)} shirt=${fmtLab(roughLab.shirt!)} vest=${fmtLab(roughLab.vest!)}) ` +
          `film=(tie=${fmtLab(filmLab.tie!)} shirt=${fmtLab(filmLab.shirt!)} vest=${fmtLab(filmLab.vest!)})`,
      );
      expect(tieDe, `tie dE=${tieDe.toFixed(2)}`).toBeLessThanOrEqual(6.0);
      expect(shirtDe, `shirt dE=${shirtDe.toFixed(2)}`).toBeLessThanOrEqual(6.0);
      expect(vestDe, `vest dE=${vestDe.toFixed(2)}`).toBeLessThanOrEqual(6.0);
    },
    120_000,
  );

  it(
    "B1913 (2) / B1915 (3): rough skin grade leaves Sal's collar, tie, vest, and jacket within 1.0 CIELAB (grade on vs off) while grading his face",
    async () => {
      const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };
      await page.unrouteAll().catch(() => {});
      await page.route("**/audio/*/voice/*.json", async (route: { fulfill: (r: Record<string, unknown>) => Promise<void> }) => {
        await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) });
      });
      const CLOTH_BOXES = {
        collar: [150, 195, 195, 235] as const,
        tie: [202, 235, 242, 295] as const,
        vest: [255, 295, 295, 345] as const,
        jacket: [20, 135, 110, 225] as const,
        face: [165, 20, 265, 110] as const,
      };
      try {
        await page.setViewportSize({ width: 512, height: 384 });
        const sampleGrade = async (mengrade: boolean) => {
          const q = mengrade ? "" : "&mengrade=0";
          await page.goto(`${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=rough&w=512&h=384${q}`, {
            waitUntil: "domcontentloaded",
          });
          await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
          return page.evaluate(async (boxes: Record<string, readonly [number, number, number, number]>) => {
            const api = (window as any).vrPoker;
            await api.ready;
            const w = api.state();
            w.tick = 1260;
            w.talk.speaking.length = 0;
            const m = w.men.Sal;
            m.lineId = null;
            m.lastLineId = null;
            m.lineSince = 0;
            m.lineUntil = 0;
            m.action = "idle";
            m.actionSince = 0;
            m.actionUntil = 0;
            m.temper = 0;
            m.tells = [];
            const SEAT_EYE = [0, 1.32, 0.85];
            m.lookPoint = SEAT_EYE;
            m.lookFromPoint = SEAT_EYE;
            m.lookFromEyes = SEAT_EYE;
            m.lookFromShoulders = SEAT_EYE;
            m.lookFromStand = SEAT_EYE;
            m.lookSince = 1080;
            api.setCamera([0, 1.25, 0.9], [0.04, 1.01, -0.58], 18);
            const dataUrl: string = api.still("eyes");
            const img = new Image();
            await new Promise<void>((res, rej) => {
              img.onload = () => res();
              img.onerror = () => rej(new Error("img load failed"));
              img.src = dataUrl;
            });
            const c = document.createElement("canvas");
            c.width = img.width;
            c.height = img.height;
            const ctx = c.getContext("2d")!;
            ctx.drawImage(img, 0, 0);
            const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
            const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
            const out: Record<string, [number, number, number]> = {};
            for (const [k, [x0, y0, x1, y1]] of Object.entries(boxes)) {
              const d = ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
              let l = 0;
              let a = 0;
              let b = 0;
              const n = d.length / 4;
              for (let i = 0; i < d.length; i += 4) {
                const r = lin(d[i]! / 255);
                const g = lin(d[i + 1]! / 255);
                const bl = lin(d[i + 2]! / 255);
                const x = (r * 0.4124564 + g * 0.3575761 + bl * 0.1804375) / 0.95047;
                const y = r * 0.2126729 + g * 0.7151522 + bl * 0.072175;
                const z = (r * 0.0193339 + g * 0.119192 + bl * 0.9503041) / 1.08883;
                const fx = f(x);
                const fy = f(y);
                const fz = f(z);
                l += 116 * fy - 16;
                a += 500 * (fx - fy);
                b += 200 * (fy - fz);
              }
              out[k] = [l / n, a / n, b / n];
            }
            return out;
          }, CLOTH_BOXES);
        };

        const gradeOn = await sampleGrade(true);
        const gradeOff = await sampleGrade(false);
        const dCollar = labDist(gradeOn.collar!, gradeOff.collar!);
        const dTie = labDist(gradeOn.tie!, gradeOff.tie!);
        const dVest = labDist(gradeOn.vest!, gradeOff.vest!);
        const dJacket = labDist(gradeOn.jacket!, gradeOff.jacket!);
        const dFace = labDist(gradeOn.face!, gradeOff.face!);
        console.log(
          `[B1915 rough grade ON vs OFF] commit=${siteCommit} collar=${dCollar.toFixed(2)} tie=${dTie.toFixed(2)} vest=${dVest.toFixed(2)} jacket=${dJacket.toFixed(2)} face=${dFace.toFixed(2)}`,
        );
        expect(dCollar, `collar dE=${dCollar.toFixed(2)}`).toBeLessThanOrEqual(1.0);
        expect(dTie, `tie dE=${dTie.toFixed(2)}`).toBeLessThanOrEqual(1.0);
        expect(dVest, `vest dE=${dVest.toFixed(2)}`).toBeLessThanOrEqual(1.0);
        expect(dJacket, `jacket dE=${dJacket.toFixed(2)}`).toBeLessThanOrEqual(1.0);
        expect(dFace, `face dE=${dFace.toFixed(2)}`).toBeGreaterThan(1.0);
      } finally {
        await page.unrouteAll().catch(() => {});
      }
    },
    120_000,
  );
});

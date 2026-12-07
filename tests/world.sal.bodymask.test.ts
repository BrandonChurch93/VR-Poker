// B1515 (3): Sal's rough body (sal_clay_skin) must mask its in-shader skin grade to skin pixels only
// (0 extra draws), keeping his wine tie, cream shirt, and vest within 6 Lab of film at rest from the seat
// while keeping his hand skin's Lab within 1.0 of its graded rough baseline.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import { buildLights, type LightsNow } from "../src/world";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

type Lab = [number, number, number];

const FILM_RECORD_PATH = resolve(process.cwd(), "pipeline/look/film-lab-record.json");
const RECORD_SCRIPT = "node tools/record-film-lab.mjs";
const SAL_FILM_INPUTS = [
  "public/assets/men/sal-body.film.glb",
  "public/assets/men/sal-head.film.glb",
  "public/models/room/room.film.glb",
  "public/models/table/table.film.glb",
  "config/look.json",
  "src/world/lights.ts",
  "src/world/look.ts",
  "src/world/materials.ts",
  "src/scenes/sal/built/man.ts",
  "src/scenes/sal/puppet/system.ts",
] as const;

interface FilmLabRecord {
  sha256: Record<string, string>;
  salBodymask: {
    filmLab: Record<string, Lab>;
    roughHands: Record<"handL" | "handR", Lab>;
  };
}

const sha256File = (relPath: string): string =>
  createHash("sha256").update(readFileSync(resolve(process.cwd(), relPath))).digest("hex");

const readFilmRecord = (): FilmLabRecord => {
  if (!existsSync(FILM_RECORD_PATH)) {
    throw new Error(`Missing film Lab record pipeline/look/film-lab-record.json; run: ${RECORD_SCRIPT}`);
  }
  return JSON.parse(readFileSync(FILM_RECORD_PATH, "utf8")) as FilmLabRecord;
};

const labDist = (a: Lab, b: Lab): number =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// 1280x720 seat `eyes` crops on hand.ante (seed 42):
const BOXES = {
  tie: [632, 362, 650, 384] as const,
  shirt: [620, 356, 629, 368] as const,
  vest: [604, 360, 622, 390] as const,
  handL: [556, 362, 590, 380] as const,
  handR: [716, 376, 740, 394] as const,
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

describe("B1515 (3) Sal rough body in-shader skin mask", () => {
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

  it("film Lab record matches current film assets and light settings", () => {
    const rec = readFilmRecord();
    for (const relPath of SAL_FILM_INPUTS) {
      const actual = sha256File(relPath);
      const recorded = rec.sha256?.[relPath];
      expect(
        recorded,
        `Film Lab record sha256 mismatch for ${relPath} (recorded=${recorded ?? "missing"}, tree=${actual}); run: ${RECORD_SCRIPT}`,
      ).toBe(actual);
    }
  });

  it(
    "keeps Sal's rough tie, shirt, and vest within 6 Lab of film at rest and hand skin within 1.0 Lab of baseline",
    async () => {
      const rec = readFilmRecord().salBodymask;
      const filmLab = rec.filmLab;
      const baselineRoughHands = rec.roughHands;
      const site = await frozenSite();
      const served = await serveDirs([site.dir, site.publicDir]);
      const { browser, page } = await launch({ width: 1280, height: 720 });
      try {
        const sampleTier = async (tier: "rough") => {
          const url = `${served.address}?mode=capture&preset=hand.ante&seed=42&tier=${tier}&w=1280&h=720`;
          await page.goto(url, { waitUntil: "domcontentloaded" });
          await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
          return page.evaluate(async (boxes: Record<string, readonly [number, number, number, number]>) => {
            const api = (
              window as unknown as {
                vrPoker: { ready: Promise<void>; step: (n: number) => void; still: (cam: string) => string };
              }
            ).vrPoker;
            await api.ready;
            api.step(2);
            const dataUrl = api.still("eyes");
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
            const out: Record<string, [number, number, number]> = {};
            const srgbToLabPx = (r255: number, g255: number, b255: number): [number, number, number] => {
              const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
              const r = lin(r255 / 255);
              const g = lin(g255 / 255);
              const b = lin(b255 / 255);
              const x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047;
              const y = r * 0.2126729 + g * 0.7151522 + b * 0.072175;
              const z = (r * 0.0193339 + g * 0.119192 + b * 0.9503041) / 1.08883;
              const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
              const fx = f(x);
              const fy = f(y);
              const fz = f(z);
              return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
            };
            for (const [k, [x0, y0, x1, y1]] of Object.entries(boxes)) {
              const d = ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
              let l = 0;
              let a = 0;
              let b = 0;
              const n = d.length / 4;
              for (let i = 0; i < d.length; i += 4) {
                const [pl, pa, pb] = srgbToLabPx(d[i]!, d[i + 1]!, d[i + 2]!);
                l += pl;
                a += pa;
                b += pb;
              }
              out[k] = [l / n, a / n, b / n];
            }
            return out;
          }, BOXES);
        };

        const roughLab = await sampleTier("rough");

        const tieDe = labDist(roughLab.tie!, filmLab.tie!);
        const shirtDe = labDist(roughLab.shirt!, filmLab.shirt!);
        const vestDe = labDist(roughLab.vest!, filmLab.vest!);
        const handLShift = labDist(roughLab.handL!, baselineRoughHands.handL);
        const handRShift = labDist(roughLab.handR!, baselineRoughHands.handR);

        expect(tieDe, `tie dE=${tieDe.toFixed(2)} (if a recorded pose/asset moved, run: ${RECORD_SCRIPT})`).toBeLessThanOrEqual(6.0);
        expect(shirtDe, `shirt dE=${shirtDe.toFixed(2)} (if a recorded pose/asset moved, run: ${RECORD_SCRIPT})`).toBeLessThanOrEqual(6.0);
        expect(vestDe, `vest dE=${vestDe.toFixed(2)} (if a recorded pose/asset moved, run: ${RECORD_SCRIPT})`).toBeLessThanOrEqual(6.0);
        expect(handLShift, `handL shift=${handLShift.toFixed(2)} (if a recorded pose/asset moved, run: ${RECORD_SCRIPT})`).toBeLessThanOrEqual(1.0);
        expect(handRShift, `handR shift=${handRShift.toFixed(2)} (if a recorded pose/asset moved, run: ${RECORD_SCRIPT})`).toBeLessThanOrEqual(1.0);
      } finally {
        await page.goto("about:blank").catch(() => {});
        await browser.close();
        await served.close();
      }
    },
    120_000,
  );

  it(
    "B1913 (2) / B1915 (3): rough skin grade leaves Sal's collar, tie, vest, and jacket within 1.0 CIELAB (grade on vs off) while grading his face",
    async () => {
      const site = await frozenSite();
      const served = await serveDirs([site.dir, site.publicDir]);
      const { browser, page } = await launch({ width: 512, height: 384 });
      const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };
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
            /* eslint-disable @typescript-eslint/no-explicit-any */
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
          `[B1915 rough grade ON vs OFF] collar=${dCollar.toFixed(2)} tie=${dTie.toFixed(2)} vest=${dVest.toFixed(2)} jacket=${dJacket.toFixed(2)} face=${dFace.toFixed(2)}`,
        );
        expect(dCollar, `collar dE=${dCollar.toFixed(2)}`).toBeLessThanOrEqual(1.0);
        expect(dTie, `tie dE=${dTie.toFixed(2)}`).toBeLessThanOrEqual(1.0);
        expect(dVest, `vest dE=${dVest.toFixed(2)}`).toBeLessThanOrEqual(1.0);
        expect(dJacket, `jacket dE=${dJacket.toFixed(2)}`).toBeLessThanOrEqual(1.0);
        expect(dFace, `face dE=${dFace.toFixed(2)}`).toBeGreaterThan(1.0);
      } finally {
        await page.goto("about:blank").catch(() => {});
        await browser.close();
        await served.close();
      }
    },
    120_000,
  );
});

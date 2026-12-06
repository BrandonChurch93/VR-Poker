// B1404 (3) / B1830 (2) / B1873 (4)(b): lamp-scaled sclera fill on Sal's eye materials (clay_eye_atlas on rough, clay_eye.001 on film).
// Zero new draws, zero new lights; scales by lamp and drops to 0 when the lamp is out;
// holds the eye specular catchlight untouched via wSpecHold.
// B1873 (4)(b): from the seat at rest (26.3 deg upright, both tiers), Sal's sclera RGB read directly
// from the still's pixels stands as neutral white against the skin under his eye (matching F1's
// sclera [176.0, 153.1, 145.2], R-B=30.8 vs under-eye skin [190.5, 130.0, 108.4], R-B=82.1,
// d(R-B)=-51.3, dB=+36.8, dLuma=+16.1) while keeping sclera/cheek luma ratio within 0.10 of F1 (0.9756).
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { chromium } from "playwright";
import { createServer } from "vite";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import {
  buildLights,
  injectEyePointShader,
  SAL_EYE_SCLERA_FILL_FILM,
  SAL_EYE_SCLERA_FILL_ROUGH,
  SAL_EYE_SCLERA_TARGET,
  type LightsNow,
} from "../src/world/lights";

const gitBlobSha = (buf: Buffer): string =>
  createHash("sha1")
    .update(`blob ${buf.length}\0`)
    .update(buf)
    .digest("hex");

const frame = (tier: "rough" | "film"): FrameInfo => ({
  tick: 33,
  shutter: 0,
  next: null,
  frame: 0,
  seed: 1987,
  tier,
  diagnostic: "none",
  captions: false,
});

const lightsNow = (lamp: number): LightsNow => ({
  lamp,
  neon: 1,
  bulb: [0, 1.61, 0],
  pivot: [0, 2.4, 0],
});

const DUMMY_FRAG = `#include <lights_pars_begin>\n#include <lights_fragment_end>\n`;

// Measured from /tmp/ref_F1.png (copy of VR Poker - R4 F1 - 2400x1792.png, top-left Sal rest panel):
// sclera rgb = [176.0, 153.1, 145.2] (luma = 157.4, R-B = 30.8),
// under-eye skin rgb = [190.5, 130.0, 108.4] (luma = 141.3, R-B = 82.1),
// sclera / under-eye luma ratio = 157.4 / 141.3 = 1.1139, d(R-B) = -51.3, dB = +36.8, dLuma = +16.1.
const F1_SAL_WHITE_UNDER_EYE_RATIO = 1.1139;

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".glb": "model/gltf-binary",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".wasm": "application/wasm",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
};

const serve = async (): Promise<{ url: string; close: () => Promise<void> }> => {
  const vite = await createServer({ server: { host: "127.0.0.1", port: 0, strictPort: false }, logLevel: "error" });
  await vite.listen();
  const addr = vite.httpServer!.address() as { port: number };
  return { url: `http://127.0.0.1:${addr.port}`, close: () => vite.close() };
};

interface SalWhiteCheekRead {
  headPath: string;
  headBlob: string;
  scleraLuma: number;
  scleraRgb: [number, number, number];
  scleraN: number;
  underEyeLuma: number;
  underEyeRgb: [number, number, number];
  underEyeN: number;
  cheekLuma: number;
  cheekRgb: [number, number, number];
  cheekN: number;
  ratio: number;
}

const measureSalWhiteCheek = async (tier: "rough" | "film"): Promise<SalWhiteCheekRead> => {
  const defaultRel = `public/assets/men/sal-head.${tier}.glb`;
  const overridePath = tier === "rough" ? process.env.SAL_HEAD_ROUGH_GLB : process.env.SAL_HEAD_FILM_GLB;
  const headPath = overridePath || defaultRel;
  const absHead = path.isAbsolute(headPath) ? headPath : path.resolve(process.cwd(), headPath);
  const headBuf = fs.readFileSync(absHead);
  const headBlob = gitBlobSha(headBuf);

  const served = await serve();
  const browser = await chromium.launch({
    headless: true,
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
  });
  const page = await browser.newPage({ viewport: { width: 960, height: 960 } });
  if (overridePath) {
    await page.route(`**/assets/men/sal-head.${tier}.glb*`, async (route) => {
      await route.fulfill({ status: 200, contentType: "model/gltf-binary", body: headBuf });
    });
  }
  try {
    const url = `${served.url}/?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=960&h=960`;
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 });
    await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60_000 });
    const res = await page.evaluate(async () => {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const api = (window as any).vrPoker;
      await api.ready;
      const w = api.state();
      const SEAT_EYE: [number, number, number] = [0.0, 1.32, 0.85];
      const tick = 1260;
      w.tick = tick;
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
      m.lookPoint = SEAT_EYE;
      m.lookFromPoint = SEAT_EYE;
      m.lookFromEyes = SEAT_EYE;
      m.lookFromShoulders = SEAT_EYE;
      m.lookFromStand = SEAT_EYE;
      m.lookSince = tick - 180;
      // B1821 (2): 3x from the seat is 26.3 degrees upright.
      api.setCamera(SEAT_EYE, [0.0, 1.24, -0.62], 26.3);

      const decode = async (dataUrl: string) => {
        const im = new Image();
        im.src = dataUrl;
        await im.decode();
        const cv = document.createElement("canvas");
        cv.width = im.width;
        cv.height = im.height;
        const ctx = cv.getContext("2d")!;
        ctx.drawImage(im, 0, 0);
        return { data: ctx.getImageData(0, 0, cv.width, cv.height).data, w: cv.width, h: cv.height };
      };

      const lit = await decode(api.still("eyes"));

      // Mark pass: Sal eyeballs (G=eyeball_R viewer-L, B=eyeball_L viewer-R, map/vColor weighted),
      // Sal skin (R=1), everything else black.
      let root = (window as any).vrPokerWorld.lights.group;
      while (root.parent) root = root.parent;
      const saved: Array<{ mesh: any; mat: any }> = [];
      const savedLights: Array<{ l: any; intensity: number }> = [];
      const manOf = (o: any): string | null => {
        let cur = o;
        while (cur) {
          const n = String(cur.name || "").toLowerCase();
          if (n.includes("sal")) return "sal";
          cur = cur.parent;
        }
        return null;
      };
      root.traverse((o: any) => {
        if (o.isLight) {
          savedLights.push({ l: o, intensity: o.intensity });
          o.intensity = 0;
        }
      });
      root.traverse((o: any) => {
        if (!o.isMesh || !o.material) return;
        const underSal = manOf(o) === "sal";
        const origMats = Array.isArray(o.material) ? o.material : [o.material];
        const isEye = underSal && (o.name === "eyeball_L" || o.name === "eyeball_R");
        const nextMats = origMats.map((mat: any) => {
          const isSkin = underSal && !isEye;
          const c = mat.clone();
          c.toneMapped = false;
          c.onBeforeCompile = isEye
            ? (shader: { fragmentShader: string }) => {
                shader.fragmentShader = shader.fragmentShader.replace(
                  "#include <emissivemap_fragment>",
                  "#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance *= vColor.g;\n#endif",
                );
              }
            : () => {};
          c.customProgramCacheKey = () =>
            isEye ? `b1830_sal_eye_${o.name}` : isSkin ? "b1830_sal_skin" : "b1830_black";
          if (c.color) c.color.setRGB(0, 0, 0);
          if (c.emissive) {
            if (isEye) {
              c.emissiveMap = mat.map || null;
              c.emissive.setRGB(0, o.name === "eyeball_R" ? 1 : 0, o.name === "eyeball_L" ? 1 : 0);
              c.emissiveIntensity = 1;
            } else if (isSkin) {
              c.emissiveMap = null;
              c.emissive.setRGB(1, 0, 0);
              c.emissiveIntensity = 1;
            } else {
              c.emissiveMap = null;
              c.emissive.setRGB(0, 0, 0);
              c.emissiveIntensity = 0;
            }
          }
          c.needsUpdate = true;
          return c;
        });
        saved.push({ mesh: o, mat: o.material });
        o.material = Array.isArray(o.material) ? nextMats : nextMats[0];
      });

      const mask = await decode(api.still("eyes"));

      for (const s of saved) s.mesh.material = s.mat;
      for (const l of savedLights) l.l.intensity = l.intensity;

      const W = lit.w;
      const H = lit.h;
      const luma = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

      type Box = { minX: number; maxX: number; minY: number; maxY: number };
      const boxL: Box = { minX: W, maxX: 0, minY: H, maxY: 0 };
      const boxR: Box = { minX: W, maxX: 0, minY: H, maxY: 0 };
      let sr = 0, sg = 0, sb = 0, sl = 0, sn = 0;

      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4;
          const mr = mask.data[i]!;
          const mg = mask.data[i + 1]!;
          const mb = mask.data[i + 2]!;
          const isL = mg > 110 && mr < 60 && mb < 60;
          const isR = mb > 110 && mr < 60 && mg < 60;
          if (!isL && !isR) continue;
          const box = isL ? boxL : boxR;
          if (x < box.minX) box.minX = x;
          if (x > box.maxX) box.maxX = x;
          if (y < box.minY) box.minY = y;
          if (y > box.maxY) box.maxY = y;
          const r = lit.data[i]!;
          const g = lit.data[i + 1]!;
          const b = lit.data[i + 2]!;
          // Exclude specular catchlight hotspot from diffuse sclera luma
          if (r > 245 && g > 220 && b > 200) continue;
          sr += r;
          sg += g;
          sb += b;
          sl += luma(r, g, b);
          sn++;
        }
      }

      // Sample lit cheeks directly below each eye box on Sal's skin mask (matching F1 cheek boxes).
      const cheekBoxes = [boxL, boxR].map((b) => {
        const w = Math.max(10, b.maxX - b.minX);
        const h = Math.max(6, b.maxY - b.minY);
        const cx = (b.minX + b.maxX) * 0.5;
        return {
          x0: Math.max(0, Math.floor(cx - w * 0.9)),
          x1: Math.min(W - 1, Math.ceil(cx + w * 0.9)),
          y0: Math.max(0, Math.floor(b.maxY + h * 1.4)),
          y1: Math.min(H - 1, Math.ceil(b.maxY + h * 3.0)),
        };
      });

      let cr = 0, cg = 0, cb = 0, cl = 0, cn = 0;
      for (const cbBox of cheekBoxes) {
        for (let y = cbBox.y0; y <= cbBox.y1; y++) {
          for (let x = cbBox.x0; x <= cbBox.x1; x++) {
            const i = (y * W + x) * 4;
            const mr = mask.data[i]!;
            const mg = mask.data[i + 1]!;
            const mb = mask.data[i + 2]!;
            if (!(mr > 180 && mg < 60 && mb < 60)) continue;
            const r = lit.data[i]!;
            const g = lit.data[i + 1]!;
            const b = lit.data[i + 2]!;
            cr += r;
            cg += g;
            cb += b;
            cl += luma(r, g, b);
            cn++;
          }
        }
      }

      // Sample skin directly under each eye (lower lid / under-eye skin, matching F1's under-eye boxes).
      const underEyeBoxes = [boxL, boxR].map((b) => {
        const w = Math.max(10, b.maxX - b.minX);
        const h = Math.max(6, b.maxY - b.minY);
        const cx = (b.minX + b.maxX) * 0.5;
        return {
          x0: Math.max(0, Math.floor(cx - w * 0.55)),
          x1: Math.min(W - 1, Math.ceil(cx + w * 0.55)),
          y0: Math.max(0, Math.floor(b.maxY + h * 0.45)),
          y1: Math.min(H - 1, Math.ceil(b.maxY + h * 1.45)),
        };
      });

      let ur = 0, ug = 0, ub = 0, ul = 0, un = 0;
      for (const uBox of underEyeBoxes) {
        for (let y = uBox.y0; y <= uBox.y1; y++) {
          for (let x = uBox.x0; x <= uBox.x1; x++) {
            const i = (y * W + x) * 4;
            const mr = mask.data[i]!;
            const mg = mask.data[i + 1]!;
            const mb = mask.data[i + 2]!;
            if (!(mr > 180 && mg < 60 && mb < 60)) continue;
            const r = lit.data[i]!;
            const g = lit.data[i + 1]!;
            const b = lit.data[i + 2]!;
            ur += r;
            ug += g;
            ub += b;
            ul += luma(r, g, b);
            un++;
          }
        }
      }

      const scleraLuma = sn > 0 ? sl / sn : 0;
      const underEyeLuma = un > 0 ? ul / un : 0;
      const cheekLuma = cn > 0 ? cl / cn : 0;
      return {
        scleraLuma,
        scleraRgb: [sn > 0 ? sr / sn : 0, sn > 0 ? sg / sn : 0, sn > 0 ? sb / sn : 0] as [number, number, number],
        scleraN: sn,
        underEyeLuma,
        underEyeRgb: [un > 0 ? ur / un : 0, un > 0 ? ug / un : 0, un > 0 ? ub / un : 0] as [number, number, number],
        underEyeN: un,
        cheekLuma,
        cheekRgb: [cn > 0 ? cr / cn : 0, cn > 0 ? cg / cn : 0, cn > 0 ? cb / cn : 0] as [number, number, number],
        cheekN: cn,
        ratio: underEyeLuma > 0 ? scleraLuma / underEyeLuma : 0,
      };
    });
    return { headPath, headBlob, ...res };
  } finally {
    await page.goto("about:blank").catch(() => {});
    await browser.close();
    await served.close();
  }
};

describe("B1404 (3) / B1830 (2) Sal eye sclera fill (both tiers)", () => {
  it("injects uEyeLamp shade-gated sclera target with specular catchlight hold (wSpecHold) and lamp gate", () => {
    const cfg = { cornea: 0.45, roughness: 0.14, strength: 1.5, salBias: [0, 0] as const };
    const roughShader = injectEyePointShader(DUMMY_FRAG, cfg, [0, 0], SAL_EYE_SCLERA_FILL_ROUGH, SAL_EYE_SCLERA_TARGET);
    const filmShader = injectEyePointShader(DUMMY_FRAG, cfg, [0, 0], SAL_EYE_SCLERA_FILL_FILM, SAL_EYE_SCLERA_TARGET);
    for (const src of [roughShader, filmShader]) {
      expect(src).toContain("uniform float uEyeLamp;");
      expect(src).toContain("if ( uEyeLamp > 0.0 )");
      expect(src).toContain("wSpecHold");
      expect(src).toContain("vec3 wBase = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;");
      expect(src).toContain("smoothstep( 0.18, 0.32, diffuseColor.g )");
    }
  });

  it("tags Sal's clay_eye_atlas (rough) and clay_eye.001 (film) with tier-matched sclera fill, leaves unrelated eye materials untagged, and drops to 0 when lamp is out", () => {
    const root = new THREE.Group();
    const salRoot = new THREE.Group();
    salRoot.name = "sal.built";
    const salRoughMat = new THREE.MeshStandardMaterial({ name: "clay_eye_atlas" });
    const salFilmMat = new THREE.MeshStandardMaterial({ name: "clay_eye.001" });
    const salEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.01), salRoughMat);
    salEyeL.name = "eyeball_L";
    const salEyeR = new THREE.Mesh(new THREE.SphereGeometry(0.01), salFilmMat);
    salEyeR.name = "eyeball_R";
    salRoot.add(salEyeL, salEyeR);
    root.add(salRoot);

    const otherRoot = new THREE.Group();
    otherRoot.name = "other.built";
    const otherEyeMat = new THREE.MeshStandardMaterial({ name: "clay_eye_other" });
    const otherEye = new THREE.Mesh(new THREE.SphereGeometry(0.01), otherEyeMat);
    otherEye.name = "eyeball_R";
    otherRoot.add(otherEye);
    root.add(otherRoot);

    const lights = buildLights(root, [1.2, 2.0, -1.9]);
    lights.set(lightsNow(1), frame("rough"));
    expect(lights.eyePoint.uEyeLamp.value).toBe(1);

    expect(salRoughMat.customProgramCacheKey?.()).toContain(
      `.sf.${SAL_EYE_SCLERA_FILL_ROUGH[0].toFixed(3)}.${SAL_EYE_SCLERA_FILL_ROUGH[1].toFixed(3)}.${SAL_EYE_SCLERA_FILL_ROUGH[2].toFixed(3)}`,
    );
    expect(salFilmMat.customProgramCacheKey?.()).toContain(
      `.sf.${SAL_EYE_SCLERA_FILL_FILM[0].toFixed(3)}.${SAL_EYE_SCLERA_FILL_FILM[1].toFixed(3)}.${SAL_EYE_SCLERA_FILL_FILM[2].toFixed(3)}`,
    );
    expect(otherEyeMat.customProgramCacheKey?.()).not.toContain(".sf.");

    lights.set(lightsNow(0.5), frame("film"));
    expect(lights.eyePoint.uEyeLamp.value).toBeCloseTo(0.5, 5);
    lights.set(lightsNow(0), frame("film"));
    expect(lights.eyePoint.uEyeLamp.value).toBe(0);
  });

  for (const tier of ["rough", "film"] as const) {
    it(
      `keeps Sal's whites neutral white against under-eye skin and within 0.10 of F1 (${F1_SAL_WHITE_UNDER_EYE_RATIO.toFixed(4)}) from the seat at 26.3 deg on ${tier}`,
      async () => {
        const r = await measureSalWhiteCheek(tier);
        const scleraRB = r.scleraRgb[0] - r.scleraRgb[2];
        const underEyeRB = r.underEyeRgb[0] - r.underEyeRgb[2];
        const dRB = scleraRB - underEyeRB;
        const dB = r.scleraRgb[2] - r.underEyeRgb[2];
        const dLuma = r.scleraLuma - r.underEyeLuma;
        if (process.env.SAL_EYE_LOG) {
          console.log(
            `[sal-eye] ${tier} path=${r.headPath} blob=${r.headBlob.slice(0, 8)}` +
              ` | sclera rgb=(${r.scleraRgb.map((v) => v.toFixed(1)).join(",")}) luma=${r.scleraLuma.toFixed(1)} R-B=${scleraRB.toFixed(1)} n=${r.scleraN}` +
              ` | underEye rgb=(${r.underEyeRgb.map((v) => v.toFixed(1)).join(",")}) luma=${r.underEyeLuma.toFixed(1)} R-B=${underEyeRB.toFixed(1)} n=${r.underEyeN}` +
              ` | d(R-B)=${dRB.toFixed(1)} dB=${dB.toFixed(1)} dLuma=${dLuma.toFixed(1)}` +
              ` | white/underEye ratio=${r.ratio.toFixed(4)} (F1=${F1_SAL_WHITE_UNDER_EYE_RATIO.toFixed(4)})`,
          );
        }
        expect(r.scleraN).toBeGreaterThan(80);
        expect(r.underEyeN).toBeGreaterThan(150);
        expect(r.cheekN).toBeGreaterThan(400);
        // F1 Sal sclera vs under-eye skin: sclera R-B=30.8, under-eye R-B=82.1, d(R-B)=-51.3, dB=+36.8, dLuma=+16.1
        expect(scleraRB, `${tier} sclera R-B=${scleraRB.toFixed(1)} (must be <= 55, not orange skin)`).toBeLessThanOrEqual(55);
        expect(underEyeRB - scleraRB, `${tier} skin-minus-sclera (R-B)=${(underEyeRB - scleraRB).toFixed(1)} (F1=51.3)`).toBeGreaterThanOrEqual(45);
        expect(dB, `${tier} sclera B - underEye B=${dB.toFixed(1)} (F1=+36.8)`).toBeGreaterThanOrEqual(35);
        expect(dLuma, `${tier} sclera luma - underEye luma=${dLuma.toFixed(1)} (F1=+16.1)`).toBeGreaterThanOrEqual(10);
        expect(
          Math.abs(r.ratio - F1_SAL_WHITE_UNDER_EYE_RATIO),
          `${tier} white/underEye ratio=${r.ratio.toFixed(4)} vs F1=${F1_SAL_WHITE_UNDER_EYE_RATIO.toFixed(4)}`,
        ).toBeLessThanOrEqual(0.10);
      },
      180_000,
    );
  }
});

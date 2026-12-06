// B1761 (3): shade-gated lamp-scaled sclera target on Donnie's donnie_clay_eye material (both tiers).
// Zero new draws, zero new lights; scales by lamp and drops to 0 when the lamp is out.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { blinkAt } from "../src/faces/live";
import {
  buildLights,
  DONNIE_EYE_SCLERA_FILL,
  injectEyePointShader,
  type LightsNow,
} from "../src/world/lights";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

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

// V1 Donnie sclera targets (MEASURED from copy of VR Poker - R4 V1 - 2720x1530.png, B1761 (3)):
const V1_VIEWER_L = [217.0, 121.0, 91.0] as const;
const V1_VIEWER_R = [202.3, 130.6, 102.2] as const;

type ScleraRead = { rgb: [number, number, number]; n: number; px255: number };

const maxChDiff = (a: readonly [number, number, number], b: readonly [number, number, number]): number =>
  Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));

const pickNonBlinkTick = (seed: number, startTick: number): number => {
  const w = emptyWorld(config, seed);
  for (let t = startTick; t < startTick + 300; t++) {
    let clear = true;
    for (let k = t; k <= t + 4; k++) {
      if (blinkAt(w, "Donnie", k, config) > 0) {
        clear = false;
        break;
      }
    }
    if (clear) return t;
  }
  throw new Error(`No non-blinking tick found for Donnie after ${startTick}`);
};

const measureDonnieSclera = async (tier: "rough" | "film"): Promise<{ L: ScleraRead; R: ScleraRead }> => {
  const site = await frozenSite();
  const served = await serveDirs([site.dir, site.publicDir]);
  const { browser, page } = await launch({ width: 640, height: 640 });
  const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };
  await page.route("**/audio/*/voice/*.json", async (route: { fulfill: (r: Record<string, unknown>) => Promise<void> }) => {
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) });
  });
  const restTick = pickNonBlinkTick(1987, 1200);
  try {
    await page.setViewportSize({ width: 640, height: 640 });
    await page.goto(`${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=640&h=640`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
    return await page.evaluate(async (tick: number) => {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const api = (window as any).vrPoker;
      await api.ready;
      const w = api.state();
      const SEAT_EYE = [0, 1.32, 0.85];
      w.tick = tick;
      w.talk.speaking.length = 0;
      const m = w.men.Donnie;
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
      api.setCamera(SEAT_EYE, [0.999, 1.255, -0.205], 14.0);
      const litUrl: string = api.still("eyes");

      // Fast Donnie-only sclera mark pass (eyeball_R viewer-L = green, eyeball_L viewer-R = blue, sclera via emissiveMap = mat.map)
      let root = (window as any).vrPokerWorld.lights.group;
      while (root.parent) root = root.parent;
      const eyeBulb = (window as any).vrPokerWorld.lights.eyePoint.uEyeBulbColor.value;
      const savedBulb = eyeBulb.clone();
      const origSet = eyeBulb.set.bind(eyeBulb);
      const savedVis = new Map<any, boolean>();
      const savedCast = new Map<any, boolean>();
      const savedMat = new Map<any, any>();
      const savedLight = new Map<any, number>();
      const clones: any[] = [];
      const manOf = (obj: any): string | null => {
        let cur = obj;
        while (cur) {
          const n = String(cur.name || "").toLowerCase();
          if (n.includes("donnie")) return "donnie";
          cur = cur.parent;
        }
        return null;
      };
      root.traverse((o: any) => {
        if (o.isLight) {
          savedLight.set(o, o.intensity);
          o.intensity = 0;
          return;
        }
        if (!o.isMesh) return;
        savedCast.set(o, o.castShadow);
        o.castShadow = false;
        if (manOf(o) !== "donnie") {
          savedVis.set(o, o.visible);
          o.visible = false;
          return;
        }
        if (!o.material) return;
        savedMat.set(o, o.material);
        const origMats = Array.isArray(o.material) ? o.material : [o.material];
        const dEye = o.name === "eyeball_L" || o.name === "eyeball_R";
        const nextMats = origMats.map((mat: any) => {
          const c = mat.clone();
          c.toneMapped = false;
          c.onBeforeCompile = dEye
            ? (shader: { fragmentShader: string }) => {
                shader.fragmentShader = shader.fragmentShader.replace(
                  "#include <emissivemap_fragment>",
                  "#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance *= vColor.g;\n#endif",
                );
              }
            : () => {};
          c.customProgramCacheKey = () => (dEye ? `b1761_donnie_eye_vc_${o.name}` : "b1761_donnie_black");
          if (c.color) c.color.setRGB(0, 0, 0);
          if (c.emissive) {
            if (dEye) {
              c.emissiveMap = mat.map || null;
              c.emissive.setRGB(0, o.name === "eyeball_R" ? 1 : 0, o.name === "eyeball_L" ? 1 : 0);
              c.emissiveIntensity = 1;
            } else {
              c.emissiveMap = null;
              c.emissive.setRGB(0, 0, 0);
            }
          }
          c.map = null;
          if ("roughness" in c) c.roughness = 1;
          if ("metalness" in c) c.metalness = 0;
          if ("envMapIntensity" in c) c.envMapIntensity = 0;
          c.needsUpdate = true;
          clones.push(c);
          return c;
        });
        o.material = Array.isArray(o.material) ? nextMats : nextMats[0];
      });

      eyeBulb.set(0, 0, 0);
      eyeBulb.set = () => eyeBulb;
      const maskUrl: string = api.still("eyes");
      eyeBulb.set = origSet;
      eyeBulb.copy(savedBulb);
      for (const [o, inten] of savedLight) o.intensity = inten;
      for (const [o, vis] of savedVis) o.visible = vis;
      for (const [o, cs] of savedCast) o.castShadow = cs;
      for (const [o, mat] of savedMat) o.material = mat;
      for (const c of clones) c.dispose();

      const decode = async (u: string) => {
        const im = new Image();
        im.src = u;
        await im.decode();
        const cv = document.createElement("canvas");
        cv.width = im.width;
        cv.height = im.height;
        const ctx = cv.getContext("2d")!;
        ctx.drawImage(im, 0, 0);
        return ctx.getImageData(0, 0, im.width, im.height).data;
      };
      const [lit, mask] = await Promise.all([decode(litUrl), decode(maskUrl)]);
      const sample = (side: "L" | "R"): ScleraRead => {
        let sr = 0;
        let sg = 0;
        let sb = 0;
        let n = 0;
        let px255 = 0;
        for (let i = 0; i < lit.length; i += 4) {
          const mg = mask[i + 1]!;
          const mb = mask[i + 2]!;
          // Sclera pixels have high map brightness (> 130) in green (viewer-L) or blue (viewer-R)
          const isSide = side === "L" ? mg > 130 && mb < 80 : mb > 130 && mg < 80;
          if (!isSide) continue;
          const r = lit[i]!;
          const g = lit[i + 1]!;
          const b = lit[i + 2]!;
          // Exclude catchlight hotspot pixels from diffuse sclera mean and clip count
          if (r > 245 && g > 220 && b > 200) continue;
          if (r >= 254 || g >= 254 || b >= 254) px255++;
          sr += r;
          sg += g;
          sb += b;
          n++;
        }
        return { rgb: n > 0 ? [sr / n, sg / n, sb / n] : [0, 0, 0], n, px255 };
      };
      return { L: sample("L"), R: sample("R") };
    }, restTick);
  } finally {
    await page.goto("about:blank").catch(() => {});
    await browser.close();
    await served.close();
  }
};

describe("B1761 (3) Donnie donnie_clay_eye shade-gated sclera target (both tiers)", () => {
  it("injects uEyeLamp sclera target on Donnie's donnie_clay_eye only and drops to 0 when lamp is out", () => {
    const cfg = { cornea: 0.42, roughness: 0.14, strength: 4.3, salBias: [0, 0] as const };
    const withoutFill = injectEyePointShader(DUMMY_FRAG, cfg, [0, 0], null);
    const withTarget = injectEyePointShader(DUMMY_FRAG, cfg, [0, 0], DONNIE_EYE_SCLERA_FILL, [0.8, 0.25, 0.12], true);
    expect(withoutFill).not.toContain("wSclera");
    expect(withTarget).toContain("wSclera");
    expect(withTarget).toContain("uEyeLamp");

    const parent = new THREE.Group();
    const donnieBuilt = new THREE.Group();
    donnieBuilt.name = "donnie.built";
    const eyeMat = new THREE.MeshStandardMaterial({ name: "donnie_clay_eye" });
    const eyeMesh = new THREE.Mesh(new THREE.SphereGeometry(0.01), eyeMat);
    eyeMesh.name = "eyeball_L";
    donnieBuilt.add(eyeMesh);
    parent.add(donnieBuilt);

    const lights = buildLights(parent, [0, 2, -1]);
    lights.set(lightsNow(1), frame("film"));
    expect(lights.eyePoint.uEyeLamp.value).toBe(1);
    lights.set(lightsNow(0), frame("film"));
    expect(lights.eyePoint.uEyeLamp.value).toBe(0);
  });

  for (const tier of ["rough", "film"] as const) {
    it(
      `matches V1 Donnie sclera colour within 22 per channel on both eyes with <= 4% clipped pixels on ${tier}`,
      async () => {
        const res = await measureDonnieSclera(tier);
        const dL = maxChDiff(res.L.rgb, V1_VIEWER_L);
        const dR = maxChDiff(res.R.rgb, V1_VIEWER_R);
        if (process.env.DONNIE_EYE_LOG) {
          console.log(
            `[donnie-eye] ${tier} L=(${res.L.rgb.map((v) => v.toFixed(1)).join(",")}) n=${res.L.n} px255=${res.L.px255} dV1=${dL.toFixed(1)} | R=(${res.R.rgb.map((v) => v.toFixed(1)).join(",")}) n=${res.R.n} px255=${res.R.px255} dV1=${dR.toFixed(1)}`,
          );
        }
        expect(res.L.n).toBeGreaterThan(80);
        expect(res.R.n).toBeGreaterThan(80);
        expect(dL, `${tier} viewer-L maxChDiff=${dL.toFixed(1)}`).toBeLessThanOrEqual(22);
        expect(dR, `${tier} viewer-R maxChDiff=${dR.toFixed(1)}`).toBeLessThanOrEqual(22);
        expect(res.L.px255 / Math.max(1, res.L.n)).toBeLessThanOrEqual(0.04);
        expect(res.R.px255 / Math.max(1, res.R.n)).toBeLessThanOrEqual(0.04);
      },
      180_000,
    );
  }
});

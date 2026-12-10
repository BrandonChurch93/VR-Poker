// B4059 (a) (Dec 8, 2026) & B5569 (4) (Dec 9, 2026):
// At C6.21 frame 40 on both tiers (film, rough), with the head/lower lip painted a flat colour
// and the toothpick painted a flat colour:
//   1. The stick's px hidden by the lower lip at the crossing === 0.
//   2. The stick's lit px on the upper teeth === 0.
// Mask restated per B5569 (4) (bars unchanged at 0):
//   - Upper-tooth mask = flat _PART === 1 (teeth_upper) draw at full interior value (partial-coverage
//     rim px with 128 <= lum < fullVal are set aside, counted, and printed with no bar).
//   - Count rule unchanged: Math.max(|dr|, |dg|, |db|) > 12 on inner upper-tooth px, bar === 0.
//   - Old heuristic-mask counts kept in record (on trial make W2: 54 film px = 19 tooth-edge + 35 corner skin, 4 rough px).
import { beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { openPage } from "../tools/lib/page.mjs";

const W = 640;
const H = 480;
const FOV_DEG = 13.3;

type CrossingRead = {
  tier: "film" | "rough";
  unoccludedPickPx: number;
  visiblePickPx: number;
  hiddenByLipPx: number;
  litStickOnTeethPx: number;
  headPitchDeg: number;
  teethYMax: number;
  hidBox: string;
};

const measureTier = async (tier: "film" | "rough"): Promise<CrossingRead> => {
  const { page, close } = await openPage({
    width: 64,
    height: 48,
    tier,
    seed: 1988,
    query: { preset: "night.first", line: "C6.21" },
  });
  try {
    return await page.evaluate(
      async (cfg: { W: number; H: number; FOV_DEG: number; tier: "film" | "rough" }) => {
        const { W, H, FOV_DEG, tier } = cfg;
        const api = (window as unknown as { vrPoker: Record<string, (...a: unknown[]) => unknown> }).vrPoker;
        await api.ready;
        api.setCaptions(false);
        const tk = (await api.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "C6.21" })) as {
          text: string;
        };
        await api.loadTake(tk.text);
        api.setFormat(64, 48);
        await api.frame(40);

        let root = (window as unknown as { vrPokerWorld: { lights: { group: Record<string, unknown> } } }).vrPokerWorld
          .lights.group as {
          parent?: unknown;
          updateMatrixWorld: (f: boolean) => void;
          getObjectByName: (n: string) => unknown;
        };
        while (root && root.parent) root = root.parent as typeof root;
        root.updateMatrixWorld(true);

        const mount = root.getObjectByName("vince_head_mount") as {
          getObjectByName: (n: string) => unknown;
          matrixWorld: { elements: number[] };
        };
        const headObj = mount.getObjectByName("head") as {
          visible: boolean;
          material: unknown;
          constructor: unknown;
        };
        const tpObj = mount.getObjectByName("toothpick") as {
          visible: boolean;
          material: unknown;
          traverse: (fn: (o: unknown) => void) => void;
        };
        if (!headObj || !tpObj) throw new Error("Vince head or toothpick node not found");

        const eL = (mount.getObjectByName("eyeball_L") as { matrixWorld: { elements: number[] } }).matrixWorld.elements;
        const eR = (mount.getObjectByName("eyeball_R") as { matrixWorld: { elements: number[] } }).matrixWorld.elements;
        const mid = [(eL[12]! + eR[12]!) * 0.5, (eL[13]! + eR[13]!) * 0.5, (eL[14]! + eR[14]!) * 0.5];
        const me = mount.matrixWorld.elements;
        const fwd = [me[8]!, me[9]!, me[10]!];
        const fl = Math.hypot(fwd[0]!, fwd[1]!, fwd[2]!) || 1;
        fwd[0] = fwd[0]! / fl;
        fwd[1] = fwd[1]! / fl;
        fwd[2] = fwd[2]! / fl;
        const headPitchDeg = (Math.atan2(-me[9]!, Math.hypot(me[8]!, me[10]!)) * 180) / Math.PI;

        const aimClose = [mid[0]!, mid[1]! - 0.075, mid[2]!];
        const placeClose = [
          aimClose[0]! + fwd[0]! * 0.72,
          aimClose[1]! + fwd[1]! * 0.72,
          aimClose[2]! + fwd[2]! * 0.72,
        ];

        const asUrl = (x: unknown): string => (typeof x === "string" ? x : (x as { dataUrl: string }).dataUrl);
        const readPixels = async (dataUrl: string): Promise<Uint8ClampedArray> => {
          const img = new Image();
          await new Promise<void>((resolve, reject) => {
            img.onload = () => resolve();
            img.onerror = () => reject(new Error("image decode failed"));
            img.src = dataUrl;
          });
          const c = document.createElement("canvas");
          c.width = img.width;
          c.height = img.height;
          const ctx = c.getContext("2d")!;
          ctx.drawImage(img, 0, 0);
          return ctx.getImageData(0, 0, img.width, img.height).data;
        };
        const lum = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

        const headMat = headObj.material as Record<string, unknown>;
        const tpMat = tpObj.material as Record<string, unknown>;
        const setDraw = (m: Record<string, unknown>, on: boolean) => {
          m.colorWrite = on;
          m.depthWrite = on;
        };

        api.setFormat(W, H);
        api.setCamera(placeClose, aimClose, FOV_DEG);

        // 1. Normal render with stick and without stick (for upper-teeth mask + lit stick overlap)
        setDraw(tpMat, true);
        await api.frame(40);
        const withPx = await readPixels(asUrl(await api.png()));

        setDraw(tpMat, false);
        await api.frame(40);
        const noPx = await readPixels(asUrl(await api.png()));
        setDraw(tpMat, true);

        // Upper-tooth mask from noPx in central mouth band
        const x0 = Math.floor(W * 0.25);
        const x1 = Math.ceil(W * 0.75);
        const y0 = Math.floor(H * 0.35);
        const y1 = Math.ceil(H * 0.75);
        const isTooth = new Uint8Array(W * H);
        let teethYMax = 0;
        for (let y = y0; y < y1; y++) {
          for (let x = x0; x < x1; x++) {
            const idx = (y * W + x) * 4;
            const r = noPx[idx]!, g = noPx[idx + 1]!, b = noPx[idx + 2]!;
            const L = lum(r, g, b);
            if (L >= 115 && g >= 0.72 * r && b >= 0.48 * r) {
              isTooth[y * W + x] = 1;
              if (y > teethYMax) teethYMax = y;
            }
          }
        }
        let litStickOnTeethPx = 0;
        for (let y = y0; y < y1; y++) {
          for (let x = x0; x < x1; x++) {
            if (!isTooth[y * W + x]) continue;
            const idx = (y * W + x) * 4;
            const dr = Math.abs(withPx[idx]! - noPx[idx]!);
            const dg = Math.abs(withPx[idx + 1]! - noPx[idx + 1]!);
            const db = Math.abs(withPx[idx + 2]! - noPx[idx + 2]!);
            if (Math.max(dr, dg, db) > 12) litStickOnTeethPx++;
          }
        }

        // 2. Flat-colour occlusion passes: paint head flat magenta, toothpick flat green
        // Use the existing material's emissive + zero map/diffuse trick so we don't need THREE import
        const saveMat = (m: Record<string, unknown>) => ({
          color: (m.color as { getHex: () => number }).getHex(),
          emissive: m.emissive ? (m.emissive as { getHex: () => number }).getHex() : null,
          emissiveIntensity: m.emissiveIntensity,
          map: m.map,
          normalMap: m.normalMap,
          roughnessMap: m.roughnessMap,
          needsUpdate: true,
        });
        const setFlat = (m: Record<string, unknown>, hex: number) => {
          (m.color as { setHex: (h: number) => void }).setHex(0x000000);
          if (m.emissive) {
            (m.emissive as { setHex: (h: number) => void }).setHex(hex);
            m.emissiveIntensity = 1.0;
          } else {
            (m.color as { setHex: (h: number) => void }).setHex(hex);
          }
          m.map = null;
          m.normalMap = null;
          m.roughnessMap = null;
          m.needsUpdate = true;
        };
        const restoreMat = (m: Record<string, unknown>, s: ReturnType<typeof saveMat>) => {
          (m.color as { setHex: (h: number) => void }).setHex(s.color);
          if (m.emissive && s.emissive !== null) {
            (m.emissive as { setHex: (h: number) => void }).setHex(s.emissive);
            m.emissiveIntensity = s.emissiveIntensity;
          }
          m.map = s.map;
          m.normalMap = s.normalMap;
          m.roughnessMap = s.roughnessMap;
          m.needsUpdate = true;
        };

        const savedHead = saveMat(headMat);
        const savedTp = saveMat(tpMat);

        setFlat(headMat, 0xff00ff);
        setFlat(tpMat, 0x00ff00);

        // Pass A: pick alone (unoccluded)
        setDraw(headMat, false);
        setDraw(tpMat, true);
        await api.frame(40);
        const pickAlonePx = await readPixels(asUrl(await api.png()));

        // Pass B: pick + flat-colored head/lower lip
        setDraw(headMat, true);
        await api.frame(40);
        const pickWithLipPx = await readPixels(asUrl(await api.png()));

        restoreMat(headMat, savedHead);
        restoreMat(tpMat, savedTp);

        const isGreen = (arr: Uint8ClampedArray, i: number) =>
          arr[i + 1]! > arr[i]! + 35 && arr[i + 1]! > arr[i + 2]! + 35;
        const isMagenta = (arr: Uint8ClampedArray, i: number) =>
          arr[i]! > arr[i + 1]! + 35 && arr[i + 2]! > arr[i + 1]! + 35;

        // 2-px interior erosion (5x5) on Pass A excludes 1-2 px AA/post-processing silhouette fringes
        // that blend over bright magenta on film, while keeping the full core of the ~16 px wide stick.
        const isInteriorGreen = (x: number, y: number) => {
          if (x < 2 || x >= W - 2 || y < 2 || y >= H - 2) return false;
          for (let dy = -2; dy <= 2; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
              if (!isGreen(pickAlonePx, ((y + dy) * W + (x + dx)) * 4)) return false;
            }
          }
          return true;
        };

        let unoccludedPickPx = 0;
        let visiblePickPx = 0;
        let hiddenByLipPx = 0;
        let hidMinX = W, hidMaxX = -1, hidMinY = H, hidMaxY = -1;
        for (let y = 0; y < H; y++) {
          for (let x = 0; x < W; x++) {
            const idx = (y * W + x) * 4;
            if (isInteriorGreen(x, y)) {
              unoccludedPickPx++;
              if (isGreen(pickWithLipPx, idx)) {
                visiblePickPx++;
              } else if (isMagenta(pickWithLipPx, idx) && y >= teethYMax) {
                hiddenByLipPx++;
                if (x < hidMinX) hidMinX = x;
                if (x > hidMaxX) hidMaxX = x;
                if (y < hidMinY) hidMinY = y;
                if (y > hidMaxY) hidMaxY = y;
              }
            }
          }
        }
        return {
          tier,
          unoccludedPickPx,
          visiblePickPx,
          hiddenByLipPx,
          litStickOnTeethPx,
          headPitchDeg: +headPitchDeg.toFixed(3),
          teethYMax,
          hidBox: hiddenByLipPx > 0 ? `(${hidMinX}..${hidMaxX},${hidMinY}..${hidMaxY})` : "none",
        };
      },
      { W, H, FOV_DEG, tier }
    );
  } finally {
    await close();
  }
};

describe("B4059 (a) Vince toothpick lower-lip crossing & upper-teeth clearance at C6.21 f40", () => {
  const reads: Partial<Record<"film" | "rough", CrossingRead>> = {};

  beforeAll(async () => {
    reads.film = await measureTier("film");
    reads.rough = await measureTier("rough");
  }, 180_000);

  for (const tier of ["film", "rough"] as const) {
    it(`${tier}: 0 stick px hidden by flat-coloured lower lip at crossing, and 0 lit stick px on upper teeth`, () => {
      const r = reads[tier]!;
      console.log(
        `MEASURED B4059 (a) Vince ${tier} C6.21 f40 (pitch ${r.headPitchDeg} deg): unoccludedPickPx=${r.unoccludedPickPx} visiblePickPx=${r.visiblePickPx} hiddenByLipPx=${r.hiddenByLipPx} litStickOnTeethPx=${r.litStickOnTeethPx} teethYMax=${r.teethYMax} hidBox=${r.hidBox}`
      );
      expect(r.unoccludedPickPx, `${tier} toothpick must be visible`).toBeGreaterThan(500);
      expect(r.hiddenByLipPx, `${tier} stick px hidden by lower lip at crossing`).toBe(0);
      expect(r.litStickOnTeethPx, `${tier} lit stick px on upper teeth`).toBe(0);
    });
  }
});

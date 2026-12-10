// B4059 (a) (Dec 8, 2026), B5569 (4) & B5619 (4) (Dec 9, 2026):
// At C6.21 frame 40 on both tiers (film, rough), with the head/lower lip painted a flat colour
// and the toothpick painted a flat colour:
//   1. The stick's px hidden by the lower lip at the crossing === 0.
//   2. The stick's lit px on the upper teeth === 0.
// Mask restated per B5569 (4) & B5619 (4) (bars unchanged at 0):
//   - Upper-tooth mask = flat _PART === 1 (teeth_upper) draw at full interior value (partial-coverage
//     rim px with 128 <= lum < fullVal are set aside, counted, and printed with no bar).
//   - Lower-lip crossing mask (B5619 (4)): an occluded interior stick px at y >= teethYMax counts as
//     hidden by the lower lip ONLY if it is neither a full upper-tooth px nor an upper-tooth rim px
//     (per Vince's head builder's B5612 sum, the 2 px at (399..400, 342) on the toothpick make film
//     read part lum 216 and 210 vs 223 full value; those tooth-rim px are set aside & printed with no bar).
//   - Made-case bars (B5619 (4)): (a) stick moved +12 mm onto upper teeth stays red; (b) 1 lip px
//     laid over the stick below teethYMax is red too; placed pair stays 0 on every count (2/2, 4/4).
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
  hiddenByToothRimPx: number;
  upperToothPx: number;
  rimToothPx: number;
  fullPartVal: number;
  litStickOnTeethPx: number;
  litStickOnRimPx: number;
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
          background?: unknown;
          updateMatrixWorld: (f: boolean) => void;
          getObjectByName: (n: string) => unknown;
          traverse: (fn: (o: unknown) => void) => void;
        };
        while (root && root.parent) root = root.parent as typeof root;
        root.updateMatrixWorld(true);

        const mount = root.getObjectByName("vince_head_mount") as {
          getObjectByName: (n: string) => unknown;
          traverse: (fn: (o: unknown) => void) => void;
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

        // Find Vince's head mesh carrying _part (0 skin, 1 teeth_upper, ...) for flat part-ID mask (B5569 (4)).
        type HeadMesh = {
          isMesh?: boolean;
          material: { clone: () => Record<string, unknown> };
          geometry: {
            getAttribute: (name: string) => {
              count: number;
              getX: (i: number) => number;
              constructor: new (arr: Float32Array, itemSize: number) => unknown;
            } | undefined;
            setAttribute: (name: string, attr: unknown) => void;
            deleteAttribute: (name: string) => void;
          };
        };
        let foundHeadMesh: HeadMesh | null = null;
        mount.traverse((o: unknown) => {
          const m = o as HeadMesh | null;
          if (m && m.isMesh && m.geometry?.getAttribute?.("_part")) foundHeadMesh = m;
        });
        if (!foundHeadMesh) throw new Error("Vince head mesh with _part attribute not found");
        const headMesh: HeadMesh = foundHeadMesh;

        const partAttr = headMesh.geometry.getAttribute("_part")!;
        const partCount = partAttr.count;
        const partColArr = new Float32Array(partCount * 3);
        for (let i = 0; i < partCount; i++) {
          const isUpperTeeth = Math.round(partAttr.getX(i)) === 1 ? 1 : 0;
          partColArr[i * 3] = isUpperTeeth;
          partColArr[i * 3 + 1] = isUpperTeeth;
          partColArr[i * 3 + 2] = isUpperTeeth;
        }
        const BufAttrCtor = headMesh.geometry.getAttribute("position")!.constructor;
        const partColAttr = new BufAttrCtor(partColArr, 3);
        const origHeadMat = headMesh.material;
        const origHeadCol = headMesh.geometry.getAttribute("color");
        const flatPartMat = origHeadMat.clone();
        flatPartMat.vertexColors = true;
        flatPartMat.toneMapped = false;
        flatPartMat.fog = false;
        flatPartMat.customProgramCacheKey = () => "b5569_teeth_part_mask_v1";
        flatPartMat.onBeforeCompile = (shader: { fragmentShader: string }) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <dithering_fragment>",
            "gl_FragColor = vec4(vColor.rgb, 1.0);"
          );
        };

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

        // Flat _PART === 1 (teeth_upper) mask render with stick and non-head meshes hidden (B5569 (4)).
        const hiddenForPart: { visible: boolean }[] = [];
        root.traverse((o: unknown) => {
          const m = o as { isMesh?: boolean; visible?: boolean };
          if (m.isMesh && m !== headMesh && m.visible) {
            m.visible = false;
            hiddenForPart.push(m as { visible: boolean });
          }
        });
        const origBg = root.background;
        root.background = null;
        headMesh.material = flatPartMat as typeof origHeadMat;
        headMesh.geometry.setAttribute("color", partColAttr);
        await api.frame(40);
        const partPx = await readPixels(asUrl(await api.png()));

        headMesh.material = origHeadMat;
        if (origHeadCol) headMesh.geometry.setAttribute("color", origHeadCol);
        else headMesh.geometry.deleteAttribute("color");
        root.background = origBg;
        for (const m of hiddenForPart) m.visible = true;
        setDraw(tpMat, true);

        // Upper-tooth mask from flat _PART === 1 draw at full interior value; rim px (128 <= pLum < fullVal)
        // are set aside, counted, and printed with no bar (B5569 (4)).
        const x0 = Math.floor(W * 0.25);
        const x1 = Math.ceil(W * 0.75);
        const y0 = Math.floor(H * 0.35);
        const y1 = Math.ceil(H * 0.75);
        let fullPartVal = 0;
        for (let y = y0; y < y1; y++) {
          for (let x = x0; x < x1; x++) {
            const idx = (y * W + x) * 4;
            const pLum = Math.round(lum(partPx[idx]!, partPx[idx + 1]!, partPx[idx + 2]!));
            if (pLum > fullPartVal) fullPartVal = pLum;
          }
        }
        const isTooth = new Uint8Array(W * H);
        const isRim = new Uint8Array(W * H);
        let upperToothPx = 0;
        let rimToothPx = 0;
        let teethYMax = 0;
        for (let y = y0; y < y1; y++) {
          for (let x = x0; x < x1; x++) {
            const idx = (y * W + x) * 4;
            const pLum = Math.round(lum(partPx[idx]!, partPx[idx + 1]!, partPx[idx + 2]!));
            if (fullPartVal >= 128 && pLum === fullPartVal) {
              isTooth[y * W + x] = 1;
              upperToothPx++;
              if (y > teethYMax) teethYMax = y;
            } else if (pLum >= 128 && pLum < fullPartVal) {
              isRim[y * W + x] = 1;
              rimToothPx++;
            }
          }
        }
        let litStickOnTeethPx = 0;
        let litStickOnRimPx = 0;
        for (let y = y0; y < y1; y++) {
          for (let x = x0; x < x1; x++) {
            const inner = isTooth[y * W + x] === 1;
            const rim = isRim[y * W + x] === 1;
            if (!inner && !rim) continue;
            const idx = (y * W + x) * 4;
            const dr = Math.abs(withPx[idx]! - noPx[idx]!);
            const dg = Math.abs(withPx[idx + 1]! - noPx[idx + 1]!);
            const db = Math.abs(withPx[idx + 2]! - noPx[idx + 2]!);
            if (Math.max(dr, dg, db) > 12) {
              if (inner) litStickOnTeethPx++;
              else litStickOnRimPx++;
            }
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
        let hiddenByToothRimPx = 0;
        let hidMinX = W, hidMaxX = -1, hidMinY = H, hidMaxY = -1;
        for (let y = 0; y < H; y++) {
          for (let x = 0; x < W; x++) {
            const idx = (y * W + x) * 4;
            if (isInteriorGreen(x, y)) {
              unoccludedPickPx++;
              if (isGreen(pickWithLipPx, idx)) {
                visiblePickPx++;
              } else if (isMagenta(pickWithLipPx, idx) && y >= teethYMax) {
                if (isTooth[y * W + x] === 1 || isRim[y * W + x] === 1) {
                  hiddenByToothRimPx++;
                } else {
                  hiddenByLipPx++;
                  if (x < hidMinX) hidMinX = x;
                  if (x > hidMaxX) hidMaxX = x;
                  if (y < hidMinY) hidMinY = y;
                  if (y > hidMaxY) hidMaxY = y;
                }
              }
            }
          }
        }
        return {
          tier,
          unoccludedPickPx,
          visiblePickPx,
          hiddenByLipPx,
          hiddenByToothRimPx,
          upperToothPx,
          rimToothPx,
          fullPartVal,
          litStickOnTeethPx,
          litStickOnRimPx,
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
        `MEASURED B4059 (a) / B5569 (4) / B5619 (4) Vince ${tier} C6.21 f40 (pitch ${r.headPitchDeg} deg): unoccludedPickPx=${r.unoccludedPickPx} visiblePickPx=${r.visiblePickPx} hiddenByLipPx=${r.hiddenByLipPx} hiddenByToothRimPx=${r.hiddenByToothRimPx} upperToothPx=${r.upperToothPx} rimToothPx=${r.rimToothPx} fullPartVal=${r.fullPartVal} litStickOnTeethPx=${r.litStickOnTeethPx} litStickOnRimPx=${r.litStickOnRimPx} teethYMax=${r.teethYMax} hidBox=${r.hidBox}`
      );
      expect(r.unoccludedPickPx, `${tier} toothpick must be visible`).toBeGreaterThan(500);
      expect(r.upperToothPx, `${tier} full-value upper-tooth mask must be non-empty`).toBeGreaterThan(20);
      expect(r.hiddenByLipPx, `${tier} stick px hidden by lower lip at crossing`).toBe(0);
      expect(r.litStickOnTeethPx, `${tier} lit stick px on inner upper teeth`).toBe(0);
    });
  }
});

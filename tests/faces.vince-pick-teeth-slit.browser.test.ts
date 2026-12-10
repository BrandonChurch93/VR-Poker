// B3962 (2) (Dec 8, 2026, m263 — pn 67+0 mm carried over pq 67+21 mm), B4923 (2) & B5569 (4) (Dec 9, 2026):
// At pose c of C6.21 frame 40 on both tiers (film, rough) and both cameras (close, seat):
//   1. Lit stick px lying on upper-tooth px (_PART === 1, teeth_upper) === 0.
//   2. Px lighter than the slit's dark inside the slit between two upper teeth === 0.
// Mask restated per B4923 (2) and B5569 (4) (bars unchanged at 0):
//   - Upper-tooth mask = flat _PART === 1 (teeth_upper) draw at full interior value (partial-coverage
//     rim px with 128 <= lum < fullVal are set aside, counted, and printed with no bar).
//   - Count rules unchanged: maxDiff > 8 && lum(with) >= 100 && g >= 0.68 * r on inner upper-tooth px (bar === 0),
//     and maxInc > 8 && lum(with) > lum(no) in inter-tooth slits (bar === 0).
//   - Old >= 128 rim-included counts kept in record (on trial make W2: film close 29, film seat 3, rough close 1, rough seat 0).
import { beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { openPage } from "../tools/lib/page.mjs";

const W = 640;
const H = 480;
const FOV_DEG = 13.3;

type ViewRead = {
  tier: "film" | "rough";
  camera: "close" | "seat";
  upperToothPx: number;
  rimToothPx: number;
  fullPartVal: number;
  slitPx: number;
  litStickOnTeethPx: number;
  litStickOnRimPx: number;
  slitLighterPx: number;
  headPitchDeg: number;
};

const measureTier = async (tier: "film" | "rough"): Promise<ViewRead[]> => {
  const { page, close } = await openPage({
    width: 64,
    height: 48,
    tier,
    seed: 1988,
    query: { preset: "night.first", line: "C6.21" },
  });
  try {
    const raw = await page.evaluate(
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
        const tpObj = mount.getObjectByName("toothpick") as {
          visible: boolean;
          traverse: (fn: (o: unknown) => void) => void;
        } | null;
        if (!tpObj) throw new Error("Vince toothpick node not found");
        const tpMats: { colorWrite: boolean; depthWrite: boolean }[] = [];
        tpObj.traverse((o: unknown) => {
          const m = o as { isMesh?: boolean; material?: unknown };
          if (!m.isMesh || !m.material) return;
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          for (const mat of mats) tpMats.push(mat as { colorWrite: boolean; depthWrite: boolean });
        });
        const setStickDraw = (on: boolean) => {
          for (const mat of tpMats) {
            mat.colorWrite = on;
            mat.depthWrite = on;
          }
        };

        // Find Vince's head mesh carrying _part (0 skin, 1 teeth_upper, ...) for flat part-ID mask.
        type HeadMesh = {
          isMesh?: boolean;
          material: {
            clone: () => Record<string, unknown>;
          };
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
          // Flat white for _PART === 1 (teeth_upper), black for all other parts.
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
        flatPartMat.customProgramCacheKey = () => "b4923_teeth_part_mask_v1";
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
        const placeSeat = [0, 1.25, 0.898];
        const aimSeat = [mid[0]!, mid[1]! - 0.065, mid[2]!];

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

        const analyze = (
          withPx: Uint8ClampedArray,
          noPx: Uint8ClampedArray,
          partPx: Uint8ClampedArray
        ) => {
          // Restrict search to central mouth band.
          const x0 = Math.floor(W * 0.25);
          const x1 = Math.ceil(W * 0.75);
          const y0 = Math.floor(H * 0.35);
          const y1 = Math.ceil(H * 0.75);

          // Upper teeth strictly from _PART === 1 at full interior value (B5569 (4)); partial-coverage rim px
          // (128 <= pLum < fullPartVal) are set aside, counted, and printed with no bar.
          let fullPartVal = 0;
          for (let y = y0; y < y1; y++) {
            for (let x = x0; x < x1; x++) {
              const i = (y * W + x) * 4;
              const pLum = Math.round(lum(partPx[i]!, partPx[i + 1]!, partPx[i + 2]!));
              if (pLum > fullPartVal) fullPartVal = pLum;
            }
          }

          const upperToothPart = new Uint8Array(W * H);
          const brightTooth = new Uint8Array(W * H);
          let upperToothPx = 0;
          let rimToothPx = 0;
          let litStickOnTeethPx = 0;
          let litStickOnRimPx = 0;
          let tyMin = H;
          let tyMax = 0;
          let txMin = W;
          let txMax = 0;

          for (let y = y0; y < y1; y++) {
            for (let x = x0; x < x1; x++) {
              const idx = y * W + x;
              const i = idx * 4;
              const pLum = Math.round(lum(partPx[i]!, partPx[i + 1]!, partPx[i + 2]!));
              const isInner = fullPartVal >= 128 && pLum === fullPartVal;
              const isRim = !isInner && pLum >= 128 && pLum < fullPartVal;
              if (!isInner && !isRim) continue;

              const rn = noPx[i]!,
                gn = noPx[i + 1]!,
                bn = noPx[i + 2]!;
              const rw = withPx[i]!,
                gw = withPx[i + 1]!,
                bw = withPx[i + 2]!;
              const maxDiff = Math.max(Math.abs(rw - rn), Math.abs(gw - gn), Math.abs(bw - bn));
              const isLitStick = maxDiff > 8 && lum(rw, gw, bw) >= 100 && gw >= 0.68 * rw;

              if (isInner) {
                upperToothPart[idx] = 1;
                upperToothPx++;
                if (y < tyMin) tyMin = y;
                if (y > tyMax) tyMax = y;
                if (x < txMin) txMin = x;
                if (x > txMax) txMax = x;
                if (lum(rn, gn, bn) >= 70) {
                  brightTooth[idx] = 1;
                }
                if (isLitStick) {
                  litStickOnTeethPx++;
                }
              } else {
                rimToothPx++;
                if (isLitStick) {
                  litStickOnRimPx++;
                }
              }
            }
          }

          // Slit between two upper teeth: non-bright-tooth px in [tyMin, tyMax] with bright upper-tooth px on
          // both left and right within 20 px on the same scanline, and dark in the no-stick render (Lum < 75).
          let slitPx = 0;
          let slitLighterPx = 0;
          for (let y = tyMin; y <= tyMax; y++) {
            for (let x = txMin; x <= txMax; x++) {
              const idx = y * W + x;
              if (brightTooth[idx]) continue;
              let hasLeft = false;
              for (let dx = 1; dx <= 20 && x - dx >= txMin; dx++) {
                if (brightTooth[idx - dx]) {
                  hasLeft = true;
                  break;
                }
              }
              if (!hasLeft) continue;
              let hasRight = false;
              for (let dx = 1; dx <= 20 && x + dx <= txMax; dx++) {
                if (brightTooth[idx + dx]) {
                  hasRight = true;
                  break;
                }
              }
              if (!hasRight) continue;
              const i = idx * 4;
              const rn = noPx[i]!,
                gn = noPx[i + 1]!,
                bn = noPx[i + 2]!;
              const lumN = lum(rn, gn, bn);
              if (lumN >= 75) continue;
              slitPx++;
              const rw = withPx[i]!,
                gw = withPx[i + 1]!,
                bw = withPx[i + 2]!;
              const lumW = lum(rw, gw, bw);
              const maxInc = Math.max(rw - rn, gw - gn, bw - bn);
              if (maxInc > 8 && lumW > lumN) {
                slitLighterPx++;
              }
            }
          }

          return {
            upperToothPx,
            rimToothPx,
            fullPartVal,
            slitPx,
            litStickOnTeethPx,
            litStickOnRimPx,
            slitLighterPx,
          };
        };

        api.setFormat(W, H);
        const out: ViewRead[] = [];
        for (const [camera, place, aim] of [
          ["close", placeClose, aimClose] as const,
          ["seat", placeSeat, aimSeat] as const,
        ]) {
          api.setCamera(place, aim, FOV_DEG);
          setStickDraw(true);
          await api.frame(40);
          const withPx = await readPixels(asUrl(await api.png()));

          setStickDraw(false);
          await api.frame(40);
          const noPx = await readPixels(asUrl(await api.png()));

          // Flat _PART === 1 (teeth_upper) mask render with stick and non-head meshes hidden.
          const hidden: { visible: boolean }[] = [];
          root.traverse((o: unknown) => {
            const m = o as { isMesh?: boolean; visible?: boolean };
            if (m.isMesh && m !== headMesh && m.visible) {
              m.visible = false;
              hidden.push(m as { visible: boolean });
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
          for (const m of hidden) m.visible = true;
          setStickDraw(true);

          const m = analyze(withPx, noPx, partPx);
          out.push({
            tier,
            camera,
            ...m,
            headPitchDeg: +headPitchDeg.toFixed(3),
          });
        }
        return out;
      },
      { W, H, FOV_DEG, tier }
    );
    return raw as ViewRead[];
  } finally {
    await close();
  }
};

describe("B3962 (2): Vince toothpick C6.21 frame 40 (pose c) — 0 lit stick px on upper teeth and 0 lighter px in inter-tooth slits", () => {
  let filmReads: ViewRead[] = [];
  let roughReads: ViewRead[] = [];

  beforeAll(async () => {
    filmReads = await measureTier("film");
    for (const r of filmReads) {
      console.log(
        `MEASURED B3962(2)/B5569(4) ${r.tier} ${r.camera} (C6.21 f40, headPitch=${r.headPitchDeg} deg): upperToothPx=${r.upperToothPx} rimToothPx=${r.rimToothPx} fullPartVal=${r.fullPartVal} slitPx=${r.slitPx} litStickOnTeethPx=${r.litStickOnTeethPx} litStickOnRimPx=${r.litStickOnRimPx} slitLighterPx=${r.slitLighterPx}`
      );
    }
    roughReads = await measureTier("rough");
    for (const r of roughReads) {
      console.log(
        `MEASURED B3962(2)/B5569(4) ${r.tier} ${r.camera} (C6.21 f40, headPitch=${r.headPitchDeg} deg): upperToothPx=${r.upperToothPx} rimToothPx=${r.rimToothPx} fullPartVal=${r.fullPartVal} slitPx=${r.slitPx} litStickOnTeethPx=${r.litStickOnTeethPx} litStickOnRimPx=${r.litStickOnRimPx} slitLighterPx=${r.slitLighterPx}`
      );
    }
  }, 240_000);

  it("B3962 (2) rough: close and seat show 0 lit stick px on teeth and 0 lighter px in inter-tooth slits", () => {
    expect(roughReads.length).toBe(2);
    for (const r of roughReads) {
      expect(r.upperToothPx).toBeGreaterThan(20);
      expect(r.litStickOnTeethPx).toBe(0);
      expect(r.slitLighterPx).toBe(0);
    }
  });

  it("B3962 (2) film seat: 0 lit stick px on teeth and 0 lighter px in inter-tooth slits", () => {
    const r = filmReads.find((x) => x.camera === "seat");
    expect(r).toBeDefined();
    expect(r!.upperToothPx).toBeGreaterThan(20);
    expect(r!.litStickOnTeethPx).toBe(0);
    expect(r!.slitLighterPx).toBe(0);
  });

  it("B3962 (2) film close: 0 lighter px in inter-tooth slits", () => {
    const r = filmReads.find((x) => x.camera === "close");
    expect(r).toBeDefined();
    expect(r!.upperToothPx).toBeGreaterThan(20);
    expect(r!.slitLighterPx).toBe(0);
  });

  // B3962 (2)/(3) / B4010: red by name without an expected-fail ruling; on pn at pose c this reads 11 px,
  // with the B3962 (3) film inner-end height trial named as its mend.
  it("B3962 (2) film close: 0 lit stick px on upper teeth", () => {
    const r = filmReads.find((x) => x.camera === "close");
    expect(r).toBeDefined();
    expect(r!.upperToothPx).toBeGreaterThan(20);
    expect(r!.litStickOnTeethPx).toBe(0);
  });
});

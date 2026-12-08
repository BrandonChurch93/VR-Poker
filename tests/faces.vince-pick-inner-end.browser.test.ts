// B3802 (2) (Dec 8, 2026): Vince toothpick at pose c (64ea0b873) at the laugh (C6.21 frame 40),
// close and far, both tiers (rough & film):
//   1. The stick's inner end face shows 0 px (inner end carried back under the upper teeth into the dark).
//   2. 0 stick px on upper-tooth px stays.
// Pose c stays in src/faces/names.ts; the inner-end form mend is Vince's head's builder's.
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { openPage } from "../tools/lib/page.mjs";

const W = 420;
const H = 288;
const FOV_DEG = 13.3;

type ViewRead = {
  tier: "rough" | "film";
  view: "close" | "far";
  innerEndPx: number;
  stickOnTeethPx: number;
  stickPx: number;
};

const measureTier = async (tier: "rough" | "film"): Promise<ViewRead[]> => {
  const { page, close } = await openPage({
    width: W,
    height: H,
    tier,
    seed: 1988,
    query: { preset: "night.first", line: "C6.21" },
  });
  try {
    const raw = await page.evaluate(
      async (cfg: { W: number; H: number; FOV_DEG: number }) => {
        const { W, H, FOV_DEG } = cfg;
        const api = (window as unknown as { vrPoker: Record<string, (...a: unknown[]) => unknown> }).vrPoker;
        await api.ready;
        api.setFormat(W, H);
        api.setCaptions(false);
        const tk = (await api.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "C6.21" })) as {
          text: string;
        };
        await api.loadTake(tk.text);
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
        const tpObj = mount.getObjectByName("toothpick") as {
          visible: boolean;
          traverse: (fn: (o: unknown) => void) => void;
        };

        type MeshLike = {
          isMesh?: boolean;
          geometry: {
            clone: () => {
              setIndex: (arr: number[]) => void;
              clearGroups: () => void;
            };
            attributes: {
              position: { count: number; getX: (i: number) => number; getY: (i: number) => number; getZ: (i: number) => number };
            };
            index: { count: number; getX: (i: number) => number } | null;
          };
          material: {
            clone: () => {
              color?: { setRGB: (r: number, g: number, b: number) => void };
              emissive?: { setRGB: (r: number, g: number, b: number) => void };
              emissiveIntensity?: number;
              map?: unknown;
              emissiveMap?: unknown;
              polygonOffset?: boolean;
              polygonOffsetFactor?: number;
              polygonOffsetUnits?: number;
              needsUpdate?: boolean;
            };
          };
          clone: () => {
            geometry: unknown;
            material: unknown;
            visible: boolean;
            name: string;
          };
          parent: { add: (o: unknown) => void; remove: (o: unknown) => void };
          matrixWorld: { elements: number[] };
          visible: boolean;
        };

        const meshes: MeshLike[] = [];
        tpObj.traverse((o: unknown) => {
          const m = o as MeshLike;
          if (m.isMesh) meshes.push(m);
        });
        const mesh = meshes[0];
        if (!mesh) throw new Error("toothpick mesh not found");

        const ballL = mount.getObjectByName("eyeball_L") as { matrixWorld: { elements: number[] } };
        const ballR = mount.getObjectByName("eyeball_R") as { matrixWorld: { elements: number[] } };
        const eL = ballL.matrixWorld.elements;
        const eR = ballR.matrixWorld.elements;
        const eyeMid = [(eL[12]! + eR[12]!) * 0.5, (eL[13]! + eR[13]!) * 0.5, (eL[14]! + eR[14]!) * 0.5];

        const pos = mesh.geometry.attributes.position;
        const nVerts = pos.count;
        const pts: [number, number, number][] = [];
        let mx = 0, my = 0, mz = 0;
        for (let i = 0; i < nVerts; i++) {
          const p: [number, number, number] = [pos.getX(i), pos.getY(i), pos.getZ(i)];
          pts.push(p);
          mx += p[0]; my += p[1]; mz += p[2];
        }
        mx /= nVerts; my /= nVerts; mz /= nVerts;

        let bestD = -1;
        let aIdx = 0, bIdx = 0;
        for (let i = 0; i < nVerts; i++) {
          for (let j = i + 1; j < nVerts; j++) {
            const dx = pts[j]![0] - pts[i]![0];
            const dy = pts[j]![1] - pts[i]![1];
            const dz = pts[j]![2] - pts[i]![2];
            const d = dx * dx + dy * dy + dz * dz;
            if (d > bestD) { bestD = d; aIdx = i; bIdx = j; }
          }
        }
        let ax = pts[bIdx]![0] - pts[aIdx]![0];
        let ay = pts[bIdx]![1] - pts[aIdx]![1];
        let az = pts[bIdx]![2] - pts[aIdx]![2];
        const al = Math.hypot(ax, ay, az) || 1;
        ax /= al; ay /= al; az /= al;

        const proj = pts.map((p) => (p[0] - mx) * ax + (p[1] - my) * ay + (p[2] - mz) * az);
        let minP = Infinity, maxP = -Infinity;
        for (const v of proj) { if (v < minP) minP = v; if (v > maxP) maxP = v; }

        const me = mesh.matrixWorld.elements;
        const worldOf = (p: [number, number, number]): [number, number, number] => [
          me[0]! * p[0] + me[4]! * p[1] + me[8]! * p[2] + me[12]!,
          me[1]! * p[0] + me[5]! * p[1] + me[9]! * p[2] + me[13]!,
          me[2]! * p[0] + me[6]! * p[1] + me[10]! * p[2] + me[14]!,
        ];
        const endCenter = (target: number): [number, number, number] => {
          let cx = 0, cy = 0, cz = 0, c = 0;
          for (let i = 0; i < nVerts; i++) {
            if (Math.abs(proj[i]! - target) <= 0.0005) {
              cx += pts[i]![0]; cy += pts[i]![1]; cz += pts[i]![2]; c++;
            }
          }
          return worldOf([cx / Math.max(c, 1), cy / Math.max(c, 1), cz / Math.max(c, 1)]);
        };
        const wMin = endCenter(minP);
        const wMax = endCenter(maxP);
        const dMin = Math.hypot(wMin[0] - eyeMid[0]!, wMin[1] - eyeMid[1]!, wMin[2] - eyeMid[2]!);
        const dMax = Math.hypot(wMax[0] - eyeMid[0]!, wMax[1] - eyeMid[1]!, wMax[2] - eyeMid[2]!);
        const innerTarget = dMin <= dMax ? minP : maxP;

        const isInnerVert = proj.map((v) => Math.abs(v - innerTarget) <= 0.0005);
        const capIdx: number[] = [];
        const idxAttr = mesh.geometry.index;
        if (idxAttr) {
          for (let t = 0; t < idxAttr.count; t += 3) {
            const i0 = idxAttr.getX(t);
            const i1 = idxAttr.getX(t + 1);
            const i2 = idxAttr.getX(t + 2);
            if (isInnerVert[i0] && isInnerVert[i1] && isInnerVert[i2]) {
              capIdx.push(i0, i1, i2);
            }
          }
        }

        const capGeo = mesh.geometry.clone();
        capGeo.setIndex(capIdx);
        capGeo.clearGroups();
        const baseMat = Array.isArray(mesh.material) ? mesh.material[0]! : mesh.material;
        const capMat = baseMat.clone();
        capMat.color?.setRGB(0, 0, 0);
        capMat.emissive?.setRGB(0, 1, 0);
        capMat.emissiveIntensity = 4;
        capMat.map = null;
        capMat.emissiveMap = null;
        (capMat as unknown as { side: number }).side = 2;
        capMat.polygonOffset = true;
        capMat.polygonOffsetFactor = -4;
        capMat.polygonOffsetUnits = -4;
        capMat.needsUpdate = true;

        const capMesh = mesh.clone();
        capMesh.name = "toothpick_inner_cap_probe";
        capMesh.geometry = capGeo;
        capMesh.material = capMat;
        capMesh.visible = false;
        mesh.parent.add(capMesh);

        const mE = mount.matrixWorld.elements;
        const fwd = [mE[8]!, mE[9]!, mE[10]!];
        const fl = Math.hypot(fwd[0]!, fwd[1]!, fwd[2]!) || 1;
        fwd[0] = fwd[0]! / fl; fwd[1] = fwd[1]! / fl; fwd[2] = fwd[2]! / fl;

        const aimClose = [eyeMid[0]!, eyeMid[1]! - 0.075, eyeMid[2]!];
        const placeClose = [aimClose[0]! + fwd[0]! * 0.72, aimClose[1]! + fwd[1]! * 0.72, aimClose[2]! + fwd[2]! * 0.72];
        const placeFar = [0, 1.25, 0.898];
        const aimFar = [eyeMid[0]!, eyeMid[1]! - 0.065, eyeMid[2]!];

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

        const measure = async (place: number[], aim: number[], isClose: boolean) => {
          api.setCamera(place, aim, FOV_DEG);
          tpObj.visible = true;
          capMesh.visible = false;
          await api.frame(40);
          const normPx = await readPixels(asUrl(api.png()));
          capMesh.visible = true;
          await api.frame(40);
          const capPx = await readPixels(asUrl(api.png()));
          capMesh.visible = false;
          tpObj.visible = false;
          await api.frame(40);
          const barePx = await readPixels(asUrl(api.png()));
          tpObj.visible = true;

          const y0 = isClose ? 155 : 162;
          const y1 = isClose ? 242 : 216;
          const x0 = isClose ? 95 : 136;
          const x1 = isClose ? 330 : 286;

          let stickPx = 0;
          let stickOnTeethPx = 0;
          let innerEndPx = 0;
          for (let y = 0; y < H; y++) {
            for (let x = 0; x < W; x++) {
              const i = (y * W + x) * 4;
              const nr = normPx[i]!, ng = normPx[i + 1]!, nb = normPx[i + 2]!;
              const br = barePx[i]!, bg = barePx[i + 1]!, bb = barePx[i + 2]!;
              const cg = capPx[i + 1]!;
              const isStick = Math.max(Math.abs(nr - br), Math.abs(ng - bg), Math.abs(nb - bb)) > 8;
              if (isStick) {
                stickPx++;
                if (y >= y0 && y <= y1 && x >= x0 && x <= x1) {
                  const lum = 0.2126 * br + 0.7152 * bg + 0.0722 * bb;
                  const gr = bg / Math.max(br, 1);
                  // Upper teeth are ivory (G/R 0.74-0.84, lum > 110); cheek/lip skin is redder (G/R <= 0.68).
                  if (lum > 110 && gr > 0.72) stickOnTeethPx++;
                }
              }
              if (cg - ng > 15) {
                innerEndPx++;
              }
            }
          }
          return { innerEndPx, stickOnTeethPx, stickPx };
        };

        const close = await measure(placeClose, aimClose, true);
        const far = await measure(placeFar, aimFar, false);
        mesh.parent.remove(capMesh);
        return { close, far, capTris: capIdx.length / 3 };
      },
      { W, H, FOV_DEG },
    );

    expect(raw.capTris).toBeGreaterThan(0);
    return [
      { tier, view: "close", ...raw.close },
      { tier, view: "far", ...raw.far },
    ];
  } finally {
    await close();
  }
};

describe("B3802 (2): Vince toothpick pose c at laugh — 0 px inner end face and 0 stick px on upper teeth", () => {
  // B3802 (2): unmet bar on current 47 mm stick at pose c (64ea0b873) — blunt inner end face is exposed:
  //   rough close: innerEndPx=9 (bar 0), stickOnTeethPx=0 (bar 0), stickPx=619
  //   rough far:   innerEndPx=8 (bar 0), stickOnTeethPx=0 (bar 0), stickPx=244
  //   film close:  innerEndPx=25 (bar 0), stickOnTeethPx=0 (bar 0), stickPx=712
  //   film far:    innerEndPx=13 (bar 0), stickOnTeethPx=0 (bar 0), stickPx=249
  // Owed by /root/vince_head_builder (inner end carried on under the upper teeth into the dark); pose c stays in src/faces/names.ts.
  for (const tier of ["rough", "film"] as const) {
    it.fails(
      `${tier}: at C6.21 frame 40, close and far, inner end face shows 0 px and 0 stick px lie on upper teeth`,
      async () => {
        const reads = await measureTier(tier);
        for (const r of reads) {
          console.log(
            `MEASURED B3802 (2) Vince ${r.tier} ${r.view}: innerEndPx=${r.innerEndPx} (bar 0), stickOnTeethPx=${r.stickOnTeethPx} (bar 0), stickPx=${r.stickPx}`,
          );
        }
        for (const r of reads) {
          expect(r.innerEndPx, `Vince ${r.tier} ${r.view} inner end face shows ${r.innerEndPx} px > 0`).toBe(0);
          expect(r.stickOnTeethPx, `Vince ${r.tier} ${r.view} stick has ${r.stickOnTeethPx} px on upper teeth > 0`).toBe(0);
        }
      },
      tier === "film" ? 300_000 : 120_000,
    );
  }
});

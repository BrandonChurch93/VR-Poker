import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// B2889 (a) & B2916 (4): Sal's laugh upper-lip corrective sparse morph target `sal_laughUpperLip`.
// At weight 1.0 on both film and rough tiers:
//  - lifts the upper lip on the viewer-left third (x in [-22, -4] mm) by >= 2.2 mm
//  - holds the cigar corner (x >= +17 mm) at 0.00 mm (<= 0.05 mm)
//  - leaves _PART 1..5 mouth interior at 0.00 mm.

const HEAD_DIR = process.env.FACES_HEAD_DIR
  ? resolve(process.env.FACES_HEAD_DIR)
  : resolve(process.cwd(), "public/assets/men");

function readGlb(filePath: string) {
  const buf = readFileSync(filePath);
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8"));
  const binOff = 28 + jsonLen;

  const readAccessor = (accIdx: number): Float32Array => {
    const acc = gltf.accessors[accIdx];
    const comps = acc.type === "VEC3" ? 3 : acc.type === "VEC2" ? 2 : 1;
    const out = new Float32Array(acc.count * comps);
    if (acc.bufferView !== undefined) {
      const bv = gltf.bufferViews[acc.bufferView];
      const off = binOff + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
      for (let i = 0; i < acc.count * comps; i++) {
        if (acc.componentType === 5126) out[i] = buf.readFloatLE(off + i * 4);
        else if (acc.componentType === 5123) out[i] = buf.readUInt16LE(off + i * 2);
        else if (acc.componentType === 5121) out[i] = buf.readUInt8(off + i);
      }
    }
    if (acc.sparse) {
      const sp = acc.sparse;
      const ibv = gltf.bufferViews[sp.indices.bufferView];
      const ioff = binOff + (ibv.byteOffset ?? 0) + (sp.indices.byteOffset ?? 0);
      const vbv = gltf.bufferViews[sp.values.bufferView];
      const voff = binOff + (vbv.byteOffset ?? 0) + (sp.values.byteOffset ?? 0);
      for (let k = 0; k < sp.count; k++) {
        const vi =
          sp.indices.componentType === 5125
            ? buf.readUInt32LE(ioff + k * 4)
            : sp.indices.componentType === 5123
              ? buf.readUInt16LE(ioff + k * 2)
              : buf.readUInt8(ioff + k);
        for (let c = 0; c < comps; c++) {
          out[vi * comps + c] = buf.readFloatLE(voff + (k * comps + c) * 4);
        }
      }
    }
    return out;
  };

  for (const m of gltf.meshes) {
    const targetNames: string[] = m.extras?.targetNames ?? [];
    for (const p of m.primitives) {
      const matName: string = gltf.materials?.[p.material]?.name ?? "";
      if (!matName.includes("clay_head")) continue;
      const pos = readAccessor(p.attributes.POSITION);
      const part = p.attributes._PART !== undefined ? readAccessor(p.attributes._PART) : null;
      const joIdx = targetNames.indexOf("jawOpen");
      const jo = joIdx >= 0 ? readAccessor(p.targets[joIdx].POSITION) : null;
      const ulIdx = targetNames.indexOf("sal_laughUpperLip");
      const ul = ulIdx >= 0 ? readAccessor(p.targets[ulIdx].POSITION) : null;
      return { pos, part, jo, ul, hasTarget: ulIdx >= 0 };
    }
  }
  throw new Error(`clay_head primitive not found in ${filePath}`);
}

describe("B2889 (a) / B2916 (4): Sal sal_laughUpperLip corrective morph target", () => {
  for (const tier of ["film", "rough"] as const) {
    it(`${tier}: lifts viewer-left upper lip >= 2.2 mm, holds cigar corner at 0.00 mm, and leaves _PART 1..5 at 0.00 mm`, () => {
      const { pos, part, jo, ul, hasTarget } = readGlb(resolve(HEAD_DIR, `sal-head.${tier}.glb`));
      expect(hasTarget, `${tier}: sal_laughUpperLip target present`).toBe(true);
      expect(ul).not.toBeNull();

      const n = pos.length / 3;
      let maxLeftThirdLiftMm = 0;
      let maxCigarCornerMm = 0;
      let maxNonSkinMm = 0;

      for (let i = 0; i < n; i++) {
        const x = pos[i * 3];
        const y = pos[i * 3 + 1];
        const z = pos[i * 3 + 2];
        const dyMm = ul![i * 3 + 1] * 1000;
        const magMm = Math.hypot(ul![i * 3], ul![i * 3 + 1], ul![i * 3 + 2]) * 1000;
        const isSkin = part ? part[i] === 0 : true;

        if (!isSkin) {
          if (magMm > maxNonSkinMm) maxNonSkinMm = magMm;
          continue;
        }
        const joDy = jo ? jo[i * 3 + 1] : 0;
        // Viewer-left third of upper lip
        if (x >= -0.022 && x <= -0.004 && y > -0.086 && y < -0.050 && z > 0.022 && joDy > -0.006) {
          if (dyMm > maxLeftThirdLiftMm) maxLeftThirdLiftMm = dyMm;
        }
        // Cigar corner (Sal's left mouth corner, x >= +17 mm)
        if (x >= 0.017 && y > -0.095 && y < -0.045 && z > 0.020) {
          if (Math.abs(dyMm) > maxCigarCornerMm) maxCigarCornerMm = Math.abs(dyMm);
        }
      }

      console.log(
        `MEASURED B2889(a) ${tier} sal_laughUpperLip: leftThirdLift=${maxLeftThirdLiftMm.toFixed(2)}mm cigarCorner=${maxCigarCornerMm.toFixed(2)}mm nonSkin=${maxNonSkinMm.toFixed(4)}mm`,
      );
      expect(maxLeftThirdLiftMm, `${tier}: viewer-left third lift (mm)`).toBeGreaterThanOrEqual(2.2);
      expect(maxCigarCornerMm, `${tier}: cigar corner lift (mm)`).toBeLessThanOrEqual(0.05);
      expect(maxNonSkinMm, `${tier}: _PART 1..5 delta (mm)`).toBeLessThanOrEqual(0.001);
    });
  }
});

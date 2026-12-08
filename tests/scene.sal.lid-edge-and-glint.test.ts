import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "..");

type TierStats = {
  llBright: number;
  llMaxLum: number;
  canthBright: number;
  shelfCount: number;
  shelfMinG: number;
  nrmSpikes: number;
  nrmMaxDev: number;
  ocPale: number;
  ocMaxLum: number;
  ocSkinMinLum: number;
  ocSkinMedLum: number;
  ocMinMrG: number;
  ocNrmSpikes: number;
  gapR: number;
  gapL: number;
  cardsZeroDiffMm: number;
  cardsQuarterDiffMm: number;
  cardsHalfDiffMm: number;
  cardsQuarterMinHMm: number;
};

function measureGlb(relPath: string): TierStats {
  const fullPath = path.join(ROOT, relPath);
  const py = `
import json, struct, io, sys
import numpy as np
from PIL import Image

p = sys.argv[1]
b = open(p, "rb").read()
jlen = struct.unpack_from("<I", b, 12)[0]
g = json.loads(b[20:20+jlen])
boff = 20 + jlen + 8

def acc(idx):
    a = g["accessors"][idx]
    dt = {5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}[a["componentType"]]
    nc = {"SCALAR":1,"VEC2":2,"VEC3":3,"VEC4":4}[a["type"]]
    if "bufferView" in a:
        bv = g["bufferViews"][a["bufferView"]]
        off = boff + bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        arr = np.frombuffer(b, dtype=dt, count=a["count"]*nc, offset=off).copy()
        arr = arr.reshape(a["count"], nc) if nc > 1 else arr
    else:
        arr = np.zeros((a["count"], nc) if nc > 1 else (a["count"],), dtype=dt)
    if "sparse" in a:
        sp = a["sparse"]
        cnt = sp["count"]
        ibv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = boff + ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5121:np.uint8,5123:np.uint16,5125:np.uint32}[sp["indices"]["componentType"]]
        idxs = np.frombuffer(b, dtype=idt, count=cnt, offset=ioff)
        vbv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = boff + vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        vals = np.frombuffer(b, dtype=dt, count=cnt*nc, offset=voff)
        vals = vals.reshape(cnt, nc) if nc > 1 else vals
        arr[idxs] = vals
    return arr

def get_img(idx):
    im = g["images"][idx]
    bv = g["bufferViews"][im["bufferView"]]
    return np.array(Image.open(io.BytesIO(b[boff+bv["byteOffset"]:boff+bv["byteOffset"]+bv["byteLength"]])).convert("RGB"))

ec = {nd["name"]: np.array(nd.get("translation", [0,0,0]), dtype=float) for nd in g["nodes"] if nd.get("name") in ("eyeball_L", "eyeball_R")}
for m in g["meshes"]:
    for prim in m["primitives"]:
        mat = g["materials"][prim["material"]]
        if "clay_head" in mat.get("name", ""):
            pos = acc(prim["attributes"]["POSITION"])
            nrm = acc(prim["attributes"]["NORMAL"])
            uv = acc(prim["attributes"]["TEXCOORD_0"])
            alb = get_img(g["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"])
            mr = get_img(g["textures"][mat["pbrMetallicRoughness"]["metallicRoughnessTexture"]["index"]]["source"])
            nrm_im = get_img(g["textures"][mat["normalTexture"]["index"]]["source"])
            h, w, _ = alb.shape
            u = np.clip((uv[:,0] % 1.0) * (w - 1), 0, w - 1).astype(int)
            v = np.clip((uv[:,1] % 1.0) * (h - 1), 0, h - 1).astype(int)
            ca = alb[v, u]
            lum_a = 0.2126*ca[:,0] + 0.7152*ca[:,1] + 0.0722*ca[:,2]
            hm, wm, _ = mr.shape
            um = np.clip((uv[:,0] % 1.0) * (wm - 1), 0, wm - 1).astype(int)
            vm = np.clip((uv[:,1] % 1.0) * (hm - 1), 0, hm - 1).astype(int)
            cmr = mr[vm, um]
            hn, wn, _ = nrm_im.shape
            un = np.clip((uv[:,0] % 1.0) * (wn - 1), 0, wn - 1).astype(int)
            vn = np.clip((uv[:,1] % 1.0) * (hn - 1), 0, hn - 1).astype(int)
            cn = nrm_im[vn, un].astype(float)
            ndev = np.sqrt((cn[:,0] - 128.0)**2 + (cn[:,1] - 128.0)**2)

            ll = (np.abs(pos[:,0]) > 0.018) & (np.abs(pos[:,0]) < 0.062) & (pos[:,1] > -0.014) & (pos[:,1] < 0.002) & (pos[:,2] > 0.010)
            shelf = ll & (nrm[:,1] > 0.5)
            canth = (np.abs(pos[:,0]) > 0.052) & (np.abs(pos[:,0]) < 0.064) & (pos[:,1] > -0.006) & (pos[:,1] < 0.006) & (pos[:,2] > 0.014)
            oc_wide = (np.abs(pos[:,0]) > 0.048) & (np.abs(pos[:,0]) < 0.072) & (pos[:,1] > -0.012) & (pos[:,1] < 0.015) & (pos[:,2] > 0.010)
            # B2552 / B2567 (1): outer corner alone (|x| 55..62, y -6..+4, z 15..25 mm).
            # Cap is 145 (not 120): the warm skin in this box beside the corner reads 132.0..142.9 lum on film
            # and 131.6 lum on rough, so 120 stands under the skin and could only be met by a dark patch.
            oc_corner = (np.abs(pos[:,0]) > 0.055) & (np.abs(pos[:,0]) < 0.062) & (pos[:,1] > -0.006) & (pos[:,1] < 0.004) & (pos[:,2] > 0.015) & (pos[:,2] < 0.025)
            oc_skin = lum_a[oc_corner & (lum_a > 120)]
            lid_all = ll | canth

            def gap_mm(ename):
                c = ec[ename]
                ul = (np.abs(pos[:,0] - c[0]) < 0.008) & (pos[:,1] > c[1]-0.002) & (pos[:,1] < c[1]+0.015) & (pos[:,2] > c[2]+0.008)
                return float((pos[ul,1].min() - c[1]) * 1000.0)

            tnames = m.get("extras", {}).get("targetNames", [])
            tmap = {tnames[i]: prim["targets"][i] for i in range(len(prim.get("targets", [])))}
            tpos = {k: acc(tmap[k]["POSITION"]) for k in ("eyeBlinkLeft","eyeBlinkRight","eyeLookDownLeft","eyeLookDownRight") if k in tmap}
            def eye_open_diff(blink_w):
                p2 = pos + 0.9 * tpos["eyeLookDownLeft"] + 0.9 * tpos["eyeLookDownRight"] + blink_w * tpos["eyeBlinkLeft"] + blink_w * tpos["eyeBlinkRight"]
                hs = {}
                for ename in ("eyeball_R", "eyeball_L"):
                    c = ec[ename]
                    ul = (np.abs(pos[:,0] - c[0]) < 0.006) & (pos[:,1] > c[1] - 0.002) & (pos[:,1] < c[1] + 0.015) & (pos[:,2] > c[2] + 0.008)
                    ll2 = (np.abs(pos[:,0] - c[0]) < 0.006) & (pos[:,1] < c[1] - 0.002) & (pos[:,1] > c[1] - 0.016) & (pos[:,2] > c[2] + 0.008)
                    hs[ename] = float((p2[ul,1].min() - p2[ll2,1].max()) * 1000.0)
                return abs(hs["eyeball_L"] - hs["eyeball_R"]), min(hs["eyeball_L"], hs["eyeball_R"])

            z_diff, _ = eye_open_diff(0.0)
            q_diff, q_min = eye_open_diff(0.175)
            h_diff, _ = eye_open_diff(0.35)

            print(json.dumps({
                "llBright": int((lum_a[ll] > 150).sum()),
                "llMaxLum": float(lum_a[ll].max()),
                "canthBright": int((lum_a[canth] > 150).sum()),
                "shelfCount": int(shelf.sum()),
                "shelfMinG": int(cmr[shelf, 1].min()),
                "nrmSpikes": int((ndev[lid_all] > 75.0).sum()),
                "nrmMaxDev": float(ndev[lid_all].max()),
                "ocPale": int((lum_a[oc_corner] > 145).sum()),
                "ocMaxLum": float(lum_a[oc_corner].max()),
                "ocSkinMinLum": float(oc_skin.min()) if oc_skin.size else float(lum_a[oc_corner].min()),
                "ocSkinMedLum": float(np.median(oc_skin)) if oc_skin.size else float(np.median(lum_a[oc_corner])),
                "ocMinMrG": int(cmr[oc_wide, 1].min()),
                "ocNrmSpikes": int((ndev[oc_wide] > 50.0).sum()),
                "gapR": gap_mm("eyeball_R"),
                "gapL": gap_mm("eyeball_L"),
                "cardsZeroDiffMm": z_diff,
                "cardsQuarterDiffMm": q_diff,
                "cardsHalfDiffMm": h_diff,
                "cardsQuarterMinHMm": q_min,
            }))
            sys.exit(0)
`;
  const out = execFileSync("python3", ["-c", py, fullPath], { encoding: "utf8" });
  return JSON.parse(out.trim()) as TierStats;
}

describe("B1830 (3): Sal rough/film lower-lid specks, shelf roughness, and film right-eye lid clearance", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: lower-lid and outer-corner albedo has 0 bright specks (>150 lum) and matte upward shelf`, () => {
      const s = measureGlb(`public/assets/men/sal-head.${tier}.glb`);
      console.log(`MEASURED B1830 ${tier}: llBright=${s.llBright} (maxLum=${s.llMaxLum.toFixed(1)}), canthBright=${s.canthBright}, shelfCount=${s.shelfCount} shelfMinG=${s.shelfMinG}`);
      expect(s.llBright).toBe(0);
      expect(s.canthBright).toBe(0);
      expect(s.shelfCount).toBeGreaterThan(50);
      expect(s.shelfMinG).toBeGreaterThanOrEqual(200);
    });
  }

  it("rough: lower-lid and outer-corner normal map has no extreme bake spikes (>75 dev)", () => {
    const s = measureGlb("public/assets/men/sal-head.rough.glb");
    console.log(`MEASURED B1830 rough lid normal map: nrmSpikes=${s.nrmSpikes}, nrmMaxDev=${s.nrmMaxDev.toFixed(1)}`);
    expect(s.nrmSpikes).toBe(0);
    expect(s.nrmMaxDev).toBeLessThanOrEqual(75);
  });

  for (const tier of ["rough", "film"] as const) {
    // B2552 / B2567 (1): cap 145 on outer corner alone because warm skin beside the corner reads 132.0..142.9 lum (film) / 131.6 lum (rough).
    it(`${tier}: outer-corner box has 0 pale specks (>145 lum; skin reading printed) and rough holds matte roughness (>=210) and 0 normal spikes (>50 dev) (B1850 (4)(b) / B2567 (1))`, () => {
      const s = measureGlb(`public/assets/men/sal-head.${tier}.glb`);
      console.log(
        `MEASURED B2567 (1) ${tier} outer corners: ocPale(>145)=${s.ocPale}, skinLum=[${s.ocSkinMinLum.toFixed(1)}..${s.ocMaxLum.toFixed(1)}] (med=${s.ocSkinMedLum.toFixed(1)}), ocMinMrG=${s.ocMinMrG}, ocNrmSpikes=${s.ocNrmSpikes}`,
      );
      expect(s.ocPale).toBe(0);
      if (tier === "rough") {
        expect(s.ocMinMrG).toBeGreaterThanOrEqual(210);
        expect(s.ocNrmSpikes).toBe(0);
      }
    });
  }

  it("film: viewer-right (eyeball_L) upper-lid clearance matches viewer-left (eyeball_R) within 0.15 mm for catchlight", () => {
    const s = measureGlb("public/assets/men/sal-head.film.glb");
    console.log(`MEASURED B1830 film upper-lid gap: eyeball_R=${s.gapR.toFixed(2)}mm, eyeball_L=${s.gapL.toFixed(2)}mm, diff=${Math.abs(s.gapL - s.gapR).toFixed(2)}mm`);
    expect(s.gapL).toBeGreaterThanOrEqual(3.0);
    expect(Math.abs(s.gapL - s.gapR)).toBeLessThanOrEqual(0.15);
  });

  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: look-at-cards L vs R eye openings match within 0.80 mm across zero/quarter/half floors and quarter min >= 3.2 mm (B1883 (6)(c))`, () => {
      const s = measureGlb(`public/assets/men/sal-head.${tier}.glb`);
      console.log(
        `MEASURED B1883 (6)(c) ${tier} cards eye symmetry: zeroDiff=${s.cardsZeroDiffMm.toFixed(2)}mm, quarterDiff=${s.cardsQuarterDiffMm.toFixed(2)}mm, halfDiff=${s.cardsHalfDiffMm.toFixed(2)}mm, quarterMinH=${s.cardsQuarterMinHMm.toFixed(2)}mm`,
      );
      expect(s.cardsZeroDiffMm).toBeLessThanOrEqual(0.8);
      expect(s.cardsQuarterDiffMm).toBeLessThanOrEqual(0.8);
      expect(s.cardsHalfDiffMm).toBeLessThanOrEqual(0.8);
      expect(s.cardsQuarterMinHMm).toBeGreaterThanOrEqual(3.2);
    });
  }
});

import { describe, it, expect } from "vitest";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "..");

type TierStats = {
  browR_sd: number;
  browR_maxStep: number;
  browL_sd: number;
  browL_maxStep: number;
  browLow_p95: number;
  browLow_spikes: number;
  fold_p95: number;
  fold_spikes: number;
  nostril_p95: number;
  nostril_spikes: number;
};

let cached: Record<"film" | "rough", TierStats> | null = null;

function measureBothTiers(): Record<"film" | "rough", TierStats> {
  if (cached) return cached;
  const py = `
import json, struct, io, sys
import numpy as np
from PIL import Image

out = {}
for tier, p in [("film", sys.argv[1]), ("rough", sys.argv[2])]:
    raw = open(p, "rb").read()
    jl = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20:20+jl]); bd = raw[28+jl:]
    m = next(m for m in g["meshes"] if "jawOpen" in m.get("extras",{}).get("targetNames",[]))
    pr = m["primitives"][0]
    def acc(idx):
        a = g["accessors"][idx]; bv = g["bufferViews"][a["bufferView"]]
        off = bv.get("byteOffset",0) + a.get("byteOffset",0)
        nc = {"SCALAR":1,"VEC2":2,"VEC3":3}[a["type"]]
        arr = np.frombuffer(bd, dtype="<f4", count=a["count"]*nc, offset=off)
        return arr.reshape(-1, nc) if nc > 1 else arr
    pos = acc(pr["attributes"]["POSITION"])
    uv = acc(pr["attributes"]["TEXCOORD_0"])
    part = acc(pr["attributes"]["_PART"]).ravel().astype(int)
    mat = g["materials"][pr["material"]]
    def get_img(idx):
        im = g["images"][g["textures"][idx]["source"]]
        bv = g["bufferViews"][im["bufferView"]]
        return np.array(Image.open(io.BytesIO(bd[bv.get("byteOffset",0):bv.get("byteOffset",0)+bv["byteLength"]])).convert("RGB"))
    alb = get_img(mat["pbrMetallicRoughness"]["baseColorTexture"]["index"])
    nrm = get_img(mat["normalTexture"]["index"])
    lum = 0.2126*alb[:,:,0] + 0.7152*alb[:,:,1] + 0.0722*alb[:,:,2]
    if tier == "film":
        boxes = [("R", 190, 365, 290, 410), ("L", 395, 565, 290, 410)]
    else:
        boxes = [("R", 45, 95, 95, 138), ("L", 98, 150, 95, 138)]
    bstats = {}
    for side, u0, u1, v0, v1 in boxes:
        sub = lum[v0:v1, u0:u1]
        dark = sub < 95.0
        ys = []
        for c in range(dark.shape[1]):
            idx = np.where(dark[:, c])[0]
            if len(idx) >= 3:
                ys.append(idx.max())
        ys = np.array(ys, dtype=float)
        diffs = np.diff(ys) if len(ys) > 2 else np.array([0.0])
        bstats[side] = (round(float(diffs.std()), 3), round(float(np.abs(diffs).max()), 1))

    H, W, _ = nrm.shape
    px = np.clip(np.round(uv[:,0]*(W-1)).astype(int), 0, W-1)
    py = np.clip(np.round(uv[:,1]*(H-1)).astype(int), 0, H-1)
    def nrm_stats(mask):
        cn = nrm[py[mask], px[mask]].astype(float)
        ndev = np.sqrt((cn[:,0]-128.0)**2 + (cn[:,1]-128.0)**2)
        return round(float(np.percentile(ndev, 95)), 2), int((ndev > 45.0).sum())

    brow_low = (part==0) & (np.abs(pos[:,0])>0.010) & (np.abs(pos[:,0])<0.062) & (pos[:,1]>0.012) & (pos[:,1]<0.036) & (pos[:,2]>0.040)
    fold = (part==0) & (np.abs(pos[:,0])>0.018) & (np.abs(pos[:,0])<0.060) & (pos[:,1]>-0.048) & (pos[:,1]<-0.008) & (pos[:,2]>0.035)
    nostril = (part==0) & (np.abs(pos[:,0])>0.012) & (np.abs(pos[:,0])<0.042) & (pos[:,1]>-0.042) & (pos[:,1]<-0.016) & (pos[:,2]>0.045)
    bp, bs = nrm_stats(brow_low)
    fp, fs = nrm_stats(fold)
    np95, ns = nrm_stats(nostril)
    out[tier] = {
        "browR_sd": bstats["R"][0],
        "browR_maxStep": bstats["R"][1],
        "browL_sd": bstats["L"][0],
        "browL_maxStep": bstats["L"][1],
        "browLow_p95": bp,
        "browLow_spikes": bs,
        "fold_p95": fp,
        "fold_spikes": fs,
        "nostril_p95": np95,
        "nostril_spikes": ns,
    }
print(json.dumps(out))
`;
  const film = path.join(ROOT, "public/assets/men/sal-head.film.glb");
  const rough = path.join(ROOT, "public/assets/men/sal-head.rough.glb");
  cached = JSON.parse(execFileSync("python3", ["-c", py, film, rough], { encoding: "utf8" }).trim()) as Record<
    "film" | "rough",
    TierStats
  >;
  return cached;
}

describe("B2518 (5) / B2506 (4): Sal brow lower edge, saw-tooth fold, and nostril facets on both tiers", () => {
  it("smooths the torn lower edge of both brows (albedo step <= 3 px, diff sd <= 0.75, normal spikes >45 == 0)", () => {
    const s = measureBothTiers();
    for (const t of ["film", "rough"] as const) {
      console.log(
        `MEASURED B2518(5) ${t} brow lower edge: R(sd=${s[t].browR_sd}, maxStep=${s[t].browR_maxStep}) L(sd=${s[t].browL_sd}, maxStep=${s[t].browL_maxStep}) nrm_p95=${s[t].browLow_p95} spikes(>45)=${s[t].browLow_spikes}`,
      );
      expect(s[t].browR_sd, `${t} browR_sd`).toBeLessThanOrEqual(0.75);
      expect(s[t].browR_maxStep, `${t} browR_maxStep`).toBeLessThanOrEqual(3.0);
      expect(s[t].browL_sd, `${t} browL_sd`).toBeLessThanOrEqual(0.75);
      expect(s[t].browL_maxStep, `${t} browL_maxStep`).toBeLessThanOrEqual(3.0);
      expect(s[t].browLow_p95, `${t} browLow_p95`).toBeLessThanOrEqual(35.0);
      expect(s[t].browLow_spikes, `${t} browLow_spikes`).toBe(0);
    }
  });

  it("smooths the saw-tooth fold normal ridges (nrm_p95 <= 35, spikes >45 == 0) on both tiers", () => {
    const s = measureBothTiers();
    for (const t of ["film", "rough"] as const) {
      console.log(`MEASURED B2518(5) ${t} fold: nrm_p95=${s[t].fold_p95} spikes(>45)=${s[t].fold_spikes}`);
      expect(s[t].fold_p95, `${t} fold_p95`).toBeLessThanOrEqual(35.0);
      expect(s[t].fold_spikes, `${t} fold_spikes`).toBe(0);
    }
  });

  it("smooths the fan-shaped normal facets by the nostril (nrm_p95 <= 30, spikes >45 == 0) on both tiers", () => {
    const s = measureBothTiers();
    for (const t of ["film", "rough"] as const) {
      console.log(`MEASURED B2518(5) ${t} nostril: nrm_p95=${s[t].nostril_p95} spikes(>45)=${s[t].nostril_spikes}`);
      expect(s[t].nostril_p95, `${t} nostril_p95`).toBeLessThanOrEqual(30.0);
      expect(s[t].nostril_spikes, `${t} nostril_spikes`).toBe(0);
    }
  });
});

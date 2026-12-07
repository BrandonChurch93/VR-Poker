// B2474 (3)(a)-(c): Sal rough outer upper-lid dark dots, lid-meet crease contrast,
// and seat-distance (1x = 70 deg) eye opening height at w = 0.25, 0.50, 0.75, 1.00.
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");

type LidAudit = {
  outerDots: {
    R: { dipGt6: number; maxDip: number; minLum: number; medLum: number; normP95: number };
    L: { dipGt6: number; maxDip: number; minLum: number; medLum: number; normP95: number };
  };
  crease: {
    film: {
      L: { rimMin: number; rimP10: number; lidMed: number; contrast: number };
      R: { rimMin: number; rimP10: number; lidMed: number; contrast: number };
    };
    rough: {
      L: { rimMin: number; rimP10: number; lidMed: number; contrast: number };
      R: { rimMin: number; rimP10: number; lidMed: number; contrast: number };
    };
  };
  openings: Record<"film" | "rough", Record<string, { Lmm: number; Rmm: number; Lpx1x: number; Rpx1x: number }>>;
};

function runLidAudit(): LidAudit {
  const py = `
import struct, json, io, math
import numpy as np
from PIL import Image
from scipy.ndimage import median_filter

def load_glb(p):
    with open(p, "rb") as f:
        data = f.read()
    jlen = struct.unpack("<I", data[12:16])[0]
    g = json.loads(data[20:20+jlen])
    boff = 20 + jlen
    blen = struct.unpack("<I", data[boff:boff+4])[0]
    return g, data[boff+8:boff+8+blen]

def get_acc(g, bd, idx):
    acc = g["accessors"][idx]
    cnt, ct, tp = acc["count"], acc["componentType"], acc["type"]
    nc = {"SCALAR":1,"VEC2":2,"VEC3":3,"VEC4":4}[tp]
    dt = {5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}[ct]
    if "bufferView" in acc:
        bv = g["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        arr = np.frombuffer(bd, dtype=dt, count=cnt*nc, offset=off).copy()
        arr = arr.reshape(cnt, nc) if nc > 1 else arr
    else:
        arr = np.zeros((cnt, nc) if nc > 1 else cnt, dtype=dt)
    if "sparse" in acc:
        sp = acc["sparse"]; sc = sp["count"]
        ibv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5121:np.uint8,5123:np.uint16,5125:np.uint32}[sp["indices"]["componentType"]]
        inds = np.frombuffer(bd, dtype=idt, count=sc, offset=ioff)
        vbv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        vals = np.frombuffer(bd, dtype=dt, count=sc*nc, offset=voff)
        vals = vals.reshape(sc, nc) if nc > 1 else vals
        arr[inds] = vals
    return arr

def get_img(g, bd, idx):
    im = g["images"][idx]
    bv = g["bufferViews"][im["bufferView"]]
    off = bv.get("byteOffset", 0)
    return np.array(Image.open(io.BytesIO(bd[off:off+bv["byteLength"]])).convert("RGB"))

def head_data(path):
    g, bd = load_glb(path)
    balls = {}
    for n in g.get("nodes", []):
        if n.get("name") in ("eyeball_L", "eyeball_R"):
            p = get_acc(g, bd, g["meshes"][n["mesh"]]["primitives"][0]["attributes"]["POSITION"])
            t = np.array(n.get("translation", [0,0,0]), dtype=float)
            pts = p + t
            balls[n["name"]] = (pts.min(0) + pts.max(0)) * 0.5
    for m in g["meshes"]:
        for prim in m["primitives"]:
            mat = g["materials"][prim["material"]]
            if "clay_head" in mat["name"]:
                pos = get_acc(g, bd, prim["attributes"]["POSITION"])
                uv = get_acc(g, bd, prim["attributes"]["TEXCOORD_0"])
                names = m.get("extras", {}).get("targetNames", [])
                dL = get_acc(g, bd, prim["targets"][names.index("eyeBlinkLeft")]["POSITION"])
                dR = get_acc(g, bd, prim["targets"][names.index("eyeBlinkRight")]["POSITION"])
                base = get_img(g, bd, g["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"])
                norm = get_img(g, bd, g["textures"][mat["normalTexture"]["index"]]["source"])
                return pos, uv, dL, dR, base, norm, balls
    raise RuntimeError("clay_head not found")

root = "${ROOT.replace(/\\/g, "\\\\")}"
f_pos, f_uv, f_dL, f_dR, f_base, f_norm, f_balls = head_data(root + "/public/assets/men/sal-head.film.glb")
r_pos, r_uv, r_dL, r_dR, r_base, r_norm, r_balls = head_data(root + "/public/assets/men/sal-head.rough.glb")

# (a) Rough outer upper-lid dark dot dips (below brow v>=121, strictly above lash-line crease v<=143)
outer_dots = {}
for side, u0, u1 in [("R", 56, 70), ("L", 120, 134)]:
    v0, v1 = 121, 143
    patch = r_base[v0:v1, u0:u1].astype(float)
    lum = 0.2126*patch[:,:,0] + 0.7152*patch[:,:,1] + 0.0722*patch[:,:,2]
    med5 = median_filter(lum, size=5)
    dip = med5 - lum
    npatch = r_norm[v0:v1, u0:u1].astype(float)
    ndev = np.sqrt((npatch[:,:,0]-128)**2 + (npatch[:,:,1]-128)**2)
    outer_dots[side] = {
        "dipGt6": int((dip > 6.0).sum()),
        "maxDip": float(dip.max()),
        "minLum": float(lum.min()),
        "medLum": float(np.median(lum)),
        "normP95": float(np.percentile(ndev, 95)),
    }

# (b) Upper-lid meeting rim luminance vs lid skin on film and rough
def measure_crease(pos, uv, dL, dR, base, is_rough):
    H, W, _ = base.shape
    out = {}
    for side, sx, delta in [("L", 1, dL), ("R", -1, dR)]:
        u_px = np.clip(np.round(uv[:,0]*W).astype(int), 0, W-1)
        v_px = np.clip(np.round(uv[:,1]*H).astype(int), 0, H-1)
        y1 = pos[:,1] + delta[:,1]
        if is_rough:
            in_isl = (u_px >= 50) & (u_px <= 145) & (v_px >= 120) & (v_px <= 160)
            rim = (pos[:,0]*sx > 0.018) & (pos[:,0]*sx < 0.056) & (delta[:,1] < -0.010) & (y1 < -0.004) & (v_px >= 144) & (v_px <= 146) & in_isl
            mid = (pos[:,0]*sx > 0.020) & (pos[:,0]*sx < 0.052) & (delta[:,1] < -0.004) & (v_px >= 128) & (v_px <= 138) & in_isl
        else:
            rim = (pos[:,0]*sx > 0.018) & (pos[:,0]*sx < 0.056) & (delta[:,1] < -0.009) & (y1 < -0.004)
            mid = (pos[:,0]*sx > 0.020) & (pos[:,0]*sx < 0.052) & (delta[:,1] < -0.004) & (delta[:,1] > -0.010)
        rc = base[v_px[rim], u_px[rim]].astype(float)
        rlum = 0.2126*rc[:,0] + 0.7152*rc[:,1] + 0.0722*rc[:,2]
        mc = base[v_px[mid], u_px[mid]].astype(float)
        mlum = 0.2126*mc[:,0] + 0.7152*mc[:,1] + 0.0722*mc[:,2]
        p10 = float(np.percentile(rlum, 10))
        med = float(np.median(mlum))
        out[side] = {
            "rimMin": float(rlum.min()),
            "rimP10": p10,
            "lidMed": med,
            "contrast": med - p10,
        }
    return out

crease = {
    "film": measure_crease(f_pos, f_uv, f_dL, f_dR, f_base, False),
    "rough": measure_crease(r_pos, r_uv, r_dL, r_dR, r_base, True),
}

# (c) Seat-distance (1x = 70 deg, 1280x720, dist ~ 1.67 m -> 3.248 mm/px) eye opening at w = 0.00, 0.25, 0.50, 0.75, 1.00
MM_PER_PX_1X = 2.0 * 1.67 * math.tan(math.radians(70.0) / 2.0) / 720.0 * 1000.0
def measure_openings(pos, dL, dR, balls):
    out = {}
    for w in [0.0, 0.25, 0.50, 0.75, 1.00]:
        res = {}
        for side, delta, bname in [("L", dL, "eyeball_L"), ("R", dR, "eyeball_R")]:
            c = balls[bname]
            up_mask = (np.abs(pos[:,0] - c[0]) < 0.010) & (delta[:,1] < -0.004) & (pos[:,2] > c[2])
            lo_mask = (np.abs(pos[:,0] - c[0]) < 0.010) & (delta[:,1] >= -0.001) & (pos[:,2] > c[2] + 0.010) & (pos[:,1] < c[1]) & (pos[:,1] > c[1] - 0.015)
            up_min = float((pos[up_mask, 1] + w * delta[up_mask, 1]).min())
            lo_max = float((pos[lo_mask, 1] + w * delta[lo_mask, 1]).max())
            gap_mm = max(0.0, (up_min - lo_max) * 1000.0)
            res[side + "mm"] = round(gap_mm, 2)
            res[side + "px1x"] = round(gap_mm / MM_PER_PX_1X, 2)
        out[f"{w:.2f}"] = res
    return out

openings = {
    "film": measure_openings(f_pos, f_dL, f_dR, f_balls),
    "rough": measure_openings(r_pos, r_dL, r_dR, r_balls),
}

print(json.dumps({"outerDots": outer_dots, "crease": crease, "openings": openings}))
`;
  const raw = execFileSync("python3", ["-c", py], { encoding: "utf8" });
  return JSON.parse(raw.trim()) as LidAudit;
}

describe("B2474 (3)(a)-(c): Sal rough outer upper-lid dots, lid-meet crease, and seat-distance openings", () => {
  const audit = runLidAudit();

  it("B2474 (3)(a): rough outer upper-lid albedo has 0 dark dot dips (> 6 lum below 5x5 median) and smooth normals (p95 <= 30)", () => {
    const { R, L } = audit.outerDots;
    console.log(
      `MEASURED B2474 (3)(a) rough outer upper lid: ` +
      `R(dip>6=${R.dipGt6}, maxDip=${R.maxDip.toFixed(1)}, minLum=${R.minLum.toFixed(1)}, med=${R.medLum.toFixed(1)}, normP95=${R.normP95.toFixed(1)}) ` +
      `L(dip>6=${L.dipGt6}, maxDip=${L.maxDip.toFixed(1)}, minLum=${L.minLum.toFixed(1)}, med=${L.medLum.toFixed(1)}, normP95=${L.normP95.toFixed(1)})`,
    );
    expect(R.dipGt6, "rough R outer upper lid dark dot px (dip > 6 lum)").toBe(0);
    expect(L.dipGt6, "rough L outer upper lid dark dot px (dip > 6 lum)").toBe(0);
    expect(R.normP95, "rough R outer upper lid normal p95 dev").toBeLessThanOrEqual(30);
    expect(L.normP95, "rough L outer upper lid normal p95 dev").toBeLessThanOrEqual(30);
  });

  it("B2474 (3)(b): rough upper-lid meeting rim carries a dark lash-line crease (p10 <= 98 lum, contrast >= 28 lum, min >= 45 lum)", () => {
    const f = audit.crease.film;
    const r = audit.crease.rough;
    console.log(
      `MEASURED B2474 (3)(b) upper-lid meeting rim: ` +
      `film L(p10=${f.L.rimP10.toFixed(1)}, med=${f.L.lidMed.toFixed(1)}, contrast=${f.L.contrast.toFixed(1)}) R(p10=${f.R.rimP10.toFixed(1)}, med=${f.R.lidMed.toFixed(1)}, contrast=${f.R.contrast.toFixed(1)}) | ` +
      `rough L(min=${r.L.rimMin.toFixed(1)}, p10=${r.L.rimP10.toFixed(1)}, med=${r.L.lidMed.toFixed(1)}, contrast=${r.L.contrast.toFixed(1)}) R(min=${r.R.rimMin.toFixed(1)}, p10=${r.R.rimP10.toFixed(1)}, med=${r.R.lidMed.toFixed(1)}, contrast=${r.R.contrast.toFixed(1)})`,
    );
    expect(r.L.rimP10, "rough L rim p10 lum").toBeLessThanOrEqual(98);
    expect(r.R.rimP10, "rough R rim p10 lum").toBeLessThanOrEqual(98);
    expect(r.L.contrast, "rough L lid-meet crease contrast").toBeGreaterThanOrEqual(28);
    expect(r.R.contrast, "rough R lid-meet crease contrast").toBeGreaterThanOrEqual(28);
    expect(r.L.rimMin, "rough L rim min lum (no black bar)").toBeGreaterThanOrEqual(45);
    expect(r.R.rimMin, "rough R rim min lum (no black bar)").toBeGreaterThanOrEqual(45);
  });

  it("B2474 (3)(c): seat-distance (1x = 70 deg) eye opening decreases monotonically across w = 0.25, 0.50, 0.75, 1.00 on both tiers", () => {
    for (const tier of ["film", "rough"] as const) {
      const o = audit.openings[tier];
      console.log(
        `MEASURED B2474 (3)(c) ${tier} 1x seat openings: ` +
        `w=0.00(L=${o["0.00"].Lpx1x}px/${o["0.00"].Lmm}mm, R=${o["0.00"].Rpx1x}px/${o["0.00"].Rmm}mm) ` +
        `w=0.25(L=${o["0.25"].Lpx1x}px/${o["0.25"].Lmm}mm, R=${o["0.25"].Rpx1x}px/${o["0.25"].Rmm}mm) ` +
        `w=0.50(L=${o["0.50"].Lpx1x}px/${o["0.50"].Lmm}mm, R=${o["0.50"].Rpx1x}px/${o["0.50"].Rmm}mm) ` +
        `w=0.75(L=${o["0.75"].Lpx1x}px/${o["0.75"].Lmm}mm, R=${o["0.75"].Rpx1x}px/${o["0.75"].Rmm}mm) ` +
        `w=1.00(L=${o["1.00"].Lpx1x}px/${o["1.00"].Lmm}mm, R=${o["1.00"].Rpx1x}px/${o["1.00"].Rmm}mm)`,
      );
      expect(o["0.25"].Lmm).toBeGreaterThan(o["0.50"].Lmm);
      expect(o["0.50"].Lmm).toBeGreaterThan(o["0.75"].Lmm);
      expect(o["0.75"].Lmm).toBeGreaterThan(o["1.00"].Lmm);
      expect(o["1.00"].Lmm).toBeLessThanOrEqual(0.5);
      expect(o["0.25"].Rmm).toBeGreaterThan(o["0.50"].Rmm);
      expect(o["0.50"].Rmm).toBeGreaterThan(o["0.75"].Rmm);
      expect(o["0.75"].Rmm).toBeGreaterThan(o["1.00"].Rmm);
      expect(o["1.00"].Rmm).toBeLessThanOrEqual(0.5);
    }
  });
});

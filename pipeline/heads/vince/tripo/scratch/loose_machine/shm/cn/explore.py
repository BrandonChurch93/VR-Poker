import json, struct, io, sys, numpy as np
from PIL import Image
sys.dont_write_bytecode=True; HERE='/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0,HERE)
import at_still as A, lip_teeth_row as LT
CAM="0,1.25,0.898,-0.827,1.26,0,13.3"; pair='/dev/shm/vh/pairs/ct6'
def front(p, tri, part):
    T = tri[(part[tri] == 0).all(1)]; q = p[T]; ar = (q[:, 1, 0] - q[:, 0, 0]) * (q[:, 2, 1] - q[:, 0, 1]) - (q[:, 2, 0] - q[:, 0, 0]) * (q[:, 1, 1] - q[:, 0, 1]); return T[ar < 0]
def raster(p, T, UV, x0, x1, y0, y1):
    """per px centre of the box: uv of the nearest front skin triangle; nan where none"""
    nx, ny = x1 - x0 + 1, y1 - y0 + 1; Z = np.full((ny, nx), np.inf); O = np.full((ny, nx, 2), np.nan); K = np.full((ny, nx), -1)
    q = p[T]; keep = np.nonzero((q[:, :, 0].max(1) >= x0) & (q[:, :, 0].min(1) <= x1 + 1) & (q[:, :, 1].max(1) >= y0) & (q[:, :, 1].min(1) <= y1 + 1))[0]
    for t in keep:
        a, b, c = q[t]; den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(den) < 1e-12: continue
        xa = max(int(np.floor(min(a[0], b[0], c[0]) - 0.5)), x0); xb = min(int(np.ceil(max(a[0], b[0], c[0]) - 0.5)), x1); ya = max(int(np.floor(min(a[1], b[1], c[1]) - 0.5)), y0); yb = min(int(np.ceil(max(a[1], b[1], c[1]) - 0.5)), y1)
        if xa > xb or ya > yb: continue
        X, Y = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
        w0 = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / den; w1 = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / den; w2 = 1 - w0 - w1
        z = w0 * a[2] + w1 * b[2] + w2 * c[2]; sub = (slice(ya - y0, yb - y0 + 1), slice(xa - x0, xb - x0 + 1)); m = (w0 >= -1e-9) & (w1 >= -1e-9) & (w2 >= -1e-9) & (z < Z[sub])
        if not m.any(): continue
        uv = w0[..., None] * UV[T[t][0]] + w1[..., None] * UV[T[t][1]] + w2[..., None] * UV[T[t][2]]
        Z[sub][m] = z[m]; O[sub][m] = uv[m]; K[sub][m] = t
    return O, K, Z
def load(tier):
    f = "%s/vince-head.%s.glb" % (pair, tier); g = LT.load(f); raw = open(f, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    pr = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]["primitives"][0]
    def acc(i):
        ac = G["accessors"][i]; bv = G["bufferViews"][ac["bufferView"]]; w = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[ac["type"]]; dt = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}[ac["componentType"]]
        st = bv.get("byteStride") or np.dtype(dt).itemsize * w; o = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)
        if st == np.dtype(dt).itemsize * w: a = np.frombuffer(raw, dt, w * ac["count"], o).reshape(-1, w).astype(float)
        else: a = np.stack([np.frombuffer(raw, dt, w, o + k * st) for k in range(ac["count"])]).astype(float)
        return a / {5121: 255.0, 5123: 65535.0}.get(ac["componentType"], 1.0) if ac.get("normalized") else a
    UV = acc(pr["attributes"]["TEXCOORD_0"]); mat = G["materials"][pr.get("material", 0)]; im = G["images"][G["textures"][mat["normalTexture"]["index"]]["source"]]; bv = G["bufferViews"][im["bufferView"]]; o0 = b0 + bv.get("byteOffset", 0); pic = raw[o0:o0 + bv["byteLength"]]
    return g, raw, G, b0, UV, im, bv, pic
if __name__ == "__main__":
    x0, x1, y0, y1 = (int(v) for v in sys.argv[1].split(","))
    for tier in ("film", "rough"):
        g, raw, G, b0, UV, im, bv, pic = load(tier); spec = json.load(open("/dev/shm/vh/pw/t/laugh.%s.json" % tier)); Q = A.lay(g, spec["shapes"]); p = A.proj(Q, spec["world"], CAM); T = front(p, g["tri"], g["part"])
        O, K, Z = raster(p, T, UV, x0, x1, y0, y1); I = Image.open(io.BytesIO(pic)); Wd, H = I.size; ok = ~np.isnan(O[..., 0]); tx = O[..., 0] * Wd - 0.5; ty = O[..., 1] * H - 0.5
        print(tier, im["name"], I.format, I.size, "px of the box with skin under them: %d of %d" % (ok.sum(), ok.size), "texels u %.1f to %.1f, v %.1f to %.1f" % (np.nanmin(tx), np.nanmax(tx), np.nanmin(ty), np.nanmax(ty)))
        # orientation: texel step per still px across and down
        dux = np.nanmedian(tx[:, 1:] - tx[:, :-1]); dvx = np.nanmedian(ty[:, 1:] - ty[:, :-1]); duy = np.nanmedian(tx[1:] - tx[:-1]); dvy = np.nanmedian(ty[1:] - ty[:-1]); print("   texels a still px: across (%.2f, %.2f), down (%.2f, %.2f)" % (dux, dvx, duy, dvy))
        for (yy, xx) in ((0, 0), (0, -1), (-1, 0), (-1, -1), (ok.shape[0] // 2, ok.shape[1] // 2)): print("   px (%d, %d) -> texel (%.1f, %.1f)" % (x0 + (xx % ok.shape[1]), y0 + (yy % ok.shape[0]), tx[yy, xx], ty[yy, xx]))
        sb = np.zeros(len(g["P"]), bool); sb[np.array(g["extras"]["skinBehindTheLips"], int)] = True; kk = K[ok]; print("   px on triangles holding a point of the skin behind the lips:", int(sb[T[kk]].any(1).sum()))

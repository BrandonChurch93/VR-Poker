import io, json, struct, sys, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import lip_teeth_row as LT, at_still as A
tier = sys.argv[1]; f = "/dev/shm/vh/pairs/x/vince-head.%s.glb" % tier; g = LT.load(f); P, part, tri, T = g["P"], g["part"], g["tri"], g["T"]
raw = open(f, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
pr = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]["primitives"][0]
def acc(i):
    ac = G["accessors"][i]; bv = G["bufferViews"][ac["bufferView"]]; w = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[ac["type"]]; dt = {5126: "<f4", 5121: "u1", 5123: "<u2"}[ac["componentType"]]
    st = bv.get("byteStride") or np.dtype(dt).itemsize * w; o = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)
    a = np.ndarray((ac["count"], w), dt, raw, o, (st, np.dtype(dt).itemsize)).astype(float)
    return a / {5121: 255.0, 5123: 65535.0}.get(ac["componentType"], 1.0) if ac.get("normalized") else a
UV = acc(pr["attributes"]["TEXCOORD_0"]); COL = acc(pr["attributes"]["COLOR_0"])
mat = G["materials"][pr.get("material", 0)]
def picture(ti):
    im = G["images"][G["textures"][ti]["source"]]; bv = G["bufferViews"][im["bufferView"]]; return im["name"], np.asarray(Image.open(io.BytesIO(raw[b0 + bv.get("byteOffset", 0): b0 + bv.get("byteOffset", 0) + bv["byteLength"]])).convert("RGB")).astype(float)
cn, CP = picture(mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]); nn, NP = picture(mat["normalTexture"]["index"])
print(tier, cn, CP.shape, nn, NP.shape, "COLOR_0 min/max", COL[:, :3].min(), COL[:, :3].max(), "texcoord of normal", mat["normalTexture"])
LAUGH = {"mouthSmileLeft": 1, "mouthSmileRight": 1, "mouthStretchLeft": .45, "mouthStretchRight": .45, "eyeSquintLeft": .57, "eyeSquintRight": .57, "cheekSquintLeft": .5, "cheekSquintRight": .5, "browInnerUp": .9, "noseSneerLeft": .11, "noseSneerRight": .11, "jawOpen": .36, "mouthLowerDownLeft": .2, "mouthLowerDownRight": .2, "mouthUpperUpLeft": .14, "mouthUpperUpRight": .14}
pt = A.parts(g)
for name, W in (("rest", {}), ("laugh", LAUGH)):
    Q = A.lay(g, W) * 1000; line = Q[pt["line"]]; cl = line[line[:, 0].argmin()]; cr = line[line[:, 0].argmax()]
    print(name, "corners", cl.round(2), cr.round(2), "W", round(cr[0] - cl[0], 2))
    skin = (part[tri] == 0).all(1) & ~pt["sb"][tri].any(1); ts = tri[skin]
    CELL = 0.25; x0, x1, y0, y1 = -75., 75., cl[1] - 45, cl[1] + 60; w = int((x1 - x0) / CELL); h = int((y1 - y0) / CELL)
    X = (Q[:, 0] - x0) / CELL; Y = (y1 - Q[:, 1]) / CELL; Z = Q[:, 2]
    depth = np.full((h, w), -1e9); tid = np.full((h, w), -1); bw = np.zeros((h, w, 3))
    for k, (a, b, c) in enumerate(ts):
        cx0 = max(int(np.floor(min(X[a], X[b], X[c]))), 0); cx1 = min(int(np.ceil(max(X[a], X[b], X[c]))), w - 1); cy0 = max(int(np.floor(min(Y[a], Y[b], Y[c]))), 0); cy1 = min(int(np.ceil(max(Y[a], Y[b], Y[c]))), h - 1)
        if cx0 > cx1 or cy0 > cy1: continue
        den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c])
        if abs(den) < 1e-12: continue
        gx, gy = np.meshgrid(np.arange(cx0, cx1 + 1) + 0.5, np.arange(cy0, cy1 + 1) + 0.5)
        la = ((Y[b] - Y[c]) * (gx - X[c]) + (X[c] - X[b]) * (gy - Y[c])) / den; lb = ((Y[c] - Y[a]) * (gx - X[c]) + (X[a] - X[c]) * (gy - Y[c])) / den; lc = 1 - la - lb
        z = la * Z[a] + lb * Z[b] + lc * Z[c]; sub = depth[cy0:cy1 + 1, cx0:cx1 + 1]; m = (la >= 0) & (lb >= 0) & (lc >= 0) & (z > sub)
        sub[m] = z[m]; tid[cy0:cy1 + 1, cx0:cx1 + 1][m] = k; bw[cy0:cy1 + 1, cx0:cx1 + 1][m] = np.stack([la, lb, lc], -1)[m]
    ok = tid >= 0; tt = ts[tid.clip(0)]; uv = (UV[tt] * bw[..., None]).sum(2); col = (COL[tt][..., :3] * bw[..., None]).sum(2)
    def tex(I, uv):
        hh, ww = I.shape[:2]; x = np.clip(uv[..., 0] * ww - 0.5, 0, ww - 1.001); y = np.clip(uv[..., 1] * hh - 0.5, 0, hh - 1.001); xi = x.astype(int); yi = y.astype(int); fx = (x - xi)[..., None]; fy = (y - yi)[..., None]
        return (I[yi, xi] * (1 - fx) + I[yi, xi + 1] * fx) * (1 - fy) + (I[yi + 1, xi] * (1 - fx) + I[yi + 1, xi + 1] * fx) * fy
    paint = tex(CP, uv); lum = lambda c: 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]
    pl = lum(paint); cl_ = lum(col); nrm = tex(NP, uv) / 255 * 2 - 1
    np.savez("/tmp/vh/fold/%s.%s.npz" % (tier, name), depth=depth, ok=ok, pl=pl, cl=cl_, nrm=nrm, tid=tid, box=np.array([x0, x1, y0, y1, CELL]), cl_c=cl, cr_c=cr)
    d = np.where(ok, depth, np.nan)
    # debug pictures for my own eyes only
    lap = np.zeros_like(d); k = 8
    lap[k:-k, k:-k] = (d[k:-k, 2 * k:] + d[k:-k, :-2 * k] + d[2 * k:, k:-k] + d[:-2 * k, k:-k]) / 4 - d[k:-k, k:-k]
    im = np.zeros((h, w * 3, 3), np.uint8)
    im[:, :w] = np.clip(np.where(ok, pl, 0), 0, 255)[..., None]
    im[:, w:2 * w] = np.clip(128 + np.nan_to_num(lap) * 120, 0, 255)[..., None]
    zz = np.nan_to_num(d, nan=np.nanmin(d)); gx_ = np.gradient(zz, axis=1) / CELL; gy_ = -np.gradient(zz, axis=0) / CELL; n = np.stack([-gx_, -gy_, np.ones_like(zz)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    im[:, 2 * w:] = np.clip(255 * (n @ np.array([0.3, 0.5, 0.81])), 0, 255)[..., None]
    Image.fromarray(im).save("/tmp/vh/fold/%s.%s.dbg.png" % (tier, name))

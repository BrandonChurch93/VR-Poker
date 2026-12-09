import io, json, struct, sys, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT, upper_lip_row as U, lower_lip_row as LL
pair, dumps, CAM, paintp, flatp = sys.argv[1:6]
c = U.K["cut"]
def parts(P):
    r, g, b = P[..., 0], P[..., 1], P[..., 2]; tint = (b - r > 16) & (b - g > 8); mag = (r > 150) & (b > 150) & (g < 110) & ~tint; red = (r - g > 110) & (r - b > 110) & ~mag; green = (g - r > 40) & (g - b > 60)
    yel = (r > 180) & (g > 170) & (b < 140); white = (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12); s = U.K["paintSkin"]; skin = (abs(r - s[0]) <= 6) & (abs(g - s[1]) <= 6) & (abs(b - s[2]) <= 6)
    op = red | green | mag | yel | white | tint; full = op.copy()
    for x in np.nonzero(op.any(0))[0]:
        ys = np.nonzero(op[:, x])[0]
        for y0, y1 in zip(ys[:-1], ys[1:]):
            if y1 - y0 > 1 and not skin[y0 + 1:y1, x].any(): full[y0 + 1:y1, x] = True
    kind = np.full(r.shape, 6); kind[skin] = 0; kind[tint] = 1; kind[green] = 2; kind[mag] = 3; kind[yel] = 4; kind[red] = 5; return LL.piece(full, red), kind
tier = "film"; f = "%s/vince-head.%s.glb" % (pair, tier); g = LT.load(f); P, part, tri = g["P"], g["part"], g["tri"]; pt = A.parts(g); raw = open(f, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
pr = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]["primitives"][0]
def acc(i):
    ac = G["accessors"][i]; bvv = G["bufferViews"][ac["bufferView"]]; w = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[ac["type"]]; dt = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}[ac["componentType"]]
    st = bvv.get("byteStride") or np.dtype(dt).itemsize * w; o = b0 + bvv.get("byteOffset", 0) + ac.get("byteOffset", 0)
    a = np.stack([np.frombuffer(raw, dt, w, o + k * st) for k in range(ac["count"])]).astype(float)
    return a / {5121: 255.0, 5123: 65535.0}.get(ac["componentType"], 1.0) if ac.get("normalized") else a
UV = acc(pr["attributes"]["TEXCOORD_0"]); COL = acc(pr["attributes"]["COLOR_0"])[:, :3]; mat = G["materials"][pr.get("material", 0)]
im = G["images"][G["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]; bv = G["bufferViews"][im["bufferView"]]; pic = raw[b0 + bv.get("byteOffset", 0):b0 + bv.get("byteOffset", 0) + bv["byteLength"]]
NP = np.asarray(Image.open(io.BytesIO(pic)).convert("RGB")).astype(float); H, Wd = NP.shape[:2]
spec = json.load(open("%s/laugh.%s.json" % (dumps, tier))); Q = A.lay(g, spec["shapes"]); p = A.proj(Q, spec["world"], CAM)
Tall = tri[(part[tri] == 0).all(1)]; q = p[Tall]; ar = (q[:, 1, 0] - q[:, 0, 0]) * (q[:, 2, 1] - q[:, 0, 1]) - (q[:, 2, 0] - q[:, 0, 0]) * (q[:, 1, 1] - q[:, 0, 1]); T = Tall[ar < 0]
grp = pt["grp"]; lineg = pt["loLine"]; sbm = pt["sb"]
# class of a triangle: 0 front only, 1 has a lower line place and a front point (strip), 2 skin behind
isline = lineg[grp[T]]; issb = sbm[T]
tcl = np.where(issb.all(1), 2, np.where(isline.any(1) & ~issb.all(1), 1, 0))
x0, y0, x1, y1 = c
nx, ny = x1 - x0, y1 - y0; Z = np.full((ny, nx), np.inf); O = np.full((ny, nx, 2), np.nan); TC = np.full((ny, nx), -1); VC = np.full((ny, nx, 3), np.nan); WL = np.full((ny, nx), np.nan); q = p[T]
for t in np.nonzero((q[:, :, 0].max(1) >= x0) & (q[:, :, 0].min(1) <= x1) & (q[:, :, 1].max(1) >= y0) & (q[:, :, 1].min(1) <= y1))[0]:
    a, b, cc = q[t]; den = (b[1] - cc[1]) * (a[0] - cc[0]) + (cc[0] - b[0]) * (a[1] - cc[1])
    if abs(den) < 1e-12: continue
    xa = max(int(np.floor(min(a[0], b[0], cc[0]) - 0.5)), x0); xb = min(int(np.ceil(max(a[0], b[0], cc[0]) - 0.5)), x1 - 1); ya = max(int(np.floor(min(a[1], b[1], cc[1]) - 0.5)), y0); yb = min(int(np.ceil(max(a[1], b[1], cc[1]) - 0.5)), y1 - 1)
    if xa > xb or ya > yb: continue
    X, Y = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
    w0 = ((b[1] - cc[1]) * (X - cc[0]) + (cc[0] - b[0]) * (Y - cc[1])) / den; w1 = ((cc[1] - a[1]) * (X - cc[0]) + (a[0] - cc[0]) * (Y - cc[1])) / den; w2 = 1 - w0 - w1
    z = w0 * a[2] + w1 * b[2] + w2 * cc[2]; sub = (slice(ya - y0, yb - y0 + 1), slice(xa - x0, xb - x0 + 1)); m = (w0 >= -1e-9) & (w1 >= -1e-9) & (w2 >= -1e-9) & (z < Z[sub])
    if m.any():
        Z[sub][m] = z[m]; ws = np.stack([w0, w1, w2], -1); O[sub][m] = (ws @ UV[T[t]])[m]; VC[sub][m] = (ws @ COL[T[t]])[m]; TC[sub][m] = tcl[t]; WL[sub][m] = (ws @ isline[t].astype(float))[m]
PA = np.asarray(Image.open(paintp).convert("RGB")).astype(int)[y0:y1, x0:x1]; op, kind = parts(PA); FL = np.asarray(Image.open(flatp).convert("RGB")).astype(float)[y0:y1, x0:x1]
def tex(uv):
    x = np.clip(uv[..., 0] * Wd - 0.5, 0, Wd - 1.001); y = np.clip(uv[..., 1] * H - 0.5, 0, H - 1.001); xi = x.astype(int); yi = y.astype(int); fx = (x - xi)[..., None]; fy = (y - yi)[..., None]
    return (NP[yi, xi] * (1 - fx) + NP[yi, xi + 1] * fx) * (1 - fy) + (NP[yi + 1, xi] * (1 - fx) + NP[yi + 1, xi + 1] * fx) * fy
cols = np.nonzero(op.any(0))[0]; w = len(cols); xs = [x for x in cols if cols[0] + 0.2 * (w - 1) <= x <= cols[0] + 0.8 * (w - 1)]
print("opening", w, "cols; middle six tenths", len(xs))
NAMES = ["lip's skin", "skin behind", "lower row", "gum", "tongue", "upper row", "other/blend"]; TN = {-1: "none", 0: "front", 1: "strip", 2: "behind"}
sh = lambda v: (v[0] - v[1]) / max(v[0], 1)
for k in range(-4, 8):
    px = []
    for x in xs:
        ys = np.nonzero(op[:, x])[0]; y = ys.max() + 1 + k; px.append((x, y))
    xx = np.array([a for a, _ in px]); yy = np.array([b for _, b in px]); kd = kind[yy, xx]; tc = TC[yy, xx]; fl = FL[yy, xx]
    ok = ~np.isnan(O[yy, xx, 0]); tx = np.full((len(px), 3), np.nan); tx[ok] = tex(O[yy, xx][ok]) * VC[yy, xx][ok]
    print("row %+d: kinds %s | tri class %s | flat mean %s share %.3f" % (k, {NAMES[i]: int((kd == i).sum()) for i in range(7) if (kd == i).any()}, {TN[i]: int((tc == i).sum()) for i in (-1, 0, 1, 2) if (tc == i).any()}, fl.mean(0).round(0).tolist(), sh(fl.mean(0))))
    for cl in (0, 1, 2):
        for skinonly in (True,):
            m = (tc == cl) & np.isin(kd, [0, 1, 6])
            if m.sum() >= 3: print("      tri %-6s & kind skin/behind/blend: %3d px; flat %s share %.3f; texel*vc %s share %.3f; line weight mean %.2f; vc %s" % (TN[cl], m.sum(), fl[m].mean(0).round(0).tolist(), sh(fl[m].mean(0)), tx[m].mean(0).round(0).tolist(), sh(tx[m].mean(0)), np.nanmean(WL[yy, xx][m]), (VC[yy, xx][m].mean(0) * 255).round(0).tolist()))
np.savez("/dev/shm/vh/pt/ex2.npz", O=O, TC=TC, WL=WL, VC=VC, kind=kind, op=op, FL=FL)

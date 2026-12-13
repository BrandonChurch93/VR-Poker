# B7328 3 (a): WHERE A STILL'S PX READ IN THE HEAD'S COLOUR PICTURE, BY FILE, NO START. The head's place and turn
# in the still are not on paper, so they are FITTED: the film head's points are thrown onto the still from the
# seat's eye (place, aim, fov of the start) with a place (3), a turn (3) and a size (1) for the head, and those 7
# numbers are moved until the px where the head's CHANGED texels show (scratch picture against the head's own)
# lie on the px that differ between still C (scratch head) and still A. A MODEL, checked by its own fit: the
# share of the measured differing px that the fit names, and of the px it names that differ.
# usage: python3 seat_px_to_colour_picture_by_fit.tool.py <head.glb> <scratch picture.png> <still A> <still C> <out.npz> <out.json>
import io, json, struct, sys
import numpy as np
from PIL import Image
from scipy.optimize import minimize
from scipy.ndimage import gaussian_filter
glb, scr, fa, fc, onpz, ojson = sys.argv[1:7]
f = open(glb, "rb").read(); jl = struct.unpack("<I", f[12:16])[0]; g = json.loads(f[20:20 + jl]); b0 = 20 + jl + 8
CT = {5126: ("<f4", 4), 5123: ("<u2", 2), 5125: ("<u4", 4), 5121: ("u1", 1)}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
def acc(i):
    a = g["accessors"][i]; bv = g["bufferViews"][a["bufferView"]]; dt, sz = CT[a["componentType"]]; n = NC[a["type"]]
    off = b0 + bv.get("byteOffset", 0) + a.get("byteOffset", 0); st = bv.get("byteStride") or sz * n
    raw = np.frombuffer(f, np.uint8, st * (a["count"] - 1) + sz * n, off)
    idx = (np.arange(a["count"])[:, None] * st + np.arange(sz * n)[None, :]).ravel()
    return np.frombuffer(raw[idx].tobytes(), dt).reshape(a["count"], n).astype(np.float64 if dt == "<f4" else np.int64)
def mesh(name):
    m = [m for m in g["meshes"] if m["name"] == name][0]["primitives"][0]
    node = [n for n in g["nodes"] if n.get("name") == name][0]
    P = acc(m["attributes"]["POSITION"]) + np.array(node.get("translation", [0, 0, 0]))
    N = acc(m["attributes"]["NORMAL"]); T = acc(m["indices"]).reshape(-1, 3)
    UV = acc(m["attributes"]["TEXCOORD_0"]) if "TEXCOORD_0" in m["attributes"] else None
    return P, N, UV, T
hP, hN, hUV, hT = mesh("head"); rP, rN, _, rT = mesh("hair")
im = g["images"][g["textures"][g["materials"][[m for m in g["meshes"] if m["name"] == "head"][0]["primitives"][0]["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]
bv = g["bufferViews"][im["bufferView"]]; own = np.asarray(Image.open(io.BytesIO(f[b0 + bv.get("byteOffset", 0): b0 + bv.get("byteOffset", 0) + bv["byteLength"]])).convert("RGB")).astype(np.int16)
new = np.asarray(Image.open(scr).convert("RGB")).astype(np.int16); dTex = (new[..., 1] - own[..., 1]).astype(np.float64); S = own.shape[0]
# barycentric samples, 10 a triangle
bc = np.array([[i, j, 3 - i - j] for i in range(4) for j in range(4 - i)], float); bc = (bc + 1 / 3) / 4.0
def samples(P, N, T, UV=None):
    p = np.einsum("kc,tcx->tkx", bc, P[T]).reshape(-1, 3); n = np.einsum("kc,tcx->tkx", bc, N[T]).reshape(-1, 3)
    uv = np.einsum("kc,tcx->tkx", bc, UV[T]).reshape(-1, 2) if UV is not None else None
    return p, n, uv
sp, sn, suv = samples(hP, hN, hT, hUV); op, on, _ = samples(rP, rN, rT)
tx = np.clip((suv[:, 0] * S).astype(int), 0, S - 1); ty = np.clip((suv[:, 1] * S).astype(int), 0, S - 1); sd = dTex[ty, tx]
allp = np.vstack([sp, op]); alln = np.vstack([sn, on]); nh = len(sp)
W, H, FOV = 1920, 1080, 70.0; eye = np.array([0, 1.2, 0.9]); aim = np.array([0.79, 1.25, 0.0])
fz = (aim - eye) / np.linalg.norm(aim - eye); fx = np.cross(fz, [0, 1, 0]); fx /= np.linalg.norm(fx); fy = np.cross(fx, fz); foc = (H / 2) / np.tan(np.radians(FOV / 2))
R0 = np.array([[0, 0, -1], [0, 1, 0], [1, 0, 0]], float)  # head x (his left) -> world z; y up; z forward -> world -x
def rot(r):
    th = np.linalg.norm(r)
    if th < 1e-12: return np.eye(3)
    k = r / th; K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]); return np.eye(3) + np.sin(th) * K + (1 - np.cos(th)) * K @ K
C0, C1, Y0, Y1 = 860, 1130, 380, 720
def throw(q, full=False):
    t, r, s = q[:3], q[3:6], q[6]; Rm = rot(r) @ R0
    w = (allp * s) @ Rm.T + t; n = alln @ Rm.T; d = w - eye
    zc = d @ fz; px = W / 2 + foc * (d @ fx) / zc; py = H / 2 - foc * (d @ fy) / zc
    facing = (n * d).sum(1) < 0
    xi = np.floor(px).astype(int); yi = np.floor(py).astype(int); ok = (xi >= C0) & (xi <= C1) & (yi >= Y0) & (yi <= Y1) & (zc > 0.1)
    key = (yi - Y0) * (C1 - C0 + 1) + (xi - C0); zb = np.full((Y1 - Y0 + 1) * (C1 - C0 + 1), np.inf)
    np.minimum.at(zb, key[ok], zc[ok])
    vis = ok.copy(); vis[ok] = zc[ok] <= zb[key[ok]] + 0.004; vis &= facing; vis[nh:] = False
    return (key, vis, zb) if not full else (key, vis, zb, xi, yi)
A = np.asarray(Image.open(fa).convert("RGB")).astype(np.int16); Cc = np.asarray(Image.open(fc).convert("RGB")).astype(np.int16)
M = (Cc[..., 1] - A[..., 1])[Y0:Y1 + 1, C0:C1 + 1].astype(np.float64)
def pred(q):
    key, vis, zb = throw(q); k = key[:nh][vis[:nh]]; n = (Y1 - Y0 + 1) * (C1 - C0 + 1)
    s = np.bincount(k, sd[vis[:nh]], n); c = np.bincount(k, None, n); return (s / np.maximum(c, 1)).reshape(Y1 - Y0 + 1, C1 - C0 + 1)
def score(q, sig):
    Pm = gaussian_filter(pred(q), sig); Mm = gaussian_filter(M, sig); a = Pm - Pm.mean(); b = Mm - Mm.mean()
    den = np.sqrt((a * a).sum() * (b * b).sum()); return -(a * b).sum() / den if den > 0 else 0.0
best = None
for yaw in np.radians(np.arange(-60, 61, 15)):
    for pitch in np.radians([-15, 0, 15]):
        q = np.array([0.79, 1.25, 0.0, 0.0, yaw, 0.0, 1.0]); q[3:6] = (rot(np.array([0, yaw, 0])) @ np.array([0, 0, 1.0])) * 0 + np.array([0, yaw, 0]); q[5] = pitch
        P0 = pred(q); 
        if P0.sum() <= 0: continue
        ys, xs = np.mgrid[0:P0.shape[0], 0:P0.shape[1]]; pc = np.array([(xs * P0).sum(), (ys * P0).sum()]) / P0.sum(); Mp = np.maximum(M, 0); mc = np.array([(xs * Mp).sum(), (ys * Mp).sum()]) / Mp.sum()
        dist = np.linalg.norm(q[:3] - eye); q[:3] += fx * (mc[0] - pc[0]) * dist / foc - fy * (mc[1] - pc[1]) * dist / foc
        sc = score(q, 6.0)
        if best is None or sc < best[0]: best = (sc, q.copy())
log = [{"stage": "coarse", "score": round(-best[0], 4), "q": [round(float(v), 4) for v in best[1]]}]
q = best[1]
for sig, steps in ((6.0, [0.02, 0.02, 0.02, 0.08, 0.08, 0.08, 0.05]), (3.0, [0.01, 0.01, 0.01, 0.04, 0.04, 0.04, 0.03]), (1.5, [0.004, 0.004, 0.004, 0.02, 0.02, 0.02, 0.01]), (0.8, [0.002, 0.002, 0.002, 0.01, 0.01, 0.01, 0.005])):
    simplex = np.vstack([q] + [q + np.eye(7)[i] * steps[i] for i in range(7)])
    r = minimize(score, q, args=(sig,), method="Nelder-Mead", options={"initial_simplex": simplex, "maxfev": 700, "xatol": 1e-4, "fatol": 1e-5})
    q = r.x; log.append({"stage": "sigma %.1f" % sig, "score": round(-r.fun, 4), "evals": int(r.nfev), "q": [round(float(v), 5) for v in q]})
Pf = pred(q); named = Pf > 0; meas = M != 0
key, vis, zb, xi, yi = throw(q, True)
n = (Y1 - Y0 + 1) * (C1 - C0 + 1); k = key[:nh][vis[:nh]]; cnt = np.bincount(k, None, n)
def per(v): return (np.bincount(k, v[vis[:nh]], n) / np.maximum(cnt, 1)).reshape(Pf.shape)
out = {"u": per(suv[:, 0]), "v": per(suv[:, 1]), "x": per(sp[:, 0]), "y": per(sp[:, 1]), "z": per(sp[:, 2]), "nz": per(sn[:, 2]), "nx": per(sn[:, 0]), "dTexG": Pf, "samples": cnt.reshape(Pf.shape)}
np.savez_compressed(onpz, box=np.array([C0, C1, Y0, Y1]), q=q, **out)
rep = {"what": "B7328 3 (a): the head's place, turn and size in still A fitted so that its changed texels fall on the px that differ between C and A; a MODEL", "log": log, "q": [float(v) for v in q],
       "check": {"measuredDifferingPx": int(meas.sum()), "ofThemNamedByTheFit": int((meas & named).sum()), "namedByTheFitPx": int(named.sum()), "ofThemDiffering": int((meas & named).sum()),
                 "measuredBy4OrMore": int((np.abs(M) >= 4).sum()), "ofThemNamed": int(((np.abs(M) >= 4) & named).sum()), "correlationUnblurred": round(float(np.corrcoef(Pf.ravel(), M.ravel())[0, 1]), 4)}}
json.dump(rep, open(ojson, "w"), indent=1); print(json.dumps(rep))

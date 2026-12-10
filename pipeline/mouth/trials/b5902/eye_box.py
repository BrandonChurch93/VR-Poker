#!/usr/bin/env python3
"""eye_box.py <tip.glb> <tree> <tip_f13.png> (B5902 (3); WORDS_b5902.md pushed first): by sum, where the 16 points of the 17 triangles that meet
the 5 texels fall in the close still of B5872, beside the wedge's box. The glb and the still are copies in shared memory. Writes nothing; draws nothing."""
import sys, json, struct, base64, io, math, numpy as np
from PIL import Image
from scipy import ndimage
G, C, STILL = sys.argv[1:4]; CT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
TX = (118, 120, 136, 137); WEDGE = (738, 784, 119, 134); EYES = {"viewer's left": (476, 576, 112, 172), "viewer's right": (710, 810, 112, 172)}
fb = open(G, "rb").read(); nj = struct.unpack("<I", fb[12:16])[0]; J = json.loads(fb[20:20 + nj]); b = fb[20 + nj + 8:]
def acc(i):
    a = J["accessors"][i]; ct = CT[a["componentType"]]; nc = NC[a["type"]]; n = a["count"]
    if "bufferView" in a:
        bv = J["bufferViews"][a["bufferView"]]; isz = np.dtype(ct).itemsize * nc; st = bv.get("byteStride") or isz; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        raw = np.frombuffer(b, ct, n * nc, o).reshape(n, nc).copy() if st == isz else np.stack([np.frombuffer(b, ct, nc, o + q * st) for q in range(n)])
    else: raw = np.zeros((n, nc), ct)
    if "sparse" in a:
        s = a["sparse"]; ib = J["bufferViews"][s["indices"]["bufferView"]]; vb = J["bufferViews"][s["values"]["bufferView"]]
        idx = np.frombuffer(b, CT[s["indices"]["componentType"]], s["count"], ib.get("byteOffset", 0) + s["indices"].get("byteOffset", 0)); raw[idx] = np.frombuffer(b, ct, s["count"] * nc, vb.get("byteOffset", 0) + s["values"].get("byteOffset", 0)).reshape(-1, nc)
    return raw.astype(float)
def local(n):
    if "matrix" in n: return np.array(n["matrix"], float).reshape(4, 4).T
    t = np.array(n.get("translation", [0, 0, 0]), float); x, y, z, w = n.get("rotation", [0, 0, 0, 1]); s = np.array(n.get("scale", [1, 1, 1]), float)
    R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]); M = np.eye(4); M[:3, :3] = R * s; M[:3, 3] = t; return M
par = {c: i for i, n in enumerate(J["nodes"]) for c in n.get("children", [])}
def world(i): M = local(J["nodes"][i]); return M if i not in par else world(par[i]) @ M
def mesh(name):
    i = [k for k, n in enumerate(J["nodes"]) if n.get("mesh") is not None and J["meshes"][n["mesh"]].get("name") == name][0]; n = J["nodes"][i]; M = world(i); p = J["meshes"][n["mesh"]]["primitives"][0]
    return n, M, p
out = {}
for name in ("head.001", "eyeball_L.001", "eyeball_R.001"):
    n, M, p = mesh(name); P = acc(p["attributes"]["POSITION"]); W = (np.c_[P, np.ones(len(P))] @ M.T)[:, :3] * 1000; out[name] = (n, M, p, W)
    print(f"node of '{name}': translation {n.get('translation')}, rotation {n.get('rotation')}, scale {n.get('scale')}, skin {n.get('skin')}, parent {J['nodes'][par[[k for k, q in enumerate(J['nodes']) if q is n][0]]].get('name') if [k for k, q in enumerate(J['nodes']) if q is n][0] in par else None}; its points in the file's frame (mm): x {W[:, 0].min():.1f}..{W[:, 0].max():.1f}, y {W[:, 1].min():.1f}..{W[:, 1].max():.1f}, z {W[:, 2].min():.1f}..{W[:, 2].max():.1f}")
n, M, p, W = out["head.001"]; names = J["meshes"][n["mesh"]]["extras"]["targetNames"]; F = acc(p["indices"]).astype(int).reshape(-1, 3); uv = acc(p["attributes"]["TEXCOORD_0"]) * 1024
R = json.load(open(f"{C}/public/faces/F1.03.json")); T = 60; add = np.zeros_like(W); used = []
for s, c in R["curves"].items():
    w = (c if isinstance(c, int) else base64.b64decode(c)[T]) / 255
    if w and s in names: add += w * (acc(p["targets"][names.index(s)]["POSITION"]) @ M[:3, :3].T) * 1000; used.append((s, round(w, 3)))
print(f"row F1.03 at tick {T}: the curves' weights there: {used}")
tu, tv = uv[:, 0][F], uv[:, 1][F]; hit = (tu.min(1) <= TX[1] + 1) & (tu.max(1) >= TX[0]) & (tv.min(1) <= TX[3] + 1) & (tv.max(1) >= TX[2]); rows = np.unique(F[hit])
print(f"triangles of head.001 whose box on the picture meets texels x {TX[0]}..{TX[1]}, y {TX[2]}..{TX[3]}: {int(hit.sum())}, points {len(rows)}; at rest x {W[rows, 0].min():.1f}..{W[rows, 0].max():.1f}, y {W[rows, 1].min():.1f}..{W[rows, 1].max():.1f}, z {W[rows, 2].min():.1f}..{W[rows, 2].max():.1f} mm; the row's curves move them by {np.linalg.norm(add[rows], axis=1).min():.2f}..{np.linalg.norm(add[rows], axis=1).max():.2f} mm")
im = np.asarray(Image.open(STILL).convert("RGB")).astype(float); lum = 0.2126 * im[..., 0] + 0.7152 * im[..., 1] + 0.0722 * im[..., 2]; pup = {}
for who, (x0, x1, y0, y1) in EYES.items():
    sub = lum[y0:y1 + 1, x0:x1 + 1]; thr = None
    for t in (12, 18, 25, 35):
        lab, k = ndimage.label(sub < t)
        if k and max((lab == q).sum() for q in range(1, k + 1)) >= 30: thr = t; break
    if thr is None: print(f"   {who} eye: no dark group of 30 px or more under brightness 35 in its box: the fit cannot be made"); sys.exit(2)
    q = max(range(1, k + 1), key=lambda q: (lab == q).sum()); ys, xs = np.nonzero(lab == q); pup[who] = (x0 + xs.mean(), y0 + ys.mean())
    print(f"   {who} eye in the still: the darkest group (brightness under {thr}) is {len(xs)} px, x {x0 + xs.min()}..{x0 + xs.max()}, y {y0 + ys.min()}..{y0 + ys.max()}; its middle ({pup[who][0]:.1f}, {pup[who][1]:.1f})")
ec = {k: (out[k][3].min(0) + out[k][3].max(0)) / 2 for k in ("eyeball_L.001", "eyeball_R.001")}; plus = max(ec, key=lambda k: ec[k][0]); minus = min(ec, key=lambda k: ec[k][0])
print(f"the eyeballs' middles in the file's frame (mm): {plus} {ec[plus].round(2).tolist()} (the +x one, laid on the viewer's right pupil), {minus} {ec[minus].round(2).tolist()} (laid on the viewer's left pupil)")
z = lambda P: P[..., 0] - 1j * P[..., 1]; za, zb = z(ec[plus]), z(ec[minus]); pa, pb = complex(*pup["viewer's right"]), complex(*pup["viewer's left"]); a = (pa - pb) / (za - zb); c0 = pa - a * za; put = lambda P: a * z(P) + c0
cam = 360 / math.tan(math.radians(13.3 / 2)); dist = math.hypot(0.90 + 0.859, 0.0) * 1000
print(f"the fit: {abs(a):.4f} px a mm, turned {math.degrees(math.atan2(a.imag, a.real)):.2f} degrees in the picture's plane; the camera's own: {cam:.1f} px at {dist:.0f} mm from eye to aim = {cam / dist:.4f} px a mm (the eyes stand nearer the camera than the aim by an amount I have not read)")
for tag, Pp in (("at rest", W[rows]), ("with the row's curves at tick 60", (W + add)[rows])):
    q = put(Pp); bx = (q.real.min(), q.real.max(), q.imag.min(), q.imag.max()); px = (math.floor(bx[0]), math.ceil(bx[1]), math.floor(bx[2]), math.ceil(bx[3]))
    ox = (max(px[0], WEDGE[0]), min(px[1], WEDGE[1])); oy = (max(px[2], WEDGE[2]), min(px[3], WEDGE[3])); meet = ox[0] <= ox[1] and oy[0] <= oy[1]
    print(f"the 16 points {tag}: box x {bx[0]:.1f}..{bx[1]:.1f}, y {bx[2]:.1f}..{bx[3]:.1f} px; the wedge's box x {WEDGE[0]}..{WEDGE[1]}, y {WEDGE[2]}..{WEDGE[3]}; they share {'x %d..%d, y %d..%d (%d px)' % (ox[0], ox[1], oy[0], oy[1], (ox[1] - ox[0] + 1) * (oy[1] - oy[0] + 1)) if meet else '0 px'}: the boxes {'MEET' if meet else 'DO NOT MEET'}")
def at(u, v, Pp):  # the 3D point of a place on the picture, through the triangle that holds it
    for f in np.nonzero(hit)[0]:
        A = np.array([[uv[F[f, 0], 0] - uv[F[f, 2], 0], uv[F[f, 1], 0] - uv[F[f, 2], 0]], [uv[F[f, 0], 1] - uv[F[f, 2], 1], uv[F[f, 1], 1] - uv[F[f, 2], 1]]])
        if abs(np.linalg.det(A)) < 1e-12: continue
        l = np.linalg.solve(A, np.array([u - uv[F[f, 2], 0], v - uv[F[f, 2], 1]])); l = np.array([l[0], l[1], 1 - l.sum()])
        if (l >= -1e-9).all(): return l @ Pp[F[f]]
    return None
Pl = W + add; mids = []; wide = []
for tx in range(TX[0] - 1, TX[1] + 2):
    for ty in range(TX[2] - 1, TX[3] + 2):
        for du, dv in ((0, 0), (1, 0), (0, 1), (1, 1), (0.5, 0.5)):
            for vv in (ty + dv, 1024 - (ty + dv)):  # the picture's rows counted from the top, and from the bottom, both tried and both said
                q = at(tx + du, vv, Pl)
                if q is not None: wide.append((vv == ty + dv, put(q)));  mids.append((tx, ty, vv == ty + dv, put(q))) if (du, dv) == (0.5, 0.5) and TX[0] <= tx <= TX[1] and TX[2] <= ty <= TX[3] else None
for top in (True, False):
    w_ = [q for t, q in wide if t == top]; m_ = [(tx, ty, q) for tx, ty, t, q in mids if t == top]
    print(f"texels counted from the {'top' if top else 'bottom'} of the picture: places of the widened box that fall in a triangle {len(w_)}" + (f"; their px box x {min(q.real for q in w_):.1f}..{max(q.real for q in w_):.1f}, y {min(q.imag for q in w_):.1f}..{max(q.imag for q in w_):.1f}; middles of the box's 6 texels: {[(tx, ty, round(q.real, 1), round(q.imag, 1)) for tx, ty, q in m_]}" if w_ else ""))
print("eye_box.py: a read alone; nothing built, drawn or changed")

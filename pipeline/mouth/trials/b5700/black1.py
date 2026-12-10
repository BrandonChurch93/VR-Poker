#!/usr/bin/env python3
"""black1.py (b5700/WORDS_1.md, pushed before the draws): the lead's B5700 (1): the three dark px of the 35-degree rough still, read on eight stills (three in
hand, five drawn by black1.sh) against the lay (bar4s.py's own draw at each still's angle, 8 x 8 cells a px of the still), and the file's own numbers at the
triangles under them. A read; no bar; no file is changed."""
import sys, os, math, numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); src = open(f"{D}/../b5675/rough7.py").read(); exec(src[:src.index('print("rough7.py')])
VT = "/dev/shm/mi/vt95/VT95r/vince-head.rough.glb"; CA = "/dev/shm/mi/vt95/ctl/vince-head.rough.glb"; PX = ((641, 391), (637, 392), (682, 359)); T35 = math.tan(math.radians(17.5))
STILLS = (("lmB_r35", "VT95r", VT, 35.0, 1), ("k1_r35b", "VT95r", VT, 35.0, 1), ("k1_c35", "the carried rough", CA, 35.0, 1), ("k1_r30", "VT95r", VT, 30.0, 1), ("k1_r40", "VT95r", VT, 40.0, 1),
          ("k1_r35x2", "VT95r", VT, 35.0, 2), ("lmB_r70", "VT95r", VT, 70.0, 1), ("lmB_r13", "VT95r", VT, 13.3, 1))
def head(glb):
    ns = {}; sys.argv = ["bar4s.py", "x", glb, f"{VH}/page_weights.laugh.rough.placed.json", f"{LIT}/shares_cull/laugh.rough.fitted.npz", "asthestill"]; exec(HEAD, ns); return ns
NS = {VT: head(VT), CA: head(CA)}; a, b = NS[VT], NS[CA]
print("black1.py (b5700/WORDS_1.md): rough, the laugh's peak, seat 1's eye; the base tree b581e6db; no bar")
print(f"0. VT95r against the carried rough: rows {len(a['part'])} and {len(b['part'])}; triangles the same: {bool((a['T'] == b['T']).all())}; rest places the same: {bool((a['h']['P'] == b['h']['P']).all())}; posed places the same: {bool((a['Pw'] == b['Pw']).all())}; parts the same: {bool((a['part'] == b['part']).all())}")
found = {}  # triangle -> stills that hold it under a px of [0, 0, 0]
for lab, who, glb, fov, k in STILLS:
    p = f"{LIT}/{lab}/vince_rough_cam_laugh.png"
    if not os.path.exists(p): print(f"==== {lab}: NOT DRAWN (no still)"); continue
    ns = NS[glb]; f = math.tan(math.radians(35.0)) / math.tan(math.radians(fov / 2)); g = T35 / math.tan(math.radians(fov / 2))
    bx = [max(int(math.floor(640 + (596 - 640) * f)), 0), max(int(math.floor(360 + (350 - 360) * f)), 0), min(int(math.ceil(640 + (665 - 640) * f)), 1279), min(int(math.ceil(360 + (381 - 360) * f)), 719)]
    K, tid = ns["draw"](fov, S8 * k, bx)[:2]; kind, T = ns["kind"], ns["T"]
    im = np.asarray(Image.open(p).convert("RGB")).astype(float); assert im.shape[1] == 1280 * k and im.shape[0] == 720 * k, im.shape
    F = im[bx[1] * k:(bx[3] + 1) * k, bx[0] * k:(bx[2] + 1) * k]; L = F @ WL; sh = np.stack([(K == q).reshape(K.shape[0] // S8, S8, K.shape[1] // S8, S8).sum((1, 3)) for q in range(8)], 2)
    field = sh[:, :, 1:7].sum(2) > 0; dark = field & (L < 12); zero = field & (F.max(2) == 0); x0, y0 = bx[0] * k, bx[1] * k
    print(f"==== {lab}: {who}, {fov:g} degrees, {1280 * k} x {720 * k}; the box x {x0}..{x0 + F.shape[1] - 1}, y {y0}..{y0 + F.shape[0] - 1}; the mouth's field {int(field.sum())} px; under luminance 12: {int(dark.sum())}; of [0, 0, 0]: {int(zero.sum())}")
    def line(y, x):
        tr, cnt = np.unique(tid[y * S8:y * S8 + S8, x * S8:x * S8 + S8], return_counts=True)
        return f"({x + x0}, {y + y0}) {rgb(F[y, x])} ({L[y, x]:.1f}); " + ", ".join(f"{KN[q]} {int(sh[y, x, q])}" for q in range(8) if sh[y, x, q]) + "; triangles " + ", ".join((f"{t} ({KN[kind[t]][:12]}, {n})" if t >= 0 else f"none ({n})") for t, n in zip(tr, cnt)), [int(t) for t in tr if t >= 0]
    ys, xs = np.where(dark)
    for y, x in list(zip(ys, xs))[:12]:
        s, tr = line(y, x); print("   dark px " + s)
        if zero[y, x]:
            for t in tr: found.setdefault(t, []).append(lab)
    for (px_, py_) in PX:
        cx, cy = (640 + (px_ + 0.5 - 640) * g) * k, (360 + (py_ + 0.5 - 360) * g) * k; ix, iy = int(math.floor(cx)) - x0, int(math.floor(cy)) - y0; r = max(1, int(math.ceil(g * k)))
        if not (0 <= ix < F.shape[1] and 0 <= iy < F.shape[0]): print(f"   the place of ({px_}, {py_}) of the first still: outside the box"); continue
        ya, yb, xa, xb = max(iy - r, 0), min(iy + r + 1, F.shape[0]), max(ix - r, 0), min(ix + r + 1, F.shape[1]); w = L[ya:yb, xa:xb]; j = np.unravel_index(int(w.argmin()), w.shape); dy, dx = j[0] + ya, j[1] + xa
        s, tr = line(dy, dx); s0, _ = line(iy, ix)
        print(f"   the place of ({px_}, {py_}) of the first still: its middle falls in px {s0}")
        print(f"      the darkest px within {r} px of it: {s}: {'THERE' if L[dy, dx] < 12 else 'NOT THERE'}")
        if px_ == 682 and lab == "lmB_r35":
            for t in tr: found.setdefault(t, []).append("lmB_r35 (682, 359)")
print("==== THE FILE (VT95r 27ea6640): the triangles under a px of [0, 0, 0] in any still, and under (682, 359) of the first still")
g_ = a["g"]; j = g_["json"]; nd = [n for n in j["nodes"] if n.get("name") == "head" or (n.get("mesh") is not None and j["meshes"][n["mesh"]].get("name") == "head")][0]; at = j["meshes"][nd["mesh"]]["primitives"][0]["attributes"]; acc = g_["acc"]
N = acc(at["NORMAL"]).astype(float); TG = acc(at["TANGENT"]).astype(float); U0 = acc(at["TEXCOORD_0"]).astype(float); U1 = acc(at["TEXCOORD_1"]).astype(float); C, _ = colours(VT); Cc, _ = colours(CA); T = a["T"]; Pw = a["Pw"]; part = a["part"]; kind = a["kind"]
nl = np.linalg.norm(N, axis=1); tl = np.linalg.norm(TG[:, :3], axis=1); nt = (N * TG[:, :3]).sum(1) / np.maximum(nl * tl, 1e-12)
def ar2(U, t): p, q, r_ = U[T[t]]; return abs((q[0] - p[0]) * (r_[1] - p[1]) - (r_[0] - p[0]) * (q[1] - p[1])) / 2
gw = [(i / 20, j_ / 20, 1 - i / 20 - j_ / 20) for i in range(21) for j_ in range(21 - i)]
for t in sorted(found):
    r3 = T[t]; n3 = N[r3] / np.maximum(nl[r3][:, None], 1e-12); ang = max(math.degrees(math.acos(max(-1.0, min(1.0, float(n3[i] @ n3[j_]))))) for i, j_ in ((0, 1), (0, 2), (1, 2)))
    least = min(float(np.linalg.norm(w0 * N[r3[0]] + w1 * N[r3[1]] + w2 * N[r3[2]])) for w0, w1, w2 in gw); area = np.linalg.norm(np.cross(Pw[r3[1]] - Pw[r3[0]], Pw[r3[2]] - Pw[r3[0]])) / 2 * 1e6
    print(f"   triangle {t} ({KN[kind[t]]}); under a black px in: {', '.join(sorted(set(found[t])))}; rows {r3.tolist()}; area in the posed head {area:.3f} sq mm; in the layouts {ar2(U0, t):.3e} and {ar2(U1, t):.3e}; the greatest angle between its normals {ang:.1f} degrees; the least length of the normal laid across it {least:.3f}")
    for i in r3: print(f"      row {i}: part {part[i]}; stored {rgb(C[i])}" + ("" if (C[i] == Cc[i]).all() else f" (the carried rough: {rgb(Cc[i])})") + f"; NORMAL length {nl[i]:.4f}; TANGENT length {tl[i]:.4f}, fourth number {TG[i, 3]:g}; normal times tangent {nt[i]:.4f}")
bad = ~np.isfinite(N).all(1) | ~np.isfinite(TG).all(1) | (nl < 0.9) | (nl > 1.1) | (tl < 0.9) | (tl > 1.1); par = np.abs(nt) > math.cos(math.radians(8)); names = {v: k_ for k_, v in a["num"].items()}
print(f"   over the whole head ({len(N)} rows): NORMAL or TANGENT not of length 0.9..1.1 or not a number: {int(bad.sum())} rows" + ("; by part: " + ", ".join(f"{names.get(p_, p_)} {int((bad & (part == p_)).sum())}" for p_ in np.unique(part[bad])) if bad.any() else "") + f"; normal and tangent within 8 degrees of one line: {int(par.sum())} rows" + ("; by part: " + ", ".join(f"{names.get(p_, p_)} {int((par & (part == p_)).sum())}" for p_ in np.unique(part[par])) if par.any() else "") + f"; fourth numbers of the tangents: {sorted(set(np.round(TG[:, 3], 3).tolist()))[:6]}")
ua = np.array([ar2(U0, t) for t in range(len(T))]); ub = np.array([ar2(U1, t) for t in range(len(T))]); inm = (kind >= 1) & (kind <= 6)
print(f"   triangles of the mouth's parts ({int(inm.sum())}): of no area in the first layout (under 1e-12) {int((inm & (ua < 1e-12)).sum())}, in the second {int((inm & (ub < 1e-12)).sum())}; with the greatest angle between normals over 150 degrees: " + str(int(sum(1 for t in np.where(inm)[0] if min(float((N[T[t][i]] / max(nl[T[t][i]], 1e-12)) @ (N[T[t][j_]] / max(nl[T[t][j_]], 1e-12))) for i, j_ in ((0, 1), (0, 2), (1, 2))) < math.cos(math.radians(150))))))

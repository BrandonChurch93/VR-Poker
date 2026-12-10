#!/usr/bin/env python3
"""pale2.py (b5700/WORDS_2.md, pushed before the draws and before this tool): the lead's B5700 (2): the pale px (654, 362) of the 70-degree rough still, read
on the still in hand and six draws (pale2.sh), with the lay made finer on that px, and the road of Report 314 (a point's colours carried past its triangle's
edge to the px's middle) for the pale px and for the black px of (1)'s stills. A read; no bar; no file is changed.
The lay here is bar4s.py's own (its camera, its posed places, its rule: a back-facing triangle is never nearest), laid at chosen points of a px in place of
the 8 x 8 cells' middles alone: the 64 cells' middles, then the 4 points of the usual 4-sample pattern (A), then the same up-down turned (B)."""
import sys, os, math, numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); src = open(f"{D}/../b5675/rough7.py").read(); exec(src[:src.index('print("rough7.py')])
VT = "/dev/shm/mi/vt95/VT95r/vince-head.rough.glb"; T35 = math.tan(math.radians(35.0))
ns = {}; sys.argv = ["bar4s.py", "x", VT, f"{VH}/page_weights.laugh.rough.placed.json", f"{LIT}/shares_cull/laugh.rough.fitted.npz", "asthestill"]; exec(HEAD, ns)
T, kind, Z, v, r, u = ns["T"], ns["kind"], ns["Z"], ns["v"], ns["r"], ns["u"]; C, _ = colours(VT); C = np.asarray(C, float)[:, :3]
CELLS = np.array([((i + 0.5) / 8, (j + 0.5) / 8) for j in range(8) for i in range(8)]); PA = np.array([(0.375, 0.125), (0.875, 0.375), (0.125, 0.625), (0.625, 0.875)]); PB = PA * [1, -1] + [0, 1]
OFFS = np.concatenate([CELLS, PA, PB]); FINE = np.array([((i + 0.5) / 64, (j + 0.5) / 64) for j in range(64) for i in range(64)])
def screen(fov, k):
    t = math.tan(math.radians(fov) / 2); return (v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280 * k, (1 - v @ u / Z / t) / 2 * 720 * k
def lay(X, Y, x0, y0, W, H, offs):  # nearest front-facing triangle at each point (offs) of each px of the box, in the still's own px
    X = X - x0; Y = Y - y0; n = len(offs); zf = np.full((n, H, W), 1e9); tid = np.full((n, H, W), -1, np.int32); ox = offs[:, 0][:, None, None]; oy = offs[:, 1][:, None, None]; tx = X[T]; ty = Y[T]
    for ti in np.where((tx.max(1) >= 0) & (tx.min(1) <= W) & (ty.max(1) >= 0) & (ty.min(1) <= H))[0]:
        a, b, c = T[ti]; xa = max(int(np.floor(tx[ti].min())), 0); xb = min(int(np.floor(tx[ti].max())), W - 1); ya = max(int(np.floor(ty[ti].min())), 0); yb = min(int(np.floor(ty[ti].max())), H - 1)
        if xa > xb or ya > yb: continue
        den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c])
        if abs(den) < 1e-12 or den >= 0: continue
        px = np.arange(xa, xb + 1)[None, None, :] + ox; py = np.arange(ya, yb + 1)[None, :, None] + oy
        la = ((Y[b] - Y[c]) * (px - X[c]) + (X[c] - X[b]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb
        z = 1.0 / (la / Z[a] + lb / Z[b] + lc / Z[c]); sl = (slice(None), slice(ya, yb + 1), slice(xa, xb + 1)); ok = (la >= 0) & (lb >= 0) & (lc >= 0) & (z < zf[sl]); zf[sl][ok] = z[ok]; tid[sl][ok] = ti
    return tid, zf
def carried(X, Y, x0, y0, tid):  # the stored colours of each point's triangle, carried to the px's middle (the card's own rule across a triangle, depth-true)
    X = X - x0; Y = Y - y0; n, H, W = tid.shape; CX = (np.arange(W) + 0.5)[None, None, :]; CY = (np.arange(H) + 0.5)[None, :, None]; tq = np.where(tid >= 0, tid, 0); A, B, Cc = T[tq][..., 0], T[tq][..., 1], T[tq][..., 2]
    den = (Y[B] - Y[Cc]) * (X[A] - X[Cc]) + (X[Cc] - X[B]) * (Y[A] - Y[Cc]); la = ((Y[B] - Y[Cc]) * (CX - X[Cc]) + (X[Cc] - X[B]) * (CY - Y[Cc])) / den; lb = ((Y[Cc] - Y[A]) * (CX - X[Cc]) + (X[A] - X[Cc]) * (CY - Y[Cc])) / den; lc = 1 - la - lb
    off = (tid >= 0) & (np.minimum(np.minimum(la, lb), lc) < -1e-6); w = np.stack([la / Z[A], lb / Z[B], lc / Z[Cc]], -1); ws = w.sum(-1); ws = np.where(np.abs(ws) < 1e-12, np.nan, ws)
    col = (w[..., None] * np.stack([C[A], C[B], C[Cc]], -2)).sum(-2) / ws[..., None]; col[tid < 0] = np.nan; return off, col
def clip(poly, x0, y0):  # a triangle cut to the px's square; gives the piece's corners
    for ax, lim, keep in ((0, x0, 1), (0, x0 + 1, -1), (1, y0, 1), (1, y0 + 1, -1)):
        out = []
        for i in range(len(poly)):
            p, q = poly[i], poly[(i + 1) % len(poly)]; ip = (p[ax] - lim) * keep >= 0; iq = (q[ax] - lim) * keep >= 0
            if ip: out.append(p)
            if ip != iq: s = (lim - p[ax]) / (q[ax] - p[ax]); out.append((p[0] + s * (q[0] - p[0]), p[1] + s * (q[1] - p[1])))
        poly = out
        if not poly: break
    return poly
def area(poly): return abs(sum(poly[i][0] * poly[(i + 1) % len(poly)][1] - poly[(i + 1) % len(poly)][0] * poly[i][1] for i in range(len(poly)))) / 2 if len(poly) >= 3 else 0.0
def fine(lab, X, Y, ix, iy):  # step 2: one px, 64 x 64 cells, and every triangle whose outline crosses it
    tid, zf = lay(X, Y, ix, iy, 1, 1, FINE); tr, cnt = np.unique(tid[:, 0, 0], return_counts=True)
    print(f"   {lab} px ({ix}, {iy}), 64 x 64 cells: " + "; ".join((f"triangle {t} ({KN[kind[t]]}) {n} cells, rows {T[t].tolist()}, stored " + ", ".join(rgb(C[i]) for i in T[t])) if t >= 0 else f"nothing of the head {n} cells" for t, n in zip(tr, cnt)))
    rows = []
    for t in np.where((X[T].max(1) >= ix) & (X[T].min(1) <= ix + 1) & (Y[T].max(1) >= iy) & (Y[T].min(1) <= iy + 1))[0]:
        a, b, c = T[t]; pc = clip([(X[a], Y[a]), (X[b], Y[b]), (X[c], Y[c])], ix, iy)
        if len(pc) < 3: continue
        mx, my = np.mean([p[0] for p in pc]), np.mean([p[1] for p in pc]); den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c])
        if abs(den) < 1e-12: rows.append((1e9, t, "edge-on (no area on the screen)", 0.0)); continue
        la = ((Y[b] - Y[c]) * (mx - X[c]) + (X[c] - X[b]) * (my - Y[c])) / den; lb = ((Y[c] - Y[a]) * (mx - X[c]) + (X[a] - X[c]) * (my - Y[c])) / den; rows.append((1.0 / (la / Z[a] + lb / Z[b] + (1 - la - lb) / Z[c]), t, "back" if den >= 0 else "front", area(pc)))
    rows.sort(); z0 = min([q[0] for q in rows if q[2] == "front"], default=float("nan"))
    for z, t, fc, ar in rows: print(f"      triangle {t} ({KN[kind[t]]}, {fc}): {ar:.4f} of the px; {(z - z0) * 1000:+.2f} mm from the nearest front one; rows {T[t].tolist()}; stored " + ", ".join(rgb(C[i]) for i in T[t]))
STILLS = (("lmB_r70", 70.0, 1.0, "in hand"), ("k2_r70x2", 70.0, 2.0, "new"), ("k2_r70x15", 70.0, 1.5, "new"), ("k2_r69", 69.0, 1.0, "new"), ("k2_r71", 71.0, 1.0, "new"), ("k2_r68", 68.0, 1.0, "new"), ("k2_r72", 72.0, 1.0, "new"),
          ("lmB_r35", 35.0, 1.0, "(1)'s"), ("k1_r30", 30.0, 1.0, "(1)'s"), ("k1_r40", 40.0, 1.0, "(1)'s"))
print("pale2.py (b5700/WORDS_2.md): VT95r 27ea6640, rough, the laugh's peak, seat 1's eye; the base tree b581e6db; no bar")
tot = {}
for lab, fov, k, what in STILLS:
    p = f"{LIT}/{lab}/vince_rough_cam_laugh.png"
    if not os.path.exists(p): print(f"==== {lab}: NOT DRAWN (no still)"); continue
    f = T35 / math.tan(math.radians(fov / 2)); X, Y = screen(fov, k); m = lambda q, mid: (mid + (q - mid) * f) * k
    x0 = max(int(math.floor(m(596, 640))), 0); y0 = max(int(math.floor(m(350, 360))), 0); x1 = min(int(math.ceil(m(666, 640))), int(1280 * k) - 1); y1 = min(int(math.ceil(m(382, 360))), int(720 * k) - 1); W, H = x1 - x0 + 1, y1 - y0 + 1
    im = np.asarray(Image.open(p).convert("RGB")).astype(float); assert im.shape[1] == int(1280 * k) and im.shape[0] == int(720 * k), im.shape; F = im[y0:y1 + 1, x0:x1 + 1]; L = F @ WL
    tid, zf = lay(X, Y, x0, y0, W, H, OFFS); off, col = carried(X, Y, x0, y0, tid); K = np.where(tid[:64] >= 0, kind[np.where(tid[:64] >= 0, tid[:64], 0)], -1); sh = np.stack([(K == q).sum(0) for q in range(8)], 2)
    field = sh[:, :, 1:7].sum(2) > 0; zero = field & (F.max(2) == 0); linm = sh[:, :, 6] == 64; pale = np.zeros(linm.shape, bool); ref = np.zeros(linm.shape); nj = 0
    for y, x in zip(*np.where(linm)):
        ya, yb, xa, xb = max(y - 3, 0), min(y + 4, H), max(x - 3, 0), min(x + 4, W); mm = linm[ya:yb, xa:xb]
        if mm.sum() < 5: nj += 1; continue
        ref[y, x] = np.median(L[ya:yb, xa:xb][mm]); pale[y, x] = L[y, x] >= 1.5 * ref[y, x] and L[y, x] - ref[y, x] >= 6
    un = off & (np.nan_to_num(col, nan=0.0).min(-1) < 0); ov = off & (np.nan_to_num(col, nan=0.0).max(-1) > 255); whole = {"A": (tid[64:68] >= 0).all(0), "B": (tid[68:72] >= 0).all(0)}; sm = {"A": np.nan_to_num(col[64:68]).sum(0), "B": np.nan_to_num(col[68:72]).sum(0)}
    print(f"==== {lab} ({what}): {fov:g} degrees, {int(1280 * k)} x {int(720 * k)}; the box x {x0}..{x1}, y {y0}..{y1}; the mouth's field {int(field.sum())} px; of [0, 0, 0]: {int(zero.sum())}; all-lining px {int(linm.sum())} (not judged {nj}); pale by (P3s)'s words {int(pale.sum())}")
    # step 1: the corner and the place
    cx0, cx1, cy0, cy1 = m(648, 640) - x0, m(663, 640) - x0, m(356, 360) - y0, m(371, 360) - y0; ys, xs = np.where(pale); inc = [(y, x) for y, x in zip(ys, xs) if cx0 <= x + 0.5 < cx1 and cy0 <= y + 0.5 < cy1]
    print(f"   1. the corner (x {cx0 + x0:.1f}..{cx1 + x0:.1f}, y {cy0 + y0:.1f}..{cy1 + y0:.1f}): pale px {len(inc)}" + "".join(f"\n      ({x + x0}, {y + y0}) {rgb(F[y, x])} luminance {L[y, x]:.1f}, the middle beside {ref[y, x]:.1f}, {L[y, x] / ref[y, x]:.2f} times; that px in the first still's px: ({((x + 0.5 + x0) / k - 640) / f + 640:.2f}, {((y + 0.5 + y0) / k - 360) / f + 360:.2f})" for y, x in inc[:8]))
    qx, qy = m(654.5, 640) - x0, m(362.5, 360) - y0; ix, iy = int(math.floor(qx)), int(math.floor(qy)); rr = max(1, int(math.ceil(f * k / 2)))
    print(f"      the middle of the first still's (654, 362) falls at ({qx + x0:.2f}, {qy + y0:.2f}), in px ({ix + x0}, {iy + y0}): {rgb(F[iy, ix])}, luminance {L[iy, ix]:.1f}, lining {int(sh[iy, ix, 6])} of 64 cells; " + ("PALE: THERE" if pale[iy - rr:iy + rr + 1, ix - rr:ix + rr + 1].any() else "NOT THERE") + f" (within {rr} px)")
    for y in range(iy - rr, iy + rr + 1): print(f"         y {y + y0}: " + " | ".join(f"{rgb(F[y, x])} {'lining' if sh[y, x, 6] == 64 else ','.join(f'{KN[q][:9]} {int(sh[y, x, q])}' for q in range(8) if sh[y, x, q])}" for x in range(ix - rr, ix + rr + 1)))
    # step 2: the fine lay
    for y, x in ([(iy, ix)] if lab == "lmB_r70" else []) + [q for q in inc[:3] if what == "new"]: fine(lab, X, Y, x + x0, y + y0)
    # step 3: the colours carried to the px's middle
    def detail(y, x):
        s = f"      ({x + x0}, {y + y0}) {rgb(F[y, x])}: " + ", ".join(f"{KN[q]} {int(sh[y, x, q])}" for q in range(8) if sh[y, x, q]) + f"; cells off their triangle's middle {int(off[:64, y, x].sum())}, carried under 0: {int(un[:64, y, x].sum())}, over 255: {int(ov[:64, y, x].sum())}; least and greatest channel carried {np.nanmin(col[:64, y, x]):.0f}, {np.nanmax(col[:64, y, x]):.0f}"
        for nm, a in (("A", 64), ("B", 68)): s += f"\n         pattern {nm}: " + "; ".join((f"{tid[a + i, y, x]} ({KN[kind[tid[a + i, y, x]]][:11]}{', off' if off[a + i, y, x] else ''}) {rgb(col[a + i, y, x])}" if tid[a + i, y, x] >= 0 else "nothing") for i in range(4)) + f"; the 4 summed {rgb(sm[nm][y, x])}"
        return s
    if what != "new":
        print(f"   3. px of the field with a cell (of 64) carried UNDER 0: {int((field & un[:64].any(0)).sum())}; of those, px of [0, 0, 0]: {int((zero & un[:64].any(0)).sum())}; px of [0, 0, 0] with no such cell: {int((zero & ~un[:64].any(0)).sum())}")
        for nm, a in (("A", 64), ("B", 68)):
            ua = un[a:a + 4].any(0); neg = field & whole[nm] & (sm[nm].max(-1) <= 0)
            print(f"      pattern {nm}: px of the field with a point carried under 0: {int((field & ua).sum())}; of those black {int((zero & ua).sum())}; black with none {int((zero & ~ua).sum())}. Px whose 4 points summed are 0 or under in all three channels: {int(neg.sum())}; of those black {int((zero & neg).sum())}; black not so {int((zero & ~neg).sum())}" + ("; such px not black: " + ", ".join(f"({x + x0}, {y + y0}) {rgb(F[y, x])}" for y, x in list(zip(*np.where(neg & ~zero)))[:10]) if (neg & ~zero).any() else ""))
        po = field & ov[:64].any(0); print(f"      px of the field with a cell carried OVER 255: {int(po.sum())}; of those pale by (P3s)'s words: {int((pale & po).sum())}; pale with no such cell: {int((pale & ~po).sum())}")
        for y, x in list(zip(*np.where(zero)))[:6]: print("      black" + detail(y, x)[5:])
        for y, x in inc[:3]: print("      pale " + detail(y, x)[5:])
        for q in ("un64", "black", "black_un64", "unA", "black_unA", "unB", "black_unB", "negA", "black_negA", "negB", "black_negB"): tot.setdefault(q, 0)
        tot["un64"] += int((field & un[:64].any(0)).sum()); tot["black"] += int(zero.sum()); tot["black_un64"] += int((zero & un[:64].any(0)).sum())
        for nm, a in (("A", 64), ("B", 68)):
            ua = un[a:a + 4].any(0); neg = field & whole[nm] & (sm[nm].max(-1) <= 0); tot["un" + nm] += int((field & ua).sum()); tot["black_un" + nm] += int((zero & ua).sum()); tot["neg" + nm] += int(neg.sum()); tot["black_neg" + nm] += int((zero & neg).sum())
    else:
        for y, x in inc[:3]: print("   3. pale " + detail(y, x)[5:])
    if lab == "lmB_r70":  # step 4 (b): the hue of what is added
        sur = np.median(np.array([F[y, x] for y in range(iy - 1, iy + 2) for x in range(ix - 1, ix + 2) if (y, x) != (iy, ix)]), 0); add = lin(F[iy, ix]) - lin(sur); st = C[T[tid[0, iy, ix]]].mean(0)
        print(f"   4. (654, 362) {rgb(F[iy, ix])} less its 8 neighbours' middle {rgb(sur)}, in linear light: {add[0]:.4f}, {add[1]:.4f}, {add[2]:.4f}: green over red {add[1] / add[0]:.3f}, blue over red {add[2] / add[0]:.3f}")
        print(f"      the neighbours' own hue in linear light: green over red {lin(sur)[1] / lin(sur)[0]:.3f}, blue over red {lin(sur)[2] / lin(sur)[0]:.3f}; the triangle's stored colours' mean {rgb(st)}: {st[1] / st[0]:.3f}, {st[2] / st[0]:.3f}")
        for nm, (yy, xx) in (("the showing skin at (652, 360)", (360, 652)), ("the px (656, 364), skin behind the lips 12 cells and lining", (364, 656))):
            c_ = lin(im[yy, xx]); d_ = c_ - lin(sur); print(f"      {nm} {rgb(im[yy, xx])}: green over red {c_[1] / c_[0]:.3f}, blue over red {c_[2] / c_[0]:.3f}; less the lining: {d_[1] / d_[0]:.3f}, {d_[2] / d_[0]:.3f}")
print("==== step 3, the four stills of (1) and (2) together (lmB_r70, lmB_r35, k1_r30, k1_r40): " + ", ".join(f"{q} {n}" for q, n in tot.items()))
# ADDED after the first run (ONE addition, pushed before the rerun; the first print is kept as pale2.first.out and every line above prints as before): the first
# run found the px whole on triangle 10215 with its middle on it, so no stored colour is carried there. The head's material lays a texture over the stored
# colour; "flat" in my tools is the stored colour alone. This reads where triangle 10215 and the triangles round it lie in the texture's two layouts, and the
# texture's own colour there, to say whether the texture can make one px of that triangle pale.
import struct, json, io
print("==== 5. ADDED: the texture under triangle 10215 (the file VT95r; no still read)")
fb = open(VT, "rb").read(); nj_ = struct.unpack("<I", fb[12:16])[0]; J = json.loads(fb[20:20 + nj_]); BIN = fb[20 + nj_ + 8:]; g_ = ns["g"]; acc = g_["acc"]
nd = [n for n in J["nodes"] if n.get("name") == "head"][0]; pr = J["meshes"][nd["mesh"]]["primitives"][0]; at = pr["attributes"]; U0 = acc(at["TEXCOORD_0"]).astype(float); U1 = acc(at["TEXCOORD_1"]).astype(float); mat = J["materials"][pr["material"]]
def ar2(U, t): p_, q_, r_ = U[T[t]]; return abs((q_[0] - p_[0]) * (r_[1] - p_[1]) - (r_[0] - p_[0]) * (q_[1] - p_[1])) / 2
def image(ti):
    im_ = J["images"][J["textures"][ti]["source"]]; bv = J["bufferViews"][im_["bufferView"]]; raw = BIN[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]]
    try: return im_.get("mimeType"), np.asarray(Image.open(io.BytesIO(raw)).convert("RGB")).astype(float)
    except Exception as e: return f"{im_.get('mimeType')} (not opened: {type(e).__name__})", None
print(f"   the material: {json.dumps(mat)[:400]}")
lin_t = np.where(kind == 6)[0]; a0 = np.array([ar2(U0, t) for t in lin_t]); a1 = np.array([ar2(U1, t) for t in lin_t]); print(f"   lining triangles {len(lin_t)}: with area in the first layout (over 1e-12) {int((a0 > 1e-12).sum())}, in the second {int((a1 > 1e-12).sum())}; places of the first layout that the lining's rows use: {len(np.unique(np.round(U0[np.unique(T[lin_t])], 6), axis=0))}, of the second: {len(np.unique(np.round(U1[np.unique(T[lin_t])], 6), axis=0))}")
for nm, key, U in (("the colour texture", mat["pbrMetallicRoughness"].get("baseColorTexture"), U0), ("the normal texture", mat.get("normalTexture"), U0), ("the roughness texture", mat["pbrMetallicRoughness"].get("metallicRoughnessTexture"), U1)):
    if key is None: print(f"   {nm}: none"); continue
    U = U1 if key.get("texCoord", 0) == 1 else U0; mime, tx = image(key["index"]); uv = U[T[10215]]
    s_ = f"   {nm} (layout {key.get('texCoord', 0) + 1}, {mime}" + (f", {tx.shape[1]} x {tx.shape[0]}" if tx is not None else "") + f"): triangle 10215's three rows lie at " + ", ".join(f"({a_:.5f}, {b_:.5f})" for a_, b_ in uv) + f"; area {ar2(U, 10215):.3e}"
    if tx is not None:
        h_, w_ = tx.shape[:2]; cols = [tx[min(int(b_ % 1 * h_), h_ - 1), min(int(a_ % 1 * w_), w_ - 1)] for a_, b_ in uv]; x_, y_ = min(int(uv[0][0] % 1 * w_), w_ - 1), min(int(uv[0][1] % 1 * h_), h_ - 1); blk = tx[max(y_ - 4, 0):y_ + 5, max(x_ - 4, 0):x_ + 5].reshape(-1, 3)
        s_ += "; the texture there " + ", ".join(rgb(c_) for c_ in cols) + f"; the 9 x 9 texels round the first: least {rgb(blk.min(0))}, greatest {rgb(blk.max(0))}"
    print(s_)
print("pale2.py: done")

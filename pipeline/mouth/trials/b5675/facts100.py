#!/usr/bin/env python3
"""facts100.py: the read by files for road 2 of RESULT_pale.md (the lining's own pale px at the laugh). Words written 10:43 PM MT, Dec 9 (the clock's print),
before the run. By files and the stills in hand; no build, no draw, no bar. The base read is the scratch film file VT99f (sha256 8d1974f4...), its own lay
and its own stills on the base tree (v99B_f13), since VT99f holds the lead's two ordered changes and all four of its stills are in hand.
1. VT99f at the laugh's peak, close: rule (P3)'s pale px; the stick's run (the px that touch the greatest group within 30 of 255 a channel of its mean);
   each pale group that does not touch the run: px, box, the still's mean, flat luminance over its surround, the light's share over its surround.
   A group is called PAINT here if its flat luminance is 1.5 times its surround's or more (the rule's own 1.5), else LIGHT.
2. For each PAINT group: its triangles and rows, the rows' stored colours in VT99f, and which rows stand over the back wall's range's greatest
   [31, 8, 7] in any channel (BARS_f99.md's range, least [20, 5, 4]). For each such row: its place at rest, whether it is one of the file's last rows
   (the lip loop's copies, by the file's own mouthInside.loopPoints), and the parts of all triangles that hold it.
3. The forecast (fore99.py's way: the still's linear light times new flat colour over old flat colour, cell by cell): the rows of line 2 brought to the
   range's nearest edge; then (P3) with the stick's run left out, at the laugh and at the widest speech; px that move by over 2 of 255 in each.
   The forecast leaves out the page's grade, as fore99.py's did; fore99.py forecast 7 px at the widest speech and the draw read 7."""
import sys, os, json, struct, math, numpy as np
from PIL import Image
from scipy import ndimage as ndi
D = os.path.dirname(os.path.abspath(__file__)); src = open(f"{D}/pale_laugh.py").read(); keep = sys.argv; exec(src[:src.index("def read(")]); sys.argv = keep
NEW = "/dev/shm/mi/vt99/VT99f/vince-head.film.glb"; FILES["film"] = NEW; lo = np.array([20, 5, 4.0]); hi = np.array([31, 8, 7.0])
def srgb(l): l = np.clip(l, 0, 1); return 255.0 * np.where(l <= 0.0031308, l * 12.92, 1.055 * l ** (1 / 2.4) - 0.055)
def lay(pose):
    a = Lay("film", pose); a.F = np.asarray(Image.open(f"{LIT}/v99B_f13/vince_film_cam_{'laugh' if pose == 'laugh' else 'aaWidest'}.png").convert("RGB")).astype(float)[box[1]:box[3] + 1, box[0]:box[2] + 1]; a.L = a.F @ WL; return a
def stick(a, mark):  # the stick's run inside the lay's box: grown from the greatest pale group if that group's mean is the stick's colour; else none
    lab, n = ndi.label(mark, structure=E8)
    if n == 0: return np.zeros(mark.shape, bool), None
    sz = np.bincount(lab.ravel())[1:]; G = lab == 1 + int(sz.argmax()); mean = a.F[G].mean(0); l2, _ = ndi.label((np.abs(a.F - mean).max(2) <= 30) | G, structure=E8); ids = np.unique(l2[G]); return np.isin(l2, ids[ids > 0]), G
b = open(NEW, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); hm = [x for x in j["meshes"] if x.get("name") == "head"][0]; loop = hm.get("extras", {}).get("mouthInside", {}).get("loopPoints")
a = lay("laugh"); T = a.T; NR = len(a.C); mark = p3mark(a.sh, a.L); run, G = stick(a, mark); rd = ndi.binary_dilation(run, structure=E8); FL = flat(a); LS = lin(a.F) / np.maximum(FL / 255.0, 1e-6); linm = a.sh[:, :, 6] == 16
ys, xs = np.where(run); print(f"facts100.py: VT99f, the laugh's peak, close: pale px {int(mark.sum())}; the greatest group {int(G.sum())} px, mean {rgb(a.F[G].mean(0))}; its run {int(run.sum())} px, x {xs.min() + x0}..{xs.max() + x0}, y {ys.min() + y0}..{ys.max() + y0} (the stick: left out below); the file's rows {NR}, loopPoints {loop}")
lab, ng = ndi.label(mark & ~rd, structure=E8); sz = np.bincount(lab.ravel())[1:]; paint = np.zeros(mark.shape, bool); print(f"1. pale px that do not touch the run: {int((mark & ~rd).sum())} in {ng} groups; the greatest {int(sz.max())} px")
for k in np.argsort(-sz) + 1:
    m = lab == k; sur = ndi.binary_dilation(m, structure=E8, iterations=20) & linm & ~mark; rf = np.median(FL[m] @ WL) / np.median(FL[sur] @ WL); rs = np.median(LS[m] @ WL) / np.median(LS[sur] @ WL); isp = rf >= 1.5
    if isp: paint |= m
    if m.sum() >= 3: print(f"   {int(m.sum())} px at {where(m)}: the still's mean {rgb(a.F[m].mean(0))}; flat {rf:.2f} times its surround; the light's share {rs:.2f} times: {'PAINT' if isp else 'LIGHT'}")
print(f"   in all: PAINT {int(paint.sum())} px, LIGHT {int((mark & ~rd & ~paint).sum())} px")
Pc = np.repeat(np.repeat(paint, S, 0), S, 1); tr, cnt = np.unique(a.tid[Pc], return_counts=True); rows = np.unique(T[tr]); over = [int(i) for i in rows if (a.C[i] > hi + 0.5).any()]
print(f"2. the PAINT groups lie on {len(tr)} triangles ({', '.join(f'{t}: {c / 16:.1f} px' for t, c in sorted(zip(tr, cnt), key=lambda q: -q[1]))}), all {', '.join(sorted(set(KN[a.kind[t]] for t in tr)))}; their rows {len(rows)}; rows over the range's greatest [31, 8, 7]: {len(over)}")
for i in rows:
    hold = np.where((T == i).any(1))[0]; ks = {}
    for t in hold: ks[KN[a.kind[t]]] = ks.get(KN[a.kind[t]], 0) + 1
    print(f"   row {i}: stored {rgb(a.C[i])}{' OVER' if i in over else ' inside'}; at rest " + ", ".join(f"{q:.1f}" for q in a.R[i]) + f" mm; {'a lip loop copy' if loop and i >= NR - loop else 'the hollow own row'}; held by {len(hold)} triangles {ks}")
print(f"   the rows to bring to the range's nearest edge: {over}; after: " + "; ".join(f"{i} {rgb(a.C[i])} -> {rgb(np.clip(a.C[i], lo, hi))}" for i in over))
def forecast(a, rows):
    C2 = a.C.copy(); C2[rows] = np.clip(a.C[rows], lo, hi); Hb, Wb = a.K.shape; hold = np.where(np.isin(a.T, rows).any(1))[0]; cy, cx = np.where(np.isin(a.tid, hold)); R = np.ones((Hb, Wb, 3))
    if len(cy):
        t = a.tid[cy, cx]; A, B, C = a.T[t].T; px = cx + 0.5; py = cy + 0.5; X, Y = a.X, a.Y; den = (Y[B] - Y[C]) * (X[A] - X[C]) + (X[C] - X[B]) * (Y[A] - Y[C]); la = ((Y[B] - Y[C]) * (px - X[C]) + (X[C] - X[B]) * (py - Y[C])) / den; lb = ((Y[C] - Y[A]) * (px - X[C]) + (X[A] - X[C]) * (py - Y[C])) / den; lc = 1 - la - lb
        w = np.stack([la / a.Z[A], lb / a.Z[B], lc / a.Z[C]], 1); w /= w.sum(1, keepdims=True); old = (w[:, :, None] * np.stack([a.C[A], a.C[B], a.C[C]], 1)).sum(1); new = (w[:, :, None] * np.stack([C2[A], C2[B], C2[C]], 1)).sum(1); R[cy, cx] = new / np.maximum(old, 1e-6)
    return srgb(lin(a.F) * R.reshape(Hb // S, S, Wb // S, S, 3).mean((1, 3))), len(hold), int(len(cy))
def p3out(a, F, rd):
    m = p3mark(a.sh, F @ WL) & ~rd; lab, n = ndi.label(m, structure=E8); sz = np.bincount(lab.ravel())[1:] if n else np.array([0]); return int(m.sum()), n, int(sz.max()), (where(lab == 1 + int(sz.argmax())) if n else "none")
print("3. the forecast, the rows of line 2 brought to the range's nearest edge:")
for pose, nm in (("laugh", "the laugh's peak"), ("wide", "the widest speech")):
    q = a if pose == "laugh" else lay("wide"); mk = p3mark(q.sh, q.L); r_, g_ = stick(q, mk) if pose == "laugh" else (np.zeros(mk.shape, bool), None); r_ = ndi.binary_dilation(r_, structure=E8) if pose == "laugh" else r_
    F2, nh, nc = forecast(q, over); d = np.abs(F2 - q.F).max(2) > 2; b0 = p3out(q, q.F, r_); b1 = p3out(q, F2, r_)
    print(f"   {nm}, close: triangles that hold a row {nh}, their cells seen {nc} ({nc / 16:.1f} px); px that move by over 2 of 255: {int(d.sum())}" + (f" at {where(d)}" if d.any() else "") + f"; (P3), the stick's run left out: VT99f as drawn {b0[0]} pale px in {b0[1]} groups, the greatest {b0[2]} px at {b0[3]}; the forecast {b1[0]} pale px in {b1[1]} groups, the greatest {b1[2]} px at {b1[3]}")

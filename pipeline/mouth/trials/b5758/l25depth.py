#!/usr/bin/env python3
"""l25depth.py (b5758/WORDS_l25.md, pushed before this tool): the carried rough ad91a0d7 at the laugh's peak close (13.3 degrees): the px of the lower teeth
apart from the row: what lies behind their cells part by part, what the lay reads between them and the row, what the base's still k5_c13 shows there, and
the same count from the seat. r6depth.py turned to the laugh's pose, with items 2 to 5 of the words. No draw, no build, no bar; no file changed."""
import sys, os, math, hashlib, numpy as np
from scipy import ndimage as ndi
from PIL import Image
HERE_L25 = os.path.dirname(os.path.abspath(__file__)); P2 = f"{HERE_L25}/../b5700"; src = open(f"{P2}/pale2.py").read().replace('os.path.dirname(os.path.abspath(__file__))', repr(P2)); exec(src[:src.index("STILLS = (")])
CR_L25 = "/dev/shm/mi/vt95/ctl/vince-head.rough.glb"; assert hashlib.sha256(open(CR_L25, "rb").read()).hexdigest().startswith("ad91a0d7e99d875f"), "not the carried rough"; S = 4; CE = np.array([((i + 0.5) / S, (j + 0.5) / S) for j in range(S) for i in range(S)]); E8 = np.ones((3, 3), bool)
def pose(p):
    n = {}; sys.argv = ["bar4s.py", "x", CR_L25, f"{VH}/page_weights.{'laugh' if p == 'laugh' else 'rest'}.rough.placed.json", f"{LIT}/shares_cull/{p}.rough.fitted.npz"] + (["asthestill"] if p == "laugh" else []); exec(HEAD, n); return n
def rgb(a): return "[" + ", ".join(f"{x:.0f}" for x in a) + "]"
def parts(Kc): return ", ".join(f"{(KN[q] if q >= 0 else 'nothing')} {int((Kc == q).sum())}" for q in range(-1, 8) if (Kc == q).any()) or "none"
print("l25depth.py (b5758/WORDS_l25.md): the carried rough ad91a0d7, the laugh's peak; close 13.3 degrees at 16 cells a px; no bar")
n = pose("laugh"); assert CR_L25.endswith("ctl/vince-head.rough.glb"); T, kind, Z, v, r, u = n["T"], n["kind"], n["Z"], n["v"], n["r"], n["u"]; t = math.tan(math.radians(13.3 / 2)); X = (v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280; Y = (1 - v @ u / Z / t) / 2 * 720; TA, KA = T, kind
x0, y0, x1, y1 = 300, 330, 980, 719; W, H = x1 - x0 + 1, y1 - y0 + 1; tid, zf = lay(X, Y, x0, y0, W, H, CE); K = np.where(tid >= 0, KA[np.where(tid >= 0, tid, 0)], -1); low = (K == 3).any(0); lab, ng = ndi.label(low, structure=E8); sz = np.bincount(lab.ravel())[1:]
main = lab == (1 + int(sz.argmax())); stray = low & ~main; ys, xs = np.where(stray); cm = (K == 3) & stray[None]
print(f"1. px with a cell of the lower teeth {int(low.sum())} in {ng} groups; the row {int(main.sum())} px; px apart from the row {int(stray.sum())} at x {xs.min() + x0}..{xs.max() + x0}, y {ys.min() + y0}..{ys.max() + y0}; their cells of the lower teeth {int(cm.sum())} ({cm.sum() / 16:.1f} px in area) of {16 * int(stray.sum())}; the other cells of those px: {parts(K[:, stray][K[:, stray] != 3])}")
tr, cnt = np.unique(tid[cm], return_counts=True); print("   the teeth's triangles there: " + ", ".join(f"{a} ({b} cells, rows {TA[a].tolist()})" for a, b in zip(tr, cnt)) + f"; px of the 25 with 8 or more of 16 cells of the lower teeth: {int(((K == 3).sum(0) >= 8)[stray].sum())}; with all 16: {int(((K == 3).sum(0) == 16)[stray].sum())}")
print("   row by row of the still (x of the px apart from the row): " + "; ".join(f"y {y + y0}: x {xs[ys == y].min() + x0}..{xs[ys == y].max() + x0} ({int((ys == y).sum())})" for y in np.unique(ys)))
print("2. behind those cells, part by part, along the eye's ray:")
for q in (0, 1, 2, 4, 5, 6):
    T = TA[KA == q]; ids = np.where(KA == q)[0]; tq, zq = lay(X, Y, x0, y0, W, H, CE); T = TA; has = cm & (tq >= 0)
    if not has.any(): print(f"   {KN[q]}: behind none of the {int(cm.sum())} cells"); continue
    gap = (zq - zf)[has] * 1000; trq = np.unique(ids[tq[has]]); print(f"   {KN[q]}: behind {int(has.sum())} of the {int(cm.sum())} cells; how far behind: least {gap.min():.2f}, middle {np.median(gap):.2f}, greatest {gap.max():.2f} mm; within 0.5 mm {int((gap <= 0.5).sum())}, within 1 mm {int((gap <= 1).sum())}, within 2 mm {int((gap <= 2).sum())}; its triangles there {len(trq)}: {trq.tolist()[:12]}, their rows {np.unique(TA[trq]).tolist()[:24]}")
dS = ndi.distance_transform_edt(~stray); dM = ndi.distance_transform_edt(~main); d = float(dM[stray].min()); near = (dS <= 3) & ~stray; btw = ~low & (dS <= d + 1) & (dM <= d + 1); by, bxx = np.where(btw)
print(f"3. the least distance from the 25 px to the row: {d:.2f} px; px within 3 px of the 25 and not of them: {int(near.sum())}, of them px of the row {int((near & main).sum())}; cells of those px by part: {parts(K[:, near])}")
print(f"   px with no cell of the lower teeth that lie within {d + 1:.2f} px of both the 25 and the row (between them): {int(btw.sum())}" + (f" at x {bxx.min() + x0}..{bxx.max() + x0}, y {by.min() + y0}..{by.max() + y0}; their cells by part: {parts(K[:, btw])}" if btw.any() else ""))
if btw.any():
    c = K[:, btw]; q = int(np.bincount(c[c >= 0]).argmax()); tb, cb = np.unique(tid[:, btw][K[:, btw] == q], return_counts=True); print(f"   the most of those cells are {KN[q]}: its triangles there " + ", ".join(f"{a} ({b} cells)" for a, b in zip(tb, cb)) + f"; how far that part lies BEFORE the lower teeth's nearest triangle on those cells: ", end="")
    T = TA[KA == 3]; t3, z3 = lay(X, Y, x0, y0, W, H, CE); T = TA; m3 = np.zeros(K.shape, bool); m3[:, btw] = (K[:, btw] == q) & (t3[:, btw] >= 0); g = (z3 - zf)[m3] * 1000; print((f"lower teeth lie behind {int(m3.sum())} of those cells, by least {g.min():.2f}, middle {np.median(g):.2f}, greatest {g.max():.2f} mm" if m3.any() else "no lower teeth behind any of those cells (front-facing)"))
F = np.asarray(Image.open(f"{LIT}/k5_c13/vince_rough_cam_laugh.png").convert("RGB")).astype(float)[y0:y1 + 1, x0:x1 + 1]; WL = np.array([0.2126, 0.7152, 0.0722]); full = main & ((K == 3).sum(0) == 16)
print(f"4. the base's still k5_c13 (sha256 {hashlib.sha256(open(f'{LIT}/k5_c13/vince_rough_cam_laugh.png', 'rb').read()).hexdigest()[:16]}): the 25 px: mean {rgb(F[stray].mean(0))}, luminance {(F[stray] @ WL).min():.0f}..{(F[stray] @ WL).max():.0f}, middle {np.median(F[stray] @ WL):.0f}; the row's px all of lower teeth ({int(full.sum())} px): mean {rgb(F[full].mean(0))}, luminance middle {np.median(F[full] @ WL):.0f}; the px within 3 px not of the 25 and not of the row ({int((near & ~main).sum())} px): mean {rgb(F[near & ~main].mean(0))}, luminance middle {np.median(F[near & ~main] @ WL):.0f}" + (f"; the px between ({int(btw.sum())}): mean {rgb(F[btw].mean(0))}" if btw.any() else ""))
for y in np.unique(ys): print(f"   y {y + y0}: " + " ".join(f"{x + x0}:{rgb(F[y, x])}{'*' if stray[y, x] else ('r' if main[y, x] else '')}" for x in range(xs.min() - 2, xs.max() + 3)))
print("   (* a px of the 25; r a px of the row)")
print("5. from the seat (70 degrees, 64 cells a px, bar4s.py's own draw in the shares' box):")
for p, nm in (("laugh", "the laugh's peak"), ("wide", "the widest speech")):
    ns = n if p == "laugh" else pose(p); bx = [int(q) for q in np.load(f"{LIT}/shares_cull/{p}.rough.fitted.npz")["box"]]; K8 = ns["draw"](70, 8, bx)[0]; s3 = (K8 == 3).reshape(K8.shape[0] // 8, 8, K8.shape[1] // 8, 8).sum((1, 3)); l8 = s3 >= 1; lb, n8 = ndi.label(l8, structure=E8); z8 = np.bincount(lb.ravel())[1:]
    st8 = l8 & (lb != 1 + int(z8.argmax())) if n8 else l8; sy, sx = np.where(st8)
    print(f"   {nm}: the box x {bx[0]}..{bx[2]}, y {bx[1]}..{bx[3]}; px with a cell of the lower teeth {int(l8.sum())} in {n8} groups; the row {int(z8.max()) if n8 else 0} px; px apart from the row {int(st8.sum())}" + (": " + ", ".join(f"({x + bx[0]}, {y + bx[1]}) {int(s3[y, x])} of 64" for y, x in zip(sy, sx)) if st8.any() else "") + f"; of them by half or more {int((st8 & (s3 >= 32)).sum())}")
print("l25depth.py: done")

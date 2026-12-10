#!/usr/bin/env python3
"""rough7.py (WORDS_rough7.md, pushed before this tool): B5675 (3)(b): rule (P3s)'s 7 pale px on rough at the laugh's peak from the seat: part, triangles,
lit against flat against the light's share, and the stick's check on the close still; short, the tongue's px at the widest speech. No draw, no build, no bar."""
import sys, os, math, numpy as np
from PIL import Image
from scipy import ndimage as ndi
D = os.path.dirname(os.path.abspath(__file__)); src = open(f"{D}/../b5632/cause12.py").read(); exec(src[:src.index('print("cause12.py')])
WL = np.array([0.2126, 0.7152, 0.0722]); S8 = 8; STICK = np.array([171.0, 126.0, 94.0]); KZ = math.tan(math.radians(13.3 / 2)) / math.tan(math.radians(35.0))
def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
class Seat:  # bar4s.py's own lay from the seat, 8 x 8 cells a px, in the shares' box
    def __init__(s, tier, pose):
        npz = f"{LIT}/shares_cull/{pose}.{tier}.fitted.npz"; s.box = [int(q) for q in np.load(npz)["box"]]; ns = {}; bx = s.box
        sys.argv = ["bar4s.py", "x", FILES[tier], f"{VH}/page_weights.{'laugh' if pose == 'laugh' else 'rest'}.{tier}.placed.json", npz] + (["asthestill"] if pose == "laugh" else [])
        exec(HEAD, ns); s.K, s.tid = ns["draw"](70, S8, bx)[:2]; s.T, s.kind, s.R, s.Z = ns["T"], ns["kind"], ns["R"], ns["Z"]; v, r, u = ns["v"], ns["r"], ns["u"]; t = math.tan(math.radians(35.0))
        s.X = (v @ r / s.Z / (t * 1280 / 720) + 1) / 2 * 1280 * S8 - bx[0] * S8; s.Y = (1 - v @ u / s.Z / t) / 2 * 720 * S8 - bx[1] * S8; s.C, s.ctype = colours(FILES[tier])
        s.F = np.asarray(Image.open(f"{LIT}/lmB_{tier[0]}70/vince_{tier}_cam_{'laugh' if pose == 'laugh' else 'aaWidest'}.png").convert("RGB")).astype(float)[bx[1]:bx[3] + 1, bx[0]:bx[2] + 1]; s.L = s.F @ WL
        s.sh = np.stack([(s.K == k).reshape(s.K.shape[0] // S8, S8, s.K.shape[1] // S8, S8).sum((1, 3)) for k in range(8)], 2)
def flatS(a, Sq):  # the stored colours laid over the nearest triangle of each cell (perspective-true), then the mean of a px's cells
    Hb, Wb = a.K.shape; out = np.zeros((Hb, Wb, 3)); cy, cx = np.where(a.tid >= 0); t = a.tid[cy, cx]; A, B, C = a.T[t].T; px = cx + 0.5; py = cy + 0.5; X, Y = a.X, a.Y
    den = (Y[B] - Y[C]) * (X[A] - X[C]) + (X[C] - X[B]) * (Y[A] - Y[C]); la = ((Y[B] - Y[C]) * (px - X[C]) + (X[C] - X[B]) * (py - Y[C])) / den; lb = ((Y[C] - Y[A]) * (px - X[C]) + (X[A] - X[C]) * (py - Y[C])) / den; lc = 1 - la - lb
    w = np.stack([la / a.Z[A], lb / a.Z[B], lc / a.Z[C]], 1); w /= w.sum(1, keepdims=True); out[cy, cx] = (w[:, :, None] * np.stack([a.C[A], a.C[B], a.C[C]], 1)).sum(1)
    return out.reshape(Hb // Sq, Sq, Wb // Sq, Sq, 3).mean((1, 3))
def p3s(a):  # finds12s.py's rule, word for word, giving the mark, the middle beside each px and the count not judged
    linm = a.sh[:, :, 6] == S8 * S8; mark = np.zeros(linm.shape, bool); ref = np.zeros(linm.shape); H, Wd = linm.shape; nj = 0
    for y, x in zip(*np.where(linm)):
        y1, y2, x1, x2 = max(y - 3, 0), min(y + 4, H), max(x - 3, 0), min(x + 4, Wd); m = linm[y1:y2, x1:x2]
        if m.sum() < 5: nj += 1; continue
        ref[y, x] = np.median(a.L[y1:y2, x1:x2][m]); mark[y, x] = a.L[y, x] >= 1.5 * ref[y, x] and a.L[y, x] - ref[y, x] >= 6
    return linm, mark, ref, nj
print("rough7.py (WORDS_rough7.md): rough VT95r 27ea6640; stills of the base tree b581e6db, seat lmB_r70 and close lmB_r13; stored colours in 255ths; no bar")
print("==== (A) THE LAUGH'S PEAK FROM THE SEAT (70 degrees): rule (P3s)'s pale px")
a = Seat("rough", "laugh"); bx = a.box; linm, mark, ref, nj = p3s(a); FL = flatS(a, S8); LS = lin(a.F) / np.maximum(FL / 255.0, 1e-6); ys, xs = np.where(mark)
print(f"1. the box x {bx[0]}..{bx[2]}, y {bx[1]}..{bx[3]}; all-lining px {int(linm.sum())}, not judged {nj}; pale px {int(mark.sum())}" + (f" at x {xs.min() + bx[0]}..{xs.max() + bx[0]}, y {ys.min() + bx[1]}..{ys.max() + bx[1]}" if mark.any() else "") + f"; the greatest times {max((a.L[y, x] / ref[y, x] for y, x in zip(ys, xs)), default=0):.2f}")
c = Lay("rough", "laugh"); cm = p3mark(c.sh, c.L); lab, n = ndi.label(cm, structure=E8); run = np.zeros(cm.shape, bool); G = None
if n:
    sz = np.bincount(lab.ravel())[1:]; G = lab == 1 + int(sz.argmax()); mean = c.F[G].mean(0)
    if np.abs(mean - STICK).max() <= 30: l2, _ = ndi.label((np.abs(c.F - mean).max(2) <= 30) | G, structure=E8); ids = np.unique(l2[G]); run = np.isin(l2, ids[ids > 0])
    ry, rx = np.where(run) if run.any() else (np.array([0]), np.array([0]))
    print(f"   the close still (13.3 degrees): pale px by (P3) {int(cm.sum())} in {n} groups; the greatest {int(G.sum())} px at {where(G)}, mean {rgb(mean)} (off the film's stick colour {rgb(STICK)} by {np.abs(mean - STICK).max():.0f} at most a channel): " + (f"the stick's run {int(run.sum())} px, x {rx.min() + x0}..{rx.max() + x0}, y {ry.min() + y0}..{ry.max() + y0}, {int(np.hypot(rx.max() - rx.min(), ry.max() - ry.min()))} px corner to corner" if run.any() else "NOT the stick's colour by the rule: no run"))
print("2. each px:")
alltr = []
for y, x in zip(ys, xs):
    cy, cx = slice(y * S8, y * S8 + S8), slice(x * S8, x * S8 + S8); tr, cnt = np.unique(a.tid[cy, cx], return_counts=True); alltr += tr.tolist(); sx, sy = x + bx[0], y + bx[1]
    xa, xb = 640 + (sx - 640) / KZ, 640 + (sx + 1 - 640) / KZ; ya, yb = 360 + (sy - 360) / KZ, 360 + (sy + 1 - 360) / KZ; qx = [q for q in range(int(xa) - 1, int(xb) + 2) if xa <= q + 0.5 < xb]; qy = [q for q in range(int(ya) - 1, int(yb) + 2) if ya <= q + 0.5 < yb]
    blk = (slice(qy[0] - y0, qy[-1] - y0 + 1), slice(qx[0] - x0, qx[-1] - x0 + 1)); nb = len(qx) * len(qy)
    print(f"   px ({sx}, {sy}): luminance {a.L[y, x]:.1f}, the middle beside {ref[y, x]:.1f}, {a.L[y, x] / ref[y, x]:.2f} times; lit {rgb(a.F[y, x])}; flat {rgb(FL[y, x])}; the light's share a channel " + ", ".join(f"{q:.2f}" for q in LS[y, x]) + "; cells: " + ", ".join(f"{KN[k]} {int(a.sh[y, x, k])}" for k in range(8) if a.sh[y, x, k]) +
          "; triangles " + ", ".join(f"{t} ({KN[a.kind[t]]}, {n_} cells, rows {a.T[t].tolist()}, stored {'; '.join(rgb(a.C[i]) for i in a.T[t])})" for t, n_ in zip(tr, cnt)))
    print(f"      the same place at close: x {qx[0]}..{qx[-1]}, y {qy[0]}..{qy[-1]} ({nb} px): mean {rgb(c.F[blk].reshape(-1, 3).mean(0))}, luminance {c.L[blk].min():.0f}..{c.L[blk].max():.0f}; in the stick's run {int(run[blk].sum())}; pale by (P3) at close {int(cm[blk].sum())}; all-lining by the close lay {int((c.sh[blk][:, :, 6] == 16).sum())}")
if mark.any():
    sur = ndi.binary_dilation(mark, structure=E8, iterations=3) & linm & ~mark
    for nm, m in (("the pale px", mark), (f"the surround (all-lining px within 3 px, not pale: {int(sur.sum())} px)", sur)):
        print(f"3. {nm}: (lit) mean {rgb(a.F[m].mean(0))}, luminance {a.L[m].min():.1f}..{a.L[m].max():.1f}, middle {np.median(a.L[m]):.1f}; (flat) mean {rgb(FL[m].mean(0))}, luminance middle {np.median(FL[m] @ WL):.1f}; (the light's share) middle a channel " + ", ".join(f"{q:.2f}" for q in np.median(LS[m], 0)))
    print(f"   pale over surround: lit luminance {np.median(a.L[mark]) / np.median(a.L[sur]):.2f} times; flat luminance {np.median(FL[mark] @ WL) / np.median(FL[sur] @ WL):.2f} times; the light's share {np.median(LS[mark] @ WL) / np.median(LS[sur] @ WL):.2f} times")
    u_ = sorted(set(alltr)); print(f"   triangles under the pale px together: {len(u_)}: {u_}; rows {sorted(set(a.T[u_].ravel().tolist()))}")
    my, mx = np.where(run); sxr = np.unique(np.stack([np.floor(640 + (mx + x0 + 0.5 - 640) * KZ).astype(int), np.floor(360 + (my + y0 + 0.5 - 360) * KZ).astype(int)], 1), axis=0) if run.any() else np.zeros((0, 2), int)
    on = sum(1 for y, x in zip(ys, xs) if ((sxr[:, 0] == x + bx[0]) & (sxr[:, 1] == y + bx[1])).any()); print(f"4. the stick's run of the close still, laid on the seat's px: {len(sxr)} px" + (f", x {sxr[:, 0].min()}..{sxr[:, 0].max()}, y {sxr[:, 1].min()}..{sxr[:, 1].max()}" if len(sxr) else "") + f"; of the {int(mark.sum())} pale px, on it {on}")
print("   the lamp out: no still with the lamp out is in hand; none drawn: UNKNOWN by this read")
print("==== (B) THE WIDEST SPEECH FROM THE SEAT: the tongue's px at x 638..644, y 390..397")
b = Seat("rough", "wide"); bb = b.box; FLb = flatS(b, S8); tong = b.sh[:, :, 5] == S8 * S8; num = (b.F.max(2) - b.F.min(2)) / np.maximum(b.F.max(2), 1e-9)
print(f"the box x {bb[0]}..{bb[2]}, y {bb[1]}..{bb[3]}; all-tongue px {int(tong.sum())}: middle colour {rgb(np.median(b.F[tong], 0))}; with (greatest less least channel) over greatest under 0.25: {int((tong & (num < 0.25)).sum())}")
for sy in range(390, 398):
    for sx in range(638, 645):
        y, x = sy - bb[1], sx - bb[0]
        if not tong[y, x]: continue
        tr, cnt = np.unique(b.tid[y * S8:y * S8 + S8, x * S8:x * S8 + S8], return_counts=True); rows = sorted(set(b.T[tr].ravel().tolist()))
        if num[y, x] < 0.25 or b.L[y, x] >= 125: print(f"   px ({sx}, {sy}): lit {rgb(b.F[y, x])}, luminance {b.L[y, x]:.1f}, the number {num[y, x]:.2f}; flat {rgb(FLb[y, x])}; rows {rows}, stored " + "; ".join(rgb(b.C[i]) for i in rows))
m = np.zeros(tong.shape, bool); m[390 - bb[1]:398 - bb[1], 638 - bb[0]:645 - bb[0]] = True; m &= tong
print(f"all-tongue px of that box {int(m.sum())}: lit middle {rgb(np.median(b.F[m], 0))}, flat middle {rgb(np.median(FLb[m], 0))}; the rest of the tongue ({int((tong & ~m).sum())} px): lit middle {rgb(np.median(b.F[tong & ~m], 0))}, flat middle {rgb(np.median(FLb[tong & ~m], 0))}; printed above: the px of the box with the number under 0.25 or luminance 125 or more")
# ADDED after the first run (rough7.first.out), one addition, pushed before the rerun; nothing above is changed. Why: (i) line 1's run on rough reads 23003 px: the
# rough group's mean [188, 148, 119] is within 30 of the showing skin's colour, so the run leaks into the skin and line 4's "on it" proves little; the stick is laid
# here by the FILM close still's run instead (the same room, eye and aim; the stick is no part of either head's file). (ii) px (654, 362) is off any run and dark at close.
print("==== (A) 5. ADDED: the stick by the film's close still, and px (654, 362)'s neighbours")
f = Lay("film", "laugh"); fm = p3mark(f.sh, f.L); lab, n = ndi.label(fm, structure=E8); sz = np.bincount(lab.ravel())[1:]; Gf = lab == 1 + int(sz.argmax()); meanf = f.F[Gf].mean(0); l2, _ = ndi.label((np.abs(f.F - meanf).max(2) <= 30) | Gf, structure=E8); ids = np.unique(l2[Gf]); runf = np.isin(l2, ids[ids > 0]); ry, rx = np.where(runf)
d = np.abs(c.F - f.F).max(2); print(f"   the film close still's stick: the greatest pale group {int(Gf.sum())} px, mean {rgb(meanf)}; its run {int(runf.sum())} px, x {rx.min() + x0}..{rx.max() + x0}, y {ry.min() + y0}..{ry.max() + y0}; the ROUGH close still on those px: mean {rgb(c.F[runf].mean(0))} (film {rgb(f.F[runf].mean(0))}); px of the run within 30 levels of the film's still {int((d[runf] <= 30).sum())}; of rough's close group's {int(G.sum())} px, on the film's run {int((G & runf).sum())}, within 2 px of it {int((G & ndi.binary_dilation(runf, structure=E8, iterations=2)).sum())}")
sxf = np.unique(np.stack([np.floor(640 + (rx + x0 + 0.5 - 640) * KZ).astype(int), np.floor(360 + (ry + y0 + 0.5 - 360) * KZ).astype(int)], 1), axis=0)
print(f"   the film's run laid on the seat's px: {len(sxf)} px, x {sxf[:, 0].min()}..{sxf[:, 0].max()}, y {sxf[:, 1].min()}..{sxf[:, 1].max()}; of the 7 pale px on it: " + ", ".join(f"({x + bx[0]}, {y + bx[1]}) {'yes' if ((sxf[:, 0] == x + bx[0]) & (sxf[:, 1] == y + bx[1])).any() else 'no'}" for y, x in zip(ys, xs)))
own = {k: np.median(a.F[a.sh[:, :, k] == S8 * S8], 0) for k in range(7) if (a.sh[:, :, k] == S8 * S8).sum() >= 5}; print("   the seat's parts' own px, middle colour: " + "; ".join(f"{KN[k]} {rgb(q)}" for k, q in own.items()))
for sy in range(360, 365):
    print("   y " + str(sy) + ": " + " | ".join(f"x {sx}: {rgb(a.F[sy - bx[1], sx - bx[0]])} " + ",".join(f"{KN[k][:9]} {int(a.sh[sy - bx[1], sx - bx[0], k])}" for k in range(8) if a.sh[sy - bx[1], sx - bx[0], k]) for sx in range(652, 657)))
p = a.F[362 - bx[1], 654 - bx[0]]; base = own[6]
for k, q in own.items():
    if k == 6: continue
    fr = (p - base) / np.where(np.abs(q - base) < 1, np.nan, q - base); print(f"   px (654, 362) as lining mixed with {KN[k]}: the share a channel " + ", ".join(f"{x:.2f}" for x in fr) + f" (spread {np.nanmax(fr) - np.nanmin(fr):.2f})")
dist = ndi.distance_transform_edt(linm); print(f"   px (654, 362): px to the nearest px that is not all lining by the lay: {dist[362 - bx[1], 654 - bx[0]]:.1f}; the 6 px on the stick: " + ", ".join(f"{dist[y, x]:.1f}" for y, x in zip(ys, xs) if not (x + bx[0] == 654 and y + bx[1] == 362)))

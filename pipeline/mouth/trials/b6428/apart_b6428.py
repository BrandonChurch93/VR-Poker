#!/usr/bin/env python3
"""apart_b6428.py (WORDS_b6428.md beside it, written first; shared memory, by B6428 (4) not on root). By print, no draw.
(2) each px of a part apart from the opening in the drawer's c2, c3, c4: the nearest face's part in each of its 64 cells and how far behind it the
painted part lies. (3) c5's plain still against its painted stills."""
import sys, os, json, math, hashlib, time, numpy as np
from PIL import Image
from scipy import ndimage as ndi
t0 = time.time(); O = "/dev/shm/mi/b6428"; DR = "/dev/shm/mi/b6374/draw"; rec = json.load(open(f"{DR}/print.json")); W = 1080
T0 = "/home/user/workspace/VR-Poker/pipeline/mouth/trials"; src = open(f"{T0}/b5632/cause12.py").read(); exec(src[:src.index('print("cause12.py')])
GLB = f"{DR}/vince_tip.rough.glb"; wts = rec["cells"][0]["weightsAfterThePlain"]; json.dump({"shapes": wts, "world": [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]}, open(f"{O}/pose.json", "w"))
ns = {}; sys.argv = ["bar4s.py", "x", GLB, f"{O}/pose.json", f"{LIT}/shares_cull/laugh.rough.fitted.npz", "asthestill"]; exec(HEAD, ns); P, T, part = ns["P"], ns["T"], ns["part"]
tp = np.where((part[T[:, 0]] == part[T[:, 1]]) & (part[T[:, 1]] == part[T[:, 2]]), part[T[:, 0]], -2); PN = {-2: "seam", -1: "no face", 0: "skin", 1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "lining", 6: "hair", 7: "brow"}
aim = np.array(rec["setup"]["aim"], float); mid = np.array(rec["setup"]["middleOfParts1And2AtRestInTheHeadsFrame"], float); fw = np.array(rec["setup"]["headForward"]["vector"], float); fw /= np.linalg.norm(fw)
print(f"apart_b6428.py | head {GLB} sha256 {hashlib.sha256(open(GLB, 'rb').read()).hexdigest()[:16]}, {len(part):,} rows, {len(T):,} triangles; triangles a part by the drawer's rule: " + ", ".join(f"{PN[k]} {int((tp == k).sum())}" for k in (0, 1, 2, 3, 4, 5, 6, 7, -2)) + f" (the drawer printed painted {rec['setup']['painted']})")
def placed(rho):
    z = fw; y = np.array([0, 1.0, 0]) - z[1] * z; y /= np.linalg.norm(y); x = np.cross(y, z); y = math.cos(rho) * y + math.sin(rho) * x; x = np.cross(y, z); R = np.stack([x, y, z], 1); return P @ R.T + (aim - R @ mid)
def project(Pw, eye, fov):
    f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.tan(math.radians(fov) / 2); v = Pw - eye; Z = v @ f
    return (v @ r / Z / t + 1) / 2 * W, (1 - v @ u / Z / t) / 2 * W, Z
def raster(X, Y, Z, S, box):
    x0, y0, x1, y1 = box; Hb, Wb = (y1 - y0 + 1) * S, (x1 - x0 + 1) * S; X = X * S - x0 * S; Y = Y * S - y0 * S; zf = np.full((Hb, Wb), 1e9); tid = np.full((Hb, Wb), -1, np.int32); zP = np.full((6, Hb, Wb), 1e9); tx = X[T]; ty = Y[T]
    for ti in np.where((tx.max(1) >= 0) & (tx.min(1) <= Wb) & (ty.max(1) >= 0) & (ty.min(1) <= Hb) & (Z[T].min(1) > 0.05))[0]:
        a, b, c = T[ti]; xa = max(int(np.floor(tx[ti].min())), 0); xb = min(int(np.ceil(tx[ti].max())), Wb - 1); ya = max(int(np.floor(ty[ti].min())), 0); yb = min(int(np.ceil(ty[ti].max())), Hb - 1)
        if xa > xb or ya > yb: continue
        den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c])
        if abs(den) < 1e-12 or den >= 0: continue  # one side, as the head's own material (headSide 0)
        px, py = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
        la = ((Y[b] - Y[c]) * (px - X[c]) + (X[c] - X[b]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb
        z = 1.0 / (la / Z[a] + lb / Z[b] + lc / Z[c]); ins = (la >= 0) & (lb >= 0) & (lc >= 0); sl = (slice(ya, yb + 1), slice(xa, xb + 1))
        ok = ins & (z < zf[sl]); zf[sl][ok] = z[ok]; tid[sl][ok] = ti; p = tp[ti]
        if 1 <= p <= 5: ok = ins & (z < zP[p][sl]); zP[p][sl][ok] = z[ok]
    return zf, tid, zP
def cells(a, S): Hb, Wb = a.shape[0] // S, a.shape[1] // S; return a.reshape(Hb, S, Wb, S).transpose(0, 2, 1, 3).reshape(Hb, Wb, S * S)
def rule(a): a = a.astype(int); return (a[..., 1] - a[..., 0] >= 40) & (a[..., 1] - a[..., 2] >= 40)
stills = {}
for c in rec["cells"]:
    pl = np.asarray(Image.open(c["plain"]).convert("RGB")); pm = {}
    for k, v in c["parts"].items():
        pm[int(k)] = (rule(np.asarray(Image.open(v["file"]).convert("RGB"))) & ~rule(pl)) if v.get("file") else np.zeros(pl.shape[:2], bool)
    stills[c["key"]] = (c, pl, pm)
def iou(a, b): return float((a & b).sum() / max((a | b).sum(), 1))
BOX = (470, 505, 610, 585); fitcells = [k for k in stills if not k.startswith("c5")]
def score(rho, S=4):
    s = 0; Pw = placed(rho)
    for k in fitcells:
        c, pl, pm = stills[k]; X, Y, Z = project(Pw, np.array(c["eye"], float), c["fovDegrees"]); zf, tid, zP = raster(X, Y, Z, S, BOX); n1 = (cells(np.where(tid >= 0, tp[np.maximum(tid, 0)], -1), S) == 1).sum(2) >= S * S // 2
        s += iou(n1, pm[1][BOX[1]:BOX[3] + 1, BOX[0]:BOX[2] + 1])
    return s / len(fitcells)
sc = [(score(math.radians(d)), d) for d in np.arange(-5, 5.01, 0.25)]; best = max(sc); rho = math.radians(best[1])
print(f"==== the one number fit: the head's lean about its forward: {best[1]:+.2f} degrees (mean overlap of the upper teeth over c1 to c4 at 4 x 4 cells: {best[0]:.3f}; at 0 degrees {dict((d, s) for s, d in sc)[0.0]:.3f}; at the ends {sc[0][0]:.3f} and {sc[-1][0]:.3f})")
Pw = placed(rho); red = 0; l2 = True
for key in ("c2_seat_r20", "c3_seat_l20", "c4_draws_seat"):
    c, pl, pm = stills[key]; eye = np.array(c["eye"], float); X, Y, Z = project(Pw, eye, c["fovDegrees"]); zf, tid, zP = raster(X, Y, Z, 8, BOX); near = cells(np.where(tid >= 0, tp[np.maximum(tid, 0)], -1), 8); zfc = cells(zf, 8); x0, y0 = BOX[0], BOX[1]
    ov = {p: iou((near == p).sum(2) >= 32, pm[p][BOX[1]:BOX[3] + 1, BOX[0]:BOX[2] + 1]) for p in (1, 3, 4, 5)}; ok = ov[1] >= 0.80; l2 &= ok
    print(f"==== {key} | eye {c['eye']}, {c['fovDegrees']} degrees | (L2) the lay's upper teeth against the paint's: overlap {ov[1]:.3f} ({'MET' if ok else 'NOT MET'} against 0.80); tongue {ov[3]:.3f}, gums {ov[4]:.3f}, lining {ov[5]:.3f}; px by the lay (32 cells or more) against the paint: " + ", ".join(f"{PN[p]} {int(((near == p).sum(2) >= 32).sum())} / {int(pm[p][BOX[1]:BOX[3] + 1, BOX[0]:BOX[2] + 1].sum())}" for p in (1, 2, 3, 4, 5)))
    anyp = np.zeros(pl.shape[:2], bool)
    for p in pm: anyp |= pm[p]
    lab, n = ndi.label(anyp, structure=np.ones((3, 3))); sz = ndi.sum(anyp, lab, range(1, n + 1)); big = int(np.argmax(sz)) + 1; ap = anyp & (lab != big); ys, xs = np.where(ap); print(f"   px apart from the opening by the read's rule: {int(ap.sum())}")
    far = 0
    for y, x in zip(ys, xs):
        if not (BOX[0] <= x <= BOX[2] and BOX[1] <= y <= BOX[3]): print(f"   ({x}, {y}): outside the lay's box"); continue
        nc = near[y - y0, x - x0]; kinds = ", ".join(f"{PN[int(k)]} {int(n_)}" for k, n_ in sorted(zip(*np.unique(nc, return_counts=True)), key=lambda q: -q[1]))
        for p in [p for p in pm if pm[p][y, x]]:
            zp = cells(zP[p], 8)[y - y0, x - x0]; has = zp < 1e8; nearp = nc == p; hid = has & ~nearp; bh = (zp[hid] - zfc[y - y0, x - x0][hid]) * 1000
            front = ", ".join(f"{PN[int(k)]} {int(n_)}" for k, n_ in zip(*np.unique(nc[hid], return_counts=True))) if hid.any() else ""
            print(f"   ({x}, {y}) {PN[p]}, plain {pl[y, x].tolist()} | nearest face by cell: {kinds} | {PN[p]}'s face: nearest in {int(nearp.sum())} cells; under {int(has.sum())} cells; hidden in {int(hid.sum())}" + (f": behind the nearest face by {bh.min():.2f} mm at the least, {np.median(bh):.2f} in the middle, {bh.max():.2f} at the most; in front of it: {front}" if hid.any() else "") + ("" if has.any() else " : no face of that part under this px by the lay"))
            if has.any() and not nearp.any() and bh.min() > 5: far += 1
    print(f"   px whose painted part lies over 5 mm behind the nearest face in every cell: {far}")
    if ok and far >= 3: red += 1; print("   RED (not forecast)")
print(f"(L2) in each of the three cells: {'MET' if l2 else 'NOT MET'}")
print("==== (3) the close cell c5")
c, pl, pm = stills["c5_draws_close"]; plain = np.asarray(Image.open(c["plain"]).convert("RGB")).astype(int)
print(f"   the plain still {c['plain']}: sha256 {c['plainSha256'][:16]}; {plain.shape[1]} x {plain.shape[0]}; mean colour {rgb(plain.reshape(-1, 3).mean(0))}; px of [0, 0, 0] {int((plain == 0).all(2).sum())}; px under luma 12 {int(((plain @ np.array([0.299, 0.587, 0.114])) < 12).sum())}; distinct colours {len(np.unique(plain.reshape(-1, 3), axis=0))}")
for k, v in c["parts"].items():
    if not v.get("file"): print(f"   part {k}: no file"); continue
    a = np.asarray(Image.open(v["file"]).convert("RGB")).astype(int); d = np.abs(a - plain); print(f"   part {k} ({v['name']}): sha256 {v['sha256'][:16]} ({'the plain still byte for byte' if v['sha256'] == c['plainSha256'] else 'not the plain file'}); px that differ at all {int(d.any(2).sum())}; the greatest difference {int(d.max())}; px that pass the paint's rule {int(rule(a).sum())} (in the plain {int(rule(plain).sum())})")
X, Y, Z = project(Pw, np.array(c["eye"], float), c["fovDegrees"])
for p in (1, 2, 3, 4, 5):
    rws = part == p; print(f"   by the lay, the rows of {PN[p]} in c5's frame of 1080 x 1080: x {X[rws].min():.0f}..{X[rws].max():.0f}, y {Y[rws].min():.0f}..{Y[rws].max():.0f}; metres along the eye's axis {Z[rws].min():.3f}..{Z[rws].max():.3f}")
for key in ("c1_seat", "c4_draws_seat"):
    cc = stills[key][0]; X1, Y1, Z1 = project(Pw, np.array(cc["eye"], float), cc["fovDegrees"]); rws = part == 1; print(f"   for scale, the rows of upper teeth in {key}: x {X1[rws].min():.0f}..{X1[rws].max():.0f}, y {Y1[rws].min():.0f}..{Y1[rws].max():.0f}")
Image.open(c["plain"]).convert("RGB").resize((540, 540), Image.LANCZOS).save(f"{O}/c5_plain_half.png"); print(f"   a look: {O}/c5_plain_half.png (c5's plain still at 0.5 times, Lanczos)")
print(f"the read's time {time.time() - t0:.0f} s; reds not forecast: {red}"); sys.exit(3 if red else 0)

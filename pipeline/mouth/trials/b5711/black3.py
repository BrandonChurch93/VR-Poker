#!/usr/bin/env python3
"""black3.py (b5711/WORDS_a.md, pushed before this tool): the lead's B5711 (3)(a): a forecast of the black px of the four rough stills of VT95r at the laugh's
peak from the head's file and the stills in hand: each px's 4 points, each point's triangle's stored colour carried to the px's middle (and, beside, at the
point itself), times the part's light read from the still's whole-part px near it with the grade undone. pale2.py's own lay and carrying (its lines up to its
list of stills, run as they are). No draw, no build, no bar; no file changed."""
import sys, os, math, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); P2 = f"{HERE}/../b5700"; src = open(f"{P2}/pale2.py").read().replace('os.path.dirname(os.path.abspath(__file__))', repr(P2)); exec(src[:src.index("STILLS = (")])
GAIN = np.array([1.13, 0.93, 0.93]); IN = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]]); OUT = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
def fit(x): return (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.4329510) + 0.238081)
def grade(c):  # the linear sum to the still's bytes (sampler.ts's gradeFragment: max(sum, 0), ACES at exposure 1, gain, lift 0, saturation 1, sRGB)
    y = np.clip(np.clip(fit((np.maximum(c, 0) / 0.6) @ IN.T) @ OUT.T, 0, 1) * GAIN, 0, 1); return np.round(255 * np.where(y <= 0.0031308, y * 12.92, 1.055 * y ** (1 / 2.4) - 0.055))
def ungrade(F):  # the still's bytes back to the linear sum (a byte of 0 or 255 gives the edge's value)
    s = F / 255.0; q = (np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4) / GAIN) @ np.linalg.inv(OUT).T; a = 1 - 0.983729 * q; b = 0.0245786 - 0.4329510 * q; c = -(0.000090537 + 0.238081 * q)
    return ((-b + np.sqrt(np.maximum(b * b - 4 * a * c, 0))) / (2 * a)) @ np.linalg.inv(IN).T * 0.6
def atpoint(X, Y, x0, y0, tid, offs):  # the stored colours of each point's triangle AT the point itself (never past an edge)
    X = X - x0; Y = Y - y0; n, H, W = tid.shape; CX = np.arange(W)[None, None, :] + offs[:, 0][:, None, None]; CY = np.arange(H)[None, :, None] + offs[:, 1][:, None, None]; tq = np.where(tid >= 0, tid, 0); A, B, Cc = T[tq][..., 0], T[tq][..., 1], T[tq][..., 2]
    den = (Y[B] - Y[Cc]) * (X[A] - X[Cc]) + (X[Cc] - X[B]) * (Y[A] - Y[Cc]); la = ((Y[B] - Y[Cc]) * (CX - X[Cc]) + (X[Cc] - X[B]) * (CY - Y[Cc])) / den; lb = ((Y[Cc] - Y[A]) * (CX - X[Cc]) + (X[A] - X[Cc]) * (CY - Y[Cc])) / den; lc = 1 - la - lb
    w = np.stack([la / Z[A], lb / Z[B], lc / Z[Cc]], -1); ws = w.sum(-1); ws = np.where(np.abs(ws) < 1e-12, np.nan, ws); col = (w[..., None] * np.stack([C[A], C[B], C[Cc]], -2)).sum(-2) / ws[..., None]; col[tid < 0] = np.nan; return col
print("black3.py (b5711/WORDS_a.md): VT95r 27ea6640, rough, the laugh's peak, seat 1's eye; the base tree b581e6db; no draw, no bar")
tot = {q: 0 for q in ("black", "notblack")}; PAT = (("A", 64), ("B", 68))
for nm, _ in PAT:
    for q in ("judged", "mid", "pt", "nb_judged", "nb_mid"): tot[q + nm] = 0
errs = {"midA": [], "ptA": [], "midB": [], "ptB": []}
for lab, fov in (("lmB_r70", 70.0), ("lmB_r35", 35.0), ("k1_r30", 30.0), ("k1_r40", 40.0)):
    f = T35 / math.tan(math.radians(fov / 2)); X, Y = screen(fov, 1.0); m = lambda q, mid: mid + (q - mid) * f
    x0 = max(int(math.floor(m(596, 640))), 0); y0 = max(int(math.floor(m(350, 360))), 0); x1 = min(int(math.ceil(m(666, 640))), 1279); y1 = min(int(math.ceil(m(382, 360))), 719); W, H = x1 - x0 + 1, y1 - y0 + 1
    F = np.asarray(Image.open(f"{LIT}/{lab}/vince_rough_cam_laugh.png").convert("RGB")).astype(float)[y0:y1 + 1, x0:x1 + 1]; tid, zf = lay(X, Y, x0, y0, W, H, OFFS); off, col = carried(X, Y, x0, y0, tid); colp = atpoint(X, Y, x0, y0, tid, OFFS)
    K = np.where(tid >= 0, kind[np.where(tid >= 0, tid, 0)], -1); sh = np.stack([(K[:64] == q).sum(0) for q in range(8)], 2); field = sh[:, :, 1:7].sum(2) > 0; zero = field & (F.max(2) == 0)
    R = ungrade(F); rt = np.abs(grade(R) - F)[field].max(); alb = np.nanmean(colp[:64], 0) / 255.0; E = np.where(alb > 0.02, R / np.where(alb > 0.02, alb, 1), np.nan)
    pure = [(sh[:, :, q] == 64) & np.isfinite(E).all(2) for q in range(8)]; cache = {}
    def light(q, y, x):
        if (q, y, x) not in cache:
            v_ = None
            for rad in (4, 8):
                ya, yb, xa, xb = max(y - rad, 0), min(y + rad + 1, H), max(x - rad, 0), min(x + rad + 1, W); mk = pure[q][ya:yb, xa:xb]
                if mk.sum() >= 3: v_ = np.median(E[ya:yb, xa:xb][mk], 0); break
            cache[(q, y, x)] = v_
        return cache[(q, y, x)]
    def fore(a, y, x, cc):
        if (tid[a:a + 4, y, x] < 0).any(): return None
        s = np.zeros(3)
        for i in range(4):
            e = light(int(K[a + i, y, x]), y, x)
            if e is None: return None
            s += cc[a + i, y, x] / 255.0 * e / 4
        return s
    print(f"==== {lab}: {fov:g} degrees; the box x {x0}..{x1}, y {y0}..{y1}; the field {int(field.sum())} px; black {int(zero.sum())}; the grade undone and done again on the field: the greatest step {rt:.0f} of 255; whole-part px with a light read: " + ", ".join(f"{KN[q]} {int(pure[q].sum())}" for q in range(8) if pure[q].any()))
    tot["black"] += int(zero.sum()); tot["notblack"] += int((field & ~zero).sum())
    for y, x in zip(*np.where(field)):
        line = []
        for nm, a in PAT:
            fm, fp = fore(a, y, x, col), fore(a, y, x, colp)
            if fm is None: line.append(f"pattern {nm}: not judged (a point off the head, or a part with no whole px near)"); continue
            neg_m, neg_p = bool((fm <= 0).all()), bool((fp <= 0).all()); parts = "+".join(f"{KN[int(K[a + i, y, x])][:9]}{'*' if off[a + i, y, x] else ''}" for i in range(4))
            if zero[y, x]:
                tot["judged" + nm] += 1; tot["mid" + nm] += neg_m; tot["pt" + nm] += neg_p
                line.append(f"pattern {nm} ({parts}; * = the middle off that triangle): carried to the middle, the sum [{fm[0]:+.4f}, {fm[1]:+.4f}, {fm[2]:+.4f}] -> {rgb(grade(fm))}{' BLACK' if neg_m else ''}; at the points, [{fp[0]:+.4f}, {fp[1]:+.4f}, {fp[2]:+.4f}] -> {rgb(grade(fp))}{' BLACK' if neg_p else ''}")
            else:
                tot["nb_judged" + nm] += 1; tot["nb_mid" + nm] += neg_m
                if neg_m: line.append(f"pattern {nm} ({parts}): forecast BLACK [{fm[0]:+.4f}, {fm[1]:+.4f}, {fm[2]:+.4f}]")
                if len(set(int(q) for q in tid[a:a + 4, y, x])) > 1: errs["mid" + nm].append(np.abs(grade(fm) - F[y, x]).max()); errs["pt" + nm].append(np.abs(grade(fp) - F[y, x]).max())
        if zero[y, x]: print(f"   BLACK ({x + x0}, {y + y0}): " + "\n      ".join(line))
        elif any("forecast BLACK" in l for l in line): print(f"   not black ({x + x0}, {y + y0}) {rgb(F[y, x])}: " + "; ".join(l for l in line if "forecast BLACK" in l))
print(f"==== the four stills together: black px {tot['black']}; px of the fields not black {tot['notblack']}")
ok = {}
for nm, _ in PAT:
    a_, b_, c_ = tot["mid" + nm] >= 9, tot["nb_mid" + nm] <= 3, tot["pt" + nm] == 0; ok[nm] = a_ and b_ and c_
    print(f"   pattern {nm}: black px judged {tot['judged' + nm]}; forecast 0 or under in all three channels with colours carried to the middle {tot['mid' + nm]} (9 or more asked: {'yes' if a_ else 'no'}); with colours at the points {tot['pt' + nm]} (0 asked: {'yes' if c_ else 'no'}); px not black judged {tot['nb_judged' + nm]}, of those forecast so {tot['nb_mid' + nm]} (3 or fewer asked: {'yes' if b_ else 'no'})")
    em, ep = np.array(errs["mid" + nm]), np.array(errs["pt" + nm]); print(f"      beside, no rule: px not black whose 4 points lie on more than one triangle {len(em)}: the forecast's greatest channel step against the still, the middle value: carried to the middle {np.median(em) if len(em) else float('nan'):.0f}, at the points {np.median(ep) if len(ep) else float('nan'):.0f} of 255; within 10 of 255: {int((em <= 10).sum())} and {int((ep <= 10).sum())}")
print("THE ANSWER by WORDS_a.md: " + ("MEASURED (pattern " + " and ".join(k for k in ok if ok[k]) + "): the stored colour carried under 0 past its triangle's edge, through the diffuse light" if any(ok.values()) else "STATED: the forecast does not meet the rule's three counts by either pattern; the text's chain stands as STATED"))
print("black3.py: done")

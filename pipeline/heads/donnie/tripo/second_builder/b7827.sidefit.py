# B7827 5 (ii): THE SIDE PICTURE'S BOXES BY A FIT, ON ITEM 4'S COPY. Rule, ways and forecasts F213 to F220 in
# B7827_5_2_0_THE_SIDE_PICTURES_BOXES_BY_A_FIT_THE_WAYS_THE_RULE_AND_FORECASTS_FIRST.md. Pushed BEFORE it is run.
# It starts nothing, runs no test, types no line, makes no head file, opens nothing inside references/approved and
# writes its json, and two crops for one look of mine under /dev/shm (in no commit).
# usage: python3 -B b7827.sidefit.py <fit.npz> <out.json> A=<still A> TREE=<tree> SCR=<scratch heads> MARKS_A=eyeRow,mouthRow,c0,c1
#        TB=x0,x1,y0,y1 COPY=<png>|eyeRow,mouthRow,c0,c1 LOOK=<dir> [TRIAL=<a still of mine>: the copy is then that still
#        moved by the marks' own map and darkened, so the right answer is KNOWN; no copy of an approved picture is opened]
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b6 = open(os.path.join(here, "b7776.boxes.py")).read().split("\n")
j0 = next(i for i, l in enumerate(b6) if l.startswith("import io")); j1 = next(i for i, l in enumerate(b6) if l.startswith('out["cells"] = {}'))
exec("\n".join(b6[j0:j1]))
from scipy.optimize import minimize
r2 = lambda v: [round(float(t), 2) for t in v]
TB = tuple(float(t) for t in arg["TB"].split(",")); Tm = skinpaint & inbox(X, Y, TB) & ~rep; MS = [Bm, Cm, Tm]; NM = ["cheek", "jaw", "under"]
kept = lambda v: v[v[:, 1] >= 0.75 * np.median(v[:, 1])].mean(0)
def four(nb, nc, nt): return [float((nb[0] / nb[1]) / (nc[0] / nc[1])), float((nb @ W) / (nc @ W)), float((nc @ W) / (nt @ W)), float((nc[0] / nc[1]) / (nt[0] / nt[1]))]
cpath, mk = arg["COPY"].split("|"); mc_ = [float(t) for t in mk.split(",")]; ma = [float(t) for t in arg["MARKS_A"].split(",")]
sx = (mc_[3] - mc_[2]) / (ma[3] - ma[2]); sy = (mc_[1] - mc_[0]) / (ma[1] - ma[0]); Mm = np.array([[sx, 0, mc_[2] - ma[2] * sx], [0, sy, mc_[0] - ma[0] * sy]])
trial = "TRIAL" in arg
if trial:
    T8 = cv2.imread(arg["TRIAL"]); C8 = cv2.warpAffine(T8, Mm, (2400, 1792), flags=cv2.INTER_LINEAR); C8 = np.clip(255.0 * (C8 / 255.0) ** 1.25, 0, 255).astype(np.uint8)
    C = C8[..., ::-1].astype(np.float64); src_name = "TRIAL: " + arg["TRIAL"] + " moved by the marks' own map, darkened (power 1.25)"; sha = "none (made in memory)"
else:
    C8 = cv2.imread(cpath); C = rd(cpath); src_name = cpath; sha = hashlib.sha256(open(cpath, "rb").read()).hexdigest()[:8]
Hc, Wc = C.shape[:2]; g1 = gray(arg["A"]); g2 = cv2.cvtColor(C8, cv2.COLOR_BGR2GRAY); c1, c2 = clahe.apply(g1), clahe.apply(g2)
out = {"what": "B7827 5 (ii): the side picture's boxes by a fit on item 4's copy: five ways beside the marks; the reads by the measure of record on burnt px; no start, nothing painted, no setting chosen",
       "the copy": src_name, "sha256, first 8": sha, "size": [Wc, Hc], "the marks' own map (A px to copy px): scale x, y; shift": r3([sx, sy, Mm[0, 2], Mm[1, 2]])}
ys, xs = np.nonzero(skin); P3d = np.stack([X[skin], Y[skin], Z[skin], np.ones(len(ys))], 1); pA = np.stack([xs, ys], 1).astype(np.float64)
RECT = [rect(m)["cols, rows (2 to 98 in 100)"] for m in MS]; out["the boxes on A: px; cols, rows (2 to 98 in 100): cheek, jaw, under"] = [[int(m.sum()) for m in MS], RECT]
def corners(r): return np.array([[r[0][0], r[1][0]], [r[0][1] + 1, r[1][0]], [r[0][1] + 1, r[1][1] + 1], [r[0][0], r[1][1] + 1]], float) - 0.0
def masks2d(M):
    ms = []
    for r in RECT:
        q = corners(r) @ M[:, :2].T + M[:, 2]; m = np.zeros((Hc, Wc), np.uint8); cv2.fillPoly(m, [np.round(q).astype(np.int32)], 1); ms.append(m > 0)
    return ms
def masksM():
    ms = []
    for r in RECT:
        cx = sorted(int(round(mc_[2] + (c - ma[2]) * sx)) for c in r[0]); cy = sorted(int(round(mc_[0] + (c - ma[0]) * sy)) for c in r[1]); m = np.zeros((Hc, Wc), bool); m[cy[0]:cy[1] + 1, cx[0]:cx[1] + 1] = True; ms.append(m)
    return ms
def masks3d(P):
    ms = []
    for m in MS:
        q = np.stack([X[m], Y[m], Z[m], np.ones(int(m.sum()))], 1) @ P.T; h = np.zeros((Hc, Wc), np.uint8); qi = np.round(q).astype(int); ok = (qi[:, 0] >= 0) & (qi[:, 0] < Wc) & (qi[:, 1] >= 0) & (qi[:, 1] < Hc)
        h[qi[ok, 1], qi[ok, 0]] = 1; ms.append(cv2.morphologyEx(h, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)) > 0)
    return ms
def cen(ms): return [[float(np.nonzero(m)[1].mean()), float(np.nonzero(m)[0].mean())] if m.any() else [float("nan")] * 2 for m in ms]
def apart(a, b): return [round(float(np.hypot(p[0] - q[0], p[1] - q[1])), 2) for p, q in zip(a, b)]
sA = cv2.GaussianBlur(c1, (0, 0), 2).astype(np.float32); sC = cv2.GaussianBlur(c2, (0, 0), 2).astype(np.float32); vA = sA[ys, xs].astype(np.float64)
def score_at(q, img=None):
    v = cv2.remap(sC if img is None else img, q[:, 0].astype(np.float32).reshape(-1, 1), q[:, 1].astype(np.float32).reshape(-1, 1), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).ravel().astype(np.float64)
    a = vA - vA.mean(); b = v - v.mean(); return float((a @ b) / math.sqrt((a @ a) * (b @ b) + 1e-12))
score2 = lambda M: score_at(pA @ M[:, :2].T + M[:, 2]); score3 = lambda P: score_at(P3d @ P.T)
def readall(ms):
    if not all(m.sum() >= 50 for m in ms): return {"NOT READ": "a box of under 50 px", "px": [int(m.sum()) for m in ms]}
    def f(da, db, dc): return four(*[kept(C[np.roll(np.roll(m, d[1], 0), d[0], 1)]) for m, d in zip(ms, (da, db, dc))])
    z = (0, 0); mv = [(0, -4), (0, 4), (-4, 0), (4, 0)]; r12 = [f(z, z, z)] + [f(d, d, z) for d in mv] + [f(d, z, z) for d in mv] + [f(z, d, z) for d in mv]; r3_ = [f(z, z, z)] + [f(z, d, d) for d in mv] + [f(z, d, z) for d in mv] + [f(z, z, d) for d in mv]
    rng = [[min(r[0] for r in r12), max(r[0] for r in r12)], [min(r[1] for r in r12), max(r[1] for r in r12)], [min(r[2] for r in r3_), max(r[2] for r in r3_)], [min(r[3] for r in r3_), max(r[3] for r in r3_)]]
    vs = [C[m] for m in ms]; bs = [float((v.max(1) >= 255).mean()) for v in vs]; nb = [v[v.max(1) < 255] for v in vs]
    return {"px: cheek, jaw, under": [int(m.sum()) for m in ms], "centres on the copy (col, row)": [r2(c) for c in cen(ms)], "burnt share (a channel at 255): cheek, jaw, under": r3(bs), "BURNT (over 5 in 100)": [bool(b > 0.05) for b in bs],
            "share left out as dark": r3([1 - float((v[:, 1] >= 0.75 * np.median(v[:, 1])).mean()) for v in vs]), "as placed: one, two, three lightness, three red over green": r3(r12[0]),
            "the same, burnt px left out": (r3(four(*[kept(v) for v in nb])) if all(len(v) >= 50 for v in nb) else None),
            "moved 4 px, 13 readings, least and most: one, two, three lightness, three red over green": [r3(t) for t in rng], "drawn means as placed (dark px out): cheek, jaw, under": [[round(float(t), 1) for t in kept(v)] for v in vs]}
def geo(M): return {"scale x, y": r3([np.hypot(M[0, 0], M[1, 0]), np.hypot(M[0, 1], M[1, 1])]), "turn deg": round(math.degrees(math.atan2(M[1, 0], M[0, 0])), 2), "score (the two greys on the head's px)": round(score2(M), 4)}
WAYS = {}; MK = {}
# ---- M: the marks, as of record
mM = masksM(); cM = cen(mM); WAYS["M, the marks (as of record)"] = {**geo(Mm), **readall(mM)}; MK["M"] = mM
# ---- F: features moving as one (SIFT on the plain and the evened greys, pooled), a full 2D affine
k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * GROW + 1, 2 * GROW + 1)); m1 = cv2.dilate(skin.astype(np.uint8) * 255, k)
hb = np.array([[xs.min(), ys.min()], [xs.max(), ys.min()], [xs.max(), ys.max()], [xs.min(), ys.max()]], float) @ Mm[:, :2].T + Mm[:, 2]
wx0, wx1 = int(max(0, hb[:, 0].min() - 100)), int(min(Wc, hb[:, 0].max() + 100)); wy0, wy1 = int(max(0, hb[:, 1].min() - 100)), int(min(Hc, hb[:, 1].max() + 100)); m2 = np.zeros((Hc, Wc), np.uint8); m2[wy0:wy1, wx0:wx1] = 255
out["the window searched on the copy: cols, rows"] = [[wx0, wx1], [wy0, wy1]]; S_, D_ = [], []
for a_, b_ in ((g1, g2), (c1, c2)):
    k1, d1 = sift.detectAndCompute(a_, m1); k2, d2 = sift.detectAndCompute(b_, m2)
    if d1 is None or d2 is None or len(k2) < 2: continue
    for pr in cv2.BFMatcher().knnMatch(d1, d2, k=2):
        if len(pr) == 2 and pr[0].distance < 0.8 * pr[1].distance: S_.append(k1[pr[0].queryIdx].pt); D_.append(k2[pr[0].trainIdx].pt)
S_ = np.float32(S_).reshape(-1, 2); D_ = np.float32(D_).reshape(-1, 2); oF = {"matched": int(len(S_))}; MF = None; inl = np.zeros(len(S_), bool)
if len(S_) >= 6:
    MF, il = cv2.estimateAffine2D(S_, D_, method=cv2.RANSAC, ransacReprojThreshold=3.0, maxIters=10000, confidence=0.999)
    if MF is not None:
        inl = il.ravel().astype(bool); rr = np.linalg.norm(S_[inl] @ MF[:, :2].T + MF[:, 2] - D_[inl], axis=1); oF.update({"moving as one (3 px)": int(inl.sum()), "their miss, median px": round(float(np.median(rr)), 2)})
qual = MF is not None and int(inl.sum()) >= 12; oF["QUALIFIES (12 or more moving as one)"] = bool(qual)
if MF is not None: mF = masks2d(MF); oF.update(geo(MF)); oF["boxes' centres apart from the marks' (px)"] = apart(cen(mF), cM); oF.update(readall(mF)); MK["F"] = mF
WAYS["F, features (SIFT, a 2D affine by RANSAC)"] = oF
# ---- E: ECC (the evened greys), an affine from the marks' start, coarse to fine; E2 the same from a start pushed off
fy0, fy1, fx0, fx1 = int(ys.min()), int(ys.max()) + 1, int(xs.min()), int(xs.max()) + 1; tm = c1[fy0:fy1, fx0:fx1]; off = np.array([fx0, fy0], float)
def ecc(M0):
    Wm = np.hstack([M0[:, :2], (M0[:, :2] @ off + M0[:, 2]).reshape(2, 1)]).astype(np.float32); cc = None
    for gs in (21, 9, 5):
        cc, Wm = cv2.findTransformECC(tm, c2, Wm, cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 400, 1e-7), None, gs)
    Wm = Wm.astype(np.float64); return np.hstack([Wm[:, :2], (Wm[:, 2] - Wm[:, :2] @ off).reshape(2, 1)]), float(cc)
ME = ME2 = None
try:
    ME, ccE = ecc(Mm); mE = masks2d(ME); WAYS["E, ECC from the marks' start"] = {"ECC's own score at the finest": round(ccE, 4), **geo(ME), "boxes' centres apart from the marks' (px)": apart(cen(mE), cM), **readall(mE)}; MK["E"] = mE
except cv2.error as e: WAYS["E, ECC from the marks' start"] = {"DID NOT CONVERGE": str(e)[:160]}
M0b = np.array([[sx * 1.06, 0, Mm[0, 2] + 10 - 0.06 * sx * (fx0 + fx1) / 2], [0, sy * 1.06, Mm[1, 2] - 8 - 0.06 * sy * (fy0 + fy1) / 2]])
try:
    ME2, ccE2 = ecc(M0b); mE2 = masks2d(ME2); WAYS["E2, ECC from a start pushed off (10, -8 px; 1.06 larger about the face's middle)"] = {"ECC's own score at the finest": round(ccE2, 4), **geo(ME2), "the start's boxes' centres apart from the marks' (px)": apart(cen(masks2d(M0b)), cM),
        "boxes' centres apart from the marks' (px)": apart(cen(mE2), cM), "boxes' centres apart from E's (px)": (apart(cen(mE2), cen(mE)) if ME is not None else None)}
except cv2.error as e: WAYS["E2, ECC from a start pushed off (10, -8 px; 1.06 larger about the face's middle)"] = {"DID NOT CONVERGE": str(e)[:160]}
# ---- T: a search (the face's rect of A, sized over a grid, slid over the window; the evened greys)
best = (-2,); sw = c2[wy0:wy1, wx0:wx1]; GR = np.round(np.arange(0.90, 1.5001, 0.025), 3)
for ax in GR:
    for ay in GR:
        t_ = cv2.resize(tm, (max(8, int(round(tm.shape[1] * ax))), max(8, int(round(tm.shape[0] * ay)))), interpolation=cv2.INTER_AREA if ax < 1 else cv2.INTER_LINEAR)
        if t_.shape[0] >= sw.shape[0] or t_.shape[1] >= sw.shape[1]: continue
        res = cv2.matchTemplate(sw, t_, cv2.TM_CCOEFF_NORMED); _, mx, _, loc = cv2.minMaxLoc(res)
        if mx > best[0]: best = (mx, float(ax), float(ay), loc[0] + wx0, loc[1] + wy0, t_.shape[1] / tm.shape[1], t_.shape[0] / tm.shape[0])
MT = np.array([[best[5], 0, best[3] - best[5] * fx0], [0, best[6], best[4] - best[6] * fy0]]); mT = masks2d(MT); MK["T"] = mT
WAYS["T, a search over size and place"] = {"the search's own score; size x, y; on the grid's edge": [round(best[0], 4), best[1], best[2], bool(best[1] in (GR[0], GR[-1]) or best[2] in (GR[0], GR[-1]))], **geo(MT), "boxes' centres apart from the marks' (px)": apart(cen(mT), cM), **readall(mT)}
# ---- D: a camera of 8 numbers (rest position to copy px), by the score, from E's map carried through A's own camera
PA = np.linalg.lstsq(P3d, pA, rcond=None)[0].T; resA = np.linalg.norm(P3d @ PA.T - pA, axis=1); toward = lambda P: np.cross(P[1, :3], P[0, :3]) / np.linalg.norm(np.cross(P[1, :3], P[0, :3]))
def hidden(P, sel=None):
    q = np.round(P3d @ P.T).astype(np.int64); dp = P3d[:, :3] @ toward(P); key = q[:, 1] * 100000 + q[:, 0]; o_ = np.argsort(key, kind="stable"); ks = key[o_]; st = np.r_[0, np.nonzero(np.diff(ks))[0] + 1]; mxd = np.maximum.reduceat(dp[o_], st)
    top = np.empty(len(key)); top[o_] = np.repeat(mxd, np.diff(np.r_[st, len(ks)])); hid = dp < top - 0.010; return hid
oD = {"A's own camera of 8 numbers: miss on the head's px, median and most (px)": r2([np.median(resA), resA.max()]), "A's camera looks from (rest position, unit)": r3(toward(PA)), "share of the head's px hidden under A's own camera (wanted near 0)": round(float(hidden(PA).mean()), 4)}
M0 = ME if ME is not None else Mm; P0 = M0[:, :2] @ PA; P0[:, 3] += M0[:, 2]; SC = np.array([60.0, 60.0, 60.0, 4.0] * 2)
def cost(p, img): return -score_at(P3d @ (P0 + (p * SC).reshape(2, 4)).T, img)
p = np.zeros(8)
for sg in (4, 2):
    img = cv2.GaussianBlur(c2, (0, 0), sg).astype(np.float32); vA = cv2.GaussianBlur(c1, (0, 0), sg).astype(np.float32)[ys, xs].astype(np.float64)
    res = minimize(cost, p, args=(img,), method="Nelder-Mead", options={"maxfev": 6000, "xatol": 0.01, "fatol": 1e-6, "initial_simplex": np.vstack([p, p + np.eye(8)])}); p = res.x
vA = sA[ys, xs].astype(np.float64); PD = P0 + (p * SC).reshape(2, 4); mD = masks3d(PD); MK["D"] = mD; tA, tD = toward(PA), toward(PD); hd = hidden(PD); idx = {tuple(v): i for i, v in enumerate(zip(ys.tolist(), xs.tolist()))}
oD.update({"started from": "E's map" if ME is not None else "the marks' map (E did not converge)", "evaluations at the finest; ended well": [int(res.nfev), bool(res.success)], "score at the start, at the end": [round(score3(P0), 4), round(score3(PD), 4)],
           "the copy's camera looks from (rest position, unit)": r3(tD), "angle between the two looks (deg)": round(math.degrees(math.acos(float(np.clip(tA @ tD, -1, 1)))), 2),
           "the two looks' turn about the head's upright, deg (A, the copy)": r2([math.degrees(math.atan2(tA[0], tA[2])), math.degrees(math.atan2(tD[0], tD[2]))]),
           "share hidden under the copy's camera: all the head's px; cheek, jaw, under": r3([hd.mean()] + [hd[[idx[tuple(v)] for v in zip(*[t.tolist() for t in np.nonzero(m)])]].mean() for m in MS]),
           "boxes' centres apart from the marks' (px)": apart(cen(mD), cM), "boxes' centres apart from E's (px)": (apart(cen(mD), cen(MK["E"])) if "E" in MK else None), **readall(mD)})
WAYS["D, a camera of 8 numbers by the score"] = oD; out["ways"] = WAYS
# ---- the rule
dET = apart(cen(MK["E"]), cen(mT)) if "E" in MK else None; dE2 = WAYS.get("E2, ECC from a start pushed off (10, -8 px; 1.06 larger about the face's middle)", {}).get("boxes' centres apart from E's (px)")
dFE = apart(cen(MK["F"]), cen(MK["E"])) if (qual and "E" in MK) else None
held = bool(dET is not None and max(dET) <= 6.0 and dE2 is not None and max(dE2) <= 2.0 and (dFE is None or max(dFE) <= 6.0))
out["THE RULE"] = {"E and T apart on the three boxes' centres (px; 6 or under wanted)": dET, "E2 back at E (px; 2 or under wanted)": dE2, "F qualifies; F and E apart (px; 6 or under wanted if it qualifies)": [bool(qual), dFE],
                   "the scores: M, F, E, T, D": [WAYS["M, the marks (as of record)"]["score (the two greys on the head's px)"], oF.get("score (the two greys on the head's px)"), WAYS["E, ECC from the marks' start"].get("score (the two greys on the head's px)"), round(score2(MT), 4), oD["score at the start, at the end"][1]],
                   "THE FIT IS HELD": held, "the boxes of record then": "E's" if held else "NONE: every way's read is printed and none is chosen"}
if trial:
    out["TRIAL: each way's boxes' centres apart from the KNOWN answer (the marks' own map), px"] = {kk: apart(cen(v), cen(masks2d(Mm))) for kk, v in MK.items()}
print(json.dumps(out["THE RULE"])); print(json.dumps({kk: {a: b for a, b in v.items() if not a.startswith("drawn")} for kk, v in WAYS.items()}))
if trial: print(json.dumps(out["TRIAL: each way's boxes' centres apart from the KNOWN answer (the marks' own map), px"]))
# ---- two crops for one look of mine (under /dev/shm, in no commit)
if "LOOK" in arg:
    os.makedirs(arg["LOOK"], exist_ok=True); col = {"M": (255, 255, 255), "F": (255, 0, 255), "E": (0, 255, 0), "T": (0, 255, 255), "D": (255, 255, 0)}; tag = "trial" if trial else "copy"
    cr = cv2.resize(C8[wy0:wy1, wx0:wx1], None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC)
    for kk, ms in MK.items():
        for m in ms:
            cs, _ = cv2.findContours(cv2.resize(m[wy0:wy1, wx0:wx1].astype(np.uint8), None, fx=3, fy=3, interpolation=cv2.INTER_NEAREST), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(cr, cs, -1, col[kk], 1)
    cv2.imwrite(os.path.join(arg["LOOK"], f"sidefit.{tag}.look.png"), cr)
    a8 = cv2.imread(arg["A"]); ay0, ay1, ax0, ax1 = max(0, fy0 - 60), fy1 + 60, max(0, fx0 - 60), fx1 + 60; ar = cv2.resize(a8[ay0:ay1, ax0:ax1], None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC)
    for m in MS:
        cs, _ = cv2.findContours(cv2.resize(m[ay0:ay1, ax0:ax1].astype(np.uint8), None, fx=3, fy=3, interpolation=cv2.INTER_NEAREST), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(ar, cs, -1, (255, 255, 255), 1)
    cv2.imwrite(os.path.join(arg["LOOK"], "sidefit.A.look.png"), ar); out["the crops for my one look"] = [os.path.join(arg["LOOK"], f"sidefit.{tag}.look.png"), os.path.join(arg["LOOK"], "sidefit.A.look.png")]
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))

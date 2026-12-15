# B7984, my own default: THE LIP KNEE UNDONE ON Z'S AND THE TWIN'S KEPT ROUGH STILLS, IN Z'S OWN BOXES: does the under's reading, with the knee
# undone, come to the sum of texels (b7984_mask.reads.json)? Rule and F423 in B7984_OWN_BY_SUM_ON_THE_TEXELS_...md, pushed BEFORE this is run.
# By file on kept stills: it starts nothing, makes no head, opens no copy, writes only its json. b7962.green.py's own lines are kept down to its
# "gout" line (unchanged: the loader, the way back before tone, the pick of each box's px by Z's marked channel under 0.75 of the twin's, 3 px in).
# The knee by file (src/world/lights.ts 1422 to 1424; my B7820_6_1): where the peak channel of the light's sum is over 0.550: new = 0.550 + over /
# (1 + 2.2 over), all three channels times mix(1, new / peak, mask). UNDONE here px by px on the twin's px and on Z's px, each by its OWN peak
# channel before tone, at a mask of 0, 0.5, 0.76 and 1 (the mask BY PLACE is NOT READ on these px: the under box lies at x 0.030 to 0.070, where
# the mask falls from 1 at 0.048 to 0 at 0.064, and at y -0.142 to -0.124, where it is 0.76 to 1). Scale: px before tone = the shader's sum times
# 1 (B7827_1_1 found scale one on film at rest; on rough NOT CHECKED). The tone's way back is b7962.green.py's own (whole, F412).
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); g5 = open(os.path.join(here, "b7962.green.py")).read().split("\n")
q0_ = next(i for i, l in enumerate(g5) if l.startswith("import os, sys, math")); q1_ = next(i for i, l in enumerate(g5) if l.startswith("gout = {\"what\""))
exec("\n".join(g5[q0_:q1_]))
KN0, KNS = 0.550, 2.200
def kn_press(P, m):
    o = np.maximum(P - KN0, 0); new = KN0 + o / (1 + o * KNS); return np.where(P > KN0, (1 - m) + m * new / np.maximum(P, 1e-9), 1.0)
def kn_unpress(q, m):
    lo = q.copy(); hi = np.maximum(q, KN0) + 50.0
    for _ in range(70):
        mid = (lo + hi) / 2; under = mid * kn_press(mid, m) < q; lo = np.where(under, mid, lo); hi = np.where(under, hi, mid)
    return (lo + hi) / 2
def kn_undo(px, m):
    q = px.max(-1); P = kn_unpress(q, m); return px * (P / np.maximum(q, 1e-9))[:, None], q, P
SUMT = {"cheek": [0.9425, 0.4619, 0.9327], "jaw": [1.0, 1.0, 0.5014], "under": [0.4535, 0.8887, 0.8953]}
kout = {"what": "B7984 own: the lip knee undone on the twin's and Z's kept rough stills in Z's own boxes, at four masks, scale one; Z over the twin BEFORE TONE with the knee undone, beside the sum of texels", "cell": cell_, "Z": arg.get("Z")}
for nm_, c_ in specs:
    ci_ = "rgb".index(c_); ratio = pz[:, :, ci_] / np.maximum(pt[:, :, ci_], 1e-9); pk = okp & (ratio < 0.75) & unb
    n_, lab, st, cen = cv2.connectedComponentsWithStats(pk.astype(np.uint8), connectivity=8); big = (lab == (1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])))) if n_ > 1 else np.zeros(unb.shape, bool)
    inn = cv2.distanceTransform(big.astype(np.uint8), cv2.DIST_L2, 3) >= 3; o = {"marked channel": c_, "px 3 px in or deeper": int(inn.sum()), "the sum of texels, median r, g, b (b7984_mask.reads.json)": SUMT.get(nm_)}
    if inn.any():
        tq, zq = pt[inn].max(-1), pz[inn].max(-1)
        o["the peak channel BEFORE TONE as drawn: the twin (10th, median, 90th); Z"] = [r4(np.percentile(tq, [10, 50, 90])), r4(np.percentile(zq, [10, 50, 90]))]
        o["in 100 of px whose peak is over 0.550 as drawn: the twin; Z"] = r4([100.0 * (tq > KN0).mean(), 100.0 * (zq > KN0).mean()])
        o["which channel is the peak, in 100 of px (r, g, b): the twin; Z"] = [r4([100.0 * (pt[inn].argmax(-1) == k_).mean() for k_ in range(3)]), r4([100.0 * (pz[inn].argmax(-1) == k_).mean() for k_ in range(3)])]
        for m_ in (0.0, 0.5, 0.76, 1.0):
            tu, _a, tP = kn_undo(pt[inn], m_); zu, _b, zP = kn_undo(pz[inn], m_); rr = zu / np.maximum(tu, 1e-9)
            o["mask %.2f: Z over the twin BEFORE TONE, the knee undone: median r, g, b; the twin's peak undone, median; Z's" % m_] = [r4(np.median(rr, 0)), round(float(np.median(tP)), 4), round(float(np.median(zP)), 4)]
    kout["box " + nm_] = o; print(nm_, "|", _json.dumps(o))
_json.dump(kout, open(sys.argv[2], "w"), indent=1)

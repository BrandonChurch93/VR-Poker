# (eyesides: eye0's marks, the CHEEK's rim read side by side in eight sectors round the mark's middle; rule and forecasts in the paper's bracket BEFORE the run.)
# (eye0: b7917.eye.py with NO carried mask: marks picked over the whole frame, rims read on every unburnt px; said in the paper's bracket BEFORE the run.)
# B7917 5 (iv): THE EYE, THE SAME WAY: WHAT THE PAINT PUTS BEFORE THE EYE, READ ON REGIONS THE PAINT ITSELF GIVES (drawn M over the twin, px for px), SO
# THAT NO LAYOUT IS CARRIED. Rule and forecasts in B7917_5_1_0_THE_EYE_THE_SAME_WAY_WHAT_THE_PAINT_PUTS_BEFORE_IT_BY_FILE_RULE_AND_FORECASTS_FIRST_NO_START.md.
# Pushed BEFORE it is run. It starts nothing, runs no test, types no line, makes no head file, opens NO copy and nothing under references/approved. It writes
# its json and, in the folder OUT (scratch, /dev/shm), two look sheets of MY OWN kept stills. It is NOT the eye: the eye is the lead's and Brandon's.
# For each cell: the cheek's mark (drawn over twin, lightness before tone, over 1.15, largest piece, filled) and the jaw's (red over green of drawn over
# twin under 0.93, green under 1.15, largest piece, filled). THE COUNT: of skin px more than 13 px from both marks, in 100 seen painted (lightness of drawn
# over twin, before tone, off 1 by more than 0.05). Then, IN LEVELS (the still's own 0 to 255, after tone): the paint's change (drawn less twin) px by px of
# depth from each mark's rim, 8 in to 8 out; the step at the rim (2 px in less 2 px out); the largest change from one px of depth to the next; the plateau
# (6 to 8 px in); the patch against the skin round it; chalk (px with any channel at the top of the scale, in 100, B7827's rule).
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b5 = open(os.path.join(here, "b7852.tried.py")).read().split("\n")
q0 = next(i for i, l in enumerate(b5) if l.startswith("import os, sys, math")); q1 = next(i for i, l in enumerate(b5) if l.startswith("for name, spec in ((k[5:]"))
exec("\n".join(b5[q0 + 1:q1]))
import json as _json
out = {"what": "B7917 5 (iv), own list: the cheek's rim side by side, eight sectors (screen: 0 is right, 90 is DOWN), drawn M less twin, lightness in levels | was: the eye, the same way: on regions the paint itself gives, the count in 100 of far skin seen painted, each mark in one piece, and in levels the paint's step at each mark's rim, its plateau, the patch against the skin round it, chalk; drawn M beside the twin; no start"}
OUT_ = arg["OUT"]; os.makedirs(OUT_, exist_ok=True); k3 = np.ones((3, 3), np.uint8)
def piece_(sel, okk):
    m_ = np.zeros(okk.shape, np.uint8); m_[okk] = sel.astype(np.uint8); n_, lab, st, cen = cv2.connectedComponentsWithStats(m_, connectivity=8)
    if n_ < 2: return np.zeros(okk.shape, bool), 0
    return lab == (1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))), int(m_.sum())
def fill_(m_, sp):
    c_ = cv2.morphologyEx(m_.astype(np.uint8), cv2.MORPH_CLOSE, k3); cn = cv2.findContours(c_, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[-2]
    g_ = np.zeros(c_.shape, np.uint8); cv2.drawContours(g_, cn, -1, 1, -1); return (g_ > 0) & sp
def grow_(m_, n_): return cv2.dilate(m_.astype(np.uint8), np.ones((2 * n_ + 1, 2 * n_ + 1), np.uint8)) > 0
med_ = lambda v: float(np.median(v)) if len(v) else float("nan")
def rim_(mk, other, ok_, St, Sd, ch):
    din = cv2.distanceTransform(mk.astype(np.uint8), cv2.DIST_L2, 3); dout = cv2.distanceTransform((~mk).astype(np.uint8), cv2.DIST_L2, 3); use = ok_ & ~grow_(other, 13)
    vt = (St @ W) if ch is None else St[:, :, ch]; vd = (Sd @ W) if ch is None else Sd[:, :, ch]; ks = list(range(-8, 0)) + list(range(1, 9)); pr, lv, n_ = [], [], []
    for k in ks:
        s_ = use & ((np.ceil(din) == -k) if k < 0 else (np.ceil(dout) == k)); pr.append(med_((vd - vt)[s_])); lv.append(med_(vt[s_])); n_.append(int(s_.sum()))
    pr = np.array(pr); step = float(np.nanmean(pr[6:8]) - np.nanmean(pr[8:10])); plat = float(np.nanmean(pr[0:3])); big = float(np.nanmax(np.abs(np.diff(pr))))
    wide = int(((np.abs(pr) > 0.1 * abs(plat)) & (np.abs(pr) < 0.9 * abs(plat))).sum()); ins = use & (din >= 5); ring = use & (dout >= 6) & (dout <= 10)
    con = [med_(vt[ins]) - med_(vt[ring]), med_(vd[ins]) - med_(vd[ring])]
    return {"the paint's change in levels by depth, 8 px in to 8 px out": [round(float(t), 2) for t in pr], "the twin's own level there": [round(float(t), 1) for t in lv], "px at each depth, least": int(min(n_)),
            "the plateau (6 to 8 px in), levels": round(plat, 2), "THE STEP AT THE RIM (2 px in less 2 px out), levels": round(step, 2), "the largest change from one px of depth to the next, levels": round(big, 2),
            "px of depth between a tenth and nine tenths of the plateau": wide, "the patch (5 px in or deeper) less the skin round it (6 to 10 px out), levels: twin, drawn, drawn less twin": [round(con[0], 2), round(con[1], 2), round(con[1] - con[0], 2)]}
SEC = ["right", "down-right", "down", "down-left", "left", "up-left", "up", "up-right"]
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("CELL.")):
    pa = spec[0]; St, Sd = rd(pa), rd(arg["DRAWN." + name]); pt, pd_ = backl(lin(St)), backl(lin(Sd)); unb = (St.max(2) < 254.5) & (Sd.max(2) < 254.5)
    okk = unb & ((pt @ W) > 0.02); qd = pd_[okk] / np.maximum(pt[okk], 1e-9); rg = qd[:, 0] / np.maximum(qd[:, 1], 1e-9); ql = (pd_[okk] @ W) / np.maximum(pt[okk] @ W, 1e-9); sp0 = np.ones(unb.shape, bool)
    jm, jn = piece_((rg < 0.93) & (qd[:, 1] < 1.15), okk); cm, cn_ = piece_(ql > 1.15, okk); jF, cF = fill_(jm, sp0), fill_(cm, sp0)
    din = cv2.distanceTransform(cF.astype(np.uint8), cv2.DIST_L2, 3); dout = cv2.distanceTransform((~cF).astype(np.uint8), cv2.DIST_L2, 3); ys_, xs_ = np.nonzero(cF); cx_, cy_ = xs_.mean(), ys_.mean()
    gy_, gx_ = np.mgrid[0:cF.shape[0], 0:cF.shape[1]]; sec = (np.round(np.degrees(np.arctan2(gy_ - cy_, gx_ - cx_)) / 45.0).astype(int)) % 8; use = unb & ~grow_(jF, 13); dl = (Sd @ W) - (St @ W); o = {"the cheek's mark: px filled; its middle x, y": [int(cF.sum()), round(float(cx_), 1), round(float(cy_), 1)]}
    for i_, nm_ in enumerate(SEC):
        s_ = use & (sec == i_); pr, n_ = [], []
        for k in (-3, -2, -1, 1, 2, 3):
            m_ = s_ & ((np.ceil(din) == -k) if k < 0 else (np.ceil(dout) == k)); pr.append(med_(dl[m_])); n_.append(int(m_.sum()))
        pr = np.array(pr); far_ = s_ & (dout >= 4) & (dout <= 8); deep_ = s_ & (din >= 4) & (din <= 8)
        o[nm_ + ": px in the rim's six depths, least; the paint's change 3 px in to 3 px out; THE STEP (2 in less 2 out); largest change in one px; the twin's level 4 to 8 px out; 4 to 8 px in; HELD (20 px or more at each depth)"] = [int(min(n_)), [round(float(t), 1) for t in pr], round(float(np.nanmean(pr[1:3]) - np.nanmean(pr[3:5])), 1), round(float(np.nanmax(np.abs(np.diff(pr)))), 1), round(med_((St @ W)[far_]), 1), round(med_((St @ W)[deep_]), 1), bool(min(n_) >= 20)]
    out[name] = o; print(name, "|", _json.dumps(o))
_json.dump(out, open(sys.argv[2], "w"), indent=1)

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
out = {"what": "B7917 5 (iv): the eye, the same way: on regions the paint itself gives, the count in 100 of far skin seen painted, each mark in one piece, and in levels the paint's step at each mark's rim, its plateau, the patch against the skin round it, chalk; drawn M beside the twin; no start"}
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
sheets = [[], []]
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("CELL.")):
    pa = spec[0]
    if pa == arg["A"]: mp = {k: a.astype(np.float32) for k, a in LAY.items()}
    else: ride_, mp, info_ = carry(pa)
    sp = mp["sp"] > 0.5; nr = ~(mp["rep"] > 0.5); bxs = [sp & inbox(mp["x"], mp["y"], BB), sp & inbox(mp["x"], mp["y"], CB) & nr]
    St, Sd = rd(pa), rd(arg["DRAWN." + name]); pt, pd_ = backl(lin(St)), backl(lin(Sd)); unb = (St.max(2) < 254.5) & (Sd.max(2) < 254.5)
    okk = unb & ((pt @ W) > 0.02); sp0 = np.ones(sp.shape, bool); qd = pd_[okk] / np.maximum(pt[okk], 1e-9); rg = qd[:, 0] / np.maximum(qd[:, 1], 1e-9); ql = (pd_[okk] @ W) / np.maximum(pt[okk] @ W, 1e-9)
    jm, jn = piece_((rg < 0.93) & (qd[:, 1] < 1.15), okk); cm, cn_ = piece_(ql > 1.15, okk); jF, cF = fill_(jm, sp0), fill_(cm, sp0)
    far = okk & sp & ~grow_(jF | cF, 13); o_off = [int((cm & ~sp).sum()), int((jm & ~sp).sum())]; qf = np.zeros(okk.shape); qf[okk] = ql; o = {}
    o["THE COUNT: far skin px read; IN 100 seen painted (off 1 by more than 0.05); drawn over twin there, lightness before tone: median, 5 and 95 in 100"] = [int(far.sum())] + r4([100 * (np.abs(qf[far] - 1) > 0.05).mean()] + list(np.quantile(qf[far], [0.5, 0.05, 0.95])))
    o["ONE PIECE: cheek's mark: px picked, px in the largest piece, in 100; px filled | jaw's mark: the same"] = [[cn_, int(cm.sum()), round(100 * cm.sum() / max(cn_, 1), 1), int(cF.sum())], [jn, int(jm.sum()), round(100 * jm.sum() / max(jn, 1), 1), int(jF.sum())]]
    o["the boxes as laid on this still: cheek box px, in 100 inside the cheek's mark | jaw box px, in 100 inside the jaw's mark"] = [[int(bxs[0].sum()), round(float(100 * (bxs[0] & cF).sum() / max(bxs[0].sum(), 1)), 1)], [int(bxs[1].sum()), round(float(100 * (bxs[1] & jF).sum() / max(bxs[1].sum(), 1)), 1)]]
    o["CHALK: in the cheek's mark, px with any channel at the top, in 100: twin, drawn | in the jaw's mark: twin, drawn"] = [r4([100 * (St[cF].max(1) >= 254.5).mean(), 100 * (Sd[cF].max(1) >= 254.5).mean()]), r4([100 * (St[jF].max(1) >= 254.5).mean(), 100 * (Sd[jF].max(1) >= 254.5).mean()])]
    o["the drawn levels in the cheek's mark: red, green, blue, median and 99 in 100"] = [[round(float(np.median(Sd[cF][:, c_])), 1), round(float(np.quantile(Sd[cF][:, c_], 0.99)), 1)] for c_ in range(3)]
    okr = unb; o["px of each mark's largest piece that the carried layout does NOT call painted skin: cheek, jaw"] = o_off
    o["CHEEK RIM, lightness"] = rim_(cF, jF, okr, St, Sd, None); o["JAW RIM, lightness"] = rim_(jF, cF, okr, St, Sd, None); o["JAW RIM, red"] = rim_(jF, cF, okr, St, Sd, 0); o["CHEEK RIM, red"] = rim_(cF, jF, okr, St, Sd, 0)
    out[name] = o; print(name, "|", _json.dumps(o))
    ys_, xs_ = np.nonzero(jF | cF)
    if len(ys_):
        y0, y1, x0, x1 = max(int(ys_.min()) - 40, 0), min(int(ys_.max()) + 40, St.shape[0]), max(int(xs_.min()) - 40, 0), min(int(xs_.max()) + 40, St.shape[1])
        a_, d_ = St[y0:y1, x0:x1, ::-1].astype(np.uint8), Sd[y0:y1, x0:x1, ::-1].astype(np.uint8); d2 = d_.copy(); edge = (grow_(jF | cF, 1) & ~(jF | cF))[y0:y1, x0:x1]; d2[edge] = (0, 255, 0)
        for i_, pair in enumerate(((a_, d_), (a_, d2))):
            row = np.concatenate([cv2.resize(p_, None, fx=3, fy=3, interpolation=cv2.INTER_NEAREST) for p_ in pair], axis=1); row = cv2.copyMakeBorder(row, 26, 6, 6, 6, cv2.BORDER_CONSTANT, value=(40, 40, 40))
            cv2.putText(row, name + ": the twin (left), drawn M scratch (right), 3 times" + ("; the marks' rims in green" if i_ else ""), (8, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (230, 230, 230), 1, cv2.LINE_AA); sheets[i_].append(row)
for i_, nm_ in enumerate(("eye0.sheet.clean.png", "eye0.sheet.rims.png")):
    if sheets[i_]:
        wd = max(r_.shape[1] for r_ in sheets[i_]); cv2.imwrite(os.path.join(OUT_, nm_), np.concatenate([cv2.copyMakeBorder(r_, 0, 0, 0, wd - r_.shape[1], cv2.BORDER_CONSTANT, value=(40, 40, 40)) for r_ in sheets[i_]], axis=0))
_json.dump(out, open(sys.argv[2], "w"), indent=1)

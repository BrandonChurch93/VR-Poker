# B7937 5 (b), (c): THE READ BY THE HEAD'S OWN FACES, ROUGH AT THE LAUGH. Rule, forecasts and what makes it a miss in B7937_5_0_...md (lines 75 to 142),
# pushed BEFORE this tool and before any start. By file: it starts nothing, makes no head, opens no copy, writes only its json. b7920.e0.py's own lines
# down to its maps are kept (they lay MY boxes for B2: the cheek as carried, the jaw by (e0) from film's rest box). Z=<the still of the scratch head Z> is
# read ONLY for WHERE the px are: a px is a BOX'S when Z's marked channel over the twin's, BEFORE TONE, is under 0.75, the twin's lightness before tone
# is over 0.02 and no channel is at the top on the twin or on M. BOXES=cheek:g,jaw:b,under:r as the make had them. CELL=roughLaugh.
# TRIAL=1: NO Z is read: a made-up Z stands in (the twin's px before tone with my own laid boxes times 0.5 in their channels; the under's = the jaw's
# moved 20 px down): it proves the tool runs and gives back (e0)'s own figures; it is NOT a reading and says so in its json.
# B7920 3: THE JAW'S MAP AGAIN WITH NO FLOW IN IT ANYWHERE (e0), AND WHAT B7920 3 (a), (b), (d), (e) ASK. Rule, the allowance and forecasts in
# B7920_3_0_THE_MAP_FROM_THE_MARKS_WHAT_WENT_INTO_IT_AN_E0_WITH_NO_FLOW_THE_ALLOWANCE_WRITTEN_FIRST_NOT_BLIND_NO_START.md. Pushed BEFORE it is run.
# It starts nothing, runs no test, types no line, makes no head file, opens NO copy, writes only its json.
# What went into (e) at 3:16 PM: the mark was picked only on px the CARRIED layout called skin (the ride and flow of the lit picture, as a mask), the laid
# box was cut by that mask, and rough's rest box was itself carried by the flow from film's rest. HERE (e0): each mark is picked over the WHOLE frame
# (unburnt px, twin's lightness over 0.02; red over green of drawn over twin under 0.93, green under 1.15; largest piece); the map (six numbers, ECC, affine)
# is fitted to the mark's depth picture (1 less that ratio, cut at 0.25, within 6 px of the filled mark); the box is FILM's rest box, laid at rest by the
# fit of the head (fit.npz: no flow), mapped onto film's laugh AND onto rough's laugh AND rough's rest; the laid box is cut by nothing but burnt px.
# The marks are SEEN on two lit stills (drawn M over the twin, the same frame): lit stills DO go in; a flow does not.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b5 = open(os.path.join(here, "b7852.tried.py")).read().split("\n")
q0 = next(i for i, l in enumerate(b5) if l.startswith("import os, sys, math")); q1 = next(i for i, l in enumerate(b5) if l.startswith("for name, spec in ((k[5:]"))
exec("\n".join(b5[q0 + 1:q1]))
import json as _json
out = {"what": "B7937 5 (b): the read by the head's own faces, rough at the laugh: where Z's marks are, against my laid boxes, and the figures on the twin and on drawn M | was: B7920 3: the jaw's box laid by a six-number map of its painted mark with no flow in it anywhere (e0): the six numbers, the px fitted, the count in 100, the laid box's area over rest beside the mark's px over rest, the trial at rest, the figures with the cheek's two ends"}
k3 = np.ones((3, 3), np.uint8)
def piece_(sel, okk):
    m_ = np.zeros(okk.shape, np.uint8); m_[okk] = sel.astype(np.uint8); n_, lab, st, cen = cv2.connectedComponentsWithStats(m_, connectivity=8)
    if n_ < 2: return np.zeros(okk.shape, bool)
    return lab == (1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])))
def fill_(m_):
    c_ = cv2.morphologyEx(m_.astype(np.uint8), cv2.MORPH_CLOSE, k3); cn = cv2.findContours(c_, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[-2]
    g_ = np.zeros(c_.shape, np.uint8); cv2.drawContours(g_, cn, -1, 1, -1); return g_ > 0
def mid_(m_):
    py_, px_ = np.nonzero(m_); return np.array([px_.mean(), py_.mean()])
C = {}
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("CELL.")):
    pa = spec[0]
    if pa == arg["A"]: mp = {k: a.astype(np.float32) for k, a in LAY.items()}
    else: ride_, mp, info_ = carry(pa)
    sp = mp["sp"] > 0.5; nr = ~(mp["rep"] > 0.5); Ms = [sp & inbox(mp["x"], mp["y"], BB), sp & inbox(mp["x"], mp["y"], CB) & nr]
    St, Sd = rd(pa), rd(arg["DRAWN." + name]); pt, pd_ = backl(lin(St)), backl(lin(Sd)); unb = (St.max(2) < 254.5) & (Sd.max(2) < 254.5)
    ok0 = unb & ((pt @ W) > 0.02); qd = pd_[ok0] / np.maximum(pt[ok0], 1e-9); rg = qd[:, 0] / np.maximum(qd[:, 1], 1e-9); sel = (rg < 0.93) & (qd[:, 1] < 1.15)
    mD = piece_(sel, ok0); mF = fill_(mD); Dm = np.zeros(ok0.shape, np.float32); Dm[ok0] = np.where(qd[:, 1] < 1.15, np.clip(1 - rg, 0, 0.25), 0)
    Dm[~(cv2.dilate(mF.astype(np.uint8), np.ones((13, 13), np.uint8)) > 0)] = 0; q = pd_[:, :, 0] / np.maximum(pt[:, :, 0], 1e-9)
    C[name] = {"St": St, "Sd": Sd, "sp": sp, "Ms": Ms, "unb": unb, "mD": mD, "mF": mF, "Dm": Dm, "q": q}
    o = {"THE MARK, whole frame: px picked in all; px in the largest piece; px filled; px of the depth picture fitted (over 0); px of the largest piece the carried layout does NOT call skin": [int(sel.sum()), int(mD.sum()), int(mF.sum()), int((Dm > 0).sum()), int((mD & ~sp).sum())], "the mark's middle x, y": r4(mid_(mD))}
    out["mark " + name] = o; print(name, "|", _json.dumps(o))
def emap(a, b):
    off = mid_(C[b]["mD"]) - mid_(C[a]["mD"]); Wm = np.float32([[1, 0, off[0]], [0, 1, off[1]]])
    try: cc, Wm = cv2.findTransformECC(C[a]["Dm"], C[b]["Dm"], Wm, cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 300, 1e-7), None, 5)
    except cv2.error as e_: return None, None, str(e_)[:120]
    return Wm, float(cc), None
def laid(m_, Wm): return cv2.warpAffine(m_.astype(np.uint8), Wm, (m_.shape[1], m_.shape[0]), flags=cv2.INTER_NEAREST) > 0
def mvd(m_, d, sp): return (cv2.warpAffine(m_.astype(np.uint8), np.float32([[1, 0, d[0]], [0, 1, d[1]]]), (m_.shape[1], m_.shape[0]), flags=cv2.INTER_NEAREST) > 0) & sp
def two(S_, ck, jw, unb): return (lambda c, j_: [float((c[0] / c[1]) / (j_[0] / j_[1])), float((c @ W) / (j_ @ W))])(kept(S_[ck & unb].astype(np.float64)), kept(S_[jw & unb].astype(np.float64)))
CK = {"filmLaugh": (2, 0), "roughLaugh": (2, -1)}
cell_ = arg.get("CELL", "roughLaugh"); Cc = C[cell_]; St, Sd, unb = Cc["St"], Cc["Sd"], Cc["unb"]; pt = backl(lin(St)); Lt_ = pt @ W; okp = Lt_ > 0.02
Wm, cc, err = emap("filmRest", cell_); je = laid(C["filmRest"]["Ms"][1], Wm) if Wm is not None else np.zeros(unb.shape, bool); ca = Cc["Ms"][0]
MINE = {"cheek": ca, "jaw": je}; LEAST = {"cheek": 180, "jaw": 190, "under": 60}; specs = [t.split(":") for t in arg["BOXES"].split(",")]; TRIAL = arg.get("TRIAL", "0") == "1"
if TRIAL:
    pz = pt.copy(); Sz = St.copy(); fake = {"cheek": ca, "jaw": je, "under": mvd(je, (0, 20), np.ones(unb.shape, bool))}
    for nm_, c_ in specs: pz[fake[nm_], "rgb".index(c_)] *= 0.5
    out["TRIAL"] = "NOT A READING: no still of Z was read; a made-up Z (my own laid boxes times 0.5) stands in"
else:
    Sz = rd(arg["Z"]); pz = backl(lin(Sz))
BXm = {}; res = {}; allp = np.zeros(unb.shape, bool)
for nm_, c_ in specs:
    ci_ = "rgb".index(c_); ratio = pz[:, :, ci_] / np.maximum(pt[:, :, ci_], 1e-9); pk = okp & (ratio < 0.75) & unb; o = {"channel": c_}
    n_, lab, st, cen = cv2.connectedComponentsWithStats(pk.astype(np.uint8), connectivity=8); big = (lab == (1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])))) if n_ > 1 else np.zeros(unb.shape, bool)
    o["px picked (unburnt); px in the largest piece; pieces; the largest in 100 of picked"] = [int(pk.sum()), int(big.sum()), int(n_ - 1), round(100.0 * big.sum() / max(pk.sum(), 1), 2)]
    near_ = cv2.dilate(pk.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0; o["px of soft edge (0.75 to 0.90) within 3 px of the picked"] = int((okp & unb & near_ & (ratio >= 0.75) & (ratio < 0.90)).sum())
    din_ = cv2.distanceTransform(big.astype(np.uint8), cv2.DIST_L2, 3); o["the ratio 3 px in or deeper: px; median; 10th and 90th of 100"] = [int((din_ >= 3).sum())] + (r4([np.median(ratio[din_ >= 3]), np.percentile(ratio[din_ >= 3], 10), np.percentile(ratio[din_ >= 3], 90)]) if (din_ >= 3).any() else [])
    dfar = cv2.distanceTransform((~big).astype(np.uint8), cv2.DIST_L2, 3); o["ELSEWHERE: picked px over 40 px from the largest piece: px; in 100 of picked"] = [int((pk & (dfar > 40)).sum()), round(100.0 * (pk & (dfar > 40)).sum() / max(pk.sum(), 1), 2)]
    # MENDED after the trial (4:11 PM): a channel at the top reads BELOW NOTHING before tone (backl gives -0.05 to -2.35), so "every px under 0.75" took in
    # 1,591 burnt px all over the frame. A burnt px's ratio cannot be read at all. The box's px for B5 and C6 are now the px INSIDE ITS OUTLINE: the largest
    # piece closed over gaps of 6 px (7 by 7), burnt or not. Beside it, unruled: the px within 3 px of the picked that are at the top.
    every = cv2.morphologyEx(big.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)) > 0
    o["BURNT: px inside the box's outline (the largest piece closed over 6 px, burnt or not); in 100 of them at the top on the twin; on drawn M"] = [int(every.sum())] + r4([100.0 * (St[every].max(1) >= 254.5).mean() if every.any() else 0, 100.0 * (Sd[every].max(1) >= 254.5).mean() if every.any() else 0])
    o["beside, unruled: px within 3 px of the picked; of them at the top on the twin; on drawn M"] = [int(near_.sum()), int((near_ & (St.max(2) >= 254.5)).sum()), int((near_ & (Sd.max(2) >= 254.5)).sum())]
    if big.any(): o["the largest piece's middle x, y; its bounds x0, x1, y0, y1"] = [r4(mid_(big)), [int(v) for v in (np.nonzero(big)[1].min(), np.nonzero(big)[1].max(), np.nonzero(big)[0].min(), np.nonzero(big)[0].max())]]
    if nm_ in MINE and big.any() and MINE[nm_].any():
        mm_ = MINE[nm_] & unb & okp; o["B2 against my laid box (" + ("as carried" if nm_ == "cheek" else "by (e0) from film's rest box") + "): its px; px in both over px in either; the middles apart, px"] = [int(mm_.sum())] + r4([(big & mm_).sum() / max((big | mm_).sum(), 1), float(np.hypot(*(mid_(big) - mid_(mm_))))])
    v_ = []
    if pk.sum() < LEAST[nm_]: v_.append("TOO FEW PX (C3): %d under %d: its figures are NOT by faces" % (int(pk.sum()), LEAST[nm_]))
    if pk.any() and big.sum() < 0.90 * pk.sum(): v_.append("SPLIT (C4)")
    if pk.any() and (pk & (dfar > 40)).sum() > 0.02 * pk.sum(): v_.append("ELSEWHERE (C5): MISS for this box")
    if every.any() and max((St[every].max(1) >= 254.5).mean(), (Sd[every].max(1) >= 254.5).mean()) > 0.05: v_.append("BURNT (C6)")
    o["BY THE RULES WRITTEN BEFORE"] = v_ or ["clean"]; BXm[nm_] = big; allp |= pk; res[nm_] = o; out["box " + nm_] = o; print(nm_, "|", _json.dumps(o))
farp = ~(cv2.dilate(allp.astype(np.uint8), np.ones((13, 13), np.uint8)) > 0); b0 = 100.0 * float((np.abs(Sz[:, :, 1] - St[:, :, 1])[farp] > 8).mean())
o = {"B0 THE SAME FRAME: px more than 6 px from every box; in 100 whose green is off the twin's by over 8 levels": [int(farp.sum()), round(b0, 4)], "BY THE RULE WRITTEN BEFORE (C2: over 2 in 100 is a MISS)": "MISS: not the twin's frame: NO figure stands" if b0 > 2 else "the same frame"}
if "cheek" in BXm and "jaw" in BXm and BXm["cheek"].any() and BXm["jaw"].any():
    for n2_, S_ in (("the twin", St), ("drawn M", Sd)):
        f2 = two(S_, BXm["cheek"], BXm["jaw"], unb); o["B3 " + n2_ + ": part one (cheek's red over green over the jaw's), part two (cheek's lightness over the jaw's), in levels, boxes BY FACES"] = r4(f2)
        if "under" in BXm and BXm["under"].any(): o["B3 " + n2_ + ": part three's lightness (the jaw's over the under's), in levels, boxes BY FACES"] = round(float((kept(S_[BXm["jaw"] & unb].astype(np.float64)) @ W) / (kept(S_[BXm["under"] & unb].astype(np.float64)) @ W)), 4)
        if ca.any() and je.any(): o["beside, " + n2_ + ": parts one and two on MY laid boxes (cheek as carried, jaw by (e0))"] = r4(two(S_, ca, je, unb))
if "cheek" in BXm and BXm["cheek"].any():
    ck_ = BXm["cheek"] & unb; o["B4 the cheek box's own levels (lightness, 0 to 255): the twin's median; drawn M's; M less the twin px by px, median"] = r4([np.median((St @ W)[ck_]), np.median((Sd @ W)[ck_]), np.median(((Sd - St) @ W)[ck_])])
out["the frame and the figures"] = o; print("figures |", _json.dumps(o)); _json.dump(out, open(sys.argv[2], "w"), indent=1)

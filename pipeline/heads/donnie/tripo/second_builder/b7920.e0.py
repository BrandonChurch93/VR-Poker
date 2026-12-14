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
out = {"what": "B7920 3: the jaw's box laid by a six-number map of its painted mark with no flow in it anywhere (e0): the six numbers, the px fitted, the count in 100, the laid box's area over rest beside the mark's px over rest, the trial at rest, the figures with the cheek's two ends"}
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
for a, b in (("filmRest", "filmLaugh"), ("filmRest", "roughLaugh"), ("roughRest", "roughLaugh"), ("filmRest", "roughRest"), ("roughRest", "filmRest")):
    Wm, cc, err = emap(a, b); o = {}
    if Wm is None: o["THE MAP FAILED"] = err; out[a + " to " + b] = o; print(a, "to", b, "|", _json.dumps(o)); continue
    box = C[a]["Ms"][1]; je = laid(box, Wm); mk = laid(C[a]["mD"], Wm); unb = C[b]["unb"]; det = abs(Wm[0, 0] * Wm[1, 1] - Wm[0, 1] * Wm[1, 0])
    o["(a) THE SIX NUMBERS (x' = n1 x + n2 y + n3; y' = n4 x + n5 y + n6); likeness of the two depth pictures under it"] = [[round(float(t), 4) for t in Wm.ravel()], round(cc, 4)]
    o["stretch along x, along y; the turn between the two axes laid, degrees (90 is no shear)"] = r4([np.hypot(Wm[0, 0], Wm[1, 0]), np.hypot(Wm[0, 1], Wm[1, 1]), math.degrees(math.acos(max(-1, min(1, (Wm[0, 0] * Wm[0, 1] + Wm[1, 0] * Wm[1, 1]) / (np.hypot(Wm[0, 0], Wm[1, 0]) * np.hypot(Wm[0, 1], Wm[1, 1]))))))])
    o["(b) THE COUNT: laid box px read (unburnt); IN 100 seen unpainted (red over 0.95); in 100 of the laid box inside the filled mark"] = [int((je & unb).sum())] + r4([100 * (C[b]["q"][je & unb] > 0.95).mean(), 100 * (je & C[b]["mF"]).sum() / max(je.sum(), 1)])
    A1 = [float(det), float(je.sum() / max(box.sum(), 1))]; A2 = [float(C[b]["mD"].sum() / max(C[a]["mD"].sum(), 1)), float(C[b]["mF"].sum() / max(C[a]["mF"].sum(), 1))]
    o["(b) THE LAID BOX'S AREA OVER ITS AREA AT REST: by the map's six numbers; by px laid over px at rest"] = r4(A1)
    o["(b) THE MARK'S PAINTED PX, TO over FROM: picked; filled"] = r4(A2)
    o["(b) HOW FAR APART: the map's area less the mark's picked; less the mark's filled; px laid less picked; less filled"] = r4([A1[0] - A2[0], A1[0] - A2[1], A1[1] - A2[0], A1[1] - A2[1]])
    o["the FROM mark laid by the map against the TO mark: px in both over px in either; its middle off the TO mark's, px"] = r4([(mk & C[b]["mD"]).sum() / max((mk | C[b]["mD"]).sum(), 1), float(np.hypot(*(mid_(C[b]["mD"]) - mid_(mk))))])
    ca = C[b]["Ms"][0]; ends = [("cheek as carried", ca)] + ([("cheek moved 2 px", mvd(ca, CK[b], C[b]["sp"]))] if b in CK else [])
    for nm_, S_ in (("TWIN", C[b]["St"]), ("DRAWN", C[b]["Sd"])):
        o[nm_ + ": part one, part two, the jaw by (e0): " + "; ".join(e_[0] for e_ in ends)] = [r4(two(S_, e_[1], je, unb)) for e_ in ends]
        if b not in CK: o[nm_ + ": THE TRIAL AT REST: part one, part two with the TO still's own box as laid; (e0) less that"] = [r4(two(S_, ca, C[b]["Ms"][1], unb)), r4(np.array(two(S_, ca, je, unb)) - np.array(two(S_, ca, C[b]["Ms"][1], unb)))]
    out[a + " to " + b] = o; print(a, "to", b, "|", _json.dumps(o))
_json.dump(out, open(sys.argv[2], "w"), indent=1)

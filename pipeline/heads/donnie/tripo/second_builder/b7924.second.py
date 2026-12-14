# (B7924 4: b7920.e0.py's marks and map, then two checks on px the fit did not use; rule and forecasts in B7924_4_0_... BEFORE the run.)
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
out = {"what": "B7924 4: a second mark the fit did not use: (A) the cheek's own mark under the jaw's map; (B) the jaw's mark with one half hidden from the fit, the map checked on the hidden half | was B7920 3: the jaw's box laid by a six-number map of its painted mark with no flow in it anywhere (e0): the six numbers, the px fitted, the count in 100, the laid box's area over rest beside the mark's px over rest, the trial at rest, the figures with the cheek's two ends"}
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
    ql_ = (pd_[ok0] @ W) / np.maximum(pt[ok0] @ W, 1e-9); cD = piece_(ql_ > 1.15, ok0)
    C[name] = {"St": St, "Sd": Sd, "sp": sp, "Ms": Ms, "unb": unb, "mD": mD, "mF": mF, "Dm": Dm, "q": q, "cD": cD}
    o = {"THE MARK, whole frame: px picked in all; px in the largest piece; px filled; px of the depth picture fitted (over 0); px of the largest piece the carried layout does NOT call skin": [int(sel.sum()), int(mD.sum()), int(mF.sum()), int((Dm > 0).sum()), int((mD & ~sp).sum())], "the mark's middle x, y": r4(mid_(mD))}
    out["mark " + name] = o; print(name, "|", _json.dumps(o))
def emap(a, b, hide=None):
    off = mid_(C[b]["mD"]) - mid_(C[a]["mD"]); Wm = np.float32([[1, 0, off[0]], [0, 1, off[1]]])
    try: cc, Wm = cv2.findTransformECC(C[a]["Dm"], C[b]["Dm"], Wm, cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 300, 1e-7), None if hide is None else (~hide).astype(np.uint8) * 255, 5)
    except cv2.error as e_: return None, None, str(e_)[:120]
    return Wm, float(cc), None
def laid(m_, Wm): return cv2.warpAffine(m_.astype(np.uint8), Wm, (m_.shape[1], m_.shape[0]), flags=cv2.INTER_NEAREST) > 0
def two(S_, ck, jw, unb): return (lambda c, j_: [float((c[0] / c[1]) / (j_[0] / j_[1])), float((c @ W) / (j_ @ W))])(kept(S_[ck & unb].astype(np.float64)), kept(S_[jw & unb].astype(np.float64)))
iou_ = lambda p_, q_: float((p_ & q_).sum() / max((p_ | q_).sum(), 1))
gy_, gx_ = np.mgrid[0:C["filmRest"]["mD"].shape[0], 0:C["filmRest"]["mD"].shape[1]]
for a, b in (("filmRest", "filmLaugh"), ("filmRest", "roughLaugh"), ("filmRest", "roughRest")):
    Wm, cc, err = emap(a, b); o = {}; box = C[a]["Ms"][1]; unb = C[b]["unb"]; je = laid(box, Wm); mk = laid(C[a]["mD"], Wm); ca = C[b]["Ms"][0]; f0 = np.array(two(C[b]["Sd"], ca, je, unb)); m0 = mid_(je)
    ck = laid(C[a]["cD"], Wm); off = mid_(C[b]["cD"]) - mid_(C[a]["cD"]); sh = laid(C[a]["cD"], np.float32([[1, 0, off[0]], [0, 1, off[1]]]))
    o["(A) THE CHEEK'S MARK (not used by the fit): px at FROM, at TO; laid by the JAW's map against the seen one, px in both over px in either; its middle off the seen one's, px; the same mark merely SHIFTED onto the seen one's middle, px in both over px in either; that shift dx, dy"] = [int(C[a]["cD"].sum()), int(C[b]["cD"].sum()), round(iou_(ck, C[b]["cD"]), 4), round(float(np.hypot(*(mid_(C[b]["cD"]) - mid_(ck)))), 2), round(iou_(sh, C[b]["cD"]), 4), r4(off)]
    o["the jaw's mark, for scale: its middle moved dx, dy from FROM to TO"] = r4(mid_(C[b]["mD"]) - mid_(C[a]["mD"]))
    cb = mid_(C[b]["mD"]); o["(B) the full fit: the laid jaw mark against the seen one, px in both over px in either; drawn M part one, part two (cheek as carried)"] = [round(iou_(mk, C[b]["mD"]), 4), r4(f0)]
    for nm_, hide in (("the LEFT half hidden", gx_ < cb[0]), ("the RIGHT half hidden", gx_ >= cb[0]), ("the UPPER half hidden", gy_ < cb[1]), ("the LOWER half hidden", gy_ >= cb[1])):
        Wh, ch, eh = emap(a, b, hide)
        if Wh is None: o["(B) " + nm_] = "THE MAP FAILED " + eh; continue
        jh = laid(box, Wh); mh = laid(C[a]["mD"], Wh); fh = np.array(two(C[b]["Sd"], ca, jh, unb))
        o["(B) " + nm_ + ": px of the seen mark hidden; ON THE HIDDEN HALF the laid mark against the seen one, px in both over px in either: this fit, the full fit; the laid BOX's middle off the full fit's, px; box against the full fit's box, px in both over px in either; part one, part two less the full fit's"] = [int((C[b]["mD"] & hide).sum()), round(iou_(mh & hide, C[b]["mD"] & hide), 4), round(iou_(mk & hide, C[b]["mD"] & hide), 4), round(float(np.hypot(*(mid_(jh) - m0))), 2), round(iou_(jh, je), 4), r4(fh - f0)]
    out[a + " to " + b] = o; print(a, "to", b, "|", _json.dumps(o))
_json.dump(out, open(sys.argv[2], "w"), indent=1)

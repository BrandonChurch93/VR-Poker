# B7917 5 (ii), (iii): THE LAUGH'S JAW AND CHEEK WITH THE LAYOUT MOVED BY WHAT THE PAINT GIVES: THE COUNT IN 100 AND THE FIGURES. Rule and forecasts in
# B7917_5_0_MY_RULE_FOR_HELD_AFTER_THE_MOVE_NOT_BLIND_AND_THE_FORECASTS_BEFORE_THE_COUNT_NO_START.md. Pushed BEFORE it is run.
# It starts nothing, runs no test, types no line, makes no head file, opens NO copy, writes only its json. The lines are b7911.bymark.py's.
# For each laugh still pair (twin, drawn M), for the JAW box three ways: (a) as carried; (m) moved by the whole px the paint gave (film 9 right, 8 up;
# rough 8 right, 5 up); (e) the rest box laid by the six-number map of the mark. For the CHEEK box two ways: (a); (m) moved 2 px right (film), 2 right
# 1 up (rough). THE COUNT: of the box's px read, the share SEEN UNPAINTED: jaw, drawn over twin on red (px before tone) over 0.95; cheek, under 1.10.
# (Every px of a box is laid painted: at rest 0.988 to 1.000 of the jaw box and all of the cheek box.) THE FIGURES: parts one and two, twin and drawn.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b5 = open(os.path.join(here, "b7852.tried.py")).read().split("\n")
q0 = next(i for i, l in enumerate(b5) if l.startswith("import os, sys, math")); q1 = next(i for i, l in enumerate(b5) if l.startswith("for name, spec in ((k[5:]"))
exec("\n".join(b5[q0 + 1:q1]))
import json as _json
out = {"what": "B7917 5 (iii): the laugh's jaw and cheek with the layout moved: the count in 100 laid painted and seen unpainted, and the figures, for the box as carried, moved by whole px, and laid by the mark's map (e)"}
def piece_(sel, okk):
    m_ = np.zeros(okk.shape, np.uint8); m_[okk] = sel.astype(np.uint8); n_, lab, st, cen = cv2.connectedComponentsWithStats(m_, connectivity=8)
    if n_ < 2: return np.zeros(okk.shape, bool)
    return lab == (1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])))
def fill_(m_, sp):
    c_ = cv2.morphologyEx(m_.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); cn = cv2.findContours(c_, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[-2]
    g_ = np.zeros(c_.shape, np.uint8); cv2.drawContours(g_, cn, -1, 1, -1); return (g_ > 0) & sp
def mid_(m_):
    py, px_ = np.nonzero(m_); return np.array([px_.mean(), py.mean()])
C = {}
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("CELL.")):
    pa = spec[0]; tier = "film" if name.startswith("film") else "rough"
    if pa == arg["A"]: mp = {k: a.astype(np.float32) for k, a in LAY.items()}
    else: ride_, mp, info_ = carry(pa)
    sp = mp["sp"] > 0.5; nr = ~(mp["rep"] > 0.5); Ms = [sp & inbox(mp["x"], mp["y"], BB), sp & inbox(mp["x"], mp["y"], CB) & nr, sp & inbox(mp["x"], mp["y"], TB) & nr]
    St, Sd = rd(pa), rd(arg["DRAWN." + name]); pt, pd_ = backl(lin(St)), backl(lin(Sd)); unb = (St.max(2) < 254.5) & (Sd.max(2) < 254.5)
    okk = sp & unb & ((pt @ W) > 0.02); qd = pd_[okk] / np.maximum(pt[okk], 1e-9); rg = qd[:, 0] / np.maximum(qd[:, 1], 1e-9)
    mD = piece_((rg < 0.93) & (qd[:, 1] < 1.15), okk); mF = fill_(mD, sp); Dm = np.zeros(okk.shape, np.float32); Dm[okk] = np.where(qd[:, 1] < 1.15, np.clip(1 - rg, 0, 0.25), 0)
    Dm[~(cv2.dilate(mF.astype(np.uint8), np.ones((13, 13), np.uint8)) > 0)] = 0
    C[name] = {"St": St, "Sd": Sd, "sp": sp, "Ms": Ms, "unb": unb, "mD": mD, "mF": mF, "Dm": Dm}
    print(name, "| the mark as drawn: px picked, px filled; its middle x, y; the box as carried: px, share inside the mark |", int(mD.sum()), int(mF.sum()), r4(mid_(mD)), int(Ms[1].sum()), round(float((Ms[1] & mF).sum() / max(Ms[1].sum(), 1)), 4))
def emap(a, b):
    off = mid_(C[b]["mD"]) - mid_(C[a]["mD"]); Wm = np.float32([[1, 0, off[0]], [0, 1, off[1]]])
    try: cc, Wm = cv2.findTransformECC(C[a]["Dm"], C[b]["Dm"], Wm, cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 300, 1e-7), None, 5)
    except cv2.error as e_: return None, None, str(e_)[:120]
    return Wm, float(cc), None
def laid(a, b, m_, Wm): return (cv2.warpAffine(m_.astype(np.uint8), Wm, (m_.shape[1], m_.shape[0]), flags=cv2.INTER_NEAREST) > 0) & C[b]["sp"]
def fours(b, cheek, jaw, under):
    r = {}
    for nm_, S_ in (("TWIN", C[b]["St"]), ("DRAWN", C[b]["Sd"])): r[nm_] = np.array(four(kept(S_[cheek & C[b]["unb"]].astype(np.float64)), kept(S_[jaw & C[b]["unb"]].astype(np.float64)), kept(S_[under & C[b]["unb"]].astype(np.float64))))
    return r
def run(a, b, what):
    Wm, cc, err = emap(a, b); o = {"what": what}
    if Wm is None: o["THE MAP FAILED"] = err; print(a, "to", b, "|", _json.dumps(o)); return o
    je, ue, mk = laid(a, b, C[a]["Ms"][1], Wm), laid(a, b, C[a]["Ms"][2], Wm), laid(a, b, C[a]["mD"], Wm); left = mid_(C[b]["mD"]) - mid_(mk); far = float(np.hypot(left[0], left[1])); ins = float((je & C[b]["mF"]).sum() / max(je.sum(), 1))
    o["the map: its six numbers; the likeness of the two depth pictures under it (1 is the same)"] = [r4(Wm.ravel()), round(cc, 4)]
    o["the map's stretch: along x, along y, the area's factor"] = r4([np.hypot(Wm[0, 0], Wm[1, 0]), np.hypot(Wm[0, 1], Wm[1, 1]), abs(Wm[0, 0] * Wm[1, 1] - Wm[0, 1] * Wm[1, 0])])
    o["THE TRY: (e)'s jaw box px; share inside the mark as drawn; the carried mark lies off the mark by dx, dy; px; carried mark against mark, px in both over px in either; HELD"] = [int(je.sum()), round(ins, 4), r4(left), round(far, 2), round(float((mk & C[b]["mD"]).sum() / max((mk | C[b]["mD"]).sum(), 1)), 4), bool(ins >= 0.95 and far <= 1.5)]
    o["the box as carried (a) on the TO still: px; share inside the mark; (e) against (a), px in both over px in either"] = [int(C[b]["Ms"][1].sum()), round(float((C[b]["Ms"][1] & C[b]["mF"]).sum() / max(C[b]["Ms"][1].sum(), 1)), 4), round(float((je & C[b]["Ms"][1]).sum() / max((je | C[b]["Ms"][1]).sum(), 1)), 4)]
    fa, fe, fj = fours(b, C[b]["Ms"][0], C[b]["Ms"][1], C[b]["Ms"][2]), fours(b, C[b]["Ms"][0], je, ue), fours(b, C[b]["Ms"][0], je, C[b]["Ms"][2])
    for nm_ in ("TWIN", "DRAWN"):
        o[nm_ + ": one, two, three lightness, three red over green: (a) as carried; (e) jaw and under by the map (under NOT HELD by name); (e) less (a)"] = [r4(fa[nm_]), r4(fe[nm_]), r4(fe[nm_] - fa[nm_])]
        o[nm_ + ": the same with the jaw by (e) and the under as carried (a): the four"] = r4(fj[nm_])
    o["under box by the map: px"] = int(ue.sum()); print(a, "to", b, "|", _json.dumps(o)); return o
MV = {"film": {"jaw": (9, -8), "cheek": (2, 0)}, "rough": {"jaw": (8, -5), "cheek": (2, -1)}}
def mvd(m_, d, sp): return (cv2.warpAffine(m_.astype(np.uint8), np.float32([[1, 0, d[0]], [0, 1, d[1]]]), (m_.shape[1], m_.shape[0]), flags=cv2.INTER_NEAREST) > 0) & sp
def redq(b):
    pt, pd_ = backl(lin(C[b]["St"])), backl(lin(C[b]["Sd"])); return pd_[:, :, 0] / np.maximum(pt[:, :, 0], 1e-9)
for tier, a, b in (("film", "filmRest", "filmLaugh"), ("rough", "roughRest", "roughLaugh")):
    Wm, cc, err = emap(a, b); q = redq(b); unb = C[b]["unb"]; sp = C[b]["sp"]; o = {}
    J = {"(a) as carried": C[b]["Ms"][1], "(m) moved by whole px": mvd(C[b]["Ms"][1], MV[tier]["jaw"], sp), "(e) by the mark's map": laid(a, b, C[a]["Ms"][1], Wm)}
    K = {"(a) as carried": C[b]["Ms"][0], "(m) moved by whole px": mvd(C[b]["Ms"][0], MV[tier]["cheek"], sp)}
    for k, m_ in J.items(): o["JAW " + k + ": px read; IN 100 seen unpainted (red over 0.95); share inside the mark as drawn; the seen paint on red, median"] = [int((m_ & unb).sum())] + r4([100 * (q[m_ & unb] > 0.95).mean(), (m_ & C[b]["mF"]).sum() / max(m_.sum(), 1), np.median(q[m_ & unb])])
    for k, m_ in K.items(): o["CHEEK " + k + ": px read; IN 100 seen unpainted (red under 1.10); the seen paint on red, median"] = [int((m_ & unb).sum())] + r4([100 * (q[m_ & unb] < 1.10).mean(), np.median(q[m_ & unb])])
    two = lambda S_, ck, jw: r4((lambda c, j_: [(c[0] / c[1]) / (j_[0] / j_[1]), (c @ W) / (j_ @ W)])(kept(S_[ck & unb].astype(np.float64)), kept(S_[jw & unb].astype(np.float64))))
    for nm_, S_ in (("TWIN", C[b]["St"]), ("DRAWN", C[b]["Sd"])):
        o[nm_ + ": part one, part two: cheek (a) jaw (a); cheek (m) jaw (m); cheek (m) jaw (e); cheek (a) jaw (e)"] = [two(S_, K["(a) as carried"], J["(a) as carried"]), two(S_, K["(m) moved by whole px"], J["(m) moved by whole px"]), two(S_, K["(m) moved by whole px"], J["(e) by the mark's map"]), two(S_, K["(a) as carried"], J["(e) by the mark's map"])]
    out[b] = o; print(b, "|", _json.dumps(o))
_json.dump(out, open(sys.argv[2], "w"), indent=1)

# B7888 6, my own list, its first read by file: ROUGH's FILL BOUNDED FROM ABOVE, px by px, with no start. On a px the light with the felt at 0, less the
# bounce, is the fill and whatever direct light falls there. In film the fill is read (A less H) and on most of the cheek nothing is left over (B7876_6_1_1).
# So on the px where film has NO direct light (|the light with the felt at 0 less the bounce less the fill| under EPS) rough's (light less bounce) over
# rough's bounce is rough's fill over its bounce IF no direct light falls there in rough either; and at most that in any case (direct light is not under 0).
# Film's own numbers on the same px beside it. Pushed BEFORE it is run. No start, no test, no line typed, nothing painted; writes only its json.
# usage: as b7876.floor.py's (film: A, F0, N, H) with SR=, TWIN0=, TWINN= (rough: the twin, the felt at 0, the bounce at 0) and EPS=.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b7 = open(os.path.join(here, "b7827.why.py")).read().split("\n")
k0 = next(i for i, l in enumerate(b7) if l.startswith("import os, sys, math")); k1 = next(i for i, l in enumerate(b7) if l.startswith("for name, spec in ((k[5:]"))
exec("\n".join(b7[k0 + 1:k1]))
import json as _json
out = {"what": "B7888 6, own list: rough's fill bounded from above px by px, on the px where film has no direct light; film's own numbers beside it; no start"}
mp_ = {k: a.astype(np.float32) for k, a in LAY.items()}; spm = mp_["sp"] > 0.5; nr_ = ~(mp_["rep"] > 0.5); EPS = float(arg["EPS"])
NM = ("A", "F0", "N", "H", "SR", "TWIN0", "TWINN"); SS = {k: rd(arg[k]) for k in NM}; PP = {k: backl(lin(v)) for k, v in SS.items()}
def ks(a, b, v):
    t_ = np.clip((v - a) / (b - a), 0, 1); return t_ * t_ * (3 - 2 * t_)
MK = (1 - ks(0.048, 0.064, np.abs(mp_["x"]))) * ks(-0.155, -0.136, mp_["y"]) * (1 - ks(-0.074, -0.064, mp_["y"])); K0, KS = 0.550, 2.200
def press(P, m):
    o = np.maximum(P - K0, 0); new = K0 + o / (1 + o * KS); return np.where((P > K0) & (m > 1e-4), (1 - m) + m * new / np.maximum(P, 1e-9), 1.0)
def unpress(q, m):
    lo = q.copy(); hi = np.maximum(q, K0) + 50.0
    for _ in range(70):
        mid = (lo + hi) / 2; under = mid * press(mid, m) < q; lo = np.where(under, mid, lo); hi = np.where(under, hi, mid)
    return (lo + hi) / 2
QS = (0.05, 0.10, 0.25, 0.50, 0.75); qq = lambda v: r4(np.quantile(v, QS)) if len(v) else None; md_ = lambda v: round(float(np.median(v)), 4) if len(v) else None
for bn, m in (("cheek", spm & inbox(mp_["x"], mp_["y"], BB)), ("jaw", spm & inbox(mp_["x"], mp_["y"], CB) & nr_), ("under", spm & inbox(mp_["x"], mp_["y"], TB) & nr_)):
    ok = m.copy()
    for k in NM: ok = ok & (SS[k].max(2) < 254.5)
    mk = MK[ok]
    def un(p):
        q = p.max(1); P = unpress(q, mk); return p * (P / np.maximum(q, 1e-9))[:, None]
    U = {k: un(PP[k][ok]) @ W for k in NM}
    bF, fF, YF = U["A"] - U["N"], U["A"] - U["H"], U["F0"]; EF = YF - bF; dF = EF - fF          # film: bounce, fill, light with the felt at 0; what is over the bounce; direct
    bR, YR = U["SR"] - U["TWINN"], U["TWIN0"]; ER = YR - bR                                    # rough: bounce, light with the felt at 0; what is over the bounce
    nd = np.abs(dF) < EPS; sh = lambda a, b: a / np.maximum(b, 1e-9)
    o = {"px in the box; read (unburnt in all seven stills); of those, with NO direct light in film (under EPS)": [int(m.sum()), int(ok.sum()), int(nd.sum())], "EPS": EPS,
         "quantiles 5, 10, 25, 50, 75 in 100, the whole box": {
             "film: the fill READ over the bounce": qq(sh(fF, bF)), "film: (the light with the felt at 0 less the bounce) over the bounce": qq(sh(EF, bF)),
             "rough: (the light with the felt at 0 less the bounce) over the bounce": qq(sh(ER, bR)), "film: what is left (direct), lightness": qq(dF)},
         "on the px with NO direct light in film: medians": {
             "film: the fill READ over the bounce": md_(sh(fF, bF)[nd]), "film: (light less bounce) over the bounce": md_(sh(EF, bF)[nd]), "rough: (light less bounce) over the bounce: ROUGH'S FILL AT MOST": md_(sh(ER, bR)[nd]),
             "rough's the same: quantiles 5, 10, 25, 50, 75": qq(sh(ER, bR)[nd]),
             "rough less film, px by px: the bounce": md_((bR - bF)[nd]), "rough less film, px by px: the light with the felt at 0": md_((YR - YF)[nd]), "rough less film, px by px: light less bounce": md_((ER - EF)[nd]),
             "rough's (light less bounce) less film's fill READ: what direct light rough would need to hold the same fill": md_((ER - fF)[nd])}}
    out[bn] = o
    for k_, v_ in o.items(): print(bn, "|", k_, "|", _json.dumps(v_))
_json.dump(out, open(sys.argv[2], "w"), indent=1)

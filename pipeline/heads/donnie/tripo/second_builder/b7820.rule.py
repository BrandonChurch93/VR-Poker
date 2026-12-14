# B7820 2 and 3 (ii): THE WORKING RULE ON BURNT PX READ ON THE TWO SETTINGS; THE FALL OF LIGHT ON THE CHEEK BOX THAT BURNS NO PX.
# By sum on my four placed pictures as they stood; paint and light as factors on px before tone. NO copy opened; no start,
# nothing painted. Rules and forecasts F175 to F178 in B7820_0. Pushed BEFORE it is run. It writes only its json.
# usage: as b7816.burnt.py's (its lines up to the cells are run as they stand).
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(here, "b7816.burnt.py")).read().split("\n")
a0 = next(i for i, l in enumerate(src) if l.startswith("import os, sys")); a1 = next(i for i, l in enumerate(src) if l.startswith("names = list(CE)"))
exec("\n".join(src[a0:a1 + 1]))
out = {"what": "B7820 2 and 3 (ii): the working rule on burnt px on the two settings; the fall of light on the cheek box that burns no px; by sum; no start, nothing painted, no copy opened"}
RG4 = {s: [R1[s], R2[s], r3j[s][2], r3j[s][3]] for s in ("Rest", "Laugh")}; out["the ranges used: one, two, three's lightness, three's red over green"] = RG4
HALF = 0.00005; TOP = 254.5; OLD = 254.0; PN = ("one", "two", "three, lightness", "three, red over green"); r6 = lambda v: [None if t != t else round(float(t), 6) for t in v]
def mean_k(e, bo, thr=TOP):
    k = e[:, 1] >= 0.75 * np.median(e[:, 1])
    if bo: k = k & (e.max(-1) < thr)
    return e[k].mean(0) if k.any() else np.full(3, np.nan)
def encs(n, s, sc): st, PX, G, cnt = CE[n]; return enc(PX[0] * sc[0] * np.array([s[0], s[1], s[1]])), enc(PX[1] * sc[1] * np.array([s[2], s[3], s[3]])), enc(PX[2] * sc[2])
def four(nb, nc, nt): return [float(t) for t in ((nb[0] / nb[1]) / (nc[0] / nc[1]), (nb @ W) / (nc @ W), (nc @ W) / (nt @ W), (nc[0] / nc[1]) / (nt[0] / nt[1]))]
def rooms4(st, v): return [min(v[k] - RG4[st][k][0], RG4[st][k][1] - v[k]) for k in range(4)]
def read(n, s, sc=(1.0, 1.0, 1.0)):
    E = encs(n, s, sc); st = CE[n][0]; vi = four(*[mean_k(e, False) for e in E]); vo = four(*[mean_k(e, True) for e in E])
    return {"sh": [float((e.max(-1) >= TOP).mean()) for e in E], "n": [int((e.max(-1) >= TOP).sum()) for e in E], "sh254": [float((e.max(-1) >= OLD).mean()) for e in E], "in": vi, "out": vo, "rin": rooms4(st, vi), "rout": rooms4(st, vo), "top": float(E[0].max())}
def call(rs, parts):
    if any(max(r["sh"]) > 0.05 for r in rs.values()): return "BURNT: a box over 5 in 100; the read holds nothing"
    c = [(min(r["rin"][k], r["rout"][k]), n, PN[k]) for n, r in rs.items() for k in parts]
    if any(t[0] != t[0] for t in c): return "no px left in a box"
    lo = min(c); return ("HOLDS both ways" if lo[0] >= HALF else ("A TIE, not a hold" if lo[0] > -HALF else "FALLS")) + "; least room %.6f at %s, %s" % lo
def tell(s, sc=(1.0, 1.0, 1.0), full=True):
    rs = {n: read(n, s, sc) for n in names}; o = {"the three, by the rule": call(rs, (0, 1, 2)), "all four, by the rule": call(rs, (0, 1, 2, 3)), "burnt share of the cheek box at 255, by picture": {n: round(rs[n]["sh"][0], 4) for n in names}}
    if full:
        for n in names:
            r = rs[n]; o[n] = {"burnt share at 255: cheek box, jaw box, box under": r4(r["sh"]), "burnt px there": r["n"], "share at 254 or over": r4(r["sh254"]), "greatest level in the cheek box": round(r["top"], 2),
                               "one, two, three's lightness, three's red over green: burnt px in": r4(r["in"]), "the same, burnt px left out": r4(r["out"]), "rooms, burnt px in": r6(r["rin"]), "rooms, burnt px left out": r6(r["rout"])}
    return o
SL = [1.35, 1.65, 0.85, 1.0]; SB = [1.35, 1.65, 0.875, 0.9875]
out["(2) the rule on the two settings"] = {"the least setting": dict({"cheek red, cheek green-and-blue, jaw red, jaw green-and-blue": SL}, **tell(SL)), "the setting of (b)": dict({"cheek red, cheek green-and-blue, jaw red, jaw green-and-blue": SB}, **tell(SB))}
for k, v in out["(2) the rule on the two settings"].items(): print(k, json.dumps(v))
# (ii) the fall of light on the cheek box at which no px of it is burnt, the setting of (b) held
def clean(n, s_, thr): return float(enc(CE[n][1][0] * s_ * np.array([SB[0], SB[1], SB[1]])).max()) < thr
def sstar(n, thr):
    if clean(n, 1.0, thr): return 1.0
    lo, hi = 0.2, 1.0
    if not clean(n, lo, thr): return None
    for _ in range(40):
        mid = (lo + hi) / 2
        if clean(n, mid, thr): lo = mid
        else: hi = mid
    return math.floor(lo * 1e4) / 1e4
ST = {n: [sstar(n, TOP), sstar(n, OLD)] for n in names}; s255 = min(v[0] for v in ST.values()); s254 = min(v[1] for v in ST.values())
out["(ii) the factor on the cheek box's light at which no px of it is burnt, the setting of (b) held"] = {"by picture: at 255; at 254 or over": ST, "for all four: at 255; at 254 or over": [s255, s254], "CHECK no px burnt there on all four: at 255; at 254 or over": [all(clean(n, s255, TOP) for n in names), all(clean(n, s254, OLD) for n in names)]}
print(json.dumps(out["(ii) the factor on the cheek box's light at which no px of it is burnt, the setting of (b) held"]))
CRg = np.round(np.arange(1.25, 1.4501, 0.025), 4); CGg = np.round(np.arange(1.50, 1.8501, 0.025), 4); JRg = np.round(np.arange(0.84, 0.9601, 0.005), 4); JGg = np.round(np.arange(0.95, 1.0501, 0.0125), 4); shape = (len(CRg), len(CGg), len(JRg), len(JGg))
def search(sc):
    RMi = []; RMo = []; BS = []
    for n in names:
        st, PX, G, cnt = CE[n]
        EB = [[enc(PX[0] * sc[0] * np.array([float(r), float(g_), float(g_)])) for g_ in CGg] for r in CRg]; EC = [[enc(PX[1] * sc[1] * np.array([float(r), float(g_), float(g_)])) for g_ in JGg] for r in JRg]; et = enc(PX[2] * sc[2])
        bsh = np.array([[float((e.max(-1) >= TOP).mean()) for e in row] for row in EB]); csh = np.array([[float((e.max(-1) >= TOP).mean()) for e in row] for row in EC]); tsh = float((et.max(-1) >= TOP).mean())
        BS.append(np.broadcast_to(np.maximum(np.maximum(bsh[:, :, None, None], csh[None, None, :, :]), tsh), shape))
        for bo, RM in ((False, RMi), (True, RMo)):
            nb = np.array([[mean_k(e, bo) for e in row] for row in EB])[:, :, None, None, :]; nc = np.array([[mean_k(e, bo) for e in row] for row in EC])[None, None, :, :, :]; nt = mean_k(et, bo)
            V = [(nb[..., 0] / nb[..., 1]) / (nc[..., 0] / nc[..., 1]), (nb @ W) / (nc @ W), (nc @ W) / (nt @ W), (nc[..., 0] / nc[..., 1]) / (nt[0] / nt[1])]
            RM.append([np.broadcast_to(np.minimum(v - RG4[st][k][0], RG4[st][k][1] - v), shape) for k, v in enumerate(V)])
    three = np.minimum.reduce([RM[q][k] for RM in (RMi, RMo) for q in range(len(names)) for k in (0, 1, 2)]); half = np.minimum.reduce([RM[q][3] for RM in (RMi, RMo) for q in range(len(names))])
    bmax = np.maximum.reduce(BS); three = np.where(np.isnan(three), -9.0, three); half = np.where(np.isnan(half), -9.0, half); ok = (three >= HALF) & ~(bmax > 0.05)
    o = {"settings": int(three.size), "called BURNT (a box over 5 in 100)": int((bmax > 0.05).sum()), "hold the three by the rule": int(ok.sum()), "hold all four by the rule": int((ok & (half >= HALF)).sum())}
    if ok.any():
        hm = np.where(ok, half, -9.0); ix = tuple(int(t) for t in np.unravel_index(int(np.argmax(hm)), shape))
        o["the least miss of the half among those that hold the three (under 0: it holds)"] = round(float(-hm[ix]), 4); o["at cheek red, cheek green-and-blue, jaw red, jaw green-and-blue"] = [float(CRg[ix[0]]), float(CGg[ix[1]]), float(JRg[ix[2]]), float(JGg[ix[3]])]
        o["room of the three there"] = round(float(three[ix]), 6); o["greatest burnt share of a box there"] = round(float(bmax[ix]), 4)
        ix = tuple(int(t) for t in np.unravel_index(int(np.argmax(np.where(ok, three, -9.0))), shape)); o["greatest room of the three, and where"] = [round(float(three[ix]), 4), [float(CRg[ix[0]]), float(CGg[ix[1]]), float(JRg[ix[2]]), float(JGg[ix[3]])]]
    return o
res = {}
for s_ in [1.0] + sorted(set([s255, s254, 0.98, 0.95, 0.90]) - {1.0}, reverse=True):
    for mode, sc in (("(A) the cheek box alone", (s_, 1.0, 1.0)), ("(B) all three boxes", (s_, s_, s_))):
        if s_ == 1.0 and mode.startswith("(B)"): continue
        key = "s = %s, %s" % (s_, mode if s_ != 1.0 else "the light as it stands"); res[key] = {"the setting of (b)": tell(SB, sc, full=False), "the search": search(sc)}; print(key, json.dumps(res[key]))
out["(ii) by factor"] = res; out["seconds"] = round(time.time() - t0, 1); json.dump(out, open(fout, "w"), indent=1); print("seconds", out["seconds"])

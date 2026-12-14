# B7816 3 (a), (b): THE NARROW EDGE OF THE LEAST SETTING, AND THE RED-OVER-GREEN HALF. By sum on my four placed pictures as
# they stood (A, SL, SRL, SR), the paint's factors applied to px before tone as b7809.third.py does; the ranges from my own
# jsons; NO copy opened; no start, nothing painted. Rules and forecasts F158 to F162 in B7816_3_0. Pushed BEFORE it is run.
# (a) each of cheek red 1.35, cheek green-and-blue 1.65, jaw red 0.85, jaw green-and-blue 1.00 moved ALONE by 0.0005: the
#     span over which parts one, two and three's lightness hold on all four; what binds beyond each end; one 8 bit step of
#     the film paint at the box's own mean level after the factor, as a share of the factor.
# (b1) part three's red over green alone (the others let go), the jaw's red and green-and-blue free: the least of the
#     greatest miss over the four. (b2) with parts one, two and three's lightness held, on a finer grid round the nearest.
# usage: as b7809.read.py's, with CELL.<name>=<still>|x for the four as they stood; no SUM.
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); b8 = open(os.path.join(here, "b7803.light.py")).read().split("\n")
k0 = next(i for i, l in enumerate(b8) if l.startswith("import os, sys")); k1 = next(i for i, l in enumerate(b8) if l.startswith("# ---- (vii)")); k2 = next(i for i, l in enumerate(b8) if l.startswith("mpA = "))
exec("\n".join(b8[k0:k1] + [b8[k2]]))
out["what"] = "B7816 3 (a), (b): how far each number of the least setting may move alone; how much of the red-over-green half's miss paint could carry; by sum; no start, nothing painted, no copy opened"
def kept(v): return v[v[:, 1] >= 0.75 * np.median(v[:, 1])].mean(0)
def four(nb, nc, nt): return [(nb[..., 0] / nb[..., 1]) / (nc[..., 0] / nc[..., 1]), (nb @ W) / (nc @ W), (nc @ W) / (nt @ W), (nc[..., 0] / nc[..., 1]) / (nt[..., 0] / nt[..., 1])]
PN = ("one", "two", "three, lightness", "three, red over green"); TB = tuple(float(t) for t in arg["TB"].split(","))
d3 = json.load(open(arg["RANGE3"])); r3j = d3[[x for x in d3 if x.startswith("the ranges used")][0]]; RG = {s: [R1[s], R2[s], r3j[s][2], r3j[s][3]] for s in ("Rest", "Laugh")}; out["the ranges used"] = RG
st_ = lambda px: kept(encf(fwd(px))); SET = [1.35, 1.65, 0.85, 1.00]; NM = ("cheek red", "cheek green-and-blue", "jaw red", "jaw green-and-blue"); CELLS = {}; PXS = {}
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("CELL.")):
    pa = spec[0]; st = "Rest" if name.endswith("Rest") else "Laugh"
    if pa == arg["A"]: mp = mpA
    else: ride, mp, info = carry(pa)
    So = rd(pa); sp = mp["sp"] > 0.5; nr = ~(mp["rep"] > 0.5); Ms = [sp & inbox(mp["x"], mp["y"], BB), sp & inbox(mp["x"], mp["y"], CB) & nr, sp & inbox(mp["x"], mp["y"], TB) & nr]
    PXS[name] = [backl(lin(So)[m]) for m in Ms]; CELLS[name] = st
names = list(CELLS)
def reads(n, s): return [float(t) for t in four(st_(PXS[n][0] * np.array([s[0], s[1], s[1]])), st_(PXS[n][1] * np.array([s[2], s[3], s[3]])), st_(PXS[n][2]))]
def rooms(n, v): return [min(v[k] - RG[CELLS[n]][k][0], RG[CELLS[n]][k][1] - v[k]) for k in range(4)]
def worst(s, parts=(0, 1, 2)): return min((rooms(n, reads(n, s))[k], n, PN[k]) for n in names for k in parts)
at = {n: reads(n, SET) for n in names}; w0 = worst(SET)
out["the setting"] = {"cheek red, cheek green-and-blue, jaw red, jaw green-and-blue": SET, "reads by picture: one, two, three lightness, three red over green": {n: r3(at[n]) for n in names}, "room (one, two, three's lightness) and what binds": [round(w0[0], 4), w0[1], w0[2]],
                      "as they stand (no paint): the same reads; the half's miss": {n: [r3(reads(n, [1, 1, 1, 1])), round(-rooms(n, reads(n, [1, 1, 1, 1]))[3], 4)] for n in names}}
print(json.dumps(out["the setting"]))
# 8 bit steps of the film paint under the cheek box and the jaw box (px of A, their texels)
m8 = lambda m: 255.0 * np.where(L[py, px][m].mean(0) <= 0.0031308, L[py, px][m].mean(0) * 12.92, 1.055 * L[py, px][m].mean(0) ** (1 / 2.4) - 0.055)
def step(lv, f):
    nl = float(lv) * f; v8 = 255.0 * (nl * 12.92 if nl <= 0.0031308 else 1.055 * nl ** (1 / 2.4) - 0.055); return [round(v8, 1), round(float((lin(np.array(v8 + 1.0)) - lin(np.array(v8))) / lin(np.array(v8)) * f), 5)]
LB = L[py, px][Bm].mean(0); LC = L[py, px][Cm].mean(0); ST = [step(LB[0], 1.35), step(LB[1], 1.65), step(LC[0], 0.85), step(LC[1], 1.00)]
# (a)
res = {}
for a in range(4):
    def holds(v):
        s = list(SET); s[a] = v; w = worst(s); return w
    ends = []
    for sg in (-1, 1):
        kq = 0; last = w0
        while kq < 400:
            w = holds(SET[a] + sg * 0.0005 * (kq + 1))
            if w[0] < 0: break
            kq += 1; last = w
        ends.append([round(sg * 0.0005 * kq, 4), [w[1], w[2]] if kq < 400 else "none to 0.20"])
    res[NM[a]] = {"at": SET[a], "may move down by, and what falls beyond": ends[0], "may move up by, and what falls beyond": ends[1], "the paint there after the factor: 8 bit level, and one 8 bit step as a move of the factor": ST[a],
                  "the tight side in 8 bit steps": round(min(abs(ends[0][0]), abs(ends[1][0])) / ST[a][1], 3)}
    print(NM[a], json.dumps(res[NM[a]]))
out["(a) each number alone"] = res
# (b1) the half alone: jaw red and jaw green-and-blue free
JR = np.round(np.arange(0.80, 1.0501, 0.0025), 4); JG = np.round(np.arange(0.90, 1.1001, 0.0125), 4)
def half_grid(jr, jg):
    M = np.zeros((len(names), len(jr), len(jg)))
    for q, n in enumerate(names):
        nt = st_(PXS[n][2]); rt = nt[0] / nt[1]
        for i, r in enumerate(jr):
            for j, g_ in enumerate(jg):
                nc = st_(PXS[n][1] * np.array([float(r), float(g_), float(g_)])); v = (nc[0] / nc[1]) / rt; lo, hi = RG[CELLS[n]][3]; M[q, i, j] = max(lo - v, v - hi, 0.0)
    return M
M1 = half_grid(JR, JG); mx = M1.max(0); i, j = np.unravel_index(int(np.argmin(mx)), mx.shape); asst = {n: round(-rooms(n, reads(n, [1, 1, 1, 1]))[3], 4) for n in names}
j1 = int(np.argmin(np.abs(JG - 1.0))); i1 = int(np.argmin(mx[:, j1]))
out["(b1) the half alone, the jaw's paint free"] = {"the miss as they stand, by picture": asst, "the greatest": max(asst.values()), "least of the greatest miss, at jaw red, jaw green-and-blue": [round(float(mx[i, j]), 4), float(JR[i]), float(JG[j])], "the miss there by picture": {n: round(float(M1[q, i, j]), 4) for q, n in enumerate(names)},
    "with the jaw's green-and-blue at 1.00: least, at jaw red": [round(float(mx[i1, j1]), 4), float(JR[i1])], "pairs of the grid with no miss": int((mx <= 0).sum()), "of": int(mx.size)}
print(json.dumps(out["(b1) the half alone, the jaw's paint free"]))
# (b2) with parts one, two, three's lightness held: a finer grid round the nearest
CRg = np.round(np.arange(1.25, 1.3501, 0.025), 4); CGg = np.round(np.arange(1.50, 1.7501, 0.025), 4); JRg = np.round(np.arange(0.84, 0.9601, 0.005), 4); JGg = np.round(np.arange(0.95, 1.0501, 0.0125), 4); shape = (len(CRg), len(CGg), len(JRg), len(JGg)); RM = []
for n in names:
    nb = np.array([[st_(PXS[n][0] * np.array([float(r), float(g_), float(g_)])) for g_ in CGg] for r in CRg]); nc = np.array([[st_(PXS[n][1] * np.array([float(r), float(g_), float(g_)])) for g_ in JGg] for r in JRg]); nt = st_(PXS[n][2])
    V = four(nb[:, :, None, None, :], nc[None, None, :, :, :], nt); RM.append([np.broadcast_to(np.minimum(v - RG[CELLS[n]][k][0], RG[CELLS[n]][k][1] - v), shape) for k, v in enumerate(V)])
rl = np.minimum.reduce([RM[q][k] for q in range(len(names)) for k in (0, 1, 2)]); rh = np.minimum.reduce([RM[q][3] for q in range(len(names))]); r4 = np.minimum(rl, rh)
def show(ix):
    ix = tuple(int(t) for t in ix); return {"cheek red, cheek green-and-blue, jaw red, jaw green-and-blue": [float(CRg[ix[0]]), float(CGg[ix[1]]), float(JRg[ix[2]]), float(JGg[ix[3]])], "room of one, two, three's lightness": round(float(rl[ix]), 4), "the half's miss (under 0: it holds)": round(float(-rh[ix]), 4),
                                         "the half's room by picture": {n: round(float(RM[q][3][ix]), 4) for q, n in enumerate(names)}}
h = rl >= 0
out["(b2) with one, two and three's lightness held"] = {"settings": int(rl.size), "that hold the three": int(h.sum()), "that hold all four": int((r4 >= 0).sum()), "the least miss of the half among those that hold the three": (show(np.unravel_index(int(np.argmax(np.where(h, rh, -np.inf))), shape)) if h.any() else None),
    "the nearest to all four (least greatest miss)": show(np.unravel_index(int(np.argmax(r4)), shape)), "its greatest miss over all four reads": round(float(-r4.max()), 4)}
print(json.dumps(out["(b2) with one, two and three's lightness held"])); out["seconds"] = round(time.time() - t0, 1); json.dump(out, open(fout, "w"), indent=1); print("seconds", out["seconds"])

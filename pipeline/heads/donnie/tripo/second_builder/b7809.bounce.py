# B7809 4, the next FOUND, NOT MENDED of my own papers: the lamp's bounce (lights.ts 969, 1092; the LIGHT's lines) was NOT
# SEARCHED though the kept still G4 read nearest the copy. A SUM on my kept stills of Dec 13 (film at rest: A as it stands, B2
# the bounce times 2, G4 its sky a grey at four times its linear level), carried to my four pictures by rest position as
# b7803.light.py carries the felt. Forecasts F150 to F154 in B7809_3_0. Pushed BEFORE it is run. It starts nothing, runs no
# test, types no line, makes no head file, paints nothing, opens NO copy (the ranges come from my own jsons) and writes only
# its json.
# RULES. (1) By file the bounce is a HemisphereLight, sky config/look.json's lamp bounce sky, ground black: so per channel the
# bounce's own field U is one field, and B2 - A = U, G4 - A = U * (4 * grey / sky - 1), in px before tone. The two U are read
# beside each other as the CHECK of the line (there is no third still). (2) OWN colour at level b: px + (b - 1) * U (U from
# B2). GREY at level L (sky = L * grey, the strength as it stands): px + (L * grey / sky - 1) * U (U from G4, so L = 4 gives G4
# back). (3) HOLD means parts one, two and three's lightness (the box under the jaw box), dark px out, on all four pictures,
# in the ranges of b7796 and b7809_third_under; part three's red over green is read beside, not held. (4) The cheek's paint
# free on the grid of the 134,640 (red 0.60 to 1.35, green-and-blue 0.80 to 2.40, by 0.05); the jaw's paint as it stands.
# (5) The outer box (the rule's box of b7809.third.py) is read beside, against its own range in b7809_third.reads.json.
# usage: as b7809.third.py's, with B2=, G4=, TB=, OB=, RANGE3=, RANGE_OUT= and no COPY and no LIGHT.
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); b8 = open(os.path.join(here, "b7803.light.py")).read().split("\n")
k0 = next(i for i, l in enumerate(b8) if l.startswith("import os, sys")); k1 = next(i for i, l in enumerate(b8) if l.startswith("# ---- (vii)")); k2 = next(i for i, l in enumerate(b8) if l.startswith("mpA = "))
exec("\n".join(b8[k0:k1] + [b8[k2]]))
out["what"] = "B7809 4: the lamp's bounce, in its own colour and grey, searched beside the cheek's paint under parts one, two and three's lightness on the four placed pictures; by sum on kept stills; no start, nothing painted, no copy opened"
def kept(v): return v[v[:, 1] >= 0.75 * np.median(v[:, 1])].mean(0)
def five(nb, nc, nt, no): return [(nb[..., 0] / nb[..., 1]) / (nc[..., 0] / nc[..., 1]), (nb @ W) / (nc @ W), (nc @ W) / (nt @ W), (nc[..., 0] / nc[..., 1]) / (nt[..., 0] / nt[..., 1]), (nc @ W) / (no @ W)]
PN = ("one", "two", "three, lightness", "three, red over green", "the outer box, lightness")
TB = tuple(float(t) for t in arg["TB"].split(",")); OB = tuple(float(t) for t in arg["OB"].split(","))
def ranges(p):
    d = json.load(open(p)); return d[[x for x in d if x.startswith("the ranges used")][0]], d["the third box"]["x least, most, y least, most (m, rest position)"]
r3j, tbj = ranges(arg["RANGE3"]); roj, obj = ranges(arg["RANGE_OUT"])
RG = {s: [R1[s], R2[s], r3j[s][2], r3j[s][3], roj[s][2]] for s in ("Rest", "Laugh")}
out["the ranges used: one, two, three lightness, three red over green, the outer box's lightness"] = RG; out["CHECK the boxes of the two jsons against TB and OB"] = [tbj, list(TB), obj, list(OB)]
def find(d, key):
    if isinstance(d, dict):
        if key in d and isinstance(d[key], dict) and "sky" in d[key]: return d[key]
        for v in d.values():
            f = find(v, key)
            if f: return f
    return None
bj = find(json.load(open(os.path.join(arg["TREE"], "config", "look.json"))), "bounce"); hx = bj["sky"].lstrip("#"); s8 = np.array([int(hx[i:i + 2], 16) for i in (0, 2, 4)]) / 255.0
SKY = np.where(s8 <= 0.04045, s8 / 12.92, ((s8 + 0.055) / 1.055) ** 2.4); GREY = float(SKY @ W); KG = 4.0 * GREY / SKY - 1.0
out["by file"] = {"sky, ground, strength": [bj["sky"], bj["ground"], bj["strength"]], "the sky, linear": r3(SKY), "its grey (linear level)": round(GREY, 6), "G4 - A is U times, by channel": r3(KG)}
print(json.dumps(out["by file"]))
# ---- the stills on A's boxes
SA = rd(arg["A"]); SB = rd(arg["B2"]); SG = rd(arg["G4"]); pA = backl(lin(SA)); pB = backl(lin(SB)); pG = backl(lin(SG))
spA = mpA["sp"] > 0.5; nrA = ~(mpA["rep"] > 0.5); MA = [spA & inbox(mpA["x"], mpA["y"], BB), spA & inbox(mpA["x"], mpA["y"], CB) & nrA, spA & inbox(mpA["x"], mpA["y"], TB) & nrA, spA & inbox(mpA["x"], mpA["y"], OB) & nrA]; BN = ("cheek", "jaw", "under the jaw", "outer")
chk = {}
for nm, m in zip(BN, MA):
    u1 = (pB[m] - pA[m]).mean(0); u2 = ((pG[m] - pA[m]) / KG).mean(0)
    chk[nm] = {"px": int(m.sum()), "U from G4 over U from B2, by channel (1.00 is the line)": r3(u2 / u1), "the bounce's share of A's light, by channel (U from B2)": r3(u1 / pA[m].mean(0)),
               "px with a channel at 254 or over: A, B2, G4": [int((S[m].max(-1) >= 254).sum()) for S in (SA, SB, SG)], "px where B2 is under A (any channel, by over 1e-4)": int(((pB[m] - pA[m]).min(-1) < -1e-4).sum())}
out["CHECK of the line, on A's boxes"] = chk; print(json.dumps(chk))
RA = MA[0] | MA[1] | MA[2] | MA[3]; den_ = np.maximum(pA[RA], 1e-6); g1A = (pB[RA] - pA[RA]) / den_; g2A = (pG[RA] - pA[RA]) / KG / den_; kd = cKDTree(np.stack([mpA["x"][RA], mpA["y"][RA]], 1))
OWN = [0.0, 0.5, 1.0, 1.5, 2.0, 3.0, 4.0, 5.0, 6.0, 8.0]; GL = [0.5, 1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 8.0]
LS = [("own", b, np.full(3, b) - 1.0, 0) for b in OWN] + [("grey", L, L * GREY / SKY - 1.0, 1) for L in GL]
CR = np.round(np.arange(0.60, 1.3501, 0.05), 2); CG = np.round(np.arange(0.80, 2.4001, 0.05), 2); i1 = int(np.argmin(np.abs(CR - 1))); j1 = int(np.argmin(np.abs(CG - 1)))
st_ = lambda px: kept(encf(fwd(px))); V = {}; CELLS = {}; CL = {}; out["cells"] = {}
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("CELL.")):
    pa = spec[0]; st = "Rest" if name.endswith("Rest") else "Laugh"
    if pa == arg["A"]: mp = mpA
    else: ride, mp, info = carry(pa)
    So = rd(pa); sp = mp["sp"] > 0.5; nr = ~(mp["rep"] > 0.5); Ms = [sp & inbox(mp["x"], mp["y"], BB), sp & inbox(mp["x"], mp["y"], CB) & nr, sp & inbox(mp["x"], mp["y"], TB) & nr, sp & inbox(mp["x"], mp["y"], OB) & nr]
    PX = [backl(lin(So)[m]) for m in Ms]; GG = []
    for m in Ms:
        d, j = kd.query(np.stack([mp["x"][m], mp["y"][m]], 1)); GG.append((g1A[j], g2A[j]))
    asst = five(*[kept(So[m].astype(float)) for m in Ms]); sumst = five(*[st_(p) for p in PX])
    nb = np.zeros((len(LS), len(CR), len(CG), 3)); nc = np.zeros((len(LS), 3)); nt = np.zeros((len(LS), 3)); no = np.zeros((len(LS), 3)); cl = np.zeros((len(LS), len(CR), len(CG)))
    for a, (kind, lev, kv, w) in enumerate(LS):
        q = [np.clip(p * (1.0 + kv * g[w]), 0, None) for p, g in zip(PX, GG)]; nc[a] = st_(q[1]); nt[a] = st_(q[2]); no[a] = st_(q[3])
        for i, r in enumerate(CR):
            for jj, g_ in enumerate(CG):
                e = encf(fwd(q[0] * np.array([float(r), float(g_), float(g_)]))); nb[a, i, jj] = kept(e); cl[a, i, jj] = float((e.max(-1) >= 254).mean())
    V[name] = five(nb, nc[:, None, None, :], nt[:, None, None, :], no[:, None, None, :]); CELLS[name] = st; CL[name] = cl
    rmm = lambda v, r: float(min(v - r[0], r[1] - v))
    o = {"px: cheek, jaw, under the jaw, outer": [int(m.sum()) for m in Ms], "as it stands: one, two, three lightness, three red over green, outer": r3([float(t) for t in asst]), "CHECK the sum at no change": r3([float(t) for t in sumst]),
         "as it stands: room to the range's end by part (under 0 is a miss)": r3([rmm(float(v), RG[st][k]) for k, v in enumerate(asst)])}
    out["cells"][name] = o; print(name, json.dumps(o))
names = list(CELLS); shape = (len(LS), len(CR), len(CG))
RM = {n: [np.broadcast_to(np.minimum(v - RG[CELLS[n]][k][0], RG[CELLS[n]][k][1] - v), shape) for k, v in enumerate(V[n])] for n in names}
rl = np.minimum.reduce([RM[n][k] for n in names for k in (0, 1, 2)]); r4 = np.minimum.reduce([RM[n][k] for n in names for k in (0, 1, 2, 3)]); clm = np.maximum.reduce([CL[n] for n in names])
def show(idx):
    idx = tuple(int(t) for t in idx); bind = min((float(RM[n][k][idx]), n, PN[k]) for n in names for k in (0, 1, 2))
    return {"cheek red, cheek green-and-blue": [float(CR[idx[1]]), float(CG[idx[2]])], "room (one, two, three's lightness)": round(float(rl[idx]), 4), "what binds": [bind[1], bind[2]], "room with three's red over green too": round(float(r4[idx]), 4),
            "one, two, three lightness, three red over green, outer by picture": {n: r3([float(np.broadcast_to(v, shape)[idx]) for v in V[n]]) for n in names}, "the outer box's room, least of the four": round(float(min(RM[n][4][idx] for n in names)), 4),
            "the cheek box's px at 254 or over, greatest share of the four": round(float(clm[idx]), 4)}
rows = {}
for a, (kind, lev, kv, w) in enumerate(LS):
    sl = rl[a]; h = sl >= 0; cost = np.maximum(np.abs(CR[:, None] - 1), np.abs(CG[None, :] - 1)) + 0 * sl; low = (CR[:, None] <= 1.2001) + 0 * sl > 0
    def at(mask, by):
        if not mask.any(): return None
        i, jj = np.unravel_index(int(np.argmin(np.where(mask, by, np.inf))), sl.shape); return show((a, i, jj))
    rows["%s %.1f" % (kind, lev)] = {"the paint as it stands": show((a, i1, j1)), "pairs of 528 that hold": int(h.sum()), "with room 0.005 or more, 0.010 or more": [int((sl >= 0.005).sum()), int((sl >= 0.010).sum())], "that hold with three's red over green too": int((r4[a] >= 0).sum()),
                                     "greatest room": at(np.ones(sl.shape, bool), -sl), "least change of the paint that holds": at(h, cost - 1e-3 * sl), "hold with red at 1.20 or under": int((h & low).sum()), "greatest room with red at 1.20 or under": at(low, -sl),
                                     "the outer box on film rest and its room, the paint as it stands": [round(float(np.broadcast_to(V[names[0]][4], shape)[a, i1, j1]), 4), round(float(RM[names[0]][4][a, i1, j1]), 4)]}
    print("%s %.1f" % (kind, lev), json.dumps(rows["%s %.1f" % (kind, lev)]))
out["by level of the bounce"] = rows
out["in all"] = {"settings": int(rl.size), "hold (one, two, three's lightness)": int((rl >= 0).sum()), "hold with three's red over green too": int((r4 >= 0).sum()), "with room 0.005 or more, 0.010 or more": [int((rl >= 0.005).sum()), int((rl >= 0.010).sum())],
                 "the setting of greatest room": [list(LS[int(np.unravel_index(int(np.argmax(rl)), shape)[0])][:2]), show(np.unravel_index(int(np.argmax(rl)), shape))], "the first cell named is": names[0]}
print(json.dumps(out["in all"])); json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))

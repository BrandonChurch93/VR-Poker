# B7809 3 (ix), (x): a third part that holds the jaw's box itself: the jaw box over a third box of clean skin beside it
# (lightness, and red over green), read on the front copy (13 readings at 4 px) and on my four placed pictures; then both
# searches again under the three parts: the 8,910 (felt, wrap, cheek paint) and the 134,640 (cheek paint, jaw paint).
# By sum; no start, no head file, nothing painted. The front copy is opened for this named sum only.
# usage: as b7803.light.py's, with COPY.F3rest=<copy>|<marks>, COPY.F3laugh=<copy>|<marks>, LIGHT.F0, LIGHT.F10, LIGHT.W.
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); b8 = open(os.path.join(here, "b7803.light.py")).read().split("\n")
k0 = next(i for i, l in enumerate(b8) if l.startswith("import os, sys")); k1 = next(i for i, l in enumerate(b8) if l.startswith("# ---- (vii)")); k2 = next(i for i, l in enumerate(b8) if l.startswith("mpA = "))
exec("\n".join(b8[k0:k1] + [b8[k2]]))
out["what"] = "B7809 3 (ix), (x): a third part (the jaw box over a third box of clean skin) on the front copy and on the four placed pictures; both searches again under three parts; by sum; no start, nothing painted"
lum = lambda m: float(np.asarray(m) @ W)
def kept(v): return v[v[:, 1] >= 0.75 * np.median(v[:, 1])].mean(0)
def four(nb, nc, nt): return [(nb[..., 0] / nb[..., 1]) / (nc[..., 0] / nc[..., 1]), (nb @ W) / (nc @ W), (nc @ W) / (nt @ W), (nc[..., 0] / nc[..., 1]) / (nt[..., 0] / nt[..., 1])]
PN = ("one", "two", "three, lightness", "three, red over green")
# ---- the third box, by rule: of b7776.boxes.py's own candidates with no bad px that touch neither the cheek box nor the jaw box, the one nearest the jaw box
def apart(q, r): return q[1] <= r[0] or r[1] <= q[0] or q[3] <= r[2] or r[3] <= q[2]
cc = (0.5 * (CB[0] + CB[1]), 0.5 * (CB[2] + CB[3])); ok = [c for c in cands if not c[0] and apart(c[2], CB) and apart(c[2], BB)]
ok.sort(key=lambda c: (round(float(np.hypot(0.5 * (c[2][0] + c[2][1]) - cc[0], 0.5 * (c[2][2] + c[2][3]) - cc[1])), 4), c[1]))
if ok: TB = ok[0][2]; how = "by the rule"
else:
    fb = [(CB[0], CB[1], round(CB[2] - 0.024, 4), round(CB[3] - 0.024, 4)), (round(CB[1] + 0.002, 4), round(CB[1] + 0.042, 4), CB[2], CB[3])]; fb.sort(key=lambda q: -int((skinpaint & inbox(X, Y, q) & ~rep).sum())); TB = fb[0]; how = "FALLBACK: no candidate; under the jaw box or outside it, the one with more px"
if "TB" in arg: TB = tuple(float(t) for t in arg["TB"].split(",")); how = "GIVEN BY ARGUMENT after the first and second sums were read (B7809_1_1): not by the rule"
Tm = skinpaint & inbox(X, Y, TB) & ~rep
out["the third box"] = {"how": how, "candidates in all, with no bad px, and apart from both boxes": [len(cands), int(sum(1 for c in cands if not c[0])), len(ok)], "x least, most, y least, most (m, rest position)": [float(t) for t in TB], "the jaw box": [float(t) for t in CB], "the cheek box": [float(t) for t in BB],
                        "px on A: cheek, jaw, third": [int(Bm.sum()), int(Cm.sum()), int(Tm.sum())], "the three nearest: box, distance to the jaw box's centre (m), its paint's red over green over the face's": [[list(map(float, c[2])), round(float(np.hypot(0.5 * (c[2][0] + c[2][1]) - cc[0], 0.5 * (c[2][2] + c[2][3]) - cc[1])), 4), c[5]] for c in ok[:3]]}
print(json.dumps(out["the third box"]))
# ---- (ix) the front copy
ma = [float(t) for t in arg["MARKS_A"].split(",")]; rB, rC, rT = (rect(m)["cols, rows (2 to 98 in 100)"] for m in (Bm, Cm, Tm)); out["the copy"] = {}; RN = {}
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("COPY.")):
    mc_ = [float(t) for t in spec[1].split(",")]; C = rd(spec[0])
    def to(r):
        cx = sorted(int(round(mc_[2] + (c - ma[2]) / (ma[3] - ma[2]) * (mc_[3] - mc_[2]))) for c in r[0]); cy = sorted(int(round(mc_[0] + (c - ma[0]) / (ma[1] - ma[0]) * (mc_[1] - mc_[0]))) for c in r[1]); return cx, cy
    bxs = [to(r) for r in (rB, rC, rT)]
    def read(db, dc, dt):
        ms = []
        for (cx, cy), d in zip(bxs, (db, dc, dt)): ms.append(kept(C[cy[0] + d[1]:cy[1] + 1 + d[1], cx[0] + d[0]:cx[1] + 1 + d[0]].reshape(-1, 3).astype(float)))
        return [float(t) for t in four(*ms)]
    z = (0, 0); mv = [(0, -4), (0, 4), (-4, 0), (4, 0)]; r12 = [read(z, z, z)] + [read(d, d, z) for d in mv] + [read(d, z, z) for d in mv] + [read(z, d, z) for d in mv]; r3_ = [read(z, z, z)] + [read(z, d, d) for d in mv] + [read(z, d, z) for d in mv] + [read(z, z, d) for d in mv]
    rng = [[min(r[0] for r in r12), max(r[0] for r in r12)], [min(r[1] for r in r12), max(r[1] for r in r12)], [min(r[2] for r in r3_), max(r[2] for r in r3_)], [min(r[3] for r in r3_), max(r[3] for r in r3_)]]
    st = "Rest" if name.endswith("rest") else "Laugh"; RN[st] = rng
    o = {"sha256, first 8": hashlib.sha256(open(spec[0], "rb").read()).hexdigest()[:8], "the boxes on the copy (cols, rows): cheek, jaw, third": bxs, "as placed: one, two, three lightness, three red over green": r3(r12[0]), "moved 4 px, 13 readings, least and most: one, two, three lightness, three red over green": [r3(t) for t in rng],
         "CHECK parts one and two against the ranges of record": [R1[st], R2[st]], "the drawn means as placed (dark px out): cheek, jaw, third": [[round(float(t), 1) for t in kept(C[cy[0]:cy[1] + 1, cx[0]:cx[1] + 1].reshape(-1, 3).astype(float))] for cx, cy in bxs]}
    out["the copy"][name] = o; print(name, json.dumps(o))
RG = {s: [R1[s], R2[s], RN[s][2], RN[s][3]] for s in RN}; out["the ranges used: one, two (of record, B7796), three lightness, three red over green (this sum)"] = {s: [r3(t) for t in RG[s]] for s in RG}
# ---- the kept light stills on A (for the 8,910)
SA = rd(arg["A"]); pA = backl(lin(SA)); P = {k[6:]: backl(lin(rd(c.split("|")[0]))) for k, c in arg.items() if k.startswith("LIGHT.")}
spA = mpA["sp"] > 0.5; BcA = spA & inbox(mpA["x"], mpA["y"], BB); CcA = spA & inbox(mpA["x"], mpA["y"], CB) & ~(mpA["rep"] > 0.5); TcA = spA & inbox(mpA["x"], mpA["y"], TB) & ~(mpA["rep"] > 0.5)
RA = BcA | CcA | TcA; den_ = np.maximum(pA[RA], 1e-6); gfA = (P["F10"][RA] - P["F0"][RA]) / 1.40 / den_; gwA = (P["W"][RA] - pA[RA]) / 0.45 / den_; kd = cKDTree(np.stack([mpA["x"][RA], mpA["y"][RA]], 1))
FG = [0.14] + [round(0.44 + 0.01 * i, 2) for i in range(17)]; WG = [0.05, 0.075, 0.10, 0.125, 0.15]; AR = np.round(np.arange(1.25, 1.35 + 1e-4, 0.0125), 3); AG = np.round(np.arange(0.975, 1.10 + 1e-4, 0.0125), 3)
CR = np.round(np.arange(0.60, 1.3501, 0.05), 2); CG = np.round(np.arange(0.80, 2.4001, 0.05), 2); JR = np.round(np.arange(0.40, 1.1001, 0.05), 2); JG = np.round(np.arange(0.30, 1.1001, 0.05), 2)
st_ = lambda px: kept(encf(fwd(px))); SA_ = {}; SB_ = {}; CELLS = {}; out["cells"] = {}
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("CELL.")):
    pa = spec[0]; st = "Rest" if name.endswith("Rest") else "Laugh"; tier = "film" if name.startswith("film") else "rough"
    if pa == arg["A"]: mp = mpA
    else: ride, mp, info = carry(pa)
    So = rd(pa); sp = mp["sp"] > 0.5; nr = ~(mp["rep"] > 0.5); Ms = [sp & inbox(mp["x"], mp["y"], BB), sp & inbox(mp["x"], mp["y"], CB) & nr, sp & inbox(mp["x"], mp["y"], TB) & nr]
    PX = [backl(lin(So)[m]) for m in Ms]; GG = []
    for m in Ms:
        d, j = kd.query(np.stack([mp["x"][m], mp["y"][m]], 1)); GG.append((gfA[j], gwA[j]))
    asst = four(*[kept(So[m].astype(float)) for m in Ms]); sumst = four(*[st_(p) for p in PX])
    nbA = np.zeros((len(FG), len(WG), len(AR), len(AG), 3)); ncA = np.zeros((len(FG), len(WG), 3)); ntA = np.zeros((len(FG), len(WG), 3))
    for a, f in enumerate(FG):
        for b, w in enumerate(WG):
            q = [np.clip(p * (1.0 + (f - 0.14) * g[0] + (w - 0.05) * g[1]), 0, None) for p, g in zip(PX, GG)]; ncA[a, b] = st_(q[1]); ntA[a, b] = st_(q[2])
            for i, ar in enumerate(AR):
                for jj, ag in enumerate(AG): nbA[a, b, i, jj] = st_(q[0] * np.array([float(ar), float(ag), float(ag)]))
    nbB = np.zeros((len(CR), len(CG), 3)); ncB = np.zeros((len(JR), len(JG), 3))
    for i, r in enumerate(CR):
        for jj, g in enumerate(CG): nbB[i, jj] = st_(PX[0] * np.array([float(r), float(g), float(g)]))
    for i, r in enumerate(JR):
        for jj, g in enumerate(JG): nbB_ = None; ncB[i, jj] = st_(PX[1] * np.array([float(r), float(g), float(g)]))
    SA_[name] = (nbA, ncA, ntA); SB_[name] = (nbB, ncB, st_(PX[2])); CELLS[name] = (tier, st)
    rmm = lambda v, r: float(min(v - r[0], r[1] - v))
    o = {"px: cheek, jaw, third": [int(m.sum()) for m in Ms], "as it stands: one, two, three lightness, three red over green": r3([float(t) for t in asst]), "CHECK the sum at no change": r3([float(t) for t in sumst]),
         "as it stands: room to the range's end by part (under 0 is a miss)": r3([rmm(float(v), RG[st][k]) for k, v in enumerate(asst)])}
    out["cells"][name] = o; print(name, json.dumps(o))
names = list(CELLS)
def rooms(V, st): return [np.minimum(v - RG[st][k][0], RG[st][k][1] - v) for k, v in enumerate(V)]
def report(tag, VALS, cost, label, axes, extra=None):
    RM = {n: rooms(VALS[n], CELLS[n][1]) for n in names}; shape = np.broadcast(*[RM[n][k] for n in names for k in range(4)]).shape
    r2 = np.minimum.reduce([np.broadcast_to(RM[n][k], shape) for n in names for k in (0, 1)]); r3p = np.minimum.reduce([np.broadcast_to(RM[n][k], shape) for n in names for k in range(4)]); rl = np.minimum.reduce([np.broadcast_to(RM[n][k], shape) for n in names for k in (0, 1, 2)])
    def show(idx):
        idx = tuple(int(t) for t in idx); bind = min(((float(np.broadcast_to(RM[n][k], shape)[idx]), n, PN[k]) for n in names for k in range(4)))
        return {label: [float(ax[i]) for ax, i in zip(axes, idx)], "one, two, three lightness, three red over green by picture": {n: r3([float(np.broadcast_to(v, shape)[idx]) for v in VALS[n]]) for n in names}, "room under two parts": round(float(r2[idx]), 4), "room under three": round(float(r3p[idx]), 4), "what binds": [bind[1], bind[2]]}
    def best(mask, by): return show(np.unravel_index(int(np.argmin(np.where(mask, by, np.inf))), shape)) if mask.any() else None
    res = {"settings": int(r2.size), "hold under two parts (CHECK)": int((r2 >= 0).sum()), "hold under three parts (lightness and red over green)": int((r3p >= 0).sum()), "hold under one, two and three's lightness only": int((rl >= 0).sum()),
           "under three: with room 0.005 or more, 0.010 or more": [int((r3p >= 0.005).sum()), int((r3p >= 0.010).sum())], "under three: least change that holds": best(r3p >= 0, cost - 1e-3 * r3p), "under three: the setting of greatest room": best(np.ones(shape, bool), -r3p),
           "under one, two and three's lightness only: least change that holds": best(rl >= 0, cost - 1e-3 * rl), "under one, two and three's lightness only: greatest room": round(float(rl.max()), 4), "the settings that hold under two parts: how many, their greatest room under three": [int((r2 >= 0).sum()), round(float(np.where(r2 >= 0, r3p, -np.inf).max()), 4)]}
    if extra: res.update(extra(r2, r3p, rl, shape, show, best))
    out[tag] = res; print(tag, json.dumps(res))
# the 8,910
A4, B4, I4, J4 = np.meshgrid(np.arange(len(FG)), np.arange(len(WG)), np.arange(len(AR)), np.arange(len(AG)), indexing="ij")
costA = np.maximum.reduce([np.abs(np.array(FG)[A4] - 0.14) / 1.26, np.abs(np.array(WG)[B4] - 0.05) / 0.45, np.abs(AR[I4] - 1.0) / 0.40, np.abs(AG[J4] - 1.0) / 1.40])
VA = {n: four(SA_[n][0], SA_[n][1][:, :, None, None, :], SA_[n][2][:, :, None, None, :]) for n in names}
def exA(r2, r3p, rl, shape, show, best): return {"each setting that holds under two parts": [show(ix) for ix in zip(*np.nonzero(r2 >= 0))][:6], "the light alone moves part three (the paint of the cheek does not): greatest room of part three's two by felt, at the wrap as it stands": [[FG[a], round(float(min(min(float(rooms(VA[n], CELLS[n][1])[k][a, 0, 0, 0]) for k in (2, 3)) for n in names)), 4)] for a in range(len(FG))]}
report("(x) the 8,910: felt, wrap, cheek red, cheek green-and-blue", VA, costA, "felt, wrap, cheek red factor, cheek green-and-blue factor", (np.array(FG), np.array(WG), AR, AG), exA)
# the 134,640
I, J, K, L = np.meshgrid(np.arange(len(CR)), np.arange(len(CG)), np.arange(len(JR)), np.arange(len(JG)), indexing="ij")
costB = np.maximum.reduce([np.abs(CR[I] - 1), np.abs(CG[J] - 1), np.abs(JR[K] - 1), np.abs(JG[L] - 1)])
VB = {n: four(SB_[n][0][:, :, None, None, :], SB_[n][1][None, None, :, :, :], SB_[n][2]) for n in names}
def exB(r2, r3p, rl, shape, show, best):
    p3 = np.minimum.reduce([np.broadcast_to(rooms(VB[n], CELLS[n][1])[k], shape) for n in names for k in (2, 3)])[0, 0]; p3l = np.minimum.reduce([np.broadcast_to(rooms(VB[n], CELLS[n][1])[2], shape) for n in names])[0, 0]
    return {"part three alone on the jaw's grid (15 by 17): pairs it lets stand; with its lightness only": [int((p3 >= 0).sum()), int((p3l >= 0).sum())], "the darkest jaw part three lets stand (least of the two factors), both; lightness only": [(round(float(np.where(p3 >= 0, np.minimum(JR[:, None], JG[None, :]), np.inf).min()), 2) if (p3 >= 0).any() else None), (round(float(np.where(p3l >= 0, np.minimum(JR[:, None], JG[None, :]), np.inf).min()), 2) if (p3l >= 0).any() else None)],
            "part three's room with the jaw as it stands; with both its factors by 0.75": [round(float(p3[int(np.argmin(np.abs(JR - 1)))][int(np.argmin(np.abs(JG - 1)))]), 4), round(float(p3[int(np.argmin(np.abs(JR - 0.75)))][int(np.argmin(np.abs(JG - 0.75)))]), 4)]}
report("(x) the 134,640: cheek red, cheek green-and-blue, jaw red, jaw green-and-blue", VB, costB, "cheek red, cheek green-and-blue, jaw red, jaw green-and-blue", (CR, CG, JR, JG), exB)
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))

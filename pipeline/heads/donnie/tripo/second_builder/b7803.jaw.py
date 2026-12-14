# B7803 5, the next FOUND, NOT MENDED: the jaw's paint was NOT SEARCHED. By sum on my four pictures as it stood, the light
# as it stands: the px before tone of the cheek box scaled by (red, green-and-blue) and of the jaw box by its own pair; dark
# px out; both parts against the copy's ranges at 4 px. No start, no head file, no copy opened, nothing painted.
# usage: as b7803.light.py's (fit, out, A=, TREE=, SCR=, MARKS_A=, RANGES=, PARTS=, CELL.<name>=<still>|x).
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); b8 = open(os.path.join(here, "b7803.light.py")).read().split("\n")
k0 = next(i for i, l in enumerate(b8) if l.startswith("import os, sys")); k1 = next(i for i, l in enumerate(b8) if l.startswith("# ---- (vii)")); k2 = next(i for i, l in enumerate(b8) if l.startswith("mpA = "))
exec("\n".join(b8[k0:k1] + [b8[k2]]))
out["what"] = "B7803 5: the jaw's paint free beside the cheek's, the light as it stands; by sum; no start, no head file, no copy opened, nothing painted"
CR = np.round(np.arange(0.60, 1.3501, 0.05), 2); CG = np.round(np.arange(0.80, 2.4001, 0.05), 2); JR = np.round(np.arange(0.40, 1.1001, 0.05), 2); JG = np.round(np.arange(0.30, 1.1001, 0.05), 2)
out["grid: cheek red, cheek green-and-blue, jaw red, jaw green-and-blue (least, most, count)"] = [[float(v[0]), float(v[-1]), len(v)] for v in (CR, CG, JR, JG)]
ST = {}; CELLS = {}; out["cells"] = {}
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("CELL.")):
    pa = spec[0]; st = "Rest" if name.endswith("Rest") else "Laugh"; tier = "film" if name.startswith("film") else "rough"
    if pa == arg["A"]: mp = mpA
    else: ride, mp, info = carry(pa)
    So = rd(pa); sp = mp["sp"] > 0.5; Bc = sp & inbox(mp["x"], mp["y"], BB); Cc = sp & inbox(mp["x"], mp["y"], CB) & ~(mp["rep"] > 0.5)
    ys, xs = np.nonzero(Bc | Cc); sl = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)); p0 = backl(lin(So)[sl]); b_, c_ = Bc[sl], Cc[sl]
    def stat(mask, R, Gs):
        o = np.zeros((len(R), len(Gs), 3))
        for i, r in enumerate(R):
            for j, g in enumerate(Gs):
                S = encf(fwd(np.where(mask[..., None], p0 * np.array([float(r), float(g), float(g)]), p0))); v = S[mask]; o[i, j] = v[v[:, 1] >= 0.75 * np.median(v[:, 1])].mean(0)
        return o
    nb = stat(b_, CR, CG); nc = stat(c_, JR, JG); ST[name] = (nb, nc); CELLS[name] = (tier, st)
    one = lambda b, c: (b[..., 0] / b[..., 1]) / (c[..., 0] / c[..., 1]); two = lambda b, c: (b @ W) / (c @ W)
    b1 = stat(b_, [1.0], [1.0])[0, 0]; c1 = stat(c_, [1.0], [1.0])[0, 0]; t = parts(So, Bc, Cc)
    o = {"as it stood: part one, part two (dark px out)": r3([t[1], t[3]]), "CHECK the sum at all four factors 1": r3([one(b1, c1), two(b1, c1)]), "px in the cheek box, in the jaw box": [int(b_.sum()), int(c_.sum())]}
    out["cells"][name] = o; print(name, json.dumps(o))
names = list(CELLS); NB = lambda n: ST[n][0][:, :, None, None, :]; NC = lambda n: ST[n][1][None, None, :, :, :]
def room(v, r): return np.minimum(v - r[0], r[1] - v)
ROOM = {n: np.minimum(room((NB(n)[..., 0] / NB(n)[..., 1]) / (NC(n)[..., 0] / NC(n)[..., 1]), R1[CELLS[n][1]]), room((NB(n) @ W) / (NC(n) @ W), R2[CELLS[n][1]])) for n in names}
rm = np.minimum.reduce([ROOM[n] for n in names]); film = [n for n in names if CELLS[n][0] == "film"]; rough = [n for n in names if CELLS[n][0] == "rough"]
rmf = np.minimum.reduce([ROOM[n] for n in film]); rmr = np.minimum.reduce([ROOM[n] for n in rough])
I, J, K, L = np.meshgrid(np.arange(len(CR)), np.arange(len(CG)), np.arange(len(JR)), np.arange(len(JG)), indexing="ij")
cost = np.maximum.reduce([np.abs(CR[I] - 1), np.abs(CG[J] - 1), np.abs(JR[K] - 1), np.abs(JG[L] - 1)])
i1, j1_, k1_, l1 = (int(np.argmin(np.abs(v - 1.0))) for v in (CR, CG, JR, JG))
def show(idx):
    i, j, k, l = (int(t) for t in idx); b = lambda n: ST[n][0][i, j]; c = lambda n: ST[n][1][k, l]
    return {"cheek red, cheek green-and-blue, jaw red, jaw green-and-blue": [float(CR[i]), float(CG[j]), float(JR[k]), float(JG[l])], "part one, part two by picture": {n: r3([(b(n)[0] / b(n)[1]) / (c(n)[0] / c(n)[1]), (b(n) @ W) / (c(n) @ W)]) for n in names},
            "room (least distance to a range's end; under 0 is a miss)": round(float(rm[i, j, k, l]), 4), "greatest change of a factor": round(float(cost[i, j, k, l]), 3)}
def best(mask, by):
    if not mask.any(): return None
    return show(np.unravel_index(int(np.argmin(np.where(mask, by, np.inf))), by.shape))
res = {"settings": int(rm.size), "that hold both parts on all four (room 0 or more)": int((rm >= 0).sum()), "with room 0.005 or more": int((rm >= 0.005).sum()), "with room 0.010 or more": int((rm >= 0.010).sum()), "with room 0.020 or more": int((rm >= 0.020).sum()),
       "film's two hold; rough's two hold": [int((rmf >= 0).sum()), int((rmr >= 0).sum())],
       "the setting of greatest room": best(np.ones(rm.shape, bool), -rm), "least change that holds": best(rm >= 0, cost - 1e-3 * rm), "least change with room 0.005": best(rm >= 0.005, cost - 1e-3 * rm), "least change with room 0.010": best(rm >= 0.010, cost - 1e-3 * rm)}
mj = (I == i1) & (J == j1_); mc = (K == k1_) & (L == l1)
res["THE JAW ALONE (cheek as it stands): that hold all four"] = int(((rm >= 0) & mj).sum()); res["the jaw alone: greatest room"] = best(mj, -rm); res["the jaw alone: least change that holds"] = best((rm >= 0) & mj, cost - 1e-3 * rm)
res["THE CHEEK ALONE (jaw as it stands): that hold all four"] = int(((rm >= 0) & mc).sum()); res["the cheek alone: greatest room (CHECK against b7803_light.reads.json, the light as it stands)"] = best(mc, -rm)
res["the cheek's red at 1.00 or under (no texel pushed up in red): that hold all four"] = int(((rm >= 0) & (CR[I] <= 1.0)).sum()); res["the cheek's red at 1.00 or under: greatest room"] = best(CR[I] <= 1.0, -rm)
res["greatest room by the jaw's two factors' least (the jaw no darker than x): x, room"] = [[float(x), round(float(np.where((JR[K] >= x - 1e-9) & (JG[L] >= x - 1e-9), rm, -np.inf).max()), 4)] for x in (0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0)]
out["the search"] = res; print(json.dumps(res))
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))

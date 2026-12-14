# B7816 2, 4: THE READ AFTER THE ONE START. The four new stills (the least setting of B7809 (x) on scratch heads) read by
# b7809.third.py's own boxes and reading (dark px out; the cheek box, the jaw box, the box under it, the outer box), beside
# the sum's twelve reads given by SUM.<cell>=one,two,three. No search, no copy opened (the ranges come from my own jsons),
# nothing started, nothing painted. Pushed BEFORE it is run. STAND: each of the twelve within 0.015 of the sum's. FALL: any
# one off by over 0.030. Between: WEAK. Read beside, called by nothing: three's red over green, the outer box, the room to
# each range, the px at 254 or over in each box.
# usage: as b7809.bounce.py's, with CELL.<name>=<still>|x and SUM.<name>=<one>,<two>,<three's lightness>; no B2, no G4.
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); b8 = open(os.path.join(here, "b7803.light.py")).read().split("\n")
k0 = next(i for i, l in enumerate(b8) if l.startswith("import os, sys")); k1 = next(i for i, l in enumerate(b8) if l.startswith("# ---- (vii)")); k2 = next(i for i, l in enumerate(b8) if l.startswith("mpA = "))
exec("\n".join(b8[k0:k1] + [b8[k2]]))
out["what"] = "B7816 2, 4: the four new stills of the one start read by b7809.third.py's own boxes, beside the sum's twelve reads; no search, no copy opened"
def kept(v): return v[v[:, 1] >= 0.75 * np.median(v[:, 1])].mean(0)
def five(nb, nc, nt, no): return [(nb[..., 0] / nb[..., 1]) / (nc[..., 0] / nc[..., 1]), (nb @ W) / (nc @ W), (nc @ W) / (nt @ W), (nc[..., 0] / nc[..., 1]) / (nt[..., 0] / nt[..., 1]), (nc @ W) / (no @ W)]
TB = tuple(float(t) for t in arg["TB"].split(",")); OB = tuple(float(t) for t in arg["OB"].split(","))
def ranges(p):
    d = json.load(open(p)); return d[[x for x in d if x.startswith("the ranges used")][0]]
r3j = ranges(arg["RANGE3"]); roj = ranges(arg["RANGE_OUT"]); RG = {s: [R1[s], R2[s], r3j[s][2], r3j[s][3], roj[s][2]] for s in ("Rest", "Laugh")}
out["the ranges used: one, two, three lightness, three red over green, the outer box's lightness"] = RG; out["cells"] = {}; allabs = []
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("CELL.")):
    pa = spec[0]; st = "Rest" if name.endswith("Rest") else "Laugh"
    if pa == arg["A"]: mp = mpA; info = None
    else: ride, mp, info = carry(pa)
    So = rd(pa); sp = mp["sp"] > 0.5; nr = ~(mp["rep"] > 0.5); Ms = [sp & inbox(mp["x"], mp["y"], BB), sp & inbox(mp["x"], mp["y"], CB) & nr, sp & inbox(mp["x"], mp["y"], TB) & nr, sp & inbox(mp["x"], mp["y"], OB) & nr]
    v = [float(t) for t in five(*[kept(So[m].astype(float)) for m in Ms])]; sm = [float(t) for t in arg["SUM." + name].split(",")]; df = [v[k] - sm[k] for k in range(3)]; allabs += [abs(t) for t in df]
    o = {"still": pa, "sha256, first 8": hashlib.sha256(open(pa, "rb").read()).hexdigest()[:8], "px: cheek, jaw, under the jaw, outer": [int(m.sum()) for m in Ms], "READ: one, two, three's lightness": r3(v[:3]), "THE SUM'S": r3(sm), "read less sum": r3(df),
         "beside: three's red over green, the outer box's lightness": r3(v[3:]), "room to the range's end: one, two, three lightness, three red over green, outer (under 0 is a miss)": r3([min(v[k] - RG[st][k][0], RG[st][k][1] - v[k]) for k in range(5)]),
         "px with a channel at 254 or over: cheek, jaw, under, outer": [int((So[m].max(-1) >= 254).sum()) for m in Ms], "the drawn means (dark px out): cheek, jaw, under": [[round(float(t), 1) for t in kept(So[m].astype(float))] for m in Ms[:3]], "the carry": (str(info)[:300] if info is not None else "A's own fit")}
    out["cells"][name] = o; print(name, json.dumps(o))
n = len(allabs); out["in all"] = {"reads": n, "within 0.015": int(sum(1 for t in allabs if t <= 0.015)), "over 0.015 to 0.030 (WEAK)": int(sum(1 for t in allabs if 0.015 < t <= 0.030)), "over 0.030": int(sum(1 for t in allabs if t > 0.030)), "the greatest": round(max(allabs), 4) if n else None,
                 "by my own lines": ("NOT ALL FOUR READ" if n < 12 else "STANDS" if max(allabs) <= 0.015 else "FALLS" if max(allabs) > 0.030 else "WEAK")}
print(json.dumps(out["in all"])); json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))

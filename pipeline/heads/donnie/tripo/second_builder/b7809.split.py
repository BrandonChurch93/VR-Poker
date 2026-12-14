# B7809 3 (ix), second sum: WHY part three reads 1.40 on my pictures and 0.98 on the copy: the paint and the light of the jaw
# box over the third box on A (film, rest); the kept light stills on part three; and whether it hangs on the third box chosen
# (the six candidates apart from both boxes, the box under the jaw box, a box between cheek and jaw). The front copy is read
# at rest as placed for each box (the named sum of (ix)). By sum; no start, nothing painted.
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); b8 = open(os.path.join(here, "b7809.third.py")).read().split("\n")
k0 = next(i for i, l in enumerate(b8) if l.startswith("import os, sys")); k1 = next(i for i, l in enumerate(b8) if l.startswith("# ---- (ix) the front copy"))
exec("\n".join(b8[k0:k1]))
out = {"what": "B7809 3 (ix), second sum: part three parted into paint and light on A; the kept light stills; other third boxes; by sum; no start, nothing painted", "the third box of the first sum": [float(t) for t in TB]}
SA = rd(arg["A"]); pA = backl(lin(SA)); ma = [float(t) for t in arg["MARKS_A"].split(",")]; spec = arg["COPY.F3rest"].split("|"); mc_ = [float(t) for t in spec[1].split(",")]; C = rd(spec[0])
def to(r):
    cx = sorted(int(round(mc_[2] + (c - ma[2]) / (ma[3] - ma[2]) * (mc_[3] - mc_[2]))) for c in r[0]); cy = sorted(int(round(mc_[0] + (c - ma[0]) / (ma[1] - ma[0]) * (mc_[1] - mc_[0]))) for c in r[1]); return cx, cy
def cbox(m):
    cx, cy = to(rect(m)["cols, rows (2 to 98 in 100)"]); return kept(C[cy[0]:cy[1] + 1, cx[0]:cx[1] + 1].reshape(-1, 3).astype(float))
def split(Tm_, S=SA, p=pA):
    kc = Cm & (S[..., 1] >= 0.75 * np.median(S[Cm][:, 1])); kt = Tm_ & (S[..., 1] >= 0.75 * np.median(S[Tm_][:, 1])); nc, nt = S[kc].mean(0), S[kt].mean(0)
    paint = float((tvp[kc].mean(0) @ W) / (tvp[kt].mean(0) @ W)); pre = float((p[kc].mean(0) @ W) / (p[kt].mean(0) @ W)); pc, pt = tvp[kc].mean(0), tvp[kt].mean(0)
    return {"px": int(Tm_.sum()), "part three on A: lightness, red over green": r3([float((nc @ W) / (nt @ W)), float((nc[0] / nc[1]) / (nt[0] / nt[1]))]), "the paint, jaw over this box: lightness (linear), red over green": r3([paint, float((pc[0] / pc[1]) / (pt[0] / pt[1]))]),
            "the px before tone, jaw over this box, lightness": round(pre, 4), "THE LIGHT: px before tone over paint": round(pre / paint, 4)}
def copy3(Tm_):
    nc, nt = cbox(Cm), cbox(Tm_); return r3([float((nc @ W) / (nt @ W)), float((nc[0] / nc[1]) / (nt[0] / nt[1]))])
out["the first sum's third box on A"] = split(Tm); out["the cheek box read the same way (jaw over CHEEK) on A"] = split(Bm)
print(json.dumps(out["the first sum's third box on A"])); print(json.dumps(out["the cheek box read the same way (jaw over CHEEK) on A"]))
out["the kept light stills, part three on A's boxes: lightness, red over green"] = {}
for name, path in [("A", arg["A"])] + [(k[6:], c.split("|")[0]) for k, c in arg.items() if k.startswith("LIGHT.") or k.startswith("OTHER.")]:
    S = rd(path); o = split(Tm, S, backl(lin(S))); out["the kept light stills, part three on A's boxes: lightness, red over green"][name] = [o["part three on A: lightness, red over green"], o["THE LIGHT: px before tone over paint"]]
print(json.dumps(out["the kept light stills, part three on A's boxes: lightness, red over green"]))
alt = [("candidate %d" % (i + 1), c[2]) for i, c in enumerate(ok)] + [("under the jaw box", (CB[0], CB[1], round(CB[2] - 0.024, 4), round(CB[3] - 0.024, 4))), ("between cheek and jaw", (0.040, 0.080, -0.088, -0.070)), ("inside of the jaw box", (round(CB[0] - 0.042, 4), round(CB[0] - 0.002, 4), CB[2], CB[3])), ("his right jaw (the mirror)", (-CB[1], -CB[0], CB[2], CB[3]))]
out["other third boxes"] = {}
for name, q in alt:
    m = skinpaint & inbox(X, Y, q) & ~rep
    if int(m.sum()) < 100: out["other third boxes"][name] = {"box": [float(t) for t in q], "px": int(m.sum()), "read": None}; continue
    o = split(m); o["box"] = [float(t) for t in q]; o["px off the paint's skin, in the repaint, of the box's skin px"] = [int((skin & inbox(X, Y, q) & ~skinpaint).sum()), int((skin & inbox(X, Y, q) & rep).sum()), int((skin & inbox(X, Y, q)).sum())]; o["the copy at rest as placed: lightness, red over green"] = copy3(m); out["other third boxes"][name] = o
    print(name, json.dumps(o))
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))

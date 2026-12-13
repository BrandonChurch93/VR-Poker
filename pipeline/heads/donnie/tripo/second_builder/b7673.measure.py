# B7673 6 (i), (iv): a reading on paper, NO start. Pushed BEFORE it is run.
# PART 1: a measure of PATCH and CHEEK that holds ALL THREE channels (sets and tone model of b7610.driver.py lines 14 to
# 41, unchanged). Per set: mean drawn colour (0 to 255); the linear mean's red over green AND blue over green; CIE Lab
# (D65) of the linear mean; the mean before tone by channel. Each beside P3's own on P3's two boxes of b7501's reads
# (PATCH cols 1123-1202 rows 291-352; CHEEK cols 1089-1150 rows 266-355; they OVERLAP, so CHEEK is ALSO given without
# the overlap, cols 1089-1122): the step to P3's (CIE76: whole, lightness, colour alone = a and b), and the step from
# patch to cheek inside each still and inside P3. ONE read of my git-ignored COPY of P3 (B7673 6 i), for reading only.
# PART 2 (RECKONED, no P3): patch and cheek levels against the reach w. Every direct light on his skin passes the
# line lights.ts 1511: (dot + w) / (1 + w)^2, so at one top the level is c + (P + w Q) / (1 + w)^2: three unknowns,
# and three kept stills at top half (T5 w 0.05, Q1 w 0.5, V1 w 1.5) give them exactly. Top WHOLE at w is taken as
# 2 L(w, half) - L(top off), top off as the kept still T at w 0.05 (ASSUMED the same at every w: item 328 measured it
# for the patch only). A FORECAST from three points, beyond them; nothing drawn.
# usage: python3 b7673.measure.py <fit.npz> <out.json> A=<still> S=name:path,... P3=<copy>
import os, sys, json
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "b7610.driver.py")).read().split("\n")
exec("\n".join(src[13:41]))
M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
WP = np.array([0.95047, 1.0, 1.08883])
def lab(l):
    t = (M @ l) / WP; f = np.where(t > 216 / 24389, np.cbrt(t), (24389 / 27 * t + 16) / 116)
    return np.array([116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])])
def one(a):
    l = lin(a); m = l.mean(0); L = lab(m); pre = backl(l).mean(0)
    return {"px": int(len(a)), "clipped": int((a >= 254).any(1).sum()), "drawn mean": [round(float(v), 1) for v in a.mean(0)],
            "red over green": round(float(m[0] / m[1]), 4), "blue over green": round(float(m[2] / m[1]), 4),
            "Lab": [round(float(v), 2) for v in L], "chroma": round(float(np.hypot(L[1], L[2])), 2), "hue deg": round(float(np.degrees(np.arctan2(L[2], L[1]))), 1),
            "before tone": [round(float(v), 4) for v in pre], "level": round(float(pre @ W), 4)}
def step(x, y):
    d = np.array(x["Lab"]) - np.array(y["Lab"])
    return {"whole": round(float(np.linalg.norm(d)), 1), "lightness": round(float(d[0]), 1), "colour alone": round(float(np.hypot(d[1], d[2])), 1), "a": round(float(d[1]), 1), "b": round(float(d[2]), 1)}
out = {"what": "B7673 6 (i): PATCH and CHEEK by three channels beside P3's own; 6 (iv): levels against the reach, RECKONED", "stills": {}}
P = rd(arg["P3"]); out["P3's copy read"] = "ONCE, for reading only: " + arg["P3"]
B = {"PATCH": (1123, 1202, 291, 352), "CHEEK": (1089, 1150, 266, 355), "CHEEK without the overlap": (1089, 1122, 266, 355)}
p3 = {k: one(P[r0:r1 + 1, c0:c1 + 1].reshape(-1, 3)) for k, (c0, c1, r0, r1) in B.items()}
p3["patch to cheek"] = step(p3["PATCH"], p3["CHEEK"]); p3["patch to cheek without the overlap"] = step(p3["PATCH"], p3["CHEEK without the overlap"])
p3["patch over cheek"] = round(p3["PATCH"]["level"] / p3["CHEEK"]["level"], 3); p3["patch over cheek without the overlap"] = round(p3["PATCH"]["level"] / p3["CHEEK without the overlap"]["level"], 3)
out["P3's own"] = p3; print("P3", json.dumps(p3))
todo = [("A", arg["A"])] + [tuple(s.split(":", 1)) for s in arg.get("S", "").split(",") if s]
lev = {}
for name, path in todo:
    S = A if name == "A" else rd(path); o = {k: one(S[m]) for k, m in sets.items()}
    for k in ("PATCH", "CHEEK"):
        o[k]["step to P3's"] = step(o[k], p3[k])
        o[k]["red over green, over P3's"] = round(o[k]["red over green"] / p3[k]["red over green"], 3)
        o[k]["blue over green, over P3's"] = round(o[k]["blue over green"] / p3[k]["blue over green"], 3)
        o[k]["before tone over P3's"] = [round(x / y, 3) for x, y in zip(o[k]["before tone"], p3[k]["before tone"])]
    o["patch to cheek"] = step(o["PATCH"], o["CHEEK"]); o["patch over cheek"] = round(o["PATCH"]["level"] / o["CHEEK"]["level"], 3)
    lev[name] = {k: o[k]["level"] for k in ("PATCH", "CHEEK")}; out["stills"][name] = o; print(name, json.dumps(o))
if all(n in lev for n in ("T", "T5", "Q1", "V1")):
    r = {"model": "L(w) at top half = c + (P + w Q) / (1 + w)^2, exact through T5 (0.05), Q1 (0.5), V1 (1.5); top whole = 2 L - L(T)", "fit": {}, "forecast": []}
    f = {}
    for k in ("PATCH", "CHEEK"):
        ws = np.array([0.05, 0.5, 1.5]); y = np.array([lev[n][k] for n in ("T5", "Q1", "V1")])
        c, Pp, Q = np.linalg.solve(np.stack([np.ones(3), 1 / (1 + ws) ** 2, ws / (1 + ws) ** 2], 1), y)
        f[k] = (c, Pp, Q); r["fit"][k] = {"c": round(float(c), 4), "P": round(float(Pp), 4), "Q": round(float(Q), 4), "top off, T": lev["T"][k],
                                         "A drawn": lev["A"][k], "A by 2 T5 - T": round(2 * lev["T5"][k] - lev["T"][k], 4)}
    L = lambda k, w: f[k][0] + (f[k][1] + w * f[k][2]) / (1 + w) ** 2
    for w in (1.5, 2.0, 3.0, 4.0, 5.0, 6.0, 8.0, 12.0):
        h = {k: L(k, w) for k in f}; t = {k: 2 * h[k] - lev["T"][k] for k in f}
        r["forecast"].append({"reach": w, "top half: patch, cheek, P/C": [round(float(h["PATCH"]), 4), round(float(h["CHEEK"]), 4), round(float(h["PATCH"] / h["CHEEK"]), 3)],
                              "top WHOLE: patch, cheek, P/C": [round(float(t["PATCH"]), 4), round(float(t["CHEEK"]), 4), round(float(t["PATCH"] / t["CHEEK"]), 3)],
                              "top WHOLE: cheek over P3's 0.3963": round(float(t["CHEEK"] / 0.3963), 3), "top WHOLE: patch over P3's 0.3539": round(float(t["PATCH"] / 0.3539), 3)})
    out["levels against the reach, RECKONED"] = r; print("REACH", json.dumps(r))
json.dump(out, open(fout, "w"), indent=1)

# B7673 6 (ii), (iv), (v): RECKONED on paper, NO start, NO read of P3 (P3's numbers come from b7673_measure.reads.json).
# Pushed BEFORE it is run. WHY a second tool: the reach part of b7673.measure.py fitted c + (P + w Q) / (1 + w)^2 and
# gave the patch a floor ABOVE its top-off level (c 0.2691 against 0.1325): not physical, for the line lights.ts 1511
# CLAMPS at 0 and the top gives the patch nothing at w 0.05. That part is NOT used.
# PART a: level(w, s) = level with the top off (kept still T) + (s / 0.5) K max(d + w, 0) / (1 + w)^2, K and d of each
# box from the kept stills at top half (T5 w 0.05, Q1 w 0.5, V1 w 1.5; least squares; the patch from Q1 and V1, T5 a
# check). ASSUMED: what is not the top's stays as T at every w. A FORECAST beyond w 1.5.
# PART b: grades tried on V1's kept px by my tone model (mask taken as 1, as b7669_quick.reckon.py): each a triple
# times V1's grade; R1's triple first, as a CHECK against R1 as drawn. By the three-channel measure beside P3's own.
# PART c: the count of the text a head-alone gain would take, in the file and in the kept served text: a print.
# usage: python3 b7673_reach.reckon.py <fit.npz> <out.json> A=<still> V1=<still> READS=<b7673_measure.reads.json>
import os, sys, json
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "b7610.driver.py")).read().split("\n")
exec("\n".join(src[13:41]))
R = json.load(open(arg["READS"])); st = R["stills"]; p3 = R["P3's own"]; out = {"what": "B7673 6 (ii), (iv), (v): RECKONED, a forecast; nothing drawn"}
lv = lambda n, k: st[n][k]["level"]; g = lambda d, w: max(d + w, 0.0) / (1 + w) ** 2; fit = {}
for k in ("PATCH", "CHEEK"):
    b = lv("T", k); pts = [(0.05, lv("T5", k) - b), (0.5, lv("Q1", k) - b), (1.5, lv("V1", k) - b)]; use = pts[1:] if k == "PATCH" else pts
    best = None
    for d in np.arange(-0.6, 0.8001, 0.0005):
        gs = np.array([g(d, w) for w, _ in use]); y = np.array([v for _, v in use]); K = float(gs @ y / (gs @ gs)); e = float(((K * gs - y) ** 2).sum())
        if best is None or e < best[0]: best = (e, float(d), K)
    _, d, K = best; fit[k] = (b, d, K)
    out.setdefault("fit", {})[k] = {"top off (T)": b, "d": round(d, 4), "K at top half": round(K, 4), "top's part drawn at w 0.05, 0.5, 1.5": [round(v, 4) for _, v in pts], "by the fit": [round(K * g(d, w), 4) for w, _ in pts]}
L = lambda k, w, s: fit[k][0] + s / 0.5 * fit[k][2] * g(fit[k][1], w)
rows = []
for w, s in ((1.5, 0.5), (3.0, 0.5), (1.5, 1.0), (2.0, 1.0), (3.0, 1.0), (4.0, 1.0), (5.0, 1.0), (6.0, 1.0), (8.0, 1.0)):
    p, c = L("PATCH", w, s), L("CHEEK", w, s)
    rows.append({"reach": w, "top": s, "patch": round(p, 4), "patch over P3's": round(p / p3["PATCH"]["level"], 3), "cheek": round(c, 4), "cheek over P3's": round(c / p3["CHEEK"]["level"], 3), "patch over cheek": round(p / c, 3),
                 "face-on px's share of a light": round(g(1.0, w), 3), "edge-on px's share": round(g(0.0, w), 3)})
out["levels against the reach"] = rows
M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]]); WP = np.array([0.95047, 1.0, 1.08883])
def lab(l):
    t = (M @ l) / WP; f = np.where(t > 216 / 24389, np.cbrt(t), (24389 / 27 * t + 16) / 116); return np.array([116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])])
V = rd(arg["V1"]); cl = float(lin(np.array(254.0))); gr = []
for name, m in (("R1's, a CHECK", (0.90, 1.08, 1.08)), ("G1", (0.90, 1.04, 1.40)), ("G2", (0.90, 1.00, 1.30)), ("G3", (0.85, 1.05, 1.45)), ("G4", (0.95, 1.02, 1.30))):
    o = {"grade times V1's": list(m), "grade": [round(x * y, 3) for x, y in zip((1.92, 2.48, 2.28), m)]}
    for k, msk in sets.items():
        pre = backl(lin(V[msk])) * np.array(m); dl = fwd(pre); mm = dl.mean(0); Lb = lab(mm); q = np.array(p3[k]["Lab"]); dd = Lb - q
        o[k] = {"level over P3's": round(float(pre.mean(0) @ W) / p3[k]["level"], 3), "red over green, over P3's": round(float(mm[0] / mm[1]) / p3[k]["red over green"], 3),
                "blue over green, over P3's": round(float(mm[2] / mm[1]) / p3[k]["blue over green"], 3), "Lab": [round(float(v), 2) for v in Lb], "hue deg": round(float(np.degrees(np.arctan2(Lb[2], Lb[1]))), 1),
                "chroma": round(float(np.hypot(Lb[1], Lb[2])), 1), "step to P3's: whole, lightness, colour alone": [round(float(np.linalg.norm(dd)), 1), round(float(dd[0]), 1), round(float(np.hypot(dd[1], dd[2])), 1)],
                "clipped": int((dl >= cl).any(1).sum())}
    gr.append((name, o))
out["grades on V1's px"] = dict(gr)
t = "dotNLWrap * directLight.color"
out["text a head-alone gain would take"] = {"text": t, "in /tmp/w/j3/src/world/lights.ts": open("/tmp/w/j3/src/world/lights.ts").read().count(t), "in the kept served text": open("/dev/shm/s1/b7638/served.lights.ts.txt").read().count(t)}
json.dump(out, open(fout, "w"), indent=1)
print(json.dumps(out["fit"])); [print(json.dumps(r)) for r in rows]; [print(n, json.dumps(o)) for n, o in gr]; print(json.dumps(out["text a head-alone gain would take"]))

# B7729 5: SUMS and readings of KEPT px; no start, no still made, NO read of the copy (P3's numbers come from the kept
# b7673_measure.reads.json). Three parts.
# (a) X2 BY SUM: b7724_sum.py's one chin paint per tier (it met B7724's run to the printed digit). RULE for X2: red stays
#     X1's 1.728 (on his chin's paint red is cut at 1 down to a grade of 1.397, so it costs the test nothing); green and blue
#     go the SAME fraction t of the way back from X1's to the page's, the least t in steps of 0.001 at which all four
#     readings hold 0.965 by this sum with the three numbers rounded to three places.
# (b) HUE from kept stills, film at rest (night.later, seed 3, tick 190): A as the page stands, W the reach alone (5.0, the
#     page's grade; B7704), X1 (B7678): b7678.measure.py's own reads on PATCH and CHEEK (b7610's sets, lines 14 to 41).
#     X2 and any other grade BY SUM: W's px taken back before tone (backl), each channel times grade / the page's grade,
#     toned again (fwd). CHECK of that sum: the same done with X1's grade, beside the kept X1 still's own reads.
# (c) For the forehead test's red: on his skin px of the kept stills, the 8-bit red of W where X1's red is 222 to 232 (the
#     test printed rMax 227 under X1), and the same by the sum for X2. Another scene than the test's: a guide, not its px.
# usage: python3 -B b7729_sum.py <fit.npz> <out.json> A=<still> W=<still> X1=<still> READS=<b7673_measure.reads.json>
import os, sys, json
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "b7610.driver.py")).read().split("\n")
exec("\n".join(src[13:41]))
R = json.load(open(arg["READS"])); p3 = R["P3's own"]
M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]]); WP = np.array([0.95047, 1.0, 1.08883])
def lab(l):
    t = (M @ l) / WP; f = np.where(t > 216 / 24389, np.cbrt(t), (24389 / 27 * t + 16) / 116); return np.array([116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])])
X1G = np.array([1.728, 2.678, 2.462]); PAGE = np.array([1.92, 2.48, 2.28])
PR = {"rough": dict(paint=0.3966, drawn=0.9131, pic=238.7, upper=225.6, lower=237.0), "film": dict(paint=0.396, drawn=0.9117, pic=238.7, upper=232.2, lower=244.3)}
def picture(c):
    c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
def piclum(p, g): return float(picture(p * g) @ W) * 255
def solve(pr):
    best = None
    for r in np.arange(0.30, 0.95, 0.0001):
        g, b = np.linalg.solve(np.array([[W[1], W[2]], [W[1] * X1G[1], W[2] * X1G[2]]]), np.array([pr["paint"] - W[0] * r, pr["drawn"] - W[0] * X1G[0] * r]))
        if g <= 0 or b <= 0: continue
        p = np.array([r, g, b]); miss = abs(piclum(p, X1G) - pr["pic"])
        if best is None or miss < best[0]: best = (miss, p)
    return best[1]
paint = {t: solve(pr) for t, pr in PR.items()}
def four(g): return {f"{t} {row}": round(PR[t][row] / piclum(paint[t], g), 4) for t in ("rough", "film") for row in ("upper", "lower")}
X2 = None
for t in np.arange(0, 1.0001, 0.001):
    g = np.array([1.728, round(2.678 - t * 0.198, 3), round(2.462 - t * 0.182, 3)])
    if min(four(g).values()) >= 0.965: X2 = g; X2t = round(float(t), 3); break
out = {"what": "B7729 5: X2 by sum; hue from kept stills and by sum; the copy not opened", "chin paint by tier": {t: [round(float(v), 4) for v in p] for t, p in paint.items()},
       "mouth-tone by sum": {"the page's grade": four(PAGE), "X1": four(X1G), "X2": four(X2)}, "X2": [float(v) for v in X2], "X2's fraction of the way back in green and blue": X2t,
       "chin's picture lum, rough": {"page": round(piclum(paint["rough"], PAGE), 1), "X2": round(piclum(paint["rough"], X2), 1), "X1": round(piclum(paint["rough"], X1G), 1)}}
print("X2", out["X2"], "t", X2t); print("mouth-tone by sum", json.dumps(out["mouth-tone by sum"])); print("chin", out["chin's picture lum, rough"])
def reads(lsets):
    o = {}
    for k, l in lsets.items():
        mm = l.mean(0); Lb = lab(mm); pre = backl(l).mean(0); dd = Lb - np.array(p3[k]["Lab"])
        o[k] = {"level": round(float(pre @ W), 4), "level over P3's": round(float(pre @ W) / p3[k]["level"], 3), "red over green, over P3's": round(float(mm[0] / mm[1]) / p3[k]["red over green"], 3),
                "blue over green, over P3's": round(float(mm[2] / mm[1]) / p3[k]["blue over green"], 3), "Lab": [round(float(v), 2) for v in Lb],
                "step to P3's: whole, lightness, colour alone": [round(float(np.linalg.norm(dd)), 1), round(float(dd[0]), 1), round(float(np.hypot(dd[1], dd[2])), 1)],
                "picture lum, 8 bit": round(float((picture(l) @ W).mean()) * 255, 1)}
    o["patch over cheek"] = round(o["PATCH"]["level"] / o["CHEEK"]["level"], 3); o["patch over cheek, picture lum"] = round(o["PATCH"]["picture lum, 8 bit"] / o["CHEEK"]["picture lum, 8 bit"], 3)
    return o
ST = {n: rd(arg[n]) for n in ("W", "X1")}; ST["A"] = A
def bysum(g): return {k: fwd(backl(lin(ST["W"][m])) * (g / PAGE)) for k, m in sets.items()}
out["hue"] = {"A, as the page stands (kept still)": reads({k: lin(ST["A"][m]) for k, m in sets.items()}), "W, the reach alone (kept still)": reads({k: lin(ST["W"][m]) for k, m in sets.items()}),
              "X1 (kept still)": reads({k: lin(ST["X1"][m]) for k, m in sets.items()}), "X1 BY SUM from W (the check)": reads(bysum(X1G)), "W BY SUM from W (the sum's own floor)": reads(bysum(PAGE)),
              "X2 BY SUM from W": reads(bysum(X2))}
for n, o in out["hue"].items():
    print(n); [print("   ", k, json.dumps(o[k])) for k in ("PATCH", "CHEEK")]; print("    patch over cheek", o["patch over cheek"], "; by picture lum", o["patch over cheek, picture lum"])
sel = skin & (ST["X1"][..., 0] >= 222) & (ST["X1"][..., 0] <= 232); wr = ST["W"][sel][:, 0]
x2r = np.round(picture(fwd(backl(lin(ST["W"][sel])) * (X2 / PAGE)))[:, 0] * 255)
out["red, 8 bit, on skin px where X1's red is 222 to 232"] = {"px": int(sel.sum()), "X1's red, mean": round(float(ST["X1"][sel][:, 0].mean()), 1), "W's red: mean, least, most": [round(float(wr.mean()), 1), float(wr.min()), float(wr.max())],
    "X2's red by sum: mean, least, most": [round(float(x2r.mean()), 1), float(x2r.min()), float(x2r.max())],
    "skin px with red 240 or more: A, W, X1": [int((skin & (ST[n][..., 0] >= 240)).sum()) for n in ("A", "W", "X1")], "skin px": int(skin.sum()),
    "most red on skin: A, W, X1": [float(ST[n][skin][:, 0].max()) for n in ("A", "W", "X1")]}
print(json.dumps(out["red, 8 bit, on skin px where X1's red is 222 to 232"]))
json.dump(out, open(fout, "w"), indent=1)

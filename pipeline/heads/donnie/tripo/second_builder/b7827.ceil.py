# B7827 5 (i): THE TEXEL CEILINGS FOR GREEN AND BLUE (and red beside). Rule and forecasts F204 to F207 in B7827_5_1_0. Pushed
# BEFORE it is run. A sum on the page's two head files as they stand in the tree, read only. It runs b7809.make.py's own lines
# up to the jaw's weight and STOPS THERE: no head is written, nothing painted, no copy opened; it writes only its json.
# usage: python3 -B b7827.ceil.py <out.json> TREE=<tree> OUT=<a scratch dir the make's head line asks for; nothing is written in it>
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); mk = open(os.path.join(here, "b7809.make.py")).read().split("\n")
m0 = next(i for i, l in enumerate(mk) if l.startswith("import io, os")); m1 = next(i for i, l in enumerate(mk) if l.startswith("    wgtJ = "))
mine = '''
    def ceil_(Lc, w):
        return 1.0 + (1.0 / np.maximum(Lc, 1e-6) - 1.0) / np.maximum(w, 1e-6)
    sets = {"the blotch's texels": (kept_all, wgtC), "the cheek patch's texels (weight over 0)": (wgtC > 0, wgtC), "the cheek box's texels": (Cb, wgtC), "the jaw box's texels": (J, wgtJ), "the jaw patch's texels (weight over 0)": (wgtJ > 0, wgtJ)}
    o = {"the file": [path, sha(raw), len(raw)], "the paint's size": [Wd, H]}
    for nm, (m, w) in sets.items():
        c = ceil_(L[m], w[m][:, None]); ok = w[m] > 0
        o[nm] = {"texels": int(m.sum()), "of them with weight over 0": int(ok.sum()), "mean weight": round(float(w[m].mean()), 4),
                 "greatest value as it stands: red, green, blue": r3(L[m].max(0)), "the 95 in 100 value: red, green, blue": r3(np.quantile(L[m], 0.95, axis=0)),
                 "LEAST ceiling (the first texel clips): red, green, blue": r3(c[ok].min(0)) if ok.any() else None,
                 "ceiling at 5 in 100 of the set's texels: red, green, blue": r3([np.quantile(np.where(ok, c[:, k], np.inf), 0.05) for k in range(3)]),
                 "ceiling at 1 in 100: red, green, blue": r3([np.quantile(np.where(ok, c[:, k], np.inf), 0.01) for k in range(3)]),
                 "share clipped by channel at factor 1.35, 1.65, 1.65": r3((L[m] * (1 + w[m][:, None] * (np.array([1.35, 1.65, 1.65]) - 1)) > 1.0).mean(0)),
                 "share clipped by channel at factor 1.35, 2.40, 2.40": r3((L[m] * (1 + w[m][:, None] * (np.array([1.35, 2.40, 2.40]) - 1)) > 1.0).mean(0))}
    out["tiers"][tier] = o; print(tier, json.dumps(o))
'''
exec("\n".join(mk[m0:m1 + 1]) + mine)
out["what"] = "B7827 5 (i): the texel ceilings of the paint for green and blue (red beside), on the page's two heads as they stand; by sum; no head written, nothing painted, no start, no copy opened"
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))

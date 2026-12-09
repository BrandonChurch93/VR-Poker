#!/usr/bin/env python3
"""scratch print (lead's B4166 (3), point 1740): where the opening's upper edge stands on rough and on film at the
laugh, column by column of the drawn stills, which points hold it, and what each shape of the laugh gives those
points in height. Writes nothing.
   python3 upper_mid.py <pair folder> <spec json: shapes, world, cam> <film's still folder> <rough's still folder>"""
import sys, json, numpy as np
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE); sys.path.insert(0, HERE + '/scratch'); sys.path.insert(0, '/tmp/vh/sc')
import at_still as A, lip_teeth_row as LT, outline_cols as OC
pair, specf, wf, wr = sys.argv[1:5]; spec = json.load(open(specf)); W = spec["shapes"]; cam = spec["cam"] if isinstance(spec["cam"], str) else ",".join(str(x) for x in spec["cam"])
E = {"film": OC.edges(wf, "film"), "rough": OC.edges(wr, "rough")}; G = {t: LT.load("%s/vince-head.%s.glb" % (pair, t)) for t in ("film", "rough")}; H = {}
for t, g in G.items():
    pt = A.parts(g); Q = A.lay(g, W); px = A.proj(Q, spec["world"], cam); H[t] = (pt, Q, px)
def holders(t, x0, x1):
    g = G[t]; pt, Q, px = H[t]; top = np.median([E[t][x][0] for x in range(x0, x1) if x in E[t]]); m = (g["part"] == 0) & (px[:, 0] >= x0) & (px[:, 0] < x1) & (np.abs(px[:, 1] - top) <= 3.0); i = np.nonzero(m)[0]
    return top, i[np.argsort(-px[i, 2])][::-1]
def gives(t, i): g = G[t]; return {k: W[k] * g["T"][k][i, 1] * 1000 for k in W if k in g["T"] and abs(W[k] * g["T"][k][i, 1]) > 5e-5}
print("columns of the 13.3 degree still, 12 px wide; top = the opening's first row (median); holders = showing points within 3 rows of it, nearest the eye first")
for x0 in range(448, 640, 12):
    for t in ("film", "rough"):
        g = G[t]; pt, Q, px = H[t]; top, hs = holders(t, x0, x0 + 12)
        print(" x %d-%d %s: top row %.0f; %s" % (x0, x0 + 11, t, top, "; ".join("%d%s (px %.0f, %.1f; rest y %.1f z %.1f; rises %.2f mm)" % (i, " line" if pt["upLine"][i] else (" behind" if pt["sb"][i] else ""), px[i, 0], px[i, 1], g["P"][i, 1] * 1000, g["P"][i, 2] * 1000, (Q[i, 1] - g["P"][i, 1]) * 1000) for i in hs[:4]) or "none"))
print("what each shape of the laugh gives in height (mm), rough's upper line points within 30 mm of the middle beside film's nearest upper line point:")
ptr, Qr, pxr = H["rough"]; ptf, Qf, pxf = H["film"]; fu = np.nonzero(ptf["upLine"])[0]; gr, gf = G["rough"], G["film"]; seen = set()
for i in sorted(np.nonzero(ptr["upLine"] & (np.abs(gr["P"][:, 0]) <= 0.030))[0], key=lambda i: gr["P"][i, 0]):
    k = int(ptr["grp"][i])
    if k in seen: continue
    seen.add(k); d = np.linalg.norm(gf["P"][fu] - gr["P"][i], axis=1); j = int(fu[d.argmin()]); a, b = gives("rough", i), gives("film", j); x = int(round(pxr[i, 0])); tr = E["rough"].get(x, (None,))[0]; tf = E["film"].get(x, (None,))[0]
    print(" rough %d rest (%.1f, %.1f, %.1f) px (%.0f, %.1f), drawn top there rough %s film %s; film %d %.2f mm off px (%.0f, %.1f); rises rough %.2f film %.2f: %s" % (i, *(gr["P"][i] * 1000), pxr[i, 0], pxr[i, 1], tr, tf, j, d.min() * 1000, pxf[j, 0], pxf[j, 1], (Qr[i, 1] - gr["P"][i, 1]) * 1000, (Qf[j, 1] - gf["P"][j, 1]) * 1000,
          ", ".join("%s %.2f/%.2f" % (n.replace("mouth", "m").replace("Left", "L").replace("Right", "R"), a.get(n, 0), b.get(n, 0)) for n in W if abs(a.get(n, 0) - b.get(n, 0)) > 0.08)))

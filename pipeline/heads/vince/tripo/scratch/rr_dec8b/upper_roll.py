import sys, json, numpy as np
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE); sys.path.insert(0, '/tmp/vh/sc')
import at_still as A, lip_teeth_row as LT
pair, specf = sys.argv[1:3]; spec = json.load(open(specf)); W = spec["shapes"]; cam = spec["cam"] if isinstance(spec["cam"], str) else ",".join(str(x) for x in spec["cam"])
gr = LT.load(pair + "/vince-head.rough.glb"); gf = LT.load(pair + "/vince-head.film.glb"); ptr = A.parts(gr); ptf = A.parts(gf); Qr = A.lay(gr, W); Qf = A.lay(gf, W); pxr = A.proj(Qr, spec["world"], cam); pxf = A.proj(Qf, spec["world"], cam)
showf = np.nonzero((gf["part"] == 0) & ~ptf["sb"])[0]; P = gr["P"]; seen = set()
sel = np.nonzero((gr["part"] == 0) & ~ptr["sb"] & (np.abs(P[:, 0]) <= 0.014) & (P[:, 1] > -0.1075) & (P[:, 1] < -0.097) & (P[:, 2] > 0.055))[0]
print("rough's showing points of the upper lip's roll within 14 mm of the middle (rest y -107.5 to -97), beside film's nearest showing point: px at the laugh, rise in mm, and the shapes that differ by over 0.08 mm (rough/film)")
for i in sorted(sel, key=lambda i: (round(P[i, 0] * 250), -P[i, 1])):
    k = int(ptr["grp"][i])
    if k in seen: continue
    seen.add(k); d = np.linalg.norm(gf["P"][showf] - P[i], axis=1); j = int(showf[d.argmin()])
    a = {n: W[n] * gr["T"][n][i, 1] * 1000 for n in W if n in gr["T"]}; b = {n: W[n] * gf["T"][n][j, 1] * 1000 for n in W if n in gf["T"]}
    print(" %d%s rest (%.1f, %.1f, %.1f) px (%.0f, %.1f) rises %.2f | film %d %.2f mm off px (%.0f, %.1f) rises %.2f | %s" % (i, " line" if ptr["upLine"][i] else "", *(P[i] * 1000), pxr[i, 0], pxr[i, 1], (Qr[i, 1] - P[i, 1]) * 1000, j, d.min() * 1000, pxf[j, 0], pxf[j, 1], (Qf[j, 1] - gf["P"][j, 1]) * 1000,
          ", ".join("%s %.2f/%.2f" % (n.replace("mouth", "m").replace("Left", "L").replace("Right", "R"), a.get(n, 0), b.get(n, 0)) for n in W if abs(a.get(n, 0) - b.get(n, 0)) > 0.08)))

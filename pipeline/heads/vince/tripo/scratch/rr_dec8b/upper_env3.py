import sys, json, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'); sys.path.insert(0, '/tmp/vh/sc')
import at_still as A, lip_teeth_row as LT, upper_env2 as E2
pair, specf = sys.argv[1:3]; spec = json.load(open(specf)); W = spec["shapes"]; cam = E2.camof(spec); xs = list(range(504, 569, 8))
for t in ("film", "rough"):
    g = LT.load("%s/vince-head.%s.glb" % (pair, t)); pt, ks = E2.prep(g); J = g["T"]["jawOpen"] * 1000; AA = g["T"]["viseme_aa"] * 1000
    for nm, w in (("jawOpen alone 1", {"jawOpen": 1}), ("the laugh", W)):
        px = A.proj(A.lay(g, w), spec["world"], cam); e = E2.env(g, ks, px, xs); print(t, nm)
        for x, (y, k) in zip(xs, e):
            print("  x %d row %.1f: %s" % (x, y, "; ".join("%d%s px (%.0f, %.1f) rest (%.1f, %.1f, %.1f) jawOpen (%.2f, %.2f, %.2f) aa y %.2f" % (i, "L" if pt["upLine"][i] else "", px[i, 0], px[i, 1], *(g["P"][i] * 1000), *J[i], AA[i, 1]) for i in g["tri"][k])))

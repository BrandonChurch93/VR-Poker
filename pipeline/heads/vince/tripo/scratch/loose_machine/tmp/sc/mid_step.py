import sys, json, numpy as np
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE); sys.path.insert(0, HERE + '/scratch'); sys.path.insert(0, '/tmp/vh/sc')
import at_still as A, lip_teeth_row as LT, upper_env2 as E2
pair, specf = sys.argv[1:3]; spec = json.load(open(specf)); W = spec["shapes"]; cam = E2.camof(spec); xs = list(range(496, 577, 8))
gf = LT.load(pair + "/vince-head.film.glb"); gr = LT.load(pair + "/vince-head.rough.glb"); ptf, kf = E2.prep(gf); ptr, kr = E2.prep(gr); grp = ptr["grp"]
poses = [("the laugh", W), ("jawOpen alone 1", {"jawOpen": 1}), ("jawOpen alone 0.5", {"jawOpen": 0.5}), ("the laugh with jawOpen 0.7", dict(W, jawOpen=0.7)), ("the laugh with jawOpen 0.1", dict(W, jawOpen=0.1))]
EF = {nm: E2.env(gf, kf, A.proj(A.lay(gf, w), spec["world"], cam), xs) for nm, w in poses}; J0 = gr["T"]["jawOpen"].copy(); roll = J0[1691].copy()
def show(tag):
    print(tag)
    for nm, w in poses:
        er = E2.env(gr, kr, A.proj(A.lay(gr, w), spec["world"], cam), xs); print("   %-30s %s" % (nm + ":", " ".join("%+5.1f" % (b[0] - a[0]) for a, b in zip(EF[nm], er))))
    Q = A.lay(gr, W); px = A.proj(Q, spec["world"], cam); print("   at the laugh: " + "; ".join("%d px (%.0f, %.1f)" % (i, px[i, 0], px[i, 1]) for i in (1741, 1740, 1694, 1691, 1692, 1837)))
print("rough - film in px, the upper lip's lowest showing row by its triangles, at x " + ", ".join(str(x) for x in xs)); print("the roll's point 1691 moves in jawOpen at 1 by (%.2f, %.2f, %.2f) mm" % tuple(roll * 1000)); show("as it stands")
for lam in [json.loads(a) for a in sys.argv[3:]]:
    gr["T"]["jawOpen"] = J0.copy()
    for p, l in lam.items():
        m = grp == grp[int(p)]; gr["T"]["jawOpen"][m] = J0[int(p)] + l * (roll - J0[int(p)])
    show("shares of the roll's move in jawOpen: %s -> %s" % (lam, {p: [round(float(v) * 1000, 2) for v in gr["T"]["jawOpen"][int(p)]] for p in lam}))

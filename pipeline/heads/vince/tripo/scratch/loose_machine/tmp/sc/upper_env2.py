import sys, json, numpy as np
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE); sys.path.insert(0, '/tmp/vh/sc')
import at_still as A, lip_teeth_row as LT
def prep(g, lim=0.020):
    pt = A.parts(g); P = g["P"]; ok = (g["part"] == 0) & (g["T"]["jawOpen"][:, 1] >= -0.008) & (np.abs(P[:, 0]) <= lim) & (P[:, 1] > -0.112) & (P[:, 1] < -0.090) & (P[:, 2] > 0.045)
    tri = g["tri"]; ks = np.nonzero(ok[tri].all(1) & ~pt["sb"][tri].all(1))[0]; return pt, ks
def env(g, ks, px, xs):
    tri = g["tri"]; out = []
    for x in xs:
        best = (-1.0, -1)
        for k in ks:
            p = px[tri[k]]
            if p[:, 0].min() > x or p[:, 0].max() < x: continue
            ys = [p[a, 1] + (p[b, 1] - p[a, 1]) * (x - p[a, 0]) / (p[b, 0] - p[a, 0]) for a, b in ((0, 1), (1, 2), (2, 0)) if (p[a, 0] - x) * (p[b, 0] - x) <= 0 and p[a, 0] != p[b, 0]]
            if ys and max(ys) > best[0]: best = (max(ys), int(k))
        out.append(best)
    return out
def camof(spec): return spec["cam"] if isinstance(spec["cam"], str) else ",".join(str(x) for x in spec["cam"])
if __name__ == "__main__":
    pair, specf = sys.argv[1:3]; spec = json.load(open(specf)); W = spec["shapes"]; xs = list(range(496, 577, 8)); cam = camof(spec)
    gf = LT.load(pair + "/vince-head.film.glb"); gr = LT.load(pair + "/vince-head.rough.glb"); _, kf = prep(gf); _, kr = prep(gr)
    sm = {k: v for k, v in W.items() if "Smile" in k}; nj = {k: v for k, v in W.items() if k != "jawOpen"}
    poses = [("rest", {}), ("the laugh", W), ("the laugh without jawOpen", nj), ("the laugh with jawOpen 0.7", dict(W, jawOpen=0.7)), ("jawOpen alone 0.36", {"jawOpen": 0.36}), ("jawOpen alone 1", {"jawOpen": 1}), ("the two smiles alone at 1", sm), ("the laugh without the smiles", {k: v for k, v in W.items() if "Smile" not in k}), ("the laugh without mouthUpperUp", {k: v for k, v in W.items() if "UpperUp" not in k}), ("the laugh without cheekSquint, noseSneer", {k: v for k, v in W.items() if "cheek" not in k and "nose" not in k}), ("viseme_aa alone 1", {"viseme_aa": 1})]
    print("the upper lip's lowest showing row by its triangles (points not with the jaw, within 20 mm of the middle): rough - film in px at x " + ", ".join(str(x) for x in xs))
    for nm, w in poses:
        ef = env(gf, kf, A.proj(A.lay(gf, w), spec["world"], cam), xs); er = env(gr, kr, A.proj(A.lay(gr, w), spec["world"], cam), xs)
        print(" %-42s %s" % (nm + ":", " ".join("%+5.1f" % (b[0] - a[0]) for a, b in zip(ef, er))))

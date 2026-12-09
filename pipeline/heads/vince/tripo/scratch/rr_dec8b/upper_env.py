import sys, json, numpy as np
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE); sys.path.insert(0, '/tmp/vh/sc')
import at_still as A, lip_teeth_row as LT
def env(g, spec, W, xs, lim=0.020):
    cam = spec["cam"] if isinstance(spec["cam"], str) else ",".join(str(x) for x in spec["cam"]); pt = A.parts(g); P = g["P"]; Q = A.lay(g, W); px = A.proj(Q, spec["world"], cam)
    ok = (g["part"] == 0) & (g["T"]["jawOpen"][:, 1] >= -0.008) & (np.abs(P[:, 0]) <= lim) & (P[:, 1] > -0.112) & (P[:, 1] < -0.090) & (P[:, 2] > 0.045)
    tri = g["tri"]; ks = np.nonzero(ok[tri].all(1))[0]; out = {}
    for x in xs:
        best = (-1, -1)
        for k in ks:
            p = px[tri[k]]
            if p[:, 0].min() > x or p[:, 0].max() < x: continue
            ys = []
            for a, b in ((0, 1), (1, 2), (2, 0)):
                xa, xb = p[a, 0], p[b, 0]
                if (xa - x) * (xb - x) <= 0 and xa != xb: ys.append(p[a, 1] + (p[b, 1] - p[a, 1]) * (x - xa) / (xb - xa))
            if ys and max(ys) > best[0]: best = (max(ys), int(k))
        out[x] = best
    return out, pt, px
if __name__ == "__main__":
    pair, specf = sys.argv[1:3]; spec = json.load(open(specf)); W = spec["shapes"]; xs = list(range(456, 632, 8)); R = {}
    for t in ("film", "rough"):
        g = LT.load("%s/vince-head.%s.glb" % (pair, t)); R[t] = (g,) + env(g, spec, W, xs) + (env(g, spec, {}, xs)[0],)
    print("the upper lip's lowest row by its triangles alone (points not with the jaw, within 20 mm of the middle), at the laugh and at rest; x: film, rough (rough - film) | at rest film, rough (rough - film) | rough's triangle that holds it at the laugh")
    for x in xs:
        gf, ef, _, _, ef0 = R["film"]; gr, er, ptr, pxr, er0 = R["rough"]; k = er[x][1]; t = gr["tri"][k]
        print(" x %d: %.1f %.1f (%+.1f) | %.1f %.1f (%+.1f) | %d %s" % (x, ef[x][0], er[x][0], er[x][0] - ef[x][0], ef0[x][0], er0[x][0], er0[x][0] - ef0[x][0], k, ", ".join("%d%s(%.0f,%.1f)" % (i, "L" if ptr["upLine"][i] else ("b" if ptr["sb"][i] else ""), pxr[i, 0], pxr[i, 1]) for i in t)))

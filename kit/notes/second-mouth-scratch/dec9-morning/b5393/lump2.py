# SCRATCH lump2.py (B5393 (4)): a READ, no build. The upper lip's rim at a face's shapes, raw head against fitted head (mesh head, mm, the mesh's own frame; x over 0 is the picture's right).
# upper-lip skin = points matched by UV between the two files, at rest |x| under 42, z over 8, y from -93 to -76, whose jawOpen step is under 3 mm (the lower lip rides the jaw).
# the rim in a band of x = the lowest y of the upper-lip skin there, at the face's shapes. Then the fitted file's points that have NO raw twin (the mouth's piece) near that rim.
import sys, json, numpy as np
sys.argv = ['lump.py', sys.argv[1], sys.argv[2]] + sys.argv[3:]
exec(open('/tmp/s100/lump.py').read().split("raw, fit = sys.argv[1], sys.argv[2]")[0])
P0, U0, T0, F0, _ = head(sys.argv[1]); P1, U1, T1, F1, _ = head(sys.argv[2]); match = np.load('/tmp/s100/lump.match.npy'); m = match >= 0
up1 = m & (np.abs(P1[:, 0]) < 42) & (P1[:, 2] > 8) & (P1[:, 1] > -93) & (P1[:, 1] < -76) & (np.linalg.norm(T1['jawOpen'], axis=1) < 3)
print(f"upper-lip skin points (matched): {int(up1.sum())}; the fitted file's points with no raw twin: {int((~m).sum())}")
bands = [(a, a + 4) for a in range(8, 40, 4)]
for nm, sf in (("laugh's peak", '/tmp/hd/shapes.json'), ("laugh's hold", '/tmp/hd/shapes.hold.json')):
    sh = json.load(open(sf)); X0, _ = pose(P0, T0, sh); X1, _ = pose(P1, T1, sh)
    print(nm + ": band of |x| mm: rim y raw LEFT | raw RIGHT (right less left) || rim y fitted LEFT | fitted RIGHT (right less left) || fitted less raw, LEFT | RIGHT || no-twin points within 4 mm of the right rim: count, lowest y less the rim, greatest z less the rim's z; the same at the LEFT")
    for a, b in bands:
        out = []; rim = {}
        for X, M, tag in ((X0, match[up1], 'raw'), (X1, np.nonzero(up1)[0], 'fit')):
            for side, s in (('L', -1), ('R', 1)):
                xs = X[M][:, 0] * s; w = (xs >= a) & (xs < b)
                if w.any():
                    k = M[w][np.argmin(X[M][w][:, 1])]; rim[tag + side] = X[k]
        def y(t): return rim[t][1] if t in rim else float('nan')
        nt = {}
        for side, s in (('L', -1), ('R', 1)):
            r = rim.get('fit' + side)
            if r is None: nt[side] = 'none'; continue
            Q = X1[~m]; w = (Q[:, 0] * s >= a) & (Q[:, 0] * s < b) & (np.abs(Q[:, 1] - r[1]) < 4) & (np.abs(Q[:, 2] - r[2]) < 6)
            nt[side] = f"{int(w.sum())}, {((Q[w][:,1].min() - r[1]) if w.any() else float('nan')):+.2f}, {((Q[w][:,2].max() - r[2]) if w.any() else float('nan')):+.2f}"
        print(f"   {a:2d} to {b:2d}: {y('rawL'):7.2f} | {y('rawR'):7.2f} ({y('rawR') - y('rawL'):+.2f}) || {y('fitL'):7.2f} | {y('fitR'):7.2f} ({y('fitR') - y('fitL'):+.2f}) || {y('fitL') - y('rawL'):+.2f} | {y('fitR') - y('rawR'):+.2f} || R {nt['R']}; L {nt['L']}")

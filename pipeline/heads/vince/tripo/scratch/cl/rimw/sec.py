import sys, json, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/tmp/vh/cl/at'); sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import lip_teeth_row as LT, at_still as A, raster as R
pair, tier, xs = sys.argv[1], sys.argv[2], [float(v) for v in sys.argv[3].split(',')]; w = json.load(open('/dev/shm/vh/w.far.json')); g = LT.load("%s/vince-head.%s.glb" % (pair, tier)); pt = A.parts(g); N = R.facings(g, pt)
P = g["P"]; Q = A.lay(g, w["shapes"]); J = g["T"]["jawOpen"]; part = g["part"]
print('shapes over 0.05 at the far frame:', {k: round(v, 3) for k, v in w["shapes"].items() if abs(v) > 0.05})
lo = pt["loLine"]; print('lower line mean come-down at 1: %.1f mm' % (-J[lo][:, 1].mean() * 1000))
for x in xs:
    m = (part == 0) & (np.abs(P[:, 0] * 1000 - x) < 1.6) & (P[:, 1] * 1000 > -118) & (P[:, 1] * 1000 < -96) & (P[:, 2] * 1000 > 15)
    idx = np.nonzero(m)[0]; idx = idx[np.argsort(-Q[idx, 1])]; seen = set(); print('x %.0f mm: %d points' % (x, len(idx)))
    for i in idx:
        kq = tuple(np.round(P[i] * 1e5).astype(int))
        if kq in seen: continue
        seen.add(kq); print('   p %5d rest (%6.1f %6.1f %5.1f) posed (%6.1f %6.1f %5.1f) jaw dy %5.1f  n rest (%5.2f %5.2f %5.2f) %s%s%s' % (i, *(P[i] * 1000), *(Q[i] * 1000), J[i, 1] * 1000, *N[i], 'sb ' if pt["sb"][i] else '', 'UPLINE ' if pt["upLine"][i] else '', 'LOLINE' if pt["loLine"][i] else ''))

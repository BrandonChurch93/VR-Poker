import sys, json, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/tmp/vh/cl/at'); sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import lip_teeth_row as LT, at_still as A
pair, tier = sys.argv[1:3]; w = json.load(open('/dev/shm/vh/w.far.json')); g = LT.load("%s/vince-head.%s.glb" % (pair, tier)); pt = A.parts(g)
P = g["P"]; T = g["T"]; part = g["part"]; tri = g["tri"]; Q = A.lay(g, w["shapes"]); J = T["jawOpen"]
up = pt["upLine"]; sb = pt["sb"] & ~pt["line"]
print(tier, 'points', len(P), 'sb (not line)', int(sb.sum()), 'upper line', int(up.sum()), 'lower line', int(pt["loLine"].sum()))
o = np.argsort(P[up][:, 0]); ux = P[up][o, 0]
def rel(X, i): return X[i, 1] - np.interp(X[i, 0], X[up][np.argsort(X[up][:, 0]), 0], X[up][np.argsort(X[up][:, 0]), 1])
ut = part == 1; print('upper teeth: x', P[ut][:, 0].min().round(4), P[ut][:, 0].max().round(4), 'y', P[ut][:, 1].min().round(4), P[ut][:, 1].max().round(4), 'z', P[ut][:, 2].min().round(4), P[ut][:, 2].max().round(4))
print('upper line: rest y', P[up][:, 1].min().round(4), P[up][:, 1].max().round(4), 'z', P[up][:, 2].min().round(4), P[up][:, 2].max().round(4), 'x', ux.min().round(4), ux.max().round(4))
# classes of sb by jaw share: share = J.y / (J.y of the lower line's mean)
jl = J[pt["loLine"]][:, 1].mean(); sh = J[:, 1] / jl
mid = sb & (P[:, 0] > ux.min() + 0.004) & (P[:, 0] < ux.max() - 0.004)
print('lower line jawOpen dy mean', jl.round(4))
idx = np.nonzero(mid)[0]
r0 = np.array([rel(P, i) for i in idx]); r1 = np.array([rel(Q, i) for i in idx])
for lo, hi in ((-0.2, 0.15), (0.15, 0.5), (0.5, 0.85), (0.85, 2)):
    m = (sh[idx] >= lo) & (sh[idx] < hi)
    if m.any(): print('  sb with jaw share %.2f..%.2f: %d points; rest y under the upper line (mm) min/med/max %.2f %.2f %.2f; at the far frame %.2f %.2f %.2f; rest z %.4f..%.4f' % (lo, hi, m.sum(), 1e3 * r0[m].min(), 1e3 * np.median(r0[m]), 1e3 * r0[m].max(), 1e3 * r1[m].min(), 1e3 * np.median(r1[m]), 1e3 * r1[m].max(), P[idx][m][:, 2].min(), P[idx][m][:, 2].max()))
# by shape: how far each shape of the far frame moves the low-share sb points relative to the line (y)
low = idx[sh[idx] < 0.5]
for nm, v in w["shapes"].items():
    if nm in T and abs(v) > 1e-3:
        d = (v * T[nm][low][:, 1]); dl = v * T[nm][up][:, 1]
        if np.abs(d).max() > 2e-4 or np.abs(dl).max() > 2e-4: print('   %s %.3f: moves the low-share sb y by %.2f..%.2f mm (mean %.2f), the upper line by %.2f..%.2f (mean %.2f)' % (nm, v, 1e3 * d.min(), 1e3 * d.max(), 1e3 * d.mean(), 1e3 * dl.min(), 1e3 * dl.max(), 1e3 * dl.mean()))

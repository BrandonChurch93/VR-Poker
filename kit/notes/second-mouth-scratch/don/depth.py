# where the two rows stand in his head at the laugh's peak, mm. usage: depth.py <glb>
import sys, numpy as np
sys.path.insert(0, '/home/user/workspace/vr-poker/pipeline/mouth'); import glbio
W = dict(jawOpen=0.60, mouthSmileLeft=1, mouthSmileRight=1, cheekSquintLeft=0.75, cheekSquintRight=0.75, mouthLowerDownLeft=1, mouthLowerDownRight=1, mouthUpperUpLeft=0.25, mouthUpperUpRight=0.25)
g, b = glbio.load(sys.argv[1]); D = glbio.read_draw(g, b, 'head'); R = D['attrs']['POSITION'].astype(float); P = R.copy()
for k, v in W.items():
    if k in D['names']: P += v * D['targets'][D['names'].index(k)]
part = np.round(D['attrs']['_PART'][:, 0]).astype(int)
for nm, k in (('upper', 1), ('lower', 2)):
    for lab, Q in (('rest', R), ('peak', P)):
        q = Q[part == k] * 1000; front = q[q[:, 2] > q[:, 2].max() - 6]
        print(nm, lab, 'points', len(q), 'x', q[:, 0].min().round(1), q[:, 0].max().round(1), 'y', q[:, 1].min().round(1), q[:, 1].max().round(1), 'z', q[:, 2].min().round(1), q[:, 2].max().round(1), '| front 6 mm: x', front[:, 0].min().round(1), front[:, 0].max().round(1), 'mean x', front[:, 0].mean().round(2))
        if lab == 'peak':
            for zc in (0, -6, -12, -18):
                s = q[(q[:, 2] > q[:, 2].max() + zc - 3) & (q[:, 2] <= q[:, 2].max() + zc + 3)]
                if len(s): print('   band z', zc, 'x', s[:, 0].min().round(1), s[:, 0].max().round(1), 'top y', s[:, 1].max().round(1), 'left top', s[s[:, 0] < 0][:, 1].max().round(1), 'right top', s[s[:, 0] > 0][:, 1].max().round(1))
# the lower lip's edge at the peak: skin points near the mouth, highest y per x band below the opening
skin = (part == 0) | (part == 6); q = P[skin] * 1000; r = R[skin] * 1000
for x0 in range(-30, 31, 6):
    m = (np.abs(q[:, 0] - x0) < 3) & (r[:, 1] < -90.5) & (r[:, 1] > -110) & (r[:, 2] > 5)
    if m.any():
        i = np.argmax(q[m][:, 1]); print('lower lip x', x0, 'top y', q[m][i, 1].round(1), 'z', q[m][i, 2].round(1), 'points', int(m.sum()))

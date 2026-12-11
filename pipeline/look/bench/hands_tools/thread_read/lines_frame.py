# lines_frame.py FRAME: no picture opened. The hem's seen line of each cuff at FRAME (833 or 1500), for cloth_rows.py and hem_rows.py:
# frame 400's eight points of lines400.txt ("right, whole", "left, whole"), each moved as the hem ring's nearest corner moves between
# proj.mjs's corners.json of frame 400 (op_rough) and of FRAME (op_rough_FRAME). row_own.py's own way (its lines 75 to 78), here for both
# cuffs. Prints lines in lines400.txt's form and how far the points moved. The rough tier's corners are used for both tiers, as frame 400's
# lines are.
import json, sys, numpy as np
T = '/tmp/wp/thr2'; F = sys.argv[1]
L4 = dict(l.strip().split('|') for l in open(T + '/lines400.txt') if '|' in l)
C4 = json.load(open(T + '/op_rough/corners.json'))['meshes']; CF = json.load(open(T + '/op_rough_%s/corners.json' % F))['meshes']
for sd in ('right', 'left'):
    kk = [k for k in C4 if sd in k][0]; a4, aF = np.array(C4[kk]['rows']), np.array(CF[kk]['rows'])
    hr = np.where(np.abs(((0.9798 - a4[:, 2]) / 0.67).round(4) - 0.1920) < 0.00015)[0]
    pts = np.array([[float(v) for v in q.split(',')] for q in L4[sd + ', whole'].split(';')])
    near = [hr[np.argmin(np.hypot(a4[hr, 3] - q[0], a4[hr, 4] - q[1]))] for q in pts]; off = np.hypot(a4[near, 3] - pts[:, 0], a4[near, 4] - pts[:, 1])
    mv = aF[near, 3:5] - a4[near, 3:5]; p2 = pts + mv
    print('%s, whole|%s' % (sd, ';'.join('%.1f,%.1f' % (x, y) for x, y in p2)))
    print('# %s: mesh %s, %d corners on the hem\'s ring; points lie %.1f to %.1f px from their nearest ring corner at 400; moved by %.1f to %.1f px; x order kept: %s'
          % (sd, kk, len(hr), off.min(), off.max(), np.hypot(*mv.T).min(), np.hypot(*mv.T).max(), bool((np.diff(p2[:, 0]) > 0).all())))

# lines_way.py CORNERS_DIR: no picture opened. lines_frame.py's own way, between the standing tree's corners at frame 400 (op_rough/corners.json)
# and the corners of CORNERS_DIR (proj.mjs on a scratch tip, frame 400, rough): each of lines400.txt's eight points moved as the hem ring's nearest
# corner moves. Prints lines400.txt's own lines (whole, first, middle, last) and how far the points moved. Control: CORNERS_DIR = op_rough gives
# lines400.txt back.
import json, sys, numpy as np
T = '/tmp/wp/thr2'; D = sys.argv[1]
L4 = dict(l.strip().split('|') for l in open(T + '/lines400.txt') if '|' in l)
C4 = json.load(open(T + '/op_rough/corners.json'))['meshes']; CF = json.load(open(D + '/corners.json'))['meshes']
for sd in ('left', 'right'):
    kk = [k for k in C4 if sd in k][0]; a4, aF = np.array(C4[kk]['rows']), np.array(CF[kk]['rows'])
    assert a4.shape == aF.shape and (a4[:, :3] == aF[:, :3]).all()
    hr = np.where(np.abs(((0.9798 - a4[:, 2]) / 0.67).round(4) - 0.1920) < 0.00015)[0]
    pts = np.array([[float(v) for v in q.split(',')] for q in L4[sd + ', whole'].split(';')])
    near = [hr[np.argmin(np.hypot(a4[hr, 3] - q[0], a4[hr, 4] - q[1]))] for q in pts]; off = np.hypot(a4[near, 3] - pts[:, 0], a4[near, 4] - pts[:, 1])
    mv = aF[near, 3:5] - a4[near, 3:5]; p2 = pts + mv; f = lambda P: ';'.join(('%d,%.1f' % (round(x), y)) if abs(x - round(x)) < 1e-9 and abs(y * 2 - round(y * 2)) < 1e-9 else '%.1f,%.1f' % (x, y) for x, y in P)
    for name, sl in (('whole', slice(0, 8)), ('first', slice(0, 3)), ('middle', slice(2, 5)), ('last', slice(5, 8))): print('%s, %s|%s' % (sd, name, f(p2[sl])))
    allmv = np.hypot(*(aF[hr, 3:5] - a4[hr, 3:5]).T)
    print('# %s: mesh %s, %d corners on the hem\'s ring; the 8 points lie %.1f to %.1f px from their nearest ring corner; moved by %.2f to %.2f px (dx %+.2f to %+.2f, dy %+.2f to %+.2f); every ring corner moved by %.2f to %.2f px; x order kept: %s'
          % (sd, kk, len(hr), off.min(), off.max(), np.hypot(*mv.T).min(), np.hypot(*mv.T).max(), mv[:, 0].min(), mv[:, 0].max(), mv[:, 1].min(), mv[:, 1].max(), allmv.min(), allmv.max(), bool((np.diff(p2[:, 0]) > 0).all())))

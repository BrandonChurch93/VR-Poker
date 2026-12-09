import json, os, sys
import numpy as np
sys.dont_write_bytecode = True
HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; os.environ['VINCE_TRIPO'] = HERE; sys.path.insert(0, HERE); sys.path.insert(0, '/tmp/vh/trav')
import mouth_read as mr, lid_travel as lt
g = mr.load(sys.argv[1]); h = g['head']; T = h['T']; faces = json.load(open(sys.argv[2])); PX = lt.PX * 1e3
for side, nm in (('left', 'eyeball_L'), ('right', 'eyeball_R')):
    c = np.array(g[nm]['node']['translation'], float)
    for fn in sys.argv[3:]:
        w = faces[fn].get('shapes', faces[fn]); tb, Ts, _ = lt.raster(mr.posed(g, w), T, c); ball = tb >= len(Ts)
        xs = np.where(ball.any(0))[0]; lo = np.array([np.where(ball[:, x])[0].max() for x in xs]); up = np.array([np.where(ball[:, x])[0].min() for x in xs])
        ymm = (480 - lo) * PX; xmm = (xs - 480) * PX; k = int(round(1.0 / PX))
        st = ymm[k:] - ymm[:-k]; i = int(np.argmax(np.abs(st)))
        # the line every 2 mm
        print(side, fn, 'slit columns', len(xs), 'x %.1f..%.1f mm' % (xmm[0], xmm[-1]), '| lower edge mm over the ball\'s middle every 2 mm:', ' '.join('%.1f' % ymm[j] for j in range(0, len(xs), 2 * k)))
        print('     largest change of the lower edge over 1 mm across: %.2f mm at x %.1f mm; changes over 1.0 mm: %s' % (st[i], xmm[i], [(round(float(xmm[j]), 1), round(float(st[j]), 2)) for j in range(0, len(st), max(k // 2, 1)) if abs(st[j]) > 1.0]))

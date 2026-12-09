import json, os, sys
import numpy as np
sys.dont_write_bytecode = True
HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import mouth_read as mr, lid_ball as lb
g = mr.load(sys.argv[1]); h = g['head']; T = h['T']; faces = json.load(open(sys.argv[2]))
for side, nm in (('left', 'eyeball_L'), ('right', 'eyeball_R')):
    c = np.array(g[nm]['node']['translation'], float)
    for fn in sys.argv[3:]:
        w = faces[fn].get('shapes', faces[fn]); E, _ = lb.edge(mr.posed(g, w), T, c)
        q = np.array([e[3] for e in E]); so = np.array([e[1] for e in E]) * 1e3; d = (q - c) * 1e3
        k = 11
        print(side, fn, 'every 2 mm across: x', ' '.join('%.0f' % v for v in d[::k, 0]))
        print('      up     ', ' '.join('%.1f' % v for v in d[::k, 1]))
        print('      forward', ' '.join('%.1f' % v for v in d[::k, 2]))
        print('      off    ', ' '.join('%.1f' % v for v in so[::k]))
        dz = np.abs(d[5:, 2] - d[:-5, 2]); dy = np.abs(d[5:, 1] - d[:-5, 1]); i = int(np.argmax(dz)); j = int(np.argmax(dy))
        print('      largest change over 0.9 mm across: forward %.2f mm at x %.1f; up %.2f mm at x %.1f' % (dz[i], d[i, 0], dy[j], d[j, 0]))

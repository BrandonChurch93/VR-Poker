import sys, numpy as np
sys.dont_write_bytecode = True
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import pick_seat as ps
f = sys.argv[1]; head, g = ps.load(f); P = head.P; T = head.T; n = len(P); ex = g['head']['node']['extras']; nums = ex['partNumbers']
hid = np.zeros(n, bool); hid[np.asarray(ex.get('skinBehindTheLips', []), int)] = True
skin = T[head.kind['skin']]; on = np.zeros(n, bool); on[np.unique(skin[hid[skin].any(1)])] = True; on &= ~hid; rim = np.where(on)[0]
cl = rim[np.argmax(P[rim, 0])]; cr = rim[np.argmin(P[rim, 0])]
def d(nm):
    s = head.shapes[nm]
    if isinstance(s, tuple):
        o = np.zeros((n, 3)); o[s[0]] = s[1]; return o
    return np.asarray(s).reshape(n, 3)
print('type', type(head.shapes), type(head.shapes.get('jawOpen')) if hasattr(head.shapes, 'get') else '')
names = ['jawOpen', 'mouthSmileLeft', 'mouthLowerDownLeft', 'mouthUpperUpLeft', 'cheekSquintLeft', 'noseSneerLeft']
D = {k: d(k) for k in names}; jm = np.linalg.norm(D['jawOpen'], axis=1); low = jm >= 0.5 * jm.max()
print('corner L', cl, np.round(P[cl] * 1e3, 1).tolist(), 'jaw-side' if low[cl] else 'upper', {k: np.round(D[k][cl] * 1e3, 1).tolist() for k in names})
r = np.linalg.norm(P[rim] - P[cl], axis=1); o = np.argsort(r)
for i in rim[o][:28]:
    print('%5d r %5.1f mm %s x %6.1f y %6.1f z %5.1f | dy jaw %6.1f smile %5.1f lowerDown %5.1f upperUp %5.1f cheek %5.1f sneer %5.1f | laugh dy %6.1f dx %5.1f dz %5.1f' % (i, np.linalg.norm(P[i] - P[cl]) * 1e3, 'low' if low[i] else 'up ', *(P[i] * 1e3), *(D[k][i, 1] * 1e3 for k in names),
          *((0.5 * D['jawOpen'][i, j] + D['mouthSmileLeft'][i, j] + 0.5 * D['mouthLowerDownLeft'][i, j] + 0.16 * D['mouthUpperUpLeft'][i, j] + 0.5 * D['cheekSquintLeft'][i, j] + 0.11 * D['noseSneerLeft'][i, j]) * 1e3 for j in (1, 0, 2))))

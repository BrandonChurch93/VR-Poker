import sys, json, numpy as np
sys.dont_write_bytecode = True
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import mouth_read as mr
def ramp(t):
    t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)
def field(g, K):
    d = g['head']; P = d['P']; part = d['part']; J = g['acc'](d['targets'][d['names'].index('jawOpen')]['POSITION']).astype(float)
    wx = 1 - ramp((np.abs(P[:, 0]) - K['wholeHalfWidthM']) / K['fadeWidthM'])
    wy = 1 - ramp((K['wholeDownToYM'] - P[:, 1]) / K['fadeDownM'])
    wj = ramp((-J[:, 1] - K['jawFallFromM']) / K['jawFallOverM'])
    wz = ramp((P[:, 2] - K['frontFromZM']) / K['frontOverM'])
    w = wx * wy * wj * wz * np.isin(part, (0, 5))
    return w, J
if __name__ == '__main__':
    g = mr.load(sys.argv[1]); d = g['head']; P = d['P']; part = d['part']
    K = json.load(open(sys.argv[2])); w, J = field(g, K)
    lt = part == 2; f = lt & (np.abs(P[:, 0]) < 0.02)
    print('lower teeth front z mm', round(P[f, 2].max() * 1e3, 1), 'top y', round(P[f, 1].max() * 1e3, 1), 'jaw fall there mm', round(-J[f, 1].mean() * 1e3, 1))
    sk = (part == 0) & (np.abs(P[:, 0]) < 0.02) & (P[:, 1] < -0.105) & (P[:, 1] > -0.13)
    print('skin there: z range', round(P[sk, 2].min() * 1e3, 1), round(P[sk, 2].max() * 1e3, 1), 'jaw fall mm min/median/max', np.round(np.percentile(-J[sk, 1] * 1e3, [0, 50, 100]), 1))
    for pt in (0, 5):
        m = (part == pt) & (w > 0.01); print('part', pt, 'points moved', int(m.sum()), 'whole', int(((part == pt) & (w > 0.99)).sum()), 'z range mm', (round(P[m, 2].min() * 1e3, 1), round(P[m, 2].max() * 1e3, 1)) if m.any() else None, 'y range', (round(P[m, 1].min() * 1e3, 1), round(P[m, 1].max() * 1e3, 1)) if m.any() else None)
    Jn = np.linalg.norm(J, axis=1); print('jawOpen largest move mm', round(Jn.max() * 1e3, 2), 'at', np.round(P[Jn.argmax()] * 1e3, 1), 'part', part[Jn.argmax()])
    J2 = J.copy(); J2[:, 1] -= K['peelM'] * w; print('with the peel', round(np.linalg.norm(J2, axis=1).max() * 1e3, 2))

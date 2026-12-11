# page_bow.py TIER: no picture opened, no draw. page_rule.py's reading and rule and page_hem.py's (a2) as they stand; for each change, over rough's
# seen third (film: the hem corners the page moves most): hem to the second row in mm; and the hem's ring's bow along the arm: how far its corners
# stand toward the hand (+) from the straight way between the two end corners of the part read, greatest and at the middle corner.
import sys, numpy as np
src = open('/tmp/wp/zc/page_rule.py').read(); exec(src[:src.index('for side in (')])
src2 = open('/tmp/wp/zc/page_hem.py').read(); exec(src2[src2.index('def moved_a2'):src2.rindex('for side in (')])
for side in ('left', 'right'):
    G = glb(ROOT + '%s-hand.%s.glb' % (side, tier))
    if tier == 'rough':
        a, b = G['%s_hand_mesh' % side], G['%s_hand_shadow_mesh' % side]; P = np.vstack([a['POSITION'], b['POSITION']]); cloth = np.concatenate([a['_PART'][:, 0], b['_PART'][:, 0]]).round() == 1; d = D['%s_hand' % side]
    else:
        a = G['%s_denim_cuff_mesh' % side]; P = a['POSITION'].copy(); cloth = np.ones(len(P), bool); d = D['%s_denim_cuff' % side]
    PD = np.array(d['position']['v']).reshape(-1, 3); UV = np.array(d['uv']['v']).reshape(-1, 2); s = cloth
    U = UV[:, 0]; vs = (1 - UV[:, 1]) if tier == 'film' else (0.9798 - UV[:, 1]) / 0.67; vr = vs.round(4)
    def ring(v):
        q = np.where(s & (np.abs(vr - v) < 0.00015))[0]; q = q[np.argsort(U[q])]; return q[np.concatenate(([True], np.diff(U[q]) > 1e-4))]
    vv = sorted(v for v in np.unique(vr[s]) if len(ring(v)) >= 20 and 0.09 < v < 0.21); q = ring(min(vv, key=lambda x: abs(x - 0.1920)))
    us = U[q] if tier == 'film' else (U[q] * 1280 - 768) / 512
    if tier == 'rough': m = np.where((us >= 0.29) & (us <= 0.585))[0]
    else:
        mvd = np.abs(PD[q, 2] - P[q, 2]) * 1000; ml = np.where(mvd > 0.4 * mvd.max())[0] if side == 'left' else None
        m = ml if side == 'left' else m_left
        m_left = m
    def read(Q, label):
        def at(v, i):
            v = min(vv, key=lambda x: abs(x - v)); r = ring(v); return Q[r[np.argmin(np.abs(U[r] - U[i]))]]
        def row(v, i):
            va = min(x for x in vv if x >= v and x <= 0.1861); vb = max(x for x in vv if x < v); t = (va - v) / (va - vb); return (1 - t) * at(va, i) + t * at(vb, i)
        h1 = np.array([np.linalg.norm(row(0.1708, q[j]) - Q[q[j]]) for j in m]) * 1000; h2 = np.array([np.linalg.norm(row(0.1451, q[j]) - Q[q[j]]) for j in m]) * 1000
        z = Q[q[m], 2] * 1000; t = np.linspace(0, 1, len(m)); bow = (z[0] + (z[-1] - z[0]) * t) - z           # + is toward the hand (z runs up the arm)
        k = int(np.argmax(np.abs(bow)))
        print('   %-48s | %d | %.2f to %.2f, %.2f | %.2f to %.2f, %.2f | %+.2f | %+.2f | %.1f' % (label, len(m), h1.min(), h1.max(), np.median(h1), h2.min(), h2.max(), np.median(h2), bow[k], bow[len(m) // 2], z.max() - z.min()))
    print('%s %s: change | hem corners read | hem to first row, mm: least to greatest, median | hem to second row, mm | the bow, mm (+ toward the hand): the greatest | at the middle corner | the hem\'s spread along the arm over the part read, mm' % (tier, side))
    read(PD, 'the page as it stands (blendM 0.07)'); read(P, 'as BUILT (no draw forward)')
    for bl in (0.10, 0.14): read(moved(P, cloth, 'step', blend=bl)[0], 'smooth step kept, blendM %.2f' % bl)
    read(moved(P, cloth, 'even')[0], '(a) the fall even'); read(moved_a2(P, cloth)[0], '(a2) the arch undone evenly, the 3 mm over 25 mm')

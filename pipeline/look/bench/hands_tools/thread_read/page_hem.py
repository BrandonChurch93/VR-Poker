# page_hem.py TIER: no picture opened, no draw. page_rule.py's own reading and rule (its lines above its loop, taken as they stand), then for each
# change of the page's draw forward: the hem's ring's move along the arm against the page's mesh as it stands, the hem to the first row, the twins,
# the greatest move of any cloth corner, the lip's move. (a2): the part that undoes the builder's arch falls evenly; the 3 mm past the wrist's line
# falls by a smooth step over 25 mm from the lip.
import sys, numpy as np
src = open('/tmp/wp/zc/page_rule.py').read(); exec(src[:src.index('for side in (')])
def moved_a2(P, cloth, short=0.025):
    least = lip_of(P, cloth); back = max(least[N - 1], least[0], least[1]); here = here_of(least, P); sh = np.clip(here / max(1e-6, back), 0, 1)
    even = np.clip(1 - (P[:, 2] - here) / np.maximum(1e-6, 0.086 - here), 0, 1); Q = P.copy()
    Q[cloth, 2] -= (sh * (back * even + 0.003 * (1 - sstep((P[:, 2] - here) / short))))[cloth]; return Q, here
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
    here0 = here_of(lip_of(P, cloth), P)
    def read(Q, label):
        def at(v, i):
            v = min(vv, key=lambda x: abs(x - v)); r = ring(v); return Q[r[np.argmin(np.abs(U[r] - U[i]))]]
        def row(v, i):
            va = min(x for x in vv if x >= v and x <= 0.1861); vb = max(x for x in vv if x < v); t = (va - v) / (va - vb); return (1 - t) * at(va, i) + t * at(vb, i)
        tw = np.array([np.linalg.norm(row(0.1451, i) - row(0.1708, i)) for i in q]) * 1000; h1 = np.array([np.linalg.norm(row(0.1708, i) - Q[i]) for i in q]) * 1000
        hm = (PD[q, 2] - Q[q, 2]) * 1000                                   # + is toward the hand (z runs up the arm)
        if tier == 'rough': m = (us >= 0.29) & (us <= 0.585)
        else: m = np.array([np.linalg.norm(PD[i] - P[i]) for i in q]) * 1000 > 0.4 * (np.abs(PD[q, 2] - P[q, 2]).max() * 1000)   # film: the hem's corners the page moves by over 0.4 of its greatest move there
        mv = (PD[:, 2] - Q[:, 2])[cloth] * 1000; zz = PD[cloth, 2] * 1000; lipc = cloth & (np.abs(P[:, 2] - here0) < 5e-4)
        print('   %-46s | %d | %.2f to %.2f, %.2f | %+.2f to %+.2f, %+.2f | %.2f | %+.2f at %.0f mm; %+.2f at %.0f mm | %.2f | %+.2f to %+.2f' % (label, int(m.sum()), tw[m].min(), tw[m].max(), np.median(tw[m]), hm[m].min(), hm[m].max(), np.median(hm[m]),
              np.median(h1[m]), mv.max(), zz[np.argmax(mv)], mv.min(), zz[np.argmin(mv)], np.abs(Q[lipc, 2] - PD[lipc, 2]).max() * 1000, hm.min(), hm.max()))
    print('%s %s: change | hem corners read (the part the page moves most%s) | twins there, mm: least to greatest, median | the hem\'s ring\'s move against the page as it stands, mm, + toward the hand: least to greatest, median | hem to first row, mm, median | any cloth corner: greatest toward the hand, and where up the arm; greatest back | the lip\'s corners moved by at most, mm | the hem\'s ring\'s move over the whole ring' % (tier, side, ': rough\'s u 0.295 to 0.580' if tier == 'rough' else ''))
    read(PD, 'the page as it stands (blendM 0.07)'); read(P, 'as BUILT (no draw forward)')
    for bl in (0.10, 0.14, 0.20): read(moved(P, cloth, 'step', blend=bl)[0], 'smooth step kept, blendM %.2f' % bl)
    read(moved(P, cloth, 'even')[0], '(a) the fall even'); read(moved(P, cloth, 'even', rest=0.0)[0], '(a) with the lip to the wrist\'s line'); read(moved_a2(P, cloth)[0], '(a2) the arch undone evenly, the 3 mm over 25 mm')

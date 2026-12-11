# page_rule.py TIER: no picture opened, no draw, no file written but its own print. The cloth's corners as BUILT, read from the standing hand files
# (public/models/hands/<side>-hand.<tier>.glb, read only); the page's rule (src/hands/clay-pose.ts, cuffLip lines 366 to 392 and the draw forward lines
# 619 to 634, with CUFF.lipRestM -0.003, CUFF.lipSideM 0, CUFF.blendM 0.07 of src/hands/sleeve.ts) laid on them in arithmetic; the result against the
# page's mesh at rest (the dump). Then the same corners under other falls of the draw forward, for the twins' distance and the rings' gaps. A read.
import json, struct, sys, numpy as np
tier = sys.argv[1]; ROOT = '/home/user/workspace/VR-Poker/public/models/hands/'; D = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier))
CT = {5126: ('f', 4), 5123: ('H', 2), 5121: ('B', 1), 5125: ('I', 4)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def glb(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
    def acc(i):
        a = J['accessors'][i]; bv = J['bufferViews'][a['bufferView']]; c, sz = CT[a['componentType']]; k = NC[a['type']]
        off = bin0 + bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride') or sz * k
        raw = np.frombuffer(b, dtype=np.uint8, count=st * (a['count'] - 1) + sz * k, offset=off)
        idx = (np.arange(a['count'])[:, None] * st + np.arange(sz * k)[None, :]).ravel()
        return np.frombuffer(raw[idx].tobytes(), dtype='<' + c).reshape(a['count'], k).astype(float)
    return {m['name']: {k: acc(v) for k, v in m['primitives'][0]['attributes'].items() if k in ('POSITION', '_PART', 'TEXCOORD_0')} for m in J['meshes']}
def sstep(k): c = np.clip(k, 0, 1); return c * c * (3 - 2 * c)
N = 24
def lip_of(P, cloth):
    least = np.full(N, np.inf); k = np.round(np.arctan2(P[cloth, 0], P[cloth, 1]) / (2 * np.pi) * N + N).astype(int) % N
    np.minimum.at(least, k, P[cloth, 2]); known = [i for i in range(N) if np.isfinite(least[i])]
    for i in range(N):
        if np.isfinite(least[i]): continue
        b_ = 1
        while (i - b_) % N not in known: b_ += 1
        a_ = 1
        while (i + a_) % N not in known: a_ += 1
        least[i] = (least[(i - b_) % N] * a_ + least[(i + a_) % N] * b_) / (b_ + a_)
    return least
def here_of(least, P):
    f = (np.arctan2(P[:, 0], P[:, 1]) / (2 * np.pi) * N + N) % N; a = np.floor(f).astype(int) % N; k = f - np.floor(f); return least[a] * (1 - k) + least[(a + 1) % N] * k
def moved(P, cloth, fall, rest=-0.003, blend=0.07):
    least = lip_of(P, cloth); back = max(least[N - 1], least[0], least[1]); fill = back - rest; dip = max(1e-6, back - 0.0); here = here_of(least, P)
    if fall == 'step': f = 1 - sstep((P[:, 2] - here) / blend)
    else: f = np.clip(1 - (P[:, 2] - here) / np.maximum(1e-6, 0.086 - here), 0, 1)      # even, to nothing where the builder's arch is nothing (85 mm up the arm from the profile's start, z 0.086)
    share = np.clip(here / dip, 0, 1) * f; Q = P.copy(); Q[cloth, 2] -= (share * fill)[cloth]; return Q, back, here
def rings_read(P, UV, s, label):
    U = UV[:, 0]; vs = (1 - UV[:, 1]) if tier == 'film' else (0.9798 - UV[:, 1]) / 0.67; vr = vs.round(4)
    def ring(v):
        q = np.where(s & (np.abs(vr - v) < 0.00015))[0]; q = q[np.argsort(U[q])]; return q[np.concatenate(([True], np.diff(U[q]) > 1e-4))]
    vv = sorted(v for v in np.unique(vr[s]) if len(ring(v)) >= 20 and 0.09 < v < 0.21)
    def at(v, i):
        v = min(vv, key=lambda x: abs(x - v)); q = ring(v); return P[q[np.argmin(np.abs(U[q] - U[i]))]]
    def row(v, i):
        va = min(x for x in vv if x >= v and x <= 0.1861); vb = max(x for x in vv if x < v); t = (va - v) / (va - vb); return (1 - t) * at(va, i) + t * at(vb, i)
    q = ring(min(vv, key=lambda x: abs(x - 0.1920))); us = U[q] if tier == 'film' else (U[q] * 1280 - 768) / 512
    tw = np.array([np.linalg.norm(row(0.1451, i) - row(0.1708, i)) for i in q]) * 1000
    gp = np.array([[abs(at(a, i)[2] - at(b, i)[2]) for a, b in ((0.1860, 0.1578), (0.1578, 0.1296), (0.1296, 0.1014))] for i in q]) * 1000
    seen = (us >= 0.29) & (us <= 0.585) if tier == 'rough' else (tw >= 0) 
    print('   %-58s twins, mm: least %.2f, median %.2f, greatest %.2f; over rough\'s u 0.295 to 0.580: %s; gaps along the arm, mm: least %.2f, greatest %.2f' % (
        label, tw.min(), np.median(tw), tw.max(), ('%.2f to %.2f, median %.2f' % (tw[seen].min(), tw[seen].max(), np.median(tw[seen]))) if tier == 'rough' else 'film\'s u not matched', gp.min(), gp.max()))
    return tw
for side in ('left', 'right'):
    G = glb(ROOT + '%s-hand.%s.glb' % (side, tier))
    if tier == 'rough':
        a, b = G['%s_hand_mesh' % side], G['%s_hand_shadow_mesh' % side]; P = np.vstack([a['POSITION'], b['POSITION']]); part = np.concatenate([a['_PART'][:, 0], b['_PART'][:, 0]]).round(); cloth = part == 1
        nmain = len(a['POSITION']); d = D['%s_hand' % side]
    else:
        a = G['%s_denim_cuff_mesh' % side]; P = a['POSITION'].copy(); cloth = np.ones(len(P), bool); nmain = len(P); d = D['%s_denim_cuff' % side]
    PD = np.array(d['position']['v']).reshape(-1, 3); UVD = np.array(d['uv']['v']).reshape(-1, 2)
    print('%s %s: corners in the file(s) %d, in the page\'s mesh %d; cloth corners %d' % (tier, side, len(P), len(PD), int(cloth.sum())))
    if len(P) != len(PD): print('   COUNTS PART: no control by corner'); continue
    for nm, lipset in (('the lip taken over every cloth corner the page holds', cloth), ('the lip taken over the drawn mesh\'s cloth alone', cloth & (np.arange(len(P)) < nmain))):
        Q, back, here = moved(P, lipset, 'step'); Q2 = P.copy(); Q2[cloth] = moved(P, lipset, 'step')[0][cloth] if lipset is cloth else Q2[cloth]
        if lipset is not cloth:
            least = lip_of(P, lipset); bk = max(least[N - 1], least[0], least[1]); hr = here_of(least, P); sh = np.clip(hr / max(1e-6, bk), 0, 1) * (1 - sstep((P[:, 2] - hr) / 0.07)); Q2 = P.copy(); Q2[cloth, 2] -= (sh * (bk + 0.003))[cloth]; back = bk
        dz = np.abs(Q2 - PD)[cloth]; d0 = np.abs(P - PD)
        print('   control, %s: the lip\'s greatest dip %.2f mm; the rule against the page\'s mesh over the cloth: greatest %.3f mm, corners parting by over 0.01 mm: %d of %d; corners that are not cloth, the file against the page: greatest %.3f mm' % (
            nm, back * 1000, dz.max() * 1000, int((dz.max(1) > 1.0e-5 + 5e-6).sum()), int(cloth.sum()), (d0[~cloth].max() if (~cloth).any() else float('nan')) * 1000))
    mv = np.abs(PD - P)[cloth][:, 2] * 1000; print('   the page\'s move of the cloth along the arm (the page\'s mesh less the file): greatest %.2f mm; corners moved by over 0.05 mm: %d of %d; across the arm: greatest %.3f mm' % (mv.max(), int((mv > 0.05).sum()), int(cloth.sum()), np.abs(PD - P)[cloth][:, :2].max() * 1000))
    s = cloth; rings_read(P, UVD, s, 'as BUILT (the file, before the page\'s step):'); rings_read(PD, UVD, s, 'the page\'s mesh as it stands:')
    for bl in (0.10, 0.14, 0.20): rings_read(moved(P, cloth, 'step', blend=bl)[0], UVD, s, 'smooth step kept, CUFF.blendM %.2f:' % bl)
    Qa, back, here = moved(P, cloth, 'even'); rings_read(Qa, UVD, s, '(a) the fall even, to nothing where the arch is nothing:')
    Qb = moved(P, cloth, 'even', rest=0.0)[0]; rings_read(Qb, UVD, s, '(a) with the lip brought to the wrist\'s line, not 3 mm past:')
    lipc = cloth & (np.abs(P[:, 2] - here) < 5e-4); back_mv = (Qa[:, 2] - PD[:, 2])[cloth] * 1000; zz = PD[cloth, 2] * 1000
    print('   (a) against the page\'s mesh as it stands: corners within 0.5 mm of the lip (%d) moved by at most %.2f mm; the cloth moved back up the arm by at most %.2f mm, the greatest at %.0f mm up the arm; moved toward the hand by at most %.2f mm' % (
        int(lipc.sum()), np.abs(Qa[lipc, 2] - PD[lipc, 2]).max() * 1000 if lipc.any() else float('nan'), back_mv.max(), zz[np.argmax(back_mv)], -back_mv.min()))

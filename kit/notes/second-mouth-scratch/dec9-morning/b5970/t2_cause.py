#!/usr/bin/env python3
"""SCRATCH t2_cause.py <rough|film>: B5970 (3), by files, no build, no draw, nothing written: which part of the tip's file carries its red at
the far frame. The far frames' poses are read back from my base's kept pose files (t2_wallsim.solve: the head's turn, place and the shapes'
weights at each tick) and laid on: the base as it lies, the tip as it lies, and the base with ONE part of the tip's file put in its place in
memory (the tip's part-5 places; its part-4 places; its upper teeth; on film also its shapes, which are the head's own file's).
Read A (both tiers): the near class (piece before the skin's front, the skin under 50 mm behind) by piece_before_skin.py at every px middle
of the window x 420 to 680, y 330 to 480, by triangle.
Read B (rough): at each px where the tip's kept log names a dot and the base's does not, 8 by 8 points of the px: at how many the nearest
triangle that fronts the eye is the piece's (a head triangle with no skin point), by its part and its name."""
import sys, re, json, numpy as np
sys.path.insert(0, '/tmp/l11'); import t2_wallsim as S
tier = sys.argv[1]; S.WIN = tuple(int(x) for x in sys.argv[2].split(",")) if len(sys.argv) > 2 else S.WIN; BASE = '/tmp/s113/base.%s.glb' % tier; TIP = '/tmp/t2d/pair/two.%s.glb' % tier
def load(p):
    P, T, N, I, part = S.draw(p, 'head'); return dict(P=P, T=T, N=N, I=I, part=part.reshape(-1).astype(np.float32), tu=S.draw(p, 'teeth_upper'), tl=S.draw(p, 'teeth_lower'))
b, t_ = load(BASE), load(TIP); pi = b['part'].round().astype(int); assert np.array_equal(b['I'], t_['I']) and np.array_equal(b['part'], t_['part']) and b['N'] == t_['N']
def variant(kind):
    v = dict(b); v['P'] = b['P'].copy()
    if kind == 'base': return v
    if kind == 'tip': return dict(t_)
    if kind in ('part 5', 'part 4'): m = pi == int(kind[-1]); v['P'][m] = t_['P'][m]; return v
    if kind == 'upper teeth': v['tu'] = t_['tu']; return v
    if kind == 'shapes': v['T'] = t_['T']; v['tl'] = (b['tl'][0], t_['tl'][1], b['tl'][2], b['tl'][3]); return v
kinds = ['base', 'tip', 'part 5', 'part 4', 'upper teeth'] + (['shapes'] if tier == 'film' else [])
def meshes(v, s, R, t, w):
    return [{'name': 'head', 'world': S.b64(S.posed(v['P'], v['T'], v['N'], s, R, t, w).astype(np.float32)), 'index': S.b64(v['I']), 'part': S.b64(v['part'])}] + [{'name': n, 'world': S.b64(S.posed(d[0], d[1], d[2], s, R, t, w).astype(np.float32)), 'index': S.b64(d[3]), 'part': None} for n, d in (('teeth_upper', v['tu']), ('teeth_lower', v['tl']))]
mvr = np.nonzero((b['P'] != t_['P']).any(1))[0]
print('%s: rows whose places differ between the base\'s file and the tip\'s: %d; by part %s' % (tier, len(mvr), json.dumps({int(p): int((pi[mvr] == p).sum()) for p in sorted(set(pi[mvr].tolist()))})))
print('READ A, the near class at every px middle of the window, by triangle')
for tick in (40, 71, 100, 125):
    J, s, R, t, w, _, res = S.solve(tick)
    for k in kinds:
        o = S.read(J, meshes(variant(k), s, R, t, w), 'cause.%s' % tier); nr = [p for p in o['at'] if p['mm'] < S.FAR]; by = {}
        for p in nr: by[p['triangle']] = by.get(p['triangle'], 0) + 1
        print('   tick %d, %s: near %d px (outside the skin %d); %s' % (tick, 'the base as it lies' if k == 'base' else 'the tip as it lies' if k == 'tip' else 'the base with the tip\'s %s' % k, len(nr), sum(1 for p in nr if not p['back']), json.dumps(by, sort_keys=True)))
if tier == 'rough':
    print('READ B, the px where the tip\'s kept log names a dot and the base\'s does not')
    def dots(log):
        s_ = re.sub(r'\x1b\[[0-9;]*m', '', open(log, errors='replace').read()); out = {}
        for ln in s_.split('\n'):
            m = re.search(r'tick (\d+),.*the samples as shipped.*; dots (\d+): (.*)', ln) if ln.startswith('[fardots] rough') else None
            if m: out[int(m.group(1))] = set((int(x), int(y)) for x, y in re.findall(r'(\d+),(\d+) \(', m.group(3)))
        return out
    db, dt = dots('/tmp/s113/far_base.rough.log'), dots('/tmp/l11/far_tip.rough.log')
    for tick in (71, 100):
        new = sorted(dt.get(tick, set()) - db.get(tick, set())); gone = sorted(db.get(tick, set()) - dt.get(tick, set()))
        print('   tick %d: dots base %d, tip %d; on the tip alone %d (%s); on the base alone %d (%s)' % (tick, len(db.get(tick, ())), len(dt.get(tick, ())), len(new), ' '.join('%d,%d' % p for p in new[:6]) + (' ...' if len(new) > 6 else ''), len(gone), ' '.join('%d,%d' % p for p in gone)))
        J, s, R, t, w, _, _ = S.solve(tick); eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
        f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); tn = np.tan(np.radians(fov) / 2); G = 8
        for which, pxs in (('on the tip alone', new), ('on the base alone', gone)):
            if not pxs: continue
            X = np.concatenate([(x + (np.arange(G) + .5) / G).repeat(G) for x, y in pxs]); Y = np.concatenate([np.tile(y + (np.arange(G) + .5) / G, G) for x, y in pxs])
            for k in kinds:
                v = variant(k); best = np.full(len(X), 1e9); who = np.full(len(X), -1); cls = np.full(len(X), -1); sign = None
                for name, P, I, kd in (('head', S.posed(v['P'], v['T'], v['N'], s, R, t, w), v['I'], None), ('tu', S.posed(v['tu'][0], v['tu'][1], v['tu'][2], s, R, t, w), v['tu'][3], 7), ('tl', S.posed(v['tl'][0], v['tl'][1], v['tl'][2], s, R, t, w), v['tl'][3], 8)):
                    d = P - eye; z = d @ f; q = np.stack([W / 2 + (d @ r) / z / tn * (H / 2), H / 2 - (d @ u) / z / tn * (H / 2)], 1); A, B, C = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]
                    ar = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
                    if name == 'head':
                        pt = pi[I]; skin = (pt == 0).all(1); nearm = skin & (np.abs(A - np.array([W / 2, H / 2 + 40])).max(1) < 60); sign = 1 if (ar[nearm] > 0).sum() > (ar[nearm] < 0).sum() else -1
                        kd_ = np.where(skin, 0, np.where((pt != 0).all(1), pt.max(1), 9))
                    else: kd_ = np.full(len(I), kd)
                    lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C)
                    for j in np.nonzero((ar * sign > 1e-12) & (hi[:, 0] >= X.min()) & (lo[:, 0] <= X.max()) & (hi[:, 1] >= Y.min()) & (lo[:, 1] <= Y.max()))[0]:
                        a_, b_, c_ = A[j], B[j], C[j]; w0 = ((b_[0] - X) * (c_[1] - Y) - (b_[1] - Y) * (c_[0] - X)) / ar[j]; w1 = ((c_[0] - X) * (a_[1] - Y) - (c_[1] - Y) * (a_[0] - X)) / ar[j]; w2 = 1 - w0 - w1
                        ins = np.nonzero((w0 >= 0) & (w1 >= 0) & (w2 >= 0))[0]
                        if not len(ins): continue
                        zz = 1 / (w0[ins] / z[I[j, 0]] + w1[ins] / z[I[j, 1]] + w2[ins] / z[I[j, 2]]); up = zz < best[ins]; best[ins[up]] = zz[up]; who[ins[up]] = j if name == 'head' else -2; cls[ins[up]] = kd_[j]
                nm = {-1: 'nothing', 0: 'skin', 7: 'upper teeth', 8: 'lower teeth', 9: 'skin and piece mixed'}; by = {}
                for c in sorted(set(cls.tolist())): by[nm.get(c, 'piece part %d' % c)] = int((cls == c).sum())
                pt_ = {}
                for j in who[(cls >= 1) & (cls <= 6)]: pt_[int(j)] = pt_.get(int(j), 0) + 1
                rows = {int(j): [int(x) for x in v['I'][j] if x in set(mvr.tolist())] for j in pt_}
                print('      %s, %d px by 64 points, %s: nearest front %s; the piece\'s triangles %s; of their rows, those that differ between the files %s' % (which, len(pxs), 'the base as it lies' if k == 'base' else 'the tip as it lies' if k == 'tip' else 'the base with the tip\'s %s' % k, json.dumps(by), json.dumps(pt_, sort_keys=True), json.dumps({k_: v_ for k_, v_ in rows.items() if v_})))

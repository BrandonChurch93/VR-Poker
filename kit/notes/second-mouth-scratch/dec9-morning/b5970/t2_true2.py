#!/usr/bin/env python3
"""SCRATCH t2_true.py <base glb> <trial glb> [rough|film]: B5965 (4), the read by files of the TRUE trial file before its draw. Nothing is written.
(1) what differs between the two files, row by row; (2) open edges: the two files' triangles welded by place (0.001 mm) at rest, in each of
the 57 shapes alone at 1 and in the poses of ticks 71 and 100: edges that one triangle alone holds, in all and within 15 mm of the moved row;
and the loop's copies off their skin points; (3) holes: the head's material is one-sided, so a triangle that turns its back to the eye is
not drawn: of the triangles on the moved row, which face the far eye in the base and not in the trial, pose by pose; (4) the near class
(piece before the skin's front, the skin under 50 mm behind) by the far eye, every px middle of the window, pose by pose, both files."""
import sys, json, numpy as np
sys.path.insert(0, '/tmp/l11'); import t2_wallsim as S
import os
A, B = sys.argv[1], sys.argv[2]; import glbio
if os.environ.get('WIN'): S.WIN = tuple(int(x) for x in os.environ['WIN'].split(','))
print('window %s' % (S.WIN,))
DA = {n: glbio.read_draw(*glbio.load(A), n) for n in ('head', 'teeth_upper', 'teeth_lower')}; DB = {n: glbio.read_draw(*glbio.load(B), n) for n in ('head', 'teeth_upper', 'teeth_lower')}
for n in DA:
    a, b = DA[n], DB[n]; out = []
    for k in sorted(a['attrs']):
        x, y = np.asarray(a['attrs'][k]), np.asarray(b['attrs'][k]); x = x.reshape(len(x), -1); y = y.reshape(len(y), -1)
        rows = np.nonzero((x != y).any(1))[0] if x.shape == y.shape else None
        out.append('%s %s' % (k, 'shape differs' if rows is None else ('0 rows' if len(rows) == 0 else '%d rows %s' % (len(rows), rows.tolist()[:12]))))
    out.append('index %s' % ('the same' if np.array_equal(a['idx'], b['idx']) else 'DIFFERS')); out.append('shapes: %d of %d differ' % (sum(1 for u, v in zip(a['targets'], b['targets']) if not np.array_equal(u, v)), len(a['targets'])))
    print('(1) draw %s: %s' % (n, '; '.join(out)))
PA, T, N, I, part = S.draw(A, 'head'); PB = S.draw(B, 'head')[0]; partf = part.reshape(-1).astype(np.float32); pi = partf.round().astype(int)
mv = np.nonzero((PA != PB).any(1))[0]; print('(1) moved rows: %s; from %s to %s mm, %s mm' % (mv.tolist(), np.round(PA[mv] * 1000, 2).tolist(), np.round(PB[mv] * 1000, 2).tolist(), np.round(np.linalg.norm(PA[mv] - PB[mv], axis=1) * 1000, 3).tolist()))
z = np.load(S.TOOL + '/built/piece.%s.npz' % (sys.argv[3] if len(sys.argv) > 3 else 'rough'), allow_pickle=True); n5 = int((z['part'] == 5).sum()); p5 = np.nonzero(pi == 5)[0]; L = len(p5) - n5; cp = p5[-L:]; skin = np.nonzero(pi == 0)[0]
nearS = np.array([skin[np.linalg.norm(PA[skin] - PA[c], axis=1).argmin()] for c in cp])
tu = {'a': S.draw(A, 'teeth_upper'), 'b': S.draw(B, 'teeth_upper')}; tl = {'a': S.draw(A, 'teeth_lower'), 'b': S.draw(B, 'teeth_lower')}
J, s, R, t, w100, _, _ = S.solve(100); w71 = S.solve(71)[4]; eye = np.array(J['eye'], float)
poses = [('at rest', {})] + [(n, {n: 1.0}) for n in N] + [('tick 71\'s pose', w71), ('tick 100\'s pose', w100)]
tri_on = np.nonzero(np.isin(I, mv).any(1))[0] if len(mv) else np.array([], int)
def opens(X):
    k = np.round(X * 1e6).astype(np.int64); _, inv = np.unique(k, axis=0, return_inverse=True); inv = inv.reshape(-1); W = inv[I]
    ok = (W[:, 0] != W[:, 1]) & (W[:, 1] != W[:, 2]) & (W[:, 0] != W[:, 2]); W = W[ok]; Io = I[ok]
    e = np.concatenate([W[:, [0, 1]], W[:, [1, 2]], W[:, [2, 0]]]); eo = np.concatenate([Io[:, [0, 1]], Io[:, [1, 2]], Io[:, [2, 0]]]); e = np.sort(e, 1)
    u, first, cnt = np.unique(e, axis=0, return_index=True, return_counts=True); one = first[cnt == 1]
    nearc = sum(1 for i in one if min(np.linalg.norm(X[mv] - X[eo[i, 0]], axis=1).min(), np.linalg.norm(X[mv] - X[eo[i, 1]], axis=1).min()) < 0.015) if len(mv) else 0
    return int((cnt == 1).sum()), int(nearc), int((cnt > 2).sum())
def faces(Xw): 
    v = Xw[I[tri_on]]; nrm = np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0]); return (nrm * (eye - v.mean(1))).sum(1) > 0
def near(X, w, tag, k):
    meshes = [{'name': 'head', 'world': S.b64(S.posed(X, T, N, s, R, t, w).astype(np.float32)), 'index': S.b64(I), 'part': S.b64(partf)}] + [{'name': n, 'world': S.b64(S.posed(d[k][0], d[k][1], d[k][2], s, R, t, w).astype(np.float32)), 'index': S.b64(d[k][3]), 'part': None} for n, d in (('teeth_upper', tu), ('teeth_lower', tl))]
    o = S.read(J, meshes, tag); nr = [p for p in o['at'] if p['mm'] < S.FAR]; by = {}
    for p in nr: by[p['triangle']] = by.get(p['triangle'], 0) + 1
    return len(nr), len([p for p in nr if not p['back']]), by
tot = [0, 0, 0, 0]; same = 0; more = 0; oe = [0, 0]; oc = [0, 0]; offmax = [0.0, 0.0]; turned = 0; opend = 0
for name, w in poses:
    XA = PA + sum(w.get(n, 0.0) * tk for n, tk in zip(N, T)); XB = PB + sum(w.get(n, 0.0) * tk for n, tk in zip(N, T))
    a = opens(XA); b = opens(XB); oe[0] += a[0]; oe[1] += b[0]; oc[0] += a[1]; oc[1] += b[1]
    fa = np.linalg.norm(XA[cp] - XA[nearS], axis=1).max() * 1000; fb = np.linalg.norm(XB[cp] - XB[nearS], axis=1).max() * 1000; offmax = [max(offmax[0], fa), max(offmax[1], fb)]
    if a != b: opend += 1; print('(2) %s: edges one triangle alone holds, in all | within 15 mm of the moved row | edges over two triangles hold: base %s, trial %s' % (name, a, b))
    ga = faces(S.posed(XA, [], [], s, R, t, {})); gb = faces(S.posed(XB, [], [], s, R, t, {})); lost = tri_on[ga & ~gb]; won = tri_on[~ga & gb]
    if len(lost) or len(won): turned += 1; print('(3) %s: triangles on the moved row that face the far eye in the base and not in the trial: %s; in the trial and not in the base: %s' % (name, lost.tolist(), won.tolist()))
    na = near(PA, w, 'tr.a', 'a'); nb = near(PB, w, 'tr.b', 'b'); tot[0] += na[0]; tot[1] += na[1]; tot[2] += nb[0]; tot[3] += nb[1]
    if na == nb: same += 1; continue
    if nb[0] > na[0] or nb[1] > na[1]: more += 1
    print('(4) %s: base near %d px (outside the skin %d); trial near %d px (outside %d); triangles base %s; trial %s' % (name, na[0], na[1], nb[0], nb[1], json.dumps(na[2], sort_keys=True), json.dumps(nb[2], sort_keys=True)))
print('(2) in all %d poses: poses where the open edges differ between the files: %d; sum of edges one triangle alone holds base %d, trial %d; of them within 15 mm of the moved row base %d, trial %d; the loop\'s %d copies off their skin points at most %.4f mm base, %.4f mm trial' % (len(poses), opend, oe[0], oe[1], oc[0], oc[1], L, offmax[0], offmax[1]))
print('(3) in all %d poses: poses where a triangle on the moved row (%s) turns to or from the far eye: %d' % (len(poses), tri_on.tolist(), turned))
print('(4) in all %d poses: the same in %d; more px in the trial in %d; sums near %d (outside %d) base, %d (outside %d) trial' % (len(poses), same, more, tot[0], tot[1], tot[2], tot[3]))

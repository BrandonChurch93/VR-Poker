#!/usr/bin/env python3
"""SCRATCH t2_sew.py <way>: B5976 (4a), a forecast by files alone of one way of sewing the band at his LEFT corner. No build, no draw.
My base's film 1b847a62 is read; nothing is written but scratch pose files of the px read, taken away again. The way is laid on the
file's own points and triangles in memory:
  base    the sewing as it stands: loop edges 40-39, 39-38, 38-37, 37-36 hang on the ring-1 row 12224, closed by (copy 36, 12177, 12224).
  shut    the knob zigsShut as fit_mouth.py holds it, on copies 37, 38, 39: the three drawn together at their middle at rest and in
          every shape; the two triangles between them not written (here: left with no area, so the triangles keep their numbers).
  near    each loop edge from copy 40 on hangs on the ring-1 row nearest by turn: 40-39, 39-38, 38-37, 37-36 on row 12177;
          closed by (copy 40, 12177, 12224).
  from39  the same from copy 39 on: 39-38, 38-37, 37-36 on row 12177; closed by (copy 39, 12177, 12224); 40-39 stays on 12224.
Printed: (1) the triangles on copies 37, 38, 39; (2) at ticks 71 and 100: each of them and each changed triangle, longest edge, height,
whether it faces the far eye, and the sum of the heights and of the area facing it, beside the base's; (3) the near class by the kept
px of the base's far frames (ticks 40, 71, 100, 125) and by every px middle of the window 420,330 to 740,480 (rest, ticks 71, 100);
(4) open edges: edges one triangle alone holds, points joined by place, in 70 poses, base against way; (5) holes: the read of bar (c)
(t2_holes2.py's lines: 70 poses by 55 eyes, 0.25 mm apart, a 30 mm square on the corner): a front in the base and none in the way."""
import sys, json, numpy as np
sys.path.insert(0, '/tmp/l11'); import t2_wallsim as S
WAY = sys.argv[1]; S.WIN = (420, 330, 740, 480)
glb = '/tmp/s113/base.film.glb'; P, T, N, I, part = S.draw(glb, 'head'); partf = part.reshape(-1).astype(np.float32); pi = partf.round().astype(int); I = np.asarray(I).astype(np.int64)
tu = S.draw(glb, 'teeth_upper'); tl = S.draw(glb, 'teeth_lower'); tus = [tu, tl]
z = np.load(S.TOOL + '/built/piece.film.npz', allow_pickle=True); n5 = int((z['part'] == 5).sum()); p5 = np.nonzero(pi == 5)[0]; own = p5[:n5]; cp = p5[n5:]; cpn = {int(c): k for k, c in enumerate(cp)}
i5 = np.nonzero(z['part'] == 5)[0]; ring = dict(zip(own.tolist(), z['ring'][i5].tolist())); turn = dict(zip(own.tolist(), z['turn'][i5].tolist()))
def what(r): r = int(r); return 'copy %d' % cpn[r] if r in cpn else ('row %d ring %d turn %.3f' % (r, ring[r], turn[r]) if r in ring else 'row %d' % r)
C = {k: int(cp[k]) for k in range(34, 43)}; RA, RB = 12224, 12177
def tri_of(a, b, c):
    m = (np.isin(I, [a, b, c]).sum(1) == 3) & (I[:, 0] != I[:, 1]); k = np.nonzero(m)[0]; assert len(k) == 1, (a, b, c, k); return int(k[0])
t4039, t3938, t3837, t3736, tclose = tri_of(C[40], C[39], RA), tri_of(C[39], C[38], RA), tri_of(C[38], C[37], RA), tri_of(C[37], C[36], RA), tri_of(C[36], RB, RA)
Pw = P.copy(); Tw = [np.array(t_, dtype=P.dtype) for t_ in T]; Iw = I.copy()
def swap(t, old, new): r = Iw[t].copy(); assert (r == old).sum() == 1; r[r == old] = new; Iw[t] = r
if WAY == 'shut':
    g = [C[37], C[38], C[39]]; Pw[g] = Pw[g].mean(0)
    for t_ in Tw: t_[g] = t_[g].mean(0)
    for t in (t3938, t3837): Iw[t] = [C[38], C[38], C[38]]
elif WAY == 'near':
    for t in (t4039, t3938, t3837, t3736): swap(t, RA, RB)
    swap(tclose, C[36], C[40])
elif WAY == 'from39':
    for t in (t3938, t3837, t3736): swap(t, RA, RB)
    swap(tclose, C[36], C[39])
elif WAY != 'base': sys.exit('way?')
chg = sorted(set(np.nonzero((I != Iw).any(1))[0].tolist()) | set(np.nonzero(np.isin(I, [C[37], C[38], C[39]]).any(1))[0].tolist()) | set(np.nonzero(np.isin(Iw, [C[37], C[38], C[39]]).any(1))[0].tolist()))
live = lambda II, t: len(set(II[t].tolist())) == 3
print('way %s. Base film 1b847a62. Copies 36 to 40 are rows %s; ring-1 rows 12224 (turn %.3f) and 12177 (turn %.3f). Triangles 40-39, 39-38, 38-37, 37-36, the closing one: %s' % (WAY, [C[k] for k in range(36, 41)], turn[RA], turn[RB], [t4039, t3938, t3837, t3736, tclose]))
print('(1) triangles on copies 37, 38, 39 in the way: %s' % ('; '.join('%d (%s)' % (t, ', '.join(what(r) for r in Iw[t])) for t in chg if live(Iw, t) and np.isin(Iw[t], [C[37], C[38], C[39]]).any()) or 'none'))
print('(1) triangles the way changes or leaves without area: %s' % ('; '.join('%d %s' % (t, '(%s)' % ', '.join(what(r) for r in Iw[t]) if live(Iw, t) else 'not written') for t in chg if (I[t] != Iw[t]).any()) or 'none'))
def geo(X, tri):
    e = [np.linalg.norm(X[tri[a]] - X[tri[b]]) for a, b in ((0, 1), (1, 2), (2, 0))]; ar = np.linalg.norm(np.cross(X[tri[1]] - X[tri[0]], X[tri[2]] - X[tri[0]])) / 2; return max(e) * 1000, (2 * ar / max(e) * 1000 if max(e) > 0 else 0.0), ar * 1e6
cams = {tk: S.solve(tk) for tk in (40, 71, 100, 125)}
LABS = [('base', P, T, I)] + ([(WAY, Pw, Tw, Iw)] if WAY != 'base' else [])
for tk in (71, 100):
    J, s, R, t, w, _, _ = cams[tk]; eye = np.array(J['eye'], float)
    for lab, PP, TT, II in LABS:
        X = PP + sum(w.get(n, 0.0) * tk_ for n, tk_ in zip(N, TT)); Xw = S.posed(PP, TT, N, s, R, t, w); sh = 0.0; sa = 0.0; out = []
        for tr in chg:
            if not live(II, tr): continue
            le, h, ar = geo(X, II[tr]); v = Xw[II[tr]]; f = (np.cross(v[1] - v[0], v[2] - v[0]) * (eye - v.mean(0))).sum() > 0
            if f: sh += h; sa += ar
            out.append('%d (%s): edge %.2f, height %.3f mm, faces the far eye %s' % (tr, ', '.join(what(r) for r in II[tr]), le, h, 'yes' if f else 'no'))
        print('(2) tick %d, %s: of these triangles, facing the far eye: heights in sum %.3f mm, area %.3f mm2' % (tk, lab, sh, sa))
        for o in out: print('       ' + o)
def near(PP, TT, II, cam, w, px, tag):
    J, s, R, t = cam[0], cam[1], cam[2], cam[3]
    meshes = [{'name': 'head', 'world': S.b64(S.posed(PP, TT, N, s, R, t, w).astype(np.float32)), 'index': S.b64(II.astype(np.asarray(S.draw(glb, 'head')[3]).dtype)), 'part': S.b64(partf)}] + [{'name': n, 'world': S.b64(S.posed(d[0], d[1], d[2], s, R, t, w).astype(np.float32)), 'index': S.b64(d[3]), 'part': None} for n, d in (('teeth_upper', tu), ('teeth_lower', tl))]
    if px is None: o = S.read(J, meshes, tag)
    else:
        import os, subprocess; f = '/tmp/l14/sim.%s.json' % tag; json.dump({'eye': J['eye'], 'aim': J['aim'], 'fov': J['fov'], 'W': J['W'], 'H': J['H'], 'px': px, 'dots': [], 'meshes': meshes}, open(f, 'w'))
        o = json.loads(subprocess.run(['python3', '-B', S.TOOL + '/piece_before_skin.py', f], capture_output=True, text=True, check=True).stdout); os.remove(f)
    nr = [p for p in o['at'] if p['mm'] < S.FAR]; by = {}
    for p in nr: by[p['triangle']] = by.get(p['triangle'], 0) + 1
    return len(nr), by
for lab, PP, TT, II in LABS:
    k = [near(PP, TT, II, cams[tk], cams[tk][4], cams[tk][0]['px'], 'sew.' + WAY) for tk in (40, 71, 100, 125)]
    print('(3) %s, near class by the kept px, ticks 40, 71, 100, 125: %s px; by triangle at 71: %s; at 100: %s' % (lab, ', '.join(str(a[0]) for a in k), json.dumps(k[1][1], sort_keys=True), json.dumps(k[2][1], sort_keys=True)))
for lab, PP, TT, II in LABS:
    k = [near(PP, TT, II, cams[100], w_, None, 'sew.' + WAY) for w_ in ({}, cams[71][4], cams[100][4])]
    print('(3) %s, near class by the window, the far eye of tick 100: at rest %d px; tick 71\'s pose %d; tick 100\'s pose %d; by triangle at 100: %s' % (lab, k[0][0], k[1][0], k[2][0], json.dumps(k[2][1], sort_keys=True)), flush=True)
if WAY == 'base': sys.exit(0)
poses = [('at rest', {})] + [(n, {n: 1.0}) for n in N] + [('tick 71\'s pose', cams[71][4]), ('tick 100\'s pose', cams[100][4])]
def opens(X, II):
    k = np.round(X * 1e6).astype(np.int64); _, inv = np.unique(k, axis=0, return_inverse=True); inv = inv.reshape(-1); W = inv[II]
    ok = (W[:, 0] != W[:, 1]) & (W[:, 1] != W[:, 2]) & (W[:, 0] != W[:, 2]); W = W[ok]; e = np.sort(np.concatenate([W[:, [0, 1]], W[:, [1, 2]], W[:, [2, 0]]]), 1)
    u, cnt = np.unique(e, axis=0, return_counts=True); return int((cnt == 1).sum()), int((cnt > 2).sum())
oe = [0, 0]; o3 = [0, 0]; dif = []
for name, w in poses:
    a = opens(P + sum(w.get(n, 0.0) * tk_ for n, tk_ in zip(N, T)), I); b = opens(Pw + sum(w.get(n, 0.0) * tk_ for n, tk_ in zip(N, Tw)), Iw); oe[0] += a[0]; oe[1] += b[0]; o3[0] += a[1]; o3[1] += b[1]
    if a != b: dif.append('%s %d to %d (over two triangles %d to %d)' % (name, a[0], b[0], a[1], b[1]))
print('(4) open edges in %d poses: sum of edges one triangle alone holds base %d, way %d; edges over two triangles hold base %d, way %d; poses that differ %d: %s' % (len(poses), oe[0], oe[1], o3[0], o3[1], len(dif), '; '.join(dif[:6])), flush=True)
skin_t = (pi[I] == 0).all(1); cls_h = np.where(skin_t, 1, 2); eyes = [(yw, tl_) for yw in range(-75, 76, 15) for tl_ in range(-30, 31, 15)]; STEP = 0.25e-3; HALF = 15e-3
c0 = P[[C[36], C[37], C[38], C[39], C[40], RA, RB]].mean(0)
v = P[I[skin_t]]; nz = np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0])[:, 2]; nearm = np.linalg.norm(v.mean(1) - c0, axis=1) < 0.03; SIGN = 1.0 if (nz[nearm] > 0).sum() >= (nz[nearm] < 0).sum() else -1.0
def basis(yw, tl_):
    a, b = np.radians(yw), np.radians(tl_); d = np.array([np.sin(a) * np.cos(b), np.sin(b), np.cos(a) * np.cos(b)]); u = np.cross([0, 1, 0], d); u /= np.linalg.norm(u); return d, u, np.cross(d, u)
def hits(X2, Z, tri, pts):
    a, b, c = X2[tri[:, 0]], X2[tri[:, 1]], X2[tri[:, 2]]; area = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
    ok = area * SIGN > 1e-14; best = np.full(len(pts), -np.inf); who = np.full(len(pts), -1)
    for k in np.nonzero(ok)[0]:
        lo = np.minimum(np.minimum(a[k], b[k]), c[k]); hi = np.maximum(np.maximum(a[k], b[k]), c[k]); m = (pts[:, 0] >= lo[0]) & (pts[:, 0] <= hi[0]) & (pts[:, 1] >= lo[1]) & (pts[:, 1] <= hi[1])
        if not m.any(): continue
        q = pts[m]; w0 = ((b[k, 0] - q[:, 0]) * (c[k, 1] - q[:, 1]) - (b[k, 1] - q[:, 1]) * (c[k, 0] - q[:, 0])) / area[k]; w1 = ((c[k, 0] - q[:, 0]) * (a[k, 1] - q[:, 1]) - (c[k, 1] - q[:, 1]) * (a[k, 0] - q[:, 0])) / area[k]; w2 = 1 - w0 - w1
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); zz = w0 * Z[tri[k, 0]] + w1 * Z[tri[k, 1]] + w2 * Z[tri[k, 2]]; idx = np.nonzero(m)[0][ins]; zz = zz[ins]; up = zz > best[idx]; best[idx[up]] = zz[up]; who[idx[up]] = k
    return best, who
g = np.arange(-HALF, HALF + 1e-9, STEP); GX, GY = np.meshgrid(g, g); G0 = np.stack([GX.reshape(-1), GY.reshape(-1)], 1)
tot = dict(holes=0, lines=0, back=0, m75=0, lines75=0); worst = []; chg = np.array(chg)
for name, w in poses:
    XA = P + sum(w.get(n, 0.0) * tk_ for n, tk_ in zip(N, T)); XB = Pw + sum(w.get(n, 0.0) * tk_ for n, tk_ in zip(N, Tw))
    TX = [d[0] + sum(w.get(n, 0.0) * tk_ for n, tk_ in zip(d[2], d[1])) for d in tus]
    allA = np.concatenate([XA] + TX); allB = np.concatenate([XB] + TX); off = [len(XA), len(XA) + len(TX[0])]
    trisA = np.concatenate([I, tus[0][3] + off[0], tus[1][3] + off[1]]); trisB = np.concatenate([Iw, tus[0][3] + off[0], tus[1][3] + off[1]]); cls = np.concatenate([cls_h, np.full(len(tus[0][3]) + len(tus[1][3]), 3)])
    ph = 0; eyes_h = []
    for yw, tl_ in eyes:
        d, u, vv = basis(yw, tl_); cen = np.array([c0 @ u, c0 @ vv]); pts = G0 + cen
        A2 = np.stack([allA @ u, allA @ vv], 1); ZA = allA @ d; B2 = np.stack([allB @ u, allB @ vv], 1); ZB = allB @ d
        ha, _ = hits(A2, ZA, I[chg], pts); hb, _ = hits(B2, ZB, Iw[chg], pts); sel = np.nonzero(np.isfinite(ha) | np.isfinite(hb))[0]
        if not len(sel): continue
        q = pts[sel]; lo = q.min(0); hi = q.max(0); out = []
        for X2, Z, tris in ((A2, ZA, trisA), (B2, ZB, trisB)):
            t2 = X2[tris]; m = (t2[:, :, 0].max(1) >= lo[0]) & (t2[:, :, 0].min(1) <= hi[0]) & (t2[:, :, 1].max(1) >= lo[1]) & (t2[:, :, 1].min(1) <= hi[1]); km = np.nonzero(m)[0]
            zz, who = hits(X2, Z, tris[km], q); out.append(np.where(who >= 0, cls[km[np.maximum(who, 0)]], 0))
        ca, cb = out; h = int(((ca > 0) & (cb == 0)).sum()); tot['lines'] += len(sel); tot['holes'] += h; tot['back'] += int(((ca == 0) & (cb > 0)).sum()); ph += h
        if yw == -75: tot['lines75'] += len(sel); tot['m75'] += h
        if h: eyes_h.append('%d,%d: %d' % (yw, tl_, h))
    if ph: worst.append((ph, name)); print('(5) %s: HOLES %d at eyes (turn,tilt: lines) %s' % (name, ph, '; '.join(eyes_h[:8])), flush=True)
print('(5) holes in all, %d poses by %d eyes, lines 0.25 mm apart, front winding sign %+d: lines read %d; HOLES (a front in the base, none in the way) %d in %d poses (most: %s); at the eyes turned -75: %d of %d lines; none in the base and a front in the way %d' % (len(poses), len(eyes), SIGN, tot['lines'], tot['holes'], len(worst), ', '.join('%s %d' % (n, h) for h, n in sorted(worst, reverse=True)[:5]) or 'none', tot['m75'], tot['lines75'], tot['back']))

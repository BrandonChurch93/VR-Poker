"""SCRATCH t2_slit_old.py (B5905 (6), a read, no bar): the px that clause (c) took at one tick, read again by files with an OLDER head file put in the same pose.
  [WITH_LINE=1 | WINDOW=1] python3 -B t2_slit_old.py <dir of the kept reads> <tier> <way> <tick> <glbio dir> <the file read (glb)> <the older file (glb)>
The pose is taken from the kept pose file (rigid fit on the points no shape moves, the shapes' weights by least squares against the file read); the older file's head is then posed with
the same weights. Both are read twice, the head alone and the head with its file's two teeth draws posed the same way (the teeth draws' own shapes by the same weights, by name), at each px's middle: the nearest triangle that faces the eye and whose it is. Judges no look."""
import sys, json, base64, glob, os, numpy as np
D, tier, way, tick, gdir, fb, fo = sys.argv[1:8]; sys.path.insert(0, gdir); import glbio
J = json.load(open(os.path.join(D, 'pose.%s.%s.%s.json' % (tier, way, tick)))); dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
px = [p for f_ in sorted(glob.glob(os.path.join(D, 'slit.%s.%s.%s.*.json' % (tier, way, tick)))) for p in json.load(open(f_))]
if os.environ.get('WITH_LINE'):
    R_ = json.load(open(os.path.join(D, 'read.%s.%s.%s.json' % (tier, way, tick)))); la = R_['byLineAt']; xm = min(p['x'] for p in px) - 40
    px = px + [{'x': la[k], 'y': la[k + 1]} for k in range(0, len(la), 2) if la[k] >= xm]; print('WITH_LINE: the slit\'s px and with them the px that clause (b) took on the same side (x from %d): %d px in all' % (xm, len(px)))
if os.environ.get('WINDOW'):
    xa, xb = min(p['x'] for p in px) - 30, max(p['x'] for p in px) + 20; ya, yb = min(p['y'] for p in px) - 15, max(p['y'] for p in px) + 15
    px = [{'x': x_, 'y': y_} for y_ in range(ya, yb + 1) for x_ in range(xa, xb + 1)]; print('WINDOW: every px of x %d to %d, y %d to %d: %d px' % (xa, xb, ya, yb, len(px)))
eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
def load(p):
    g, b = glbio.load(p); Dr = glbio.read_draw(g, b, 'head'); return Dr['attrs']['POSITION'].astype(float), Dr['names'], [t_.reshape(-1, 3).astype(float) for t_ in Dr['targets']]
Pb, Nb, Tb = load(fb); Po, No, To = load(fo)
head = max([m for m in J['meshes'] if m.get('part')], key=lambda m: len(base64.b64decode(m['index'])))
Wd = dec(head['world'], np.float32).reshape(-1, 3).astype(float); I = dec(head['index'], np.uint32).reshape(-1, 3).astype(int); part = dec(head['part'], np.float32).round().astype(int)
still = np.max([np.abs(T_).max(1) for T_ in Tb], 0) < 1e-9; a0, b0 = Pb[still].mean(0), Wd[still].mean(0)
U, S, Vt = np.linalg.svd((Pb[still] - a0).T @ (Wd[still] - b0)); dsg = np.sign(np.linalg.det(Vt.T @ U.T)); Rm = Vt.T @ np.diag([1, 1, dsg]) @ U.T; sc = (S * [1, 1, dsg]).sum() / ((Pb[still] - a0) ** 2).sum()
loc = ((Wd - b0) @ Rm) / sc + a0; wts, *_ = np.linalg.lstsq(np.stack([T_.reshape(-1) for T_ in Tb], 1), (loc - Pb).reshape(-1), rcond=None)
lo_ = Po + sum(w_ * To[No.index(n_)] for n_, w_ in zip(Nb, wts) if abs(w_) > 1e-6); Wo = ((lo_ - a0) * sc) @ Rm.T + b0
back = ((Pb + sum(w_ * T_ for w_, T_ in zip(wts, Tb)) - a0) * sc) @ Rm.T + b0; print('the file read, posed again by the fit, against the page\'s own points: largest miss %.4f mm' % (np.abs(back - Wd).max() * 1000))
mv = np.sqrt(((Wo - Wd) ** 2).sum(1)) * 1000; print('the older file in the same pose: %d of %d points stand elsewhere (over 0.001 mm), skin %d, piece %d; most %.3f mm' % (int((mv > 1e-3).sum()), len(mv), int(((mv > 1e-3) & (part == 0)).sum()), int(((mv > 1e-3) & (part != 0)).sum()), mv.max()))
wn = dict(zip(Nb, wts)); TE = {}
for lab_, fp in (('read', fb), ('older', fo)):
    g_, b_ = glbio.load(fp); TE[lab_] = []
    for dn in ('teeth_upper', 'teeth_lower'):
        Dr = glbio.read_draw(g_, b_, dn); P_ = Dr['attrs']['POSITION'].astype(float) + sum(wn.get(n_, 0) * t_.reshape(-1, 3) for n_, t_ in zip(Dr['names'], Dr['targets']))
        TE[lab_].append((dn, ((P_ - a0) * sc) @ Rm.T + b0, np.asarray(Dr['idx']).reshape(-1, 3).astype(int), Dr['attrs']['POSITION'].astype(float), [n_ for n_ in Dr['names'] if abs(wn.get(n_, 0)) > 0.01]))
for dn, Wt, _, _, used in TE['read']:
    pg = [m for m in J['meshes'] if m['name'] == dn][0]; print('the file read, %s posed by the fit against the page\'s own points: largest miss %.4f mm (its shapes at work here: %s)' % (dn, np.abs(Wt - dec(pg['world'], np.float32).reshape(-1, 3)).max() * 1000, ', '.join(used) or 'none'))
for (dn, _, _, Pa, _), (_, _, _, Pc, _) in zip(TE['read'], TE['older']):
    dd_ = (Pa - Pc) * 1000; print('%s at rest, the file read less the older file, head-file mm: x %+.3f to %+.3f, y %+.3f to %+.3f, z %+.3f to %+.3f' % (dn, dd_[:, 0].min(), dd_[:, 0].max(), dd_[:, 1].min(), dd_[:, 1].max(), dd_[:, 2].min(), dd_[:, 2].max()))
PARTS = {0: 'skin', 1: 'upper teeth', 2: 'lower teeth', 3: 'tongue', 4: 'gums', 5: 'hollow'}
def read(Wp, teeth=()):
    global I, part
    I0, part0 = I, part
    for dn, Wt, It, _, _ in teeth: I = np.concatenate([I, It + len(Wp)]); part = np.concatenate([part, np.full(len(Wt), 1 if dn == 'teeth_upper' else 2)]); Wp = np.concatenate([Wp, Wt])
    try: return read1(Wp)
    finally: I, part = I0, part0
def read1(Wp):
    d = Wp - eye; z = d @ f; q = np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1); A, B, C = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]
    area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0]); pt = part[I]; skin = (pt == 0).all(1)
    near = skin & (np.abs(A - np.array([W / 2, H / 2 + 40])).max(1) < 60); sign = 1 if (area[near] > 0).sum() > (area[near] < 0).sum() else -1; out = []
    with np.errstate(all='ignore'): area = np.where(area == 0, np.nan, area)
    for p in px:
        X, Y = p['x'] + .5, p['y'] + .5; w0 = ((B[:, 0] - X) * (C[:, 1] - Y) - (B[:, 1] - Y) * (C[:, 0] - X)) / area; w1 = ((C[:, 0] - X) * (A[:, 1] - Y) - (C[:, 1] - Y) * (A[:, 0] - X)) / area; w2 = 1 - w0 - w1
        with np.errstate(all='ignore'): pass
        ok = np.nonzero((w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (area * sign > 1e-12))[0]
        if not len(ok): out.append(('nothing that faces the eye', None)); continue
        zz = 1 / (w0[ok] / z[I[ok, 0]] + w1[ok] / z[I[ok, 1]] + w2[ok] / z[I[ok, 2]]); k = ok[np.argmin(zz)]; out.append(('/'.join(PARTS[int(v)] for v in sorted(set(pt[k].tolist()))), float(zz.min())))
    return out
np.seterr(all='ignore')
for title, ta, tb in (('the head alone', (), ()), ('the head with its file\'s teeth draws', TE['read'], TE['older'])):
    print('-- ' + title)
    rb, ro = read(Wd, ta), read(Wo, tb)
    for lab, rr in (('the file read', rb), ('the older file', ro)):
        c = {}
        for a, _ in rr: c[a] = c.get(a, 0) + 1
        print('%s, at the %d px\'s middles: %s' % (lab, len(px), '; '.join('%s %d px' % kv for kv in sorted(c.items(), key=lambda kv: -kv[1]))))
    ch = [(p['x'], p['y'], a[0], b[0], None if a[1] is None or b[1] is None else (a[1] - b[1]) * 1000) for p, a, b in zip(px, rb, ro)]
    print('px where the two name another part: %d of %d' % (sum(1 for c_ in ch if c_[2] != c_[3]), len(ch)))
    print('per px (x,y: the file read | the older file | the file read stands farther from the eye by mm): ' + '; '.join('%d,%d: %s | %s | %s' % (x, y, a, b, '-' if dz is None else '%+.2f' % dz) for x, y, a, b, dz in ch))

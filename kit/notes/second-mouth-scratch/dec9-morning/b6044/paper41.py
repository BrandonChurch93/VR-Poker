#!/usr/bin/env python3
"""SCRATCH paper41.py <label> <film glb> <tick> left|px:<x0>,<x1>,<y0>,<y1> (B6067 (6)): see paper41.words.txt. line39.py's pose (the base's kept pose plus the named file's
change at rest and per shape times the tick's weight) and line35's line. Reads; writes nothing but a temp record. By files; no bar; no draw."""
import sys, os, json, base64, subprocess, numpy as np
sys.path.insert(0, '/tmp/t2d/gl'); import glbio
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty); enc = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
label, what, tick, mode = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
g, b = glbio.load('/tmp/s113/base.film.glb'); D = glbio.read_draw(g, b, 'head'); P0 = D['attrs']['POSITION'].astype(float).reshape(-1, 3); T0 = [t.reshape(-1, 3) for t in D['targets']]; names = D['names']
Wt = json.load(open('/tmp/l37/w.json')); assert Wt['names'] == names
g1, b1 = glbio.load(what); D1 = glbio.read_draw(g1, b1, 'head'); P1 = D1['attrs']['POSITION'].astype(float).reshape(-1, 3); T1 = [t.reshape(-1, 3) for t in D1['targets']]
assert P1.shape == P0.shape and len(T1) == len(T0) and D1['names'] == names
J = json.load(open(f'/tmp/l31/keep_film/film.pose.on.{tick}.json')); heads = [m for m in J['meshes'] if m.get('part')]
hp = lambda m: int((dec(m['part'], np.float32).round().astype(int)[dec(m['index'], np.uint32).reshape(-1, 3)] != 0).all(1).sum()); m = max(heads, key=hp)
M = np.array(m['matrixWorld']).reshape(4, 4).T; w = np.array(Wt[str(tick)]['w']); dH = (P1 - P0) + sum(w[i] * (T1[i] - T0[i]) for i in range(len(names))); dW = dH @ M[:3, :3].T
P = dec(m['world'], np.float32).reshape(-1, 3).astype(float) + dW; I = dec(m['index'], np.uint32).reshape(-1, 3).astype(int); part = dec(m['part'], np.float32).round().astype(int)
for mm_ in J['meshes']:
    if mm_.get('part') and len(dec(mm_['world'], np.float32)) == 3 * len(P): mm_['world'] = enc((dec(mm_['world'], np.float32).reshape(-1, 3).astype(float) + dW).astype(np.float32))
teeth = [(t['name'], dec(t['world'], np.float32).reshape(-1, 3).astype(float), dec(t['index'], np.uint32).reshape(-1, 3).astype(int)) for t in J['meshes'] if t['name'] in ('teeth_upper', 'teeth_lower')]
pt = part[I]; skin = (pt == 0).all(1); piece = (pt != 0).all(1); A, B, C = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]
eye, aim = np.array(J['eye'], float), np.array(J['aim'], float); f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(J['fov']) / 2); Wd, Ht = J['W'], J['H']
def cross(o, d, A, B, C):
    e1, e2 = B - A, C - A; p = np.cross(d, e2); det = (e1 * p).sum(1); ok = np.abs(det) > 1e-18; inv = np.where(ok, 1 / np.where(ok, det, 1), 0); tv = o - A
    uu = (tv * p).sum(1) * inv; qv = np.cross(tv, e1); vv = (qv @ d) * inv; tt = (e2 * qv).sum(1) * inv; e = 1e-7
    return np.nonzero(ok & (uu >= -e) & (vv >= -e) & (uu + vv <= 1 + e) & (tt > 0))[0], tt
def line(d, own=()):
    hit, tt = cross(eye, d, A, B, C); rows = []
    for k in hit: n = np.cross(B[k] - A[k], C[k] - A[k]); rows.append((tt[k], 'skin' if skin[k] else 'piece' if piece[k] else 'mixed', bool((n @ d) < 0), int(k)))
    for nm, TP, TI in teeth:
        h2, t2 = cross(eye, d, TP[TI[:, 0]], TP[TI[:, 1]], TP[TI[:, 2]])
        for k in h2: n = np.cross(TP[TI[k, 1]] - TP[TI[k, 0]], TP[TI[k, 2]] - TP[TI[k, 0]]); rows.append((t2[k], nm, bool((n @ d) < 0), -1))
    rows.sort(); return [x for x in rows if x[0] - rows[0][0] < .04] if rows else []
def say(rows, own=()):
    if not rows: return 'nothing crossed'
    return ' | '.join(f"{'>> ' if k in own else ''}{kind}'s {'face' if fr else 'back'} {k if k >= 0 else ''} +{1000 * (tt_ - rows[0][0]):.2f}" for tt_, kind, fr, k in rows[:9])
pxdir = lambda x, y: (lambda v: v / np.linalg.norm(v))(f + r * ((x - Wd / 2) / (Ht / 2) * t) + u * ((Ht / 2 - y) / (Ht / 2) * t))
print(f'== {label}: {os.path.basename(what)}, tick {tick}; points moved against the base\'s kept pose: {int((np.linalg.norm(dW, axis=1) > 1e-7).sum())}')
if mode == 'left':
    kept = [list(map(int, p)) for p in J['px']]; seen = {tuple(p) for p in kept}; xs = [p[0] for p in kept]; ys = [p[1] for p in kept]
    J['px'] = kept + [[x, y] for x in range(min(xs) - 25, max(xs) + 26) for y in range(min(ys) - 25, max(ys) + 26) if (x, y) not in seen]
    tmp = f'/tmp/l41/tmp.{os.getpid()}.json'; json.dump(J, open(tmp, 'w'))
    o = json.loads(subprocess.run(['python3', '-B', '/tmp/l33/tree/pipeline/mouth/piece_before_skin.py', tmp], capture_output=True, text=True, check=True).stdout); os.remove(tmp)
    L = [p for p in o['at'] if p['mm'] < 50 and p['x'] <= 600]; by = {}
    for p in L: by.setdefault(p['triangle'], []).append(p)
    print(f" the LEFT end by the old rule with the box: {len(L)} px; on the list {sum(1 for p in L if (p['x'], p['y']) in seen)}; by what the stills draw {sum(1 for p in L if not p['backBefore'])}; px x {min(p['x'] for p in L)}..{max(p['x'] for p in L)}, y {min(p['y'] for p in L)}..{max(p['y'] for p in L)}")
    for k, ps in sorted(by.items()):
        mmv = [p['mm'] for p in ps]; sk = sorted({p['skin'] for p in ps}); rows = P[I[k]]; mid = rows.mean(0); d = mid - eye; d /= np.linalg.norm(d); ln = line(d); own_t = [x[0] for x in ln if x[3] == k]
        before = [1000 * (own_t[0] - x[0]) for x in ln if x[1] == 'skin' and x[2] and own_t and x[0] < own_t[0] - 2e-5]
        print(f" triangle {k} (points {I[k].tolist()}, parts {pt[k].tolist()}): {len(ps)} px, {sum(1 for p in ps if p['backBefore'])} with a skin's back before it, {sum(1 for p in ps if p['back'])} with a back between; the skin's front {min(mmv):.2f} to {max(mmv):.2f} mm behind, triangles {sk[:8]}{' ...' if len(sk) > 8 else ''}")
        z = (mid - eye) @ f; print(f"   its middle, px {Wd / 2 + ((mid - eye) @ r) / z / t * (Ht / 2):.1f},{Ht / 2 - ((mid - eye) @ u) / z / t * (Ht / 2):.1f}: {say(ln, {k})}")
        print(f"   the middle is {'BEHIND a skin face by %.2f mm' % max(before) if before else 'NOT behind a skin face'}")
elif mode.startswith('px:'):
    x0, x1, y0, y1 = map(int, mode[3:].split(','))
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            ln = line(pxdir(x + .5, y + .5)); st = next((q for q in ln if q[1] == 'skin' or q[2]), None); fr = next((q for q in ln if q[2]), None)
            nm = lambda q: 'nothing' if q is None else f"{q[1]}'s {'face' if q[2] else 'back'} {q[3] if q[3] >= 0 else ''}".strip()
            if (st and st[1] == 'piece') or (fr and fr[1] == 'piece'): print(f" px {x},{y}: the stills draw {nm(st)}; fronts alone {nm(fr)}; the line: {say(ln)}")
if mode.startswith('px:'):
    # added 11:3x PM, before its run: a map of the same box, one letter a px, by FRONTS ALONE (P the piece's face, s a skin's face, T teeth, . nothing), and beside it by what
    # the stills draw (b a skin's back); then the whole line at the px named in argv[5] (x,y;x,y).
    x0, x1, y0, y1 = map(int, mode[3:].split(',')); ch = lambda q: '.' if q is None else ('P' if q[1] == 'piece' else 'T' if q[1].startswith('teeth') else ('s' if q[2] else 'b'))
    print(f' the map, x {x0}..{x1}: fronts alone | by what the stills draw')
    for y in range(y0, y1 + 1):
        L = [line(pxdir(x + .5, y + .5)) for x in range(x0, x1 + 1)]
        print(f"  y {y}: {''.join(ch(next((q for q in ln if q[2]), None)) for ln in L)} | {''.join(ch(next((q for q in ln if q[1] == 'skin' or q[2]), None)) for ln in L)}")
    for s in (sys.argv[5].split(';') if len(sys.argv) > 5 else []):
        x, y = map(int, s.split(',')); print(f' px {x},{y}, the whole line: {say(line(pxdir(x + .5, y + .5)))}')
        for ox, oy in ((.02, .02), (.98, .02), (.02, .98), (.98, .98)):
            ln = line(pxdir(x + ox, y + oy)); q = next((q for q in ln if q[2]), None); print(f"    at its corner +{ox},+{oy}: fronts alone {q[1] if q else 'nothing'} {q[3] if q else ''}")
if mode.startswith('sub:'):
    # added before its run: at each px named (x,y;x,y) 16 x 16 places inside the px; at each the nearest triangle by FRONTS ALONE; the count by kind and triangle. Then the
    # named triangles (argv[5], commas): their points' rows, parts and px, and for each pair of them whether they share an edge by ROWS or only by PLACE (the gap in mm).
    for s in mode[4:].split(';'):
        x, y = map(int, s.split(',')); cnt = {}
        for i in range(16):
            for j in range(16):
                ln = line(pxdir(x + (i + .5) / 16, y + (j + .5) / 16)); q = next((q for q in ln if q[2]), None); k = 'nothing' if q is None else f"{q[1]} {q[3] if q[3] >= 0 else ''}".strip(); cnt[k] = cnt.get(k, 0) + 1
        print(f' px {x},{y}, 256 places, fronts alone: ' + ', '.join(f'{k}: {v}' for k, v in sorted(cnt.items(), key=lambda kv: -kv[1])))
    ks = [int(v) for v in sys.argv[5].split(',')] if len(sys.argv) > 5 else []
    def px_of(p): z = (p - eye) @ f; return (Wd / 2 + ((p - eye) @ r) / z / t * (Ht / 2), Ht / 2 - ((p - eye) @ u) / z / t * (Ht / 2))
    for k in ks: print(f"  triangle {k}: rows {I[k].tolist()}, parts {pt[k].tolist()}, px " + ' '.join('%.2f,%.2f' % px_of(P[v]) for v in I[k]) + f"; faces the eye: {bool((np.cross(B[k] - A[k], C[k] - A[k]) @ (P[I[k]].mean(0) - eye)) < 0)}")
    for a in range(len(ks)):
        for c in range(a + 1, len(ks)):
            sh = set(I[ks[a]].tolist()) & set(I[ks[c]].tolist()); near = [(int(p), int(q), 1000 * np.linalg.norm(P[p] - P[q])) for p in I[ks[a]] for q in I[ks[c]] if p != q and np.linalg.norm(P[p] - P[q]) < .0005]
            if sh or near: print(f"  {ks[a]} and {ks[c]}: rows shared {sorted(sh)}; other rows within 0.5 mm of each other: " + ('; '.join(f'{p} and {q}, {d_:.4f} mm apart' for p, q, d_ in near) or 'none'))
if mode.startswith('at:'):
    # added before its run: the whole line through a place given in px with its tenths (x,y;x,y), to set beside a line through a triangle's exact middle.
    for s in mode[3:].split(';'):
        x, y = map(float, s.split(',')); print(f' through {x},{y}: {say(line(pxdir(x, y)))}')
if mode.startswith('sliver'):
    # added before its run: THE PLACES INSIDE A PX. The three counts read a px by its middle alone. Here, in the two ends' boxes (x 430..475 and 690..725, y 345..385), 16 places
    # inside each px (4 x 4); at each place, by FRONTS ALONE, the nearest triangle; the place is NEAR when that is a piece's face and a skin's face lies behind it within 50 mm
    # (the old rule's near class, by my own line here, not by piece_before_skin.py). Printed: px whose middle is NEAR; px whose middle is not NEAR yet 1 or more of 16 places are
    # (a strip narrower than a px); by end. A print, no bar; a forecast by files of nothing but where such strips lie.
    pxs = np.array([[Wd / 2 + ((p - eye) @ r) / ((p - eye) @ f) / t * (Ht / 2), Ht / 2 - ((p - eye) @ u) / ((p - eye) @ f) / t * (Ht / 2)] for p in P]); tp = pxs[I]
    for nm_, (x0, x1) in (('the frame\'s LEFT', (430, 475)), ('the frame\'s RIGHT', (690, 725))):
        y0, y1 = 345, 385; sel = np.nonzero((tp[:, :, 0].max(1) > x0 - 2) & (tp[:, :, 0].min(1) < x1 + 3) & (tp[:, :, 1].max(1) > y0 - 2) & (tp[:, :, 1].min(1) < y1 + 3))[0]
        As, Bs, Cs = A[sel], B[sel], C[sel]; sk = skin[sel]; pc = piece[sel]; N = np.cross(Bs - As, Cs - As)
        def near(d):
            hit, tt = cross(eye, d, As, Bs, Cs); 
            if not len(hit): return 0
            fr = hit[(N[hit] @ d) < 0]
            if not len(fr): return 0
            k = fr[np.argmin(tt[fr])]
            if not pc[k]: return 0
            beh = fr[sk[fr] & (tt[fr] > tt[k]) & (tt[fr] < tt[k] + .05)]; return int(sel[k]) if len(beh) else 0
        mid = 0; strip = []; tri = {}
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                m_ = near(pxdir(x + .5, y + .5)); ks_ = [near(pxdir(x + (i + .5) / 4, y + (j + .5) / 4)) for i in range(4) for j in range(4)]; n_ = sum(1 for v in ks_ if v)
                if m_: mid += 1
                elif n_:
                    strip.append((x, y, n_)); 
                    for v in set(ks_) - {0}: tri[v] = tri.get(v, 0) + 1
        print(f" {nm_} (x {x0}..{x1}, y {y0}..{y1}, {len(sel)} triangles): px whose middle is NEAR {mid}; px whose middle is not, with 1 or more of 16 places NEAR: {len(strip)} (4 or more of 16: {sum(1 for s in strip if s[2] >= 4)}); by the piece's triangle {dict(sorted(tri.items()))}")
        print('   those of 4 or more of 16: ' + (' '.join(f'{x},{y}({n_})' for x, y, n_ in strip if n_ >= 4) or 'none'))
if mode == 'mix':
    # added before its run (mix41.words.txt): the kept draw's list beside the places inside a px, by fronts alone, in the two ends' boxes.
    kept = {tuple(map(int, p)) for p in J['px']}; pxs = np.array([[Wd / 2 + ((p - eye) @ r) / ((p - eye) @ f) / t * (Ht / 2), Ht / 2 - ((p - eye) @ u) / ((p - eye) @ f) / t * (Ht / 2)] for p in P]); tp = pxs[I]
    for nm_, (x0, x1) in (('the frame\'s LEFT', (430, 475)), ('the frame\'s RIGHT', (690, 725))):
        y0, y1 = 345, 385; sel = np.nonzero((tp[:, :, 0].max(1) > x0 - 2) & (tp[:, :, 0].min(1) < x1 + 3) & (tp[:, :, 1].max(1) > y0 - 2) & (tp[:, :, 1].min(1) < y1 + 3))[0]
        As, Bs, Cs = A[sel], B[sel], C[sel]; pc = piece[sel]; N = np.cross(Bs - As, Cs - As)
        def kind(d):
            best = (1e9, 0); hit, tt = cross(eye, d, As, Bs, Cs); fr = hit[(N[hit] @ d) < 0]
            if len(fr): k = fr[np.argmin(tt[fr])]; best = (tt[k], 1 if pc[k] else 0)
            for nm, TP, TI in teeth:
                h2, t2 = cross(eye, d, TP[TI[:, 0]], TP[TI[:, 1]], TP[TI[:, 2]])
                for k in h2:
                    if t2[k] < best[0] and (np.cross(TP[TI[k, 1]] - TP[TI[k, 0]], TP[TI[k, 2]] - TP[TI[k, 0]]) @ d) < 0: best = (t2[k], 1)
            return best[1]
        tab = {}; ex = []
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                m_ = kind(pxdir(x + .5, y + .5)); n_ = sum(kind(pxdir(x + (i + .5) / 4, y + (j + .5) / 4)) for i in range(4) for j in range(4)); on = (x, y) in kept
                key = ('middle piece' if m_ else 'middle skin', '0' if n_ == 0 else '1-3' if n_ < 4 else '4-7' if n_ < 8 else '8-11' if n_ < 12 else '12-16'); a = tab.setdefault(key, [0, 0]); a[0] += on; a[1] += 1
                if (not m_ and on) or (m_ and not on): ex.append(f"{x},{y}({'piece' if m_ else 'skin'},{n_},{'on' if on else 'off'})")
        print(f" {nm_}: by the middle and by how many of 16 places are the piece or teeth: px on the kept draw's list of all such px: " + '; '.join(f'{k[0]}, {k[1]} of 16: {v[0]} of {v[1]}' for k, v in sorted(tab.items())))
        print('   px where the middle and the list part: ' + (' '.join(ex[:60]) or 'none') + (' ...' if len(ex) > 60 else ''))

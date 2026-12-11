#!/usr/bin/env python3
"""SCRATCH line39.py <label> <a film glb | sim:<mm>> (B6051 (3), terms (a) and (b)): line35.py with ONE thing changed, named: the points at ticks 71 and 100 are taken for a
NAMED file. The page's pose of the base's film is shapes alone (pose37.py: left over 0.0001 mm), so the named file's pose at a tick is the base's kept pose plus the file's
change at rest and in each shape times that shape's weight at the tick (/tmp/l41/w4.json), turned by the mesh's matrix. "sim:<mm>" is the FORECAST, with no file made: the
base's own points with the step of the four rim rows 12455 to 12458 in mouthSmileLeft taken <mm> straight back (the head's -z), as edgeBackIn would lay it.
Prints, per tick: line35's lines; then for each named triangle whether its middle lies behind a skin's face; then the count of piece_before_skin.py (the scratch copy that
prints both counts) on the kept record with the points changed, its px list as kept and with every px of the right end's box (x 680 to 730, y 345 to 390) added.
By files; no bar; no draw. Words: b6044/poseA.words.txt."""
import sys, os, json, base64, subprocess, numpy as np
sys.path.insert(0, '/tmp/t2d/gl'); import glbio
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty); enc = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
label, what = sys.argv[1], sys.argv[2]
TRIS = [22205, 22263, 22265, 22268, 22270, 22271, 22272, 22273, 22328, 22329, 22330]; ROWS = [12224, 12201, 12202]; RIMS = [12455, 12456, 12457, 12458]
g, b = glbio.load('/tmp/s113/base.film.glb'); D = glbio.read_draw(g, b, 'head'); P0 = D['attrs']['POSITION'].astype(float).reshape(-1, 3); T0 = [t.reshape(-1, 3) for t in D['targets']]; names = D['names']
Wt = json.load(open('/tmp/l41/w4.json')); assert Wt['names'] == names
if what.startswith('sim:'):
    mm = float(what[4:]); P1 = P0.copy(); T1 = [t.copy() for t in T0]; T1[names.index('mouthSmileLeft')][RIMS, 2] -= mm * 0.001
    print(f'{label}: the FORECAST, no file: rows {RIMS}, mouthSmileLeft, {mm} mm straight back at weight 1')
else:
    g1, b1 = glbio.load(what); D1 = glbio.read_draw(g1, b1, 'head'); P1 = D1['attrs']['POSITION'].astype(float).reshape(-1, 3); T1 = [t.reshape(-1, 3) for t in D1['targets']]
    assert P1.shape == P0.shape and len(T1) == len(T0) and D1['names'] == names, 'the named file has other points or shapes than the base'
    I1 = D1['indices'] if 'indices' in D1 else None
    dr = np.nonzero(np.abs(P1 - P0).max(1) > 1e-7)[0]; ds = {names[i]: np.nonzero(np.abs(T1[i] - T0[i]).max(1) > 1e-7)[0] for i in range(len(names))}; ds = {k: v for k, v in ds.items() if len(v)}
    print(f'{label}: {os.path.basename(what)}; against the base 1b847a62: points that differ at rest {len(dr)}; shapes that differ: ' + ('; '.join(f"{k} at rows {v.tolist()} by {(1000 * (T1[names.index(k)][v] - T0[names.index(k)][v])).round(3).tolist()} mm" for k, v in ds.items()) or 'none'))
def load(tick):
    J = json.load(open(f'/tmp/l31/keep_film/film.pose.on.{tick}.json')); heads = [m for m in J['meshes'] if m.get('part')]
    hp = lambda m: int((dec(m['part'], np.float32).round().astype(int)[dec(m['index'], np.uint32).reshape(-1, 3)] != 0).all(1).sum()); m = max(heads, key=hp)
    M = np.array(m['matrixWorld']).reshape(4, 4).T; w = np.array(Wt[str(tick)]['w'])
    dH = (P1 - P0) + sum(w[i] * (T1[i] - T0[i]) for i in range(len(names))); dW = dH @ M[:3, :3].T
    W = dec(m['world'], np.float32).reshape(-1, 3).astype(float) + dW
    teeth = [(t['name'], dec(t['world'], np.float32).reshape(-1, 3).astype(float), dec(t['index'], np.uint32).reshape(-1, 3).astype(int)) for t in J['meshes'] if t['name'] in ('teeth_upper', 'teeth_lower')]
    return J, W, dec(m['index'], np.uint32).reshape(-1, 3).astype(int), dec(m['part'], np.float32).round().astype(int), teeth, dW, m['name']
def view(J):
    eye, aim = np.array(J['eye'], float), np.array(J['aim'], float); f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); return eye, f, r, u, np.tan(np.radians(J['fov']) / 2), J['W'], J['H']
def cross(o, d, A, B, C):
    e1, e2 = B - A, C - A; p = np.cross(d, e2); det = (e1 * p).sum(1); ok = np.abs(det) > 1e-18; inv = np.where(ok, 1 / np.where(ok, det, 1), 0); tv = o - A
    uu = (tv * p).sum(1) * inv; qv = np.cross(tv, e1); vv = (qv @ d) * inv; tt = (e2 * qv).sum(1) * inv; e = 1e-7
    return np.nonzero(ok & (uu >= -e) & (vv >= -e) & (uu + vv <= 1 + e) & (tt > 0))[0], tt
def run(tick):
    J, P, I, part, teeth, dW, mname = load(tick); pt = part[I]; skin = (pt == 0).all(1); piece = (pt != 0).all(1)
    V = view(J); eye, f, r, u, t, Wd, Ht = V; A, B, C = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]
    print(f'TICK {tick}: (points moved by this file against the base\'s kept pose: {int((np.linalg.norm(dW, axis=1) > 1e-7).sum())}, the most {1000 * np.linalg.norm(dW, axis=1).max():.2f} mm)'); verdict = []
    for label_, target, own in [(f'triangle {k}', P[I[k]].mean(0), {k}) for k in TRIS] + [(f'row {r_}', P[r_], set(np.nonzero((I == r_).any(1))[0].tolist())) for r_ in ROWS]:
        d = target - eye; L = np.linalg.norm(d); d /= L; z = (target - eye) @ f; px = (Wd / 2 + ((target - eye) @ r) / z / t * (Ht / 2), Ht / 2 - ((target - eye) @ u) / z / t * (Ht / 2))
        hit, tt = cross(eye, d, A, B, C); rows = []
        for k in hit:
            if abs(tt[k] - L) > .04: continue
            n = np.cross(B[k] - A[k], C[k] - A[k]); rows.append((tt[k], 'skin' if skin[k] else 'piece' if piece[k] else 'mixed', bool((n @ d) < 0), int(k)))
        for nm, TP, TI in teeth:
            h2, t2 = cross(eye, d, TP[TI[:, 0]], TP[TI[:, 1]], TP[TI[:, 2]])
            for k in h2:
                if abs(t2[k] - L) <= .04: n = np.cross(TP[TI[k, 1]] - TP[TI[k, 0]], TP[TI[k, 2]] - TP[TI[k, 0]]); rows.append((t2[k], nm, bool((n @ d) < 0), -1))
        rows.sort(); out = []; first = rows[0][0] if rows else L
        for tt_, kind, fr, k in rows:
            s = f"{kind}'s {'face' if fr else 'back'}"; here = k in own
            if out and out[-1][1] == s and abs(out[-1][0] - tt_) < 2e-5: out[-1][2].append(k); out[-1][3] |= here; continue
            out.append([tt_, s, [k], here])
        said = ' | '.join(f"{'>> ' if h else ''}{s} {('(' + str(len(ks)) + ' triangles)') if len(ks) > 1 else (ks[0] if ks[0] >= 0 else '')} +{1000 * (tt_ - first):.2f}" for tt_, s, ks, h in out)
        print(f'  {label_}, through px {px[0]:.1f},{px[1]:.1f}: {said or "nothing crossed"}')
        own_t = min((tt_ for tt_, s, ks, h in out if h), default=None); before = [1000 * (own_t - tt_) for tt_, s, ks, h in out if s == "skin's face" and own_t is not None and tt_ < own_t - 2e-5]
        behind = [1000 * (tt_ - own_t) for tt_, s, ks, h in out if s == "skin's face" and own_t is not None and tt_ > own_t + 2e-5]
        verdict.append(f"{label_.split(' ')[1]}: " + (f"BEHIND a skin's face by {max(before):.2f} mm" if before else (f"not behind; a skin's face {min(behind):.2f} mm behind it" if behind else 'not behind; no skin\'s face within 40 mm behind it')))
    print('  THE MIDDLES: ' + '; '.join(verdict))
    # the count, by piece_before_skin.py (the scratch copy that prints both counts), on the kept record with the points changed
    for m in J['meshes']:
        if m.get('part') and len(dec(m['world'], np.float32)) == 3 * len(P): m['world'] = enc((dec(m['world'], np.float32).reshape(-1, 3).astype(float) + dW).astype(np.float32))
    kept = [list(map(int, p)) for p in J['px']]; seen = {tuple(p) for p in kept}; xs = [p[0] for p in kept]; ys = [p[1] for p in kept]
    box = [[x, y] for x in range(min(xs) - 25, max(xs) + 26) for y in range(min(ys) - 25, max(ys) + 26) if (x, y) not in seen]
    ends = lambda l: f"{len(l)} (right {sum(1 for p in l if p['x'] > 600)}, left {sum(1 for p in l if p['x'] <= 600)})"
    for nm, lst in (('the px list as kept', kept), ('the list and its bounds widened 25 px (box38)', kept + box)):
        J['px'] = lst; tmp = f'/tmp/l38/tmp.{os.getpid()}.json'; json.dump(J, open(tmp, 'w'))
        o = json.loads(subprocess.run(['python3', '-B', '/tmp/l33/tree/pipeline/mouth/piece_before_skin.py', tmp], capture_output=True, text=True, check=True).stdout); os.remove(tmp)
        near = [p for p in o['at'] if p['mm'] < 50]; nd = [p for p in near if not p['backBefore']]; tri = {}
        for p in near:
            if p['x'] > 600: tri[p['triangle']] = tri.get(p['triangle'], 0) + 1
        print(f"  COUNT, {nm} ({len(lst)} px): old rule's near class {ends(near)}; by what the stills draw {ends(nd)}; the right's px of the old rule by triangle: " + (', '.join(f'{k} x{v}' for k, v in sorted(tri.items())) or 'none'))
run(40); run(71); run(100); run(125)

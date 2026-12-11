#!/usr/bin/env python3
"""SCRATCH line35.py (B6044 (6)): the eye's line through the middle of each of the film's 11 near-class triangles of the piece and through the three fan points, at rest and
at ticks 71 and 100: what it crosses in order and the distances between. By files (the old base's film, the kept poses). A print; no bar; no draw. Words: b6044/line35.words.txt."""
import sys, json, base64, numpy as np
sys.path.insert(0, '/tmp/t2d/gl'); import glbio
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
TRIS = [22205, 22263, 22265, 22268, 22270, 22271, 22272, 22273, 22328, 22329, 22330]; ROWS = [12224, 12201, 12202]
g, b = glbio.load('/tmp/s113/base.film.glb'); D = glbio.read_draw(g, b, 'head'); P0 = D['attrs']['POSITION'].astype(float).reshape(-1, 3)
def load(tick):
    J = json.load(open(f'/tmp/l31/keep_film/film.pose.on.{tick}.json')); heads = [m for m in J['meshes'] if m.get('part')]
    hp = lambda m: int((dec(m['part'], np.float32).round().astype(int)[dec(m['index'], np.uint32).reshape(-1, 3)] != 0).all(1).sum()); m = max(heads, key=hp)
    teeth = [(t['name'], dec(t['world'], np.float32).reshape(-1, 3).astype(float), dec(t['index'], np.uint32).reshape(-1, 3).astype(int)) for t in J['meshes'] if t['name'] in ('teeth_upper', 'teeth_lower')]
    return J, dec(m['world'], np.float32).reshape(-1, 3).astype(float), dec(m['index'], np.uint32).reshape(-1, 3).astype(int), dec(m['part'], np.float32).round().astype(int), np.array(m['matrixWorld']).reshape(4, 4).T, teeth
J71, W71, I, part, M71, T71 = load(71); J100, W100, _, _, M100, T100 = load(100)
R0 = P0 @ M71[:3, :3].T + M71[:3, 3]; far = np.nonzero(part == 0)[0]; far = far[np.linalg.norm(W71[far] - W71[ROWS].mean(0), axis=1) > .09]
print(f'AT REST = the file\'s points set by tick 71\'s mesh matrix: on the {len(far)} skin points more than 90 mm from the fan points it lies {1000 * np.linalg.norm(R0[far] - W71[far], axis=1).max():.2f} mm at the most from the posed points (middle {1000 * np.median(np.linalg.norm(R0[far] - W71[far], axis=1)):.2f} mm)')
pt = part[I]; skin = (pt == 0).all(1); piece = (pt != 0).all(1)
def view(J):
    eye, aim = np.array(J['eye'], float), np.array(J['aim'], float); f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); return eye, f, r, u, np.tan(np.radians(J['fov']) / 2), J['W'], J['H']
def sign_of(P, V):
    eye, f, r, u, t, Wd, Ht = V; d = P - eye; z = d @ f; q = np.stack([Wd / 2 + (d @ r) / z / t * (Ht / 2), Ht / 2 - (d @ u) / z / t * (Ht / 2)], 1)
    A, B, C = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]; area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
    near = skin & (np.abs(A - np.array([Wd / 2, Ht / 2 + 40])).max(1) < 60); return (1 if (area[near] > 0).sum() > (area[near] < 0).sum() else -1), q
def cross(o, d, A, B, C):
    e1, e2 = B - A, C - A; p = np.cross(d, e2); det = (e1 * p).sum(1); ok = np.abs(det) > 1e-18; inv = np.where(ok, 1 / np.where(ok, det, 1), 0); tv = o - A
    uu = (tv * p).sum(1) * inv; qv = np.cross(tv, e1); vv = (qv @ d) * inv; tt = (e2 * qv).sum(1) * inv; e = 1e-7
    return np.nonzero(ok & (uu >= -e) & (vv >= -e) & (uu + vv <= 1 + e) & (tt > 0))[0], tt, det
def run(name, P, J, teeth):
    V = view(J); eye, f, r, u, t, Wd, Ht = V; sg, q = sign_of(P, V); A, B, C = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]
    print(f'{name}:')
    for label, target, own in [(f'triangle {k}', P[I[k]].mean(0), {k}) for k in TRIS] + [(f'row {r_}', P[r_], set(np.nonzero((I == r_).any(1))[0].tolist())) for r_ in ROWS]:
        d = target - eye; L = np.linalg.norm(d); d /= L; z = (target - eye) @ f; px = (Wd / 2 + ((target - eye) @ r) / z / t * (Ht / 2), Ht / 2 - ((target - eye) @ u) / z / t * (Ht / 2))
        hit, tt, det = cross(eye, d, A, B, C); rows = []
        for k in hit:
            if abs(tt[k] - L) > .04: continue
            # the projected turn of a triangle has the sign of -det for this ray; 'face' = it faces the eye by the skin's own rule
            n = np.cross(B[k] - A[k], C[k] - A[k]); facing_raw = (n @ d) < 0
            rows.append((tt[k], 'skin' if skin[k] else 'piece' if piece[k] else 'mixed', bool(facing_raw), int(k)))
        for nm, TP, TI in teeth:
            h2, t2, _ = cross(eye, d, TP[TI[:, 0]], TP[TI[:, 1]], TP[TI[:, 2]])
            for k in h2:
                if abs(t2[k] - L) <= .04: n = np.cross(TP[TI[k, 1]] - TP[TI[k, 0]], TP[TI[k, 2]] - TP[TI[k, 0]]); rows.append((t2[k], nm, bool((n @ d) < 0), -1))
        rows.sort(); out = []; first = rows[0][0] if rows else L
        for tt_, kind, fr, k in rows:
            s = f"{kind}'s {'face' if fr == FRONT_RAW else 'back'}"; here = k in own
            if out and out[-1][1] == s and abs(out[-1][0] - tt_) < 2e-5: out[-1][2].append(k); out[-1][3] |= here; continue
            out.append([tt_, s, [k], here])
        said = ' | '.join(f"{'>> ' if h else ''}{s} {('(' + str(len(ks)) + ' triangles)') if len(ks) > 1 else (ks[0] if ks[0] >= 0 else '')} +{1000 * (tt_ - first):.2f}" for tt_, s, ks, h in out)
        print(f'  {label}, through px {px[0]:.1f},{px[1]:.1f}: {said or "nothing crossed"}')
# which raw winding is the skin's face: taken once, from tick 71, by the tool's own rule (most skin triangles near the mouth's point show the face)
V = view(J71); sg, q = sign_of(W71, V); A, B, C = W71[I[:, 0]], W71[I[:, 1]], W71[I[:, 2]]; n = np.cross(B - A, C - A); mid = (A + B + C) / 3; raw = ((n * (mid - V[0])).sum(1) < 0)
Aq, Bq, Cq = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]; area = (Bq[:, 0] - Aq[:, 0]) * (Cq[:, 1] - Aq[:, 1]) - (Bq[:, 1] - Aq[:, 1]) * (Cq[:, 0] - Aq[:, 0]); faces = area * sg > 0
FRONT_RAW = bool(np.median(raw[faces] == True) > .5) if True else True; agree = float((raw[faces] == FRONT_RAW).mean())
print(f'the face of a triangle: the winding whose normal points at the eye is {"the face" if FRONT_RAW else "the back"} by piece_before_skin.py\'s own rule ({100 * agree:.1f}% of the triangles it calls facing agree)')
print('each line: what the eye\'s line crosses within 40 mm of the target, in order from the eye; + mm behind the first crossing; >> marks the target\'s own triangle(s)')
run('AT REST (the file\'s points, tick 71\'s mesh matrix and eye)', R0, J71, []); run('TICK 71', W71, J71, T71); run('TICK 100', W100, J100, T100)

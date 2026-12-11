#!/usr/bin/env python3
"""dot_cause.py <pose.json> [x,y;x,y...] : SCRATCH (B6044 (5), paper6's (iii)): the cause printed beside each dot of the far-dots row. A print; no bar.

<pose.json>: the record tests/world.donnie.fardots.test.ts writes (eye, aim, fov, W, H, dots, meshes as the page poses them). The px read are the record's
"dots", or the px named. For each px, the eye's line through each of its four sample places (the 4-sample grid of the software GL's source, taken both ways
up: 8 places). At each place the nearest of what the row's stills draw, with the depth read at the place itself: his skin whichever way it faces (a head
triangle of skin points only), the piece (a head triangle with no skin point) and the teeth nodes where they face the eye. Triangles with both skin points
and piece points are read where they face the eye and named "mixed". Which way is the front is taken as piece_before_skin.py takes it.
"on the files": at one place or more the nearest is the piece's or the teeth's. Otherwise "the software GL's sampling, not on the files". Judges no look."""
import sys, json, base64, numpy as np
J = json.load(open(sys.argv[1])); eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
px = [[int(v) for v in s.split(',')] for s in sys.argv[2].split(';') if s] if len(sys.argv) > 2 else [list(map(int, p)) for p in J.get('dots', [])]
PLACES = {'as written': [(.375, .125), (.875, .375), (.125, .625), (.625, .875)], 'y turned over': [(.375, .875), (.875, .625), (.125, .375), (.625, .125)]}
A, B, C, kind, num, mesh_of = [], [], [], [], [], []
for m in J['meshes']:
    P = dec(m['world'], np.float32).reshape(-1, 3).astype(float); I = dec(m['index'], np.uint32).reshape(-1, 3).astype(int)
    if m.get('part'):
        pt = dec(m['part'], np.float32).round().astype(int)[I]; k = np.where((pt == 0).all(1), 0, np.where((pt != 0).all(1), 1, 3))
    elif m['name'] in ('teeth_upper', 'teeth_lower'): k = np.full(len(I), 2)
    else: continue
    A.append(P[I[:, 0]]); B.append(P[I[:, 1]]); C.append(P[I[:, 2]]); kind.append(k); num.append(np.arange(len(I))); mesh_of += [m['name']] * len(I)
A, B, C, kind, num = (np.concatenate(v) for v in (A, B, C, kind, num)); NAMES = {0: 'skin', 1: 'piece', 2: 'teeth', 3: 'mixed'}
def to_px(P):
    d = P - eye; z = d @ f; return np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1)
qa, qb, qc = to_px(A), to_px(B), to_px(C); area = (qb[:, 0] - qa[:, 0]) * (qc[:, 1] - qa[:, 1]) - (qb[:, 1] - qa[:, 1]) * (qc[:, 0] - qa[:, 0])
near = (kind == 0) & (np.abs(qa - np.array([W / 2, H / 2 + 40])).max(1) < 60); sign = 1 if (area[near] > 0).sum() > (area[near] < 0).sum() else -1; faces = area * sign > 0
drawn = (kind == 0) | faces                                   # his skin either way round; the rest where it faces the eye
e1, e2 = B - A, C - A
def nearest(X, Y):
    d = f + r * ((X - W / 2) / (H / 2) * t) - u * ((Y - H / 2) / (H / 2) * t); L = np.linalg.norm(d); d = d / L
    p = np.cross(d, e2); det = (e1 * p).sum(1); ok = np.abs(det) > 1e-18; inv = np.where(ok, 1 / np.where(ok, det, 1), 0); tv = eye - A
    uu = (tv * p).sum(1) * inv; qv = np.cross(tv, e1); vv = (qv @ d) * inv; tt = (e2 * qv).sum(1) * inv
    hit = np.nonzero(ok & drawn & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (tt > 0))[0]
    if len(hit) == 0: return None
    o = hit[np.argsort(tt[hit])]; first = o[0]; hard = [k for k in o if kind[k] in (1, 2)]
    return int(first), (float(tt[hard[0]] - tt[first]) * 1000 if hard else None), (int(hard[0]) if hard else -1)
on = 0
for x, y in px:
    said = []; held = 0; gaps = []
    for way, places in PLACES.items():
        for sx, sy in places:
            got = nearest(x + sx, y + sy)
            if got is None: said.append('nothing'); continue
            k, gap, hk = got; nm = NAMES[int(kind[k])] + ("'s back" if (kind[k] == 0 and not faces[k]) else '')
            said.append(f'{nm} {mesh_of[k]}:{int(num[k])}'); held += int(kind[k] in (1, 2))
            if kind[k] not in (1, 2) and gap is not None: gaps.append(gap)
    on += held > 0; kinds = {}
    for s in said: kinds[s.rsplit(' ', 1)[0]] = kinds.get(s.rsplit(' ', 1)[0], 0) + 1   # the kind's whole name ("skin's back"), without the triangle
    tail = ', '.join(f'{k} {v}' for k, v in sorted(kinds.items()))
    if held: print(f'{x},{y}: on the files (the piece or the teeth nearest at {held} of 8 places; nearest by kind: {tail})')
    else: print(f'{x},{y}: the software GL\'s sampling, not on the files (nearest at the 8 places: {tail}; the piece or the teeth lie {min(gaps):.2f} to {max(gaps):.2f} mm behind it' + (')' if gaps else ' at no place)') if gaps else f'{x},{y}: the software GL\'s sampling, not on the files (nearest at the 8 places: {tail}; no piece or teeth behind)')
print(json.dumps({'px': len(px), 'onTheFiles': on, 'notOnTheFiles': len(px) - on}))

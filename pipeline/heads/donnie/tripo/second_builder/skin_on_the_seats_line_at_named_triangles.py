#!/usr/bin/env python3
"""skin_on_the_seats_line_at_named_triangles.py: does the head's skin turn its back to the seat, or lie before itself, on the
seat's line at named triangles? (B6056; reads files only, numpy; no browser, no draw, no build, nothing written but --out)

    python3 -B second_builder/skin_on_the_seats_line_at_named_triangles.py --glb FILM.glb --given GIVEN.json --out R.json
        [--rows-of OTHER.glb]

GIVEN.json (what the asker STATED; this tool takes it as given): eye, aim, fovDeg, size [W, H], matrixWorld (16 numbers,
column-major, the head node's in the room), skinPointsUnder (points of the head draw under this number are his skin's),
ticks {name: {shape: weight}}, pairs [[a, b], ..] (triangle rows of the head draw), places [{tick, px [x, y], pair [a, b]}].
With --rows-of the rows of GIVEN are rows of OTHER's head draw; each is found in --glb by its three point numbers (it says
which are not found). WHAT IT PRINTS, at rest and at each tick, the points laid as rest plus weight times shape, turned by
matrixWorld: (1) each named triangle: the px of its middle, whether it faces the eye by its winding (the dot of its face
normal with the way to the eye), how far its face turned from rest, each shape of the tick taken out alone, each laid alone
on rest at the tick's weight, and each two shapes that taken out together give rest's facing back; (2) each place: the line from the eye through that px, every triangle of the head draw it crosses, by
distance, with its row, facing or back, skin or not; (3) around the mouth (a px box): how many skin triangles stand back to
the eye, how many of them stand first on the eye's line through their middle, and their px area. It judges and mends nothing."""
import argparse, hashlib, json, os, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--given', required=True); ap.add_argument('--rows-of', default=''); ap.add_argument('--out', default='')
ap.add_argument('--box', default='420,330,740,420'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def load(p):
    J, B = glbio.load(p); m = [m for m in J['meshes'] if m['name'] == 'head'][0]; q = m['primitives'][0]
    pos = glbio.acc(J, B, q['attributes']['POSITION']).astype(np.float64); idx = glbio.acc(J, B, q['indices']).astype(np.int64).reshape(-1, 3)
    tn = m.get('extras', {}).get('targetNames', []); sh = {tn[i]: glbio.acc(J, B, t['POSITION']).astype(np.float64) for i, t in enumerate(q.get('targets', [])) if 'POSITION' in t}
    mat = J['materials'][q['material']] if 'material' in q else {}
    return pos, idx, sh, {'name': mat.get('name'), 'doubleSided': mat.get('doubleSided', False)}
G = json.load(open(a.given)); P0, I, S, MAT = load(a.glb); EYE = np.array(G['eye'], float); AIM = np.array(G['aim'], float); FOV = G['fovDeg']; W, H = G['size']
M = np.array(G['matrixWorld'], float).reshape(4, 4).T; U = G['skinPointsUnder']; skin = (I < U).all(1); box = [float(x) for x in a.box.split(',')]
f = AIM - EYE; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0.]); r /= np.linalg.norm(r); u = np.cross(r, f); t2 = np.tan(np.radians(FOV) / 2)
def px(Pw):
    d = Pw - EYE; z = d @ f; return np.stack([(d @ r / (z * t2 * W / H) + 1) * W / 2, (1 - d @ u / (z * t2)) * H / 2], -1)
def way(p):                                                                           # the line's way from the eye through a px
    x = (p[0] / W * 2 - 1) * t2 * W / H; y = (1 - p[1] / H * 2) * t2; d = f + x * r + y * u; return d / np.linalg.norm(d)
def world(P): return P @ M[:3, :3].T + M[:3, 3]
def lay(w, without=None):
    Q = P0.copy()
    for nm, x in w.items():
        if nm in S and nm != without: Q += x * S[nm]
    return world(Q)
def normals(Pw):
    n = np.cross(Pw[I[:, 1]] - Pw[I[:, 0]], Pw[I[:, 2]] - Pw[I[:, 0]]); l = np.linalg.norm(n, axis=1); return n / np.where(l > 0, l, 1)[:, None], l / 2
def facing(Pw, N): return ((EYE - Pw[I].mean(1)) * N).sum(1)                           # over 0: the face's front is to the eye (by winding; not a unit dot)
def dots(Pw, N):
    v = EYE - Pw[I].mean(1); v /= np.linalg.norm(v, axis=1)[:, None]; return (v * N).sum(1)
def cross_line(Pw, d):                                                                # every triangle the line from the eye crosses: (row, distance m)
    A, B_, C = Pw[I[:, 0]], Pw[I[:, 1]], Pw[I[:, 2]]; e1 = B_ - A; e2 = C - A; h = np.cross(d, e2); det = (e1 * h).sum(1); ok = np.abs(det) > 1e-18
    inv = np.where(ok, 1 / np.where(ok, det, 1), 0); s = EYE - A; uu = (s * h).sum(1) * inv; q = np.cross(s, e1); vv = (q @ d) * inv; tt = (e2 * q).sum(1) * inv
    hit = ok & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (tt > 0); rows = np.nonzero(hit)[0]; return sorted(((int(k), float(tt[k])) for k in rows), key=lambda x: x[1])
rowmap = None; notfound = []
if a.rows_of:
    Po, Io, So, _ = load(a.rows_of); key = {tuple(sorted(t)): k for k, t in enumerate(I.tolist())}
    rowmap = {}
    for k in sorted({x for p in G['pairs'] for x in p}):
        j = key.get(tuple(sorted(Io[k].tolist())))
        if j is None: notfound.append(k)
        else: rowmap[k] = j
row = lambda k: k if rowmap is None else rowmap.get(k)
named = sorted({x for p in G['pairs'] for x in p}); ticks = {'rest': {}}; ticks.update(G['ticks'])
res = {'tool': 'pipeline/heads/donnie/tripo/second_builder/skin_on_the_seats_line_at_named_triangles.py', 'toolSha256': sha(os.path.abspath(__file__)),
       'file': {'name': os.path.basename(a.glb), 'sha256': sha(a.glb), 'bytes': os.path.getsize(a.glb)}, 'given': {'name': os.path.basename(a.given), 'sha256': sha(a.given)},
       'rowsOf': ({'name': os.path.basename(a.rows_of), 'sha256': sha(a.rows_of), 'rowsNotFoundByTheirPoints': notfound} if a.rows_of else None),
       'headDraw': {'points': len(P0), 'triangles': len(I), 'skinTrianglesAllPointsUnder': U, 'skinTriangles': int(skin.sum()), 'material': MAT}, 'boxPx': box, 'ticks': {}}
Nrest, _ = normals(world(P0))
for tk, w in ticks.items():
    Pw = lay(w); N, area = normals(Pw); D = dots(Pw, N); mid = px(Pw[I].mean(1)); out = {'shapesOfTheTickNotInTheFile': [nm for nm in w if nm not in S], 'named': [], 'places': []}
    for k in named:
        j = row(k)
        if j is None: continue
        e = {'row': k, 'rowInThisFile': j, 'points': I[j].tolist(), 'pxOfMiddle': mid[j].round(1).tolist(), 'dotWithTheWayToTheEye': round(float(D[j]), 3), 'facesTheEye': bool(D[j] > 0),
             'turnedFromRestDeg': round(float(np.degrees(np.arccos(np.clip(N[j] @ Nrest[j], -1, 1)))), 1), 'takenOutAlone': {}}
        for nm in w:
            if nm not in S or not np.abs(S[nm][I[j]]).max() > 0: continue
            Q = lay(w, nm); Nq, _ = normals(Q); dq = float(dots(Q, Nq)[j])
            e['takenOutAlone'][nm] = {'dot': round(dq, 3), 'facingChanges': bool((dq > 0) != (D[j] > 0)), 'mostMoveOfItsPointsAtTheTicksWeightMm': round(float(np.linalg.norm(S[nm][I[j]], axis=1).max() * w[nm] * 1000), 3)}
        ns = [nm for nm in w if nm in S and np.abs(S[nm][I[j]]).max() > 0]; one = lambda Q: float(dots(Q, normals(Q)[0])[j])
        e['eachShapeAloneOnRestAtTheTicksWeight'] = {nm: round(one(lay({nm: w[nm]})), 3) for nm in ns}
        if (D[j] > 0) != (dots(world(P0), Nrest)[j] > 0):                               # its facing is not rest's: which two shapes, taken out together, give rest's facing back
            e['twoTakenOutTogetherThatGiveRestsFacingBack'] = {}
            for x in range(len(ns)):
                for y in range(x + 1, len(ns)):
                    dq = one(lay({nm: v for nm, v in w.items() if nm not in (ns[x], ns[y])}))
                    if (dq > 0) != (D[j] > 0): e['twoTakenOutTogetherThatGiveRestsFacingBack'][ns[x] + ' + ' + ns[y]] = round(dq, 3)
        out['named'].append(e)
    for pl in G['places']:
        if str(pl['tick']) != str(tk) and tk != 'rest': continue
        hits = cross_line(Pw, way(pl['px'])); first = hits[0][1] if hits else 0; inv = {v: k for k, v in (rowmap or {}).items()}
        out['places'].append({'px': pl['px'], 'pair': pl['pair'], 'ofTick': pl['tick'], 'crossed': [{'rowInThisFile': k, 'rowNamed': (inv.get(k) if rowmap is not None else k) if (inv.get(k) if rowmap is not None else k) in named else None,
            'mmBehindTheFirst': round((t - first) * 1000, 2), 'facesTheEye': bool(D[k] > 0), 'skin': bool(skin[k])} for k, t in hits]})
    inb = skin & (mid[:, 0] >= box[0]) & (mid[:, 0] <= box[2]) & (mid[:, 1] >= box[1]) & (mid[:, 1] <= box[3]); back = np.nonzero(inb & (D <= 0))[0]; sides = {}
    for side, sel in (('frameLeftOfPx640', back[mid[back, 0] < 640]), ('frameRightOfPx640', back[mid[back, 0] >= 640])):
        firstN = 0; pxa = 0.0; firstPx = 0.0; gaps = []
        for k in sel.tolist():
            q = px(Pw[I[k]]); ar = abs((q[1, 0] - q[0, 0]) * (q[2, 1] - q[0, 1]) - (q[2, 0] - q[0, 0]) * (q[1, 1] - q[0, 1])) / 2; pxa += ar
            hits = cross_line(Pw, way(mid[k]))
            if hits and hits[0][0] == k:
                firstN += 1; firstPx += ar; nxt = [t for j, t in hits[1:] if D[j] > 0 and skin[j]]
                if nxt: gaps.append((nxt[0] - hits[0][1]) * 1000)
        sides[side] = {'skinTrianglesBackToTheEye': int(len(sel)), 'theirPxArea': round(pxa, 1), 'ofThemFirstOnTheEyesLineThroughTheirMiddle': firstN, 'thosePxArea': round(firstPx, 1),
                       'mmToTheNextFacingSkinBehindThose': ({'fewest': round(min(gaps), 2), 'most': round(max(gaps), 2), 'howMany': len(gaps)} if gaps else None)}
    out['aroundTheMouth'] = {'skinTrianglesInTheBox': int(inb.sum()), **sides}; res['ticks'][str(tk)] = out
if a.out: json.dump(res, open(a.out, 'w'), indent=1)
for tk, o in res['ticks'].items():
    print(tk, 'named back:', [e['row'] for e in o['named'] if not e['facesTheEye']], '| around:', json.dumps({k: (v['skinTrianglesBackToTheEye'], v['ofThemFirstOnTheEyesLineThroughTheirMiddle'], v['thosePxArea']) for k, v in o['aroundTheMouth'].items() if isinstance(v, dict)}))

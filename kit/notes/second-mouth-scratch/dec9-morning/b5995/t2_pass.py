#!/usr/bin/env python3
"""SCRATCH t2_pass.py <the same arguments as t2_far.py>   (B5995 (4b), the last read before the ONE make of (4c); rules nothing)
By files and kept records alone: no build, no draw, nothing written. It runs t2_far.py's own code from beside this file with no point named.
The question: the four near eyes and the far eye are five eyes. Does a move of point 6714 put the piece before the skin from OTHER eyes and in
OTHER faces? Read as t2_holes.py of the rough part read it (bar (c)'s tool): 55 level lines of sight in the head's own frame (turn -75 to 75
degrees by 15 about the up line, tilt -30 to 30 by 15; 0, 0 straight at his face), each a sheet of straight lines 0.25 mm apart, 30 mm by 30 mm
about the point. Faces: rest; each shape of the head alone at 1; the far frame's faces at ticks 71 and 100; and the three near faces of the
kept stills (the spoken frame, the laugh's peak, the laugh's hold). Per face and eye the base is laid once (every triangle that faces the eye,
the nearest kept); for a move only the triangles that hold 6714 are laid again.
Counted per move: lines where SKIN is the nearest on the base and a triangle of the moved point is nearer than that skin after the move.
CHECK: the closed part's own move (its line, 4.0 mm) is laid first; t2_holes.py on the part's true file counted 6,577 lines skin to piece
over rest, the shapes and the two far faces. The teeth are not laid."""
import sys, os, io, json, contextlib, numpy as np
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 't2_far.py')).read().replace("points = [int(v) for v in sys.argv[5].split(',')]", "points = []")
ns = {'__name__': 'far'}
with contextlib.redirect_stdout(io.StringIO()): exec(compile(src, 't2_far.py', 'exec'), ns)
P0, T, kind, nearest, shaped, D, line, keep, nears = (ns[k] for k in ('P0', 'T', 'kind', 'nearest', 'shaped', 'D', 'line', 'keep', 'nears'))
p = 6714; own = np.flatnonzero((T == p).any(1)); To = T[own]; allk = np.zeros(len(T), int); ko = np.zeros(len(To), int); skin = kind == 2; box = (0, 0, 119, 119)
faces = [('rest', {})] + [(n, {n: 1.0}) for n in D['names']]
for tick in (71, 100):
    J = json.load(open('%s/rough.pose.on.%d.json' % (keep, tick))); m = max((m for m in J['meshes'] if m.get('part')), key=lambda m: len(m['world'])); faces.append(('far tick %d' % tick, {n: m['weights'][i] for n, i in m['names'].items()}))
nfirst = len(faces)
for rp in nears[:3]:
    R = json.load(open(rp)); faces.append(('near ' + str(R['face'].get('name')), R['face']['shapes']))
def unit(v): v = np.array(v, float); return v / np.linalg.norm(v)
moves = [('the closed part\'s line 4.00 mm', line * 4.0), ('to his right 3.00', unit((-1, 0, 0)) * 3.0), ('to his right 3.50', unit((-1, 0, 0)) * 3.5), ('right, a tenth back 4.00', unit((-1, 0, -.1)) * 4.0),
         ('right, a fifth back 4.50', unit((-1, 0, -.2)) * 4.5), ('right, three tenths back 3.75', unit((-1, 0, -.3)) * 3.75), ('right, three tenths back 4.50', unit((-1, 0, -.3)) * 4.5),
         ('right, half back 5.00', unit((-1, 0, -.5)) * 5.0), ('right, 0.15 down 3.25', unit((-1, -.15, 0)) * 3.25), ('right, 0.15 down, a fifth back 4.00', unit((-1, -.15, -.2)) * 4.0), ('back 4.00', unit((0, 0, -1)) * 4.0)]
eyes = [(a, b) for a in range(-75, 76, 15) for b in range(-30, 31, 15)]; cnt = np.zeros((len(moves), len(faces)), int); sign = None
for fi, (fn, w) in enumerate(faces):
    P = shaped(w); c = P[p]
    for a, b in eyes:
        ar, br = np.radians(a), np.radians(b); e = np.array([np.sin(ar) * np.cos(br), np.sin(br), np.cos(ar) * np.cos(br)]); u = np.array([0, 1., 0]) - e[1] * e; u /= np.linalg.norm(u); r = np.cross(u, e)
        def lay(Q): return np.c_[(Q - c) @ r * 4000 + 60, -((Q - c) @ u) * 4000 + 60, 1000 - (Q - c) @ e]
        S = lay(P)
        if sign is None:
            n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); A_, B_, C_ = S[T[:, 0]], S[T[:, 1]], S[T[:, 2]]; ar2 = (B_[:, 0] - A_[:, 0]) * (C_[:, 1] - A_[:, 1]) - (B_[:, 1] - A_[:, 1]) * (C_[:, 0] - A_[:, 0])
            f = (n @ e > 0) & skin; sign = 1 if (ar2[f] > 0).sum() > (ar2[f] < 0).sum() else -1
        z0, o0 = nearest(S, T, allk, box, sign)[0]; s0 = (o0 >= 0) & skin[np.clip(o0, 0, None)]
        for mi, (mn, dv) in enumerate(moves):
            Q = P.copy(); Q[p] += dv / 1000; zc = nearest(lay(Q), To, ko, box, sign)[0][0]; cnt[mi, fi] += int((s0 & (zc < z0 - 1e-7)).sum())
    if fi % 8 == 0: print('.. face %d of %d' % (fi + 1, len(faces)), file=sys.stderr, flush=True)
print('the sign of a triangle that faces the eye here, taken from the skin\'s own normals: %+d; faces %d, eyes %d, lines a sheet %d' % (sign, len(faces), len(eyes), 120 * 120))
for mi, (mn, dv) in enumerate(moves):
    c60 = cnt[mi, :nfirst]; top = sorted(((int(v), faces[i][0]) for i, v in enumerate(c60) if v), reverse=True)[:5]
    print('%-36s (%.2f %.2f %.2f mm): skin to piece over rest, the shapes and the two far faces: %6d lines in %2d faces; the near faces (spoken, peak, hold): %s; most: %s' % (mn, *dv, c60.sum(), int((c60 > 0).sum()), ' '.join(str(int(v)) for v in cnt[mi, nfirst:]), ', '.join('%s %d' % (n, v) for v, n in top) or 'none'))

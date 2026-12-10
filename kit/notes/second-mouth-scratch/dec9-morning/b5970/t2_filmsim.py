#!/usr/bin/env python3
"""SCRATCH t2_filmsim.py <ticks, e.g. 71,100> <label:turnFrom:turnTo:mm[+turnFrom:turnTo:mm]> ...: B5970 (4), the reckoning by files for a wallsIn entry on film.
My base's film 1b847a62, the far frames' poses read back from my base's kept pose files (t2_wallsim.solve); the px read are the kept pose
file's own px (the px where the piece shows by the row's two stills, the px the row reads). The hollow's ring-1 rows between the two turns
are moved mm toward the hollow's middle at rest (negative: away), as fit_mouth.py's wallsIn does. Nothing is written."""
import sys, re, os, json, subprocess, numpy as np
sys.path.insert(0, '/tmp/l11'); import t2_wallsim as S
glb = '/tmp/s113/base.film.glb'; P, T, N, I, part = S.draw(glb, 'head'); part = part.reshape(-1).astype(np.float32); tu = S.draw(glb, 'teeth_upper'); tl = S.draw(glb, 'teeth_lower')
z = np.load(S.TOOL + '/built/piece.film.npz', allow_pickle=True); pp = z['part']; i5 = np.nonzero(pp == 5)[0]; p5 = np.nonzero(part.round().astype(int) == 5)[0]; own = p5[:len(i5)]; ring = z['ring'][i5]; turn = z['turn'][i5]; mid = P[own].mean(0)
if sys.argv[1] == 'rows':
    print('film: the hollow\'s ring-1 rows and their turns: %s; the hollow\'s middle at rest (mm) %s' % (', '.join('%d %.3f' % (r, t_) for r, t_ in sorted(zip(own[ring == 1].tolist(), turn[ring == 1].tolist()), key=lambda a: a[1])), np.round(mid * 1000, 2).tolist())); sys.exit(0)
ticks = [int(x) for x in sys.argv[1].split(',')]; poses = {tk: S.solve(tk) for tk in ticks}
for spec in ['base:0:0:0'] + sys.argv[2:]:
    label, rest = spec.split(':', 1); Q = P.copy(); said = []
    for ent in rest.split('+'):
        a, b, mm = [float(x) for x in ent.split(':')]; sel = own[(ring == 1) & (turn >= a - 1e-6) & (turn <= b + 1e-6)] if mm else np.array([], int)
        for r in sel: d = mid - Q[r]; Q[r] = Q[r] + d / np.linalg.norm(d) * mm * 0.001
        if mm: said.append('ring 1, turns %g to %g, %+.1f mm, rows %s' % (a, b, mm, sel.tolist()))
    out = []
    for tk in ticks:
        J, s, R, t, w, _, _ = poses[tk]; px = J['px']
        meshes = [{'name': 'head', 'world': S.b64(S.posed(Q, T, N, s, R, t, w).astype(np.float32)), 'index': S.b64(I), 'part': S.b64(part)}] + [{'name': n, 'world': S.b64(S.posed(d[0], d[1], d[2], s, R, t, w).astype(np.float32)), 'index': S.b64(d[3]), 'part': None} for n, d in (('teeth_upper', tu), ('teeth_lower', tl))]
        f = '/tmp/l13/sim.%d.json' % os.getpid(); json.dump({'eye': J['eye'], 'aim': J['aim'], 'fov': J['fov'], 'W': J['W'], 'H': J['H'], 'px': px, 'dots': [], 'meshes': meshes}, open(f, 'w'))
        o = json.loads(subprocess.run(['python3', '-B', S.TOOL + '/piece_before_skin.py', f], capture_output=True, text=True, check=True).stdout); os.remove(f); nr = [p for p in o['at'] if p['mm'] < S.FAR]; by = {}
        for p in nr: by[p['triangle']] = by.get(p['triangle'], 0) + 1
        out.append('tick %d: %d px %s' % (tk, len(nr), json.dumps(by, sort_keys=True)))
    print('%s (%s): %s' % (label, '; '.join(said) or 'as it lies', ' | '.join(out)))

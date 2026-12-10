#!/usr/bin/env python3
"""SCRATCH t2_wallsim.py <fitted rough glb> <label> [mm ...]: B5965 (4), a reckoning by files before any draw. No still, no build.
The far frame's pose is taken from the kept pose files of the base's FILM read (/tmp/t2d/far/pose.film.on.<tick>.json, written by my
far-dots file's read variant on bcbbbe7c, head 1b847a62): the head's turn and place by the film head's points that no shape moves, the
shapes' weights by least squares over all its points. The same turn, place and weights (by the shapes' names) are laid on the rough file,
and pipeline/mouth/piece_before_skin.py of bcbbbe7c, as it lies, reads every px of the mouth's window at its middle.
With mm given: the hollow's ring-1 points at turns 0.49 to 0.51 (by the model's arrays) are first moved that far toward the hollow's
middle at rest, their steps kept, as fit_mouth.py's wallsIn does (lines 1154 to 1166); the true file is the tool's to write, not this.
Nothing is written but scratch pose files under /tmp/l11/sim, taken away again."""
import sys, os, json, base64, subprocess, numpy as np
sys.path.insert(0, '/tmp/t2d/gl'); import glbio
TOOL = '/tmp/l9/tool'; FILM = '/tmp/s113/base.film.glb'; WIN = (420, 330, 680, 480); FAR = 50.0
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty); b64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def draw(p, n):
    D = glbio.read_draw(*glbio.load(p), n); return D['attrs']['POSITION'].astype(float), [t.astype(float) for t in D['targets']], list(D['names']), D['idx'].reshape(-1, 3).astype(np.uint32), D['attrs'].get('_PART')
def solve(tick):
    J = json.load(open('/tmp/t2d/far/pose.film.on.%d.json' % tick)); P, T, N, I, _ = draw(FILM, 'head')
    Wd = dec([m for m in J['meshes'] if m['name'].startswith('head')][0]['world'], np.float32).reshape(-1, 3).astype(float)
    still = sum(np.linalg.norm(t, axis=1) for t in T) < 1e-12
    A = P[still]; B = Wd[still]; ca, cb = A.mean(0), B.mean(0); H = (A - ca).T @ (B - cb); U, S, Vt = np.linalg.svd(H); d = np.sign(np.linalg.det(Vt.T @ U.T))
    R = Vt.T @ np.diag([1, 1, d]) @ U.T; s = (S * [1, 1, d]).sum() / ((A - ca) ** 2).sum(); t = cb - s * R @ ca
    M = np.stack([(s * (tk @ R.T)).reshape(-1) for tk in T], 1); w, *_ = np.linalg.lstsq(M, (Wd - (s * (P @ R.T) + t)).reshape(-1), rcond=None)
    rec = s * ((P + sum(wk * tk for wk, tk in zip(w, T))) @ R.T) + t
    return J, s, R, t, dict(zip(N, w)), int(still.sum()), float(np.abs(rec - Wd).max() * 1000)
def posed(P, T, N, s, R, t, w): return s * ((P + sum(w.get(n, 0.0) * tk for n, tk in zip(N, T))) @ R.T) + t
def read(J, meshes, tag):
    os.makedirs('/tmp/l11/sim', exist_ok=True); f = '/tmp/l11/sim/%s.json' % tag; x0, y0, x1, y1 = WIN
    json.dump({'eye': J['eye'], 'aim': J['aim'], 'fov': J['fov'], 'W': J['W'], 'H': J['H'], 'px': [[x, y] for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)], 'dots': [], 'meshes': meshes}, open(f, 'w'))
    o = json.loads(subprocess.run(['python3', '-B', TOOL + '/piece_before_skin.py', f], capture_output=True, text=True, check=True).stdout); os.remove(f); return o
def say(o):
    near = [p for p in o['at'] if p['mm'] < FAR]; by = {}
    for p in near: by.setdefault(p['triangle'], []).append(p)
    return len(near), '; '.join('triangle %d: %d px, x %d to %d, y %d to %d, the skin %.2f to %.2f mm behind' % (k, len(v), min(p['x'] for p in v), max(p['x'] for p in v), min(p['y'] for p in v), max(p['y'] for p in v), min(p['mm'] for p in v), max(p['mm'] for p in v)) for k, v in sorted(by.items())) or 'none'
if __name__ == '__main__':
    glb, label = sys.argv[1], sys.argv[2]; mms = [float(a) for a in sys.argv[3:]] or [0.0]
    P, T, N, I, part = draw(glb, 'head'); part = part.reshape(-1).astype(np.float32); tu = draw(glb, 'teeth_upper'); tl = draw(glb, 'teeth_lower')
    z = np.load(TOOL + '/built/piece.rough.npz', allow_pickle=True); pp = z['part']; ring = z['ring']; pt = z['turn']; i5 = np.nonzero(pp == 5)[0]
    p5 = np.nonzero(part.round().astype(int) == 5)[0]; own = p5[:len(i5)]; sel = own[(ring[i5] == 1) & (pt[i5] >= 0.49 - 1e-6) & (pt[i5] <= 0.51 + 1e-6)]
    print('%s: %s, %d points, %d triangles; the rows a wallsIn entry of ring 1, turns 0.49 to 0.51 names: %s; the hollow\'s middle at rest (mm) %s' % (label, glb, len(P), len(I), sel.tolist(), np.round(P[own].mean(0) * 1000, 2).tolist()))
    for tick in (71, 100):
        J, s, R, t, w, n_still, res = solve(tick)
        print('tick %d: the film head 1b847a62 as posed, read back from its own file: %d points no shape moves; scale %.5f; the greatest miss over all 12499 points %.3f mm; shapes over 0.02: %s' % (tick, n_still, s, res, ', '.join('%s %.3f' % (k, v) for k, v in sorted(w.items(), key=lambda a: -abs(a[1])) if abs(v) > 0.02)))
        for mm in mms:
            Q = P.copy(); mid = P[own].mean(0)
            for r in sel: d = mid - Q[r]; Q[r] = Q[r] + d / max(np.linalg.norm(d), 1e-12) * mm * 0.001
            meshes = [{'name': 'head', 'world': b64(posed(Q, T, N, s, R, t, w).astype(np.float32)), 'index': b64(I), 'part': b64(part)}] + [{'name': n, 'world': b64(posed(d[0], d[1], d[2], s, R, t, w).astype(np.float32)), 'index': b64(d[3]), 'part': None} for n, d in (('teeth_upper', tu), ('teeth_lower', tl))]
            n, txt = say(read(J, meshes, '%s.%d.%g' % (label, tick, mm)))
            print('   %s, moved %.1f mm: near class by the px middles of the window x %d to %d, y %d to %d: %d px; %s' % (label, mm, WIN[0], WIN[2], WIN[1], WIN[3], n, txt))

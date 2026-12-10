#!/usr/bin/env python3
"""SCRATCH t2_simlog.py <mm ...>: as t2_wallsim.py, base rough 695d329a, but the px read are the near class's own px from the base's kept
log (/tmp/s113/far_base.rough.log), so the reckoning stands beside the draw px for px. A negative mm moves away from the hollow's middle."""
import sys, re, json, numpy as np
sys.path.insert(0, '/tmp/l11'); import t2_wallsim as S
s_ = re.sub(r'\x1b\[[0-9;]*m', '', open('/tmp/s113/far_base.rough.log').read()); logpx = {}
for ln in s_.split('\n'):
    if ln.startswith('[beforeskin] rough'):
        tick = int(re.search(r'tick (\d+)', ln).group(1)); logpx[tick] = sorted(set((int(x), int(y)) for x, y, t in re.findall(r'(\d+),(\d+) \(triangle (\d+), parts', ln)))
glb = '/tmp/s113/base.rough.glb'; P, T, N, I, part = S.draw(glb, 'head'); part = part.reshape(-1).astype(np.float32); tu = S.draw(glb, 'teeth_upper'); tl = S.draw(glb, 'teeth_lower')
z = np.load(S.TOOL + '/built/piece.rough.npz', allow_pickle=True); pp = z['part']; i5 = np.nonzero(pp == 5)[0]; p5 = np.nonzero(part.round().astype(int) == 5)[0]; own = p5[:len(i5)]
sel = own[(z['ring'][i5] == 1) & (z['turn'][i5] >= 0.49 - 1e-6) & (z['turn'][i5] <= 0.51 + 1e-6)]
import os, subprocess
for tick in (71, 100):
    J, s, R, t, w, _, _ = S.solve(tick); px = logpx[tick]
    for mm in [float(a) for a in sys.argv[1:]]:
        Q = P.copy(); mid = P[own].mean(0)
        for r in sel: d = mid - Q[r]; Q[r] = Q[r] + d / np.linalg.norm(d) * mm * 0.001
        meshes = [{'name': 'head', 'world': S.b64(S.posed(Q, T, N, s, R, t, w).astype(np.float32)), 'index': S.b64(I), 'part': S.b64(part)}] + [{'name': n, 'world': S.b64(S.posed(d[0], d[1], d[2], s, R, t, w).astype(np.float32)), 'index': S.b64(d[3]), 'part': None} for n, d in (('teeth_upper', tu), ('teeth_lower', tl))]
        f = '/tmp/l11/sim/log.%d.%g.json' % (tick, mm); os.makedirs('/tmp/l11/sim', exist_ok=True)
        json.dump({'eye': J['eye'], 'aim': J['aim'], 'fov': J['fov'], 'W': J['W'], 'H': J['H'], 'px': [list(p) for p in px], 'dots': [], 'meshes': meshes}, open(f, 'w'))
        o = json.loads(subprocess.run(['python3', '-B', S.TOOL + '/piece_before_skin.py', f], capture_output=True, text=True, check=True).stdout); os.remove(f); n, txt = S.say(o)
        print('tick %d, the log\'s %d px, row %s moved %+.1f mm: near %d px; %s' % (tick, len(px), sel.tolist(), mm, n, re.sub(r', x \d+ to \d+, y \d+ to \d+', '', txt)))

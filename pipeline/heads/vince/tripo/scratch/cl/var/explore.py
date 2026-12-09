import sys, json, os, subprocess, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/tmp/vh/cl/var'); sys.path.insert(0, '/tmp/vh/cl/at'); sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import outl as O, lip_teeth_row as LT, at_still as A, raster as R
def far(pair, tier):
    w = json.load(open('/dev/shm/vh/w.far.json')); g = LT.load('%s/vince-head.%s.glb' % (pair, tier)); pt = A.parts(g); g['N'] = R.facings(g, pt)
    cam = ','.join(str(v) for v in w['eye'] + w['aim'] + [13.3]); px = A.proj(A.lay(g, w['shapes']), w['world'], cam); box = (540, 380, 760, 540); C, TI, Z = R.draw(g, pt, px, box)
    b = R.band2(C, TI, Z, g, pt, px, box, 3, -0.4); return b['hold'], b['tallMeanPx'], int((C == 5).sum() / 9), int((C == 4).sum() / 9)
tier = sys.argv[1]; jaw = float(sys.argv[2]); base = sys.argv[3]; C0 = O.grid('/tmp/vh/fl/sh/m3', tier, jaw); a0, b0 = O.masks(C0); S0 = O.grid('/tmp/vh/fl/sh/s', tier, jaw); sa, sb_ = O.masks(S0)
for spec in sys.argv[4:]:
    cs, ls = spec.split(','); d = '/dev/shm/vh/tr/x_%s' % tier
    J = json.dumps({'atJawOpen': 0.3, 'facingYOver': -2, 'collarShare': float(cs), 'theLinesOwnRiseShare': float(ls)})
    r = json.loads(subprocess.run(['python3', '-B', '/tmp/vh/cl/var/lip_inner.py', base, d, '/dev/null', J], capture_output=True, text=True, env={**os.environ, 'LIP_INNER_HERE': '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'}).stdout)[tier]
    C1 = O.grid(d, tier, jaw); a1, b1 = O.masks(C1)
    print(tier, 'collar', cs, 'line', ls, '| outline vs c first %s second %s | vs s first %s second %s | lining %d gums %d | far band hold %s tall %s lining %d gums %d | moved %d line %d' % (O.shift(a0, a1)[0], O.shift(b0, b1)[0], O.shift(sa, a1)[0], O.shift(sb_, b1)[0], (C1 == 5).sum(), (C1 == 4).sum(), *far(d, tier), r['pointsMoved'], r['theLinesOwnPointsMoved']), flush=True)

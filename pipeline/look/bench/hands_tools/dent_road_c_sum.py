# A SUM, not a build (the lead's B5894 (3c)): the one form of my own, named in SLEEVE_DENT_ROAD_C_NAMED.md before
# this ran: the dents run along the weave's own rib (the line on which 120 u + 134 v of the cloth's picture place
# stands still), 7 round, the pass's profile as it is, no bend in the dents' lines.
#
# Fold row: laid on /tmp copies of the standing files' cloth (dent_forms_sum.py's Cloth) and counted by the committed
# mesh_dents.py. Ribs' row: the committed rib_turn.turns on those copies (the files' own cut), and dent_rings_sum.py's
# replica for the other cut of the quads and for more rings. Nothing is written to the tree; no bar is called MET.
#
#   python3 road_c_sum.py SWEEP | python3 road_c_sum.py AT DEPTH_MM [flat]
import math, os, subprocess, sys
import numpy as np
sys.path.insert(0, '/tmp/wp/dent')
import forms as FM
import rings_sum as RS
from forms import FILES, FSF, SPAN, FAR_SPAN, PLACKET_TURN, smooth01, ROOT
import rib_turn

ROUND = 7
FLAT = False          # a read beside the form: the pass's slow swell of the dents' size left out

def th_p(side):
    return (-math.radians(32.0) + PLACKET_TURN) if side == 'left' else (math.pi + math.radians(32.0) - PLACKET_TURN)

def rib_dent(side):
    def one(a, sl, form, depth):
        a = np.asarray(a, dtype=float); sl = np.asarray(sl, dtype=float)
        th = (math.pi - a) if side == 'right' else a
        u = (th - th_p(side)) / (2.0 * math.pi) + 0.5
        v = np.where(sl <= 1.0, 0.2 + 0.8 * sl, 1.0 + (1.0 - FSF) * (sl - 1.0) * SPAN / FAR_SPAN)   # the picture's v, carried on past the first part
        phase = 2.0 * math.pi * ROUND * (u + 134.0 / 120.0 * v)
        groove = (0.5 + 0.5 * np.cos(phase)) ** 2.0
        size = 0.5 if FLAT else smooth01(0.5 + 0.5 * np.sin(2.0 * a + 9.0 * sl + 2.2))
        return -depth * (groove - 0.375) * (0.6 + 0.4 * size)
    return one

FORM = {'round': ROUND, 'spr': 0, 'q': 2.0, 'ease': None, 'mean': 0.375}

def folds_and_ribs(cls, depth, d, ribs=True):
    far = []
    for cl in cls:
        FM.dent_one = rib_dent(cl.side); P, mv = cl.laid(FORM, depth); FM.write(cl, P, d); far.append(mv * 1000)
    r = subprocess.run([sys.executable, ROOT + '/pipeline/look/bench/hands_tools/mesh_dents.py', d, '0.8', '30'], capture_output=True, text=True, env=dict(os.environ, PYTHONDONTWRITEBYTECODE='1'))
    cnt = {}
    for line in r.stdout.split('\n'):
        if 'dents 30 mm or longer:' in line: cnt[line.split()[0]] = int(line.split('dents 30 mm or longer:')[1].split()[0])
    rib = []
    if ribs:
        for cl in cls:
            _, t = rib_turn.turns(d + '/' + cl.f, 0.21 if cl.tier == 'rough' else 0.29, 1.0); rib.append(((t > 34.0).sum(), t.max()))
    return [cnt[f] for f in FILES], rib, max(far)

def replica(mult, depth, diag):
    out = []
    for f in FILES:
        side, tier = f.split('-')[0], f.split('.')[1]
        FM.dent_one = rib_dent(side)
        P, V, uf, last = RS.lay(side, tier, mult, FORM, depth); p, uv, tris = RS.mesh(P, V, uf, last, diag)
        n, t = RS.turns(p, uv, tris, RS.V_LEAST[tier]); out.append(((t > 34.0).sum(), t.max()))
    return out

fmt = lambda rib: ', '.join('%d (%.1f)' % x for x in rib)
met = lambda fo: fo[0] >= 3 and fo[1] >= 3 and fo[2] >= 4 and fo[3] >= 4

if __name__ == '__main__':
    if 'flat' in sys.argv: FLAT = True
    cls = [FM.Cloth(f) for f in FILES]; d = '/tmp/wp/dent/forms/road_c' + ('_flat' if FLAT else '')
    if sys.argv[1] == 'SWEEP':
        dep = 0.00048
        while dep <= 0.01201:
            folds, rib, far = folds_and_ribs(cls, dep, d)
            print('%.2f mm | folds %s %s | ribs, the files\' cut: %s | farthest %.2f mm' % (dep * 1000, folds, 'at bars' if met(folds) else 'under', fmt(rib), far), flush=True)
            dep += 0.00048
    else:
        dep = float(sys.argv[2]) / 1000
        folds, rib, far = folds_and_ribs(cls, dep, d)
        print('%.2f mm | folds %s | ribs on the copies, the files\' cut: %s | farthest %.2f mm' % (dep * 1000, folds, fmt(rib), far))
        for diag in (0, 1):
            for mult in (1, 2, 3):
                print('   replica, cut %d, rings x%d: %s' % (diag, mult, fmt(replica(mult, dep, diag))), flush=True)

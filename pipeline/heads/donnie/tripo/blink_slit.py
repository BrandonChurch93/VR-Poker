"""blink_slit.py: how much of each ball is still the nearest surface with the lids closed, read from a head file's own points (system python: numpy).

    python3 blink_slit.py --heads film=a.glb,rough=b.glb --own film=N,rough=N [--weight 1.0] [--step-mm 0.05] [--out x.json]

The 'head' draw's first N triangles (the skin; the rest of the draw is hair) with eyeBlinkLeft and eyeBlinkRight both at --weight, seen from far in
front. In columns 2.5 mm apart across each eye (from 12.5 mm on the nose's side of the ball's middle to 12.5 mm on the other), every --step-mm up the
column: is the ball nearer than every skin triangle there. Said for each column: how many mm of it show the ball, and where (mm, up from the ball's
middle); and over the eye: the tallest and the columns that show any.
"""
import argparse, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--heads', required=True); ap.add_argument('--own', required=True); ap.add_argument('--weight', type=float, default=1.0)
ap.add_argument('--step-mm', type=float, default=0.05); ap.add_argument('--out')
a = ap.parse_args(); own = dict((k, int(v)) for k, v in (s.split('=') for s in a.own.split(',')))
def depth(Pq, Tq, x, ys):
    """the nearest depth of the triangles at (x, each of ys); -inf where none"""
    Q = Pq[Tq]; Q = Q[(Q[:, :, 0].min(1) <= x) & (Q[:, :, 0].max(1) >= x)]; out = np.full(len(ys), -np.inf)
    if not len(Q): return out
    u = Q[:, :, 0] - x; den_x = None
    for n_, y in enumerate(ys):
        v = Q[:, :, 1] - y; den = (v[:, 1] - v[:, 2]) * (u[:, 0] - u[:, 2]) + (u[:, 2] - u[:, 1]) * (v[:, 0] - v[:, 2]); den = np.where(np.abs(den) < 1e-12, np.nan, den)
        w0 = ((v[:, 1] - v[:, 2]) * (-u[:, 2]) + (u[:, 2] - u[:, 1]) * (-v[:, 2])) / den; w1 = ((v[:, 2] - v[:, 0]) * (-u[:, 2]) + (u[:, 0] - u[:, 2]) * (-v[:, 2])) / den; w2 = 1 - w0 - w1
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if ins.any(): out[n_] = (w0 * Q[:, 0, 2] + w1 * Q[:, 1, 2] + w2 * Q[:, 2, 2])[ins].max()
    return out
res = dict(tool='blink_slit.py', how=__doc__.split('\n', 4)[4].strip(), weight=a.weight, stepMm=a.step_mm, heads={})
for item in a.heads.split(','):
    name, path = item.split('='); J, B = glbio.load(path); hm = glbio.read_mesh(J, B, 'head'); P = hm['P'] * 1000.0; T = hm['T'][:own[name]]
    for sh in ('eyeBlinkLeft', 'eyeBlinkRight'): P = P + a.weight * hm['S'][hm['names'].index(sh)] * 1000.0
    eyes = {}
    for en, nm in (('hisLeft', 'eyeball_L'), ('hisRight', 'eyeball_R')):
        node = [n for n in J['nodes'] if n.get('name') == nm][0]; c = np.array(node['translation']) * 1000.0; bm = glbio.read_mesh(J, B, nm); Pb = bm['P'] * 1000.0 + c
        ys = np.arange(c[1] - 12.0, c[1] + 10.0, a.step_mm); cols = []; sg = 1.0 if c[0] > 0 else -1.0
        for dx in np.arange(-12.5, 12.51, 2.5):
            x = c[0] + sg * dx; zb = depth(Pb, bm['T'], x, ys); zs = depth(P, T, x, ys); show = np.isfinite(zb) & (zb > zs)
            cols.append(dict(fromTheNoseSideMm=round(float(dx), 1), ballSeenMm=round(float(show.sum() * a.step_mm), 2), **({'fromMm': round(float(ys[show].min() - c[1]), 2), 'toMm': round(float(ys[show].max() - c[1]), 2)} if show.any() else {})))
        eyes[en] = dict(tallestMm=max(q['ballSeenMm'] for q in cols), columnsThatShowTheBall=sum(1 for q in cols if q['ballSeenMm'] > 0), ofColumns=len(cols), columns=cols)
    res['heads'][name] = dict(file=os.path.basename(path), eyes=eyes)
    print(name, ' '.join('%s tallest %.2f mm in %d of %d columns' % (k, v['tallestMm'], v['columnsThatShowTheBall'], v['ofColumns']) for k, v in eyes.items()))
if a.out: json.dump(res, open(a.out, 'w'), indent=1)

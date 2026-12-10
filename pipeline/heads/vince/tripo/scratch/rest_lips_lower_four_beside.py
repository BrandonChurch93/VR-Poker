#!/usr/bin/env python3
"""rest_lips_lower_four_beside.py <draw A folder> <draw B folder> <placed film glb> <made film glb> -- run in the head's tree.
The second half of the lead's B5819 (3), NO BAR, writes nothing. For each px inside the slit's place of a CLOSE still that differs
by over 10.0 Lum between draw A (placed) and draw B (made) and whose nearest triangle at the px's middle in draw B has NO moved
point (5888, 5887, 5886, 27816) at a corner: does a triangle of a moved point lie IN FRONT of it or BESIDE it?
The picture's map is the FIT of rest_lips_lower_four_inside.py (a turn, one scale, a shift on the page's printed px of the five
points in both draws); its greatest miss is printed. A triangle FACES THE EYE when its corners run counter-clockwise as the eye
sees them (the file's winding); the page's material of the head carries no doubleSided mark (Report 152), so a triangle that faces
away is not drawn if the page culls as glTF says; both readings are printed.
For each such px, in the placed film (A) and in the made film (B):
  at the px's middle: the nearest triangle of all, and the nearest that faces the eye, each with its part and whether it is of a
    moved point; and whether a moved point's triangle stands in the stack IN FRONT of the named one (never, by the naming, unless
    the named one faces away) or behind it, and by how many mm;
  BESIDE: of 25 places (5 x 5) inside the px's own square, and of 200 places inside the eight px round it, at how many the nearest
    triangle facing the eye is of a moved point;
  the least distance in px from the px's middle to a place (step 0.2 px, out to 4 px) where the nearest triangle facing the eye is
    of a moved point.
Facing is read from the fit's turn; the page's smoothing is not read. It is a naming by a fit, not the page's own count.
"""
import sys, json, struct
sys.dont_write_bytecode = True; sys.path.insert(0, 'pipeline/heads/vince/tripo')
import numpy as np, mouth_read as mr
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
from PIL import Image
A, B, PLACED, MADE = sys.argv[1:5]; FOUR = [5888, 5887, 5886, 27816]
ga, gb = mr.load(PLACED), mr.load(MADE); T = np.asarray(ga['head']['T']).reshape(-1, 3); part = np.asarray(ga['head']['part'])
ofFour = np.isin(T, FOUR).any(1)
b = open(PLACED, 'rb').read(); jl = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + jl]); ex = [n for n in j['nodes'] if n.get('name') == 'head'][0]['extras']
num = ex['partNumbers']; name = {v: k for k, v in num.items()}; behind = np.zeros(len(ga['head']['P']), bool); behind[ex['skinBehindTheLips']] = True
def partOf(t):
    c = T[t]; p = {int(part[i]) for i in c}
    if p == {num['skin']}: return 'skin behind the lips' if behind[c].all() else ('lip edge (behind and showing)' if behind[c].any() else 'showing skin')
    return '/'.join(name[x] for x in sorted(p))
def posed(g, shapes):
    h = g['head']; P = np.asarray(h['P'], np.float64).copy()
    for k, tg in zip(h['names'], h['targets']):
        w = shapes.get(k, 0)
        if w: P += np.asarray(g['acc'](tg['POSITION']), np.float64) * w
    return P
def rec(folder, still):
    for l in open(folder + '/weights.jsonl'):
        w = json.loads(l)
        if w['cell'].endswith(still): return w
L = lambda p: 0.2126 * p[..., 0] + 0.7152 * p[..., 1] + 0.0722 * p[..., 2]
for still in ('vince_film_close_rest.png', 'vince_film_close_smile.png', 'vince_film_close_laugh.png', 'vince_film_close_speak_t14.png'):
    ra, rb = rec(A, still), rec(B, still); assert ra['shapes'] == rb['shapes']; PA, PB = posed(ga, ra['shapes']), posed(gb, rb['shapes'])
    pts = [(PA[int(k)], v) for k, v in ra['foldRead']['fourPx'].items()] + [(PB[int(k)], v) for k, v in rb['foldRead']['fourPx'].items()]
    X3 = np.array([p for p, _ in pts]); X2 = np.array([v for _, v in pts], float); c3 = X3.mean(0)
    def proj(q, P):
        R = Rotation.from_rotvec(q[:3]).as_matrix(); d = (P - c3) * 1000.0
        return np.stack([q[4] + q[3] * d @ R[0], q[5] - q[3] * d @ R[1]], -1), d @ R[2]
    best = None; rng = np.random.default_rng(1)
    for k in range(300):
        q0 = np.concatenate([Rotation.random(random_state=int(rng.integers(1 << 30))).as_rotvec(), [3.0], X2.mean(0)])
        r = least_squares(lambda q: (proj(q, X3)[0] - X2).ravel(), q0); mx = float(np.abs(r.fun).max())
        if r.x[3] > 0 and (best is None or mx < best[0]): best = (mx, r.x)
    mx, q = best
    five = np.array([ra['foldRead']['fourPx'][str(i)] for i in (5798, 5810, 5886, 5887, 5888)]); x0, y0 = np.floor(five.min(0)).astype(int) - 4; x1, y1 = np.floor(five.max(0)).astype(int) + 4
    ia = np.asarray(Image.open(A + '/' + still).convert('RGB')).astype(float); ib = np.asarray(Image.open(B + '/' + still).convert('RGB')).astype(float); dl = L(ib) - L(ia)
    class View:
        def __init__(self, P):
            p2, z = proj(q, P); self.tp = p2[T]; self.z = z[T]
            a, bb, c = self.tp[:, 0], self.tp[:, 1], self.tp[:, 2]
            # screen y runs down: counter-clockwise as the eye sees it is a NEGATIVE area in px coordinates
            self.faces = ((bb[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (bb[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])) < 0
            near = (self.tp[:, :, 0].min(1) <= x1 + 12) & (self.tp[:, :, 0].max(1) >= x0 - 12) & (self.tp[:, :, 1].min(1) <= y1 + 12) & (self.tp[:, :, 1].max(1) >= y0 - 12)
            self.ix = np.nonzero(near)[0]; self.tpn = self.tp[self.ix]; self.zn = self.z[self.ix]
        def stack(self, x, y):
            tp = self.tpn; a, bb, c = tp[:, 0], tp[:, 1], tp[:, 2]
            den = (bb[:, 1] - c[:, 1]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - bb[:, 0]) * (a[:, 1] - c[:, 1]); ok = np.abs(den) > 1e-12; den = np.where(ok, den, 1.0)
            la = ((bb[:, 1] - c[:, 1]) * (x - c[:, 0]) + (c[:, 0] - bb[:, 0]) * (y - c[:, 1])) / den; lb = ((c[:, 1] - a[:, 1]) * (x - c[:, 0]) + (a[:, 0] - c[:, 0]) * (y - c[:, 1])) / den; lc = 1 - la - lb
            hit = np.nonzero(ok & (la >= 0) & (lb >= 0) & (lc >= 0))[0]
            zz = la[hit] * self.zn[hit, 0] + lb[hit] * self.zn[hit, 1] + lc[hit] * self.zn[hit, 2]; o = np.argsort(-zz)
            return [(float(zz[i]), int(self.ix[hit[i]])) for i in o]
        def nearestFacing(self, x, y):
            for z, t in self.stack(x, y):
                if self.faces[t]: return t
            return -1
    VA, VB = View(PA), View(PB)
    # how the facing reads on this fit: of the triangles nearest at the middles of the px of a patch round the slit's place
    # (every second px, 12 px wider each way), how many face the eye, in the made film
    nn = [VB.stack(x + 0.5, y + 0.5) for y in range(y0 - 12, y1 + 13, 2) for x in range(x0 - 12, x1 + 13, 2)]; nn = [s[0][1] for s in nn if s]
    print('\n%s: the facing on this fit: of %d px of the patch round the slit\'s place the nearest triangle faces the eye at %d' % (still, len(nn), sum(1 for t in nn if VB.faces[t])))
    def say(V, t): return 'none' if t < 0 else 'triangle %d %s %s, %s%s' % (t, T[t].tolist(), partOf(t), 'faces the eye' if V.faces[t] else 'FACES AWAY', ', OF A MOVED POINT' if ofFour[t] else '')
    def read(V, x, y):
        st = V.stack(x + 0.5, y + 0.5); out = {}
        out['nearest'] = say(V, st[0][1]) if st else 'none'
        fa = [(z, t) for z, t in st if V.faces[t]]; out['facing'] = say(V, fa[0][1]) if fa else 'none'
        s = ''
        if st and not ofFour[st[0][1]]:
            mv = [(z, t) for z, t in st if ofFour[t]]
            s = 'a moved point\'s triangle in the stack: ' + ('none' if not mv else '%d %s %.2f mm BEHIND the nearest, %s' % (mv[0][1], T[mv[0][1]].tolist(), st[0][0] - mv[0][0], 'faces the eye' if V.faces[mv[0][1]] else 'faces away'))
            if fa and not ofFour[fa[0][1]]:
                mf = [(z, t) for z, t in fa if ofFour[t]]
                s += '; among those facing the eye: ' + ('none' if not mf else '%d %.2f mm BEHIND the nearest facing' % (mf[0][1], fa[0][0] - mf[0][0]))
            elif fa and ofFour[fa[0][1]]: s += '; among those facing the eye a moved point\'s triangle IS the nearest (IN FRONT of all that are drawn there)'
        out['stack'] = s
        own = sum(1 for u in range(5) for v in range(5) if (lambda t: t >= 0 and ofFour[t])(V.nearestFacing(x + 0.1 + 0.2 * u, y + 0.1 + 0.2 * v)))
        ring = sum(1 for dx in (-1, 0, 1) for dy in (-1, 0, 1) if (dx, dy) != (0, 0) for u in range(5) for v in range(5) if (lambda t: t >= 0 and ofFour[t])(V.nearestFacing(x + dx + 0.1 + 0.2 * u, y + dy + 0.1 + 0.2 * v)))
        dmin = None
        for u in np.arange(-4.0, 4.0001, 0.2):
            for v in np.arange(-4.0, 4.0001, 0.2):
                d = float(np.hypot(u, v))
                if d <= 4.0 and (dmin is None or d < dmin):
                    t = V.nearestFacing(x + 0.5 + u, y + 0.5 + v)
                    if t >= 0 and ofFour[t]: dmin = d
        out['beside'] = 'own square %d of 25; the eight round it %d of 200; least distance %s' % (own, ring, 'over 4 px' if dmin is None else '%.1f px' % dmin)
        return out, own, ring
    inside = [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1) if abs(dl[y, x]) > 10.0]
    asked = [(x, y) for x, y in inside if not (lambda st: st and ofFour[st[0][1]])(VB.stack(x + 0.5, y + 0.5))]
    print('\n%s: the fit\'s greatest miss %.3f px, %.3f px a mm; px inside the slit\'s place over 10.0 Lum: %d; of them named in draw B to a triangle with no moved point: %d' % (still, mx, q[3], len(inside), len(asked)))
    tally = {'front': 0, 'own': 0, 'ring': 0, 'neither': 0}
    for x, y in asked:
        oa, _, _ = read(VA, x, y); ob, own, ring = read(VB, x, y)
        front = 'IS the nearest' in ob['stack']
        k = 'front' if front else ('own' if own else ('ring' if ring else 'neither')); tally[k] += 1
        print('   px %d,%d (%+.1f Lum): %s' % (x, y, dl[y, x], {'front': 'IN FRONT at the middle among those facing the eye', 'own': 'BESIDE, inside the px\'s own square', 'ring': 'BESIDE, in the eight px round it', 'neither': 'NEITHER in front nor within one px'}[k]))
        for nm, o in (('placed', oa), ('made  ', ob)):
            print('      %s: nearest %s | nearest facing the eye %s | %s | %s' % (nm, o['nearest'], o['facing'], o['stack'], o['beside']))
    print('   tally of the %d px: a moved point\'s triangle in front at the middle (facing read) %d; beside inside the px\'s own square %d; beside in the eight px round it %d; neither %d' % (len(asked), tally['front'], tally['own'], tally['ring'], tally['neither']))

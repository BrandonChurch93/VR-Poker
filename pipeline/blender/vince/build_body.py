# Vince from the neck down (+ clean clay stand-in head on headMount), built procedurally from body.json.
# Run headlessly in Blender:
#
#   .tools/blender/blender --background --factory-startup --python pipeline/blender/vince/build_body.py -- \
#       config/showcase.json pipeline/blender/vince/body.json out/work/vince --pose=seated --level=film --export --stills
#
#   --pose=standing          standing with arms hanging (for P2 turnaround comparison; no skeleton/export)
#   --pose=seated            exported rest pose: seated, arms hanging; with 50-bone skeleton and skin weights
#   --level=film|rough       mesh density tier (body.json density)
#   --actions=<actions.json> solve actions (actions.py), run reach/clearance checks, write STEP glTF animations
#   --stills[=names]         render Cycles CPU stills
#   --strips                 render action contact sheet frames
import bpy
import json
import math
import os
import sys
import time
import numpy as np
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
argv = sys.argv[sys.argv.index('--') + 1:]
CONFIG, BODY, OUT = argv[:3]
OPT = {}
for a in argv[3:]:
    k, _, v = a.lstrip('-').partition('=')
    OPT[k] = v if v else True

POSE = OPT.get('pose', 'seated')
LEVEL = OPT.get('level', 'film')
C = json.load(open(CONFIG))
B = json.load(open(BODY))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
DENS = B['density'][LEVEL]
T0 = time.time()
REC = {'man': 'Vince', 'pose': POSE, 'level': LEVEL, 'blender': bpy.app.version_string, 'notes': []}

# ---------------------------------------------------------------- sizes & clearances
H = C['seat'].get('vinceStandingM', B['sources']['vinceStandingM']) * C['seat']['heightsRelativeToVince']['Vince']
TABLE_Z = C['seat']['tableHeightM']
TABLE_R = C['seat']['tableDiameterM'] / 2
SEAT_Z = C['seat'].get('seatHeightM', B['sources']['seatHeightM'])
LEG = B['legs']
SH = B['standinHead']
DZ = 0.0 if POSE == 'standing' else (SEAT_Z + B['hipAboveSeatM']) - LEG['hipZ']

EYE_STANDING_Z = H - SH['topAboveEyeM']
EYE = np.array([0.0, -B['eyeForwardOfHipsM'], EYE_STANDING_Z + DZ])
NECK_C = EYE[1] + SH['neckCy']


def nrm(v):
    v = np.asarray(v, float)
    n = np.linalg.norm(v)
    return v / n if n > 1e-12 else v


def smooth(t):
    t = min(max(t, 0.0), 1.0)
    return t * t * (3 - 2 * t)


def curve(keys):
    """Smooth cubic Hermite curve through rows [x, values...]."""
    ks = np.array(keys, float)
    x, y = ks[:, 0], ks[:, 1:]
    m = np.zeros_like(y)
    for i in range(len(x)):
        a, b = max(i - 1, 0), min(i + 1, len(x) - 1)
        m[i] = (y[b] - y[a]) / (x[b] - x[a])

    def f(t):
        t = min(max(t, x[0]), x[-1])
        i = int(min(max(np.searchsorted(x, t, side='right') - 1, 0), len(x) - 2))
        h = x[i + 1] - x[i]
        u = (t - x[i]) / h
        return (
            (2 * u ** 3 - 3 * u ** 2 + 1) * y[i]
            + (u ** 3 - 2 * u ** 2 + u) * h * m[i]
            + (-2 * u ** 3 + 3 * u ** 2) * y[i + 1]
            + (u ** 3 - u ** 2) * h * m[i + 1]
        )

    return f


bpy.ops.wm.read_factory_settings(use_empty=True)


# ---------------------------------------------------------------- mesh builder helpers
class Part:
    def __init__(self, name):
        self.name = name
        self.v, self.w, self.f, self.uv = [], [], [], []

    def add(self, verts, faces, uvs, weights, mirror=False):
        o = len(self.v)
        self.v += [tuple(p) for p in verts]
        self.w += weights
        self.f += [tuple(o + i for i in f) for f in faces]
        self.uv += uvs
        if mirror:
            o = len(self.v)
            self.v += [(-p[0], p[1], p[2]) for p in verts]
            self.w += [{swap_side(k): x for k, x in w.items()} for w in weights]
            self.f += [tuple(o + i for i in reversed(f)) for f in faces]
            self.uv += [list(reversed(u)) for u in uvs]


def swap_side(k):
    if k.endswith('_L'):
        return k[:-2] + '_R'
    if k.endswith('_R'):
        return k[:-2] + '_L'
    return k


PARTS = {}


def part(name):
    if name not in PARTS:
        PARTS[name] = Part(name)
    return PARTS[name]


def grid(p, P, W, closed=False, thick=0.0, centre=None, out=None, caps=(False, False), mirror=False, uvscale=1.0, tone=None):
    """Watertight, outward-wound mesh sheet/tube builder.

    tone (rows by columns, 0 to 1): the sheet's corners carry it as their U in place of a place on a picture.
    Only the rough tier's painted parts give it (they wear no picture); pipeline/blender/rough_pack.mjs reads it
    as how light the part's paint is at that corner (the plan's "ribs")."""
    P = np.asarray(P, float)
    nj, ni = P.shape[:2]
    cols = ni if closed else ni - 1
    idx = lambda j, i: j * ni + (i % ni)
    faces, fij = [], []
    for j in range(nj - 1):
        for i in range(cols):
            faces.append([idx(j, i), idx(j, i + 1), idx(j + 1, i + 1), idx(j + 1, i)])
            fij.append((j, i))
    nsum = 0.0
    for f, (j, i) in zip(faces[::max(1, len(faces) // 60)], fij[::max(1, len(faces) // 60)]):
        a, b, c, d = [P.reshape(-1, 3)[k] for k in f]
        n = np.cross(c - a, d - b)
        mid = (a + b + c + d) / 4
        ref = (mid - np.asarray(centre[j])) if centre is not None else np.asarray(out, float)
        nsum += float(np.dot(n, ref))
    flip = nsum < 0

    du = np.zeros((nj, ni + 1))
    for i in range(1, ni + 1):
        du[:, i] = du[:, i - 1] + np.linalg.norm(P[:, i % ni] - P[:, i - 1], axis=1) if (closed or i < ni) else du[:, i - 1]
    um = du.mean(axis=0)
    dv = np.zeros(nj)
    for j in range(1, nj):
        dv[j] = dv[j - 1] + np.linalg.norm(P[j] - P[j - 1], axis=1).mean()
    uvs = []
    for (j, i) in fij:
        uvs.append([
            (um[i] * uvscale, dv[j] * uvscale),
            (um[i + 1] * uvscale, dv[j] * uvscale),
            (um[i + 1] * uvscale, dv[j + 1] * uvscale),
            (um[i] * uvscale, dv[j + 1] * uvscale),
        ])
    if flip:
        faces = [list(reversed(f)) for f in faces]
        uvs = [list(reversed(u)) for u in uvs]

    verts = [tuple(x) for x in P.reshape(-1, 3)]
    weights = [W[j][i] for j in range(nj) for i in range(ni)]
    n0 = len(verts)

    if thick > 0:
        N = np.zeros_like(P)
        for j in range(nj):
            for i in range(ni):
                a = P[j, (i + 1) % ni if closed else min(i + 1, ni - 1)] - P[j, (i - 1) % ni if closed else max(i - 1, 0)]
                b = P[min(j + 1, nj - 1), i] - P[max(j - 1, 0), i]
                N[j, i] = nrm(np.cross(a, b))
        f0 = faces[0]
        a, b, c, d = [np.array(verts[k]) for k in f0]
        fn = np.cross(c - a, d - b)
        j0, i0 = fij[0]
        if np.dot(fn, N[j0, i0]) < 0:
            N = -N
        inner = P - N * thick
        verts += [tuple(x) for x in inner.reshape(-1, 3)]
        weights += weights
        faces += [[n0 + k for k in reversed(f)] for f in faces]
        uvs += [list(reversed(u)) for u in uvs[:len(fij)]]

        def rim(seq):
            for (a_ij, b_ij) in zip(seq[:-1], seq[1:]):
                ia, ib = idx(*a_ij), idx(*b_ij)
                q = [ia, ib, n0 + ib, n0 + ia]
                pa, pb, pc = np.array(verts[q[0]]), np.array(verts[q[1]]), np.array(verts[q[2]])
                fn_r = np.cross(pb - pa, pc - pa)
                jn = min(max(a_ij[0] + (1 if a_ij[0] == 0 else -1 if a_ij[0] == nj - 1 else 0), 0), nj - 1)
                inn = min(max(a_ij[1] + (1 if (a_ij[1] == 0 and not closed) else -1 if (a_ij[1] == ni - 1 and not closed) else 0), 0), ni - 1)
                toward_in = P[jn, inn % ni] - P[a_ij[0], a_ij[1] % ni]
                if np.dot(fn_r, toward_in) > 0:
                    q = list(reversed(q))
                faces.append(q)
                uvs.append([(0, 0), (0.01, 0), (0.01, 0.01), (0, 0.01)])

        last = ni if closed else ni - 1
        rim([(0, i) for i in range(last + 1)])
        rim([(nj - 1, i) for i in range(last + 1)])
        if not closed:
            rim([(j, 0) for j in range(nj)])
            rim([(j, ni - 1) for j in range(nj)])

    for end, j in ((0, 0), (1, nj - 1)):
        if caps[end] and closed:
            mid = P[j].mean(axis=0)
            verts.append(tuple(mid))
            weights.append(W[j][0])
            k = len(verts) - 1
            want = nrm(P[0].mean(axis=0) - P[1].mean(axis=0)) if j == 0 else nrm(P[-1].mean(axis=0) - P[-2].mean(axis=0))
            for i in range(ni):
                tri = [idx(j, i), idx(j, i + 1), k]
                a, b, c = [np.array(verts[q]) for q in tri]
                if np.dot(np.cross(b - a, c - a), want) < 0:
                    tri = list(reversed(tri))
                faces.append(tri)
                uvs.append([(0, 0), (0.01, 0), (0.005, 0.01)])

    if tone is not None:
        flat = [float(x) for x in np.asarray(tone, float).reshape(-1)]
        of = lambda k: flat[k] if k < n0 else flat[k - n0] if k < 2 * n0 and thick > 0 else 0.5
        uvs = [[(of(k), 0.5) for k in f] for f in faces]

    p.add(verts, faces, uvs, weights, mirror=mirror)


def sup(a, e):
    c, s = math.cos(a), math.sin(a)
    return math.copysign(abs(c) ** (2 / e), c), math.copysign(abs(s) ** (2 / e), s)


def nring(n):
    return max(6, int(round(n * DENS / 2)) * 2)


def add_disc(p, center, axis, radius, thick, weight, n=14, mirror=False):
    """Watertight cylindrical button/disc."""
    ax = nrm(axis)
    ref = np.array([0, 0, 1.0]) if abs(ax[2]) < 0.9 else np.array([1.0, 0, 0])
    u = nrm(np.cross(ax, ref))
    v = nrm(np.cross(ax, u))
    ni = nring(n)
    P, W, C_list = [], [], []
    for t in (-thick / 2, thick / 2):
        row_p, row_w = [], []
        c = np.asarray(center, float) + ax * t
        C_list.append(c)
        for i in range(ni):
            ang = 2 * math.pi * i / ni
            row_p.append(c + radius * (math.cos(ang) * u + math.sin(ang) * v))
            row_w.append(weight)
        P.append(row_p)
        W.append(row_w)
    grid(p, P, W, closed=True, centre=C_list, caps=(True, True), mirror=mirror)


def add_box(p, center, size, weight, axes=None, mirror=False):
    """Watertight oriented box built as a 4-sided closed capped grid."""
    cx, cy, cz = center
    sx, sy, sz = size
    if axes is None:
        ux, uy, uz = np.array([1.0, 0, 0]), np.array([0, 1.0, 0]), np.array([0, 0, 1.0])
    else:
        ux, uy, uz = [nrm(a) for a in axes]
    c0 = np.array([cx, cy, cz], float)
    corners = [(-sx / 2, -sy / 2), (sx / 2, -sy / 2), (sx / 2, sy / 2), (-sx / 2, sy / 2)]
    P, W, C_list = [], [], []
    for dz in (-sz / 2, sz / 2):
        c = c0 + uz * dz
        C_list.append(c)
        P.append([c + ux * x + uy * y for x, y in corners])
        W.append([weight] * 4)
    grid(p, P, W, closed=True, centre=C_list, caps=(True, True), mirror=mirror)


# ---------------------------------------------------------------- trunk & weights
TOR = curve(B['trunk']['profile'])
TB = B['trunk']['bones']
ARM = B['arm']
S_L = np.array(ARM['shoulder']) + [0, 0, DZ]
E_L = S_L + ARM['upperM'] * nrm(ARM['upperDir'])
W_L = E_L + ARM['foreM'] * nrm(ARM['foreDir'])
FD = nrm(ARM['foreDir'])


def trunk_w(z_stand):
    b = TB['blendM']
    cuts = [TB['hipsBelow'], TB['spine_1Below'], TB['spine_2Below']]
    names = ['hips', 'spine_1', 'spine_2', 'chest']
    for i, c in enumerate(cuts):
        if z_stand < c - b:
            return {names[i]: 1.0}
        if z_stand < c + b:
            t = smooth((z_stand - (c - b)) / (2 * b))
            return {names[i]: 1.0 - t, names[i + 1]: t}
    return {'chest': 1.0}


def trunk_pt(a, z, off=0.0):
    rx, ryf, ryb, cy, e = TOR(z)
    cs, sn = sup(a, e)
    ry = ryf if sn < 0 else ryb
    if off < -0.001:
        p0 = np.array([rx * cs, cy + ry * sn, z + DZ])
        d = min(np.linalg.norm(p0 - S_L), np.linalg.norm(p0 - S_L * [-1, 1, 1]))
        off -= TB['underSleeveDeeperM'] * smooth(1 - d / TB['underSleeveWithinM'])
    return np.array([(rx + off) * cs, cy + (ry + off) * sn, z + DZ])


def trunk_normal(a, z):
    p0 = trunk_pt(a, z)
    p1 = trunk_pt(a + 0.02, z)
    p2 = trunk_pt(a, min(z + 0.01, 1.355))
    n = nrm(np.cross(p1 - p0, p2 - p0))
    rx, ryf, ryb, cy, e = TOR(z)
    if np.dot(n, p0 - np.array([0, cy, z + DZ])) < 0:
        n = -n
    return n


def a_for_x_front(z, x_target, off=0.0):
    """Find front-half angle a in (-pi/2, 0) where trunk_pt(a, z, off)[0] == x_target."""
    lo, hi = -math.pi / 2, 0.0
    for _ in range(24):
        mid = (lo + hi) / 2
        if trunk_pt(mid, z, off)[0] < x_target:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


# ---------------------------------------------------------------- build trunk clothes
def build_trunk_clothes():
    J = B['jacket']
    T = B['turtleneck']
    BLT = B['belt']
    LAY = B['trunk']['layers']

    # 1. Ribbed camel turtleneck sweater (closed tube from belt tuck up to collar base)
    tn = part('vince_turtleneck')
    # THE ROUGH TIER'S KNIT (B1351 (5)). The rough body wears no picture (its second mesh is painted on its
    # corners), so its ribs are columns of corners, one light and one dark for each rib, where the seat sees
    # the sweater: the strip between the jacket's fronts and the roll-neck's front and right side. Elsewhere
    # (under the jacket, and the roll-neck's far side) the columns are few and of the paint's own tone. The
    # film tier is built as before.
    RR = T.get('roughRibs') if LEVEL == 'rough' else None
    nj_t = RR['trunkRows'] if RR else max(12, int(round(22 * DENS)))
    ni_t = max(36, int(round(88 * DENS)))
    zs = np.linspace(T['hemZ'], T['topZ'], nj_t)
    P, W, C_list, TONE = [], [], [], []
    for z in zs:
        rx, ryf, ryb, cy, e = TOR(z)
        C_list.append(np.array([0.0, cy, z + DZ]))
        row_p, row_w, row_t = [], [], []
        if RR:
            off = LAY['turtleneck'][0] + T['ribDepthM']
            half = RR['trunkPitchM'] / 2
            n_half = int(round(RR['trunkHalfM'] / half))
            dense = []
            for k in range(-n_half, n_half + 1):
                a_k = a_for_x_front(z, abs(k) * half, off)
                dense.append((2 * math.pi + a_k if k >= 0 else math.pi - a_k, 1.0 if k % 2 == 0 else 0.0))
            a_from, a_to = dense[-1][0] - 2 * math.pi, dense[0][0]
            cols = [(a_from + (a_to - a_from) * t, 0.5) for t in RR['trunkSparseAt']] + dense
            for a, t in cols:
                row_p.append(trunk_pt(a, z, off))
                row_w.append(trunk_w(z))
                row_t.append(t)
        else:
            for i in range(ni_t):
                a = 2 * math.pi * i / ni_t
                rib = T['ribDepthM'] * math.cos(T['ribCount'] * a)
                row_p.append(trunk_pt(a, z, LAY['turtleneck'][0] + rib))
                row_w.append(trunk_w(z))
        P.append(row_p)
        W.append(row_w)
        TONE.append(row_t)
    grid(tn, P, W, closed=True, centre=C_list, caps=(True, True), tone=TONE if RR else None)

    # Rolled turtleneck collar hugging neck
    nj_c = RR['collarRows'] if RR else max(8, int(round(14 * DENS)))
    ni_c = nring(36)
    if RR:
        # From collarLeftDeg to his left of straight ahead, round his right side (the seat's side): a light column at each rib's
        # crest and a dark one between; the rest of the ring in collarSparse columns of the paint's own tone.
        step = 2 * math.pi / RR['collarPerRing']
        a_hi = -math.pi / 2 + math.radians(RR['collarLeftDeg']) + 2 * math.pi
        dense_c = [(a_hi - RR['collarRibs'] * step + k * step / 2, 1.0 if k % 2 == 0 else 0.0) for k in range(2 * RR['collarRibs'] + 1)]
        gap = dense_c[0][0] + 2 * math.pi - a_hi
        cols_c = dense_c + [(a_hi + gap * (k + 1) / (RR['collarSparse'] + 1), 0.5) for k in range(RR['collarSparse'])]
    else:
        cols_c = [(2 * math.pi * i / ni_c, None) for i in range(ni_c)]
    P, W, C_list, TONE = [], [], [], []
    z0_c, z1_c = T['collarBaseZ'], T['collarTopZ']
    for j in range(nj_c):
        u = j / (nj_c - 1)
        z = z0_c + (z1_c - z0_c) * u
        # soft rolled lip bulge near top
        bulge = T['collarFoldM'] * math.sin(math.pi * u) ** 0.7
        taper = 1.0 - 0.10 * u
        rx_c = T['collarRx'] * taper + bulge
        ry_c = T['collarRy'] * taper + bulge
        cy_c = NECK_C + (1.0 - u) * 0.008
        C_list.append(np.array([0.0, cy_c, z + DZ]))
        # The collar's upper rows follow the head (B1356 (4)(i)): the head file's cut edge stands up to 100 mm
        # before the head bone and swings with it, so a top bound to the neck alone (0.4 of the game's turn) is
        # left behind by it. The share of the head grows from collarHeadFromU to the top.
        s_u = smooth(u)
        h_u = T.get('collarHeadShare', 0.0) * smooth((u - T.get('collarHeadFromU', 0.0)) / (1.0 - T.get('collarHeadFromU', 0.0)))
        w = {'chest': 1.0 - s_u, 'neck': s_u * (1.0 - h_u), 'head': s_u * h_u}
        w = {k: v for k, v in w.items() if v > 1e-6}
        # The front wall brought out to the head file's cut edge, and its top let down under the jaw's shelf:
        # how far forward of the top ring's middle a point stands (0 at the sides, 1 at the front), full from
        # collarFrontPlateau of the way; nothing at the collar's base.
        out_u = T.get('collarFrontOutM', 0.0) * smooth(u / T.get('collarFrontOverU', 0.7))
        drop_u = T.get('collarFrontDropM', 0.0) * s_u
        half_c = T['collarRy'] * 0.9 + T['ribDepthM'] * 0.8
        row_p, row_w = [], []
        for a, t in cols_c:
            rib = T['ribDepthM'] * 0.8 * (1.0 if RR else math.cos(T['ribCount'] * a))
            pt = np.array([(rx_c + rib) * math.cos(a), cy_c + (ry_c + rib) * math.sin(a), z + DZ])
            fwd = (NECK_C - pt[1]) / half_c
            if fwd > 0.0:
                f = smooth(min(1.0, fwd) / T.get('collarFrontPlateau', 0.45))
                pt[1] -= out_u * f
                pt[2] -= drop_u * f
            row_p.append(pt)
            row_w.append(w)
        P.append(row_p)
        W.append(row_w)
        TONE.append([t for _, t in cols_c])
    grid(tn, P, W, closed=True, centre=C_list, caps=(True, True), tone=TONE if RR else None)

    # 2. Black leather belt + brushed steel rectangular buckle
    blt = part('vince_belt')
    nj_b = 4
    ni_b = nring(40)
    P, W, C_list = [], [], []
    for j in range(nj_b):
        z = BLT['zCenter'] + (j / (nj_b - 1) - 0.5) * BLT['heightM']
        rx, ryf, ryb, cy, e = TOR(z)
        C_list.append(np.array([0.0, cy, z + DZ]))
        row_p, row_w = [], []
        for i in range(ni_b):
            a = 2 * math.pi * i / ni_b
            row_p.append(trunk_pt(a, z, LAY['turtleneck'][0] + BLT['thickM']))
            row_w.append(trunk_w(z))
        P.append(row_p)
        W.append(row_w)
    grid(blt, P, W, closed=True, centre=C_list, caps=(True, True))

    bkl = part('vince_buckle')
    front_pt = trunk_pt(-math.pi / 2, BLT['zCenter'], LAY['turtleneck'][0] + BLT['thickM'] + 0.004)
    bw, bh, bt = BLT['buckleW'], BLT['buckleH'], BLT['buckleThickM']
    bar = 0.0065
    w_blt = trunk_w(BLT['zCenter'])
    # Rectangular buckle frame (top, bottom, left, right bars + tongue)
    add_box(bkl, front_pt + [0, 0, bh / 2 - bar / 2], (bw, bt, bar), w_blt)
    add_box(bkl, front_pt + [0, 0, -bh / 2 + bar / 2], (bw, bt, bar), w_blt)
    add_box(bkl, front_pt + [-bw / 2 + bar / 2, 0, 0], (bar, bt, bh - 2 * bar), w_blt)
    add_box(bkl, front_pt + [bw / 2 - bar / 2, 0, 0], (bar, bt, bh - 2 * bar), w_blt)
    add_box(bkl, front_pt + [-0.006, -0.001, 0], (bw * 0.45, bt * 0.7, 0.0045), w_blt)

    # 3. Open black leather sport coat / blazer (built as left half, mirrored to right)
    jk = part('vince_jacket')
    nj_j = max(14, int(round(24 * DENS)))
    ni_j = nring(26)
    zs_j = np.linspace(J['hemZ'], J['topZ'], nj_j)
    P, W = [], []
    for z in zs_j:
        # Open front edge X
        if z >= J['openNarrowsFromZ']:
            u = smooth((z - J['openNarrowsFromZ']) / max(1e-4, J['topZ'] - J['openNarrowsFromZ']))
            x_open = J['openHalfM'] * (1 - u) + J['openHalfTopM'] * u
        else:
            x_open = J['openHalfM']
        if z < J['cutawayFromZ']:
            u = smooth((J['cutawayFromZ'] - z) / max(1e-4, J['cutawayFromZ'] - J['hemZ']))
            x_open += J['cutawayM'] * u
        a0 = a_for_x_front(z, x_open, LAY['jacket'][0])
        a1 = math.pi / 2  # center back
        angs = np.linspace(a0, a1, ni_j)
        row_p, row_w = [], []
        for a in angs:
            # Sculpted organic leather drape creases along torso sides, waist, and back
            z_norm = (z - J['hemZ']) / max(1e-4, J['topZ'] - J['hemZ'])
            waist_bell = math.exp(-((z_norm - 0.38) / 0.28) ** 2)
            fold = (
                0.0036 * waist_bell * math.sin(6.0 * a + 4.5 * z_norm)
                + 0.0022 * math.sin(13.0 * z_norm - 2.0 * a) * (0.35 + 0.65 * math.sin(math.pi * z_norm))
            )
            p_pt = trunk_pt(a, z, LAY['jacket'][0] + max(-0.0015, fold))
            # Subtle center-back seam indent (never pokes into inner turtleneck)
            if abs(a - math.pi / 2) < 0.05:
                p_pt = p_pt - np.array([0, 0.0010, 0])
            row_p.append(p_pt)
            row_w.append(trunk_w(z))
        P.append(row_p)
        W.append(row_w)
    grid(jk, P, W, closed=False, thick=LAY['jacket'][1], out=(0.5, 0.0, 0.0), mirror=True)

    # Notched lapels (left half, mirrored)
    LP = J['lapel']
    nj_l = max(10, int(round(16 * DENS)))
    ni_l = 5
    P, W = [], []
    for j in range(nj_l):
        u = j / (nj_l - 1)
        z = LP['breakZ'] + (LP['topZ'] - LP['breakZ']) * u
        if z >= J['openNarrowsFromZ']:
            un = smooth((z - J['openNarrowsFromZ']) / max(1e-4, J['topZ'] - J['openNarrowsFromZ']))
            x_in = J['openHalfM'] * (1 - un) + J['openHalfTopM'] * un
        else:
            x_in = J['openHalfM']
        # Lapel width with crisp notch near top
        w_lap = LP['widthM'] * math.sin(min(1.0, u / 0.72) * math.pi / 2)
        if LP['notchAt'][0] <= u <= LP['notchAt'][1]:
            nu = (u - LP['notchAt'][0]) / (LP['notchAt'][1] - LP['notchAt'][0])
            w_lap -= (LP['widthM'] - LP['notchWidthM']) * math.sin(nu * math.pi)
        elif u > LP['notchAt'][1]:
            tu = (u - LP['notchAt'][1]) / (1.0 - LP['notchAt'][1])
            w_lap = LP['widthM'] * (1 - tu) + LP['collarEndWidthM'] * tu
        row_p, row_w = [], []
        for i in range(ni_l):
            v = i / (ni_l - 1)
            x = x_in + w_lap * v
            a = a_for_x_front(z, x, LAY['jacket'][0])
            lift = LP['liftM'] * (0.35 + 0.65 * math.sin(v * math.pi * 0.85))
            pt = trunk_pt(a, z, LAY['jacket'][0] + lift)
            row_p.append(pt)
            row_w.append(trunk_w(z))
        P.append(row_p)
        W.append(row_w)
    grid(jk, P, W, closed=False, thick=0.0070, out=(0.0, -1.0, 0.0), mirror=True)

    # Standing leather blazer back collar
    CL = J['collar']
    nj_cl = 6
    ni_cl = nring(16)
    P, W = [], []
    a_start = a_for_x_front(CL['fromZ'], CL['frontX'], LAY['jacket'][0])
    for j in range(nj_cl):
        u = j / (nj_cl - 1)
        z = CL['fromZ'] + (CL['toZ'] - CL['fromZ']) * u
        row_p, row_w = [], []
        for i in range(ni_cl):
            v = i / (ni_cl - 1)
            a = a_start + (math.pi / 2 - a_start) * v
            lift = CL['liftM'] * (0.45 + 0.55 * u)
            row_p.append(trunk_pt(a, z, LAY['jacket'][0] + lift))
            row_w.append({'chest': 1.0 - 0.5 * u, 'neck': 0.5 * u})
        P.append(row_p)
        W.append(row_w)
    grid(jk, P, W, closed=False, thick=0.0075, out=(0.0, 1.0, 0.0), mirror=True)

    # Two hip pocket flaps (mirrored)
    FL = J['flap']
    P, W = [], []
    for z in np.linspace(FL['z'][0], FL['z'][1], 4):
        row_p, row_w = [], []
        for x in np.linspace(FL['x'][0], FL['x'][1], 6):
            a = a_for_x_front(z, x, LAY['jacket'][0])
            row_p.append(trunk_pt(a, z, LAY['jacket'][0] + FL['liftM']))
            row_w.append(trunk_w(z))
        P.append(row_p)
        W.append(row_w)
    grid(jk, P, W, closed=False, thick=FL['thickM'], out=(0.0, -1.0, 0.0), mirror=True)

    # Left chest welt pocket (not mirrored — left chest only, matching P2!)
    CP = J['chestPocket']
    P, W = [], []
    for z in np.linspace(CP['z'][0], CP['z'][1], 3):
        row_p, row_w = [], []
        for x in np.linspace(CP['x'][0], CP['x'][1], 6):
            a = a_for_x_front(z, x, LAY['jacket'][0])
            row_p.append(trunk_pt(a, z, LAY['jacket'][0] + 0.0060))
            row_w.append(trunk_w(z))
        P.append(row_p)
        W.append(row_w)
    grid(jk, P, W, closed=False, thick=0.0050, out=(0.0, -1.0, 0.0), mirror=False)

    # Two front jacket buttons on viewer-left / Vince's right side (-X in Blender, matching P2!)
    btns = part('vince_buttons')
    for zb in J['frontButtonsZ']:
        a = a_for_x_front(zb, J['frontButtonX'], LAY['jacket'][0])
        pt = trunk_pt(a, zb, LAY['jacket'][0] + 0.0045)
        n = trunk_normal(a, zb)
        # place on Vince's right (-X)
        pt_r = np.array([-pt[0], pt[1], pt[2]])
        n_r = np.array([-n[0], n[1], n[2]])
        add_disc(btns, pt_r, n_r, 0.0095, 0.0038, trunk_w(zb), n=12, mirror=False)


# ---------------------------------------------------------------- legs, trousers & shoes
LEGJ = {}


def build_legs():
    TR = B['trousers']
    SHOE = B['shoe']
    tr = part('vince_trousers')
    sh = part('vince_shoes')

    hip = np.array([LEG['hipHalfM'], 0.0, LEG['hipZ'] + DZ])
    if POSE == 'standing':
        knee = np.array([LEG['standingKneeX'], -0.01, LEG['kneeZ']])
        ankle = np.array([LEG['standingAnkleX'], 0.0, LEG['ankleZ']])
    else:
        thigh_len = LEG['hipZ'] - LEG['kneeZ']
        shin_len = LEG['kneeZ'] - LEG['ankleZ']
        knee = np.array([LEG['seatedKneeX'], -thigh_len * 0.96, hip[2] - LEG['seatedThighDropM']])
        ankle = np.array([LEG['seatedKneeX'] + 0.01, knee[1] - LEG['seatedShinForwardM'], max(LEG['ankleZ'], knee[2] - shin_len)])

    toe_rad = math.radians(LEG['toeOutDeg'])
    fwd = np.array([math.sin(toe_rad), -math.cos(toe_rad), 0.0])
    LEGJ.update(hip=hip, knee=knee, ankle=ankle, fwd=fwd)

    # Trouser pelvis/seat block (taper bottom slightly inward so it blends smoothly into thighs)
    nj_p = max(6, int(round(10 * DENS)))
    ni_p = nring(32)
    zs_p = np.linspace(TR['crotchZ'], TR['topZ'], nj_p)
    P, W, C_list = [], [], []
    for j, z in enumerate(zs_p):
        t = j / (nj_p - 1)
        rx, ryf, ryb, cy, e = TOR(z)
        C_list.append(np.array([0.0, cy, z + DZ]))
        taper = (0.84 + 0.16 * smooth(t / 0.25)) if t < 0.25 else 1.0
        row_p, row_w = [], []
        for i in range(ni_p):
            a = 2 * math.pi * i / ni_p
            pt = trunk_pt(a, z, B['trunk']['layers']['trousers'][0])
            pt = np.array([pt[0] * taper, cy + (pt[1] - cy) * taper, pt[2]])
            row_p.append(pt)
            row_w.append({'hips': 1.0})
        P.append(row_p)
        W.append(row_w)
    grid(tr, P, W, closed=True, centre=C_list, caps=(True, True))

    # Trouser legs (left, mirrored to right)
    # Build smooth polyline from upper hip (tucked into pelvis) -> knee -> ankle hem
    hip_top = hip + np.array([0.0, 0.0, 0.065])
    hem_pt = ankle + np.array([0.0, 0.0, TR['hemAboveAnkleM']])
    nj_l = max(14, int(round(22 * DENS)))
    ni_l = nring(20)
    P, W, C_list = [], [], []
    for j in range(nj_l):
        u = j / (nj_l - 1)
        if u <= 0.52:
            t = u / 0.52
            c = hip_top * (1 - t) + knee * t
            r = (TR['thighR'] * (1.06 - 0.06 * t)) * (1 - t) + TR['kneeR'] * t
            tang = nrm(knee - hip_top)
            w = {'hips': 0.50 * (1 - smooth(t * 2.2)), 'thigh_L': 1.0 - 0.50 * (1 - smooth(t * 2.2))}
            if t > 0.72:
                bt = smooth((t - 0.72) / 0.28)
                w = {'thigh_L': 1.0 - 0.5 * bt, 'shin_L': 0.5 * bt}
        else:
            t = (u - 0.52) / 0.48
            c = knee * (1 - t) + hem_pt * t
            r = TR['kneeR'] * (1 - t) + TR['hemR'] * t
            tang = nrm(hem_pt - knee)
            if t < 0.28:
                bt = smooth(t / 0.28)
                w = {'thigh_L': 0.5 * (1 - bt), 'shin_L': 0.5 + 0.5 * bt}
            else:
                w = {'shin_L': 1.0}
        # Slight crease taper front/back
        ref = np.array([1.0, 0.0, 0.0]) if abs(tang[0]) < 0.9 else np.array([0.0, 0.0, 1.0])
        u_ax = nrm(np.cross(tang, ref))
        v_ax = nrm(np.cross(tang, u_ax))
        C_list.append(c)
        row_p, row_w = [], []
        for i in range(ni_l):
            ang = 2 * math.pi * i / ni_l
            dir_v = math.cos(ang) * u_ax + math.sin(ang) * v_ax
            # Crisp pressed front/back trouser crease + soft knee & ankle drape folds matching P2
            fb_align = abs(dir_v[1])
            press_crease = 0.0032 * (fb_align ** 5) * math.sin(math.pi * u)
            knee_bell = math.exp(-((u - 0.52) / 0.14) ** 2)
            ankle_bell = math.exp(-((u - 0.90) / 0.10) ** 2)
            leg_fold = (
                0.0024 * knee_bell * math.sin((u - 0.52) * 38.0 + 0.5 * math.cos(ang))
                + 0.0022 * ankle_bell * math.sin((u - 0.90) * 44.0)
            )
            row_p.append(c + (r + press_crease + leg_fold) * dir_v)
            row_w.append(w)
        P.append(row_p)
        W.append(row_w)
    grid(tr, P, W, closed=True, centre=C_list, caps=(True, True), mirror=True)

    # Dark socks (ankle cylinder inside trouser hem)
    P, W, C_list = [], [], []
    ni_s = nring(14)
    for z in np.linspace(ankle[2] - 0.03, ankle[2] + SHOE['sockTopZ'] - LEG['ankleZ'], 5):
        c = np.array([ankle[0], ankle[1], z])
        C_list.append(c)
        P.append([c + SHOE['sockR'] * np.array([math.cos(2 * math.pi * i / ni_s), math.sin(2 * math.pi * i / ni_s), 0]) for i in range(ni_s)])
        W.append([{'shin_L': 0.5, 'foot_L': 0.5}] * ni_s)
    grid(sh, P, W, closed=True, centre=C_list, caps=(True, True), mirror=True)

    # Black leather penny loafers (upper + stacked sole/heel + penny strap)
    right_ax = nrm(np.cross(fwd, np.array([0.0, 0.0, 1.0])))
    up_ax = np.array([0.0, 0.0, 1.0])
    sole_z = max(0.0, ankle[2] - LEG['ankleZ'])
    ni_sh = nring(18)

    # Shoe upper
    P, W, C_list = [], [], []
    for along, hw, h_up in SHOE['stations']:
        base = np.array([ankle[0], ankle[1], sole_z + SHOE['soleM']]) - fwd * along
        mid = base + up_ax * (h_up * 0.45)
        C_list.append(mid)
        row_p, row_w = [], []
        for i in range(ni_sh):
            ang = 2 * math.pi * i / ni_sh
            cx = hw * math.cos(ang)
            sn = math.sin(ang)
            cz = h_up * sn if sn > 0 else 0.0
            row_p.append(base + right_ax * cx + up_ax * cz)
            row_w.append({'foot_L': 1.0})
        P.append(row_p)
        W.append(row_w)
    grid(sh, P, W, closed=True, centre=C_list, caps=(True, True), mirror=True)

    # Shoe sole + low heel
    P, W, C_list = [], [], []
    for along, hw, _ in SHOE['stations']:
        base = np.array([ankle[0], ankle[1], sole_z]) - fwd * along
        h_s = SHOE['soleM'] + (0.008 if along > 0.0 else 0.0)
        mid = base + up_ax * (h_s * 0.5)
        C_list.append(mid)
        row_p, row_w = [], []
        for i in range(ni_sh):
            ang = 2 * math.pi * i / ni_sh
            cx = (hw + SHOE['soleWiderM']) * math.cos(ang)
            cz = h_s * 0.5 * (1.0 + math.sin(ang))
            row_p.append(base + right_ax * cx + up_ax * cz)
            row_w.append({'foot_L': 1.0})
        P.append(row_p)
        W.append(row_w)
    grid(sh, P, W, closed=True, centre=C_list, caps=(True, True), mirror=True)

    # Penny-loafer strap across vamp
    strap_c = np.array([ankle[0], ankle[1], sole_z + SHOE['soleM'] + 0.056]) + fwd * 0.075
    add_box(sh, strap_c, (0.094, 0.024, 0.009), {'foot_L': 1.0}, axes=(right_ax, fwd, up_ax), mirror=True)


# ---------------------------------------------------------------- arms & hands
HANDJ = {}


def build_arms():
    jk = part('vince_jacket')
    tn = part('vince_turtleneck')
    bd = part('vince_body')
    btns = part('vince_buttons')
    HND = B['hand']
    TN = B['turtleneck']

    # Frame of arm
    u_dir = nrm(E_L - S_L)
    f_dir = nrm(W_L - E_L)
    # Palm frame: d = along fingers (downward), ts = thumb side (forward -Y!), pn = palm normal (inward -X on left hand!)
    d = f_dir
    ts_raw = np.array([0.0, -1.0, 0.0])
    ts = nrm(ts_raw - np.dot(ts_raw, d) * d)
    pn = nrm(np.cross(d, ts))
    if pn[0] > 0:
        pn = -pn

    HANDJ.update(d=d, ts=ts, pn=pn, fingers={})

    # 1. Continuous skinned leather blazer sleeve (NO segmented shoulder/elbow gaps; sculpted leather folds)
    nj_sl = max(24, int(round(40 * DENS)))
    ni_sl = nring(26)
    sl_end = W_L - f_dir * ARM['sleeveEndsBeforeWristM']
    # Tuck sleeve root smoothly deep inside the blazer shoulder so shoulder->sleeve slopes seamlessly
    sl_root = S_L + np.array([-0.076, 0.0, -0.004])
    sl_sh = S_L + np.array([-0.004, 0.0, -0.006])
    r0, r1, r2 = ARM['sleeveR']

    # Build smooth continuous centerline from sl_root -> sl_sh -> E_L -> sl_end
    centers = []
    for j in range(nj_sl):
        u = j / (nj_sl - 1)
        if u <= 0.18:
            t = u / 0.18
            # Quadratic Bezier curve curving smoothly out of shoulder pad into upper arm
            p0 = sl_root
            p1 = S_L + np.array([-0.014, 0.0, 0.002])
            p2 = sl_sh + u_dir * 0.042
            c = (1 - t) ** 2 * p0 + 2 * (1 - t) * t * p1 + t ** 2 * p2
        elif u <= 0.54:
            t = (u - 0.18) / 0.36
            p_start = sl_sh + u_dir * 0.042
            c = p_start * (1 - t) + E_L * t
        else:
            t = (u - 0.54) / 0.46
            c = E_L * (1 - t) + sl_end * t
        centers.append(c)

    # Smooth centerline slightly around elbow (j near 0.54) for continuous tangent & zero kink
    for _ in range(2):
        sm = [centers[0]]
        for j in range(1, nj_sl - 1):
            sm.append(0.25 * centers[j - 1] + 0.50 * centers[j] + 0.25 * centers[j + 1])
        sm.append(centers[-1])
        centers = sm

    # Parallel-transport frame along the continuous sleeve centerline so rings NEVER twist
    tangs = []
    for j in range(nj_sl):
        if j == 0:
            tg = nrm(centers[1] - centers[0])
        elif j == nj_sl - 1:
            tg = nrm(centers[-1] - centers[-2])
        else:
            tg = nrm(centers[j + 1] - centers[j - 1])
        tangs.append(tg)

    ua_cur = nrm(np.cross(tangs[0], np.array([0.0, -1.0, 0.0])))
    va_cur = nrm(np.cross(tangs[0], ua_cur))
    P, W, C_list = [], [], []
    for j in range(nj_sl):
        u = j / (nj_sl - 1)
        c = centers[j]
        tg = tangs[j]
        # Parallel-transport (ua_cur, va_cur) smoothly to tg
        ua_cur = nrm(ua_cur - np.dot(ua_cur, tg) * tg)
        va_cur = nrm(np.cross(tg, ua_cur))

        # Radius profile with slight elbow fullness so bent leather holds natural volume
        if u <= 0.54:
            t = u / 0.54
            r_base = r0 * (1 - t) + r1 * t
            # Gently taper deep inside chest so root sits neatly inside blazer
            if u < 0.08:
                r_base *= (0.82 + 0.18 * smooth(u / 0.08))
        else:
            t = (u - 0.54) / 0.46
            r_base = r1 * (1 - t) + r2 * t
        elbow_bell = math.exp(-((u - 0.54) / 0.14) ** 2)
        r_base *= (1.0 + 0.075 * elbow_bell)

        # Wide continuous weight transitions across shoulder AND elbow (NO rigid pipe segments!)
        if u < 0.28:
            st = smooth(u / 0.28)
            w = {'chest': 0.55 * (1 - st), 'shoulder_L': 0.45 * (1 - st), 'upper_arm_L': st}
        elif u < 0.36:
            w = {'upper_arm_L': 1.0}
        elif u <= 0.72:
            et = smooth((u - 0.36) / 0.36)
            w = {'upper_arm_L': 1.0 - et, 'forearm_L': et}
        else:
            w = {'forearm_L': 1.0}

        C_list.append(c)
        row_p, row_w = [], []
        for i in range(ni_sl):
            ang = 2 * math.pi * i / ni_sl
            dir_v = math.cos(ang) * ua_cur + math.sin(ang) * va_cur
            # Sculpted organic horizontal leather sleeve creases peaking around elbow & upper arm
            inner_bias = 0.60 + 0.40 * max(0.0, -dir_v[1])
            elbow_fold = 0.0062 * elbow_bell * inner_bias * math.sin((u - 0.54) * 48.0 + 0.5 * math.cos(ang))
            drape_fold = 0.0028 * math.sin(24.0 * u + 1.5 * ang) * math.sin(math.pi * u)
            rad = r_base + elbow_fold + drape_fold
            row_p.append(c + rad * dir_v)
            row_w.append(w)
        P.append(row_p)
        W.append(row_w)
    grid(jk, P, W, closed=True, centre=C_list, caps=(True, True), mirror=True)

    # 3 small cuff buttons on outer/back side of each sleeve
    out_arm = nrm(np.cross(f_dir, np.array([0.0, -1.0, 0.0])))
    if out_arm[0] < 0:
        out_arm = -out_arm
    back_arm = nrm(np.cross(out_arm, f_dir))
    if back_arm[1] < 0:
        back_arm = -back_arm
    btn_dir = nrm(out_arm * 0.55 + back_arm * 0.85)
    for k_b in range(B['jacket']['sleeveButtons']):
        c_b = sl_end - f_dir * (0.020 + k_b * 0.018) + btn_dir * (r2 + 0.002)
        add_disc(btns, c_b, btn_dir, 0.0055, 0.0028, {'forearm_L': 1.0}, n=10, mirror=True)

    # 2. Peeking tan ribbed turtleneck cuff under blazer sleeve
    cuff_start = sl_end - f_dir * 0.025
    cuff_end = sl_end + f_dir * TN['cuffShowsM']
    ni_cf = nring(18)
    P, W, C_list = [], [], []
    for j in range(5):
        t = j / 4
        c = cuff_start * (1 - t) + cuff_end * t
        C_list.append(c)
        row_p, row_w = [], []
        for i in range(ni_cf):
            ang = 2 * math.pi * i / ni_cf
            rr = TN['cuffRadiusM'] + 0.001 * math.cos(24 * ang)
            row_p.append(c + rr * (math.cos(ang) * ts + math.sin(ang) * pn))
            row_w.append({'forearm_L': 1.0})
        P.append(row_p)
        W.append(row_w)
    cuff_tone = np.full((len(P), len(P[0])), 0.5) if (LEVEL == 'rough' and TN.get('roughRibs')) else None
    grid(tn, P, W, closed=True, centre=C_list, caps=(True, True), mirror=True, tone=cuff_tone)

    # 3. Clay wrist & palm
    wb0, wb1 = ARM['wristBendFromToM']
    palm_stations = [(-0.035, HND['wristR'][0], HND['wristR'][1])] + [tuple(row) for row in HND['palm']]
    ni_pm = nring(20)
    P, W, C_list = [], [], []
    for along, rx_p, ry_p in palm_stations:
        c = W_L + d * along
        C_list.append(c)
        if along <= wb0:
            w = {'forearm_L': 1.0}
        elif along >= wb1:
            w = {'hand_L': 1.0}
        else:
            bt = smooth((along - wb0) / (wb1 - wb0))
            w = {'forearm_L': 1.0 - bt, 'hand_L': bt}
        row_p, row_w = [], []
        for i in range(ni_pm):
            ang = 2 * math.pi * i / ni_pm
            cs_a, sn_a = sup(ang, 2.3)
            row_p.append(c + ts * (rx_p * cs_a) + pn * (ry_p * sn_a))
            row_w.append(w)
        P.append(row_p)
        W.append(row_w)
    grid(bd, P, W, closed=True, centre=C_list, caps=(True, True), mirror=True)

    # 4. Four sculpted clay fingers
    palm_len = HND['palm'][-1][0]
    finger_names = ['index', 'middle', 'ring', 'little']
    ni_fg = nring(12)
    for fi, fname in enumerate(finger_names):
        lengths, fr = HND['fingers'][fname]
        across = HND['fingerAcross'][fi]
        splay = math.radians(HND['fingerSplayDeg'][fi])
        f_base = W_L + d * (palm_len - 0.008) + ts * across
        f_ax = nrm(d * math.cos(splay) + ts * math.sin(splay))
        f_side = nrm(np.cross(pn, f_ax))
        jts = [f_base]
        for L in lengths:
            jts.append(jts[-1] + f_ax * L)
        HANDJ['fingers'][fname] = jts

        # Build smooth finger tube with gentle knuckle & tip taper
        pts_u = np.linspace(-0.08, 3.0, max(10, int(round(14 * DENS))))
        P, W, C_list = [], [], []
        for u in pts_u:
            seg = min(max(int(math.floor(max(u, 0.0))), 0), 2)
            frac = max(0.0, u - seg)
            if u < 0:
                c = f_base + f_ax * (u * lengths[0])
                w = {'hand_L': 1.0}
            else:
                c = jts[seg] * (1 - frac) + jts[seg + 1] * frac
                if seg == 0 and frac < 0.2:
                    bt = smooth(frac / 0.2)
                    w = {'hand_L': 1.0 - bt, f'{fname}_1_L': bt}
                elif frac > 0.8 and seg < 2:
                    bt = smooth((frac - 0.8) / 0.2)
                    w = {f'{fname}_{seg + 1}_L': 1.0 - 0.5 * bt, f'{fname}_{seg + 2}_L': 0.5 * bt}
                elif frac < 0.2 and seg > 0:
                    bt = smooth(frac / 0.2)
                    w = {f'{fname}_{seg}_L': 0.5 * (1 - bt), f'{fname}_{seg + 1}_L': 0.5 + 0.5 * bt}
                else:
                    w = {f'{fname}_{seg + 1}_L': 1.0}
            # Taper toward tip with chunky stop-motion clay knuckle swells at joints 1 & 2
            t_all = max(0.0, u / 3.0)
            knuckle = 0.075 * (math.exp(-((u - 1.0) / 0.24) ** 2) + 0.75 * math.exp(-((u - 2.0) / 0.22) ** 2))
            rad = fr * (1.0 - 0.20 * t_all + knuckle)
            if t_all > 0.88:
                tip_t = (t_all - 0.88) / 0.12
                rad *= max(0.34, math.cos(tip_t * math.pi * 0.42))
            C_list.append(c)
            row_p, row_w = [], []
            for i in range(ni_fg):
                ang = 2 * math.pi * i / ni_fg
                row_p.append(c + rad * (math.cos(ang) * f_side + math.sin(ang) * pn))
                row_w.append(w)
            P.append(row_p)
            W.append(row_w)
        grid(bd, P, W, closed=True, centre=C_list, caps=(True, True), mirror=True)

    # 5. Sculpted clay thumb
    TH = HND['thumb']
    th_base = W_L + d * TH['at'][0] + ts * TH['at'][1] + pn * TH['at'][2]
    th_ax = nrm(d * TH['dir'][0] + ts * TH['dir'][1] + pn * TH['dir'][2])
    th_u = nrm(np.cross(th_ax, pn))
    th_v = nrm(np.cross(th_ax, th_u))
    jts = [th_base]
    for L in TH['lengths']:
        jts.append(jts[-1] + th_ax * L)
    HANDJ['fingers']['thumb'] = jts

    pts_u = np.linspace(-0.15, 3.0, max(10, int(round(14 * DENS))))
    P, W, C_list = [], [], []
    for u in pts_u:
        seg = min(max(int(math.floor(max(u, 0.0))), 0), 2)
        frac = max(0.0, u - seg)
        if u < 0:
            c = th_base + th_ax * (u * TH['lengths'][0])
            w = {'hand_L': 1.0}
        else:
            c = jts[seg] * (1 - frac) + jts[seg + 1] * frac
            if seg == 0 and frac < 0.2:
                bt = smooth(frac / 0.2)
                w = {'hand_L': 1.0 - bt, 'thumb_1_L': bt}
            else:
                w = {f'thumb_{seg + 1}_L': 1.0}
        t_all = max(0.0, u / 3.0)
        rad = TH['r'] * (1.0 - 0.22 * t_all)
        if t_all > 0.88:
            rad *= max(0.30, math.cos(((t_all - 0.88) / 0.12) * math.pi * 0.44))
        C_list.append(c)
        P.append([c + rad * (math.cos(2 * math.pi * i / ni_fg) * th_u + math.sin(2 * math.pi * i / ni_fg) * th_v) for i in range(ni_fg)])
        W.append([w] * ni_fg)
    grid(bd, P, W, closed=True, centre=C_list, caps=(True, True), mirror=True)


# ---------------------------------------------------------------- neck & stand-in head
def build_neck_and_standin_head():
    bd = part('vince_body')
    NK = B['neck']
    cut_z = EYE[2] - SH['neckCutBelowEyesM']
    z0 = cut_z - NK['plugBelowCutM']
    z1 = cut_z + 0.055  # extends smoothly inside stand-in head volume so no flat lip shows
    ni_n = nring(24)
    P, W, C_list = [], [], []
    for j in range(8):
        u = j / 7
        z = z0 + (z1 - z0) * u
        taper = 1.0 - 0.32 * smooth(u)
        rx = SH['neckRx'] * NK['plugShare'] * taper
        ry = SH['neckRy'] * NK['plugShare'] * taper
        cy = NECK_C * (1.0 - u) + EYE[1] * u
        c = np.array([0.0, cy, z])
        C_list.append(c)
        w = {'neck': 1.0 - smooth(u), 'head': smooth(u)}
        P.append([c + np.array([rx * math.cos(2 * math.pi * i / ni_n), ry * math.sin(2 * math.pi * i / ni_n), 0]) for i in range(ni_n)])
        W.append([w] * ni_n)
    grid(bd, P, W, closed=True, centre=C_list, caps=(True, True))

    # Clean clay stand-in head (smooth stylized oval/jaw puppet silhouette, NO finished face features!)
    hd = part('vince_standin_head')
    nj_h = max(16, int(round(26 * DENS)))
    ni_h = nring(28)
    z_bot = EYE[2] - SH['chinBelowEyeM']
    z_top = EYE[2] + SH['topAboveEyeM']
    P, W, C_list = [], [], []
    for j in range(nj_h):
        # Latitude from -pi/2 (chin) to +pi/2 (crown), avoid exact pole degeneracy
        v = -0.485 * math.pi + 0.97 * math.pi * (j / (nj_h - 1))
        sv = math.sin(v)
        cv = math.cos(v)
        z = EYE[2] + (SH['topAboveEyeM'] * sv if sv >= 0 else SH['chinBelowEyeM'] * sv)
        # Taper jaw narrower than cranium to match Vince's lean long head in P2
        if sv < 0:
            jaw_t = smooth(-sv)
            rx = (SH['halfWidthM'] * (1 - 0.30 * jaw_t)) * cv
            ry_f = (SH['frontDepthM'] * (1 - 0.14 * jaw_t)) * cv
            ry_b = (SH['backDepthM'] * (1 - 0.34 * jaw_t)) * cv
            cy_shift = -0.012 * jaw_t  # chin slightly forward
        else:
            rx = SH['halfWidthM'] * cv
            ry_f = SH['frontDepthM'] * cv
            ry_b = SH['backDepthM'] * cv
            cy_shift = 0.008 * sv  # cranium leans slightly back
        c = np.array([0.0, EYE[1] + cy_shift, z])
        C_list.append(c)
        row_p, row_w = [], []
        for i in range(ni_h):
            ang = 2 * math.pi * i / ni_h
            ca, sa = math.cos(ang), math.sin(ang)
            ry = ry_f if sa < 0 else ry_b
            # Very subtle clean clay nose-bridge/brow contour so facing direction reads clearly in proofs
            ridge = 0.0
            if sa < -0.7 and -0.28 < sv < 0.25:
                ridge = 0.010 * ((-sa - 0.7) / 0.3) ** 2 * math.cos(((sv + 0.02) / 0.27) * math.pi / 2) ** 2
            row_p.append(np.array([rx * ca, c[1] + (ry + ridge) * sa, z]))
            row_w.append({'head': 1.0})
        P.append(row_p)
        W.append(row_w)
    grid(hd, P, W, closed=True, centre=C_list, caps=(True, True))


# ---------------------------------------------------------------- materials & Blender objects
MATS = {}


def make_material(slot, rgb):
    if slot in MATS:
        return MATS[slot]
    m = bpy.data.materials.new(slot)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (rgb[0], rgb[1], rgb[2], 1.0)

    def add_tex_coord():
        tc = nt.nodes.new('ShaderNodeTexCoord')
        return tc

    if 'leather' in slot:
        is_jacket = 'jacket' in slot
        bsdf.inputs['Roughness'].default_value = 0.55 if is_jacket else 0.45
        if 'Specular IOR Level' in bsdf.inputs:
            bsdf.inputs['Specular IOR Level'].default_value = 0.34 if is_jacket else 0.38
        if 'Coat Weight' in bsdf.inputs:
            bsdf.inputs['Coat Weight'].default_value = 0.0
        if is_jacket:
            # Procedural satin-matte pebbled leather grain + stronger organic leather crease bump & sheen variation
            tc = add_tex_coord()
            grain = nt.nodes.new('ShaderNodeTexNoise')
            grain.inputs['Scale'].default_value = 76.0
            grain.inputs['Detail'].default_value = 6.0
            grain.inputs['Roughness'].default_value = 0.65
            nt.links.new(tc.outputs['Object'], grain.inputs['Vector'])

            crease = nt.nodes.new('ShaderNodeTexNoise')
            crease.inputs['Scale'].default_value = 12.5
            crease.inputs['Detail'].default_value = 5.5
            crease.inputs['Roughness'].default_value = 0.62
            crease.inputs['Distortion'].default_value = 0.60
            nt.links.new(tc.outputs['Object'], crease.inputs['Vector'])

            mix_h = nt.nodes.new('ShaderNodeMath')
            mix_h.operation = 'MULTIPLY_ADD'
            mix_h.inputs[1].default_value = 0.32
            nt.links.new(grain.outputs['Fac'], mix_h.inputs[0])
            nt.links.new(crease.outputs['Fac'], mix_h.inputs[2])

            bump = nt.nodes.new('ShaderNodeBump')
            bump.inputs['Strength'].default_value = 0.34
            bump.inputs['Distance'].default_value = 0.005
            nt.links.new(mix_h.outputs['Value'], bump.inputs['Height'])
            nt.links.new(bump.outputs['Normal'], bsdf.inputs['Normal'])

            r_map = nt.nodes.new('ShaderNodeMapRange')
            r_map.inputs['From Min'].default_value = 0.25
            r_map.inputs['From Max'].default_value = 0.75
            r_map.inputs['To Min'].default_value = 0.47
            r_map.inputs['To Max'].default_value = 0.64
            nt.links.new(crease.outputs['Fac'], r_map.inputs['Value'])
            nt.links.new(r_map.outputs['Result'], bsdf.inputs['Roughness'])
    elif 'knit' in slot:
        bsdf.inputs['Roughness'].default_value = 0.92
        if 'Specular IOR Level' in bsdf.inputs:
            bsdf.inputs['Specular IOR Level'].default_value = 0.14
        if 'Sheen Weight' in bsdf.inputs:
            bsdf.inputs['Sheen Weight'].default_value = 0.35
        tc = add_tex_coord()
        wave = nt.nodes.new('ShaderNodeTexWave')
        wave.wave_type = 'BANDS'
        wave.bands_direction = 'X'
        wave.inputs['Scale'].default_value = 55.0
        wave.inputs['Distortion'].default_value = 0.4
        wave.inputs['Detail'].default_value = 3.0
        nt.links.new(tc.outputs['Object'], wave.inputs['Vector'])

        wool = nt.nodes.new('ShaderNodeTexNoise')
        wool.inputs['Scale'].default_value = 110.0
        wool.inputs['Detail'].default_value = 6.0
        nt.links.new(tc.outputs['Object'], wool.inputs['Vector'])

        mix_k = nt.nodes.new('ShaderNodeMath')
        mix_k.operation = 'MULTIPLY_ADD'
        mix_k.inputs[1].default_value = 0.25
        nt.links.new(wool.outputs['Fac'], mix_k.inputs[0])
        nt.links.new(wave.outputs['Fac'], mix_k.inputs[2])

        bump = nt.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = 0.20
        bump.inputs['Distance'].default_value = 0.003
        nt.links.new(mix_k.outputs['Value'], bump.inputs['Height'])
        nt.links.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
    elif 'cloth' in slot:
        bsdf.inputs['Roughness'].default_value = 0.90
        if 'Specular IOR Level' in bsdf.inputs:
            bsdf.inputs['Specular IOR Level'].default_value = 0.14
        tc = add_tex_coord()
        twill = nt.nodes.new('ShaderNodeTexNoise')
        twill.inputs['Scale'].default_value = 90.0
        twill.inputs['Detail'].default_value = 5.0
        nt.links.new(tc.outputs['Object'], twill.inputs['Vector'])
        bump = nt.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = 0.08
        bump.inputs['Distance'].default_value = 0.002
        nt.links.new(twill.outputs['Fac'], bump.inputs['Height'])
        nt.links.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
    elif 'metal' in slot:
        bsdf.inputs['Metallic'].default_value = 0.88
        bsdf.inputs['Roughness'].default_value = 0.30
    elif 'button' in slot:
        bsdf.inputs['Roughness'].default_value = 0.45
    elif 'clay' in slot:
        bsdf.inputs['Roughness'].default_value = 0.78
        if 'Specular IOR Level' in bsdf.inputs:
            bsdf.inputs['Specular IOR Level'].default_value = 0.22
        if 'Subsurface Weight' in bsdf.inputs:
            bsdf.inputs['Subsurface Weight'].default_value = 0.06
        tc = add_tex_coord()
        clay_n = nt.nodes.new('ShaderNodeTexNoise')
        clay_n.inputs['Scale'].default_value = 48.0
        clay_n.inputs['Detail'].default_value = 4.0
        nt.links.new(tc.outputs['Object'], clay_n.inputs['Vector'])
        bump = nt.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = 0.06
        bump.inputs['Distance'].default_value = 0.002
        nt.links.new(clay_n.outputs['Fac'], bump.inputs['Height'])
        nt.links.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
    else:
        bsdf.inputs['Roughness'].default_value = 0.80
    MATS[slot] = m
    return m


def make_objects():
    objs = {}
    for name, p in PARTS.items():
        me = bpy.data.meshes.new(name)
        me.from_pydata(p.v, [], p.f)
        uv_layer = me.uv_layers.new(name='UVMap')
        for fi, poly in enumerate(me.polygons):
            poly.use_smooth = True
            fuv = p.uv[fi]
            for li, corner_uv in zip(poly.loop_indices, fuv):
                uv_layer.data[li].uv = corner_uv
        me.update()
        ob = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(ob)
        slot, _, rgb = B['names'][name]
        ob.data.materials.append(make_material(slot, rgb))
        # Assign vertex weights
        vgroups = {}
        for vi, wdict in enumerate(p.w):
            tot = sum(wdict.values())
            if tot <= 0:
                continue
            for bname, wval in wdict.items():
                if bname not in vgroups:
                    vgroups[bname] = ob.vertex_groups.new(name=bname)
                vgroups[bname].add([vi], wval / tot, 'REPLACE')
        objs[name] = ob
    return objs


# ---------------------------------------------------------------- armature (50 bones, Sal-compatible)
def make_armature(objs):
    arm = bpy.data.armatures.new('Armature')
    ao = bpy.data.objects.new('Armature', arm)
    bpy.context.scene.collection.objects.link(ao)
    bpy.context.view_layer.objects.active = ao
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm.edit_bones
    made = {}

    def bone(name, head, tail, parent=None, z_dir=(0, -1, 0)):
        b = eb.new(name)
        b.head = Vector(head)
        v_tail = Vector(tail)
        if (v_tail - b.head).length < 1e-4:
            v_tail = b.head + Vector((0, 0, 0.02))
        b.tail = v_tail
        if parent:
            b.parent = made[parent]
        b.align_roll(Vector(z_dir))
        made[name] = b
        return b

    z_hip = LEG['hipZ'] + DZ
    z_s1 = TB['hipsBelow'] + DZ
    z_s2 = TB['spine_1Below'] + DZ
    z_ch = TB['spine_2Below'] + DZ
    z_nk = B['turtleneck']['collarBaseZ'] + DZ
    z_hd = EYE[2] - 0.08

    bone('hips', (0, 0, z_hip), (0, 0, z_s1), None, (0, -1, 0))
    bone('spine_1', (0, 0, z_s1), (0, -0.005, z_s2), 'hips', (0, -1, 0))
    bone('spine_2', (0, -0.005, z_s2), (0, -0.012, z_ch), 'spine_1', (0, -1, 0))
    bone('chest', (0, -0.012, z_ch), (0, NECK_C, z_nk), 'spine_2', (0, -1, 0))
    bone('neck', (0, NECK_C, z_nk), (0, NECK_C, z_hd), 'chest', (0, -1, 0))
    bone('head', (0, NECK_C, z_hd), (0, EYE[1], EYE[2] + SH['topAboveEyeM']), 'neck', (0, -1, 0))

    front = (0, -1, 0)
    for sd, sx in (('_L', 1.0), ('_R', -1.0)):
        m = np.array([sx, 1.0, 1.0])
        sh_in = np.array([ARM['collarBoneFromX'], S_L[1], S_L[2]]) * m
        s_pt = S_L * m
        e_pt = E_L * m
        w_pt = W_L * m
        h_tip = (W_L + HANDJ['d'] * 0.11) * m
        pn_s = HANDJ['pn'] * m
        bone('shoulder' + sd, sh_in, s_pt, 'chest', front)
        bone('upper_arm' + sd, s_pt, e_pt, 'shoulder' + sd, front)
        bone('forearm' + sd, e_pt, w_pt, 'upper_arm' + sd, front)
        bone('hand' + sd, w_pt, h_tip, 'forearm' + sd, pn_s)
        for fname in B['bones']['fingers']:
            jts = HANDJ['fingers'][fname]
            for i in range(3):
                bone(f'{fname}_{i + 1}{sd}', jts[i] * m, jts[i + 1] * m, ('hand' + sd) if i == 0 else f'{fname}_{i}{sd}', pn_s)
        bone('thigh' + sd, LEGJ['hip'] * m, LEGJ['knee'] * m, 'hips', front)
        bone('shin' + sd, LEGJ['knee'] * m, LEGJ['ankle'] * m, 'thigh' + sd, front)
        bone('foot' + sd, LEGJ['ankle'] * m, (LEGJ['ankle'] + LEGJ['fwd'] * 0.18 - [0, 0, 0.03]) * m, 'shin' + sd, (0, 0, 1))

    names = list(made.keys())
    bpy.ops.object.mode_set(mode='OBJECT')

    for ob in objs.values():
        ob.parent = ao
        md = ob.modifiers.new('skeleton', 'ARMATURE')
        md.object = ao
        md.use_deform_preserve_volume = True

    # Head mount socket (midway between the eyes, parented to head bone)
    hm = bpy.data.objects.new(B['headMount']['node'], None)
    bpy.context.scene.collection.objects.link(hm)
    hm.parent = ao
    hm.parent_type = 'BONE'
    hm.parent_bone = B['headMount']['bone']
    bpy.context.view_layer.update()
    hm.matrix_world = Matrix.Translation(Vector(EYE))

    for sd, sx in (('_L', 1.0), ('_R', -1.0)):
        e = bpy.data.objects.new('vince_hold' + sd, None)
        bpy.context.scene.collection.objects.link(e)
        e.parent = ao
        e.parent_type = 'BONE'
        e.parent_bone = 'hand' + sd
        bpy.context.view_layer.update()
        m = np.array([sx, 1.0, 1.0])
        e.matrix_world = Matrix.Translation(Vector((W_L + HANDJ['d'] * 0.068 + HANDJ['pn'] * 0.028) * m))

    return ao, names, hm


# ---------------------------------------------------------------- Cycles stills
def aim(ob, target):
    d = Vector(target) - ob.location
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def setup_render():
    S = B['stills']
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = int(OPT.get('samples', S['samples']))
    sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = S['sizePx']
    sc.render.image_settings.file_format = 'PNG'
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w')
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.78, 0.79, 0.80, 1.0)
    w.node_tree.nodes['Background'].inputs[1].default_value = S['world']
    sc.world = w
    L = bpy.data.lights.new('key', 'AREA')
    L.energy, L.size = S['key']['watts'], S['key']['sizeM']
    lo = bpy.data.objects.new('key', L)
    sc.collection.objects.link(lo)
    lo.location = S['key']['at']
    aim(lo, (0, 0, 0.95))
    # Subtle rim/fill light so black leather blazer contours read cleanly
    L2 = bpy.data.lights.new('rim', 'AREA')
    L2.energy, L2.size = 110.0, 1.8
    lo2 = bpy.data.objects.new('rim', L2)
    sc.collection.objects.link(lo2)
    lo2.location = (2.1, 1.8, 2.2)
    aim(lo2, (0, 0, 1.0))


def shot(path, at, target, ortho=None, fov=None, size=None):
    sc = bpy.context.scene
    cam = bpy.data.cameras.new('c')
    co = bpy.data.objects.new('c', cam)
    sc.collection.objects.link(co)
    co.location = at
    aim(co, target)
    if ortho:
        cam.type = 'ORTHO'
        cam.ortho_scale = ortho
    else:
        cam.sensor_fit = 'HORIZONTAL'
        cam.angle = math.radians(fov)
    cam.clip_start, cam.clip_end = 0.05, 50.0
    sc.camera = co
    if size:
        sc.render.resolution_x, sc.render.resolution_y = size
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(co)


def table_standin():
    """Stand-in poker table & chair for seated stills only (never exported)."""
    y0 = -0.859
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=TABLE_R, depth=0.09, location=(0, y0, TABLE_Z + B['sources']['railRiseM'] - 0.045))
    t = bpy.context.object
    t.name = 'standin_table'
    t.data.materials.append(make_material('standin_table', (0.12, 0.30, 0.16)))
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.04, SEAT_Z / 2))
    s = bpy.context.object
    s.name = 'standin_seat'
    s.scale = (0.44, 0.42, SEAT_Z)
    s.data.materials.append(make_material('standin_seat', (0.28, 0.19, 0.12)))
    return [t, s]


def cards_standin():
    bpy.context.view_layer.update()
    h = [o for o in bpy.data.objects if o.name == 'vince_hold_L'][0].matrix_world.translation
    S = B['stills']['cards']
    out = []
    m = make_material('standin_card', tuple(S['colour']))
    for i, deg in enumerate(S['fanDeg']):
        a = math.radians(deg)
        piv = Vector((h.x + S['pivot'][0], h.y + S['pivot'][1] - 0.002 * i, h.z + S['pivot'][2]))
        c = piv + Vector((math.sin(a), 0, math.cos(a))) * (S['sizeM'][1] / 2)
        bpy.ops.mesh.primitive_cube_add(size=1, location=c, rotation=(0, a, 0))
        o = bpy.context.object
        o.name = f'standin_card_{i}'
        o.scale = (S['sizeM'][0], 0.0012, S['sizeM'][1])
        o.data.materials.append(m)
        out.append(o)
    return out


# ---------------------------------------------------------------- run
build_trunk_clothes()
build_legs()
build_arms()
build_neck_and_standin_head()
OBJS = make_objects()

REC['parts'] = {}
for name, ob in OBJS.items():
    me = ob.data
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    co = np.array([v.co for v in me.vertices])
    REC['parts'][name] = {
        'slot': B['names'][name][0],
        'points': len(me.vertices),
        'triangles': tris,
        'min': [round(float(x), 4) for x in co.min(0)],
        'max': [round(float(x), 4) for x in co.max(0)],
    }

allco = np.vstack([np.array([v.co for v in o.data.vertices]) for o in OBJS.values()])
fan_room = B['sources']['fanTasselRoom']
fan_foot = B['sources']['fanTasselFootM']
vince_seat = B['sources']['seatPlaceRoom']
horiz_dist = math.hypot(vince_seat[0] - fan_room[0], vince_seat[1] - fan_room[2])
seated_top_z = float(EYE_STANDING_Z + SH['topAboveEyeM'] + ((SEAT_Z + B['hipAboveSeatM']) - LEG['hipZ']))

REC['sizes'] = {
    'standingM': round(H, 4),
    'eyeZ': round(float(EYE[2]), 4),
    'headTopZ': round(float(EYE[2] + SH['topAboveEyeM']), 4),
    'trunkMoveSeatedM': round(DZ, 4),
    'bodyLowestZ': round(float(allco[:, 2].min()), 4),
    'bodyHighestZ': round(float(allco[:, 2].max()), 4),
    'acrossShouldersM': round(float(np.ptp(np.array([v.co for v in OBJS['vince_jacket'].data.vertices])[:, 0])), 4),
    'acrossHandsM': round(float(np.ptp(np.array([v.co for v in OBJS['vince_body'].data.vertices])[:, 0])), 4),
    'trunkDepthM': round(float(np.ptp(np.array([v.co for v in OBJS['vince_jacket'].data.vertices])[:, 1])), 4),
    'handLengthM': round(float(np.linalg.norm(HANDJ['fingers']['middle'][3] - W_L)), 4),
    'neckMiddleY': round(float(NECK_C), 4),
}
REC['clearancesM186'] = {
    'fanTasselRoom': fan_room,
    'fanTasselFootM': fan_foot,
    'vinceSeatRoom': [vince_seat[0], 0.0, vince_seat[1]],
    'horizontalDistanceSeatToTasselM': round(horiz_dist, 4),
    'vinceSeatedCrownM': round(seated_top_z, 4),
    'seatedVerticalClearanceBelowTasselFootM': round(fan_foot - seated_top_z, 4),
    'vinceStandingCrownM': round(H, 4),
    'standingVerticalDeltaVsTasselFootM': round(fan_foot - H, 4),
    'note': 'At Vince seat [-0.859, 0.0] he is 0.9021 m horizontally clear of the fan tassel [-0.797, -0.900]; seated crown 1.525 m is also 0.1995 m below tassel foot 1.7245 m. Standing directly beneath the tassel, 1.80 m crown exceeds 1.7245 m by 0.0755 m (per M186).'
}
REC['totals'] = {
    'points': int(sum(p['points'] for p in REC['parts'].values())),
    'triangles': int(sum(p['triangles'] for p in REC['parts'].values())),
    'meshes': len(OBJS),
    'materialSlots': len(set(p['slot'] for p in REC['parts'].values())),
}

os.makedirs(OUT, exist_ok=True)
tag = f'{POSE}.{LEVEL}'

ARMO = None
if POSE == 'seated':
    ARMO, BONES, MOUNT = make_armature(OBJS)
    REC['bones'] = {'count': len(BONES), 'names': BONES}
    REC['headMount'] = {'node': MOUNT.name, 'bone': B['headMount']['bone'], 'at': [round(float(x), 4) for x in EYE]}
    if OPT.get('actions'):
        import actions as vince_actions
        vince_actions.run(globals())

if OPT.get('export') and POSE == 'seated':
    for o in bpy.data.objects:
        o.select_set(o in OBJS.values() or o is ARMO or o.parent is ARMO)
    glb = os.path.join(OUT, f'vince-body.{LEVEL}.glb')
    bpy.ops.export_scene.gltf(
        filepath=glb,
        export_format='GLB',
        use_selection=True,
        export_apply=False,
        export_yup=True,
        export_skins=True,
        export_morph=False,
        export_extras=True,
        export_animations=False,
    )
    REC['export'] = {'file': glb, 'bytes': os.path.getsize(glb)}
    if OPT.get('actions'):
        import actions as vince_actions
        vince_actions.after_export(globals(), glb)

if OPT.get('stills'):
    setup_render()
    stills_dir = os.path.join(OUT, 'stills')
    os.makedirs(stills_dir, exist_ok=True)
    if POSE == 'standing':
        ortho = B['stills']['orthoM']
        zmid = H * 0.50
        shot(os.path.join(stills_dir, f'standing.front.{LEVEL}.png'), (0, -3.5, zmid), (0, 0, zmid), ortho=ortho)
        shot(os.path.join(stills_dir, f'standing.side.{LEVEL}.png'), (-3.5, 0, zmid), (0, 0, zmid), ortho=ortho)
        shot(os.path.join(stills_dir, f'standing.back.{LEVEL}.png'), (0, 3.5, zmid), (0, 0, zmid), ortho=ortho)
    else:
        if OPT.get('actions'):
            import actions as vince_actions
            vince_actions.pose_home(globals())
        tbl = table_standin()
        cds = cards_standin()
        # Seated views: front-across-table, 3/4 player view (V1/V3 angle), and side
        shot(os.path.join(stills_dir, f'seated.front.{LEVEL}.png'), (0.0, -2.15, 1.24), (0.0, -0.05, 1.02), fov=36, size=(720, 720))
        shot(os.path.join(stills_dir, f'seated.v3.{LEVEL}.png'), (-0.90, -1.75, 1.22), (0.0, -0.10, 1.02), fov=38, size=(720, 720))
        shot(os.path.join(stills_dir, f'seated.v1.{LEVEL}.png'), (-0.86, -1.75, 1.20), (-0.08, -0.05, 1.05), fov=42, size=(720, 720))
        if OPT.get('strips') and OPT.get('actions'):
            for c_o in cds:
                c_o.hide_render = True
            import actions as vince_actions
            vince_actions.stills(globals(), shot, os.path.join(OUT, 'strips'))

REC['seconds'] = round(time.time() - T0, 2)
rec_path = os.path.join(OUT, f'record.{tag}.json')
with open(rec_path, 'w') as f:
    json.dump(REC, f, indent=2)
print(f"RECORD {tag}: {REC['totals']['triangles']} tris, {REC['totals']['meshes']} meshes, {REC['seconds']}s -> {rec_path}")

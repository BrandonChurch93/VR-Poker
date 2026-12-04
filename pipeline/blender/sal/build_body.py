# Sal from the neck down, built from the numbers of body.json. Run by Blender with no window:
#
#   .tools/blender/blender --background --factory-startup --python pipeline/blender/sal/build_body.py -- \
#       config/showcase.json pipeline/blender/sal/body.json out/work/sal --pose=seated --level=film --export --stills
#
#   --pose=standing   the same numbers built standing with his arms hanging (for the sheet beside P1 and L);
#                     no skeleton, nothing exported
#   --pose=seated     the exported rest pose: seated, arms hanging; with the skeleton and the skin weights
#   --level=film|rough   how many points (body.json density)
#   --actions=<actions.json>   key the actions (actions.py), run the checks, export them with the body
#   --stills[=names]  draw stills with Cycles on the processor
#
# How a piece is made: rings of points along a line (a trunk, a limb, a finger), or a patch laid on the
# trunk's surface and given thickness. Each garment is its own mesh. Every point gets its bone weights
# from where it is, by the same rule for every layer, so the layers of one limb move as one.
import bpy, json, math, os, sys, time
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
HIP_TRY = OPT.get('hipAboveSeat')          # a trial seat number for the V1 measure: stills only, under their own name
if HIP_TRY:
    B['hipAboveSeatM'] = float(HIP_TRY)
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
DENS = B['density'][LEVEL]
T0 = time.time()
REC = {'man': 'Sal', 'pose': POSE, 'level': LEVEL, 'blender': bpy.app.version_string, 'notes': []}

# ---------------------------------------------------------------- sizes
# the config's own keys since 81120be (seat.vinceStandingM, seat.seatHeightM); body.json's copies are only for an older config
H = C['seat'].get('vinceStandingM', B['sources']['vinceStandingM']) * C['seat']['heightsRelativeToVince']['Sal']
TABLE_Z = C['seat']['tableHeightM']
TABLE_R = C['seat']['tableDiameterM'] / 2
SEAT_Z = C['seat'].get('seatHeightM', B['sources']['seatHeightM'])
LEG = B['legs']
DZ = 0.0 if POSE == 'standing' else (SEAT_Z + B['hipAboveSeatM']) - LEG['hipZ']   # the trunk's move when seated


def nrm(v):
    v = np.asarray(v, float)
    n = np.linalg.norm(v)
    return v / n if n > 1e-12 else v


def smooth(t):
    t = min(max(t, 0.0), 1.0)
    return t * t * (3 - 2 * t)


def curve(keys):
    """A smooth line through rows [x, values...]."""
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
        return ((2 * u ** 3 - 3 * u ** 2 + 1) * y[i] + (u ** 3 - 2 * u ** 2 + u) * h * m[i]
                + (-2 * u ** 3 + 3 * u ** 2) * y[i + 1] + (u ** 3 - u ** 2) * h * m[i + 1])
    return f


# ---------------------------------------------------------------- the head's neck, read at build time
# The whole head is drawn larger by ONE number at its mount (the lead's B258): body.json headMount.scale. It is written as
# the scale of the node sal_head_mount in both built files; the head's own files keep their bytes. Absent = 1.
HEAD_K = float(B['headMount'].get('scale', 1.0))


def read_head():
    """The head's top, bottom and neck opening, in the head's own frame (origin between the eyes)."""
    glb = os.path.join(ROOT, B['sources']['headGlb'])
    out = {}
    if os.path.exists(glb):
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=glb)
        new = [o for o in bpy.data.objects if o not in before]
        # the head at its drawn size (the lead's B258): the file keeps its bytes, the one number of body.json
        # (headMount.scale) is put on the file's root here, so that every length below is read on the head as it is drawn
        for o in new:
            if o.parent is None:
                o['fileScale'] = [float(c) for c in o.scale]
                o.scale = [c * HEAD_K for c in o.scale]
        bpy.context.view_layer.update()
        head = [o for o in new if o.name.split('.')[0] == 'head'][0]
        co = np.array([head.matrix_world @ v.co for v in head.data.vertices])
        zmin = co[:, 2].min()
        low = co[(co[:, 2] < zmin + 0.022) & (co[:, 2] > zmin + 0.006)]
        out = {'from': 'MEASURED from ' + B['sources']['headGlb'], 'top': float(co[:, 2].max()), 'bottom': float(zmin),
               'cut': float(zmin + 0.012), 'rx': float((low[:, 0].max() - low[:, 0].min()) / 2),
               'ry': float((low[:, 1].max() - low[:, 1].min()) / 2), 'cy': float((low[:, 1].max() + low[:, 1].min()) / 2),
               'width': float(co[:, 0].max() - co[:, 0].min()), 'points': int(len(co)), 'scale': HEAD_K}
        # the head's skin as it is drawn, read by rays from outside toward the neck's middle line: its radius from that line
        # every 5 degrees round and every 2 mm up, from the head's bottom to 0.13 m over it (0 where a ray meets nothing).
        # The shirt's collar is fitted to it (body.json shirt.collarFit) and the body's neck skin is kept inside it.
        from mathutils.bvhtree import BVHTree
        tree = BVHTree.FromPolygons([Vector(c) for c in co], [tuple(f.vertices) for f in head.data.polygons])
        aa = np.radians(np.arange(-180.0, 180.0, 5.0))
        zz = np.arange(zmin + 0.002, zmin + 0.130, 0.002)
        sk = np.zeros((len(aa), len(zz)))
        for ia, a in enumerate(aa):
            d = Vector((math.cos(a), math.sin(a), 0.0))
            for iz, z in enumerate(zz):
                h = tree.ray_cast(Vector((0.0, out['cy'], float(z))) + d * 0.4, -d, 0.4)
                sk[ia, iz] = 0.4 - h[3] if h[0] is not None else 0.0
        global SKIN
        SKIN = {'a': aa, 'z': zz, 'r': sk}
        roots = [o for o in new if o.parent is None]
        return out, roots, new
    look = json.load(open(os.path.join(HERE, '..', 'look', 'look.json')))
    sal = json.load(open(os.path.join(HERE, 'sal.json')))
    cut = -look['neckCutBelowEyesM']
    r = sal['stand']['neckRadiusM']
    out = {'from': 'STATED by look.json neckCutBelowEyesM and sal.json stand, sculpt.dome (the head file was not found)',
           'top': sal['sculpt']['dome']['topM'], 'bottom': cut - 0.02, 'cut': cut, 'rx': r[0] * 0.8, 'ry': r[1] * 0.7,
           'cy': sal['stand']['neckBackM'], 'width': 0.25, 'points': 0, 'scale': 1.0}
    return out, [], []


SKIN = None


def skin_r(a, z0, z1, spread=0.0, how=max):
    """The radius of the head's skin (as drawn) from the neck's middle line, at the angle a (radians, -pi/2 before him)
    give or take spread, in the heights z0 to z1 over the eyes' height. how: max (the outermost skin) or min. None where
    no ray met the head."""
    da = np.abs((SKIN['a'] - a + math.pi) % (2 * math.pi) - math.pi)
    ia = np.where(da <= spread + math.radians(2.5) + 1e-9)[0]
    iz = np.where((SKIN['z'] >= z0 - 1e-9) & (SKIN['z'] <= z1 + 1e-9))[0]
    if not len(ia) or not len(iz):
        return None
    v = SKIN['r'][np.ix_(ia, iz)]
    v = v[v > 0]
    return float(how(v)) if len(v) else None


bpy.ops.wm.read_factory_settings(use_empty=True)
HEAD, HEAD_ROOTS, HEAD_OBJS = read_head()
REC['head'] = HEAD
# the laugh's shoulder beat (the lead's ruling of Dec 2, 2026, 3:04 PM MT): the scene adds it live; the record carries
# body.json's numbers so that the scene reads them from what was built (held to body.json by tests/blender.sal.test.ts)
REC['laughBeat'] = {k: B['laughBeat'][k] for k in ('shoulderTurnDegAtBeat1', 'shoulderRiseAtBeat1M', 'bones', 'turn')}
# THE EYES ARE HELD, not the crown (the lead's B262): the eyes stand where the head at scale 1 puts them (B72's seated
# eye line), and the larger head's crown goes up by top * (1 - 1 / scale). H is the config's standing height, which the
# head at scale 1 meets; STANDING_BUILT is what he stands with the head at its drawn size.
EYE = np.array([0.0, -B['eyeForwardOfHipsM'], H - HEAD['top'] / HEAD_K + DZ])       # midway between the eyes
STANDING_BUILT = float(EYE[2] - DZ + HEAD['top'])
NECK_C = EYE[1] + HEAD['cy']                                                 # the neck's middle, front to back

# ---------------------------------------------------------------- parts
class Part:
    def __init__(self, name):
        self.name = name
        self.v, self.w, self.f, self.uv, self.vc = [], [], [], [], []

    def add(self, verts, faces, uvs, weights, mirror=False, vcol=None):
        """verts [n,3]; faces lists of indices; uvs per face a list of (u, v) per corner; weights per point a dict."""
        o = len(self.v)
        self.v += [tuple(p) for p in verts]
        self.w += weights
        self.f += [tuple(o + i for i in f) for f in faces]
        self.uv += uvs
        if vcol is not None:
            if len(self.vc) < o:
                self.vc += [(1.0, 1.0, 1.0, 1.0)] * (o - len(self.vc))
            vc_list = [tuple(c) for c in vcol] if (isinstance(vcol, list) and len(vcol) == len(verts)) else [tuple(vcol)] * len(verts)
            self.vc += vc_list
        elif self.vc:
            self.vc += [(1.0, 1.0, 1.0, 1.0)] * len(verts)
        if mirror:
            o = len(self.v)
            self.v += [(-p[0], p[1], p[2]) for p in verts]
            self.w += [{swap_side(k): x for k, x in w.items()} for w in weights]
            self.f += [tuple(o + i for i in reversed(f)) for f in faces]
            self.uv += [list(reversed(u)) for u in uvs]
            if vcol is not None:
                vc_list = [tuple(c) for c in vcol] if (isinstance(vcol, list) and len(vcol) == len(verts)) else [tuple(vcol)] * len(verts)
                self.vc += vc_list
            elif self.vc:
                self.vc += [(1.0, 1.0, 1.0, 1.0)] * len(verts)


def swap_side(k):
    return k[:-2] + '_R' if k.endswith('_L') else k


PARTS = {}


def part(name):
    if name not in PARTS:
        PARTS[name] = Part(name)
    return PARTS[name]


def grid(p, P, W, closed=False, thick=0.0, centre=None, out=None, caps=(False, False), mirror=False, uvscale=1.0, vcol=None, uv_mode='mean'):
    """A sheet of points P[rows][cols][3] with weights W[rows][cols]. closed: the columns go round.
    thick: a second sheet that far under the first (scalar or (nj, ni) array), joined at the open edges.
    centre: rows of middles (a tube) or out: a direction, to tell which side is the outside.
    caps: close the first / last ring with a fan (tubes).
    uv_mode: 'mean' (original), 'per_row' (true arc-length per row), 'per_row_center' (centered true arc-length),
             or 'sleeve' (closed tube quantized to wool stripe pitch at upper-arm girth)."""
    P = np.asarray(P, float)
    nj, ni = P.shape[:2]
    cols = ni if closed else ni - 1
    idx = lambda j, i: j * ni + (i % ni)
    faces, fij = [], []
    for j in range(nj - 1):
        for i in range(cols):
            faces.append([idx(j, i), idx(j, i + 1), idx(j + 1, i + 1), idx(j + 1, i)])
            fij.append((j, i))
    # which way is out
    nsum = 0.0
    for f, (j, i) in zip(faces[::max(1, len(faces) // 60)], fij[::max(1, len(faces) // 60)]):
        a, b, c, d = [P.reshape(-1, 3)[k] for k in f]
        n = np.cross(c - a, d - b)
        mid = (a + b + c + d) / 4
        ref = (mid - np.asarray(centre[j])) if centre is not None else np.asarray(out, float)
        nsum += float(np.dot(n, ref))
    flip = nsum < 0
    # lengths for the UVs: metres along the rows and the columns
    du = np.zeros((nj, ni + 1))
    for i in range(1, ni + 1):
        du[:, i] = du[:, i - 1] + np.linalg.norm(P[:, i % ni] - P[:, i - 1], axis=1) if (closed or i < ni) else du[:, i - 1]
    um = du.mean(axis=0)
    dv = np.zeros(nj)
    for j in range(1, nj):
        dv[j] = dv[j - 1] + np.linalg.norm(P[j] - P[j - 1], axis=1).mean()
    uvs = []
    if uv_mode == 'per_row':
        for (j, i) in fij:
            uvs.append([(du[j, i] * uvscale, dv[j] * uvscale), (du[j, i + 1] * uvscale, dv[j] * uvscale),
                        (du[j + 1, i + 1] * uvscale, dv[j + 1] * uvscale), (du[j + 1, i] * uvscale, dv[j + 1] * uvscale)])
    elif uv_mode == 'per_row_center':
        uc = du - 0.5 * du[:, cols:cols + 1]
        for (j, i) in fij:
            uvs.append([(uc[j, i] * uvscale, dv[j] * uvscale), (uc[j, i + 1] * uvscale, dv[j] * uvscale),
                        (uc[j + 1, i + 1] * uvscale, dv[j + 1] * uvscale), (uc[j + 1, i] * uvscale, dv[j + 1] * uvscale)])
    elif uv_mode == 'sleeve':
        # Use upper-arm circumference (75th percentile of ring perimeters) quantized to wool stripe pitch (0.1 / 3 / 1.32 m)
        pitch = 0.1 / 3.0 / 1.32
        target_len = float(np.percentile(du[:, cols], 75))
        q_len = max(pitch, round(target_len / pitch) * pitch)
        u_norm = um / max(um[cols], 1e-6) * q_len
        for (j, i) in fij:
            uvs.append([(u_norm[i] * uvscale, dv[j] * uvscale), (u_norm[i + 1] * uvscale, dv[j] * uvscale),
                        (u_norm[i + 1] * uvscale, dv[j + 1] * uvscale), (u_norm[i] * uvscale, dv[j + 1] * uvscale)])
    else:
        for (j, i) in fij:
            uvs.append([(um[i] * uvscale, dv[j] * uvscale), (um[i + 1] * uvscale, dv[j] * uvscale),
                        (um[i + 1] * uvscale, dv[j + 1] * uvscale), (um[i] * uvscale, dv[j + 1] * uvscale)])
    if flip:
        faces = [list(reversed(f)) for f in faces]
        uvs = [list(reversed(u)) for u in uvs]
    verts = [tuple(x) for x in P.reshape(-1, 3)]
    weights = [W[j][i] for j in range(nj) for i in range(ni)]
    n0 = len(verts)
    vc_out = list(vcol) if isinstance(vcol, list) else vcol
    has_thick = (np.any(np.asarray(thick) > 0) if isinstance(thick, (np.ndarray, list)) else thick > 0)
    if has_thick:
        # point normals from the sheet itself
        N = np.zeros_like(P)
        for j in range(nj):
            for i in range(ni):
                a = P[j, (i + 1) % ni if closed else min(i + 1, ni - 1)] - P[j, (i - 1) % ni if closed else max(i - 1, 0)]
                b = P[min(j + 1, nj - 1), i] - P[max(j - 1, 0), i]
                N[j, i] = nrm(np.cross(a, b))
        if not flip:
            pass
        # make N point out: compare with the first face's normal
        f0 = faces[0]
        a, b, c, d = [np.array(verts[k]) for k in f0]
        fn = np.cross(c - a, d - b)
        j0, i0 = fij[0]
        if np.dot(fn, N[j0, i0]) < 0:
            N = -N
        th_arr = np.asarray(thick, float)[..., None] if isinstance(thick, (np.ndarray, list)) else thick
        inner = P - N * th_arr
        verts += [tuple(x) for x in inner.reshape(-1, 3)]
        weights += weights
        if isinstance(vc_out, list):
            vc_out += list(vc_out)
        faces += [[n0 + k for k in reversed(f)] for f in faces]
        uvs += [list(reversed(u)) for u in uvs[:len(fij)]]

        def rim(seq):          # seq: (j, i) pairs along an open edge
            for (a, b) in zip(seq[:-1], seq[1:]):
                ia, ib = idx(*a), idx(*b)
                q = [ia, ib, n0 + ib, n0 + ia]
                pa, pb, pc = np.array(verts[q[0]]), np.array(verts[q[1]]), np.array(verts[q[2]])
                fn = np.cross(pb - pa, pc - pa)
                mid = (pa + pb + pc) / 3
                inside = P.reshape(-1, 3)[[ia, ib]].mean(axis=0)
                # the rim's outside points away from the sheet's own middle
                away = mid - P.mean(axis=(0, 1)) if centre is None else mid - (np.asarray(centre[a[0]]) + np.asarray(centre[b[0]])) / 2
                edge_dir = nrm(P.reshape(-1, 3)[ib] - P.reshape(-1, 3)[ia])
                ref = np.cross(edge_dir, N[a[0], a[1] % ni])
                # choose the side that looks away from the neighbours inside the sheet
                jn = min(max(a[0] + (1 if a[0] == 0 else -1 if a[0] == nj - 1 else 0), 0), nj - 1)
                inn = min(max(a[1] + (1 if (a[1] == 0 and not closed) else -1 if (a[1] == ni - 1 and not closed) else 0), 0), ni - 1)
                toward_in = P[jn, inn % ni] - P[a[0], a[1] % ni]
                if np.dot(fn, toward_in) > 0:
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
            if isinstance(vc_out, list):
                vc_out.append(vc_out[j * ni])
            k = len(verts) - 1
            want = nrm(P[0].mean(axis=0) - P[1].mean(axis=0)) if j == 0 else nrm(P[-1].mean(axis=0) - P[-2].mean(axis=0))
            for i in range(ni):
                tri = [idx(j, i), idx(j, i + 1), k]
                a, b, c = [np.array(verts[q]) for q in tri]
                if np.dot(np.cross(b - a, c - a), want) < 0:
                    tri = list(reversed(tri))
                faces.append(tri)
                uvs.append([(0, 0), (0.01, 0), (0.005, 0.01)])
    p.add(verts, faces, uvs, weights, mirror=mirror, vcol=vc_out)


def sup(a, e):
    c, s = math.cos(a), math.sin(a)
    return math.copysign(abs(c) ** (2 / e), c), math.copysign(abs(s) ** (2 / e), s)


def nring(n):
    return max(6, int(round(n * DENS / 2)) * 2)


# ---------------------------------------------------------------- the trunk
TOR = curve(B['trunk']['profile'])
TB = B['trunk']['bones']
ARM = B['arm']
S_L = np.array(ARM['shoulder']) + [0, 0, DZ]
E_L = S_L + ARM['upperM'] * nrm(ARM['upperDir'])
W_L = E_L + ARM['foreM'] * nrm(ARM['foreDir'])
FD = nrm(ARM['foreDir'])


def trunk_pt(a, z, off=0.0):
    rx, ryf, ryb, cy, e = TOR(z)
    cs, sn = sup(a, e)
    ry = ryf if sn < 0 else ryb
    if off < -0.001:
        # near a shoulder joint the layers under the jacket lie deeper: the sleeve is set in there and turns with the
        # arm, and the waistcoat and shirt must stay under it in every pose
        p0 = np.array([rx * cs, cy + ry * sn, z + DZ])
        d = min(np.linalg.norm(p0 - S_L), np.linalg.norm(p0 - S_L * [-1, 1, 1]))
        off -= TB['underSleeveDeeperM'] * smooth(1 - d / TB['underSleeveWithinM'])
    return np.array([(rx + off) * cs, cy + (ry + off) * sn, z + DZ])


def a_side_clear(z, off, a_max):
    """The armhole: the widest side angle (from the middle of the front, at most a_max) at which a layer under the
    jacket still keeps clear of the sleeve's buried top. The sleeve's top is set into the shoulder and turns with the
    arm; a waistcoat or a shirt front that reached into it would be cut by it whenever the arm moved."""
    clear = TB['armholeClearM']
    a = a_max
    while a > 0.2 and np.linalg.norm(trunk_pt(-math.pi / 2 + a, z, off) - S_L) < clear:
        a -= 0.01
    return a


def a_front(x, z, off=0.0):
    """The angle of the point on the front of the trunk that is x to his left of the middle."""
    rx, ryf, ryb, cy, e = TOR(z)
    t = min(abs(x) / (rx + off), 1.0)
    a = math.acos(min(t ** (e / 2), 1.0))
    return -a if x >= 0 else -math.pi + a


def front_pt(x, z, off=0.0):
    return trunk_pt(a_front(x, z, off), z, off)


def trunk_w(pt):
    """Bone weights of a point of the trunk's clothes, from where it is."""
    z = pt[2] - DZ
    b = TB['blendM']
    cuts = [('hips', -1e9), ('spine_1', TB['hipsBelow']), ('spine_2', TB['spine_1Below']), ('chest', TB['spine_2Below'])]
    w = {}
    for k, (name, lo) in enumerate(cuts):
        hi = cuts[k + 1][1] if k + 1 < len(cuts) else 1e9
        x = smooth((z - (lo - b)) / (2 * b)) * (1 - smooth((z - (hi - b)) / (2 * b)))
        if x > 1e-4:
            w[name] = x
    # the shoulder's share is worked out for the point straight outside on the jacket, so that every layer under it
    # (waistcoat, shirt, tie) gets the same weights as the cloth over it and they move as one
    rx, ryf, ryb, cy, e = TOR(z)
    yy = pt[1] - cy
    f = (abs(pt[0] / rx) ** e + abs(yy / (ryf if yy < 0 else ryb)) ** e) ** (1 / e)
    q = np.array([pt[0] / f, cy + yy / f, pt[2]]) if f > 0.5 else np.asarray(pt)
    for side, sx in (('_L', 1), ('_R', -1)):
        d = np.linalg.norm(q - S_L * [sx, 1, 1])
        s = 0.6 * smooth(1 - d / 0.15)
        if s > 1e-4:
            for k in w:
                w[k] *= (1 - s)
            w['shoulder' + side] = s
    t = sum(w.values())
    return {k: x / t for k, x in w.items()}


LAY = B['trunk']['layers']
J = B['jacket']


def x_open(z):
    """Half the width of the jacket's open front at a height."""
    if z >= J['openNarrowsFromZ']:
        t = (z - J['openNarrowsFromZ']) / (J['topZ'] - J['openNarrowsFromZ'])
        return J['openHalfM'] + t * (J['openHalfTopM'] - J['openHalfM'])
    if z < J['cutawayFromZ']:
        return J['openHalfM'] + J['cutawayM'] * ((J['cutawayFromZ'] - z) / (J['cutawayFromZ'] - J['hemZ'])) ** 2
    return J['openHalfM']


def lap(P):
    """Seated: the skirts of the jacket and the waistcoat lie on his lap instead of passing through his thighs."""
    if POSE != 'seated':
        return P
    P = np.array(P, float)
    lap_z = SEAT_Z + B['hipAboveSeatM'] + B['trousers']['thighR'] + 0.012
    flat = P.reshape(-1, 3)
    for q in flat:
        if q[2] < lap_z and q[1] < 0.08:
            k = smooth((0.27 - abs(q[0])) / 0.05) * smooth((0.08 - q[1]) / 0.08)
            dz = lap_z - q[2]
            q[2] += dz * 0.88 * k
            q[1] -= dz * 0.55 * k
    return flat.reshape(P.shape)


def wgrid(P):
    return [[trunk_w(q) for q in row] for row in P]


def build_trunk_clothes():
    nz = lambda a, b: max(4, int(round((b - a) / 0.022 * DENS)))
    # ---- jacket shell: open at the front, with real thickness at every edge
    jk = part('sal_jacket')
    off, th = LAY['jacket']
    rows = np.linspace(J['hemZ'], J['topZ'], nz(J['hemZ'], J['topZ']) + 1)
    ni = nring(72)
    P = []
    for z in rows:
        a0 = a_front(x_open(z), z)
        a1 = a_front(-x_open(z), z) + 2 * math.pi
        row = []
        # M192 pt 5: smooth outward side-wall coat-drape fullness under the armhole (z 0.68..1.16)
        # sealing the viewer-right gap (x 1566..1599, y 780..845) completely (0 px red + 0 px dark)
        # while staying strictly outside shirt/waistcoat and strictly inside the outer sleeve silhouette.
        tz_side = (smooth((z - 0.68) / 0.12) * smooth((1.16 - z) / 0.10)) if 0.68 < z < 1.16 else 0.0
        for i in range(ni):
            ang = a0 + (a1 - a0) * i / (ni - 1)
            q = np.array(trunk_pt(ang, z, off), dtype=float)
            if tz_side > 0.0:
                ca = math.cos(ang)
                sa = math.sin(ang)
                # Peak on the outer side wall (|cos(a)| -> 1) spanning front-side to back-side (sin(a) in -0.60..0.75)
                if abs(ca) > 0.50 and -0.60 < sa < 0.75:
                    w_ca = smooth((abs(ca) - 0.50) / 0.38)
                    w_sa = smooth((sa + 0.60) / 0.35) * smooth((0.75 - sa) / 0.35)
                    drape = 0.090 * tz_side * w_ca * w_sa
                    q[0] += math.copysign(drape, ca)
                    q[1] += 0.006 * tz_side * w_ca * w_sa
            row.append(q)
        P.append(row)
    P = lap(P)
    grid(jk, P, wgrid(P), thick=th, centre=[(0, 0, r[0][2]) for r in P], uv_mode='per_row_center')
    # ---- lapels: a broad folded-back strip along each front edge, with a crisp V-notch and soft folded outer roll
    L = J['lapel']
    nt, ns = max(14, int(36 * DENS)), max(5, int(10 * DENS))
    t_n0, t_n1 = L['notchAt'][0], L['notchAt'][1]
    t_nm = 0.5 * (t_n0 + t_n1)
    P = []
    th_lap = []
    for jt in range(nt + 1):
        t = jt / nt
        z = L['breakZ'] + t * (L['topZ'] - L['breakZ'])
        if t < t_n0:
            w = L['widthM'] * (0.16 + 0.84 * ((t / max(t_n0, 1e-4)) ** 1.12))
        elif t < t_nm:
            # crisp V-cut inward from peak width to notch throat
            u_n = (t - t_n0) / max(t_nm - t_n0, 1e-4)
            w = L['widthM'] + (L['notchWidthM'] - L['widthM']) * u_n
        elif t < t_n1:
            # crisp V-cut outward from notch throat to upper collar piece
            u_c = (t - t_nm) / max(t_n1 - t_nm, 1e-4)
            w = L['notchWidthM'] + (L['collarEndWidthM'] - L['notchWidthM']) * u_c
        else:
            u_t = smooth((t - t_n1) / max(1.0 - t_n1, 1e-4))
            w = L['collarEndWidthM'] * (1.0 - 0.12 * u_t)
        # taper lapel lift smoothly near the very top so it merges into the jacket collar
        top_taper = 1.0 - 0.55 * smooth((t - 0.88) / 0.12)
        rx = TOR(z)[0]
        row = []
        th_row = []
        for js in range(ns + 1):
            s = js / ns
            x = min(x_open(z) + s * w, rx * 0.94)
            # real folded lapel standing off the jacket front (casts crisp shadow under outer edge)
            # while rolling softly inward at s=1.0 so no bright vertical side-wall rim appears
            outer_fold = (math.sin(math.pi * (s ** 0.72)) ** 0.60)
            edge_stand = 0.35 + 0.65 * outer_fold
            lift = (L['liftM'] * edge_stand + 0.0042 * (math.sin(math.pi * s) ** 0.75)) * top_taper
            row.append(front_pt(x, z, off + lift))
            th_row.append(0.0020 * (1.0 - 0.35 * (s ** 2)))
        P.append(row)
        th_lap.append(th_row)
    grid(jk, P, wgrid(P), thick=th_lap, out=(0, -1, 0.2), mirror=True, uv_mode='per_row')
    # ---- the jacket's collar round the back of the neck
    K = J['collar']

    def jcollar_lift(z):
        t = min(max((z - K['fromZ']) / max(K['toZ'] - K['fromZ'], 1e-6), 0.0), 1.0)
        t_base = smooth((z - K['fromZ']) / max(J['topZ'] - K['fromZ'], 0.004))
        return K['liftM'] * t_base + K.get('topLiftM', 0.0) * (t ** 2)

    def jacket_collar(pt, zs):
        """The collar's grid: pt(a, z, o) gives a point; zs are its standing heights, foot to rim."""
        nj = nring(40)
        Pc = []
        for z in zs:
            t = min(max((z - K['fromZ']) / max(K['toZ'] - K['fromZ'], 1e-6), 0.0), 1.0)
            fx = x_open(z) + (K['frontX'] - x_open(z)) * smooth(t)
            a0 = a_front(min(fx, TOR(z)[0] * 0.9), z)
            a1 = a_front(-min(fx, TOR(z)[0] * 0.9), z) + 2 * math.pi
            lift = jcollar_lift(z)
            Pc.append([pt(a0 + (a1 - a0) * i / (nj - 1), z, LAY['jacket'][0] + lift) for i in range(nj)])
        grid(jk, Pc, wgrid(Pc), thick=LAY['jacket'][1], centre=[(0, NECK_C, r[0][2]) for r in Pc])
    # with jacket.collar.leanToShirt the collar is made further down, after the shirt's band is fitted to the skin (its
    # rim leans to the band and needs the band's radius); without the key it is made here, as it always was
    if not (K.get('leanToShirt') and B['shirt'].get('collarFit') and SKIN is not None):
        jacket_collar(trunk_pt, np.linspace(K['fromZ'], K['toZ'], 4))
    # ---- pocket flaps, the chest pocket's welt
    F = J['flap']
    P = [[front_pt(x, z, off + F['liftM'] + F['thickM']) for x in np.linspace(F['x'][0], F['x'][1], max(3, int(7 * DENS)))]
         for z in np.linspace(F['z'][0], F['z'][1], 3)]
    P = lap(P)
    grid(jk, P, wgrid(P), thick=F['thickM'], out=(0.3, -1, 0), mirror=True)
    Q = J['chestPocket']
    nx_q = max(8, int(12 * DENS))
    P = []
    for vz in (0.0, 0.35, 0.72, 1.0):
        row = []
        for i in range(nx_q):
            u = i / (nx_q - 1)
            x = Q['x'][0] + u * (Q['x'][1] - Q['x'][0])
            z = Q['z'][0] + vz * (Q['z'][1] - Q['z'][0]) + 0.004 * u
            # crisp prominent breast-pocket welt bar running from lapel edge to armhole crease, standing cleanly in front of the square
            # bevel top edge slightly inward so overhead/rim light doesn't catch a harsh horizontal highlight line
            bulge = 0.0014 * math.sin(math.pi * vz) - 0.0018 * (vz ** 2)
            row.append(front_pt(x, z, off + 0.0085 + bulge))
        P.append(row)
    grid(jk, P, wgrid(P), thick=0.0075, out=(0.3, -1, 0))
    # ---- seams as raised welts: the middle of the back, the two sides (side seam ends cleanly below the armhole)
    sw, sh = J['seamM']
    for a_seam, mir, z_end in ((math.pi / 2, False, J['topZ'] - 0.03), (0.0, True, 0.98)):
        zs = np.linspace(J['hemZ'] + 0.004, z_end, max(8, int(30 * DENS)))
        P = []
        for z in zs:
            da = sw / max(TOR(z)[0], 0.05)
            # taper raised welt smoothly to flush at the top so no abrupt ridge catches grazing light
            taper = smooth((z_end - z) / 0.04) if mir else 1.0
            sh_z = 0.0003 + (sh - 0.0003) * taper
            P.append([trunk_pt(a_seam - da, z, off + 0.0003), trunk_pt(a_seam, z, off + sh_z), trunk_pt(a_seam + da, z, off + 0.0003)])
        P = lap(P)
        grid(jk, P, wgrid(P), out=(math.cos(a_seam), math.sin(a_seam), 0), mirror=mir)
    # ---- pocket square: broad softly rounded cream hill/mound emerging cleanly from behind the breast-pocket welt
    sq = part('sal_pocket_square')
    S = J['square']
    nx = max(12, int(18 * DENS))
    P = []
    for v in (0.0, 0.22, 0.48, 0.74, 0.90, 1.0):
        row = []
        for i in range(nx):
            u = i / (nx - 1)
            x = S['x'][0] + u * (S['x'][1] - S['x'][0])
            tilt = 0.004 * u
            if S['peaks'] == 1:
                # broad, softly rounded mound/dome peaking slightly left of center (matching V1)
                u_warp = u ** 0.85
                arch = math.sin(math.pi * u_warp) ** 0.65
            else:
                arch = abs(math.sin(math.pi * S['peaks'] * u + 0.6))
            # both ends tuck smoothly behind the breast-pocket welt
            top = S['z'][0] + tilt + 0.006 + S['peakM'] * arch
            z = S['z'][0] + tilt + v * (top - (S['z'][0] + tilt))
            # base (v=0..0.25) tucks cleanly BEHIND the welt (off+0.0085); upper mound puffs gently above the welt lip
            above = smooth((v - 0.18) / 0.35)
            puff = 0.0042 * math.sin(math.pi * (v ** 0.72)) * (0.25 + 0.75 * arch) * above
            depth_off = off + 0.0014 + puff + 0.0012 * above
            row.append(front_pt(x, z, depth_off))
        P.append(row)
    grid(sq, P, wgrid(P), thick=0.0028, out=(0.3, -1, 0))

    # ---- waistcoat: two front panels that meet at the buttons, a V at the top, two points at the hem
    wc = part('sal_waistcoat')
    Wc = B['waistcoat']
    off, th = LAY['waistcoat']
    a_side = math.radians(Wc['sideAngleDeg'])
    nu, nv = max(6, int(16 * DENS)), nz(Wc['hemZ'], Wc['topZ'])
    for sgn in (1, -1):
        P = []
        for jv in range(nv + 1):
            v = jv / nv
            row = []
            for iu in range(nu + 1):
                s = iu / nu
                hem = Wc['hemZ'] - Wc['pointM'] * max(0.0, 1 - abs(s - Wc['pointAt']) / Wc['pointAt'])
                z = hem + v * (Wc['topZ'] - hem)
                xe = (-Wc['overlapM'] if sgn > 0 else Wc['overlapM'] * 0.2) if z < Wc['vFromZ'] else \
                    (z - Wc['vFromZ']) / (Wc['topZ'] - Wc['vFromZ']) * Wc['vHalfTopM']
                o = off + (0.0012 if sgn > 0 else 0.0) * (1 - s)          # his left panel laps over the right
                a0 = a_front(xe, z, o) if xe >= 0 else a_front(-xe, z, o) * -1 - math.pi
                a1 = -math.pi / 2 + a_side_clear(z, o, a_side)
                a = a0 + (a1 - a0) * s
                q = trunk_pt(a, z, o)
                row.append(q * [sgn, 1, 1])
            P.append(row)
        P = lap(P)
        grid(wc, P, wgrid(P), thick=th, out=(0, -1, 0))

    # ---- shirt front (M192 pass 25: sculpted soft fabric folds + warm AO around tie & collar, tucked cleanly behind raised knot)
    sh_ = part('sal_shirt')
    Sh = B['shirt']
    off, th = LAY['shirt']
    a_s = math.radians(Sh['sideAngleDeg'])
    # the front's top edge stands inside the band, 0.012 over its base, and never nearer than 0.004 under the band's rim
    front_top = min(Sh['collarBaseZ'] + 0.012, EYE[2] - DZ - Sh['collarBelowEyesM'] * HEAD_K - 0.004)
    nsh_rows = nz(Sh['fromZ'], Sh['collarBaseZ']) + 1
    ni = nring(28)
    Op = Sh.get('collarOpen')
    P = []
    vc_sh_front = []
    for jr in range(nsh_rows):
        vf = jr / (nsh_rows - 1)
        row = []
        for i in range(ni):
            u_s = 2 * i / (ni - 1) - 1
            a_col = -math.pi / 2 + a_side_clear(Sh['fromZ'] + vf * (front_top - Sh['fromZ']), off, a_s) * u_s
            top_i = front_top
            df = abs(math.degrees(a_col + math.pi / 2))
            if Op and df < Op['halfDeg']:
                top_i -= Op.get('frontDipM', Op['dipM']) * ((1.0 - df / Op['halfDeg']) ** 1.25)
            z_i = Sh['fromZ'] + vf * (top_i - Sh['fromZ'])
            a_i = -math.pi / 2 + a_side_clear(z_i, off, a_s) * u_s
            pt = np.array(trunk_pt(a_i, z_i, off), dtype=float)
            # Subtle 3D cloth folds strictly in the visible upper shirt V (zero clearance impact on lower shirt)
            vis_x = smooth((40.0 - df) / 12.0) * smooth((df - 6.0) / 8.0)
            vis_z = smooth((z_i - 0.965) / 0.030) * smooth((1.100 - z_i) / 0.025)
            vis = vis_x * vis_z
            ax_abs = abs(pt[0])
            # Two soft diagonal fabric creases radiating from under the collar leaves toward the tie blade
            f1_phase = (z_i - 1.036) - 0.55 * (ax_abs - 0.064)
            f2_phase = (z_i - 0.996) - 0.35 * (ax_abs - 0.052)
            fold1 = math.exp(-((f1_phase / 0.015) ** 2)) - 0.80 * math.exp(-(((f1_phase + 0.014) / 0.010) ** 2))
            fold2 = math.exp(-((f2_phase / 0.014) ** 2)) - 0.75 * math.exp(-(((f2_phase + 0.013) / 0.010) ** 2))
            fold_disp = (0.0014 * fold1 + 0.0010 * fold2) * vis
            pt[1] -= fold_disp
            row.append(pt)
            # Warm V1 peachy-cream AO shading: contact shadow beside the tie, under the collar leaves, and in fold troughs
            tie_ao = 0.54 + 0.46 * smooth((ax_abs - 0.022) / 0.038)
            collar_ao = 1.0 - 0.36 * smooth((vf - 0.64) / 0.36)
            wc_v_x = B['waistcoat']['vHalfTopM'] * max(0.0, (z_i - B['waistcoat']['vFromZ']) / max(B['waistcoat']['topZ'] - B['waistcoat']['vFromZ'], 1e-6))
            wc_ao = 0.74 + 0.26 * smooth((wc_v_x - ax_abs) / 0.028)
            fold_sh = 1.0 + (0.22 * fold1 + 0.18 * fold2) * vis
            s_sh = min(1.0, max(0.38, tie_ao * collar_ao * wc_ao * fold_sh))
            warm = 1.0 - s_sh
            vc_sh_front.append((s_sh, s_sh * (0.93 - 0.24 * warm), s_sh * (0.84 - 0.32 * warm), 1.0))
        P.append(row)
    P = lap(P)
    grid(sh_, P, wgrid(P), thick=th, out=(0, -1, 0), vcol=vc_sh_front)
    # ---- collar band round the neck: clear of the head's neck opening, read from the head
    # the collar's top hangs under the eyes by the head's own number (B258): collarBelowEyesM is the length on the head at
    # scale 1, and the larger head's jaw comes down by the same share, so the rim keeps its place under the jaw
    ctop = EYE[2] - Sh['collarBelowEyesM'] * HEAD_K
    cbase = Sh['collarBaseZ'] + DZ
    # the band clears the head's neck opening by collarClearM at the sides and behind; BEFORE the throat the clear is a
    # share of the head (collarClearFrontM x headMount.scale): the fold under the larger jaw comes forward by that share,
    # and the rim must stand before it. MEASURED at 1.18 with 0.012 x 1.18 before the throat: 9 points of the band's inner
    # skin up to 1.4 mm in the fold under the jaw; with 0.014 x 1.18: see RESULTS.md and HANDOVER.md.
    crx, cry = HEAD['rx'] + Sh['collarClearM'], HEAD['ry'] + Sh.get('collarClearFrontM', Sh['collarClearM']) * HEAD_K
    cry_back = HEAD['ry'] + Sh['collarClearM']
    REC['collar'] = {'topZ': float(ctop), 'baseZ': float(cbase), 'halfWidth': float(crx), 'halfDepth': float(cry),
                     'halfDepthBehind': float(cry_back), 'coversHeadCutByM': float(ctop - (EYE[2] + HEAD['cut']))}
    ni = max(32, nring(40))

    # the band's slope is kept as the head grows: 10 percent wider at its base over the band's height at scale 1
    cwide = 0.10 * (ctop - cbase) / (EYE[2] - Sh['collarBelowEyesM'] - cbase)

    # ---- the collar's fit (shirt.collarFit; the manager, Dec 2, 2026, 4:15 PM MT: the gap at his neck). Read on P1's copy:
    # the collar's rim lies on the skin at each side of the neck and stands up to the jacket's collar there. So, away from
    # the throat (fromDeg to fullDeg from the middle of his front) the band's radius is the head's own skin at that angle
    # (the outermost skin over the band's height) plus clearM, not one oval for the whole neck; and its rim rises, round
    # the sides and behind, to overJacketM over the rim of the jacket's collar, or to underSkinM under the place where the
    # skin over it comes out past the band (the jowls), whichever is lower. Before the throat nothing changes.
    Ft = Sh.get('collarFit') if SKIN is not None else None
    NA = 72
    AA = [-math.pi + 2 * math.pi * i / NA for i in range(NA)]
    eye_z = EYE[2]

    def from_front(a):
        return abs(math.degrees(math.atan2(math.sin(a + math.pi / 2), math.cos(a + math.pi / 2))))

    def old_r(a):
        ry_ = cry if math.sin(a) < 0 else cry_back
        return math.hypot(crx * math.cos(a), ry_ * math.sin(a))

    def evened(T, how, n=1):
        """A table round the neck: the same at his two sides (how: min or max of a place and its mirror), then evened."""
        T = [how(T[i], T[(NA // 2 - i) % NA]) for i in range(NA)]
        T = [how(T[(i + k) % NA] for k in range(-n, n + 1)) for i in range(NA)]
        return [sum(T[(i + k) % NA] for k in range(-n, n + 1)) / (2 * n + 1) for i in range(NA)]
    FIT_W = [0.0] * NA
    RISE = [0.0] * NA
    ZL = [cbase]
    FIT_R = [[old_r(a)] for a in AA]
    if Ft:
        sp = math.radians(Ft['spreadDeg'])
        Kc = J['collar']
        want = Kc['toZ'] + DZ + Ft['overJacketM'] - ctop
        FIT_W = [smooth((from_front(a) - Ft['fromDeg']) / (Ft['fullDeg'] - Ft['fromDeg'])) for a in AA]
        base = [skin_r(a, cbase - eye_z, ctop - eye_z + Ft['aboveRimM'], sp) or (old_r(a) - Ft['clearM']) for a in AA]
        lim = []
        for i, a in enumerate(AA):
            w = smooth((from_front(a) - Ft['riseFromDeg']) / (Ft['riseFullDeg'] - Ft['riseFromDeg']))
            # the lowest height over the rim at which the skin comes out by more than flareM past the skin at the band
            z, top = ctop, ctop + want
            while z < ctop + want + Ft['underSkinM']:
                r = skin_r(a, z - eye_z, z - eye_z + 0.002, sp)
                if r is not None and r > base[i] + Ft['flareM']:
                    top = z - Ft['underSkinM']
                    break
                z += 0.002
            lim.append(max(0.0, min(want * w, top - ctop)))
        RISE = evened(lim, min, max(1, int(round(Ft['rimSmoothDeg'] / (360.0 / NA)))))
        # the band's radius at each height, from its base to its rim: the outermost skin from leanBelowM under that height
        # to aboveRimM over it, plus clearM. So the band leans with the neck, as the skin does, and its rim lies near the skin.
        ZL = [cbase + 0.004 * m for m in range(int(math.ceil((ctop + max(RISE) - cbase) / 0.004)) + 2)]
        cols = []
        for z in ZL:
            # clearM is the clear of the band's INNER skin: the band is 0.003 m thick and its points are its outer skin
            col = [(skin_r(a, z - eye_z - Ft['leanBelowM'], z - eye_z + Ft['aboveRimM'], sp) or (old_r(a) - Ft['clearM'] - 0.003)) + Ft['clearM'] + 0.003 for a in AA]
            cols.append([max(col[i], col[(NA // 2 - i) % NA]) for i in range(NA)])        # the same at his two sides
        FIT_R = [[cols[m][i] for m in range(len(ZL))] for i in range(NA)]

    def at_angle(T, a):
        u = ((a + math.pi) % (2 * math.pi)) / (2 * math.pi) * NA
        i = int(math.floor(u)) % NA
        return T[i] + (T[(i + 1) % NA] - T[i]) * (u - math.floor(u))

    def rim_z(a):
        z = ctop + at_angle(RISE, a)
        if Op:
            d = from_front(a)
            if d < Op['halfDeg']:
                z -= Op['dipM'] * ((1.0 - d / Op['halfDeg']) ** 1.6)
        return z

    def fit_r(a, z):
        v = min(max((z - cbase) / 0.004, 0.0), len(ZL) - 1.0)
        m = min(int(math.floor(v)), len(ZL) - 2) if len(ZL) > 1 else 0
        if len(ZL) == 1:
            return at_angle([r[0] for r in FIT_R], a)
        lo, hi = at_angle([r[m] for r in FIT_R], a), at_angle([r[m + 1] for r in FIT_R], a)
        return lo + (hi - lo) * (v - m)

    def collar_pt(a, z, o=0.0):
        t = max(0.0, min(1.0, (z - cbase) / (ctop - cbase)))
        k = 1.0 + cwide * (1 - t)                      # a little wider at its base
        ry_ = cry if math.sin(a) < 0 else cry_back     # he faces -y: the front half and the half behind meet at the sides
        p = np.array([(crx * k + o) * math.cos(a), NECK_C + (ry_ * k + o) * math.sin(a), z])
        w = at_angle(FIT_W, a)
        if w > 0.0:
            r = fit_r(a, z) * k + o
            p = p * (1 - w) + np.array([r * math.cos(a), NECK_C + r * math.sin(a), z]) * w
        return p
    nrow = 4 if not Ft else 4 + int(math.ceil(max(RISE) / 0.006))
    open_band = Op is not None and Op.get('halfDeg', 0.0) > 0.0
    if open_band:
        a_op = math.radians(Op['halfDeg'])
        ang_band = np.linspace(-math.pi / 2 + a_op, 3 * math.pi / 2 - a_op, ni + 1)
    else:
        ang_band = [2 * math.pi * i / ni for i in range(ni)]
    # Collar stand wall stops 2.2 mm below rim_z so its flat top is replaced by a soft rounded rim roll
    rim_roll_h = 0.0022
    rim_roll_r = 0.0030
    P = []
    vc_band = []
    for j in range(nrow):
        vf_b = j / (nrow - 1)
        row = []
        for ai in ang_band:
            rz_i = max(rim_z(ai) - rim_roll_h, cbase + 0.005)
            row.append(collar_pt(ai, cbase + (rz_i - cbase) * vf_b))
            df_b = from_front(ai)
            # Warm chin-shadow shading on the collar stand so no stark bright rim cuts under the jaw
            s_b = (0.54 + 0.30 * smooth((df_b - 20.0) / 55.0)) * (0.82 + 0.18 * (1.0 - vf_b))
            warm_b = 1.0 - s_b
            vc_band.append((s_b, s_b * (0.92 - 0.22 * warm_b), s_b * (0.84 - 0.28 * warm_b), 1.0))
        P.append(row)
    grid(sh_, P, [[{'chest': 1.0} for _ in r] for r in P], closed=(not open_band), thick=0.003, centre=[(0, NECK_C, float(np.mean([q[2] for q in r]))) for r in P], vcol=vc_band)
    # Soft rounded collar-stand top rim roll with warm chin-fold AO (eliminating the thin bright razor rim)
    nr_rim = nring(12)
    P_rim, c_rim, vc_rim = [], [], []
    for ai in ang_band:
        rz_i = max(rim_z(ai), cbase + 0.006)
        zc = rz_i - rim_roll_h
        c_pt = collar_pt(ai, zc, -0.0002)
        rad_xy = nrm(np.array([c_pt[0], c_pt[1] - NECK_C, 0.0]))
        up_z = np.array([0.0, 0.0, 1.0])
        c_rim.append(c_pt)
        df_b = from_front(ai)
        s_base = 0.50 + 0.34 * smooth((df_b - 22.0) / 55.0)
        row_rim = []
        for k in range(nr_rim):
            ang_k = 2 * math.pi * k / nr_rim
            row_rim.append(c_pt + rad_xy * (rim_roll_r * math.cos(ang_k)) + up_z * (rim_roll_h * math.sin(ang_k)))
            s_rk = s_base * (0.86 + 0.14 * max(0.0, math.cos(ang_k)))
            warm_rk = 1.0 - s_rk
            vc_rim.append((s_rk, s_rk * (0.92 - 0.22 * warm_rk), s_rk * (0.84 - 0.28 * warm_rk), 1.0))
        P_rim.append(row_rim)
    grid(sh_, P_rim, [[{'chest': 1.0} for _ in r] for r in P_rim], closed=True, centre=c_rim, caps=(open_band, open_band), vcol=vc_rim)
    if Ft:
        REC['collar']['fit'] = {'byDeg (0 his left, 90 behind, -90 before him)': [int(round(math.degrees(a))) for a in AA[::2]],
                                'rimRiseM': [round(float(RISE[i]), 4) for i in range(0, NA, 2)],
                                'radiusM': [round(float(np.hypot(*(collar_pt(a, rim_z(a))[:2] - [0.0, NECK_C]))), 4) for a in AA[::2]],
                                'rimOverJacketRimM (asked at his sides and behind)': Ft['overJacketM'],
                                'jacketRimZ': float(Kc['toZ'] + DZ)}
    # ---- the jacket's collar when it leans to the shirt's band (jacket.collar.leanToShirt; the eighth builder, Dec 2,
    # 2026; the lead: no ray between the jowl and the collar to anything behind). MEASURED before it: at his sides the
    # band, fitted to the skin, stands 82 to 89 mm from the neck's axis and the rim of the jacket's collar, which follows
    # the trunk, 113 to 120 mm; a level floor of shirt (the facing) closed that ring 10 mm under the jacket's rim. At home
    # he leans 10 degrees forward and the eye sees that floor, and the inside of the jacket round it, through the ring's
    # open front end. With the key the collar's upper part (over aboveZ, which stands over the jacket shell's top edge)
    # leans in on its way up: at its rim its inner skin stands gapM outside the band's outer skin. Round the neck the
    # lean comes in between fromDeg and fullDeg from the middle of his front, so the collar's front end keeps its place
    # at the lapel. No point moves outward. The rim's height does not change.
    K = J['collar']
    Ln = K.get('leanToShirt') if Ft else None

    def jcollar_pt(a, z, o):
        """A point at the trunk's angle a and standing height z, o off the trunk: the jacket's collar, or what lies in it."""
        p = trunk_pt(a, z, o)
        if not Ln:
            return p
        h = min(max((z - Ln['aboveZ']) / (K['toZ'] - Ln['aboveZ']), 0.0), 1.0)
        if h <= 0.0:
            return p
        ref = trunk_pt(a, z, LAY['jacket'][0] + jcollar_lift(z))      # the collar's outer skin here
        d = ref[:2] - np.array([0.0, NECK_C])
        ai = math.atan2(d[1], d[0])
        wa = smooth((from_front(ai) - Ln['fromDeg']) / (Ln['fullDeg'] - Ln['fromDeg']))
        band = collar_pt(ai, min(ref[2], rim_z(ai)))
        want = float(np.hypot(*(band[:2] - [0.0, NECK_C]))) + Ln['gapM'] + LAY['jacket'][1]
        shift = max(0.0, float(np.hypot(*d)) - want) * wa * h
        if shift <= 0.0:
            return p
        q = np.array(p, dtype=float)
        q[:2] -= d / np.hypot(*d) * shift
        return q
    if Ln:
        jacket_collar(jcollar_pt, list(np.linspace(K['fromZ'], Ln['aboveZ'], 3)) + list(np.linspace(Ln['aboveZ'], K['toZ'], 5))[1:])
    # ---- the facing: the shirt's own cloth from the collar band out to the inside of the jacket's collar, round the sides
    # and the back of the neck. It closes the ring between the two collars (HANDOVER A.3 point 9; the lead, B262's brief):
    # an eye over the rim meets the shirt there, not the inside of the jacket's shell.
    Fc = Sh.get('facing')
    if Fc:
        Kc = J['collar']
        zf = ctop - DZ - Fc['belowRimM']                                 # standing height of its inner edge, at the shirt's band
        zj = Kc['toZ'] - Fc['jacketBelowRimM']                           # and of its outer edge, inside the jacket's collar
        # keep facing cleanly tucked behind the front lapel/jacket-collar seam so zero saw-tooth poke-through occurs
        fx = min(Kc['frontX'] + 0.018, TOR(zj)[0] * 0.90)
        a0 = a_front(fx, zj)
        a1 = a_front(-fx, zj) + 2 * math.pi
        nf = nring(40)
        joff = LAY['jacket'][0] + jcollar_lift(zj) - LAY['jacket'][1] - Fc['underTheJacketM']
        P, Wf = [], []
        for u in np.linspace(0.0, 1.0, 4):
            row, wrow = [], []
            for i in range(nf):
                a = a0 + (a1 - a0) * i / (nf - 1)
                outer_ref = jcollar_pt(a, zj, joff)
                d = outer_ref[:2] - [0.0, NECK_C]
                ai = math.atan2(d[1], d[0])
                # keep facing strictly inside BOTH jacket collar AND jacket shell inner walls (zero Z-fighting)
                zo = max(min(rim_z(ai) - Fc['belowRimM'] - DZ, zj), Kc['fromZ'] + 0.006)
                jo_col = LAY['jacket'][0] + jcollar_lift(zo) - LAY['jacket'][1] - Fc['underTheJacketM']
                outer = np.array(jcollar_pt(a, zo, jo_col), dtype=float)
                if zo <= J['topZ'] + 0.004:
                    outer_sh = np.array(trunk_pt(a, zo, LAY['jacket'][0] - LAY['jacket'][1] - Fc['underTheJacketM']), dtype=float)
                    d_col = outer[:2] - np.array([0.0, NECK_C])
                    d_sh = outer_sh[:2] - np.array([0.0, NECK_C])
                    if float(np.hypot(*d_sh)) < float(np.hypot(*d_col)):
                        outer[:2] = outer_sh[:2]
                inner = np.array(collar_pt(ai, min(zo + DZ, rim_z(ai) - Fc['belowRimM']), 0.0005), dtype=float)
                # ensure outer stays >= 1.5 mm outside inner band so facing never folds inward
                d_in = inner[:2] - np.array([0.0, NECK_C])
                d_out = outer[:2] - np.array([0.0, NECK_C])
                r_in = float(np.hypot(*d_in))
                r_out = float(np.hypot(*d_out))
                if r_out < r_in + 0.0015 and r_out > 1e-6:
                    outer[:2] = np.array([0.0, NECK_C]) + d_out * ((r_in + 0.0015) / r_out)
                # drop outer Z slightly below inner when facing spans near the front so it tucks cleanly under the jacket neck
                outer[2] = min(outer[2], inner[2])
                row.append(inner + (outer - inner) * u)
                # its inner edge moves with the band (the chest), its outer edge with the jacket's collar over it, so that
                # a raised shoulder does not push the jacket's collar through the facing's edge
                wj = trunk_w(outer)
                wrow.append({k: v for k, v in ((k, (1 - u) * (1.0 if k == 'chest' else 0.0) + u * wj.get(k, 0.0)) for k in set(wj) | {'chest'}) if v > 1e-4})
            P.append(row)
            Wf.append(wrow)
        grid(sh_, P, Wf, thick=0.0015, out=(0, 0, 1))
    # ---- two collar leaves (M192 pass 25): soft, full, continuously folded dress-shirt collar leaves wrapping snugly
    # around the neck from +-15 deg to 76 deg, with C2-rounded triangular points resting cleanly on the chest/lapel edge
    Lf = Sh['leaf']
    a_in = -math.pi / 2 + math.asin(min(Lf['innerTopX'] / crx, 1))
    a_out = -math.pi / 2 + math.radians(Lf['outerDeg'])
    roll_m = Lf.get('rollM', 0.022)
    leaf_thick = Lf.get('thickM', 0.0082)
    nu, nv = max(32, int(44 * DENS)), max(18, int(26 * DENS))
    P = []
    th_leaf = []
    vc_leaf = []
    u_tip = 0.44
    for jv in range(nv + 1):
        v = jv / nv
        row = []
        th_row = []
        for iu in range(nu + 1):
            u = iu / nu
            a_u = a_in + (a_out - a_in) * u
            # Softly padded dress-shirt collar fold thickness: plush along the upper fold, tapering softly at edges & point
            edge_u = math.sin(math.pi * u) ** 0.28
            edge_v = (1.0 - 0.48 * (v ** 1.35)) * (0.40 + 0.60 * (math.sin(math.pi * v) ** 0.32))
            th_uv = leaf_thick * (0.32 + 0.68 * edge_u * edge_v)
            top_th = leaf_thick * 0.42
            top_z = rim_z(a_u) + 0.0002
            top = collar_pt(a_u, top_z, top_th)
            # Smooth C2-blended bottom contour (NO sharp piecewise kink at u_tip -> eliminates faceted vertical ridge!)
            w_end = smooth((u - 0.72) / 0.28)
            w_side = smooth((u - (u_tip - 0.14)) / 0.28)
            # Inner branch (sweeping outward and downward from beside the knot to the collar point)
            t_i = min(max(u / u_tip, 0.0), 1.0)
            bx_in = Lf['innerX'] + (Lf['pointX'] - Lf['innerX']) * (t_i ** 0.85)
            bz_in = Lf['innerZ'] + (Lf['pointZ'] - Lf['innerZ']) * math.sin(0.5 * math.pi * t_i)
            # Outer branch (rising softly from the collar point back around the side of the neck)
            t_o = min(max((u - u_tip) / (1.0 - u_tip), 0.0), 1.0)
            bx_out = Lf['pointX'] + (Lf['outerTopX'] - Lf['pointX']) * (t_o ** 0.78)
            bz_side = rim_z(a_u) - DZ - 0.015
            bz_out = Lf['pointZ'] + (bz_side - Lf['pointZ']) * (t_o ** 1.15)
            bx = bx_in * (1.0 - w_side) + bx_out * w_side
            bz = bz_in * (1.0 - w_side) + bz_out * w_side
            # Sit cleanly IN FRONT of both the collar stand and the upper jacket lapel
            bot_front = front_pt(bx, bz, LAY['jacket'][0] + 0.0165)
            bot_side = collar_pt(a_u, rim_z(a_u) - 0.015, top_th + 0.006)
            bot = bot_front * (1.0 - w_end) + bot_side * w_end
            q = np.array(top + (bot - top) * v, dtype=float)
            # Soft plush dress-shirt fold roll arching smoothly over the tie neckband & upper lapel
            fold_arch = math.sin(math.pi * (v ** 0.52))
            roll_prof = fold_arch * (0.38 + 0.62 * math.sin(math.pi * (u ** 0.78)))
            q[1] -= roll_m * roll_prof * (1.0 - 0.60 * w_end)
            # Gently curve the collar point outward/downward so it rests softly on the chest/lapel edge
            tip_bell = math.exp(-(((u - u_tip) / 0.22) ** 2)) * (v ** 1.4)
            q[1] -= 0.0045 * tip_bell
            # Keep every vertex cleanly in front of the jacket shell & lapel so zero dark notches poke through the outer edge
            y_jk = front_pt(q[0], q[2] - DZ, LAY['jacket'][0] + 0.0135)[1]
            if q[1] > y_jk and u < 0.96:
                blend_jk = smooth((0.96 - u) / 0.12) * smooth(v / 0.16)
                q[1] = q[1] * (1.0 - blend_jk) + y_jk * blend_jk
            # Gentle fold roll near top without crossing rim_z + 0.0012 (keeps shirt in head == 0)
            q[2] += 0.0007 * math.sin(math.pi * min(v / 0.48, 1.0)) * (1.0 - 0.65 * w_end)
            # Smooth radial clearance floor over the collar stand
            dv_xy = q[:2] - np.array([0.0, NECK_C])
            r_cur = float(np.hypot(*dv_xy))
            if r_cur > 1e-6:
                a_q = math.atan2(dv_xy[1], dv_xy[0])
                cb_xy = collar_pt(a_q, min(q[2], rim_z(a_q)), 0.0)[:2] - np.array([0.0, NECK_C])
                r_band = float(np.hypot(*cb_xy))
                r_min = r_band + th_uv + 0.0032 * smooth(v / 0.35)
                if r_cur < r_min:
                    q[:2] = np.array([0.0, NECK_C]) + dv_xy * (r_min / r_cur)
            row.append(q)
            th_row.append(th_uv)
            # Soft sculptural V1 peachy-cream shading: warm shadow tucked under the chin (v->0), along the inner fold over
            # the tie (u->0), and wrapping softly around the outer neck (u->1); broad warm cream highlight across the fold belly
            belly = math.exp(-(((u - 0.46) / 0.36) ** 2)) * (math.sin(math.pi * (v ** 0.65)) ** 0.85)
            chin_ao = 0.50 + 0.50 * smooth(v / 0.36)
            inner_ao = 0.62 + 0.38 * smooth(u / 0.26)
            outer_ao = 1.0 - 0.32 * smooth((u - 0.68) / 0.32)
            tip_ao = 1.0 - 0.14 * smooth((v - 0.82) / 0.18)
            sh_l = min(1.0, (0.64 + 0.38 * belly) * chin_ao * inner_ao * outer_ao * tip_ao)
            warm = 1.0 - sh_l
            vc_leaf.append((sh_l, sh_l * (0.94 - 0.22 * warm), sh_l * (0.86 - 0.30 * warm), 1.0))
        P.append(row)
        th_leaf.append(th_row)
    grid(sh_, P, [[{'chest': 1.0} for _ in r] for r in P], thick=th_leaf, out=(0, -1, 0.25), mirror=True, vcol=vc_leaf)

    # ---- tie: a large plump Windsor knot with sculpted central dimple, neckband under the leaves, and broad blade
    tie = part('sal_tie')
    off, th = LAY['tie']
    ni = max(24, nring(28))
    P, cen, vcol_tie = [], [], []
    knot_down = Sh['collarBelowEyesM'] * (HEAD_K - 1.0)
    knot_e = B['tie'].get('knotSquareness', 2.3)
    tie_body_rgb = B['tie'].get('bodyColour')
    if tie_body_rgb is not None:
        tie_stripe_lin = to_linear(B['names']['sal_tie'][2])
        tie_body_lin = to_linear(tie_body_rgb)
        tie_base_vc = tuple(min(1.0, b / max(s, 1e-6)) for b, s in zip(tie_body_lin, tie_stripe_lin))
        tie_body_vcol = tie_base_vc + (1.0,)
    else:
        tie_base_vc = (1.0, 1.0, 1.0)
        tie_body_vcol = None
    Dim = B['tie'].get('dimple')
    knot_top_z = None
    tie_st = []
    # Densify vertical tie stations so sculpted silk folds on the Windsor knot & blade shade smoothly
    raw_st = B['tie']['stations']
    sub_n = 3 if DENS >= 0.8 else 2
    dense_st = []
    for k_s in range(len(raw_st) - 1):
        s0, s1 = raw_st[k_s], raw_st[k_s + 1]
        is_k0 = s0[0] >= B['tie'].get('knotFromZ', 1e9)
        is_k1 = s1[0] >= B['tie'].get('knotFromZ', 1e9)
        dense_st.append(s0)
        if is_k0 == is_k1:
            for m_s in range(1, sub_n):
                tf = m_s / sub_n
                dense_st.append([s0[0] + (s1[0] - s0[0]) * tf, s0[1] + (s1[1] - s0[1]) * tf, s0[2] + (s1[2] - s0[2]) * tf])
    dense_st.append(raw_st[-1])
    for (z_raw, rx, ry) in dense_st:
        is_knot = z_raw >= B['tie'].get('knotFromZ', 1e9)
        z = z_raw - knot_down if is_knot else z_raw
        if knot_top_z is None:
            knot_top_z = z + DZ
        fy = front_pt(0.0, z, LAY['shirt'][0])[1]
        cfront = NECK_C - cry * (1.0 + cwide * max(0.0, 1.0 - (z + DZ - cbase) / (ctop - cbase)))
        y0 = min(fy, cfront) if z + DZ >= cbase - 0.015 else fy
        # tuck the lower blade cleanly BEHIND the waistcoat V-opening so the V closes cleanly over the tie
        tuck = smooth((B['waistcoat']['vFromZ'] + 0.113 - z) / 0.060) if not is_knot else 0.0
        ry_eff = ry * (1.0 - 0.45 * tuck) if not is_knot else ry
        wc_inner_y = front_pt(0.0, z, LAY['waistcoat'][0] - LAY['waistcoat'][1] - 0.0032)[1]
        y_free = y0 - ry_eff - 0.001
        # Gently slope the topmost pinched knot station into the chin/collar shadow (no flat top cap or back nub)
        if is_knot and z_raw > 1.186:
            t_top = min(max((z_raw - 1.186) / 0.010, 0.0), 1.0)
            y_free += 0.008 * (t_top ** 1.15)
        y_tucked = wc_inner_y + ry_eff
        c = np.array([0.0, y_free * (1.0 - tuck) + y_tucked * tuck, z + DZ])
        cen.append(c)
        e_st = knot_e if is_knot else 2.6
        tie_st.append((z_raw, c, rx, ry_eff, e_st, is_knot))
        ring = []
        for i in range(ni):
            ang = 2 * math.pi * i / ni
            sx_a, sy_a = sup(ang, e_st)
            dx = rx * sx_a
            dy = ry_eff * sy_a
            # Curve the tie blade along the convex chest surface so outer blade edges never poke past the waistcoat V
            if not is_knot:
                dy += front_pt(dx, z, LAY['shirt'][0])[1] - fy
            shade = 1.0
            # Sculpted central dimple, flanking silk lobes & subtle diagonal drape folds (front face: sy_a < 0)
            if Dim and sy_a < 0.0:
                if (not is_knot) and Dim['zMin'] <= z <= Dim['zMax']:
                    u_z = (z - Dim['zMin']) / max(Dim['zMax'] - Dim['zMin'], 1e-6)
                    # Peak dimple right below the knot waist and taper gracefully down toward the waistcoat V
                    tz = (math.sin(math.pi * (u_z ** 0.68)) ** 0.80)
                    # Sharp deep vertical dimple crease at x=0, sleek plum-silk flanking ridges at |x| ~ 1.45 * halfWidthM
                    u_d = abs(dx) / max(Dim['halfWidthM'] * (1.0 + 0.30 * (1.0 - u_z)), 1e-5)
                    pinch = math.exp(-(u_d ** 2.2))
                    lobe = math.exp(-((u_d - 1.45) ** 2) / 0.42)
                    # Subtle diagonal silk drape fold across mid-blade (matching V1 silk sheen)
                    drape_phase = (z - 1.005) + 0.42 * dx
                    drape_crest = math.exp(-((drape_phase / 0.015) ** 2)) * math.sin(math.pi * u_z)
                    drape_trough = math.exp(-(((drape_phase + 0.015) / 0.008) ** 2)) * math.sin(math.pi * u_z)
                    front_w = (-sy_a) ** 1.15
                    untuck_w = (1.0 - tuck) ** 2
                    dy += (Dim['depthM'] * tz * (pinch - 0.68 * lobe) - 0.0030 * drape_crest + 0.0020 * drape_trough) * front_w * untuck_w
                    # Keep the sculpted front face cleanly in front of the shirt so cream never pokes through the dimple
                    shirt_y_dx = front_pt(dx, z, LAY['shirt'][0])[1]
                    if c[1] + dy > shirt_y_dx - 0.0025:
                        dy = (shirt_y_dx - 0.0025) - c[1]
                    # Crisp V1 plum-silk contrast: deep plum shadow in the dimple crease, soft rose-plum highlight on flanking ridges
                    shade = 0.86 + (-0.64 * tz * pinch + 0.56 * tz * lobe + 0.28 * drape_crest - 0.24 * drape_trough) * front_w
                elif is_knot:
                    # Crisp diagonal trapezoidal Windsor knot wrap & secondary silk fold (raised z_raw 1.154..1.200)
                    wrap_line = 1.182 - 0.52 * dx
                    dw = z_raw - wrap_line
                    wrap_band = math.exp(-((dw / 0.010) ** 2))
                    wrap_crease = math.exp(-(((dw + 0.009) / 0.0042) ** 2))
                    upper_fold = math.exp(-(((dw - 0.012) / 0.0060) ** 2))
                    front_w = (-sy_a) ** 1.1
                    dy -= (0.0048 * wrap_band + 0.0020 * upper_fold) * front_w
                    dy += 0.0032 * wrap_crease * front_w
                    shade = 0.78 + (0.44 * wrap_band + 0.22 * upper_fold - 0.50 * wrap_crease) * front_w
            # Shadow the topmost knot rim deeply into the chin/throat shadow so NO bright pink top cap appears in any pose
            if is_knot and z_raw > 1.184:
                t_top_s = min(max((z_raw - 1.184) / 0.012, 0.0), 1.0)
                dy += 0.006 * (t_top_s ** 1.1)
                shade *= 1.0 - 0.74 * (t_top_s ** 0.85)
            ring.append(c + np.array([dx, dy, 0.0]))
            if tie_body_vcol is not None:
                vcol_tie.append(tuple(min(1.0, max(0.0, ch * shade)) for ch in tie_base_vc) + (1.0,))
        P.append(ring)
    # Keep the entire knot rigidly on 'chest' (matching wrap, keeper, and neckbands) while blade uses trunk_w
    W_tie = [[{'chest': 1.0} for _ in r] if st[5] else wgrid([r])[0] for r, st in zip(P, tie_st)]
    grid(tie, P, W_tie, closed=True, centre=cen, caps=(True, True), vcol=(vcol_tie if tie_body_vcol is not None else None))
    # thin pale diagonal stripes on the tie blade and knot (read from P1; same mesh & material slot, COLOR_0 = white)
    Str = B['tie'].get('stripes')
    if Str and tie_body_vcol is not None:
        sw = Str['widthM'] * 0.5
        slift = Str['liftM']
        def tie_eval(z_q, subset):
            # subset is ordered descending in z_raw
            if z_q >= subset[0][0]:
                _, c, rx, ry, e_st, _ = subset[0]
                return c, rx, ry, e_st
            if z_q <= subset[-1][0]:
                _, c, rx, ry, e_st, _ = subset[-1]
                return c, rx, ry, e_st
            for k in range(len(subset) - 1):
                z0, c0, rx0, ry0, e0, _ = subset[k]
                z1, c1, rx1, ry1, e1, _ = subset[k + 1]
                if z0 >= z_q >= z1:
                    t = (z0 - z_q) / max(z0 - z1, 1e-9)
                    return c0 * (1 - t) + c1 * t, rx0 * (1 - t) + rx1 * t, ry0 * (1 - t) + ry1 * t, e0 * (1 - t) + e1 * t
            _, c, rx, ry, e_st, _ = subset[-1]
            return c, rx, ry, e_st

        def add_stripe(subset, slope, z_off, z_lo, z_hi, nseg=14):
            # Sample across front half of the superellipse (theta from -pi+0.22 to -0.22)
            thetas = np.linspace(-math.pi + 0.22, -0.22, nseg + 1)
            row_lo, row_hi = [], []
            inv_len = 1.0 / math.hypot(1.0, slope)
            # unit normal to the stripe in (x, z) plane: (-slope, 1) * inv_len
            nx_s, nz_s = -slope * inv_len, 1.0 * inv_len
            for th_a in thetas:
                z_k = z_off
                for _ in range(3):
                    c_k, rx_k, ry_k, e_k = tie_eval(min(max(z_k, z_lo), z_hi), subset)
                    sx_k, sy_k = sup(th_a, e_k)
                    x_k = rx_k * sx_k
                    z_k = z_off + slope * x_k
                if z_k < z_lo or z_k > z_hi:
                    continue
                pts_pair = []
                for sgn in (-1.0, 1.0):
                    z_p = min(max(z_k + sgn * sw * nz_s, z_lo), z_hi)
                    c_p, rx_p, ry_p, e_p = tie_eval(z_p, subset)
                    x_p = min(max(x_k + sgn * sw * nx_s, -rx_p * 0.96), rx_p * 0.96)
                    # Solve superellipse y on the front half (-y) for given x_p
                    u_x = min(abs(x_p) / max(rx_p, 1e-6), 0.999)
                    u_y = max(0.0, 1.0 - (u_x ** e_p)) ** (1.0 / e_p)
                    y_p = -ry_p * u_y
                    nrm_xy = nrm(np.array([x_p / max(rx_p * rx_p, 1e-6), y_p / max(ry_p * ry_p, 1e-6), 0.0]))
                    q_p = np.array([x_p, c_p[1] + y_p, c_p[2]]) + nrm_xy * slift
                    pts_pair.append(q_p)
                row_lo.append(pts_pair[0])
                row_hi.append(pts_pair[1])
            if len(row_lo) >= 2:
                P_s = [row_lo, row_hi]
                grid(tie, P_s, wgrid(P_s), out=(0, -1, 0), vcol=(1.0, 1.0, 1.0, 1.0))

        knot_st = [s for s in tie_st if s[5]]
        blade_st = [s for s in tie_st if s[0] <= 1.171]
        for z_off in Str.get('bladeOffsets', []):
            add_stripe(blade_st, Str.get('bladeSlope', 1.0), z_off, 1.005, 1.164, nseg=14)
        if 'knotOffset' in Str and len(knot_st) >= 2:
            add_stripe(knot_st, Str.get('knotSlope', -0.65), Str['knotOffset'], 1.174, 1.213, nseg=12)
    # tie neckband (M192 pass 25): smooth, high-res folded plum-silk ribbons emerging cleanly from under the wide
    # folded collar leaves (zero stair-stepping, zero red fragments poking above/behind leaf corners) into the raised knot
    Nb = B['tie'].get('neckband')
    if Nb and knot_top_z is not None:
        nb_nu = max(22, int(32 * DENS))
        nb_nr = nring(20)
        nb_h = Nb['heightM'] * 0.5
        nb_t = Nb['thickM'] * 0.5
        a_nb0 = -math.pi / 2 + math.radians(Nb['fromDeg'])
        a_nb1 = -math.pi / 2 + math.radians(Nb['toDeg'])
        knot_ref_y = float(tie_st[2][1][1]) if len(tie_st) > 2 else front_pt(0.0, 1.18 - knot_down, LAY['shirt'][0])[1] - 0.018
        cnb = []
        a_list = []
        h_list = []
        for ju in range(nb_nu + 1):
            u = ju / nb_nu
            a_u = a_nb0 + (a_nb1 - a_nb0) * u
            a_list.append(a_u)
            # Smoothly tapered silk ribbon: full near the knot, tapering gently as it tucks under the folded collar leaf
            h_u = nb_h * (0.94 + 0.08 * math.sin(math.pi * u)) * (1.0 - 0.42 * smooth((u - 0.62) / 0.38))
            h_list.append(h_u)
            # Smooth V-angled diagonal path from upper sides of knot up under the collar fold (no stair-steps or corner poke)
            z_lo = knot_top_z - 0.014
            z_hi = rim_z(a_u) - h_u * 0.52 - 0.0045
            z_u = z_lo + max(0.0, z_hi - z_lo) * (u ** 0.90)
            tuck_end = smooth((u - 0.55) / 0.38)
            c_u = collar_pt(a_u, z_u, 0.0038 * (1.0 - 0.92 * tuck_end))
            sh_y_u = front_pt(c_u[0], z_u - DZ, LAY['shirt'][0])[1] - nb_t - 0.002
            # Smooth C1 blend from knot_ref_y to shirt surface (NO hard step at u=0.42!)
            w_knot = 1.0 - smooth((u - 0.18) / 0.36)
            y_target = min(sh_y_u, knot_ref_y + 0.002) * w_knot + sh_y_u * (1.0 - w_knot)
            front_w_nb = 1.0 - tuck_end
            c_u[1] = c_u[1] * (1.0 - front_w_nb) + min(c_u[1], y_target) * front_w_nb + 0.009 * smooth((u - 0.45) / 0.40)
            cnb.append(c_u)
        Pnb, vcol_nb = [], []
        for ju in range(nb_nu + 1):
            u = ju / nb_nu
            a_u = a_list[ju]
            h_u = h_list[ju]
            c_u = cnb[ju]
            t_vec = cnb[min(ju + 1, nb_nu)] - cnb[max(ju - 1, 0)]
            t_u = nrm(t_vec) if float(np.linalg.norm(t_vec)) > 1e-6 else np.array([1.0, 0.0, 0.0])
            rad_xy = nrm(np.array([math.cos(a_u), math.sin(a_u), 0.0]))
            up_u = nrm(np.cross(rad_xy, t_u))
            if up_u[2] < 0.0:
                up_u = -up_u
            rad_u = nrm(np.cross(t_u, up_u))
            if float(np.dot(rad_u, rad_xy)) < 0.0:
                rad_u = -rad_u
            # Warm overhang shadow where the ribbon tucks under the collar leaf
            leaf_ao = 1.0 - 0.35 * smooth((u - 0.58) / 0.42)
            ring_nb = []
            for i in range(nb_nr):
                ang_r = 2 * math.pi * i / nb_nr
                cs_r, sn_r = math.cos(ang_r), math.sin(ang_r)
                # Two crisp longitudinal silk folds along the outer face (cs_r > 0) for V1 folded-ribbon sheen
                g1 = math.exp(-(((sn_r - 0.26) / 0.20) ** 2)) * max(0.0, cs_r)
                g2 = math.exp(-(((sn_r + 0.28) / 0.20) ** 2)) * max(0.0, cs_r)
                gather = g1 + g2
                r_off = nb_t * cs_r - 0.0016 * gather
                pt_nb = c_u + rad_u * r_off + up_u * (h_u * sn_r)
                ring_nb.append(pt_nb)
                if tie_body_vcol is not None:
                    sh_nb = (0.76 + 0.46 * max(0.0, cs_r) * (1.0 - 0.72 * gather) - 0.28 * gather) * leaf_ao
                    vcol_nb.append(tuple(min(1.0, max(0.0, ch * sh_nb)) for ch in tie_base_vc) + (1.0,))
            Pnb.append(ring_nb)
        grid(tie, Pnb, [[{'chest': 1.0} for _ in r] for r in Pnb], closed=True, centre=cnb, caps=(True, True), mirror=True, vcol=(vcol_nb if tie_body_vcol is not None else None))

        # 3D diagonal silk wrap band across the front/upper trapezoidal knot + lower horizontal waist keeper (M192 pass 25)
        knot_rows = [s for s in tie_st if s[5]]
        if len(knot_rows) >= 2:
            z_k_hi = float(knot_rows[0][1][2])
            z_k_lo = float(knot_rows[-1][1][2])
            z_k_mid = 0.5 * (z_k_hi + z_k_lo) + 0.0085
            c_k_mid = np.mean([s[1] for s in knot_rows[2:-1]], axis=0) if len(knot_rows) > 3 else knot_rows[1][1]
            rx_k_mid = float(np.mean([s[2] for s in knot_rows[2:-1]])) if len(knot_rows) > 3 else float(knot_rows[1][2])
            ry_k_mid = float(np.mean([s[3] for s in knot_rows[2:-1]])) if len(knot_rows) > 3 else float(knot_rows[1][3])
            w_nu = max(18, int(24 * DENS))
            w_nr = nring(16)
            Pw, cw, vcol_w = [], [], []
            for ju in range(w_nu + 1):
                s = 2.0 * ju / w_nu - 1.0  # -1 (viewer-left, -X) to +1 (viewer-right, +X)
                ang = -math.pi / 2 + s * (0.54 * math.pi)
                sx_w, sy_w = sup(ang, knot_e)
                rx_w = rx_k_mid + 0.0022 * (1.0 - 0.35 * (s ** 2))
                ry_w = ry_k_mid + 0.0032 * (1.0 - 0.25 * (s ** 2))
                z_w = z_k_mid - 0.0095 * s
                c_w = np.array([rx_w * sx_w, float(c_k_mid[1]) + ry_w * sy_w, z_w], dtype=float)
                cw.append(c_w)
            for ju in range(w_nu + 1):
                s = 2.0 * ju / w_nu - 1.0
                c_w = cw[ju]
                t_vec = cw[min(ju + 1, w_nu)] - cw[max(ju - 1, 0)]
                t_w = nrm(t_vec) if float(np.linalg.norm(t_vec)) > 1e-6 else np.array([1.0, 0.0, 0.0])
                out_xy = nrm(np.array([c_w[0], c_w[1] - float(c_k_mid[1]), 0.0]))
                up_w = nrm(np.cross(out_xy, t_w))
                if up_w[2] < 0.0:
                    up_w = -up_w
                rad_w = nrm(np.cross(t_w, up_w))
                if float(np.dot(rad_w, out_xy)) < 0.0:
                    rad_w = -rad_w
                wh = 0.0155 * (1.0 - 0.25 * (s ** 2))
                wt = 0.0048 * (1.0 - 0.20 * (s ** 2))
                ring_w = []
                for i in range(w_nr):
                    ang_r = 2 * math.pi * i / w_nr
                    cs_r, sn_r = math.cos(ang_r), math.sin(ang_r)
                    crease = math.exp(-(((sn_r + 0.55) / 0.24) ** 2)) * max(0.0, cs_r)
                    r_off = wt * cs_r - 0.0014 * crease
                    ring_w.append(c_w + rad_w * r_off + up_w * (wh * sn_r))
                    if tie_body_vcol is not None:
                        sh_w = 0.80 + 0.44 * max(0.0, cs_r) * (1.0 - 0.65 * crease) - 0.32 * crease
                        vcol_w.append(tuple(min(1.0, max(0.0, ch * sh_w)) for ch in tie_base_vc) + (1.0,))
                Pw.append(ring_w)
            grid(tie, Pw, [[{'chest': 1.0} for _ in r] for r in Pw], closed=True, centre=cw, caps=(True, True), vcol=(vcol_w if tie_body_vcol is not None else None))

            # Crisp horizontal lower waist/keeper band at the bottom of the knot (matching V1's clean knot-to-blade cinch)
            c_lo = knot_rows[-1][1]
            rx_lo = float(knot_rows[-1][2]) + 0.0022
            ry_lo = float(knot_rows[-1][3]) + 0.0028
            Pk, ck, vcol_k = [], [], []
            for ju in range(w_nu + 1):
                s = 2.0 * ju / w_nu - 1.0
                ang = -math.pi / 2 + s * (0.52 * math.pi)
                sx_k, sy_k = sup(ang, knot_e)
                c_k = np.array([rx_lo * sx_k, float(c_lo[1]) + ry_lo * sy_k, float(c_lo[2]) + 0.0035], dtype=float)
                ck.append(c_k)
            for ju in range(w_nu + 1):
                s = 2.0 * ju / w_nu - 1.0
                c_k = ck[ju]
                t_vec = ck[min(ju + 1, w_nu)] - ck[max(ju - 1, 0)]
                t_k = nrm(t_vec) if float(np.linalg.norm(t_vec)) > 1e-6 else np.array([1.0, 0.0, 0.0])
                out_xy = nrm(np.array([c_k[0], c_k[1] - float(c_lo[1]), 0.0]))
                up_k = np.array([0.0, 0.0, 1.0])
                rad_k = nrm(np.cross(t_k, up_k))
                if float(np.dot(rad_k, out_xy)) < 0.0:
                    rad_k = -rad_k
                kh = 0.0068 * (1.0 - 0.18 * (s ** 2))
                kt = 0.0036 * (1.0 - 0.18 * (s ** 2))
                ring_k = []
                for i in range(w_nr):
                    ang_r = 2 * math.pi * i / w_nr
                    cs_r, sn_r = math.cos(ang_r), math.sin(ang_r)
                    ring_k.append(c_k + rad_k * (kt * cs_r) + up_k * (kh * sn_r))
                    if tie_body_vcol is not None:
                        sh_k = 0.72 + 0.36 * max(0.0, cs_r) - 0.18 * max(0.0, -sn_r)
                        vcol_k.append(tuple(min(1.0, max(0.0, ch * sh_k)) for ch in tie_base_vc) + (1.0,))
                Pk.append(ring_k)
            grid(tie, Pk, [[{'chest': 1.0} for _ in r] for r in Pk], closed=True, centre=ck, caps=(True, True), vcol=(vcol_k if tie_body_vcol is not None else None))

    # ---- trousers: the seat (under the waistcoat) down to the crotch
    tr = part('sal_trousers')
    Tr = B['trousers']
    off = LAY['trousers'][0]
    zs = list(np.linspace(Tr['topZ'], Tr['crotchZ'] + 0.02, nz(Tr['crotchZ'], Tr['topZ']) + 1)) + [Tr['crotchZ'] - 0.012, Tr['crotchZ'] - 0.03]
    sc = [1.0] * (len(zs) - 2) + [0.86, 0.55]
    ni = nring(48)
    P = [[trunk_pt(2 * math.pi * i / ni, z, off) * [k, k, 1] for i in range(ni)] for z, k in zip(zs, sc)]
    grid(tr, P, wgrid(P), closed=True, centre=[(0, 0, z + DZ) for z in zs], caps=(True, True))

    # ---- buttons
    bt = part('sal_buttons')
    for z in Wc['buttonsZ']:
        o = LAY['waistcoat'][0] + 0.0012
        button(bt, front_pt(0.001, z, o), nrm(front_pt(0.001, z, o + 0.01) - front_pt(0.001, z, o)), 0.0095, 0.004, trunk_w)
    for z in J['frontButtonsZ']:
        p0 = front_pt(J['frontButtonX'], z, 0.0)
        button(bt, p0, nrm(front_pt(J['frontButtonX'], z, 0.01) - p0), 0.012, 0.0045, trunk_w)


def button(p, at, n, r, h, wfun, k=None):
    k = k or max(6, int(10 * DENS))
    a = nrm(np.cross(n, (0, 0, 1) if abs(n[2]) < 0.9 else (1, 0, 0)))
    b = np.cross(n, a)
    w = wfun(at)
    rings = [(r, -0.001), (r, h * 0.7), (r * 0.7, h)]
    P = [[at + n * hh + rr * (a * math.cos(2 * math.pi * i / k) + b * math.sin(2 * math.pi * i / k)) for i in range(k)] for rr, hh in rings]
    grid(p, P, [[w for _ in row] for row in P], closed=True, centre=[at + n * hh for _, hh in rings], caps=(False, True))


# ---------------------------------------------------------------- limbs: rings along a line of joints
def path(joints, fillet):
    joints = [np.asarray(j, float) for j in joints]
    seg = [np.linalg.norm(b - a) for a, b in zip(joints[:-1], joints[1:])]
    cum = np.concatenate([[0], np.cumsum(seg)])

    def raw(s):
        if s <= 0:
            return joints[0] + nrm(joints[1] - joints[0]) * s
        if s >= cum[-1]:
            return joints[-1] + nrm(joints[-1] - joints[-2]) * (s - cum[-1])
        i = int(np.searchsorted(cum, s, side='right') - 1)
        return joints[i] + (joints[i + 1] - joints[i]) * ((s - cum[i]) / seg[i])

    def pos(s):
        if fillet <= 0:
            return raw(s)
        return sum(raw(s + fillet * k / 3) for k in (-3, -2, -1, 0, 1, 2, 3)) / 7

    def frame(s, ref):
        t = nrm(pos(s + 0.002) - pos(s - 0.002))
        u = nrm(np.asarray(ref, float) - np.dot(ref, t) * t)
        return pos(s), t, u, np.cross(t, u)
    return frame, cum


def chain_w(s, cum, bones, blend, pre=None, pre_until=0.0, pre_blend=0.05, last_from=None):
    """Weights at a distance s along a chain. bones[i] carries joint i to joint i+1."""
    w = {}
    for i, b in enumerate(bones):
        lo = cum[i] if i > 0 else -1e9
        hi = cum[i + 1] if i + 1 < len(bones) else 1e9
        x = smooth((s - (lo - blend)) / (2 * blend)) * (1 - smooth((s - (hi - blend)) / (2 * blend)))
        if x > 1e-4:
            w[b] = w.get(b, 0) + x
    if last_from is not None and len(bones) > 1:
        # the last joint (a wrist) bends past the joint, not round it: everything up to the joint keeps to the bone
        # before it, so a cuff that ends at the joint and the clay under it move as one and the clay never slides out
        a, b_ = cum[len(bones) - 1] + last_from[0], cum[len(bones) - 1] + last_from[1]
        k = smooth((s - a) / (b_ - a))
        prev, last = bones[-2], bones[-1]
        both = w.get(prev, 0) + w.get(last, 0)
        if both > 1e-4:
            w[prev], w[last] = both * (1 - k), both * k
    if pre:
        k = 1 - smooth((s - (pre_until - pre_blend)) / (2 * pre_blend))
        if k > 1e-4:
            for b in w:
                w[b] *= (1 - k)
            for b, x in pre.items():
                w[b] = w.get(b, 0) + k * x
    t = sum(w.values())
    return {b: x / t for b, x in w.items() if x / t > 1e-4}


def tube(p, joints, stations, n, bones, ref, fillet=0.03, blend=0.03, pre=None, pre_until=0.0, pre_blend=0.05, e=2.0,
         caps=(True, True), mirror=False, thick=0.0, last_from=None, pad=None, radial_pad=None, uv_mode='mean'):
    """stations: [distance along, half width (along ref), half depth]."""
    frame, cum = path(joints, fillet)
    P, Wt, cen = [], [], []
    for (s, rx, ry) in stations:
        c, t, u, v = frame(s, ref)
        w = chain_w(s, cum, bones, blend, pre, pre_until, pre_blend, last_from)
        ring = []
        for i in range(n):
            a = 2 * math.pi * i / n
            su, sv = sup(a, e)
            q = c + u * rx * su + v * ry * sv
            if pad is not None:
                q = q - v * pad(s, a)
            if radial_pad is not None:
                rp = radial_pad(s, a)
                if rp != 0.0:
                    q = q + (u * math.cos(a) + v * math.sin(a)) * rp
            ring.append(q)
        P.append(ring)
        Wt.append([w] * n)
        cen.append(c)
    grid(p, P, Wt, closed=True, centre=cen, caps=caps, mirror=mirror, thick=thick, uv_mode=uv_mode)
    return frame, cum


def stations_between(s0, s1, r0, r1, step):
    k = max(1, int(round(abs(s1 - s0) / step * DENS)))
    out = []
    for i in range(k + 1):
        t = i / k
        out.append([s0 + (s1 - s0) * t, r0[0] + (r1[0] - r0[0]) * t, r0[1] + (r1[1] - r0[1]) * t])
    return out


LEGJ = {}


def leg_joints():
    hz = LEG['hipZ'] + DZ
    hip = np.array([LEG['hipHalfM'], 0, hz])
    if POSE == 'standing':
        knee = np.array([LEG['standingKneeX'], 0, LEG['kneeZ']])
        ankle = np.array([LEG['standingAnkleX'], 0, LEG['ankleZ']])
    else:
        thigh = LEG['hipZ'] - LEG['kneeZ']
        shin = LEG['kneeZ'] - LEG['ankleZ']
        knee = hip + nrm([LEG['seatedKneeX'] - LEG['hipHalfM'], -thigh, -LEG['seatedThighDropM']]) * thigh
        ankle = knee + nrm([0, -LEG['seatedShinForwardM'], -shin]) * shin
    return hip, knee, ankle


def build_legs():
    tr = part('sal_trousers')
    Tr = B['trousers']
    hip, knee, ankle = leg_joints()
    LEGJ.update(hip=hip, knee=knee, ankle=ankle)
    l1, l2 = np.linalg.norm(knee - hip), np.linalg.norm(ankle - knee)
    hem = l1 + l2 - Tr['hemAboveAnkleM']
    st = [[-0.03, Tr['thighR'] * 0.8, Tr['thighR'] * 0.8]]
    st += stations_between(0.0, l1, [Tr['thighR']] * 2, [Tr['kneeR']] * 2, 0.03)
    st += stations_between(l1 + 0.03, hem, [Tr['kneeR'] * 0.98] * 2, [Tr['hemR']] * 2, 0.03)[0:]
    # the hem: the cloth turns in and goes a little way up inside, so the edge is real
    st += [[hem, Tr['hemR'] - 0.004, Tr['hemR'] - 0.004], [hem - 0.03, Tr['hemR'] - 0.006, Tr['hemR'] - 0.006]]
    ref = (1, 0, 0)
    frame, cum = tube(tr, [hip, knee, ankle], st, nring(28), ['thigh_L', 'shin_L'], ref, fillet=0.05, blend=0.05,
                      pre={'hips': 1.0}, pre_until=0.02, mirror=True)
    # the outer seam of the leg, a raised welt
    P, Wt = [], []
    for s in np.linspace(0.04, hem - 0.005, max(8, int(24 * DENS))):
        c, t, u, v = frame(s, ref)
        r = Tr['thighR'] + (Tr['hemR'] - Tr['thighR']) * min(s / hem, 1) + 0.0004
        w = chain_w(s, cum, ['thigh_L', 'shin_L'], 0.05, {'hips': 1.0}, 0.02)
        P.append([c + u * r + v * 0.006, c + u * (r + 0.0018), c + u * r - v * 0.006])
        Wt.append([w] * 3)
    grid(tr, P, Wt, out=(1, 0, 0), mirror=True)
    # ---- shoes
    shp = part('sal_shoes')
    Sp = B['shoe']
    toe = math.radians(LEG['toeOutDeg']) if POSE == 'standing' else 0.0
    fwd = np.array([math.sin(toe), -math.cos(toe), 0.0])
    side = np.array([math.cos(toe), math.sin(toe), 0.0])
    up = np.array([0, 0, 1.0])
    sole_top = ankle[2] - LEG['ankleZ'] + Sp['soleM']
    base = np.array([ankle[0], ankle[1], sole_top])
    n = nring(20)
    w = {'foot_L': 1.0}
    P, cen = [], []
    for (y, hw, hh) in Sp['stations']:
        c = base - fwd * y
        cen.append(c + up * hh * 0.4)
        row = []
        for i in range(n):
            cs, sn = sup(2 * math.pi * i / n, 2.6)
            row.append(c + side * hw * cs + up * (hh * sn if sn > 0 else 0.004 * sn))
        P.append(row)
    grid(shp, P, [[w] * n for _ in P], closed=True, centre=cen, caps=(True, True), mirror=True)
    P, cen = [], []
    for (y, hw, hh) in Sp['stations']:
        c = base - fwd * y
        cen.append(c - up * Sp['soleM'] * 0.5)
        row = []
        for i in range(n):
            cs, sn = sup(2 * math.pi * i / n, 5.0)
            row.append(c + side * (hw + Sp['soleWiderM']) * cs + up * (0.001 * sn if sn > 0 else Sp['soleM'] * sn))
        P.append(row)
    grid(shp, P, [[w] * n for _ in P], closed=True, centre=cen, caps=(True, True), mirror=True)
    # sock: from the shoe up into the trouser leg
    zs = np.linspace(sole_top + 0.05, ankle[2] - LEG['ankleZ'] + Sp['sockTopZ'], 3)
    n = nring(14)
    P = [[np.array([ankle[0], ankle[1] + 0.012, z]) + Sp['sockR'] * np.array([math.cos(2 * math.pi * i / n), math.sin(2 * math.pi * i / n), 0]) for i in range(n)] for z in zs]
    ws = [[{'foot_L': 1.0}] * n, [{'foot_L': 0.5, 'shin_L': 0.5}] * n, [{'shin_L': 1.0}] * n]
    grid(shp, P, ws, closed=True, centre=[(ankle[0], ankle[1] + 0.012, z) for z in zs], caps=(False, True), mirror=True)
    LEGJ.update(toe=base - fwd * Sp['stations'][-1][0] - up * 0.0, fwd=fwd)


HANDJ = {}


def build_arms():
    jk, shirt, body, bt = part('sal_jacket'), part('sal_shirt'), part('sal_body'), part('sal_buttons')
    l1, l2 = ARM['upperM'], ARM['foreM']
    r0, r1, r2 = ARM['sleeveR']
    joints = [S_L, E_L, W_L, W_L + FD * 0.12]
    ref = (0, -1, 0)                       # the ring's first axis looks forward; its second looks to the body
    bones = ['upper_arm_L', 'forearm_L', 'hand_L']
    pre = {'shoulder_L': 0.65, 'chest': 0.35}
    hem = l1 + l2 - ARM['sleeveEndsBeforeWristM']
    wb = ARM['wristBendFromToM']
    # ---- sleeve: a rounded top set into the shoulder, soft elbow creases, a hem that turns in snugly around the cuff
    cap_cfg = ARM.get('sleeveCapPad')
    cap_pad = None
    if cap_cfg:
        cp_s = [pt[0] for pt in cap_cfg['profile']]
        cp_v = [pt[1] for pt in cap_cfg['profile']]
        cp_pow = float(cap_cfg.get('power', 1.2))
        inner_tuck = float(cap_cfg.get('innerTuckM', 0.0))
        def cap_pad(s, a, _s=cp_s, _v=cp_v, _p=cp_pow, _it=inner_tuck):
            # outward shoulder cap padding (-v side: sin(a) < 0)
            out = -math.sin(a)
            if out > 0.0:
                amp = float(np.interp(s, _s, _v, left=0.0, right=0.0))
                return amp * (out ** _p)
            # inner-armhole adjustment (+v side: sin(a) > 0): positive moves outward, negative overlaps inward to seal armhole seam
            if _it != 0.0 and out < 0.0 and -0.025 < s < 0.220:
                in_w = (-out) ** 1.20
                s_w = math.sin(math.pi * (s + 0.025) / 0.245)
                return _it * in_w * max(0.0, s_w)
            return 0.0

    def sleeve_radial_pad(s, a, _l1=l1):
        pad_r = 0.0
        # smooth forward shoulder-armhole fullness (+u side: cos(a) > 0, keeping outer -v silhouette untouched)
        # restored to 43427b1f clearance (M192 pt 3) so sleeve never plunges into shirt/waistcoat in forward poses
        if -0.050 < s < 0.160 and math.cos(a) > 0.0 and math.sin(a) > -0.35:
            s_up = smooth((s + 0.050) / 0.028)
            s_dn = smooth((0.160 - s) / 0.115)
            a_env = (math.cos(a) ** 1.25) * smooth((math.sin(a) + 0.35) / 0.45)
            pad_r += 0.028 * s_up * s_dn * a_env
        # gentle radial cloth fold ripple on the inner elbow (+u side: cos(a) > 0) near s = l1
        ds = s - _l1
        if abs(ds) < 0.085 and math.cos(a) > 0.0:
            env = math.exp(-((ds / 0.044) ** 2)) * (math.cos(a) ** 1.6)
            pad_r += 0.0022 * math.sin(2.0 * math.pi * ds / 0.040) * env
        return pad_r
    st = [[-0.052, r0 * 0.35, r0 * 0.35], [-0.044, r0 * 0.62, r0 * 0.62], [-0.036, r0 * 0.78, r0 * 0.78],
          [-0.028, r0 * 0.88, r0 * 0.88], [-0.018, r0 * 0.95, r0 * 0.95], [-0.008, r0 * 0.99, r0 * 0.99]]
    cap_end = min(0.12, l1 * 0.5)
    r_cap_end = r0 + (r1 - r0) * (cap_end / l1)
    el_lo = max(cap_end, l1 - 0.08)
    el_hi = min(hem - 0.02, l1 + 0.08)
    r_el_lo = r0 + (r1 - r0) * (el_lo / l1)
    r_el_hi = r1 + (r2 - r1) * ((el_hi - l1) / max(hem - l1, 1e-4))
    st += stations_between(0.0, cap_end, [r0, r0], [r_cap_end, r_cap_end], 0.012)
    st += stations_between(cap_end, el_lo, [r_cap_end, r_cap_end], [r_el_lo, r_el_lo], 0.020)[1:]
    # dense rings through the elbow for soft crease deformation (no hard tube seam)
    st += stations_between(el_lo, l1, [r_el_lo, r_el_lo], [r1, r1], 0.011)[1:]
    st += stations_between(l1, el_hi, [r1, r1], [r_el_hi, r_el_hi], 0.011)[1:]
    st += stations_between(el_hi, hem, [r_el_hi, r_el_hi], [r2, r2], 0.022)[1:]
    # hem turns inward snugly all the way onto the shirt cuff so no dark hollow ring gap shows
    st += [[hem, r2 - 0.003, r2 - 0.003], [hem - 0.026, 0.044, 0.036]]
    frame, cum = tube(jk, joints, st, nring(36), bones, ref, fillet=0.075, blend=0.105, pre=pre, pre_until=0.045, pre_blend=0.065, mirror=True, last_from=wb, pad=cap_pad, radial_pad=sleeve_radial_pad, uv_mode='sleeve')
    # the seam down the back of the sleeve (armhole seam ribbon omitted so no sharp raised ridge catches grazing neon)
    P, Wt = [], []
    for s in np.linspace(0.03, hem - 0.004, max(8, int(20 * DENS))):
        c, t, u, v = frame(s, ref)
        r = (r0 + (r1 - r0) * s / l1) if s < l1 else (r1 + (r2 - r1) * (s - l1) / (hem - l1))
        back = nrm(-u * 0.9 - v * 0.3)
        sd = np.cross(t, back)
        w = chain_w(s, cum, bones, 0.045, pre, 0.03, last_from=wb)
        P.append([c + back * (r + 0.0003) + sd * 0.005, c + back * (r + 0.002), c + back * (r + 0.0003) - sd * 0.005])
        Wt.append([w] * 3)
    grid(jk, P, Wt, out=(0, 1, 0), mirror=True)
    for k in range(J['sleeveButtons']):
        s = hem - 0.018 - 0.022 * k
        c, t, u, v = frame(s, ref)
        back = nrm(-u * 0.9 - v * 0.3)
        sd = np.cross(t, back)
        d = nrm(back + sd * 0.35)
        for sx in (1, -1):
            at = (c + d * (r2 + 0.001)) * [sx, 1, 1]
            ww = chain_w(s, cum, bones, 0.045, pre, 0.03, last_from=wb)
            ww = ww if sx > 0 else {swap_side(a): x for a, x in ww.items()}
            button(bt, at, d * [sx, 1, 1], 0.0075, 0.0035, lambda q, ww=ww: ww)
    # ---- shirt cuff: elliptical and closed snugly around the wrist (aligned to wrist's ts axis, zero hollow tube gap)
    Hd = B['hand']
    d = FD
    ts0 = np.array(Hd['thumbSide'], float)
    ts = nrm(ts0 - np.dot(ts0, d) * d)                                      # the thumb's side
    pn = np.cross(d, ts)                                                     # the palm looks to the body
    HANDJ.update(d=d, ts=ts, pn=pn)
    wr = Hd['wristR']
    cend = l1 + l2 + B['shirt']['cuffShowsM'] - ARM['sleeveEndsBeforeWristM']
    crx, cry = wr[0] + 0.0065, wr[1] + 0.0065
    st = [[hem - 0.05, crx - 0.002, cry - 0.002],
          [hem - 0.015, crx, cry],
          [cend - 0.004, crx, cry],
          [cend, crx - 0.0015, cry - 0.0015],
          [cend, wr[0] + 0.0005, wr[1] + 0.0005],
          [cend - 0.025, wr[0] - 0.0005, wr[1] - 0.0005]]
    tube(shirt, joints, st, nring(24), bones, ts, fillet=0.0, blend=0.045, e=2.4, mirror=True, last_from=wb)
    # ---- the clay: wrist and palm as one tube, then four fingers and a thumb
    st = [[l1 + l2 - 0.075, wr[0] * 0.9, wr[1] * 0.9], [l1 + l2 - 0.03, wr[0], wr[1]]]
    palm = Hd['palm']
    for a, b in zip(palm[:-1], palm[1:]):
        st += [[l1 + l2 + x[0], x[1], x[2]] for x in stations_between(a[0], b[0], a[1:], b[1:], 0.014)][0 if a is palm[0] else 1:]
    last = st[-1]
    st += [[last[0] + 0.008, last[1] * 0.93, last[2] * 0.8], [last[0] + 0.013, last[1] * 0.75, last[2] * 0.45]]
    tube(body, joints, st, nring(20), bones, ts, fillet=0.0, blend=0.045, e=2.6, mirror=True, last_from=wb)   # the same blend as the cuff and the sleeve over it
    # fingers
    names = ['index', 'middle', 'ring', 'little']
    HANDJ['fingers'] = {}
    nf = max(6, int(10 * DENS))
    for k, name in enumerate(names):
        lens, r = Hd['fingers'][name]
        ang = math.radians(Hd['fingerSplayDeg'][k])
        fd = nrm(d * math.cos(ang) + ts * math.sin(ang))
        base = W_L + d * (palm[-1][0] - 0.004) + ts * Hd['fingerAcross'][k]
        jts = [base, base + fd * lens[0], base + fd * (lens[0] + lens[1]), base + fd * sum(lens)]
        HANDJ['fingers'][name] = jts
        finger(body, jts, r, [f'{name}_{i}_L' for i in (1, 2, 3)], ts, nf)
    T = Hd['thumb']
    base = W_L + d * T['at'][0] + ts * T['at'][1] + pn * T['at'][2]
    td = nrm(d * T['dir'][0] + ts * T['dir'][1] + pn * T['dir'][2])
    lens = T['lengths']
    jts = [base, base + td * lens[0], base + td * (lens[0] + lens[1]), base + td * sum(lens)]
    HANDJ['fingers']['thumb'] = jts
    finger(body, jts, T['r'], [f'thumb_{i}_L' for i in (1, 2, 3)], nrm(np.cross(pn, td)), nf)
    # the ring: a band round one finger (built on his left and mirrored to the side the numbers name)
    R = Hd['ring']
    jts = HANDJ['fingers'][R['finger']]
    r = Hd['fingers'][R['finger']][1] + 0.0015
    c = jts[0] + (jts[1] - jts[0]) * R['alongShare']
    t = nrm(jts[1] - jts[0])
    u = nrm(ts - np.dot(ts, t) * t)
    v = np.cross(t, u)
    na, nb = max(8, int(16 * DENS)), max(4, int(8 * DENS))
    P, cen = [], []
    for i in range(na):
        a = 2 * math.pi * i / na
        dd = u * math.cos(a) + v * math.sin(a)
        cc = c + dd * r
        cen.append(cc)
        P.append([cc + R['wireR'] * (dd * math.cos(2 * math.pi * k / nb) + t * 1.5 * math.sin(2 * math.pi * k / nb)) for k in range(nb)])
    P.append(P[0])
    cen.append(cen[0])
    sx = -1 if R['side'] == 'R' else 1
    wname = f"{R['finger']}_1_{R['side']}"
    P = np.array(P) * [sx, 1, 1]
    grid(part('sal_ring'), P, [[{wname: 1.0}] * nb for _ in P], closed=True, centre=[np.array(q) * [sx, 1, 1] for q in cen])


def finger(p, jts, r, bones, ref, n):
    lens = [np.linalg.norm(b - a) for a, b in zip(jts[:-1], jts[1:])]
    L = sum(lens)
    st = [[-0.01, r, r * 0.92]]
    s = 0.0
    for k, l in enumerate(lens):
        st += [[s + l * 0.25, r * (1 - 0.05 * k), r * 0.9 * (1 - 0.05 * k)], [s + l * 0.75, r * (1 - 0.05 * k), r * 0.9 * (1 - 0.05 * k)]]
        s += l
    st += [[L - 0.004, r * 0.8, r * 0.72], [L + 0.001, r * 0.45, r * 0.4]]
    tube(p, jts, st, n, bones, ref, fillet=0.006, blend=0.007, pre={'hand_L': 1.0}, pre_until=-0.004, pre_blend=0.006, mirror=True)


def build_neck():
    body = part('sal_body')
    N = B['neck']
    cut = EYE[2] + HEAD['cut']
    below = N['plugBelowCutM']
    zs = [cut - below, cut - below * 0.72, cut - 0.056, cut - 0.038, cut - 0.024, cut - 0.014, cut - 0.006, cut - 0.002, cut + N['plugAboveCutM']]
    n = nring(24)
    def plug_r(a, z):
        # with the collar fitted to the skin the body's neck skin under it follows the head's own skin at each angle
        # (plugShare of the innermost skin from the head's bottom to the plug's top), never wider than the old oval
        old = math.hypot(HEAD['rx'] * math.cos(a), HEAD['ry'] * math.sin(a)) * N['plugShare']
        if SKIN is None or not B['shirt'].get('collarFit'):
            base_r = old
        else:
            r = skin_r(a, HEAD['bottom'], HEAD['cut'] + N['plugAboveCutM'], math.radians(B['shirt']['collarFit']['spreadDeg']), min)
            base_r = min(old, r * N['plugShare']) if r is not None else old
        # Gentle anatomical throat contour under the chin so the neck stays solid in every pose (including sip.3)
        front = max(0.0, -math.sin(a)) ** 1.1
        t_rec = min(max((cut - 0.002 - z) / 0.048, 0.0), 1.0)
        recess = 1.0 - 0.14 * (t_rec ** 0.85) * front
        return base_r * recess
    P = [[np.array([plug_r(2 * math.pi * i / n, z) * math.cos(2 * math.pi * i / n), NECK_C + plug_r(2 * math.pi * i / n, z) * math.sin(2 * math.pi * i / n), z]) for i in range(n)] for z in zs]
    ws = [[{'chest': 1.0}] * n, [{'chest': 1.0}] * n, [{'chest': 1.0}] * n, [{'chest': 0.92, 'neck': 0.08}] * n, [{'chest': 0.78, 'neck': 0.22}] * n, [{'chest': 0.55, 'neck': 0.45}] * n, [{'chest': 0.30, 'neck': 0.70}] * n, [{'chest': 0.12, 'neck': 0.88}] * n, [{'neck': 1.0}] * n]
    grid(body, P, ws, closed=True, centre=[(0, NECK_C, z) for z in zs], caps=(True, True))


def paint_sal_body_skin():
    """Paint sal_body (hands, wrists, neck) with Sal's head clay_head P1 skin palette & subtle clay shading via COLOR_0.
    Keeps baseColorFactor = to_linear(config/look.json materials.clay.colourA) (0 textures, 1 primitive, 8 material slots).
    Matches origin/agent/blender-look (b1867823) clay_head P1 ruddy skin (0.58, 0.145, 0.115) linear & roughness 0.8."""
    body = part('sal_body')
    if not body.v:
        return
    base_lin = np.array(to_linear(look_colour(B['names']['sal_body'][2])), float)
    # Exact P1 ruddy skin colour from origin/agent/blender-look (b1867823) build_head.py (SAL_SKIN_RUDDY_STRENGTH = 0.0)
    ruddy_lin = np.array((0.58, 0.145, 0.115), float)
    d = HANDJ['d']
    pn = HANDJ['pn']
    # Precompute finger centerline segments (in left-hand coordinates) for inter-finger crease shading
    finger_segs = []
    for fname, jts in HANDJ['fingers'].items():
        segs = [(np.asarray(a, float), np.asarray(b, float)) for a, b in zip(jts[:-1], jts[1:])]
        finger_segs.append(segs)

    def dist_to_finger(pt, segs):
        best = 1e9
        for a, b in segs:
            ab = b - a
            denom = float(np.dot(ab, ab))
            t = 0.0 if denom < 1e-12 else float(np.clip(np.dot(pt - a, ab) / denom, 0.0, 1.0))
            dd = float(np.linalg.norm(pt - (a + ab * t)))
            if dd < best:
                best = dd
        return best

    cut = EYE[2] + HEAD['cut']
    vcs = []
    for v in body.v:
        x, y, z = float(v[0]), float(v[1]), float(v[2])
        if abs(x) < 0.15 and z > 0.90:
            # Neck plug inside collar (M192 pass 25): soft deep chin-cast shadow in the small V above the raised knot
            t_up = float(np.clip((z - (cut - 0.055)) / 0.055, 0.0, 1.0))
            front = float(np.clip(-(y - NECK_C) / 0.075, 0.0, 1.0))
            chin_drop = (t_up ** 1.4) * (0.45 + 0.55 * front)
            c_lin = np.array([
                0.15 * (1.0 - 0.45 * chin_drop),
                0.048 * (1.0 - 0.55 * chin_drop),
                0.044 * (1.0 - 0.62 * chin_drop),
            ], float)
            vc = tuple(float(np.clip(c_lin[i] / max(base_lin[i], 1e-6), 0.0, 1.0)) for i in range(3)) + (1.0,)
            vcs.append(vc)
            continue
        else:
            # Hand & wrist (symmetric in left-hand frame via abs(x))
            p = np.array([abs(x), y, z], float)
            rel = p - W_L
            u_along = float(np.dot(rel, d))
            u_palm = float(np.dot(rel, pn))
            # Warm ruddy clay across hand, richer on knuckles & fingers (matching head P1 cheeks/nose)
            t_knuckle = smooth(float(np.clip((u_along - 0.02) / 0.14, 0.0, 1.0)))
            ruddy = 0.88 + 0.12 * t_knuckle
            # Natural clay shading: cuff shadow at wrist, softer palm underside, inter-finger valley occlusion
            cuff_shade = 0.84 + 0.16 * smooth(float(np.clip((u_along + 0.03) / 0.05, 0.0, 1.0)))
            palm_shade = 1.0 - 0.16 * smooth(float(np.clip((u_palm + 0.004) / 0.032, 0.0, 1.0)))
            crease_shade = 1.0
            if u_along > 0.075:
                dists = sorted(dist_to_finger(p, segs) for segs in finger_segs)
                if len(dists) >= 2:
                    # Vertices tucked close to a neighbouring finger get subtle warm crease occlusion
                    d_other = dists[1]
                    t_c = smooth(float(np.clip((d_other - 0.015) / 0.016, 0.0, 1.0)))
                    crease_shade = 0.72 + 0.28 * t_c
            shade = 0.68 * cuff_shade * palm_shade * crease_shade
        c_lin = (base_lin * (1.0 - ruddy) + ruddy_lin * ruddy) * shade
        vc = tuple(float(np.clip(c_lin[i] / max(base_lin[i], 1e-6), 0.0, 1.0)) for i in range(3)) + (1.0,)
        vcs.append(vc)
    body.vc = vcs


# ---------------------------------------------------------------- Blender objects
def to_linear(colour):
    """A colour as screen values (0 to 1, what body.json holds) -> the same colour as linear light, which is what the
    field 'Base Color' and glTF's baseColorFactor hold (the sRGB standard's rule; the lead, B209)."""
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in colour)


def look_colour(where):
    """'config/look.json materials.clay.colourA' -> that key's colour as screen values (0 to 1). The file stands beside
    the config that was given; the key holds '#rrggbb'. A missing file or key stops the build: no second number is kept."""
    file, _, key = where.partition(' ')
    v = json.load(open(os.path.join(os.path.dirname(os.path.abspath(CONFIG)), os.path.basename(file))))
    for k in key.split('.'):
        v = v[k]
    if not (isinstance(v, str) and len(v) == 7 and v[0] == '#'):
        raise SystemExit(f'STOP: {where} is {v!r}, not a colour written as #rrggbb')
    return tuple(int(v[i:i + 2], 16) / 255 for i in (1, 3, 5))


def make_material(slot, colour, use_vcol=False):
    """colour: three numbers of LINEAR light. The body's own 8 materials come here through to_linear (make_objects);
    the stand-ins and the marks of the stills are in no built file and keep the numbers they always had."""
    m = bpy.data.materials.get(slot)
    if m and m.users == 0:
        bpy.data.materials.remove(m)
        m = None
    if m:
        return m
    m = bpy.data.materials.new(slot)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get('Principled BSDF')
    if use_vcol:
        attr_node = nt.nodes.new('ShaderNodeVertexColor')
        attr_node.layer_name = 'Col'
        mix = nt.nodes.new('ShaderNodeMix')
        mix.data_type = 'RGBA'
        mix.blend_type = 'MULTIPLY'
        mix.inputs['Factor'].default_value = 1.0
        mix.inputs['B'].default_value = (*colour, 1.0)
        nt.links.new(attr_node.outputs['Color'], mix.inputs['A'])
        nt.links.new(mix.outputs['Result'], bsdf.inputs['Base Color'])
    else:
        bsdf.inputs['Base Color'].default_value = (*colour, 1)
    bsdf.inputs['Roughness'].default_value = 0.35 if 'metal' in slot else (0.46 if 'tie' in slot else (0.8 if ('skin' in slot or 'clay' in slot) else 0.85))
    bsdf.inputs['Metallic'].default_value = 1.0 if 'metal' in slot else 0.0
    return m


def make_objects():
    objs = {}
    for name, p in PARTS.items():
        slot, what, colour = B['names'][name]
        me = bpy.data.meshes.new(name)
        me.from_pydata([Vector(v) for v in p.v], [], p.f)
        uvl = me.uv_layers.new(name='UVMap')
        k = 0
        for poly, uvs in zip(me.polygons, p.uv):
            for c, li in enumerate(poly.loop_indices):
                uvl.data[li].uv = uvs[c]
        if p.vc:
            col_attr = me.color_attributes.new(name='Col', type='FLOAT_COLOR', domain='CORNER')
            for poly in me.polygons:
                for li in poly.loop_indices:
                    col_attr.data[li].color = p.vc[me.loops[li].vertex_index]
        for poly in me.polygons:
            poly.use_smooth = True
        me.update()
        # Split normals cleanly at sharp cloth folds/hems (>65 deg) and ensure every exported triangle's
        # corner normals agree with its geometric normal (inverted=0 in check_body_winding.py).
        import bmesh as _bm
        bm_n = _bm.new()
        bm_n.from_mesh(me)
        bm_n.edges.ensure_lookup_table()
        bm_n.faces.ensure_lookup_table()
        sharp_cut = math.radians(65.0)
        for e in bm_n.edges:
            if len(e.link_faces) == 2 and e.calc_face_angle(0.0) > sharp_cut:
                e.smooth = False
        bm_n.to_mesh(me)
        bm_n.free()
        me.update()
        # Check actual exported corner_normals per triangle of every polygon; flatten any polygon whose
        # triangle(s) oppose their smoothed corner normals (and triangulate any non-planar quad whose
        # sub-triangles still oppose the quad normal).
        for _pass in range(2):
            me.calc_loop_triangles()
            cn = me.corner_normals
            bad_polys = set()
            for lt in me.loop_triangles:
                l0, l1, l2 = lt.loops
                v0 = me.vertices[me.loops[l0].vertex_index].co
                v1 = me.vertices[me.loops[l1].vertex_index].co
                v2 = me.vertices[me.loops[l2].vertex_index].co
                gn = (v1 - v0).cross(v2 - v0)
                if gn.length < 1e-12:
                    continue
                an = cn[l0].vector + cn[l1].vector + cn[l2].vector
                if an.length > 1e-12 and gn.dot(an) <= 0.0:
                    bad_polys.add(lt.polygon_index)
            if not bad_polys:
                break
            if _pass == 0:
                for pi in bad_polys:
                    me.polygons[pi].use_smooth = False
                me.update()
            else:
                bm_t = _bm.new()
                bm_t.from_mesh(me)
                bm_t.faces.ensure_lookup_table()
                to_tri = [bm_t.faces[pi] for pi in sorted(bad_polys) if pi < len(bm_t.faces) and len(bm_t.faces[pi].verts) > 3]
                if to_tri:
                    res = _bm.ops.triangulate(bm_t, faces=to_tri)
                    for f in res.get('faces', []):
                        f.smooth = False
                bm_t.to_mesh(me)
                bm_t.free()
                me.update()
        if isinstance(colour, str):                                      # the skin: one number, the head's (the lead, Dec 2, 2026)
            colour = look_colour(colour)
        me.materials.append(make_material(slot, to_linear(colour), use_vcol=bool(p.vc)))      # body.json holds screen values
        me.update()
        ob = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(ob)
        if POSE == 'seated':
            groups = {}
            for i, w in enumerate(p.w):
                for b, x in w.items():
                    g = groups.get(b) or groups.setdefault(b, ob.vertex_groups.new(name=b))
                    g.add([i], float(x), 'REPLACE')
        objs[name] = ob
    return objs


def make_armature(objs):
    arm = bpy.data.armatures.new('sal_skeleton')
    ao = bpy.data.objects.new('sal_skeleton', arm)
    bpy.context.scene.collection.objects.link(ao)
    bpy.context.view_layer.objects.active = ao
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm.edit_bones
    made = {}

    def bone(name, head, tail, parent, zdir):
        b = eb.new(name)
        b.head, b.tail = Vector(head), Vector(tail)
        b.align_roll(Vector(zdir))
        if parent:
            b.parent = made[parent]
        made[name] = b
        return b
    hz = LEG['hipZ'] + DZ
    front = (0, -1, 0)
    cy = lambda z: float(TOR(z)[3])
    bone('root', (0, 0, 0), (0, 0, 0.12), None, front)
    bone('hips', (0, 0, hz), (0, 0, TB['hipsBelow'] + DZ), 'root', front)
    bone('spine_1', (0, cy(TB['hipsBelow']), TB['hipsBelow'] + DZ), (0, cy(TB['spine_1Below']), TB['spine_1Below'] + DZ), 'hips', front)
    bone('spine_2', (0, cy(TB['spine_1Below']), TB['spine_1Below'] + DZ), (0, cy(TB['spine_2Below']), TB['spine_2Below'] + DZ), 'spine_1', front)
    nb = (0, NECK_C, B['shirt']['collarBaseZ'] + DZ)
    bone('chest', (0, cy(TB['spine_2Below']), TB['spine_2Below'] + DZ), nb, 'spine_2', front)
    skull = (0, NECK_C, EYE[2] + HEAD['cut'] + 0.03)
    bone('neck', nb, skull, 'chest', front)
    bone('head', skull, (0, NECK_C, EYE[2] + 0.06), 'neck', front)
    for sx, sd in ((1, '_L'), (-1, '_R')):
        m = np.array([sx, 1, 1])
        bone('shoulder' + sd, np.array([ARM['collarBoneFromX'], S_L[1], S_L[2] + 0.02]) * m, S_L * m, 'chest', (0, 0, 1))
        pn = HANDJ['pn'] * m
        bone('upper_arm' + sd, S_L * m, E_L * m, 'shoulder' + sd, pn)
        bone('forearm' + sd, E_L * m, W_L * m, 'upper_arm' + sd, pn)
        bone('hand' + sd, W_L * m, (W_L + FD * 0.1) * m, 'forearm' + sd, pn)
        for f, jts in HANDJ['fingers'].items():
            zd = pn if f != 'thumb' else nrm(HANDJ['pn'] * 0.55 - HANDJ['ts'] * 0.75 + HANDJ['d'] * 0.35) * m
            for i in range(3):
                bone(f'{f}_{i + 1}{sd}', jts[i] * m, jts[i + 1] * m, ('hand' + sd) if i == 0 else f'{f}_{i}{sd}', zd)
        bone('thigh' + sd, LEGJ['hip'] * m, LEGJ['knee'] * m, 'hips', front)
        bone('shin' + sd, LEGJ['knee'] * m, LEGJ['ankle'] * m, 'thigh' + sd, front)
        bone('foot' + sd, LEGJ['ankle'] * m, (LEGJ['ankle'] + LEGJ['fwd'] * 0.18 - [0, 0, 0.03]) * m, 'shin' + sd, (0, 0, 1))
    names = list(made.keys())
    bpy.ops.object.mode_set(mode='OBJECT')
    for ob in objs.values():
        ob.parent = ao
        md = ob.modifiers.new('skeleton', 'ARMATURE')
        md.object = ao
    # the node the head hangs from: midway between the eyes, the head's own axes
    hm = bpy.data.objects.new(B['headMount']['node'], None)
    bpy.context.scene.collection.objects.link(hm)
    hm.parent = ao
    hm.parent_type = 'BONE'
    hm.parent_bone = B['headMount']['bone']
    bpy.context.view_layer.update()
    hm.matrix_world = Matrix.Translation(Vector(EYE)) @ Matrix.Scale(HEAD_K, 4)     # the head's one number lives on this node
    for sd in ('_L', '_R'):
        e = bpy.data.objects.new('sal_hold' + sd, None)
        bpy.context.scene.collection.objects.link(e)
        e.parent = ao
        e.parent_type = 'BONE'
        e.parent_bone = 'hand' + sd
        bpy.context.view_layer.update()
        m = np.array([1 if sd == '_L' else -1, 1, 1])
        e.matrix_world = Matrix.Translation(Vector((W_L + HANDJ['d'] * 0.07 + HANDJ['pn'] * 0.03) * m))
    return ao, names, hm


# ---------------------------------------------------------------- stills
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
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.8, 0.8, 0.82, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = S['world']
    sc.world = w
    L = bpy.data.lights.new('key', 'AREA')
    L.energy, L.size = S['key']['watts'], S['key']['sizeM']
    lo = bpy.data.objects.new('key', L)
    sc.collection.objects.link(lo)
    lo.location = S['key']['at']
    aim(lo, (0, 0, 0.9))


def aim(ob, target):
    d = Vector(target) - ob.location
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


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
    cam.clip_start, cam.clip_end = 0.05, 50
    sc.camera = co
    if size:
        sc.render.resolution_x, sc.render.resolution_y = size
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(co)


def place_head(mount=None):
    for o in HEAD_ROOTS:
        if mount is not None:
            o.parent = mount
            o.matrix_parent_inverse = Matrix()
            o.location = (0, 0, 0)
            o.scale = o.get('fileScale', (1.0, 1.0, 1.0))     # under the node the file has its own size: the node scales it
        else:
            o.location = Vector(EYE)


def table_standin():
    """A plain disc of the table's size and a plain box of the seat's, for the stills only. Never exported."""
    y0 = B['sources']['seatPlaceRoom'][1]
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=TABLE_R, depth=0.09, location=(0, y0, TABLE_Z + B['sources']['railRiseM'] - 0.045))
    t = bpy.context.object
    t.name = 'standin_table'
    t.data.materials.append(make_material('standin_table', (0.12, 0.3, 0.16)))
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.02, SEAT_Z / 2))
    s = bpy.context.object
    s.name = 'standin_seat'
    s.scale = (0.46, 0.44, SEAT_Z)
    s.data.materials.append(make_material('standin_seat', (0.3, 0.2, 0.13)))
    return [t, s]


def cards_standin():
    """Three plain cards at the hold point of his left hand, backs to the player, for the seated stills only (the cards
    are the table's things). Never exported; hidden again before the action strips."""
    bpy.context.view_layer.update()
    h = [o for o in bpy.data.objects if o.name == 'sal_hold_L'][0].matrix_world.translation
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


def cards_laid_standin():
    """The same three plain cards lying on the table before his left hand, backs up, for the action strips only: drawn
    at the steps where the record says his cards are down (between `cardsDown` and `cardsUp`), so that the one who
    looks at a strip sees where his cards are. Never exported."""
    S = B['stills']['cards']
    out = []
    m = [x for x in bpy.data.materials if x.name == 'standin_card'][0]
    z = TABLE_Z + B['sources']['railRiseM'] + 0.002
    for i, deg in enumerate(S['fanDeg']):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0.13 + 0.012 * i, -0.47, z + 0.0014 * i), rotation=(0, 0, math.radians(deg / 2)))
        o = bpy.context.object
        o.name = f'standin_card_laid_{i}'
        o.scale = (S['sizeM'][0], S['sizeM'][1], 0.0012)
        o.data.materials.append(m)
        o.hide_render = True
        out.append(o)
    return out


# ---------------------------------------------------------------- run
build_trunk_clothes()
build_legs()
build_arms()
build_neck()
paint_sal_body_skin()
OBJS = make_objects()
REC['parts'] = {}
for name, ob in OBJS.items():
    me = ob.data
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    co = np.array([v.co for v in me.vertices])
    REC['parts'][name] = {'slot': B['names'][name][0], 'points': len(me.vertices), 'triangles': tris,
                          'min': [round(float(x), 4) for x in co.min(0)], 'max': [round(float(x), 4) for x in co.max(0)]}
allco = np.vstack([np.array([v.co for v in o.data.vertices]) for o in OBJS.values()])
REC['sizes'] = {
    'standingM (config share x vinceStandingM)': round(H, 4), 'eyeZ': round(float(EYE[2]), 4), 'headTopZ': round(float(EYE[2] + HEAD['top']), 4),
    'standingBuiltM (the eyes held, the head at headMount.scale)': round(STANDING_BUILT, 4), 'headScale': HEAD_K,
    'trunkMoveSeatedM': round(DZ, 4), 'bodyLowestZ': round(float(allco[:, 2].min()), 4), 'bodyHighestZ': round(float(allco[:, 2].max()), 4),
    'acrossShouldersM': round(float(np.ptp(np.array([v.co for v in OBJS['sal_jacket'].data.vertices])[:, 0])), 4),
    'acrossHandsM': round(float(np.ptp(np.array([v.co for v in OBJS['sal_body'].data.vertices])[:, 0])), 4),
    'trunkDepthM': round(float(np.ptp(np.array([v.co for v in OBJS['sal_jacket'].data.vertices])[:, 1])), 4),
    'handLengthM (wrist to the tip of the middle finger)': round(float(np.linalg.norm(HANDJ['fingers']['middle'][3] - W_L)), 4),
    'neckMiddleY': round(float(NECK_C), 4),
}
REC['totals'] = {'points': int(sum(p['points'] for p in REC['parts'].values())), 'triangles': int(sum(p['triangles'] for p in REC['parts'].values())),
                 'meshes': len(OBJS), 'materialSlots': len(set(p['slot'] for p in REC['parts'].values()))}
os.makedirs(OUT, exist_ok=True)
tag = f'{POSE}.{LEVEL}' + (f'.hip{HIP_TRY}' if HIP_TRY else '')

ARMO = None
if POSE == 'seated':
    ARMO, BONES, MOUNT = make_armature(OBJS)
    REC['bones'] = {'count': len(BONES), 'names': BONES}
    REC['headMount'] = {'node': MOUNT.name, 'bone': B['headMount']['bone'], 'at': [round(float(x), 4) for x in EYE], 'scale': HEAD_K}
    if OPT.get('actions'):
        sys.path.insert(0, HERE)
        import actions
        actions.run(globals())

if OPT.get('export') and POSE == 'seated' and not HIP_TRY:
    for o in bpy.data.objects:
        o.select_set(o in OBJS.values() or o is ARMO or o.parent is ARMO)
    glb = os.path.join(OUT, f'sal-body.{LEVEL}.glb')
    kw = dict(filepath=glb, export_format='GLB', use_selection=True, export_apply=False, export_yup=True,
              export_skins=True, export_morph=False, export_extras=True)
    kw.update(export_animations=False)          # actions.py writes the animations into the file itself, as STEP keys
    bpy.ops.export_scene.gltf(**kw)
    REC['export'] = {'file': glb, 'bytes': os.path.getsize(glb)}
    if OPT.get('actions'):
        import actions
        actions.after_export(globals(), glb)

if OPT.get('stills'):
    setup_render()
    st = os.path.join(OUT, 'stills')
    os.makedirs(st, exist_ok=True)
    extra = []
    if POSE == 'seated':
        place_head(MOUNT)
        extra = table_standin()
        if OPT.get('actions'):
            actions.pose_home(globals())       # the seated stills show him in the home pose, forearms on the rail
            cards = cards_standin()
            extra += cards
    else:
        place_head()
    S = B['stills']
    mid = (EYE[2] + HEAD['top']) / 2 if POSE == 'standing' else 0.86
    o = S['orthoM']
    if POSE == 'standing':
        shot(f'{st}/{tag}.front.png', (0, -6, mid), (0, 0, mid), ortho=o)
        shot(f'{st}/{tag}.side.png', (-6, 0, mid), (0, 0, mid), ortho=o)
        shot(f'{st}/{tag}.back.png', (0, 6, mid), (0, 0, mid), ortho=o)
    elif OPT.get('reachStills'):
        # pictures for Brandon's choice of Sal's reach (the lead, B108): the poses named in a list, each from room.v1's eye,
        # with the pile's place, the two places his hands are sent to on its far edge, the ashtray's place and the
        # player's money's place marked flat on the table stand-in. Nothing of this is exported or joined to the game.
        ey = -(S['youSeatRoomZ'] - B['sources']['seatPlaceRoom'][1])
        for o in cards:
            o.hide_render = True
        y0 = B['sources']['seatPlaceRoom'][1]
        top = TABLE_Z + B['sources']['railRiseM']
        RS = json.load(open(OPT['reachStills']))
        for name, r, x, z, col in RS['marks']:
            bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=r, depth=0.002, location=(x, -(z - y0), top + (0.003 if r < 0.05 else 0.001)))
            bpy.context.object.name = 'mark_' + name
            bpy.context.object.data.materials.append(make_material('mark_' + name, tuple(col)))
        pv = math.radians(S['v1PitchDeg'])
        fs = C['formats']['seatStill']
        hfov = math.degrees(2 * math.atan(math.tan(math.radians(C['formats']['seatFovDegrees']) / 2) * fs['width'] / fs['height']))
        for name, file in RS['shots']:
            actions.pose_home(globals(), name)
            shot(os.path.join(os.path.dirname(OPT['reachStills']), file), (0, ey, C['seat']['eyeHeightM']),
                 (0, ey + math.cos(pv), C['seat']['eyeHeightM'] + math.sin(pv)), fov=hfov, size=(RS['width'], round(RS['width'] * fs['height'] / fs['width'])))
            if RS.get('side'):
                shot(os.path.join(os.path.dirname(OPT['reachStills']), file.replace('.png', '.side.png')), (-6, -0.5, 0.8), (0, -0.5, 0.8), ortho=2.0, size=(860, 700))
    elif OPT.get('neckStills'):
        # the neck close, four views, for the measure of the gap between skin and collar: no part of the full build
        ey = -(S['youSeatRoomZ'] - B['sources']['seatPlaceRoom'][1])
        nk = (0.0, -0.085, EYE[2] - B['shirt']['collarBelowEyesM'] + 0.02)
        nd = OPT['neckStills']
        os.makedirs(nd, exist_ok=True)
        shot(f'{nd}/neck.eye.png', (0, ey, C['seat']['eyeHeightM']), nk, fov=11, size=(640, 440))
        shot(f'{nd}/neck.front.png', (0, -6, nk[2]), nk, ortho=0.40, size=(640, 440))
        shot(f'{nd}/neck.right.png', (-6, nk[1], nk[2]), nk, ortho=0.40, size=(640, 440))
        shot(f'{nd}/neck.left.png', (6, nk[1], nk[2]), nk, ortho=0.40, size=(640, 440))
        # the head turned as the faces' code turns it live (src/faces/CONTRACT.md: the bone neck takes neckShare, the bone head
        # the rest), laid on the home pose: --neckTurn=<yaw>,<down>;<yaw>,<down>... , from the player's eye and the front
        for w in [w for w in str(OPT.get('neckTurn') or '').split(';') if w]:
            yaw, down = [float(v) for v in w.split(',')]
            ns = C['faces']['live']['neckShare']
            keep = {n: ARMO.pose.bones[n].matrix_basis.copy() for n in ('neck', 'head')}
            for name, share in (('neck', ns), ('head', 1.0 - ns)):
                pb = ARMO.pose.bones[name]
                piv = pb.matrix.translation.copy()
                R = Matrix.Rotation(math.radians(yaw * share), 4, 'Z') @ Matrix.Rotation(math.radians(down * share), 4, 'X')
                pb.matrix = Matrix.Translation(piv) @ R @ Matrix.Translation(-piv) @ pb.matrix
                bpy.context.view_layer.update()
            t = f'y{yaw:g}d{down:g}'
            shot(f'{nd}/neck.eye.{t}.png', (0, ey, C['seat']['eyeHeightM']), nk, fov=11, size=(640, 440))
            shot(f'{nd}/neck.front.{t}.png', (0, -6, nk[2]), nk, ortho=0.40, size=(640, 440))
            for n, m in keep.items():
                ARMO.pose.bones[n].matrix_basis = m
            bpy.context.view_layer.update()
    else:
        ey = -(S['youSeatRoomZ'] - B['sources']['seatPlaceRoom'][1])
        shot(f'{st}/{tag}.seat.png', (0, ey, C['seat']['eyeHeightM']), (0, -0.1, 1.02), fov=34, size=(860, 860))
        shot(f'{st}/{tag}.front.png', (0, -6, 0.95), (0, 0, 0.95), ortho=1.5, size=(860, 860))
        shot(f'{st}/{tag}.side.png', (-6, -0.2, 0.8), (0, -0.2, 0.8), ortho=1.7, size=(860, 860))
        shot(f'{st}/{tag}.back.png', (0, 6, 0.95), (0, 0, 0.95), ortho=1.5, size=(860, 860))      # from behind (the collar's rim on the nape)
        shot(f'{st}/{tag}.threeq.png', (-1.3, -1.9, 1.5), (0, -0.15, 0.95), fov=30, size=(860, 860))
        # the view room.v1 (the picture V1): the room's own camera numbers
        pv = math.radians(S['v1PitchDeg'])
        fs = C['formats']['seatStill']
        hfov = math.degrees(2 * math.atan(math.tan(math.radians(C['formats']['seatFovDegrees']) / 2) * fs['width'] / fs['height']))
        shot(f'{st}/{tag}.v1cam.png', (0, ey, C['seat']['eyeHeightM']), (0, ey + math.cos(pv), C['seat']['eyeHeightM'] + math.sin(pv)),
             fov=hfov, size=(1360, round(1360 * fs['height'] / fs['width'])))
        if OPT.get('actions') and OPT.get('strips'):
            # the stand-in cards ride his left hand through the strips, and are drawn only where that hand holds cards
            bpy.context.view_layer.update()
            hold = [o for o in bpy.data.objects if o.name == 'sal_hold_L'][0]
            for o in cards:
                mw = o.matrix_world.copy()
                o.parent = hold
                o.matrix_parent_inverse = hold.matrix_world.inverted()
                o.matrix_world = mw
            actions.stills(globals(), shot, st, cards=cards, laid=cards_laid_standin())

# The record holds no time and no clock: the same source must give the same record, byte for byte, on every machine (the
# scene pins the record's sha256). MEASURED Dec 2, 2026, 6:37 PM MT: two builds of one commit differed in the one key
# `seconds` (270.5 and 254.7), the build's own wall time. It is printed here and kept out of the file.
json.dump(REC, open(os.path.join(OUT, f'record.{tag}.json'), 'w'), indent=1)
print('RECORD', json.dumps(dict({k: REC[k] for k in ('totals', 'sizes')}, seconds=round(time.time() - T0, 1))))

# pipeline/blender/look/cigar_hold.py <head.glb> ... [--json=path] [--mix=name:shape=v,shape=v ...] : how the cigar is held, read from outside the ride.
# Needs numpy and scipy; about 6 s a file. It prints numbers and holds nothing (no bar is set in it).
#
# For jawOpen 0, 0.25, 0.5, 0.75, 1 and each of the 15 speech shapes at 1, every one with sal_cigarClench 1,
# on the file's own points, shapes and rideM (the cigar is moved by the file's ride, as the game moves it):
#   near : the cigar's own mesh points against the nearest place on the skin (_PART 0), as cigar_skin.py reads it:
#          the least distance of a point not in the flesh; the count in the flesh (a ray to the front crosses the
#          skin an odd number of times) and the deepest of them.
#   rays : from each of the same mesh points, one ray straight out from the cigar's middle line (its own outward
#          direction), at most 30 mm long. The skin's outer face met first = free, that far. The skin's inner face
#          met first = the point is in the flesh, that deep along the ray. Nothing met = free.
#   ring : a fine ring of rays round the cigar where it crosses the lips (36 round, every 1 mm from 8 mm inside
#          its place, or from where the cigar reaches its full width if its held end stops short of that, to 6 mm
#          outside), each from the middle line straight out. The flesh's face is met d from the
#          middle line: the cigar's own face is d - radius clear of it (negative: bedded that deep in the flesh).
#          For each direction round the cigar the least along that run; then the middle value of the quarter that looks DOWN (to the lower
#          lip), UP (to the upper lip), to the mouth's CORNER and to the mouth's MIDDLE. "gap under" is the open
#          slit between the cigar and the lower lip; it is what a viewer sees as a hole under the cigar.
#          For rays and ring the flesh is closed by the mouth's inner wall (_PART 5) as well as the skin, so a
#          start inside the mouth's hollow is free and a start inside a lip is in the flesh.
#   front: the mouth as seen straight from the front (a grid of 0.5 mm, 56 mm wide and 80 mm tall round the cigar,
#          every part of the head and the cigar drawn, the nearest wins). "Inside seen" is a place where the first
#          thing met is teeth, gums, tongue or the mouth's inner wall. under = the inside seen straight under the
#          cigar's lower edge (the tallest run in mm, and the area in mm2), over = the same above its upper edge;
#          then all the inside seen in the window, the cigar's own area seen, and which part shows under it.
#          The cigar's held end (behind the lip line) is seen through the open mouth with the inside over and under
#          it; the second table gives the same reads only beside the part of the cigar in front of the lip line.
#          The ring's radius is the cigar's widest (its band, 15.62 mm on Sal's); where it crosses the lips it is
#          14.88 mm, so every ring number reads 0.74 mm deeper than it is, the same on every row and every head.
#   teeth: for the upper and the lower row, the teeth's own points inside the cigar's round body (count, deepest),
#          the cigar's mesh points inside a tooth, and the least clear distance from a tooth point to the cigar's face.
#   --mix rows are read after the 20 rows.
#   Rays that meet nothing inside 30 mm are written as 30.
import json, struct, sys, numpy as np
from scipy.spatial import cKDTree

REACH = 0.030
VIS = ['viseme_sil', 'viseme_PP', 'viseme_FF', 'viseme_TH', 'viseme_DD', 'viseme_kk', 'viseme_CH', 'viseme_SS', 'viseme_nn', 'viseme_RR',
       'viseme_aa', 'viseme_E', 'viseme_I', 'viseme_O', 'viseme_U']
POSES = [('jawOpen %g' % x, {'jawOpen': x} if x else {}) for x in (0, 0.25, 0.5, 0.75, 1)] + [(v + ' 1', {v: 1.0}) for v in VIS]
CT = {5126: ('f4', 4), 5123: ('u2', 2), 5125: ('u4', 4), 5121: ('u1', 1), 5120: ('i1', 1), 5122: ('i2', 2)}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def load(p):
    b = open(p, 'rb').read()
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    o = 20 + n
    m = struct.unpack('<I', b[o:o + 4])[0]
    return j, b[o + 8:o + 8 + m]


def acc(j, bn, i):
    a = j['accessors'][i]
    dt, sz = CT[a['componentType']]
    nc = NC[a['type']]
    if 'bufferView' in a:
        bv = j['bufferViews'][a['bufferView']]
        off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        st = bv.get('byteStride', sz * nc)
        if st == sz * nc:
            arr = np.frombuffer(bn, dtype='<' + dt, count=a['count'] * nc, offset=off).reshape(a['count'], nc)
        else:
            arr = np.stack([np.frombuffer(bn, dtype='<' + dt, count=nc, offset=off + k * st) for k in range(a['count'])])
        arr = arr.astype(np.float64 if dt == 'f4' else np.int64)
    else:
        arr = np.zeros((a['count'], nc))
    if 'sparse' in a:
        s = a['sparse']
        bi = j['bufferViews'][s['indices']['bufferView']]
        idx = np.frombuffer(bn, dtype='<' + CT[s['indices']['componentType']][0], count=s['count'], offset=bi.get('byteOffset', 0) + s['indices'].get('byteOffset', 0))
        bvv = j['bufferViews'][s['values']['bufferView']]
        val = np.frombuffer(bn, dtype='<' + dt, count=s['count'] * nc, offset=bvv.get('byteOffset', 0) + s['values'].get('byteOffset', 0)).reshape(-1, nc)
        arr = arr.copy()
        arr[idx] = val
    return arr


def local(n):
    if 'matrix' in n:
        return np.array(n['matrix']).reshape(4, 4).T
    M = np.eye(4)
    if 'rotation' in n:
        x, y, z, w = n['rotation']
        M[:3, :3] = [[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                     [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]
    if 'scale' in n:
        M[:3, :3] = M[:3, :3] * np.array(n['scale'])
    if 'translation' in n:
        M[:3, 3] = n['translation']
    return M


def world(j, i):
    par = {c: k for k, n in enumerate(j['nodes']) for c in n.get('children', [])}
    M = local(j['nodes'][i])
    while i in par:
        i = par[i]
        M = local(j['nodes'][i]) @ M
    return M


def tf(M, P):
    return P @ M[:3, :3].T + M[:3, 3]


def closest(P, A, B, C):
    """the nearest place on each triangle to each point (rows go together)."""
    ab, ac, ap = B - A, C - A, P - A
    d1, d2 = (ab * ap).sum(1), (ac * ap).sum(1)
    bp = P - B
    d3, d4 = (ab * bp).sum(1), (ac * bp).sum(1)
    cp = P - C
    d5, d6 = (ab * cp).sum(1), (ac * cp).sum(1)
    vc, vb, va = d1 * d4 - d3 * d2, d5 * d2 - d1 * d6, d3 * d6 - d5 * d4
    e = lambda x: np.where(np.abs(x) < 1e-30, 1e-30, x)
    den = e(va + vb + vc)
    Q = A + ab * (vb / den)[:, None] + ac * (vc / den)[:, None]
    def put(mask, val):
        Q[mask] = val[mask]
    put((va <= 0) & ((d4 - d3) >= 0) & ((d5 - d6) >= 0), B + (C - B) * ((d4 - d3) / e((d4 - d3) + (d5 - d6)))[:, None])
    put((vb <= 0) & (d2 >= 0) & (d6 <= 0), A + ac * (d2 / e(d2 - d6))[:, None])
    put((vc <= 0) & (d1 >= 0) & (d3 <= 0), A + ab * (d1 / e(d1 - d3))[:, None])
    put((d6 >= 0) & (d5 <= d6), C)
    put((d3 >= 0) & (d4 <= d3), B)
    put((d1 <= 0) & (d2 <= 0), A)
    return Q


def first_hit(O, D, A, B, C, reach=REACH):
    """for each ray (start O, unit direction D): how far to the first triangle, and +1 if its outer face is met,
    -1 if its inner face is met, 0 if nothing is met inside the reach."""
    far = np.full(len(O), np.inf)
    face = np.zeros(len(O))
    e1, e2 = B - A, C - A
    nrm = np.cross(e1, e2)
    for s in range(0, len(O), 128):
        o, d = O[s:s + 128, None, :], D[s:s + 128, None, :]
        p = np.cross(d, e2[None])
        det = (e1[None] * p).sum(2)
        ok = np.abs(det) > 1e-14
        inv = 1.0 / np.where(ok, det, 1.0)
        tv = o - A[None]
        u = (tv * p).sum(2) * inv
        q = np.cross(tv, e1[None])
        v = (d * q).sum(2) * inv
        t = (e2[None] * q).sum(2) * inv
        hit = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-7) & (t <= reach)
        t = np.where(hit, t, np.inf)
        k = t.argmin(1)
        tt = t[np.arange(len(k)), k]
        far[s:s + 128] = tt
        side = -np.sign((nrm[k] * D[s:s + 128]).sum(1))
        face[s:s + 128] = np.where(np.isfinite(tt), side, 0)
    return far, face


def read(path):
    j, bn = load(path)
    names = {n.get('name'): i for i, n in enumerate(j['nodes'])}
    hn, cn = j['nodes'][names['head']], j['nodes'][names['cigar']]
    hm = j['meshes'][hn['mesh']]
    tn = hm['extras']['targetNames']
    Vs, Ts, Ps, Ds, base = [], [], [], [], 0
    for pr in hm['primitives']:
        v = acc(j, bn, pr['attributes']['POSITION'])
        Vs.append(v)
        Ts.append(acc(j, bn, pr['indices']).reshape(-1, 3) + base)
        Ps.append(acc(j, bn, pr['attributes']['_PART'])[:, 0])
        Ds.append([acc(j, bn, t['POSITION']) for t in pr['targets']])
        base += len(v)
    V, T, part = np.vstack(Vs), np.vstack(Ts), np.concatenate(Ps)
    D = {k: np.vstack([d[i] for d in Ds]) for i, k in enumerate(tn)}
    Mh, Mc = world(j, names['head']), world(j, names['cigar'])
    Cg = tf(Mc, np.vstack([acc(j, bn, pr['attributes']['POSITION']) for pr in j['meshes'][cn['mesh']]['primitives']]))
    Cv, Ct, base = [], [], 0
    for pr in j['meshes'][cn['mesh']]['primitives']:
        v = acc(j, bn, pr['attributes']['POSITION'])
        Cv.append(v)
        Ct.append(acc(j, bn, pr['indices']).reshape(-1, 3) + base)
        base += len(v)
    tp = part[T].max(1).astype(int)                       # a triangle that joins skin and inner wall counts as inner wall
    return dict(V=V, T=T[tp == 0], TF=T[(tp == 0) | (tp == 5)], TA=T, TAp=tp, part=part.astype(int), D=D, Mh=Mh, Cg=Cg, CT=np.vstack(Ct), a0=Mc[:3, 3].copy(),
                ride=cn['extras']['rideM'], names=tn)


PART_NAME = {0: 'skin', 1: 'upper teeth', 2: 'lower teeth', 3: 'tongue', 4: 'gums', 5: 'inner wall', 9: 'cigar'}


def front_view(X, T, label, centre, half_w=0.028, half_h=0.040, step=0.0005):
    """what is seen straight from the front: for each place of the grid the label of the nearest triangle (-1: nothing)."""
    nx, ny = int(round(2 * half_w / step)), int(round(2 * half_h / step))
    x0, y0 = centre[0] - half_w + step / 2, centre[1] - half_h + step / 2
    zb = np.full((ny, nx), -np.inf)
    lab = np.full((ny, nx), -1, int)
    P = X[T]
    lo, hi = P[:, :, :2].min(1), P[:, :, :2].max(1)
    use = np.where((hi[:, 0] >= x0) & (lo[:, 0] <= x0 + nx * step) & (hi[:, 1] >= y0) & (lo[:, 1] <= y0 + ny * step))[0]
    for k in use:
        a, b, c = P[k]
        i0, i1 = max(int(np.ceil((lo[k, 0] - x0) / step)), 0), min(int(np.floor((hi[k, 0] - x0) / step)), nx - 1)
        j0, j1 = max(int(np.ceil((lo[k, 1] - y0) / step)), 0), min(int(np.floor((hi[k, 1] - y0) / step)), ny - 1)
        if i1 < i0 or j1 < j0:
            continue
        den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(den) < 1e-18:
            continue
        gx, gy = np.meshgrid(x0 + np.arange(i0, i1 + 1) * step, y0 + np.arange(j0, j1 + 1) * step)
        w1 = ((b[1] - c[1]) * (gx - c[0]) + (c[0] - b[0]) * (gy - c[1])) / den
        w2 = ((c[1] - a[1]) * (gx - c[0]) + (a[0] - c[0]) * (gy - c[1])) / den
        w3 = 1 - w1 - w2
        z = w1 * a[2] + w2 * b[2] + w3 * c[2]
        sub = zb[j0:j1 + 1, i0:i1 + 1]
        m = (w1 >= 0) & (w2 >= 0) & (w3 >= 0) & (z > sub)
        sub[m] = z[m]
        lab[j0:j1 + 1, i0:i1 + 1][m] = label[k]
    return lab


def read_front(lab, step=0.0005):
    """the runs of the mouth's inside straight under and straight over the cigar, column by column."""
    inside = (lab >= 1) & (lab <= 5)
    cig = lab >= 8                                     # 9: the cigar in front of the lip line; 8: its held end, behind it
    under, over, parts = [], [], {}
    under_out, over_out, parts_out = [], [], {}        # the same, only beside the part of the cigar in front of the lip line
    for i in range(lab.shape[1]):
        rows = np.where(cig[:, i])[0]
        if not len(rows):
            continue
        out_lo, out_hi = lab[rows.min(), i] == 9, lab[rows.max(), i] == 9
        j, n = rows.min() - 1, 0                       # row 0 is the lowest
        while j >= 0 and inside[j, i]:
            parts[int(lab[j, i])] = parts.get(int(lab[j, i]), 0) + 1
            if out_lo:
                parts_out[int(lab[j, i])] = parts_out.get(int(lab[j, i]), 0) + 1
            n, j = n + 1, j - 1
        under.append(n)
        under_out.append(n if out_lo else 0)
        j, n = rows.max() + 1, 0
        while j < lab.shape[0] and inside[j, i]:
            if out_hi:
                parts_out[int(lab[j, i]) + 10] = parts_out.get(int(lab[j, i]) + 10, 0) + 1
            n, j = n + 1, j + 1
        over.append(n)
        over_out.append(n if out_hi else 0)
    mm, mm2 = step * 1000, (step * 1000) ** 2
    return dict(under_tallest_mm=round(max(under, default=0) * mm, 1), under_mm2=round(sum(under) * mm2, 1),
                over_tallest_mm=round(max(over, default=0) * mm, 1), over_mm2=round(sum(over) * mm2, 1),
                under_out_tallest_mm=round(max(under_out, default=0) * mm, 1), under_out_mm2=round(sum(under_out) * mm2, 1),
                over_out_tallest_mm=round(max(over_out, default=0) * mm, 1), over_out_mm2=round(sum(over_out) * mm2, 1),
                under_out_parts_mm2={PART_NAME[k]: round(v * mm2, 1) for k, v in sorted(parts_out.items()) if k < 10},
                over_out_parts_mm2={PART_NAME[k - 10]: round(v * mm2, 1) for k, v in sorted(parts_out.items()) if k >= 10},
                inside_seen_mm2=round(float(inside.sum()) * mm2, 1), cigar_seen_mm2=round(float(cig.sum()) * mm2, 1),
                under_parts_mm2={PART_NAME[k]: round(v * mm2, 1) for k, v in sorted(parts.items())})


def measure(path, ride=None, poses=None, g=None):
    """ride: another ride to try in place of the file's own (shape -> [x, y, z] m, the file's frame); poses: other rows."""
    g = g or read(path)
    if ride is not None:
        g = dict(g, ride=ride)
    Cg, a0 = g['Cg'], g['a0']
    # the cigar's middle line: the long direction of its own points, turned to point out of the mouth (to the front)
    mid = Cg.mean(0)
    ax = np.linalg.svd(Cg - mid)[2][0]
    if ax[2] < 0:
        ax = -ax
    t = (Cg - a0) @ ax
    radial = (Cg - a0) - t[:, None] * ax
    off = np.median(radial, axis=0)                      # the node's place is on the middle line; this is ~0
    radial = radial - off
    rad = np.linalg.norm(radial, axis=1)
    R = float(np.percentile(rad, 90))
    out_dir = radial / np.maximum(rad, 1e-9)[:, None]
    prof_t = np.array(sorted(set(np.round(t, 4))))
    prof_r = np.array([rad[np.abs(t - x) < 2e-4].max() for x in prof_t])   # the cigar's radius at each of its rings
    up0 = np.array([0, 1.0, 0])                         # the file's frame: Y up, +Z front, +X his left
    hz = np.cross(up0, ax); hz /= np.linalg.norm(hz)    # along the lips, toward his left (the mouth's corner)
    if hz[0] < 0:
        hz = -hz
    up = np.cross(ax, hz); up /= np.linalg.norm(up)
    if up[1] < 0:
        up = -up
    ang = np.arange(36) * (2 * np.pi / 36)
    # the ring is read where the cigar is at its full width: from 8 mm inside the lips, or from the cigar's second ring
    # (the end of its narrow first ring) when the held end stops short of that. A head whose cigar goes 24 mm in reads as before.
    ring_from = max(-0.008, float(np.ceil(prof_t[1] * 1000 - 1e-6)) / 1000) if len(prof_t) > 1 else -0.008
    runs = np.arange(ring_from, 0.0061, 0.001)
    rd = np.cos(ang)[:, None] * hz[None] + np.sin(ang)[:, None] * up[None]            # 36 directions round the cigar
    RO = (a0 + off)[None, None] + runs[None, :, None] * ax[None, None] + R * rd[:, None, :]   # 36 x 15 starts on its surface
    RD = np.repeat(rd[:, None, :], len(runs), 1)
    quarter = {'down': np.sin(ang) < -0.7, 'up': np.sin(ang) > 0.7, 'corner': np.cos(ang) > 0.7, 'middle': np.cos(ang) < -0.7}
    rows = []
    for label, w in (poses or POSES):
        w = dict(w, sal_cigarClench=w.get('sal_cigarClench', 1.0))
        if any(k not in g['names'] for k in w):
            rows.append(dict(pose=label, missing=[k for k in w if k not in g['names']]))
            continue
        X, mv = g['V'].copy(), np.zeros(3)
        for k, x in w.items():
            X = X + x * g['D'][k]
            mv = mv + x * np.array(g['ride'].get(k, [0, 0, 0]))
        X = tf(g['Mh'], X)
        A, B, C = X[g['T'][:, 0]], X[g['T'][:, 1]], X[g['T'][:, 2]]
        Cp = Cg + mv
        # near: the nearest place, and in the flesh or not by a ray to the front
        cen = (A + B + C) / 3
        K = 150
        _, nb = cKDTree(cen).query(Cp, k=K)
        pi, ti = np.repeat(np.arange(len(Cp)), K), nb.reshape(-1)
        d = np.linalg.norm(Cp[pi] - closest(Cp[pi], A[ti], B[ti], C[ti]), axis=1).reshape(-1, K).min(1)
        cnt = np.zeros(len(Cp), int)
        for i, pt in enumerate(Cp):
            cr = lambda a, b: (b[:, 0] - a[:, 0]) * (pt[1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (pt[0] - a[:, 0])
            c1, c2, c3 = cr(A, B), cr(B, C), cr(C, A)
            k = np.where(((c1 > 0) & (c2 > 0) & (c3 > 0)) | ((c1 < 0) & (c2 < 0) & (c3 < 0)))[0]
            if len(k):
                nn = np.cross(B[k] - A[k], C[k] - A[k])
                zz = A[k][:, 2] + ((A[k][:, 0] - pt[0]) * nn[:, 0] + (A[k][:, 1] - pt[1]) * nn[:, 1]) / np.where(np.abs(nn[:, 2]) < 1e-18, 1e-18, nn[:, 2])
                cnt[i] = (zz > pt[2]).sum()
        under = cnt % 2 == 1
        # only the triangles near the mouth are needed for the rays
        Af, Bf, Cf = X[g['TF'][:, 0]], X[g['TF'][:, 1]], X[g['TF'][:, 2]]
        keep = np.linalg.norm((Af + Bf + Cf) / 3 - (a0 + mv), axis=1) < 0.075
        Ak, Bk, Ck = Af[keep], Bf[keep], Cf[keep]
        far, face = first_hit(Cp, out_dir, Ak, Bk, Ck)
        free = np.where(face > 0, far, REACH)
        inf = face < 0
        # from the middle line outward: the flesh's face is met d from the middle line, so the cigar's own face stands
        # d - R clear of it (negative: bedded that deep). The middle line itself in the flesh reads -R.
        rf, rface = first_hit((RO - R * RD + mv).reshape(-1, 3), RD.reshape(-1, 3), Ak, Bk, Ck, reach=REACH + R)
        signed = np.where(rface > 0, rf - R, np.where(rface < 0, -R, REACH)).reshape(36, len(runs))
        least = signed.min(1)                              # for each direction round the cigar, along its run through the lips
        row = dict(pose=label, ride_mm=[round(float(x) * 1000, 1) for x in mv],
                   near_least_mm=round(float(d[~under].min()) * 1000, 2), near_under=int(under.sum()), near_deepest_mm=round(float(-d[under].max()) * 1000, 2) if under.any() else 0.0,
                   rays_least_mm=round(float(free[~inf].min()) * 1000, 2), rays_in=int(inf.sum()), rays_deepest_mm=round(float(-far[inf].max()) * 1000, 2) if inf.any() else 0.0,
                   rays_in_past_the_lips=int((inf & (t > 0.006)).sum()),
                   near_under_in_front_of_the_lip_line=int((under & (t >= 0)).sum()),
                   near_under_along_mm=sorted(round(float(x) * 1000, 1) for x in t[under]), rays_in_along_mm=sorted(round(float(x) * 1000, 1) for x in t[inf]))
        for q, m in quarter.items():
            row['gap_' + q + '_mm'] = round(float(np.median(least[m])) * 1000, 2)
            row['gap_' + q + '_worst_mm'] = round(float(least[m].max()) * 1000, 2)
        row['ring_in_flesh'] = int((signed < 0).sum())
        row['ring_deepest_mm'] = round(float(signed.min()) * 1000, 2) if (signed < 0).any() else 0.0
        # the teeth (the collar moves lips, not teeth): the teeth's own points inside the cigar's round body, and the
        # cigar's own mesh points inside a tooth (a ray to the front crosses that row of teeth an odd number of times)
        teeth = {}
        for pn, nm in ((1, 'upper'), (2, 'lower')):
            TP = X[g['part'] == pn]
            tt = (TP - a0 - off - mv) @ ax
            dr = np.linalg.norm((TP - a0 - off - mv) - tt[:, None] * ax, axis=1)
            body = (tt >= t.min()) & (tt <= t.max())
            Rl = np.interp(tt, prof_t, prof_r)                 # the cigar's own radius there (it narrows at both ends)
            ins = body & (dr < Rl)
            TT = g['TA'][g['TAp'] == pn]
            A2, B2, C2 = X[TT[:, 0]], X[TT[:, 1]], X[TT[:, 2]]
            cin = 0
            for pt in Cp:
                cr = lambda a_, b_: (b_[:, 0] - a_[:, 0]) * (pt[1] - a_[:, 1]) - (b_[:, 1] - a_[:, 1]) * (pt[0] - a_[:, 0])
                c1, c2, c3 = cr(A2, B2), cr(B2, C2), cr(C2, A2)
                k = np.where(((c1 > 0) & (c2 > 0) & (c3 > 0)) | ((c1 < 0) & (c2 < 0) & (c3 < 0)))[0]
                if len(k):
                    nn = np.cross(B2[k] - A2[k], C2[k] - A2[k])
                    zz = A2[k][:, 2] + ((A2[k][:, 0] - pt[0]) * nn[:, 0] + (A2[k][:, 1] - pt[1]) * nn[:, 1]) / np.where(np.abs(nn[:, 2]) < 1e-18, 1e-18, nn[:, 2])
                    cin += int((zz > pt[2]).sum() % 2)
            teeth[nm] = dict(tooth_points_in_the_cigar=int(ins.sum()), deepest_mm=round(float((Rl - dr)[ins].max()) * 1000, 2) if ins.any() else 0.0,
                             along_mm=[round(float(tt[ins].min()) * 1000, 1), round(float(tt[ins].max()) * 1000, 1)] if ins.any() else [],
                             least_clear_mm=round(float((dr - Rl)[body].min()) * 1000, 2) if body.any() else None, cigar_points_in_a_tooth=cin)
        row['teeth'] = teeth
        allX = np.vstack([X, Cp])
        allT = np.vstack([g['TA'], g['CT'] + len(X)])
        row['front'] = read_front(front_view(allX, allT, np.concatenate([g['TAp'], np.where((t[g['CT']] >= 0).all(1), 9, 8)]), a0 + mv))
        rows.append(row)
    return dict(file=path, ring_from_mm=round(ring_from * 1000, 1), ring_starts=int(36 * len(runs)), along_mm=sorted(set(round(float(x) * 1000, 1) for x in t)), cigar_points=int(len(Cg)), radius_mm=round(R * 1000, 2), skin_triangles=int(len(g['T'])), rows=rows)


def line(r):
    if 'missing' in r:
        return '| %s | NOT READ: no shape %s |' % (r['pose'], r['missing'])
    f = r['front']
    return '| %s | %.2f; %d, %.2f | %.2f; %d, %.2f | %.2f (%.2f) | %.2f (%.2f) | %.2f | %.2f | %d, %.2f | %.1f, %.1f | %.1f, %.1f | %.0f | %.0f | %s |' % (
        r['pose'], r['near_least_mm'], r['near_under'], r['near_deepest_mm'], r['rays_least_mm'], r['rays_in'], r['rays_deepest_mm'],
        r['gap_down_mm'], r['gap_down_worst_mm'], r['gap_up_mm'], r['gap_up_worst_mm'], r['gap_corner_mm'], r['gap_middle_mm'], r['ring_in_flesh'], r['ring_deepest_mm'],
        f['under_tallest_mm'], f['under_mm2'], f['over_tallest_mm'], f['over_mm2'], f['inside_seen_mm2'], f['cigar_seen_mm2'],
        ', '.join('%s %.0f' % kv for kv in f['under_parts_mm2'].items()) or '-')


if __name__ == '__main__':
    out = []
    mixes = [a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--mix=')]      # --mix=name:shape=v,shape=v  (other rows)
    poses = [(x.split(':', 1)[0], {k: float(v) for k, v in (kv.split('=') for kv in x.split(':', 1)[1].split(','))}) for x in mixes]
    poses = POSES + poses if poses else None                                           # the 20 rows, then the mixes
    for path in [a for a in sys.argv[1:] if not a.startswith('--')]:
        m = measure(path, poses=poses)
        out.append(m)
        print('\n%s: %d cigar points, radius %.2f mm, %d skin triangles. Clench at 1 in every row. The ring is read from %.0f mm along to +6. mm.' % (path, m['cigar_points'], m['radius_mm'], m['skin_triangles'], m['ring_from_mm']))
        print('| Shape | near: least; in the flesh, deepest | rays: least; in the flesh, deepest | ring under: middle (widest) | ring over: middle (widest) | ring, corner side | ring, middle side | ring: starts in the flesh of %d, deepest | front, under the cigar: tallest mm, mm2 | front, over it: tallest mm, mm2 | front: all inside seen mm2 | front: cigar seen mm2 | front: what shows under it, mm2 |' % m['ring_starts'])
        print('|---|---|---|---|---|---|---|---|---|---|---|---|---|')
        for r in m['rows']:
            print(line(r))
        print('\nThe same rows: the opening beside the part of the cigar in front of the lip line only (the held end seen through the open mouth left out), and the teeth.')
        print('| Shape | front, under the cigar outside the lips: tallest mm, mm2, what shows | front, over it: tallest mm, mm2, what shows | upper teeth: points in the cigar, deepest mm; cigar points in a tooth; least clear mm | lower teeth: the same |')
        print('|---|---|---|---|---|')
        for r in m['rows']:
            if 'missing' in r:
                continue
            f, tu, tl = r['front'], r['teeth']['upper'], r['teeth']['lower']
            sh = lambda d: ', '.join('%s %.0f' % kv for kv in d.items()) or '-'
            te = lambda x: '%d, %.2f; %d; %s' % (x['tooth_points_in_the_cigar'], x['deepest_mm'], x['cigar_points_in_a_tooth'], x['least_clear_mm'])
            print('| %s | %.1f, %.1f, %s | %.1f, %.1f, %s | %s | %s |' % (r['pose'], f['under_out_tallest_mm'], f['under_out_mm2'], sh(f['under_out_parts_mm2']),
                                                                 f['over_out_tallest_mm'], f['over_out_mm2'], sh(f['over_out_parts_mm2']), te(tu), te(tl)))
    js = [a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--json=')]
    if js:
        json.dump(out, open(js[0], 'w'), indent=1)

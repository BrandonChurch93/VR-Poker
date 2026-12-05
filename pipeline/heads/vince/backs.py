"""backs.py: what a one-sided material would not draw.

    blender --background --factory-startup --python pipeline/heads/vince/backs.py -- <head.glb> [more.glb ...]

The head's materials are one-sided in the file (export_head.py), so a face wound the wrong way round is a hole in the game
and not in a Cycles still (Cycles draws both sides). This casts straight rays at the file from all round, at rest and at
four faces more, and counts the rays whose FIRST hit is the back of a triangle, by material. It reads the binary glTF itself
(node places, turns and sizes, the shapes with their weights) and uses only Blender's ray tree.

Rays: 26 directions (8 round at 0, +35 and -20 degrees of height, straight down from above and from the front below 60),
2 mm apart; 5 more from the front 0.5 mm apart over the mouth. Prints one JSON line per file.
"""
import sys, json, struct, os
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
CT = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def load(path):
    f = open(path, 'rb').read()
    jl = struct.unpack('<I', f[12:16])[0]; J = json.loads(f[20:20 + jl]); B = f[20 + jl + 8:]

    def view(bv_i, dt, count, n, extra=0):
        bv = J['bufferViews'][bv_i]; off = bv.get('byteOffset', 0) + extra; st = bv.get('byteStride')
        if st and st != dt.itemsize * n:
            return np.array([np.frombuffer(B, dtype=dt, count=n, offset=off + k * st) for k in range(count)])
        return np.frombuffer(B, dtype=dt, count=count * n, offset=off).reshape(count, n)

    def acc(i):
        a = J['accessors'][i]; n = NC[a['type']]; dt = np.dtype('<' + CT[a['componentType']])
        arr = view(a['bufferView'], dt, a['count'], n, a.get('byteOffset', 0)).astype(np.float64) if 'bufferView' in a else np.zeros((a['count'], n))
        if 'sparse' in a:
            s = a['sparse']; arr = arr.copy()
            idx = view(s['indices']['bufferView'], np.dtype('<' + CT[s['indices']['componentType']]), s['count'], 1, s['indices'].get('byteOffset', 0)).ravel()
            arr[idx] = view(s['values']['bufferView'], dt, s['count'], n, s['values'].get('byteOffset', 0))
        return arr

    def local(nd):
        if 'matrix' in nd:
            return np.array(nd['matrix'], float).reshape(4, 4).T
        M = np.eye(4); x, y, z, w = nd.get('rotation', [0, 0, 0, 1]); s = nd.get('scale', [1, 1, 1])
        R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                      [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
        M[:3, :3] = R * np.array(s)[None]; M[:3, 3] = nd.get('translation', [0, 0, 0]); return M

    parts = []

    def walk(i, M):
        nd = J['nodes'][i]; W = M @ local(nd)
        if 'mesh' in nd:
            m = J['meshes'][nd['mesh']]; names = (m.get('extras') or {}).get('targetNames', [])
            for p in m['primitives']:
                P = acc(p['attributes']['POSITION']); I = acc(p['indices']).reshape(-1, 3).astype(np.int64)
                T = {names[k]: acc(t['POSITION']) for k, t in enumerate(p.get('targets', [])) if k < len(names)}
                parts.append({'node': nd.get('name'), 'material': J['materials'][p['material']]['name'], 'doubleSided': J['materials'][p['material']].get('doubleSided', False),
                              'P': P, 'I': I, 'T': T, 'W': W})
        for c in nd.get('children', []):
            walk(c, W)
    for r in J['scenes'][J.get('scene', 0)]['nodes']:
        walk(r, np.eye(4))
    return parts


def frame(d):
    d = np.asarray(d, float); d /= np.linalg.norm(d)
    u = np.cross([0, 1, 0], d) if abs(d[1]) < 0.95 else np.cross([1, 0, 0], d)
    u /= np.linalg.norm(u); v = np.cross(d, u); return d, u, v


def run(path):
    parts = load(path)
    faces = json.load(open(os.path.join(HERE, 'presets.json')))['faces']
    poses = {'rest': faces['rest'], 'laugh': faces.get('laugh', {}), 'jawOpen': {'jawOpen': 1.0}, 'blink': {'eyeBlinkLeft': 1.0, 'eyeBlinkRight': 1.0},
             'smileWide': {'mouthSmileLeft': 1.0, 'mouthSmileRight': 1.0, 'jawOpen': 0.4, 'mouthUpperUpLeft': 1.0, 'mouthUpperUpRight': 1.0, 'mouthLowerDownLeft': 1.0, 'mouthLowerDownRight': 1.0}}
    dirs = []                                               # the way a ray travels; the face looks along +z, y is up
    for el in (0, 35, -20):
        for az in range(0, 360, 45):
            a, e = np.radians(az), np.radians(el)
            dirs.append((f'round{az}high{el}', -np.array([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)])))
    dirs.append(('fromAbove', np.array([0, -1.0, 0]))); dirs.append(('frontBelow60', -np.array([0, -np.sin(np.radians(60)), np.cos(np.radians(60))])))
    close = [('mouthFront', -np.array([0, 0, 1.0]))]
    for az, el in ((25, 0), (-25, 0), (0, 20), (0, -20)):
        a, e = np.radians(az), np.radians(el)
        close.append((f'mouth{az}high{el}', -np.array([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)])))
    out = {'file': path, 'bytes': os.path.getsize(path), 'materials': sorted({p['material'] + (' two-sided' if p['doubleSided'] else ' one-sided') for p in parts}), 'poses': {}}
    worst = []
    for pn, pose in poses.items():
        V = []; F = []; mat = []; off = 0
        for p in parts:
            P = p['P'].copy()
            for k, w in pose.items():
                if k in p['T']:
                    P += w * p['T'][k]
            Pw = P @ p['W'][:3, :3].T + p['W'][:3, 3]
            V.append(Pw); F.append(p['I'] + off); mat += [p['material']] * len(p['I']); off += len(P)
        V = np.vstack(V); F = np.vstack(F); mat = np.array(mat)
        Nf = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
        tree = BVHTree.FromPolygons([tuple(v) for v in V], [tuple(int(i) for i in f) for f in F])
        lo, hi = V.min(0), V.max(0); c = (lo + hi) / 2; R = float(np.linalg.norm(hi - lo)) / 2
        ymin = float(min((p['P'] @ p['W'][:3, :3].T + p['W'][:3, 3])[:, 1].min() for p in parts if p['material'] == 'clay_head'))
        E = np.mean([p['W'][:3, 3] for p in parts if (p['node'] or '').startswith('eyeball')], axis=0)
        # the mouth: where jawOpen moves the points most, and 30 mm over it
        mv = None
        for p in parts:
            if 'jawOpen' in p['T']:
                m = np.linalg.norm(p['T']['jawOpen'], axis=1) > 0.004
                q = (p['P'] @ p['W'][:3, :3].T + p['W'][:3, 3])[m & (np.abs(p['P'][:, 0]) < 0.035) & (p['P'][:, 2] > p['P'][:, 2].max() - 0.06)]
                mv = q if mv is None else np.vstack([mv, q])
        mc = np.array([0.0, mv[:, 1].max() + 0.005, mv[:, 2].mean()]) if mv is not None and len(mv) else c
        tot = 0; back = {}; where = {}
        for name, d, cen, half, step in [(n, d, c, R, 0.002) for n, d in dirs] + [(n, d, mc, 0.045, 0.0005) for n, d in close]:
            d, u, v = frame(d); g = np.arange(-half, half + 1e-9, step); dv = Vector(d); n_b = 0
            for a in g:
                for b in g:
                    o = cen + a * u + b * v - d * (R + 0.05)
                    h = tree.ray_cast(Vector(o), dv)
                    if h[0] is None:
                        continue
                    tot += 1
                    if Nf[h[2]] @ d > 0:
                        q = np.array(h[0]); k = mat[h[2]]
                        if k != 'clay_toothpick':
                            if q[1] < ymin + 0.045:
                                k += ' at the neck ring (the collar covers it)'
                            elif 0.004 < q[1] - E[1] < 0.045 and q[2] > E[2] - 0.03 and abs(q[0]) < 0.085:
                                k += ' over the eyes (brows)'
                            elif np.all(np.abs(q - mc) < (0.045, 0.045, 0.08)):
                                k += ' at the mouth'
                            else:
                                k += ' elsewhere'
                        if d[1] > 0.01 and k != 'clay_toothpick':     # a ray that travels upward can come in through the neck's open ring
                            k += ', ray from below'
                        back[k] = back.get(k, 0) + 1; n_b += 1
                        where.setdefault(k, []).append(tuple(q))
            if n_b:
                worst.append((n_b, pn, name))
        out['poses'][pn] = {'raysThatHit': tot, 'firstHitIsABack': back,
                            'whereBoxM': {k: [[round(float(x), 4) for x in np.min(w, 0)], [round(float(x), 4) for x in np.max(w, 0)]] for k, w in where.items()}}
    out['directionsWithMost'] = [f'{n} {p} {d}' for n, p, d in sorted(worst, reverse=True)[:8]]
    print('BACKS ' + json.dumps(out))


for a in sys.argv[sys.argv.index('--') + 1:]:
    run(a)

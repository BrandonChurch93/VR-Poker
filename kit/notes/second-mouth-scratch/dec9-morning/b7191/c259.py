#!/usr/bin/env python3
# c259.py <print limit>  -- B7191 (3): by file and kept answer, no start, no page.
#  Which points and normals lie under the left 6 and the right 13 hollow px that stay dark on c245p (Donnie's top light's shadow off).
#  It reads the kept standing film /tmp/s113/base.film.glb, the third copy /tmp/t7102/base.rimNormal.film.glb (both read only)
#  and my kept answer /tmp/l99/c245p.second.json (the px of the 80 loop points, the part and Lum of every px of the two patches).
#  The camera is NOT in the file. In its stead: a straight map (px = a + b.x + c.y + d.z) fitted to the 80 loop points, their
#  place in the file with the hold's shapes set against their px in the answer; its misfit in px is printed and is the read's error.
#  Of the hollow's faces whose three points are all hollow, the one over a px's middle and nearest the seat along the map's own
#  blind axis is taken as the face under that px. It is a read. It writes its print alone. It names no value and calls nothing MET.
import json, sys, struct, hashlib, math
import numpy as np
lim = int(sys.argv[1]); D = '/tmp/l99'
FS = [('the standing film', '/tmp/s113/base.film.glb'), ('the third copy', '/tmp/t7102/base.rimNormal.film.glb')]
HOLD = {'jawOpen': 0.6, 'mouthSmileLeft': 0.75, 'mouthSmileRight': 0.75, 'cheekSquintLeft': 0.5, 'cheekSquintRight': 0.5, 'mouthLowerDownLeft': 0.4, 'mouthLowerDownRight': 0.4,
        'mouthUpperUpLeft': 0.22, 'mouthUpperUpRight': 0.22, 'browOuterUpLeft': 0.34, 'browOuterUpRight': 0.38, 'browInnerUp': 0.36}
CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
COMMON = (0.0, 0.447, 0.894); DARK = 40
out = []; P = out.append
def load(F):
    raw = open(F, 'rb').read(); sha = hashlib.sha256(raw).hexdigest()
    jl = struct.unpack('<I', raw[12:16])[0]; G = json.loads(raw[20:20 + jl]); B0 = 20 + jl + 8
    def view(bvi, off, ct, nc, count):
        bv = G['bufferViews'][bvi]; dt = np.dtype(CT[ct]); el = dt.itemsize * nc; st = bv.get('byteStride') or el
        s = B0 + bv.get('byteOffset', 0) + off
        if st == el: return np.frombuffer(raw, dtype=dt, count=count * nc, offset=s).reshape(count, nc).astype(np.float64)
        a = np.zeros((count, nc))
        for i in range(count): a[i] = np.frombuffer(raw, dtype=dt, count=nc, offset=s + i * st)
        return a
    def acc(ai):
        q = G['accessors'][ai]; nc = NC[q['type']]; n = q['count']
        a = view(q['bufferView'], q.get('byteOffset', 0), q['componentType'], nc, n).copy() if 'bufferView' in q else np.zeros((n, nc))
        if 'sparse' in q:
            sp = q['sparse']
            ix = view(sp['indices']['bufferView'], sp['indices'].get('byteOffset', 0), sp['indices']['componentType'], 1, sp['count'])[:, 0].astype(int)
            a[ix] = view(sp['values']['bufferView'], sp['values'].get('byteOffset', 0), q['componentType'], nc, sp['count'])
        return a
    for i, nd in enumerate(G['nodes']):
        if 'mesh' not in nd or nd.get('name') != 'head': continue
        mesh = G['meshes'][nd['mesh']]; names = mesh.get('extras', {}).get('targetNames', [])
        for pp in mesh['primitives']:
            if '_PART' not in pp['attributes'] or 'indices' not in pp: continue
            V0 = acc(pp['attributes']['POSITION']); V = V0.copy(); setn = 0
            for k, t in enumerate(pp.get('targets', [])):
                w = HOLD.get(names[k], 0) if k < len(names) else 0
                if w and 'POSITION' in t: V = V + w * acc(t['POSITION']); setn += 1
            return {'sha': sha, 'V0': V0, 'V': V, 'N': acc(pp['attributes']['NORMAL']), 'T': acc(pp['indices'])[:, 0].astype(int).reshape(-1, 3),
                    'part': np.rint(acc(pp['attributes']['_PART'])[:, 0]).astype(int), 'set': setn}
    return None
A = load(FS[0][1]); B = load(FS[1][1])
if A is None or B is None:
    P('NOT READ: no draw named head with _PART in one of the two files.')
else:
    P('c259.py, B7191 (3), by file and kept answer, no start. The standing film %s; the third copy %s. Shapes of the hold set on the head: %d. Dark is Lum under %d.' % (A['sha'][:12], B['sha'][:12], A['set'], DARK))
    J = json.load(open(D + '/c245p.second.json')); H = J['hold']; loop = H['c218']['loop']
    li = [int(r[0]) for r in loop]; lp = np.array([[r[1], r[2]] for r in loop], dtype=float)
    ctl = max(max(abs(A['V0'][i][0] - r[3]), abs(A['V0'][i][1] - r[4])) for i, r in zip(li, loop))
    P('THE CONTROL: the answer bears %d loop points with their place in the page; against the same point numbers of the file\'s head, x and y at rest differ by at most %.5f (the answer keeps 5 places). The same numbering: %s' % (len(loop), ctl, ctl < 2e-5))
    X = np.hstack([A['V'][li], np.ones((len(li), 1))]); M, _, rk, sv = np.linalg.lstsq(X, lp, rcond=None)
    res = np.sqrt(((X @ M - lp) ** 2).sum(axis=1))
    P('THE MAP in the camera\'s stead, fitted to the %d loop points: misfit mean %.2f px, most %.2f px; rank %d. Its misfit at the two corner points: %s' % (len(li), res.mean(), res.max(), rk, '; '.join('point %d %.2f px' % (i, res[li.index(i)]) for i in (2342, 1705) if i in li)))
    L3 = M[:3, :].T; ax = np.cross(L3[0], L3[1]); ax = ax / np.linalg.norm(ax)
    if ax[2] < 0: ax = -ax
    P('   its blind axis (the way the seat looks along, turned so that the file\'s +z comes toward the seat): [%.3f, %.3f, %.3f]' % tuple(ax))
    part = A['part']; hol = set(np.where(part == 5)[0].tolist())
    skinpos = {}
    for i in np.where(part == 0)[0]: skinpos[tuple(A['V0'][i])] = int(i)
    rim = {i: skinpos[tuple(A['V0'][i])] for i in hol if tuple(A['V0'][i]) in skinpos}
    HT = [t for t in A['T'] if int(t[0]) in hol and int(t[1]) in hol and int(t[2]) in hol]
    def isc(n): return abs(n[0] - COMMON[0]) < 2e-3 and abs(n[1] - COMMON[1]) < 2e-3 and abs(n[2] - COMMON[2]) < 2e-3
    odd = [i for i in hol if i not in rim and not isc(A['N'][i])]
    P('THE HOLLOW in the file: %d points, of them rim copies %d; faces with all three points on the hollow %d, of them with a rim copy %d. Hollow points that are no rim copy and bear another normal than [0.000, 0.447, 0.894]: %d (%s)' % (
        len(hol), len(rim), len(HT), sum(1 for t in HT if any(int(v) in rim for v in t)), len(odd), '; '.join('%d [%.3f, %.3f, %.3f]' % (i, A['N'][i][0], A['N'][i][1], A['N'][i][2]) for i in sorted(odd))))
    P('   normals that differ between the two files: %d points, all rim copies of the hollow: %s' % (int((np.abs(A['N'] - B['N']).max(axis=1) > 1e-6).sum()), all(int(i) in rim for i in np.where(np.abs(A['N'] - B['N']).max(axis=1) > 1e-6)[0])))
    PX = np.hstack([A['V'], np.ones((len(A['V']), 1))]) @ M; DEP = A['V'] @ ax
    def under(x, y):
        best = None
        for t in HT:
            a, b, c = PX[t[0]], PX[t[1]], PX[t[2]]
            d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
            if abs(d) < 1e-12: continue
            u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d; v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d; w = 1 - u - v
            if u < -1e-9 or v < -1e-9 or w < -1e-9: continue
            dep = u * DEP[t[0]] + v * DEP[t[1]] + w * DEP[t[2]]
            if best is None or dep > best[0]: best = (dep, t, (u, v, w))
        return best
    def ang(a, b):
        return math.degrees(math.acos(max(-1.0, min(1.0, float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-30))))))
    def rng(v, f='%.1f'): return ('%s to %s' % (f % min(v), f % max(v))) if v else 'none'
    for n in (0, 1):
        pit = H['pits'][n]; pa = H['c218']['patches'][n]; x0, y0, x1, y1 = pit['box']
        xy = [(x, y) for y in range(pa['Y0'], pa['Y1'] + 1) for x in range(pa['X0'], pa['X1'] + 1)]; K = [int(v) for v in pa['k'][:len(xy)]]; Lm = pa['L'][:len(xy)]
        inb = [i for i in range(len(xy)) if x0 <= xy[i][0] <= x1 and y0 <= xy[i][1] <= y1 and K[i] == 1]
        P('%s: point %d at px %s; box x %d to %d, y %d to %d; hollow px of the box %d, dark %d.' % (pit['side'], pit['point'], pit['at'], x0, x1, y0, y1, len(inb), sum(1 for i in inb if Lm[i] < DARK * 10)))
        for nm_, sel in (('THE DARK px', [i for i in inb if Lm[i] < DARK * 10]), ('THE OTHER hollow px of the box', [i for i in inb if Lm[i] >= DARK * 10])):
            got = [(i, under(xy[i][0] + 0.5, xy[i][1] + 0.5)) for i in sel]; hit = [(i, g) for i, g in got if g]
            wr = [(i, g) for i, g in hit if any(int(v) in rim for v in g[1])]
            pts = sorted(set(int(v) for i, g in hit for v in g[1])); rc = [v for v in pts if v in rim]; nr = [v for v in pts if v not in rim]
            nA = [sum(w * A['N'][v] for w, v in zip(g[2], g[1])) for i, g in hit]; nB = [sum(w * B['N'][v] for w, v in zip(g[2], g[1])) for i, g in hit]
            P('   %s: %d; a hollow face found under %d; of those faces with a rim copy among their points %d, with none %d. Their points: %d, of them rim copies %d, others %d; of the others with the common normal %d, with another %d (%s).' % (
                nm_, len(sel), len(hit), len(wr), len(hit) - len(wr), len(pts), len(rc), len(nr), sum(1 for v in nr if isc(A['N'][v])), sum(1 for v in nr if not isc(A['N'][v])), '; '.join('%d' % v for v in nr if not isc(A['N'][v])) or 'none'))
            P('      the normal at the px\'s middle, mixed from the face\'s three points: its y (the share that looks up, where the light stands) on the standing film %s, on the third copy %s; turned between the two files by %s degrees; off the common normal on the standing film by %s degrees, on the third copy by %s degrees.' % (
                rng([float(v[1] / (np.linalg.norm(v) + 1e-30)) for v in nA], '%.3f'), rng([float(v[1] / (np.linalg.norm(v) + 1e-30)) for v in nB], '%.3f'), rng([ang(a, b) for a, b in zip(nA, nB)]),
                rng([ang(a, np.array(COMMON)) for a in nA]), rng([ang(b, np.array(COMMON)) for b in nB])))
            if nm_ == 'THE DARK px':
                P('      by px (x,y: Lum; the face\'s points, r marks a rim copy; the mixed normal on the standing film): %s' % '; '.join('%d,%d: %.1f; %s; [%.2f, %.2f, %.2f]' % (
                    xy[i][0], xy[i][1], Lm[i] / 10.0, ' '.join('%d%s' % (int(v), 'r' if int(v) in rim else '') for v in g[1]), a[0], a[1], a[2]) for (i, g), a in zip(hit, nA)))
                P('      the rim copies among them, the normal each bears on the standing film (its skin point\'s): %s' % ('; '.join('%d [%.2f, %.2f, %.2f]' % (v, A['N'][v][0], A['N'][v][1], A['N'][v][2]) for v in rc) or 'none'))
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('Read only. Nothing started. Nothing deleted. No file written but this print. No test, no bar, no list changes. It names no value for any file and calls nothing MET.')
open(D + '/c259py.full.txt', 'w').write('\n'.join(out) + '\n')
cut = [l[:560] for l in out]
for l in cut[:lim]: print(l)
print('(%d lines left out of %d; limit %d)' % (max(0, len(cut) - lim), len(cut), lim))

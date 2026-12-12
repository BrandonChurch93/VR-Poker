#!/usr/bin/env python3
# c247.py <print limit>  -- B7153 (2): by file, no start, no page. Reads the kept standing film /tmp/s113/base.film.glb alone.
#  Which draws of his head's file can lie between Donnie's top light and the hollow's corners at the hold.
#  It sets the hold's shapes (the weights of my page tool's LAUGH_HOLD) on every draw that bears them, takes for each corner
#  (point 2342, the picture's right; point 1705, the picture's left) the 12 hollow points (_PART 5) nearest to it, and from each
#  sends rays toward the light: straight up in the file's frame and on two cones about it (6 and 12 degrees, 8 ways each).
#  The light stands 1.22 over his head's mount and 0.09 to its side (my print c244py.c245p.out), so it is near straight up;
#  how his head is turned and tipped at the hold is NOT READ, and the cones stand for that. The file's +y is taken as up.
#  Per draw: of the rays, how many it blocks, how many it ALONE blocks; for the draw "head" also by the _PART of the face hit.
# It is a read. It writes its print alone. It names no value and calls nothing MET.
import json, sys, struct, hashlib, math
import numpy as np
lim = int(sys.argv[1]); F = '/tmp/s113/base.film.glb'; D = '/tmp/l99'
HOLD = {'jawOpen': 0.6, 'mouthSmileLeft': 0.75, 'mouthSmileRight': 0.75, 'cheekSquintLeft': 0.5, 'cheekSquintRight': 0.5, 'mouthLowerDownLeft': 0.4, 'mouthLowerDownRight': 0.4,
        'mouthUpperUpLeft': 0.22, 'mouthUpperUpRight': 0.22, 'browOuterUpLeft': 0.34, 'browOuterUpRight': 0.38, 'browInnerUp': 0.36}
CORN = [("the picture's right", 2342), ("the picture's left", 1705)]
PN = {0: 'skin', 3: '_PART 3', 4: 'gums', 5: 'hollow'}
out = []; P = out.append
raw = open(F, 'rb').read(); sha = hashlib.sha256(raw).hexdigest()
jl = struct.unpack('<I', raw[12:16])[0]; G = json.loads(raw[20:20 + jl]); B0 = 20 + jl + 8
CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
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
def local(nd):
    if 'matrix' in nd: return np.array(nd['matrix'], dtype=float).reshape(4, 4).T
    t = nd.get('translation', [0, 0, 0]); x, y, z, w = nd.get('rotation', [0, 0, 0, 1]); s = nd.get('scale', [1, 1, 1])
    R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
    M = np.eye(4); M[:3, :3] = R * np.array(s); M[:3, 3] = t; return M
par = {}
for i, nd in enumerate(G['nodes']):
    for c in nd.get('children', []): par[c] = i
def world(i):
    M = local(G['nodes'][i])
    while i in par: i = par[i]; M = local(G['nodes'][i]) @ M
    return M
P('c247.py: the standing film %s (%d bytes), by file. The hold\'s shapes set as my page tool sets them (%d weights). The file\'s +y taken as up. No page, no start.' % (sha[:12], len(raw), len(HOLD)))
draws = []
for i, nd in enumerate(G['nodes']):
    if 'mesh' not in nd: continue
    mesh = G['meshes'][nd['mesh']]; names = mesh.get('extras', {}).get('targetNames', [])
    for pi, pp in enumerate(mesh['primitives']):
        if pp.get('mode', 4) != 4 or 'indices' not in pp: continue
        V = acc(pp['attributes']['POSITION']); setn = 0
        for k, t in enumerate(pp.get('targets', [])):
            w = HOLD.get(names[k], 0) if k < len(names) else 0
            if w and 'POSITION' in t: V = V + w * acc(t['POSITION']); setn += 1
        M = world(i); V = V @ M[:3, :3].T + M[:3, 3]
        T = acc(pp['indices'])[:, 0].astype(int).reshape(-1, 3)
        part = np.rint(acc(pp['attributes']['_PART'])[:, 0]).astype(int) if '_PART' in pp['attributes'] else None
        draws.append({'name': nd.get('name', 'node %d' % i) + ('' if pi == 0 else ' piece %d' % pi), 'V': V, 'T': T, 'part': part, 'skin': 'skin' in nd, 'set': setn})
hd = [d for d in draws if d['name'] == 'head']
if not hd or hd[0]['part'] is None:
    P('NO DRAW named head with _PART: NOT READ.')
else:
    hd = hd[0]; HV = hd['V']; Hh = float(HV[:, 1].max() - HV[:, 1].min()); eps = 2e-4 * Hh
    P('THE DRAWS of the file: %d. The head\'s height in the file\'s units %.4f; a ray counts as blocked by a face more than %.5f along it.' % (len(draws), Hh, eps))
    for d in draws:
        V = d['V']
        P('   %s: %d points, %d faces, shapes set %d%s; y from %.4f to %.4f, z from %.4f to %.4f' % (d['name'], len(V), len(d['T']), d['set'], ', bears a skin (its joints at rest)' if d['skin'] else '', V[:, 1].min(), V[:, 1].max(), V[:, 2].min(), V[:, 2].max()))
    dirs = [(0, 0, np.array([0.0, 1.0, 0.0]))]
    for tilt in (6, 12):
        for az in range(0, 360, 45):
            t = math.radians(tilt); a = math.radians(az); dirs.append((tilt, az, np.array([math.sin(t) * math.sin(a), math.cos(t), math.sin(t) * math.cos(a)])))
    hol = np.where(hd['part'] == 5)[0]
    for side, cp in CORN:
        c = HV[cp]; dist = np.linalg.norm(HV[hol] - c, axis=1); o = np.argsort(dist)[:12]; orig = HV[hol[o]]
        P('%s, point %d at %.4f, %.4f, %.4f (x over 0 is his left): the 12 nearest hollow points stand %.5f to %.5f from it (%.1f%% of the head\'s height at most); %d of them on the point itself or within a ten-thousandth' % (
            side, cp, c[0], c[1], c[2], dist[o].min(), dist[o].max(), 100 * dist[o].max() / Hh, int((dist[o] < 1e-4 * Hh).sum())))
        blk = {}; near = {}; bypart = {}
        for di, (tilt, az, dv) in enumerate(dirs):
            u = np.cross(dv, [0.0, 0.0, 1.0] if abs(dv[2]) < 0.9 else [1.0, 0.0, 0.0]); u /= np.linalg.norm(u); v = np.cross(dv, u)
            for d in draws:
                V = d['V']; T = d['T']; U = V @ u; W = V @ v; H = V @ dv
                au, bu, cu = U[T[:, 0]], U[T[:, 1]], U[T[:, 2]]; av, bv, cv = W[T[:, 0]], W[T[:, 1]], W[T[:, 2]]; ah, bh, ch = H[T[:, 0]], H[T[:, 1]], H[T[:, 2]]
                den = (bv - cv) * (au - cu) + (cu - bu) * (av - cv); ok = np.abs(den) > 1e-18; den = np.where(ok, den, 1.0)
                for oi, p in enumerate(orig):
                    pu, pv, ph = p @ u, p @ v, p @ dv
                    w1 = ((bv - cv) * (pu - cu) + (cu - bu) * (pv - cv)) / den; w2 = ((cv - av) * (pu - cu) + (au - cu) * (pv - cv)) / den; w3 = 1 - w1 - w2
                    h = w1 * ah + w2 * bh + w3 * ch - ph
                    hit = ok & (w1 >= 0) & (w2 >= 0) & (w3 >= 0) & (h > eps)
                    if hit.any():
                        blk.setdefault((di, oi), set()).add(d['name']); near.setdefault(d['name'], []).append(float(h[hit].min()))
                        if d['part'] is not None:
                            for pt in set(int(x) for x in d['part'][T[hit][:, 0]]): bypart.setdefault(pt, set()).add((di, oi))
        for tl, sel in (('straight up', [0]), ('the cone of 6 degrees', list(range(1, 9))), ('the cone of 12 degrees', list(range(9, 17))), ('all rays', list(range(17)))):
            n = len(sel) * len(orig); free = sum(1 for di in sel for oi in range(len(orig)) if (di, oi) not in blk)
            row = []
            for d in draws:
                b = sum(1 for di in sel for oi in range(len(orig)) if d['name'] in blk.get((di, oi), ())); al = sum(1 for di in sel for oi in range(len(orig)) if blk.get((di, oi), set()) == {d['name']})
                if b: row.append((b, '%s %d (alone %d)' % (d['name'], b, al)))
            P('   %s, %d rays: free of every draw %d; blocked by: %s' % (tl, n, free, '; '.join(r[1] for r in sorted(row, reverse=True)) or 'none'))
        P('   the draw "head" by the _PART of the face hit, all rays: %s' % ('; '.join('%s %d' % (PN.get(k, '_PART %d' % k), len(v)) for k, v in sorted(bypart.items(), key=lambda kv: -len(kv[1]))) or 'none'))
        allp = set((di, oi) for di in range(17) for oi in range(len(orig)))
        sk = bypart.get(0, set()); ho = bypart.get(5, set()); others = set(k for k, v in blk.items() if v - {'head'})
        P('   of the %d rays: the skin blocks %d; the hollow\'s own faces block %d; the hollow alone of all (no skin, no gums, no other draw) %d; the skin alone of all %d' % (
            len(allp), len(sk), len(ho), len(ho - sk - bypart.get(4, set()) - bypart.get(3, set()) - others), len(sk - ho - bypart.get(4, set()) - bypart.get(3, set()) - others)))
        P('   the nearest blocking face by draw, share of the head\'s height: %s' % ('; '.join('%s %.1f%% to %.1f%%' % (k, 100 * min(v) / Hh, 100 * max(v) / Hh) for k, v in sorted(near.items())) or 'none'))
P('NOT READ here: how his head is turned and tipped at the hold; the draws of the page that are not in this file (his body, the room); which of the draws has castShadow set (my print c246.full.txt reads the page\'s lines).')
P('It is a read and calls nothing MET.')
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
open('%s/c247py.full.txt' % D, 'w').write('\n'.join(out) + '\n')
for l in out[:lim]: print(l[:400])
print('(%d lines left out of %d; limit %d)' % (max(0, len(out) - lim), len(out), lim))

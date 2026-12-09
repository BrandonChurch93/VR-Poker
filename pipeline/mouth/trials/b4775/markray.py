#!/usr/bin/env python3
"""markray.py <fitted head.glb> <lights.json of ONE draw (proofP.mjs --lights)> <fov upright, degrees> <x0> <y0> <x1> <y1> [px size, default 1080]: a
print (B4775 (1)): what lies under given px of a still in the draw's own face. The head is put in the draw's shapes (the weights the draw wrote) and
place (its matrixWorld), seen from the seat's eye (0, 1.25, 0.898) toward Vince's mouth (-0.859, 1.23, 0) as proofP.mjs sets it (three's camera, no
turn of its own). First the upper row's px box by this reckoning, to be held against the parts picture's. Then for each px of the box x0..x1, y0..y1:
at 8 x 8 places in the px, every triangle of the head under the place, nearest first, by part (0 skin, 1 upper row, 2 lower row, 3 tongue, 4 gums,
5 hollow), with its distance from the eye and whether it shows its front (side 0 of the head's material draws fronts alone). No file is written."""
import sys, json, struct, numpy as np
src, lights, fov, x0, y0, x1, y1 = sys.argv[1], json.load(open(sys.argv[2])), float(sys.argv[3]), *[int(v) for v in sys.argv[4:8]]; N = int(sys.argv[8]) if len(sys.argv) > 8 else 1080
EYE, AIM = np.array([0, 1.25, 0.898]), np.array([-0.859, 1.23, 0.0])
raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; pr = mesh['primitives'][0]; names = mesh['extras']['targetNames']
DT = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}; WD = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}
def rv(bvi, off, dt, n, w): bv = g['bufferViews'][bvi]; return np.frombuffer(raw, dt, n * w, b0 + bv.get('byteOffset', 0) + off).reshape(-1, w)
def acc(i):
    a = g['accessors'][i]; w = WD[a['type']]
    out = np.array(rv(a['bufferView'], a.get('byteOffset', 0), DT[a['componentType']], a['count'], w), float) if 'bufferView' in a else np.zeros((a['count'], w))
    if 'sparse' in a:
        s = a['sparse']; idx = rv(s['indices']['bufferView'], s['indices'].get('byteOffset', 0), DT[s['indices']['componentType']], s['count'], 1).ravel(); out[idx] = rv(s['values']['bufferView'], s['values'].get('byteOffset', 0), DT[a['componentType']], s['count'], w)
    return out
P = acc(pr['attributes']['POSITION']); part = acc(pr['attributes']['_PART']).ravel().round().astype(int); F = acc(pr['indices']).ravel().astype(int).reshape(-1, 3)
hd = min(lights['heads'], key=lambda h: np.linalg.norm(np.array(h['matrixWorld'][12:15]) - AIM)); M = np.array(hd['matrixWorld'], float).reshape(4, 4).T; used = {}
for k, w in hd['weights'].items():
    if k in names and abs(w) > 1e-6: P = P + w * acc(pr['targets'][names.index(k)]['POSITION']); used[k] = round(w, 3)
print(f"{src}; the draw's weights: {used}; the head stands at {np.round(M[:3, 3], 4).tolist()} in the room")
Wd = P @ M[:3, :3].T + M[:3, 3]; f = AIM - EYE; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
V = Wd - EYE; zc = V @ f; t = np.tan(np.radians(fov) / 2); sx = (V @ r) / (zc * t) * (N / 2) + N / 2; sy = N / 2 - (V @ u) / (zc * t) * (N / 2)
up = part == 1; print(f"  the upper row's points by this reckoning: x {sx[up].min():.1f} to {sx[up].max():.1f}, y {sy[up].min():.1f} to {sy[up].max():.1f} px (all its points, seen or hidden)")
T = np.stack([sx[F], sy[F], zc[F]], axis=2)  # tri, corner, (x, y, depth)
area = (T[:, 1, 0] - T[:, 0, 0]) * (T[:, 2, 1] - T[:, 0, 1]) - (T[:, 2, 0] - T[:, 0, 0]) * (T[:, 1, 1] - T[:, 0, 1])
def under(px, py):
    w0 = ((T[:, 1, 0] - px) * (T[:, 2, 1] - py) - (T[:, 2, 0] - px) * (T[:, 1, 1] - py)) / area; w1 = ((T[:, 2, 0] - px) * (T[:, 0, 1] - py) - (T[:, 0, 0] - px) * (T[:, 2, 1] - py)) / area; w2 = 1 - w0 - w1
    hit = np.nonzero((np.abs(area) > 1e-12) & (w0 >= 0) & (w1 >= 0) & (w2 >= 0))[0]
    # depth along the eye's line: 1/z is level across the picture
    z = 1 / (w0[hit] / T[hit, 0, 2] + w1[hit] / T[hit, 1, 2] + w2[hit] / T[hit, 2, 2]); o = np.argsort(z)
    return [(int(part[F[h, 0]]), float(z[i]), bool(area[h] < 0), int(h)) for i, h in zip(o, hit[o])]   # y runs down in the picture: a front shows area < 0
NAMES = {0: 'skin', 1: 'upper row', 2: 'lower row', 3: 'tongue', 4: 'gums', 5: 'hollow'}
for py in range(y0, y1 + 1):
    for px in range(x0, x1 + 1):
        firsts = {}; ex = None
        for i in range(8):
            for j in range(8):
                hits = under(px + (i + 0.5) / 8, py + (j + 0.5) / 8); fr = [h for h in hits if h[2]]  # fronts alone are drawn
                key = NAMES.get(fr[0][0], 'part %d' % fr[0][0]) if fr else 'nothing'; firsts[key] = firsts.get(key, 0) + 1
                if fr and fr[0][0] != 0 and ex is None: ex = (i, j, hits)
        line = f"  px ({px},{py}): first front under the 64 places: {firsts}"
        if ex:
            i, j, hits = ex; line += f"; at place ({i},{j}) all under it, nearest first: " + ', '.join(f"{NAMES.get(p, 'part %d' % p)} {'front' if fr else 'back'} {z * 1000:.2f} mm (triangle {h}: points {F[h].tolist()})" for p, z, fr, h in hits[:6])
        print(line)

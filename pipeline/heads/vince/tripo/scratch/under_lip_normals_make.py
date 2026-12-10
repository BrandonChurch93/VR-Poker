#!/usr/bin/env python3
"""under_lip_normals_make.py <tier> <line8_by_shape.py> <out.glb> -- run in the head's tree at 85a2bb58. THE MAKE of
under_lip_normals.bars.txt (lead's B5870 (3)): the stored rest NORMAL of every point of row B's band that stands over 20 degrees
from the laugh's own surface on the placed file is turned along the great arc toward that surface and stops at 19.9 degrees from
it; the points of one place are turned alike; on rough the TANGENT of each turned point is made square to its normal again. No
other byte. The placed file (public/assets/men/vince-head.<tier>.glb) is opened for reading alone. The band, the still and the
laugh's own surface are the row's own code as carried in line8_by_shape.py (scratch/vince_head_second-tools, excess/; the
tool prints the blob of the file it was given), taken by running that file.
Prints N5 and N6 and the port of N1 on the made file."""
import sys, io, contextlib, hashlib, json, struct
sys.dont_write_bytecode = True
import numpy as np
tier, carried, dst = sys.argv[1:4]; STOP = 19.9
WANT = {'film': [5982, 6440, 5945, 5935, 6664, 27970, 27259, 27261, 5514, 6474, 5957, 6509, 6475, 6006, 5868, 6652, 27257, 27960, 27255, 27279, 27277, 6700, 27999, 6460, 6373], 'rough': [1698, 1776]}[tier]
PLACED = {'film': '4bcaaff2541e780a61e9c549424e8c0e0a355568', 'rough': 'b8de1b3f95d5de4ba7b3567688b892013957f8fc'}[tier]
blob = lambda x: hashlib.sha1(b'blob %d\0' % len(x) + x).hexdigest(); sha = lambda x: hashlib.sha256(x).hexdigest()
src = open(carried, 'rb').read(); print('carried: %s, blob %s' % (carried, blob(src)))
ns = {'__name__': 'carried'}; old = sys.argv; sys.argv = ['x', tier]
with contextlib.redirect_stdout(io.StringIO()) as o: exec(compile(src.decode(), carried, 'exec'), ns)
sys.argv = old; print(o.getvalue().splitlines()[1].strip())
f, j, node, N, grp, band, full, own, posed, still, between, said = (ns[k] for k in 'f j node N grp band full own posed still between said'.split())
placed = open(f, 'rb').read(); assert blob(placed) == PLACED, 'not the placed %s' % tier
b = bytearray(placed); n = struct.unpack_from('<I', b, 12)[0]; bin0 = 20 + n + 8; att = j['meshes'][node['mesh']]['primitives'][0]['attributes']
def rows(nameOf, width):
    a = j['accessors'][att[nameOf]]; bv = j['bufferViews'][a['bufferView']]
    assert a['componentType'] == 5126 and 'sparse' not in a and not bv.get('extensions') and 'min' not in a and 'max' not in a, nameOf
    return bin0 + bv.get('byteOffset', 0) + a.get('byteOffset', 0), bv.get('byteStride') or 4 * width
nAt, nSt = rows('NORMAL', 3)
unit = lambda v: v / np.linalg.norm(v)
pts = [int(band[k]) for k in np.argsort(-full) if full[k] > 20]; assert sorted(pts) == sorted(WANT), (pts, WANT)
L = own(posed(still)); R = own(posed({})); where = {int(band[k]): k for k in range(len(band))}; places = {}
for p in pts: places.setdefault(int(grp[p]), []).append(p)
new = {}; print('%s: %d points over 20 at %d places; each stops at %.1f degrees from the laugh\'s own surface' % (tier, len(pts), len(places), STOP))
for gp, ps in places.items():
    raw = {bytes(placed[nAt + p * nSt: nAt + p * nSt + 12]) for p in ps}; assert len(raw) == 1, ('the points of one place do not hold equal normals', ps)
    others = [int(i) for i in np.nonzero(grp == gp)[0] if int(i) not in ps]; assert not others, ('a skin point of the place is not among the turned', ps, others)
    s = unit(np.array(struct.unpack('<3f', raw.pop()), np.float64)); l = unit(L[gp]); a = np.arccos(np.clip(s @ l, -1, 1)); assert abs(np.degrees(a) - full[where[ps[0]]]) < 1e-3
    sh = 1 - np.radians(STOP) / a; t = (np.sin((1 - sh) * a) * s + np.sin(sh * a) * l) / np.sin(a); t32 = unit(t).astype(np.float32); t32 = (t32 / np.float32(np.linalg.norm(t32.astype(np.float64)))).astype(np.float32)
    for p in ps: struct.pack_into('<3f', b, nAt + p * nSt, *[float(x) for x in t32]); new[p] = t32
    t64 = t32.astype(np.float64); deg = lambda u, v: float(np.degrees(np.arccos(np.clip(unit(u) @ unit(v), -1, 1))))
    print('   place of %s: stored (%.4f, %.4f, %.4f) -> (%.4f, %.4f, %.4f); length %.8f; turned %.1f degrees; from the laugh\'s own surface %.1f -> %.2f; from the REST\'s own surface %.1f -> %.1f' % (ps, *s, *t64, np.linalg.norm(t64), deg(s, t64), np.degrees(a), deg(t64, l), deg(s, R[gp]), deg(t64, R[gp])))
tanRows = []
if tier == 'rough':
    tAt, tSt = rows('TANGENT', 4)
    for p in pts:
        tx = np.array(struct.unpack_from('<4f', placed, tAt + p * tSt), np.float64); nn = new[p].astype(np.float64); q = tx[:3] - (tx[:3] @ nn) * nn; assert np.linalg.norm(q) > 0.5, p
        q32 = unit(q).astype(np.float32); struct.pack_into('<3f', b, tAt + p * tSt, *[float(x) for x in q32]); tanRows.append(p)
        print('   tangent of %d: (%.4f, %.4f, %.4f, %+.0f), against the turned normal %.2e before -> (%.4f, %.4f, %.4f, %+.0f), against it %.2e, length off unit %.2e' % (p, *tx, tx[:3] @ nn, *q32, tx[3], abs(q32.astype(np.float64) @ nn), abs(np.linalg.norm(q32.astype(np.float64)) - 1)))
made = bytes(b); open(dst, 'wb').write(made)
df = [i for i in range(len(made)) if made[i] != placed[i]]
inN = [i for i in df if nAt <= i < nAt + len(grp) * nSt and (i - nAt) // nSt in pts and (i - nAt) % nSt < 12]
inT = [i for i in df if tier == 'rough' and tAt <= i < tAt + len(grp) * tSt and (i - tAt) // tSt in tanRows and (i - tAt) % tSt < 12]
print('placed: %d B, sha256 %s, blob %s' % (len(placed), sha(placed), blob(placed))); print('made:   %d B, sha256 %s, blob %s' % (len(made), sha(made), blob(made)))
print('N5: %+d B; bytes that differ: %d; inside the NORMAL rows of the turned points: %d (rows of %d points); inside the TANGENT rows of the turned points: %d; anywhere else: %d; the JSON part equal: %s' % (len(made) - len(placed), len(df), len(inN), len({(i - nAt) // nSt for i in inN}), len(inT), len(df) - len(inN) - len(inT), made[:20 + n] == placed[:20 + n]))
N2 = N.copy()
for p in pts: N2[p] = new[p].astype(np.float64)
atStill = between(N2[band], L[grp[band]]); fromRest = between(N2[band], R[grp[band]]); tk = np.array([where[p] for p in pts])
s2 = np.sort(atStill); print('N1, THE PORT on the made file (points, median, over 10, over 20, greatest): (%d, %.1f, %d, %d, %.1f); on the placed file %s' % (len(band), s2[len(s2) // 2], int((atStill > 10).sum()), int((atStill > 20).sum()), atStill.max(), said(full)))
print('N6: the turned normals from the laugh\'s own surface %.2f to %.2f degrees; from the REST\'s own surface: greatest %.1f at %d; the others\' greatest %.1f; over 10: %d, over 20: %d; the band\'s other %d points as stored' % (atStill[tk].min(), atStill[tk].max(), fromRest[tk].max(), pts[int(np.argmax(fromRest[tk]))], np.sort(fromRest[tk])[-2], int((fromRest[tk] > 10).sum()), int((fromRest[tk] > 20).sum()), len(band) - len(pts)))

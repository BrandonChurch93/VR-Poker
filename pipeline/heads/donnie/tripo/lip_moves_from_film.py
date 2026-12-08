#!/usr/bin/env python3
"""lip_moves_from_film.py: in a patch of the rough tier's skin, each shape's moves are taken from the film tier's at the same place of the skin (numpy, scipy).

    python3 lip_moves_from_film.py --rough ROUGH.glb --film FILM.glb --out OUT.glb --x 26,34 --y=-93,-96,-108,-113 [--z 10] [--front 0.2]
                                   [--rough-json R.json] [--film-json F.json] [--report r.json]

WHY: the two tiers are fitted each by itself, and under the same shapes rough's lower lip is drawn longer than film's (lip_profile.py: at the
laugh's peak its band of lip paint is 1.18 to 1.47 of its rest length on rough and 0.99 to 1.16 on film): below the lip's bulge rough's points go
further down under jawOpen and mouthLowerDown than film's at the same place.
WHAT IT WRITES: for every skin point of rough's draw `head` inside the patch, and every shape, the new move is
    (1 - w) * rough's own move + w * film's move at the nearest place of film's skin at rest
where film's move at a place inside a triangle is the three corners' moves weighed by the place (barycentric), and w is 1 inside the patch and
falls to 0 over its edges: --x A,B: 1 for |x| <= A mm, 0 from B; --y T0,T1,B1,B0: 0 above T0, 1 from T1 down to B1, 0 below B0 (smooth steps);
--z: only points in front of this z; --front: only points whose rest normal's z is this or more (0.2: the lip's back face, folded into the
mouth, keeps its own moves). Skin points are those of the triangles that own texels (TIER.json's fit.linings.trianglesThatOwnTexels).
Nothing else in the file is touched: no rest point, no normal, no picture, no other draw, no lining; a shape none of whose moves change keeps
its bytes. The sparse lists of the changed shapes are written again (a row for every point whose move is over 1e-9 of the file's unit).
WHAT IT DOES NOT DO: it does not touch film; it does not move a lining, a tooth, a hair or the lips' inner edge unless the patch holds it.
"""
import argparse, hashlib, json, os, sys
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--rough', required=True); ap.add_argument('--film', required=True); ap.add_argument('--out', required=True)
ap.add_argument('--x', default='26,34'); ap.add_argument('--y', default='-93,-96,-108,-113'); ap.add_argument('--z', type=float, default=10.0)
ap.add_argument('--front', type=float, default=0.2); ap.add_argument('--rough-json'); ap.add_argument('--film-json'); ap.add_argument('--report'); a = ap.parse_args()
Jr, Br = glbio.load(a.rough); Jf, Bf = glbio.load(a.film); Br = bytes(Br); Bf = bytes(Bf)
r = glbio.read_mesh(Jr, Br, 'head'); f = glbio.read_mesh(Jf, Bf, 'head')
missing = [n for n in r['names'] if n not in f['names']]
if missing: sys.exit('film does not carry rough\'s shapes ' + ', '.join(missing))
own = lambda p, j: json.load(open(j or p[:-4] + '.json'))['fit']['linings']['trianglesThatOwnTexels']
Tr = r['T'][:own(a.rough, a.rough_json)]; Tf = f['T'][:own(a.film, a.film_json)]
unit = 1000.0                                                               # the files are in metres; the patch is said in mm
Pr = r['P'] * unit; Pf = f['P'] * unit; Sr = np.asarray(r['S']); Sf = np.asarray(f['S'])[[f['names'].index(n) for n in r['names']]]   # film's shapes in rough's order (film carries more)
skin = np.zeros(len(Pr), bool); skin[Tr.ravel()] = True
step = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
xa, xb = [float(v) for v in a.x.split(',')]; t0, t1, b1, b0 = [float(v) for v in a.y.split(',')]
w = (1 - step((np.abs(Pr[:, 0]) - xa) / (xb - xa))) * step((t0 - Pr[:, 1]) / (t0 - t1)) * (1 - step((b1 - Pr[:, 1]) / (b1 - b0))) * (Pr[:, 2] > a.z) * skin * (r['N'][:, 2] >= a.front)
ids = np.nonzero(w > 0)[0]
if not len(ids): sys.exit('the patch holds no skin point')
# the nearest place of film's skin at rest, for each of rough's points in the patch
fs = np.unique(Tf.ravel()); tree = cKDTree(Pf[fs]); of = [[] for _ in range(len(Pf))]
for ti, t in enumerate(Tf):
    for v in t: of[v].append(ti)
def nearest_on(tri, p):
    A, B, C = tri; ab = B - A; ac = C - A; ap_ = p - A; d1 = ab @ ap_; d2 = ac @ ap_
    if d1 <= 0 and d2 <= 0: return np.array([1.0, 0, 0])
    bp = p - B; d3 = ab @ bp; d4 = ac @ bp
    if d3 >= 0 and d4 <= d3: return np.array([0, 1.0, 0])
    vc = d1 * d4 - d3 * d2
    if vc <= 0 and d1 >= 0 and d3 <= 0: v = d1 / (d1 - d3); return np.array([1 - v, v, 0])
    cp = p - C; d5 = ab @ cp; d6 = ac @ cp
    if d6 >= 0 and d5 <= d6: return np.array([0, 0, 1.0])
    vb = d5 * d2 - d1 * d6
    if vb <= 0 and d2 >= 0 and d6 <= 0: v = d2 / (d2 - d6); return np.array([1 - v, 0, v])
    va = d3 * d6 - d5 * d4
    if va <= 0 and (d4 - d3) >= 0 and (d5 - d6) >= 0: v = (d4 - d3) / ((d4 - d3) + (d5 - d6)); return np.array([0, 1 - v, v])
    dn = 1.0 / (va + vb + vc); v = vb * dn; u = vc * dn; return np.array([1 - v - u, v, u])
new = Sr.copy(); off = []
for p in ids:
    _, near = tree.query(Pr[p], k=8); best = None
    for ti in sorted({t for v in fs[near] for t in of[v]}):
        bc = nearest_on(Pf[Tf[ti]], Pr[p]); d = float(np.linalg.norm(bc @ Pf[Tf[ti]] - Pr[p]))
        if best is None or d < best[0]: best = (d, ti, bc)
    d, ti, bc = best; off.append(d)
    new[:, p, :] = (1 - w[p]) * Sr[:, p, :] + w[p] * np.einsum('i,kij->kj', bc, Sf[:, Tf[ti], :])
new = new.astype(np.float32).astype(np.float64)
# the changed shapes' sparse lists written again; every other byte range is carried as it is (shapes_in.py's way)
mi, pr = glbio.mesh(Jr, Br, 'head')
def view(i):
    v = Jr['bufferViews'][i]; o = v.get('byteOffset', 0); return Br[o:o + v['byteLength']]
blobs = [view(i) for i in range(len(Jr['bufferViews']))]; used = {}
for i, ac in enumerate(Jr['accessors']):
    for b in ([ac['bufferView']] if 'bufferView' in ac else []) + ([ac['sparse']['indices']['bufferView'], ac['sparse']['values']['bufferView']] if 'sparse' in ac else []): used.setdefault(b, []).append(i)
changed = []; n = len(Pr)
for k, t in enumerate(pr['targets']):
    if np.abs(new[k] - Sr[k]).max() == 0: continue
    ac = Jr['accessors'][t['POSITION']]
    if 'sparse' not in ac or 'bufferView' in ac: sys.exit('a shape is not a sparse list')
    for which in ('indices', 'values'):
        s = ac['sparse'][which]
        if s.get('byteOffset', 0) or used[s['bufferView']] != [t['POSITION']]: sys.exit('a shape shares its bytes')
    d = new[k].astype(np.float32); idx = np.nonzero(np.abs(d).max(1) > 1e-9)[0]
    if not len(idx): idx = np.zeros(1, np.int64)
    ct = 5123 if n < 65536 else 5125
    blobs[ac['sparse']['indices']['bufferView']] = idx.astype('<u2' if ct == 5123 else '<u4').tobytes(); ac['sparse']['indices']['componentType'] = ct
    blobs[ac['sparse']['values']['bufferView']] = d[idx].astype('<f4').tobytes(); ac['sparse']['count'] = int(len(idx))
    ac['min'] = d.min(0).tolist(); ac['max'] = d.max(0).tolist(); changed.append(r['names'][k])
out = bytearray()
for i, v in enumerate(Jr['bufferViews']):
    while len(out) % 4: out.append(0)
    v['byteOffset'] = len(out); v['byteLength'] = len(blobs[i]); out += blobs[i]
while len(out) % 4: out.append(0)
Jr['buffers'][0]['byteLength'] = len(out)
glbio.save(a.out, Jr, bytes(out))
J2, B2 = glbio.load(a.out); r2 = glbio.read_mesh(J2, B2, 'head')
if not np.array_equal(r2['P'], r['P']) or not np.array_equal(r2['T'], r['T']) or np.abs(np.asarray(r2['S']) - new).max() > 1e-9: sys.exit('read back: the file is not the one asked for')
for k in ('N', 'UV', 'C', 'part'):
    if k in r and not np.array_equal(r2[k], r[k]): sys.exit('read back: ' + k + ' changed')
moved = np.abs(new - Sr).max(axis=(0, 2)) * unit; per = np.linalg.norm(new - Sr, axis=2).max(1) * unit
rep = dict(tool='pipeline/heads/donnie/tripo/lip_moves_from_film.py', rough=os.path.basename(a.rough), roughSha256=hashlib.sha256(open(a.rough, 'rb').read()).hexdigest(),
           film=os.path.basename(a.film), filmSha256=hashlib.sha256(open(a.film, 'rb').read()).hexdigest(), patchMm=dict(x=[xa, xb], y=[t0, t1, b1, b0], zInFrontOf=a.z, restNormalsZAtLeast=a.front),
           skinPointsInThePatch=int(len(ids)), ofThemAtFullWeight=int((w[ids] >= 1).sum()), nearestPlaceOnFilmsSkinMm=dict(mean=round(float(np.mean(off)), 3), most=round(float(np.max(off)), 3)),
           pointsWithAMoveChanged=int((moved > 0).sum()), shapesWhoseBytesChanged=len(changed), mostAMoveChangedMm=round(float(per.max()), 2),
           shapesByMostChangeMm={r['names'][k]: round(float(per[k]), 2) for k in np.argsort(-per)[:16] if per[k] > 0},
           restPointsChanged=0, bytesBefore=os.path.getsize(a.rough), bytesAfter=os.path.getsize(a.out), outSha256=hashlib.sha256(open(a.out, 'rb').read()).hexdigest())
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))

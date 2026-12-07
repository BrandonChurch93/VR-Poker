#!/usr/bin/env python3
"""eye_moves_from_film.py: round each eye of the rough tier's skin, named shapes' moves are taken from the film tier's at the same place of the skin (numpy, scipy).

    python3 eye_moves_from_film.py --rough ROUGH.glb --film FILM.glb --out OUT.glb --shapes cheekSquintLeft,cheekSquintRight [--r-in 17] [--r-out 24]
                                   [--all-rows] [--rough-json R.json] [--film-json F.json] [--report r.json]

WHY: the two tiers are fitted each by itself; under the laugh's shapes rough's lids stand elsewhere than film's over the same ball (lids_under_a_mix.py:
at the laugh's peak the picture-left eye's opening is 32.0 mm wide on rough and 29.5 on film), and from the seat rough's ball stands before the lower
lid's skin rows at the picture-right eye.
WHAT IT WRITES: for every skin point of rough's draw `head` within --r-out mm (in x and y, at rest) of a ball's middle, and every named shape, the new move is
    (1 - w) * rough's own move + w * film's move at the nearest place of film's skin at rest
where film's move at a place inside a triangle is its three corners' moves weighed by the place, and w is 1 within --r-in and falls smoothly to 0 at --r-out.
Skin points are those of the triangles that own texels (TIER.json's fit.linings.trianglesThatOwnTexels); with --all-rows the lining's points of the head's own
part (_PART 0) in the patch take film's moves too, from the nearest place of all of film's rows of that part.
Nothing else in the file is touched: no rest point, no normal, no picture, no ball, no other draw; a shape none of whose moves change keeps its bytes.
"""
import argparse, hashlib, json, os, sys
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import glbio, eye_rows as er
ap = argparse.ArgumentParser(); ap.add_argument('--rough', required=True); ap.add_argument('--film', required=True); ap.add_argument('--out', required=True); ap.add_argument('--shapes', required=True)
ap.add_argument('--r-in', type=float, default=17.0); ap.add_argument('--r-out', type=float, default=24.0); ap.add_argument('--all-rows', action='store_true')
ap.add_argument('--rough-json'); ap.add_argument('--film-json'); ap.add_argument('--report'); a = ap.parse_args()
assert '/references/' not in os.path.abspath(a.rough) and '/references/' not in os.path.abspath(a.film)
Jr, Br = glbio.load(a.rough); Jf, Bf = glbio.load(a.film); Br = bytes(Br); Bf = bytes(Bf)
r = glbio.read_mesh(Jr, Br, 'head'); f = glbio.read_mesh(Jf, Bf, 'head'); want = a.shapes.split(',')
for n in want:
    if n not in r['names'] or n not in f['names']: sys.exit('a tier does not carry ' + n)
own = lambda p, j: json.load(open(j or p[:-4] + '.json'))['fit']['linings']['trianglesThatOwnTexels']
part = lambda m: np.asarray(m['part']).reshape(-1).round().astype(int) if m.get('part') is not None else np.zeros(len(m['P']), int)
pr_, pf_ = part(r), part(f)
if a.all_rows: Tr = r['T'][(pr_[r['T']] == 0).all(1)]; Tf = f['T'][(pf_[f['T']] == 0).all(1)]
else: Tr = r['T'][:own(a.rough, a.rough_json)]; Tf = f['T'][:own(a.film, a.film_json)]
unit = 1000.0; Pr = r['P'] * unit; Pf = f['P'] * unit; Sr = np.asarray(r['S']); Sf = np.asarray(f['S'])[[f['names'].index(n) for n in r['names']]]
skin = np.zeros(len(Pr), bool); skin[Tr.ravel()] = True; step = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
M = er.load(a.rough); mids = {}
w = np.zeros(len(Pr))
for side in ('L', 'R'):
    e = M['eyeball_' + side]['P'] * unit; c = (e.min(0) + e.max(0)) / 2; mids[side] = [round(float(v), 2) for v in c]
    d = np.hypot(Pr[:, 0] - c[0], Pr[:, 1] - c[1]); w = np.maximum(w, (1 - step((d - a.r_in) / (a.r_out - a.r_in))) * (Pr[:, 2] > c[2] - 5.0))
w = w * skin; ids = np.nonzero(w > 0)[0]
if not len(ids): sys.exit('the patch holds no skin point')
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
new = Sr.copy(); off = []; ks = [r['names'].index(n) for n in want]
for p in ids:
    _, near = tree.query(Pr[p], k=8); best = None
    for ti in sorted({t for v in fs[near] for t in of[v]}):
        bc = nearest_on(Pf[Tf[ti]], Pr[p]); d = float(np.linalg.norm(bc @ Pf[Tf[ti]] - Pr[p]))
        if best is None or d < best[0]: best = (d, ti, bc)
    d, ti, bc = best; off.append(d)
    for k in ks: new[k, p, :] = (1 - w[p]) * Sr[k, p, :] + w[p] * (bc @ Sf[k, Tf[ti], :])
new = new.astype(np.float32).astype(np.float64)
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
M2 = er.load(a.out)
for nm in ('eyeball_L', 'eyeball_R'):
    if not np.array_equal(M2[nm]['P'], M[nm]['P']) or not np.array_equal(M2[nm]['I'], M[nm]['I']): sys.exit('read back: a ball changed')
moved = np.abs(new - Sr).max(axis=(0, 2)) * unit; per = np.linalg.norm(new - Sr, axis=2).max(1) * unit
rep = dict(tool='pipeline/heads/donnie/tripo/eye_moves_from_film.py', rough=os.path.basename(a.rough), roughSha256=hashlib.sha256(open(a.rough, 'rb').read()).hexdigest(),
           film=os.path.basename(a.film), filmSha256=hashlib.sha256(open(a.film, 'rb').read()).hexdigest(), shapesNamed=want, patchMm=dict(ballsMiddles=mids, fullWithin=a.r_in, noneFrom=a.r_out, rows='all of the head\'s own part' if a.all_rows else 'those that own texels'),
           pointsInThePatch=int(len(ids)), ofThemAtFullWeight=int((w[ids] >= 1).sum()), nearestPlaceOnFilmMm=dict(mean=round(float(np.mean(off)), 3), most=round(float(np.max(off)), 3)),
           pointsWithAMoveChanged=int((moved > 0).sum()), shapesWhoseBytesChanged=changed, mostAMoveChangedMm=round(float(per.max()), 2),
           shapesByMostChangeMm={r['names'][k]: round(float(per[k]), 2) for k in np.argsort(-per)[:16] if per[k] > 0},
           restPointsChanged=0, ballsPointsChanged=0, bytesBefore=os.path.getsize(a.rough), bytesAfter=os.path.getsize(a.out), outSha256=hashlib.sha256(open(a.out, 'rb').read()).hexdigest())
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))

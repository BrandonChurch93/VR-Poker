"""The hair points' normals of a rough head against Brandon's hair surface at the same places, and a trial copy with them set to his.

  python3 -B hair_point_normals.py <head glb> [--his /tmp/tripo/donnie] [--radius 1.5] [--least 0] [--out trial.glb] [--patch normals.npz] [--json counts.json]

The hair is the head mesh's points of _PART 6. For each, Brandon's hair points (the points of his kept hair triangles, in the head's frame
by hair.on_head.frames.json) within --radius mm are read; those whose normal lies within 90 degrees of the mean of the built rows' own
facings at that point are kept, and their normals' mean (nearer ones weigh more) is "his normal there". Counted: the angle between the
point's NORMAL and his, and per hair row the angle between the row's own facing and the mean of its three NORMALs, before and after.
--out: NORMAL of every hair point whose angle is over --least degrees set to his normal there (no point moved, no row, no texel changed);
points with none of his points in reach keep theirs. --to facing: the target is not his normal but the built rows' OWN facing at the point
(area-weighted over the rows that use that very point, with the points at the same place whose rows face the same way), so that the
shading normal follows the built surface. --win x0,y0,x1,y1 (mm, front view) with --zmin, and --points 1,2,3, narrow which points may change. The normal picture was baked on the OLD normals: a trial with new normals shows the
baked strands tilted by the same turn; say so with every count. The patch lists the points and their new normals for the head's builder."""
import sys, json, argparse, hashlib, os
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
ap = argparse.ArgumentParser(); ap.add_argument('glb'); ap.add_argument('--his', default='/tmp/tripo/donnie'); ap.add_argument('--frames', default=os.path.join(HERE, 'hair.on_head.frames.json')); ap.add_argument('--key', default='donnie.rough')
ap.add_argument('--kept', default=os.path.join(HERE, 'donnie.hair.kept.npz')); ap.add_argument('--radius', type=float, default=1.5); ap.add_argument('--least', type=float, default=0.0); ap.add_argument('--hairPart', type=int, default=6)
ap.add_argument('--ref', default='rows')        # which of his normals in reach are kept: rows = within 90 degrees of the built rows' facing there; normal = of the point's present NORMAL; none = all
ap.add_argument('--only', default='')          # all (default) or against: only the points of rows that face against the mean of their normals
ap.add_argument('--to', default='his'); ap.add_argument('--win', default=''); ap.add_argument('--zmin', type=float, default=-40.0); ap.add_argument('--points', default='')
ap.add_argument('--out'); ap.add_argument('--patch'); ap.add_argument('--json')
a = ap.parse_args()
J, B = g.load(a.glb); M = g.read_mesh(J, B, 'head'); P = M['P']; T = M['T']; N = M['N'].astype(np.float64); part = M['part'].ravel(); hp = np.where(part == a.hairPart)[0]; hr = np.where((part[T] == a.hairPart).all(1))[0]
F = json.load(open(a.frames))[a.key]; R = np.array(F['R']); I = np.load(a.his + '/I.npy'); kept = np.unpackbits(np.load(a.kept)['kept'])[:len(I)].astype(bool); q = np.unique(I[kept])
HP = F['s'] * (np.load(a.his + '/P.npy')[q].astype(np.float64) @ R.T) + np.array(F['t']); HN = np.load(a.his + '/N.npy')[q].astype(np.float64) @ R.T; HN /= np.maximum(np.linalg.norm(HN, axis=1, keepdims=True), 1e-12)
fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); own = np.zeros_like(P)          # area-weighted facing of the hair rows at each point; points at one place share it
_, place = np.unique(np.round(P * 1e5).astype(np.int64), axis=0, return_inverse=True); place = place.ravel(); acc = np.zeros((place.max() + 1, 3))
for k in range(3): np.add.at(acc, place[T[hr, k]], fn[hr])
own = acc[place]; own /= np.maximum(np.linalg.norm(own, axis=1, keepdims=True), 1e-12)
tree = cKDTree(HP); his = np.zeros((len(P), 3)); has = np.zeros(len(P), bool)
for i, nb in zip(hp, tree.query_ball_point(P[hp], a.radius / 1000)):
    if not nb: continue
    nb = np.array(nb); nb = nb[HN[nb] @ (own[i] if a.ref == 'rows' else N[i] if a.ref == 'normal' else own[i] * 0) >= 0]
    if not len(nb): continue
    w = 1 / (np.linalg.norm(HP[nb] - P[i], axis=1) + 1e-4); v = (HN[nb] * w[:, None]).sum(0); l = np.linalg.norm(v)
    if l > 1e-9: his[i] = v / l; has[i] = True
if a.to == 'facing':
    accp = np.zeros_like(P)
    for k in range(3): np.add.at(accp, T[hr, k], fn[hr])
    order = np.argsort(place[hp], kind='stable'); gp = hp[order]; cuts = np.flatnonzero(np.diff(place[gp])) + 1
    for grp in np.split(gp, cuts):
        for i in grp:
            v = accp[grp][(accp[grp] @ accp[i]) > 0].sum(0); l = np.linalg.norm(v)
            if l > 1e-15: his[i] = v / l; has[i] = True
            else: has[i] = False
def ang(u, v): return np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1)))
def rows_off(Nq):
    m = Nq[T[hr]].sum(1); m /= np.maximum(np.linalg.norm(m, axis=1, keepdims=True), 1e-12); f = fn[hr] / np.maximum(np.linalg.norm(fn[hr], axis=1, keepdims=True), 1e-12); d = ang(f, m)
    return {'rows': int(len(hr)), 'facingAgainstTheMeanOfTheirNormals': int((d > 90).sum()), 'over60': int((d > 60).sum()), 'over30': int((d > 30).sum()), 'deg_mid_95': [round(float(v), 1) for v in np.percentile(d, [50, 95])]}
Nn = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12); w = hp[has[hp]]; d = ang(Nn[w], his[w]); ch = w[d > a.least]
if a.win:
    x0, y0, x1, y1 = [float(v) for v in a.win.split(',')]; mm = P[ch] * 1000; ch = ch[(mm[:, 0] >= x0) & (mm[:, 0] <= x1) & (mm[:, 1] >= y0) & (mm[:, 1] <= y1) & (mm[:, 2] > a.zmin)]
if a.points: ch = np.intersect1d(ch, np.array([int(v) for v in a.points.split(',')]))
if a.only == 'against':
    m_ = Nn[T[hr]].sum(1); bad = hr[(fn[hr] * m_).sum(1) < 0]; ch = np.intersect1d(ch, np.unique(T[bad]))
N2 = Nn.copy(); N2[ch] = his[ch]
Nw = N.astype(np.float32).copy(); Nw[ch] = his[ch]        # what the trial copy carries: the file's own normals as they stand (not made unit), only the named points set
out = {'file': os.path.basename(a.glb), 'sha256': hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), 'hairPoints': int(len(hp)), 'withHisHairInReach': int(len(w)), 'radiusMm': a.radius, 'hisHairPoints': int(len(q)),
       'angleToHisDeg_mid_95_most': [round(float(v), 1) for v in (*np.percentile(d, [50, 95]), d.max())], 'pointsOver30': int((d > 30).sum()), 'pointsOver60': int((d > 60).sum()), 'pointsOver90': int((d > 90).sum()),
       'rowsBefore': rows_off(Nn), 'least': a.least, 'to': a.to, 'window': a.win or None, 'pointsNamed': a.points or None, 'ref': a.ref, 'only': a.only or 'all', 'pointsSetToHis': int(len(ch)), 'rowsAfter': rows_off(N2)}
if a.patch: np.savez_compressed(a.patch, point_index=ch.astype(np.int64), new_no=N2[ch].astype(np.float32))
if a.out:
    mi, pr = g.mesh(J, B, 'head'); g.put(J, B, pr['attributes']['NORMAL'], Nw.astype(np.float32)); g.save(a.out, J, B)
    out['trial'] = os.path.basename(a.out); out['trial_sha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest(); out['trial_bytes'] = os.path.getsize(a.out)
print(json.dumps(out, indent=1))
if a.json: json.dump(out, open(a.json, 'w'), indent=1)

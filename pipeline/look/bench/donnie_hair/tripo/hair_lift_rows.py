"""Large hair rows of a rough head that lie under Brandon's hair surface: split at their middle, the new point lifted to his surface.

  python3 -B hair_lift_rows.py <head glb> [--win -56,58,56,100] [--area 50] [--lack 2] [--most 8] [--radius 0.6] [--levels 2] [--budget 150]
                               [--out trial.glb] [--patch patch.npz] [--json out.json]

Front view of the head's frame (x to his left, y up, z to the front; mm). A hair row (three points of _PART 6) is taken when its middle
lies in --win with z over --zmin, its area is over --area mm2, its facing is within 90 degrees of the mean of its points' normals, and
the lack at its middle (the highest z of Brandon's hair points within --radius mm in x, y, minus the row's z there) is over --lack and
at most --most mm. It becomes three rows around ONE new point at its middle in x, y with his z there; the new point's NORMAL and
TEXCOORD_0 are the row's own at its middle (the mean of its three corners'), so the baked texels are read as before; _PART 6, colour
as the hair's, no step in any shape. A split is not made when one of the three new rows would face more than 90 degrees from the old
row. --levels 2 reads the new rows once more. The largest rows first, at most --budget splits. No point is moved, no texel changed.
--putBack other.glb:4190,6362 first gives the named points the place they have in another file of the same numbering (a point that an
earlier patch moved, taken back); these are the patch's moved_index / moved_to, and the only points moved.
The patch has the keys of hair_tips.py's, numbered on the file read."""
import sys, json, argparse, hashlib, os
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
ap = argparse.ArgumentParser(); ap.add_argument('glb'); ap.add_argument('--his', default='/tmp/tripo/donnie'); ap.add_argument('--frames', default=os.path.join(HERE, 'hair.on_head.frames.json')); ap.add_argument('--key', default='donnie.rough')
ap.add_argument('--kept', default=os.path.join(HERE, 'donnie.hair.kept.npz')); ap.add_argument('--win', default='-56,58,56,100'); ap.add_argument('--area', type=float, default=50.0); ap.add_argument('--lack', type=float, default=2.0)
ap.add_argument('--most', type=float, default=8.0); ap.add_argument('--radius', type=float, default=0.6); ap.add_argument('--levels', type=int, default=2); ap.add_argument('--budget', type=int, default=150); ap.add_argument('--zmin', type=float, default=-40.0)
ap.add_argument('--hairPart', type=int, default=6); ap.add_argument('--putBack'); ap.add_argument('--out'); ap.add_argument('--patch'); ap.add_argument('--json'); a = ap.parse_args()
X0, Y0, X1, Y1 = [float(v) for v in a.win.split(',')]
J, B = g.load(a.glb); B = bytearray(B); M = g.read_mesh(J, B, 'head'); P = M['P'] * 1000; T = M['T'].copy(); NO = M['N'].astype(np.float64); UV = M['UV'].astype(np.float64); part = M['part'].ravel().copy(); n0 = len(P); t0 = len(T)
back = []
if a.putBack:
    og, ol = a.putBack.rsplit(':', 1); Jo, Bo = g.load(og); Po = g.read_mesh(Jo, Bo, 'head')['P'] * 1000
    for k in [int(v) for v in ol.split(',')]:
        assert part[k] == a.hairPart, 'not a hair point: %d' % k; back.append({'point': k, 'fromMm': [round(float(v), 2) for v in P[k]], 'toMm': [round(float(v), 2) for v in Po[k]]}); P[k] = Po[k]
F = json.load(open(a.frames))[a.key]; I = np.load(a.his + '/I.npy'); kept = np.unpackbits(np.load(a.kept)['kept'])[:len(I)].astype(bool); q = np.unique(I[kept])
HP = (F['s'] * (np.load(a.his + '/P.npy')[q].astype(np.float64) @ np.array(F['R']).T) + np.array(F['t'])) * 1000; HP = HP[HP[:, 2] > a.zmin]; tree = cKDTree(HP[:, :2])
def top(p2): nb = tree.query_ball_point(p2, a.radius); return HP[nb, 2].max() if nb else None
def facing(tr): return np.cross(P[tr[1]] - P[tr[0]], P[tr[2]] - P[tr[0]])
def want(r):
    tr = T[r]
    if not (part[tr] == a.hairPart).all(): return None
    m = P[tr].mean(0); f = facing(tr); ar = np.linalg.norm(f) / 2
    if ar <= a.area or not (X0 <= m[0] <= X1 and Y0 <= m[1] <= Y1 and m[2] > a.zmin) or f @ NO[tr].sum(0) <= 0: return None
    z = top(m[:2])
    if z is None or not (a.lack < z - m[2] <= a.most): return None
    return ar, m, z
newP, newN, newUV, newFrom, rows_changed, rows_added, log = [], [], [], [], {}, [], []; todo = list(range(t0)); refused = 0
for level in range(a.levels):
    cand = sorted([(w[0], r, w) for r in todo for w in [want(r)] if w], key=lambda t: -t[0]); todo = []
    for ar, r, (_, m, z) in cand:
        if len(newP) >= a.budget: break
        tr = T[r].copy(); f = facing(tr); k = len(P); p = np.array([m[0], m[1], z]); P = np.vstack([P, p]); new = [np.array([tr[0], tr[1], k]), np.array([tr[1], tr[2], k]), np.array([tr[2], tr[0], k])]
        if min(facing(t) @ f for t in new) <= 0: P = P[:-1]; refused += 1; continue
        nn = NO[tr].sum(0); nn /= np.linalg.norm(nn); NO = np.vstack([NO, nn]); UV = np.vstack([UV, UV[tr].mean(0)]); part = np.append(part, a.hairPart)
        newP.append(p); newN.append(nn); newUV.append(UV[-1]); newFrom.append(r); T[r] = new[0]; T = np.vstack([T, new[1], new[2]])
        if r < t0: rows_changed[r] = new[0].tolist()
        else: rows_added[r - t0] = new[0].tolist()
        rows_added += [new[1].tolist(), new[2].tolist()]; todo += [r, len(T) - 2, len(T) - 1]
        log.append({'level': level + 1, 'row': int(r), 'areaMm2': round(float(ar), 1), 'middleMm': [round(float(v), 1) for v in m], 'liftMm': round(float(z - m[2]), 2), 'newPoint': int(k)})
out = {'file': os.path.basename(a.glb), 'sha256': hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), 'window': a.win, 'areaOverMm2': a.area, 'lackOverMm': a.lack, 'lackAtMostMm': a.most, 'radiusMm': a.radius, 'levels': a.levels, 'budget': a.budget,
       'splits': len(log), 'splitsRefusedForATurnedRow': refused, 'newPoints': len(newP), 'rowsChanged': len(rows_changed), 'rowsAdded': len(rows_added), 'pointsBefore': n0, 'pointsAfter': int(len(P)), 'rowsBefore': t0, 'rowsAfter': int(len(T)),
       'liftMm_mid_most': [round(float(v), 2) for v in (np.median([l['liftMm'] for l in log]), max(l['liftMm'] for l in log))] if log else None, 'liftedAreaMm2': round(float(sum(l['areaMm2'] for l in log if l['level'] == 1)), 1), 'pointsPutBack': back, 'putBackFrom': os.path.basename(a.putBack.rsplit(':', 1)[0]) if a.putBack else None, 'log': log}
if a.patch:
    np.savez(a.patch, moved_index=np.array([b['point'] for b in back], np.int64), moved_to=(np.array([P[b['point']] for b in back]).reshape(-1, 3) / 1000.0).astype(np.float32), new_co=(np.array(newP).reshape(-1, 3) / 1000.0).astype(np.float32), new_no=np.array(newN, np.float32).reshape(-1, 3), new_uv=np.array(newUV, np.float32).reshape(-1, 2),
             new_uv_from_row=np.array(newFrom, np.int64), rows_changed_index=np.array(sorted(rows_changed), np.int64), rows_changed=np.array([rows_changed[k] for k in sorted(rows_changed)], np.int64).reshape(-1, 3), rows_added=np.array(rows_added, np.int64).reshape(-1, 3))
if a.out:
    mi_, pr = g.mesh(J, B, 'head'); n = len(P)
    def grow(acc_i, arr, target):
        ac = J['accessors'][acc_i]; dt = np.dtype(g.CT[ac['componentType']]); raw = np.ascontiguousarray(arr.astype(dt)).tobytes(); B.extend(b'\x00' * ((-len(B)) % 4)); v = dict(buffer=0, byteOffset=len(B), byteLength=len(raw), target=target)
        B.extend(raw); J['bufferViews'].append(v); ac['bufferView'] = len(J['bufferViews']) - 1; ac.pop('byteOffset', None); ac['count'] = int(len(arr.reshape(-1, g.NC[ac['type']])))
        if 'min' in ac: q_ = arr.reshape(-1, g.NC[ac['type']]).astype(dt); ac['min'] = q_.min(0).tolist(); ac['max'] = q_.max(0).tolist()
    at_ = pr['attributes']; C = g.acc(J, B, at_['COLOR_0']); grow(at_['POSITION'], (P / 1000.0).astype(np.float32), 34962); grow(at_['NORMAL'], NO.astype(np.float32), 34962); grow(at_['TEXCOORD_0'], UV.astype(np.float32), 34962)
    grow(at_['COLOR_0'], np.vstack([C, np.full((n - n0, C.shape[1]), C.max(), C.dtype)]), 34962); grow(at_['_PART'], part.astype(np.float32), 34962); grow(pr['indices'], T.reshape(-1), 34963)
    for tg in pr.get('targets', []):
        for acc_i in tg.values():
            ac = J['accessors'][acc_i]; assert 'bufferView' not in ac, 'a shape with rows of its own: not handled'; ac['count'] = n
    g.save(a.out, J, B); out['trial'] = os.path.basename(a.out); out['trial_sha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest(); out['trial_bytes'] = os.path.getsize(a.out)
print(json.dumps({k: v for k, v in out.items() if k != 'log'}, indent=1)); [print(l) for l in log[:8]]
if a.json: json.dump(out, open(a.json, 'w'), indent=1)

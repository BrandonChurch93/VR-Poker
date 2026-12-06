"""Take the folded triangles and their twins out of a piece (B1287 (3)).

    python3 -B ear_untwin.py --ears <name>_ears.<tier>.npz [--keep none|facing]

ear_reduce.py --twin 1 adds, for every triangle turned against Brandon's surface (a fold of the weld's strip), a twin: the same three points gone round the
other way, at the same place. MEASURED on Sal's film piece: in a still drawn by Blender (which draws both sides of every triangle) such a pair, lying in the
same place, comes out near black (a dark wedge behind the lower helix of his left ear, 95 mm2 of triangle), though each of the two has the tile's own colour.
Here every pair of triangles on the same three places is found; --keep none takes both out, --keep facing (the default) keeps the one of the two whose own
normal agrees with its points' normals and takes the other out. Writes the npz again and says the counts.
"""
import sys, json, numpy as np
a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); E = dict(np.load(arg['--ears'])); co = E['co'].astype(np.float64); tri = E['tri'].astype(np.int64); keep_ = arg.get('--keep', 'facing')
_, place = np.unique(np.round(co * 1e6).astype(np.int64), axis=0, return_inverse=True); place = place.ravel(); key = np.sort(place[tri], axis=1)
_, inv, cnt = np.unique(key, axis=0, return_inverse=True, return_counts=True); inv = inv.ravel(); dup = cnt[inv] > 1
n = np.cross(co[tri[:, 1]] - co[tri[:, 0]], co[tri[:, 2]] - co[tri[:, 0]]); agree = (n * E['no'].astype(np.float64)[tri].sum(1)).sum(1) > 0
out = dup & ((keep_ == 'none') | ~agree)
for k in np.unique(inv[dup]):          # of a pair both of which agree (or neither), the later one goes
    m = np.nonzero((inv == k) & ~out)[0]
    if len(m) > 1 and keep_ != 'none': out[m[1:]] = True
    if keep_ != 'none' and not ((inv == k) & ~out).any(): out[np.nonzero(inv == k)[0][0]] = False
area = 0.5 * np.linalg.norm(n, axis=1) * 1e6; E['tri'] = E['tri'][~out]
said = json.loads(str(E['said'])); res = dict(tool='ear_untwin.py', keep=keep_, trianglesBefore=int(len(tri)), trianglesInPairsAtTheSamePlace=int(dup.sum()), takenOut=int(out.sum()), theirAreaMm2=round(float(area[out].sum()), 1), trianglesAfter=int((~out).sum()))
said['untwin'] = res; E['said'] = json.dumps(said); np.savez(arg['--ears'], **E); print(json.dumps(res))

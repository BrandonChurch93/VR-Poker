"""A lap under the head's skin along the piece's free rim (the film pieces' see-through, B1272 (4), B1278).

    python3 -B ear_skirt.py --ears <name>_ears.<tier>.npz --his <folder of his arrays> --frames frames.json --key vince.film [--at <ear_slits.py's json of the head with the piece> --near 2 --out 2.5 --down 0.4 --welded 0 --json out.json]

MEASURED cause of the see-through that is left when the head's triangles over the ear are gone: the piece's rim and the head's edge are one line only where
they are welded point to point; past a welded run's end, and where the hole's edge is the head's hair, the reduced piece's rim stands 0.3 to 2 mm inside the
head's edge and the eye looks between them. Here every rim edge of the piece that is not welded at both ends gets a strip: each of its points again, set
--out mm outward (in the piece's own plane there, away from the piece), brought to the nearest place of Brandon's whole surface (not only the cut: the free rim
is the cut's own border) and from there --down mm under it (against the point's normal), and two triangles between the edge and the two new points. The new points take their rim point's normal and its place in the tile (so the strip shows the rim's own colour where it is
seen at all); they are welded to nothing. Twins of a rim point at a seam of the unwrapping count as one place.
With --at only the rim edges by a see-through place get the strip: an edge whose middle, in the picture of that place's view, lies within --near mm + the
place's own width (the root of its area) of it. Laid along the whole free rim the strip is seen wherever the head's hair stands under his surface
(MEASURED on Vince's film head: 142.9 and 236.1 mm2 from the side), so it is laid only where the eye looks through.
With --welded 1 a rim edge welded at both ends gets the strip too (where the head's triangle beyond a welded edge was taken out afterwards by
ear_shards.py --drop, the welded edge borders a hole).
Writes the same npz again with the strip added (`skirt`: true for the new points) and says the counts and the new points' distances to his surface.
"""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_surf
a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); OUT = float(arg.get('--out', 2.5)) / 1000.0; DOWN = float(arg.get('--down', 0.4)) / 1000.0
E = dict(np.load(arg['--ears'])); said = json.loads(str(E['said']))
fr = ear_surf.frame(arg['--key'], arg['--frames']); HP = ear_surf.to_head_mm(np.load(arg['--his'] + '/P.npy').astype(np.float64), fr); HI = np.load(arg['--his'] + '/I.npy').astype(np.int64)
lo = E['co'].astype(np.float64).min(0) * 1000.0 - 15; hi = E['co'].astype(np.float64).max(0) * 1000.0 + 15; hm = HP[HI].mean(1); reg = ((hm > lo) & (hm < hi)).all(1) & (np.abs(hm[:, 0]) > 25)
us, iv = np.unique(HI[reg], return_inverse=True); HIS = ear_surf.Surf(HP[us], iv.reshape(-1, 3))
if 'skirt' in E: raise SystemExit('this file has its strip already')
co = E['co'].astype(np.float64); no = E['no'].astype(np.float64); tri = E['tri'].astype(np.int64); side = E['side']; weld = E['weld'].astype(np.int64)
_, place = np.unique(np.round(co * 1e6).astype(np.int64), axis=0, return_inverse=True); place = place.ravel()
welded = np.zeros(place.max() + 1, bool); welded[place[weld >= 0]] = True
ed = {}
for t, (i, j, k) in enumerate(tri):
    for u, v, w in ((i, j, k), (j, k, i), (k, i, j)): ed.setdefault((min(place[u], place[v]), max(place[u], place[v])), []).append((u, v, w))
free = [e[0] for e in ed.values() if len(e) == 1]; rimEdges = len(free); free = [e for e in free if arg.get('--welded') == '1' or not (welded[place[e[0]]] and welded[place[e[1]]])]
notWelded = len(free); places = 0
if '--at' in arg:
    D = json.load(open(arg['--at'])); zc = (D['box_zy_mm'][0] + D['box_zy_mm'][2]) / 2.0; NEAR = [float(v) for v in str(arg.get('--near', 2.0)).split(',')] * 2; mid = np.array([(co[u] + co[v]) / 2 for u, v, w in free]) * 1000.0; sd = np.array([side[u] for u, v, w in free]); take = np.zeros(len(free), bool)
    for k, v in D['sides'].items():
        nm, _, yaw = k.split(' '); sg = 1 if nm == 'hisLeft' else -1; r = np.radians(float(yaw)); rt = np.array([-sg * np.sin(r), 0, np.cos(r)])
        for x in v['theLargest']: places += 1; take |= (sd == (0 if sg == 1 else 1)) & (np.hypot((mid - [0, 0, zc]) @ rt - x['acrossMm'], mid[:, 1] - x['y']) < NEAR[0 if sg == 1 else 1] + np.sqrt(x['mm2']))
    free = [e for e, k in zip(free, take) if k]
outv = {}                                             # a place's outward way: the sum of its free edges' own
eo = []
for u, v, w in free:
    t = co[v] - co[u]; n = np.cross(t, co[w] - co[u]); o = np.cross(t, n); o /= max(np.linalg.norm(o), 1e-12)
    if o @ (co[w] - co[u]) > 0: o = -o
    eo.append(o)
    for p in (u, v): outv[place[p]] = outv.get(place[p], 0) + o
newi = {}; nco = []; nsrc = []
def twin(p):
    if p not in newi:
        o = outv[place[p]]; o = o - (o @ no[p]) * no[p]; o /= max(np.linalg.norm(o), 1e-12); newi[p] = len(co) + len(nco); nco.append(co[p] + OUT * o - DOWN * no[p]); nsrc.append(p)
    return newi[p]
ntri = []
for u, v, w in free: qu = twin(u); qv = twin(v); ntri += [(v, u, qu), (v, qu, qv)]
nsrc = np.array(nsrc, np.int64); nco = np.array(nco); n = len(nsrc)
nco = HIS.closest(nco * 1000.0 + DOWN * 1000.0 * no[nsrc])[1] / 1000.0 - DOWN * no[nsrc]      # on his whole surface, then --down under it
E['co'] = np.r_[co, nco].astype(E['co'].dtype); E['tri'] = np.r_[tri, np.array(ntri, np.int64)].astype(E['tri'].dtype); E['skirt'] = np.r_[np.zeros(len(co), bool), np.ones(n, bool)]
for k in ('no', 'uv', 'side', 'chart', 'rim'): E[k] = np.concatenate([E[k], E[k][nsrc]])
E['under'] = np.r_[E['under'], np.full(n, DOWN * 1000.0)].astype(E['under'].dtype); E['weld'] = np.r_[E['weld'], np.full(n, -1)].astype(E['weld'].dtype); E['weldToHis'] = np.r_[E['weldToHis'], np.zeros(n, bool)]
res = dict(tool='ear_skirt.py', outMm=OUT * 1000.0, downMm=DOWN * 1000.0, rimEdges=rimEdges, ofThoseNotWeldedAtBothEnds=notWelded, seeThroughPlacesNamed=places, edgesGivenTheStrip=len(free), pointsAdded=int(n), trianglesAdded=len(ntri), pointsAfter=int(len(E['co'])), trianglesAfter=int(len(E['tri'])), sides={})
for s, nm in enumerate(('hisLeft', 'hisRight')):
    S = HIS; sk = E['skirt'] & (E['side'] == s); al = E['side'] == s
    d = S.closest(E['co'][sk].astype(np.float64) * 1000.0)[0] if sk.any() else np.zeros(1); da = S.closest(E['co'][al].astype(np.float64) * 1000.0)[0]
    res['sides'][nm] = dict(stripPoints=int(sk.sum()), stripToHisSurfaceMm_mean_p95_most=[round(float(d.mean()), 3), round(float(np.percentile(d, 95)), 3), round(float(d.max()), 3)],
                            everyPointWithTheStrip=int(al.sum()), everyPointToHisSurfaceMm_mean_p95_most=[round(float(da.mean()), 3), round(float(np.percentile(da, 95)), 3), round(float(da.max()), 3)])
said['skirt'] = res; E['said'] = json.dumps(said); np.savez(arg['--ears'], **E); print(json.dumps(res))
if '--json' in arg: json.dump(res, open(arg['--json'], 'w'), indent=1)

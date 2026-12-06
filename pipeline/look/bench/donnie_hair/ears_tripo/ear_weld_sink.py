"""Slide one welded point of a piece to the deepest place of Brandon's surface nearby, as the eye has it from the side (B1336 (1): the dark sliver in Sal's
rough right concha).

    python3 -B ear_weld_sink.py --ears <name>_ears.<tier>.npz --his <folder: P.npy I.npy> --frames frames.json --key sal.rough --point 742 --near y,z [--r 6] [--cell 0.5] [--json out.json]

MEASURED cause on Sal's rough piece: the thinned head's cut border has a point under the ear's own bowl (at the concha's top), the piece has a welded point on
it, and the weld's one large triangle from there to the lobe's foot and behind the ear (1,325 mm2, with its twin) runs straight where the bowl dips to the ear
canal: it stands up to 3 mm before the bowl's floor and covers it with a flat pane; the canal's dark floor shows past the pane's straight edge as a hard-edged
dark sliver.

Here the welded point is set on the place of Brandon's surface, within --r mm of --near (y,z in head mm) in the picture from the side, that the eye meets
deepest: his surface is read in cells of --cell mm, each cell keeps the point of his nearest the eye, and the cell whose kept point is deepest wins. The
point's normal is his there. Then every triangle on the point is tried against the rest of the piece, from the side: the area where it stands before the
piece's own surface inside --r x 4 of --near is said before and after (mm2, cells of 0.25 mm). The triangles and points are not changed in number.
"""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_surf
a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); E = dict(np.load(arg['--ears'], allow_pickle=True)); q = int(arg['--point']); R = float(arg.get('--r', 6)); CELL = float(arg.get('--cell', 0.5))
ny, nz = [float(v) for v in arg['--near'].split(',')]; co = E['co'].astype(np.float64) * 1000.0; tri = E['tri'].astype(np.int64); s = int(E['side'][q]); sg = 1.0 if s == 0 else -1.0      # the eye stands at sg * x large
fr = ear_surf.frame(arg['--key'], arg['--frames']); HP = ear_surf.to_head_mm(np.load(arg['--his'] + '/P.npy').astype(np.float64), fr); HI = np.load(arg['--his'] + '/I.npy').astype(np.int64).reshape(-1, 3)
m = (sg * HP[:, 0] > 40) & (np.hypot(HP[:, 1] - ny, HP[:, 2] - nz) < R); idx = np.nonzero(m)[0]; cy = np.floor((HP[idx, 1] - ny) / CELL).astype(int); cz = np.floor((HP[idx, 2] - nz) / CELL).astype(int)
best = {}
for i, k in zip(idx, zip(cy.tolist(), cz.tolist())):
    if k not in best or sg * HP[i, 0] > sg * HP[best[k], 0]: best[k] = i          # the point of his nearest the eye in this cell
kept = np.array(list(best.values())); win = kept[np.argmin(sg * HP[kept, 0])]; to = HP[win].copy()
tn = np.cross(HP[HI[:, 1]] - HP[HI[:, 0]], HP[HI[:, 2]] - HP[HI[:, 0]]); use = np.nonzero((HI == win).any(1))[0]; nrm = tn[use].sum(0); nrm /= max(np.linalg.norm(nrm), 1e-12)
def before_the_piece(c):
    """area (mm2) where a triangle on the point stands before the piece's other triangles, from the side, within 4 R of --near"""
    on = (tri == q).any(1); mine = np.nonzero(on)[0]; rest = np.nonzero(~on & (E['side'][tri[:, 0]] == s))[0]; g = np.arange(-4 * R, 4 * R, 0.25) + 0.125; Y, Z = np.meshgrid(ny + g, nz + g, indexing='ij'); P2 = np.c_[Y.ravel(), Z.ravel()]
    def depth(ts):
        d = np.full(len(P2), -np.inf)       # sg * x of the surface nearest the eye
        for i in ts:
            p = c[tri[i]]; A = np.array([[p[1, 1] - p[0, 1], p[2, 1] - p[0, 1]], [p[1, 2] - p[0, 2], p[2, 2] - p[0, 2]]]); det = np.linalg.det(A)
            if abs(det) < 1e-9: continue
            uv = np.linalg.solve(A, (P2 - p[0, 1:]).T).T; ins = (uv[:, 0] >= 0) & (uv[:, 1] >= 0) & (uv.sum(1) <= 1); x = sg * (p[0, 0] + uv[:, 0] * (p[1, 0] - p[0, 0]) + uv[:, 1] * (p[2, 0] - p[0, 0])); d[ins] = np.maximum(d[ins], x[ins])
        return d
    dm = depth(mine); dr = depth(rest); both = np.isfinite(dm) & np.isfinite(dr); dm = np.where(both, dm, 0.0); dr = np.where(both, dr, 0.0); over = both & (dm > dr + 0.05)
    return round(float(over.sum() * 0.0625), 1), (round(float((dm - dr)[over].max()), 2) if over.any() else 0.0)
b_area, b_most = before_the_piece(co); was = co[q].copy(); co2 = co.copy(); co2[q] = to; a_area, a_most = before_the_piece(co2)
res = dict(tool='ear_weld_sink.py', point=q, side='hisLeft' if s == 0 else 'hisRight', standsOnHeadPoint=int(E['weld'][q]), trianglesOnIt=int((tri == q).any(1).sum()), nearYZ=[ny, nz], rMm=R, cellMm=CELL,
           was=[round(float(v), 2) for v in was], now=[round(float(v), 2) for v in to], movedMm=round(float(np.linalg.norm(to - was)), 2), deeperMm=round(float(sg * (was[0] - to[0])), 2),
           itsTrianglesBeforeThePiecesOwnSurfaceFromTheSide=dict(before=dict(mm2=b_area, mostMm=b_most), after=dict(mm2=a_area, mostMm=a_most)), points=int(len(co)), triangles=int(len(tri)))
E['co'][q] = (to / 1000.0).astype(E['co'].dtype); E['no'][q] = nrm.astype(E['no'].dtype); said = json.loads(str(E['said'])); said.setdefault('weldSink', []).append(res); E['said'] = json.dumps(said); np.savez(arg['--ears'], **E); print(json.dumps(res))
if '--json' in arg: json.dump(res, open(arg['--json'], 'w'), indent=1)

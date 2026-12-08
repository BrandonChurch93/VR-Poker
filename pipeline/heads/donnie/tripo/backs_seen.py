"""backs_seen.py: what a one-sided skin would open, read from several places round the head on the processor (numpy).

    python3 backs_seen.py --glb TIER.glb --marks own:0,laid:6651,lining:6714,bag:7785,hair:8002 [--face '{"jawOpen":0.5}']
                          [--views seat,front,...] [--mm 0.3] [--near-mm 1.0] [--near-kinds hair:8,own:64,...] [--also eyeball_L,eyeball_R,teeth_upper,...]
                          [--json out.json] [--png-dir DIR] [--rows-out rows.json]

WHY: the face's material is two-sided. The page draws fragments of it from the back (seat_pair.mjs --mark-backs counts them); a one-sided
material draws none, and then every triangle that is seen from its back is a hole. This reader says how much of the head's draw would be
such a hole, from where, and of which kind.

THE READING: the head's draw (--draw, default head), its points moved by --face (a name stands for Left and Right), is drawn into a depth
picture from each view: a pinhole at the view's place looking at --aim, --mm millimetres a picture point at the aim's distance. Each picture
point takes the nearest triangle. Where that triangle is turned away from the pinhole the point is a BACK point. For each back point the
nearest triangle behind it that faces the pinhole is found: if it lies within --near-mm behind, a one-sided material shows that triangle
there (a leaf of a fold over the skin: no hole to the eye); otherwise it is counted OPEN. --near-kinds gives a kind of rows its own
millimetres (skin and linings lie over skin or lining however far behind; hair lies over hair only close behind). --also names other draws of the file that are
drawn too (teeth, eyeballs, hair): they hide what lies behind them and are never counted themselves. The neck's open end, which the body
covers in the game, is shut by a lid --neck-mm above the draw's lowest point, as wide as the draw's lowest 5 mm (-1: no lid).

--marks names the rows of the head's draw: kind:firstRow, in rising order; a kind runs to the next kind's first row.
The views (mm in the head's frame: origin between the eyes, x to his left, y up, z forward):
  seat [896, 309.5, 663.5] (the game's seat at 3x, fitted from a probe)   seatR [-896, 309.5, 663.5]   front [0, 0, 1100]
  left [1100, 0, 100]   right [-1100, 0, 100]   below [0, -600, 900]   above [0, 600, 900]   left45 [780, 0, 780]   right45 [-780, 0, 780]
  back [0, 0, -1100]   backL [780, 0, -780]   backR [-780, 0, -780]   lowL [650, -600, 650]   lowR [-650, -600, 650]   lowBack [0, -700, -850]
  top [0, 1100, 60]
--rows-out writes, for the tool that turns triangles (turn_out.py): open = each triangle with open points and how many from which view;
front = each triangle that is the nearest and faces the pinhole at some point, with the count over the views.
"""
import argparse, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit

VIEWS = dict(seat=[896, 309.5, 663.5], seatR=[-896, 309.5, 663.5], front=[0, 0, 1100], left=[1100, 0, 100], right=[-1100, 0, 100], below=[0, -600, 900], above=[0, 600, 900],
             left45=[780, 0, 780], right45=[-780, 0, 780], back=[0, 0, -1100], backL=[780, 0, -780], backR=[-780, 0, -780], lowL=[650, -600, 650], lowR=[-650, -600, 650],
             lowBack=[0, -700, -850], top=[0, 1100, 60])
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--draw', default='head'); ap.add_argument('--marks', required=True); ap.add_argument('--face', default='{}')
ap.add_argument('--views', default=','.join(VIEWS)); ap.add_argument('--mm', type=float, default=0.3); ap.add_argument('--near-mm', type=float, default=1.0); ap.add_argument('--near-kinds', default=''); ap.add_argument('--aim', default='0,-40,-50')
ap.add_argument('--half', default='170,200'); ap.add_argument('--also', default=''); ap.add_argument('--neck-mm', type=float, default=1.0); ap.add_argument('--json'); ap.add_argument('--png-dir'); ap.add_argument('--rows-out')
a = ap.parse_args()
J, B = glbedit.load(a.glb); face = json.loads(a.face)


def moved(name):
    m = glbedit.read(J, B, name); P = np.asarray(m['P'], float).copy()
    for k, w in face.items():
        for i, nm in enumerate(m.get('names', []) or []):
            if nm == k or nm in (k + 'Left', k + 'Right'): P += w * np.asarray(m['S'][i], float)
    step = next((n.get('translation') for n in J['nodes'] if n.get('name') == name and 'mesh' in n), None)   # the draw's own step under the file's root
    if step: P += np.array(step, float)
    return P * 1000.0, np.asarray(m['T']).reshape(-1, 3)


P, T = moved(a.draw); marks = [(s.split(':')[0], int(s.split(':')[1])) for s in a.marks.split(',')]; kinds = [k for k, _ in marks]
kind = np.zeros(len(T), int)
for i, (_, r0) in enumerate(marks): kind[r0:] = i
others = [moved(n) for n in a.also.split(',') if n]
if a.neck_mm >= 0:                                         # the neck's open end is the body's: a lid over it, so that no view looks up into the head
    from scipy.spatial import ConvexHull
    y0 = float(P[:, 1].min()) + a.neck_mm; low = P[P[:, 1] < y0 + 5.0][:, [0, 2]]; hull = low[ConvexHull(low).vertices]; lid = np.c_[hull[:, 0], np.full(len(hull), y0), hull[:, 1]]
    others.append((lid, np.array([[0, i, i + 1] for i in range(1, len(lid) - 1)])))
aim = np.array([float(x) for x in a.aim.split(',')]); hw, hh = [float(x) for x in a.half.split(',')]; W = int(2 * hw / a.mm); H = int(2 * hh / a.mm)


def draw_into(zb, ib, Q, Tr, ids, want):
    """rasterise triangles Tr of camera-space points Q (x right, y down, z depth) where want[t]; keeps the nearest"""
    f = D0 / a.mm; sx = Q[:, 0] / Q[:, 2] * f + W / 2; sy = Q[:, 1] / Q[:, 2] * f + H / 2; iw = 1.0 / Q[:, 2]
    tx = sx[Tr]; ty = sy[Tr]
    for t in np.nonzero(want & (tx.max(1) >= 0) & (tx.min(1) <= W) & (ty.max(1) >= 0) & (ty.min(1) <= H))[0]:
        ax, bx, cx = tx[t]; ay, by, cy = ty[t]; den = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
        if abs(den) < 1e-12: continue
        j0 = max(0, int(np.floor(min(ax, bx, cx) - 0.5))); j1 = min(W, int(np.ceil(max(ax, bx, cx) + 0.5))); i0 = max(0, int(np.floor(min(ay, by, cy) - 0.5))); i1 = min(H, int(np.ceil(max(ay, by, cy) + 0.5)))
        if j1 <= j0 or i1 <= i0: continue
        GX, GY = np.meshgrid(np.arange(j0, j1) + 0.5, np.arange(i0, i1) + 0.5)
        w1 = ((GX - ax) * (cy - ay) - (cx - ax) * (GY - ay)) / den; w2 = ((bx - ax) * (GY - ay) - (GX - ax) * (by - ay)) / den; w0 = 1 - w1 - w2
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); z = w0 * iw[Tr[t, 0]] + w1 * iw[Tr[t, 1]] + w2 * iw[Tr[t, 2]]
        sub = zb[i0:i1, j0:j1]; win = ins & (z > sub); sub[win] = z[win]
        if ib is not None: ib[i0:i1, j0:j1][win] = ids[t]


near_by = {x.split(':')[0]: float(x.split(':')[1]) for x in a.near_kinds.split(',') if x}; near_of = np.array([near_by.get(k, a.near_mm) for k in kinds])
out = dict(tool='backs_seen.py', file=os.path.basename(a.glb), face=face, draw=a.draw, rows=dict(marks), mmAPoint=a.mm, nearMm=a.near_mm, nearMmByKind={k: float(near_of[i]) for i, k in enumerate(kinds)}, alsoDrawn=[n for n in a.also.split(',') if n], views={})
rows_open = {}; rows_front = {}
for v in a.views.split(','):
    C = np.array(VIEWS[v], float); fwd = aim - C; D0 = float(np.linalg.norm(fwd)); fwd /= D0; right = np.cross(fwd, [0, 1, 0] if abs(fwd[1]) < 0.95 else [0, 0, -1]); right /= np.linalg.norm(right); down = np.cross(fwd, right)
    R = np.stack([right, down, fwd]); Q = (P - C) @ R.T
    fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); back = (fn * (P[T].mean(1) - C)).sum(1) > 0
    zb = np.full((H, W), -np.inf); ib = np.full((H, W), -1, int); draw_into(zb, ib, Q, T, np.arange(len(T)), np.ones(len(T), bool))
    zf = np.full((H, W), -np.inf); draw_into(zf, None, Q, T, None, ~back)                       # the nearest triangle that faces the pinhole
    zo = np.full((H, W), -np.inf)
    for Po, To in others: draw_into(zo, None, (Po - C) @ R.T, To, None, np.ones(len(To), bool))
    hit = (ib >= 0) & (zb >= zo); tb = np.where(hit, ib, 0); bk = hit & back[tb]
    gap = np.where(zf > 0, 1.0 / np.maximum(zf, 1e-12) - 1.0 / np.maximum(zb, 1e-12), np.inf)   # mm from the back point to the facing triangle behind it
    opn = bk & ~(gap <= near_of[kind[tb]])
    res = dict(placeMm=VIEWS[v], pointsOnTheDraw=int(hit.sum()), backPoints=int(bk.sum()), ofThemOpen=int(opn.sum()), byKind={})
    edges = [1, 2, 4, 8, 16, 32, 64]; res['backPointsByMmToTheFacingTriangleBehind'] = {k: {('<=%d' % e): int((bk & (kind[tb] == i) & (gap <= e)).sum()) for e in edges} | {'none': int((bk & (kind[tb] == i) & ~np.isfinite(gap)).sum())} for i, k in enumerate(kinds) if (bk & (kind[tb] == i)).any()}
    for i, k in enumerate(kinds):
        res['byKind'][k] = dict(points=int((hit & (kind[tb] == i)).sum()), back=int((bk & (kind[tb] == i)).sum()), open=int((opn & (kind[tb] == i)).sum()), triangles=int(len(np.unique(ib[opn & (kind[tb] == i)]))))
    out['views'][v] = res
    for t, c in zip(*np.unique(ib[opn], return_counts=True)): rows_open.setdefault(int(t), {})[v] = int(c)
    for t, c in zip(*np.unique(ib[hit & ~bk], return_counts=True)): rows_front[int(t)] = rows_front.get(int(t), 0) + int(c)
    if a.png_dir:
        from PIL import Image
        os.makedirs(a.png_dir, exist_ok=True); im = np.zeros((H, W, 3), np.uint8); im[hit] = (90, 90, 90); im[hit & (kind[tb] > 1)] = (60, 60, 110); im[bk] = (255, 200, 0); im[opn] = (255, 40, 40)
        Image.fromarray(im).save(os.path.join(a.png_dir, 'backs.%s.png' % v))
out['trianglesOpenFromAnyView'] = {k: int(sum(1 for t in rows_open if kind[t] == i)) for i, k in enumerate(kinds)}
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
if a.rows_out: json.dump(dict(file=os.path.basename(a.glb), face=face, triangles=int(len(T)), open={str(t): d for t, d in sorted(rows_open.items())}, front={str(t): c for t, c in sorted(rows_front.items())}), open(a.rows_out, 'w'))
for v, r in out['views'].items(): print(v, 'on the draw', r['pointsOnTheDraw'], 'back', r['backPoints'], 'open', r['ofThemOpen'], {k: (d['back'], d['open'], d['triangles']) for k, d in r['byKind'].items() if d['back']})
print('triangles open from any view:', out['trianglesOpenFromAnyView'])

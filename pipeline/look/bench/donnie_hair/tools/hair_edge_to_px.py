"""A trial on a COPY of a head (B2042 (4), Donnie: the hair's outline at the sideburn's end): named points of the hair's edge are moved so that they fall on named px
of a game still, RECKONED from the still's own record (tools/still_rows.py stand). No point is added, no row, unwrapping or texel changes; only places of points.

  python3 -B hair_edge_to_px.py --head head.glb --still still.png --plane a:b,c:d --move 'p,q>x,y;p,q>x,y' [--half 'r<p;s<p'] [--his his_still.png --box x0,y0,x1,y1 --step 40]
                                [--out trial.glb] --json out.json

--plane a:b,c:d  the two directions a move is made of: from point a to point b and from point c to point d of the head as it stands (the hair's own run there).
--move           the first point of each group is brought to px x,y by a move in that plane; the group's other points take the same move (mm).
                 Every point of the head that lies at the same place as a moved point (a copy at a border of the unwrapping, the doubled back rows) moves with it.
--half           point r takes half the move of point p (the stretch is shared over two rings of rows).
TOLD: each move in mm; for every row that has a moved point its least texels of TEXCOORD_0 to the mm before and after (tools/still_rows.py stretch, 1024 picture);
with --his and --box: the px of the box that are lighter than Brandon's still by over --step lum (row SP's px, of --still as it was drawn) and how many of them the
nearest front row is an all-hair row before and after the move (RECKONED: nothing is drawn here); the box's px on all-hair rows before and after.
Without --out nothing is written but the json. The normals and the shapes of the face are left as they are.
"""
import sys, os, json, argparse, hashlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
from still_rows import stand, raster, stretch

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--still', required=True); ap.add_argument('--plane', required=True); ap.add_argument('--move', required=True); ap.add_argument('--half', default='')
    ap.add_argument('--his'); ap.add_argument('--box'); ap.add_argument('--step', type=float, default=40); ap.add_argument('--out'); ap.add_argument('--json', required=True); ap.add_argument('--mesh', default='head'); ap.add_argument('--hair', type=int, default=6)
    a = ap.parse_args(); sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest(); J, B = g.load(a.head); M = g.read_mesh(J, B, a.mesh); T = M['T']; part = M['part'].ravel(); rec = json.load(open(a.still + '.record.json'))
    P0 = M['P'].copy(); (pa, pb), (pc, pd) = [[int(v) for v in s.split(':')] for s in a.plane.split(',')]; d1 = P0[pb] - P0[pa]; d1 /= np.linalg.norm(d1); d2 = P0[pd] - P0[pc]; d2 /= np.linalg.norm(d2)
    same = lambda i: np.nonzero(np.abs(P0 - P0[i]).max(1) < 1e-6)[0]
    def px(p): return stand({'P': p[None, :]}, rec)[0, :2]
    P = P0.copy(); moves = []; by = {}
    for grp in a.move.split(';'):
        ids, to = grp.split('>'); ids = [int(v) for v in ids.split(',')]; to = np.array([float(v) for v in to.split(',')]); st = np.zeros(2)
        for _ in range(12):                                          # Newton on the two lengths (m) along the plane's directions
            q = P0[ids[0]] + st[0] * d1 + st[1] * d2; r = px(q) - to; e = 1e-5
            Jc = np.stack([(px(q + e * d1) - px(q)) / e, (px(q + e * d2) - px(q)) / e], 1); st = st - np.linalg.solve(Jc, r)
        mv = st[0] * d1 + st[1] * d2; by[ids[0]] = mv; n = 0
        for i in ids:
            s = same(i); P[s] = P0[s] + mv; n += len(s)
        moves.append({'points': ids, 'toPx': to.tolist(), 'fromPx': [round(float(v), 1) for v in px(P0[ids[0]])], 'landsPx': [round(float(v), 2) for v in px(P[ids[0]])], 'moveMm': [round(float(v) * 1000, 2) for v in mv], 'lengthMm': round(float(np.linalg.norm(mv)) * 1000, 2), 'pointsMovedWithCopies': n})
    for h in [s for s in a.half.split(';') if s]:
        r, p = [int(v) for v in h.split('<')]; s = same(r); P[s] = P0[s] + 0.5 * by[p]; moves.append({'points': [r], 'halfOf': p, 'moveMm': [round(float(v) * 500, 2) for v in by[p]], 'pointsMovedWithCopies': int(len(s))})
    moved = np.nonzero(np.abs(P - P0).max(1) > 0)[0]; rows = np.nonzero(np.isin(T, moved).any(1))[0]; M1 = dict(M); M1['P'] = P; _, l0, _ = stretch(M, (1024, 1024)); _, l1, _ = stretch(M1, (1024, 1024)); hp = (part[T] == a.hair).all(1)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hair_edge_to_px.py', 'head': os.path.basename(a.head), 'headSha256': sha(a.head), 'still': os.path.basename(a.still), 'stillSha256': sha(a.still), 'forward': rec['asDrawn']['headsForwardInTheRoom'],
           'checkout': rec.get('checkout'), 'cameraOfThisStill': rec.get('cameraOfThisStill'), 'plane': a.plane, 'moves': moves, 'pointsMoved': int(len(moved)), 'rowsWithAMovedPoint': int(len(rows)), 'ofThemAllHair': int(hp[rows].sum()),
           'leastTexelsAMm_ofThoseRows': {'before_least_middle': [round(float(l0[rows].min()), 3), round(float(np.median(l0[rows])), 3)], 'after_least_middle': [round(float(l1[rows].min()), 3), round(float(np.median(l1[rows])), 3)],
                                         'byRow': [{'row': int(t), 'allHair': bool(hp[t]), 'before': round(float(l0[t]), 3), 'after': round(float(l1[t]), 3)} for t in rows]}}
    if a.his and a.box:
        box = [int(v) for v in a.box.split(',')]; x0, y0, x1, y1 = box; rd = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(float)[y0:y1, x0:x1] @ [0.299, 0.587, 0.114]; li = (rd(a.still) - rd(a.his)) > a.step
        i0 = raster(stand(M, rec), T, box); i1 = raster(stand(M1, rec), T, box); h0 = (i0 >= 0) & hp[np.clip(i0, 0, None)]; h1 = (i1 >= 0) & hp[np.clip(i1, 0, None)]
        out['reckonedInBox'] = {'box_x0_y0_x1_y1': box, 'his': os.path.basename(a.his), 'hisSha256': sha(a.his), 'stepLum': a.step, 'lighterPxOfTheStill': int(li.sum()), 'ofThemOnAllHairRows_before': int((li & h0).sum()), 'ofThemOnAllHairRows_after': int((li & h1).sum()),
                                'pxOnAllHairRows_before': int(h0.sum()), 'pxOnAllHairRows_after': int(h1.sum())}
    if a.out:
        mi, pr = g.mesh(J, B, a.mesh); g.put(J, B, pr['attributes']['POSITION'], P); g.save(a.out, J, B); out['out'] = os.path.basename(a.out); out['outSha256'] = sha(a.out); out['outBytes'] = os.path.getsize(a.out)
    json.dump(out, open(a.json, 'w'), indent=1); o = dict(out); o['leastTexelsAMm_ofThoseRows'] = {k: v for k, v in o['leastTexelsAMm_ofThoseRows'].items() if k != 'byRow'}; print(json.dumps(o))
main()

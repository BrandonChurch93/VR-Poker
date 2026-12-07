"""The rows that hold the hair's line and are NOT among a named list (B2102 (4), Vince: the line's rows outside the 48). A reading; nothing is made.

  python3 -B hairline_rows_outside.py --head head.glb --crossed crossed.json --named rows48.json [--withinMm 15,40] --json out.json [--rowsOut rows.txt]

--crossed  the json of tools/hairline_crossed_rows.py --zone all on the same head (its rule of a crossed row and its dark-under lightness are taken as they stand).
--named    a json with `rows` (the named rows) or a file r,r,...
For every crossed row not named: its kind by the points, its middle (mm), its area, its texels, and THE MM OF EDGE in it, RECKONED: the pairs of texels side by
side or one over the other under the row of which one is dark and one light, times the row's mm to the texel (the square root of its area over its texels).
A row with fewer than 4 texel middles under it has no pair to count; its edge is RECKONED as the square root of its area and it is told apart (`readAtSevenPlaces`).
WHERE: the least distance (mm) from the row's middle to a corner of a named row; the rows are told in rings by --withinMm (near, middle, beyond).
"""
import sys, os, json, argparse, hashlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
from hairline_island import raster, image

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--crossed', required=True); ap.add_argument('--named', required=True)
    ap.add_argument('--withinMm', default='15,40'); ap.add_argument('--json'); ap.add_argument('--rowsOut'); a = ap.parse_args()
    C = json.load(open(a.crossed)); sha = hashlib.sha256(open(a.head, 'rb').read()).hexdigest()
    if C['headSha256'] != sha: sys.exit('REFUSED: --crossed was read on another head')
    try: named = [int(r) for r in json.load(open(a.named))['rows']]
    except Exception: named = [int(x) for x in open(a.named).read().replace('\n', ',').split(',') if x.strip()]
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); M = g.read_mesh(J, B, 'head'); Tr = M['T']; UV = M['UV']; Pm = M['P'] * 1000
    mat = J['materials'][pr['material']]; col = np.asarray(image(J, B, J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source'])).astype(float); S = col.shape[0]; lum = col.mean(-1)
    darkUnder = C['line']['darkUnder']; corners = Pm[Tr[named]].reshape(-1, 3); near, far = [float(x) for x in a.withinMm.split(',')]; rows = []; ns = set(named)
    for r in C['rows']:
        t = r['triangle']
        if t in ns: continue
        xs, ys, w = raster(UV[Tr[t]] * S); ok = (xs >= 0) & (xs < S) & (ys >= 0) & (ys < S); xs, ys = xs[ok], ys[ok]; area = r['areaMm2']
        if len(xs) >= 4:
            d = {(int(x), int(y)): bool(lum[y, x] < darkUnder) for x, y in zip(xs, ys)}; pairs = sum(1 for (x, y), k in d.items() for q in ((x + 1, y), (x, y + 1)) if q in d and d[q] != k)
            edge = pairs * (area / len(xs)) ** 0.5; seven = False
        else: pairs = 0; edge = area ** 0.5; seven = True
        mid = np.array(r['middleMm']); dist = float(np.linalg.norm(corners - mid, axis=1).min())
        rows.append({'row': t, 'points': r['points'], 'middleMm': r['middleMm'], 'areaMm2': area, 'texels': r['texels'], 'dark': r['dark'], 'light': r['light'], 'darkLightPairs': pairs, 'edgeMmReckoned': round(edge, 2),
                     'readAtSevenPlaces': seven, 'mmToTheNamedRows': round(dist, 1), 'ring': 'near' if dist <= near else ('middle' if dist <= far else 'beyond')})
    def tell(rs):
        k = [x['points'] for x in rs]; m = np.array([x['middleMm'] for x in rs]) if rs else np.zeros((0, 3))
        return {'rows': len(rs), 'allSkin_hairAndSkin_allHair': [k.count('allSkin'), k.count('hairAndSkin'), k.count('allHair')], 'edgeMmReckoned': round(sum(x['edgeMmReckoned'] for x in rs), 1),
                'ofIt_onRowsReadAtSevenPlaces': round(sum(x['edgeMmReckoned'] for x in rs if x['readAtSevenPlaces']), 1), 'texels': int(sum(x['texels'] for x in rs)), 'areaMm2': round(sum(x['areaMm2'] for x in rs), 1),
                'middlesMm_x_y_z_least_most': [[round(float(m[:, i].min()), 1), round(float(m[:, i].max()), 1)] for i in range(3)] if rs else None}
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hairline_rows_outside.py', 'head': os.path.basename(a.head), 'headSha256': sha, 'crossedRule': {'share': C['share'], 'darkUnder': darkUnder, 'tool': C['tool']},
           'namedRows': len(named), 'crossedRowsOfTheHead': len(C['rows']), 'ofThemNamed': len(C['rows']) - len(rows), 'ringsMm': {'near': near, 'middle': far},
           'outsideTheNamed': {'all': tell(rows), 'near': tell([x for x in rows if x['ring'] == 'near']), 'middle': tell([x for x in rows if x['ring'] == 'middle']), 'beyond': tell([x for x in rows if x['ring'] == 'beyond'])},
           'rows': sorted(rows, key=lambda x: x['mmToTheNamedRows'])}
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
    if a.rowsOut: open(a.rowsOut, 'w').write(','.join(str(x['row']) for x in out['rows'] if x['ring'] != 'beyond'))
    print(json.dumps({k: v for k, v in out.items() if k != 'rows'}))

if __name__ == '__main__': main()

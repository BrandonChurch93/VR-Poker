"""The OUTLINE of a named set of rows of a head's draw "head", side by side with its points (B2141 (2), (3), Vince: the 48 rows' outline for the head's builder).
A reading; nothing is made.

  python3 -B rows_outline_sides.py --head head.glb --rows rows48.json [--listed listed.txt] --json out.json

THE OUTLINE: every side that exactly one of the named rows holds, points at one place (within 0.01 mm) joined. For each side: its two places (mm, the head file's frame),
EVERY point of the draw that stands at each place (a move of the outline has to move all of them, or the mesh opens), its length, the named row that holds it, the other
rows that hold it with their kind by _PART (allHair 6, allSkin, hairAndSkin) and whether they are on --listed, and its class: `listed` (a --listed row holds it too),
`neither` (only rows on neither list hold it too), `free` (no other row holds it). Told too: the outline's places once each, with the sides that meet there.
"""
import sys, os, json, argparse, hashlib
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def rows_of(f):
    try: return [int(r) for r in json.load(open(f))['rows']]
    except Exception: return [int(x) for x in open(f).read().replace('\n', ',').split(',') if x.strip()]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--listed'); ap.add_argument('--json', required=True); a = ap.parse_args()
    J, B = g.load(a.head); M = g.read_mesh(J, B, 'head'); T = M['T']; Pm = M['P'] * 1000; part = M['part'].ravel(); named = rows_of(a.rows); listed = set(rows_of(a.listed)) if a.listed else set(); ns = set(named)
    grp = cKDTree(Pm).query_ball_point(Pm, 0.01); canon = np.array([min(q) for q in grp]); Tc = canon[T]; sd = lambda t, i: (int(min(t[i], t[(i + 1) % 3])), int(max(t[i], t[(i + 1) % 3]))); holders = {}
    for r, t in enumerate(Tc):
        for i in range(3): holders.setdefault(sd(t, i), []).append(r)
    kind = lambda r: 'allHair' if (part[T[r]] == 6).all() else ('allSkin' if (part[T[r]] != 6).all() else 'hairAndSkin'); sides = []; at = {}
    for k, h in sorted(holders.items()):
        if k[0] == k[1] or sum(1 for r in h if r in ns) != 1: continue
        others = [r for r in h if r not in ns]; cls = 'free' if not others else ('listed' if any(r in listed for r in others) else 'neither')
        sides.append({'side': len(sides), 'class': cls, 'lengthMm': round(float(np.linalg.norm(Pm[k[0]] - Pm[k[1]])), 2), 'namedRow': int([r for r in h if r in ns][0]),
                      'otherRows': [{'row': int(r), 'kind': kind(r), 'listed': r in listed} for r in others],
                      'ends': [{'placeMm': [round(float(v), 3) for v in Pm[p]], 'pointsAtThisPlace': sorted(int(q) for q in grp[p]), 'parts': sorted({int(part[q]) for q in grp[p]})} for p in k]})
        for p in k: at.setdefault(p, []).append(len(sides) - 1)
    tell = lambda c: [sum(1 for s in sides if s['class'] == c), round(sum(s['lengthMm'] for s in sides if s['class'] == c), 1)]
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/rows_outline_sides.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head),
           'draw_points_rows': [int(len(Pm)), int(len(T))], 'namedRows': len(named), 'listedRows': len(listed), 'outlineSides_count_mm': [len(sides), round(sum(s['lengthMm'] for s in sides), 1)],
           'listed_count_mm': tell('listed'), 'neither_count_mm': tell('neither'), 'free_count_mm': tell('free'),
           'places': [{'placeMm': [round(float(v), 3) for v in Pm[p]], 'pointsAtThisPlace': sorted(int(q) for q in grp[p]), 'sides': s, 'rowsOfTheDrawHoldingAPointHere': int(sum(1 for q in grp[p] for _ in np.where((T == q).any(1))[0]))} for p, s in sorted(at.items())],
           'placesOnTheOutline': len(at), 'pointsOfTheDrawAtThosePlaces': int(sum(len(grp[p]) for p in at)), 'sides': sides}
    json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps({k: v for k, v in out.items() if k not in ('sides', 'places')}))

if __name__ == '__main__': main()

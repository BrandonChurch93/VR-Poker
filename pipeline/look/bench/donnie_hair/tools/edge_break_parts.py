#!/usr/bin/env python3
"""Row BL (Donnie): what a BREAK of the drawn strands' way across an edge is made of: the SHAPE's fold there, or the count. A reading; nothing is made.

  python3 -B edge_break_parts.py --head head.glb --way proofs/donnie.BL.way.<kind>.json --json out.json [--mesh head]

--way is px_flow_way.py's own proof on the same head: its list `breaksAcrossEdges` names, for each edge between two rows under the box, the two rows, the edge and
the break of the drawn way ON THE STILL (in the picture). For each of them this tool tells, from the file alone:
 - THE FOLD: the angle between the two rows' own face normals (0 = the two rows lie in one plane);
 - LAID FLAT (the two rows turned about their edge into one plane, so the fold is taken out), the break across the edge of: the file's slope at the rows'
   middles (the mean of the three points' `_FLOWG`, the part in the row's plane), the flat slope of the three counts (`_FLOW`), and the slope AS DRAWN at the
   rows' middles (the page's mix of the three points' straight forecasts, src/faces/strand-tile.ts lines 10, 11, read only);
 - how far each point's stored normal stands off its row's face normal.
A break that is large in the picture and small laid flat is the fold of the shape seen from the side: two flat rows whose lines run on straight where the
surface is flattened out, and bend in the picture because the rows are tilted differently to the eye. A break that is as large laid flat is the count's.
"""
import sys, os, json, argparse, hashlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--way', required=True); ap.add_argument('--json', required=True); ap.add_argument('--mesh', default='head'); a = ap.parse_args()
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, a.mesh); at = pr['attributes']; W = json.load(open(a.way)); hs = hashlib.sha256(open(a.head, 'rb').read()).hexdigest()
    P = g.acc(J, B, at['POSITION']).astype(np.float64); N = g.acc(J, B, at['NORMAL']).astype(np.float64); c = g.acc(J, B, at['_FLOW']).astype(np.float64).ravel(); G = g.acc(J, B, at['_FLOWG']).astype(np.float64); T = g.acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64)
    ang = lambda u, v: float(np.degrees(np.arccos(np.clip(u @ v / max(np.linalg.norm(u) * np.linalg.norm(v), 1e-12), -1, 1))))
    def row(r):
        t = T[r]; fn = np.cross(P[t[1]] - P[t[0]], P[t[2]] - P[t[0]]); A2 = np.linalg.norm(fn); fn = fn / A2; gw = [np.cross(fn, P[t[(k + 2) % 3]] - P[t[(k + 1) % 3]]) / A2 for k in range(3)]
        flat = sum(c[t[k]] * gw[k] for k in range(3)); Gm = G[t].mean(0); Gp = Gm - (Gm @ fn) * fn; M = P[t].mean(0); drawn = Gp + sum(gw[k] * (c[t[k]] + G[t[k]] @ (M - P[t[k]])) for k in range(3))
        return t, fn, {'file': Gp, 'flatCounts': flat, 'drawn': drawn}, A2 / 2
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/edge_break_parts.py', 'head': a.head, 'headSha256': hs, 'way': os.path.basename(a.way), 'wayProofsHeadSha256': W.get('headSha256'), 'box': W.get('box'), 'edges': []}
    for e in W['breaksAcrossEdges']:
        ra, rb = e['rows']; u, v = e['edge']; ta, fa, sa, Aa = row(ra); tb, fb, sb, Ab = row(rb); ed = P[v] - P[u]; L = np.linalg.norm(ed); ed = ed / L
        def two(vec, fn, t, flip):
            third = [x for x in t if x not in (u, v)][0]; p = np.cross(fn, ed); p = p if p @ (P[third] - P[u]) > 0 else -p; q = np.array([vec @ ed, vec @ p]); return q * [1, -1] if flip else q
        def brk(k):
            x = two(sa[k], fa, ta, False); y = two(sb[k], fb, tb, True); return round(float((np.degrees(np.arctan2(x[1], x[0])) - np.degrees(np.arctan2(y[1], y[0])) + 90) % 180 - 90), 1)
        out['edges'].append({'rows': [int(ra), int(rb)], 'edge': [int(u), int(v)], 'lengthMm': round(float(L * 1000), 1), 'middlePx': e.get('middlePx'), 'breakOfTheDrawnWayInThePictureDeg': e['breakOfTheDrawnWayDeg'], 'theFoldDeg_betweenTheTwoRowsFaces': round(ang(fa, fb), 1),
                             'laidFlat_breakDeg': {'ofTheFilesSlope': brk('file'), 'ofTheFlatSlopeOfTheCounts': brk('flatCounts'), 'ofTheSlopeAsDrawnAtTheMiddles': brk('drawn')},
                             'rowsAreaMm2': [round(float(Aa * 1e6), 1), round(float(Ab * 1e6), 1)], 'pointNormalsOffTheirRowsFaceDeg': [[round(ang(N[x], fa), 1) for x in ta], [round(ang(N[x], fb), 1) for x in tb]]})
    E = out['edges']; big = [e for e in E if e['breakOfTheDrawnWayInThePictureDeg'] >= 10]
    out['over'] = {'edges': len(E), 'edgesWithAPictureBreakOf10OrMore': len(big), 'ofThem_laidFlatDrawnBreakUnderHalfThePictureBreak': int(sum(1 for e in big if abs(e['laidFlat_breakDeg']['ofTheSlopeAsDrawnAtTheMiddles']) < 0.5 * e['breakOfTheDrawnWayInThePictureDeg'])),
                   'meanFoldDeg': round(float(np.mean([e['theFoldDeg_betweenTheTwoRowsFaces'] for e in E])), 1), 'mostFoldDeg': max(e['theFoldDeg_betweenTheTwoRowsFaces'] for e in E)}
    json.dump(out, open(a.json, 'w'), indent=1); print(out['over'])
    for e in E[:10]: print(e['edge'], 'picture', e['breakOfTheDrawnWayInThePictureDeg'], 'fold', e['theFoldDeg_betweenTheTwoRowsFaces'], 'laid flat', e['laidFlat_breakDeg'], 'mm', e['lengthMm'])

if __name__ == '__main__': main()

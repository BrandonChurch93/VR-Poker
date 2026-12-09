#!/usr/bin/env python3
"""skin_edge_points_off_the_piece_at_rest.py --head NAME=FITTED.glb [--head ...] --says WORDS --out JSON
corner_slit_by_points.py stops on a fitted head file with "the skin edge on the piece is not one plain loop". This reader says
where: with that reader's own welding (places rounded to 0.01 mm) and its own loop (the skin's open edges whose two ends each
share a place with a point of the piece), it lists the loop's points that have not two neighbours, and from each of them walks
the skin's open edge away from the loop until it meets the loop again, printing for each point on the way how far (mm) the
nearest point of the piece stands from it at rest. It reads files and judges nothing."""
import sys, json, argparse, collections, hashlib, os, subprocess, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--head', action='append', required=True); ap.add_argument('--says', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
R = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(('git', '-C', R) + c, capture_output=True, text=True).stdout.strip()
out = {'tool': 'skin_edge_points_off_the_piece_at_rest.py', 'says': a.says, 'checkout': {'commit': git('rev-parse', 'HEAD'), 'filesThatDifferFromTheCommit': len([l for l in git('status', '--porcelain').splitlines() if l.strip()])},
       'how': 'welding by places rounded to 0.01 mm; the loop: the skin\'s open edges (an edge of one skin triangle alone) whose two ends each share a place with a point of the piece (_PART over 0); mm in the head\'s own frame at rest, +x picture right', 'heads': {}}
for h in a.head:
    name, glb = h.split('=', 1); J, B = glbio.load(glb); m = [m for m in J['meshes'] if m['name'] == 'head'][0]; pr = m['primitives'][0]
    rest = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); part = glbio.acc(J, B, pr['attributes']['_PART']).reshape(-1).round().astype(int)
    F = np.asarray(glbio.acc(J, B, pr['indices'])).reshape(-1, 3); key = lambda p: tuple(np.round(p * 1e5).astype(int)); ids = {}
    vid = np.array([ids.setdefault(key(p), len(ids)) for p in rest]); rep = {}
    for i, v in enumerate(vid): rep.setdefault(int(v), i)
    piece = set(int(v) for v in vid[part > 0]); cnt = collections.Counter()
    for tri in F[(part[F] == 0).all(1)]:
        t = vid[tri]
        for i in range(3):
            e = tuple(sorted((int(t[i]), int(t[(i + 1) % 3]))))
            if e[0] != e[1]: cnt[e] += 1
    op = collections.defaultdict(list); lp = collections.defaultdict(list)
    for (p, q), c in cnt.items():
        if c == 1:
            op[p].append(q); op[q].append(p)
            if p in piece and q in piece: lp[p].append(q); lp[q].append(p)
    pp = rest[part > 0]; ends = sorted(v for v, n in lp.items() if len(n) != 2); walks = []; seen = set()
    for v in ends:
        if v in seen: continue
        prev = v; nxt = [n for n in op[v] if n not in piece]; pts = []; end = None
        while nxt:
            w = nxt[0]; p = rest[rep[w]]; d = np.sqrt(((pp - p) ** 2).sum(1)); j = int(d.argmin())
            pts.append({'point': rep[w], 'mm': np.round(p * 1000, 2).tolist(), 'nearestPointOfThePieceMm': round(float(d.min()) * 1000, 3), 'thatPointFromItMm': np.round((pp[j] - p) * 1000, 3).tolist()})
            n2 = [n for n in op[w] if n != prev]; prev = w
            if not n2: break
            if n2[0] in piece: end = n2[0]; break
            nxt = n2
        if end is not None: seen.add(end)
        walks.append({'from': {'point': rep[v], 'mm': np.round(rest[rep[v]] * 1000, 2).tolist(), 'loopNeighbours': len(lp[v])}, 'to': None if end is None else {'point': rep[end], 'mm': np.round(rest[rep[end]] * 1000, 2).tolist(), 'loopNeighbours': len(lp[end])},
                      'skinEdgePointsBetweenThatShareNoPlaceWithThePiece': pts, 'theirGreatestMm': max([x['nearestPointOfThePieceMm'] for x in pts], default=None), 'theirLeastMm': min([x['nearestPointOfThePieceMm'] for x in pts], default=None)})
    out['heads'][name] = {'sha256': hashlib.sha256(open(glb, 'rb').read()).hexdigest(), 'points': int(len(rest)), 'loopPoints': len(lp), 'loopPointsWithNotTwoNeighbours': len(ends), 'walks': walks}
    print(name, out['heads'][name]['sha256'][:8], 'loop points', len(lp), 'with not two neighbours', len(ends), '; walks:', '; '.join('%d to %s, %d points off the piece by %s to %s mm' % (w['from']['point'], w['to'] and w['to']['point'], len(w['skinEdgePointsBetweenThatShareNoPlaceWithThePiece']), w['theirLeastMm'], w['theirGreatestMm']) for w in walks))
json.dump(out, open(a.out, 'w'), indent=1)

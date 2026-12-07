"""Row PL5, the pleats by the MEAN turn of the lines across the head's rows' edges (B1948 (2): the last wording; Donnie). A reading; nothing is made.

  python3 -B pleats_mean_turn_row.py --stills 'name=still.png:head.glb[+still2.png:head.glb][,name=...]' --boxes x0,y0,x1,y1[+x0,y0,x1,y1] --json out.json
        [--side 4] [--ends 3] [--least 12] [--move 10] [--hair 6] [--mesh head]
        and the lines' settings of tools/pleats_row.py, the same defaults: [--hairLum 90] [--inset 3] [--grad 1.0] [--tensor 2.0] [--coh 0.5] [--energy 4.0]

THE PLACES are those of row PL4 (tools/pleats_across_edges_row.py, the same lines of code): a point every 1 px along every drawn edge of --least px or more of
the hair's rows (--ends px left off each end); its two side points --side px to either hand, square to the edge.
ACROSS AN EDGE: both side points are lined px drawn by the TWO rows that meet at the edge. INSIDE A ROW: the same place moved --move px (eight ways: right, left,
down, up, the four slants), both side points lined px drawn by ONE hair row. The turn of a place: the angle between the lines' directions at its two side
points, 0 to 90 degrees.
PL5 = (the mean turn of ALL places across an edge) over (the mean turn of ALL places inside a row, the eight moves together). Near 1 says chance.
THE MOVED READINGS: PL5 with the inside places of one move alone under the line, eight of them: the row's own noise.
A kind may bring two stills (at rest + turned to the player), each with its own box (--boxes, in the stills' order): PL5 and its eight moved readings are told
for each still apart and for the two together (all places of both stills in one count).
A still of Brandon's file is read against the rows of the BUILT head named beside it: the chance check of the wording.
"""
import sys, os, json, argparse, hashlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
import still_rows as sr
import pleats_across_edges_row as pa

def places(png, glb, box, a, moves):
    """The turns (degrees) of the places across an edge, and of the places inside a row for each of the eight moves; what was read."""
    x0, y0, x1, y1 = box; pad = int(np.ceil(a.move + a.side)) + 4; rec = json.load(open(png + '.record.json')); rec.setdefault('cameraOfThisStill', {'aim': rec['camera']['aimM'], 'fov': rec['camera']['fovDeg']})   # a still of his file's draw names its camera under 'camera' only
    J, B = g.load(glb); M = g.read_mesh(J, B, a.mesh); T = M['T']; part = M['part'].ravel()[T]; anyh = (part == a.hair).any(1)
    th, lined, hairpx, im = pa.lines(png, box, a, pad); S2 = sr.stand(M, rec); big = [x0 - pad, y0 - pad, x1 + pad, y1 + pad]; ids = sr.raster(S2, T, big); H, W = ids.shape
    rows = [int(r) for r in np.unique(ids[pad:-pad, pad:-pad]) if r >= 0 and anyh[r]]; E = {}
    for r in rows:
        t = T[r]
        for i in range(3): E.setdefault((int(min(t[i], t[(i + 1) % 3])), int(max(t[i], t[(i + 1) % 3]))), []).append(r)
    def at(pts):
        xi = np.floor(pts[:, 0]).astype(int) - (x0 - pad); yi = np.floor(pts[:, 1]).astype(int) - (y0 - pad); ok = (xi >= 0) & (xi < W) & (yi >= 0) & (yi < H); return np.where(ok, xi, 0), np.where(ok, yi, 0), ok
    def turn(pA, pB):
        xa, ya, oa = at(pA); xb, yb, ob = at(pB); ok = oa & ob & lined[ya, xa] & lined[yb, xb]; d = np.abs(th[ya, xa] - th[yb, xb]) % np.pi; return np.degrees(np.minimum(d, np.pi - d)), ok, ids[ya, xa], ids[yb, xb]
    across = []; inside = [[] for _ in moves]; read = 0
    for (p, q), rs in sorted(E.items()):
        A = S2[p, :2]; Bq = S2[q, :2]; v = Bq - A; ln = float(np.hypot(*v))
        if ln < a.least: continue
        u = v / ln; n = np.array([-u[1], u[0]]); tt = np.arange(a.ends, ln - a.ends + 1e-9, 1.0); pts = A[None] + tt[:, None] * u[None]; pts = pts[(pts[:, 0] >= x0) & (pts[:, 0] < x1) & (pts[:, 1] >= y0) & (pts[:, 1] < y1)]
        if not len(pts): continue
        read += 1; d, ok, ra, rb = turn(pts + a.side * n, pts - a.side * n); two = ok & (ra != rb) & np.isin(ra, rs) & np.isin(rb, rs) if len(rs) == 2 else np.zeros(len(pts), bool); across += list(d[two])
        for i, (dx, dy) in enumerate(moves):
            mm = pts + np.array([dx, dy])[None]; d, ok, ra, rb = turn(mm + a.side * n, mm - a.side * n); one = ok & (ra == rb) & (ra >= 0); one[one] &= anyh[ra[one]]; inside[i] += list(d[one])
    onhair = (ids >= 0) & anyh[np.maximum(ids, 0)]; sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
    info = {'still': os.path.basename(png), 'stillSha256': sha(png), 'box': box, 'stillsOwnHead': {q: rec['head'][q] for q in ('file', 'sha256', 'bytes') if q in rec.get('head', {})}, 'edgesOf': os.path.basename(glb), 'edgesOfSha256': sha(glb), 'camera': rec.get('camera'), 'view': rec.get('view'),
            'forward': rec.get('asDrawn', {}).get('headsForwardInTheRoom'), 'checkout': rec.get('checkout'), 'rowsWithAHairCornerDrawnInTheBox': len(rows), 'edgesRead': read, 'standAgreement_hairPxOnHairRows': round(float((hairpx & onhair)[pad:-pad, pad:-pad].sum()) / max(int(hairpx[pad:-pad, pad:-pad].sum()), 1), 4)}
    return np.array(across), [np.array(v) for v in inside], info

def reading(across, inside):
    allin = np.concatenate(inside) if any(len(v) for v in inside) else np.array([]); ma = float(across.mean()) if len(across) else None; mi = float(allin.mean()) if len(allin) else None
    moved = [round(ma / float(v.mean()), 3) if ma is not None and len(v) and v.mean() > 0 else None for v in inside]; mv = [x for x in moved if x is not None]
    return {'placesAcrossAnEdge': int(len(across)), 'placesInsideARow': int(len(allin)), 'meanTurnAcrossDeg': None if ma is None else round(ma, 3), 'meanTurnInsideDeg': None if mi is None else round(mi, 3), 'PL5': round(ma / mi, 3) if ma is not None and mi else None,
            'theEightMovedReadings': moved, 'movedLeast': min(mv) if mv else None, 'movedMost': max(mv) if mv else None, 'placesInsideByMove': [int(len(v)) for v in inside]}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--stills', required=True); ap.add_argument('--boxes', required=True); ap.add_argument('--json', required=True); ap.add_argument('--hair', type=int, default=6); ap.add_argument('--mesh', default='head')
    ap.add_argument('--side', type=float, default=4); ap.add_argument('--ends', type=float, default=3); ap.add_argument('--least', type=float, default=12); ap.add_argument('--move', type=float, default=10)
    ap.add_argument('--hairLum', type=float, default=90); ap.add_argument('--inset', type=int, default=3); ap.add_argument('--grad', type=float, default=1.0); ap.add_argument('--tensor', type=float, default=2.0); ap.add_argument('--coh', type=float, default=0.5); ap.add_argument('--energy', type=float, default=4.0)
    a = ap.parse_args(); boxes = [[int(v) for v in b.split(',')] for b in a.boxes.split('+')]; k = a.move; k2 = a.move * 0.7071; moves = ((k, 0), (-k, 0), (0, k), (0, -k), (k2, k2), (k2, -k2), (-k2, k2), (-k2, -k2))
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/pleats_mean_turn_row.py', 'boxes': boxes, 'sidePx': a.side, 'endsPx': a.ends, 'leastEdgePx': a.least, 'movePx': a.move, 'hairLumUnder': a.hairLum, 'insetPx': a.inset, 'gradSigmaPx': a.grad, 'tensorSigmaPx': a.tensor, 'coherenceAtLeast': a.coh, 'energyAtLeast': a.energy, 'kinds': {}}
    for s in a.stills.split(','):
        name, rest = s.split('=', 1); parts = rest.split('+'); e = {'stills': []}; AC = []; IN = [[] for _ in moves]
        for i, pr in enumerate(parts):
            png, glb = pr.rsplit(':', 1); ac, ins, info = places(png, glb, boxes[i], a, moves); info.update(reading(ac, ins)); e['stills'].append(info); AC.append(ac)
            for j in range(len(moves)): IN[j].append(ins[j])
        e['together'] = reading(np.concatenate(AC), [np.concatenate(v) for v in IN]); out['kinds'][name] = e
        print(name, '|', ' | '.join('%s PL5 %s moved %s to %s (%d across, %d inside, stand %s)' % (st['view']['name'] if st.get('view') else '?', st['PL5'], st['movedLeast'], st['movedMost'], st['placesAcrossAnEdge'], st['placesInsideARow'], st['standAgreement_hairPxOnHairRows']) for st in e['stills']), '| together PL5', e['together']['PL5'], 'moved', e['together']['movedLeast'], 'to', e['together']['movedMost'])
    json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()

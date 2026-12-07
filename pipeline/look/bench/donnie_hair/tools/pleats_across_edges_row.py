"""Row PL4, the pleats by the lines' turn ACROSS the head's rows' edges (B1937 (2): the one other wording after PL3; Donnie). A reading; nothing is made.

  python3 -B pleats_across_edges_row.py --stills 'name=still.png:head.glb[,name=still.png:head.glb...]' --box x0,y0,x1,y1 --json out.json
        [--side 4] [--ends 3] [--least 12] [--move 10] [--turn 20] [--hair 6] [--mesh head] [--marks out.jpg]
        and the lines' settings of tools/pleats_row.py, the same defaults: [--hairLum 90] [--inset 3] [--grad 1.0] [--tensor 2.0] [--coh 0.5] [--energy 4.0]

A pleat is a strand direction that runs straight inside a three-point row of the head and bends at the row's edge. PL3 asked whether row PL's corner px lie
near the edges and its own chance check (the edges moved) read as wide as the gap it found. PL4 reads the bend itself, at the edge:
THE LINES' DIRECTION and LINED PX are those of tools/pleats_row.py (the structure tensor of the lum; the same lines of code).
THE EDGES are those of tools/pleats_edges_row.py: the head file's rows stood into the still's frame by the still's own record; rows that draw a px of the box
and have a hair corner. Only edges of --least px or more are read, --ends px left off at each end (where many rows meet).
AN EDGE PLACE: a point every 1 px along such an edge. Its two SIDE POINTS lie --side px off it to either hand, square to the edge.
ACROSS AN EDGE: an edge place whose two side points are lined px drawn by the TWO rows that meet at that edge (one each). Its turn: the angle between the
lines' directions at the two side points, 0 to 90 degrees.
INSIDE A ROW (the chance read, by the same points): the same edge place moved --move px eight ways (right, left, down, up, the four slants); kept when its two
side points are lined px drawn by ONE and the same hair row: the same distance and the same hand, no edge between.
PL4 = (the share of places across an edge whose turn is --turn degrees or more) over (the share of places inside a row whose turn is --turn or more).
Near 1 says chance: the lines turn no more across an edge than inside a row.
Told beside, no bar: the counts, the two shares, the mean turn across and inside, the eight moves' shares one by one (their spread is the row's own noise),
the standing's agreement with the still's hair px.
A still of Brandon's file is read against the rows of the BUILT head named beside it: that reading is the chance check of the wording.
--marks: every still's box at twice the size: the edges read cyan; places across an edge with a turn of --turn or more yellow, under it green.
"""
import sys, os, json, argparse, hashlib
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
import still_rows as sr

def lines(png, box, a, pad):
    """The lines of tools/pleats_row.py: the direction (modulo pi) and the lined px, on the box with a pad; the box's own picture."""
    x0, y0, x1, y1 = box; full = np.asarray(Image.open(png).convert('RGB')).astype(float); im = full[y0 - pad:y1 + pad, x0 - pad:x1 + pad]; L = im @ [0.299, 0.587, 0.114]
    hair = nd.binary_erosion(L < a.hairLum, structure=np.ones((3, 3), bool), iterations=a.inset) if a.inset else (L < a.hairLum)
    gx = nd.gaussian_filter(L, a.grad, order=(0, 1)); gy = nd.gaussian_filter(L, a.grad, order=(1, 0)); Jxx = nd.gaussian_filter(gx * gx, a.tensor); Jyy = nd.gaussian_filter(gy * gy, a.tensor); Jxy = nd.gaussian_filter(gx * gy, a.tensor)
    coh = np.sqrt((Jxx - Jyy) ** 2 + 4 * Jxy ** 2) / np.maximum(Jxx + Jyy, 1e-9); th = 0.5 * np.arctan2(2 * Jxy, Jxx - Jyy) + np.pi / 2
    return th, hair & (coh >= a.coh) & ((Jxx + Jyy) / 2 >= a.energy), L < a.hairLum, im

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json', required=True); ap.add_argument('--marks'); ap.add_argument('--hair', type=int, default=6); ap.add_argument('--mesh', default='head')
    ap.add_argument('--side', type=float, default=4); ap.add_argument('--ends', type=float, default=3); ap.add_argument('--least', type=float, default=12); ap.add_argument('--move', type=float, default=10); ap.add_argument('--turn', type=float, default=20)
    ap.add_argument('--hairLum', type=float, default=90); ap.add_argument('--inset', type=int, default=3); ap.add_argument('--grad', type=float, default=1.0); ap.add_argument('--tensor', type=float, default=2.0); ap.add_argument('--coh', type=float, default=0.5); ap.add_argument('--energy', type=float, default=4.0)
    a = ap.parse_args(); box = [int(v) for v in a.box.split(',')]; x0, y0, x1, y1 = box; sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest(); pad = int(np.ceil(a.move + a.side)) + 4
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/pleats_across_edges_row.py', 'box': box, 'sidePx': a.side, 'endsPx': a.ends, 'leastEdgePx': a.least, 'movePx': a.move, 'turnDeg': a.turn, 'hairLumUnder': a.hairLum, 'insetPx': a.inset, 'gradSigmaPx': a.grad, 'tensorSigmaPx': a.tensor, 'coherenceAtLeast': a.coh, 'energyAtLeast': a.energy, 'stills': {}}; cells = []
    k = a.move; k2 = a.move * 0.7071; moves = ((k, 0), (-k, 0), (0, k), (0, -k), (k2, k2), (k2, -k2), (-k2, k2), (-k2, -k2))
    for s in a.stills.split(','):
        # a still of his file's draw names its camera under 'camera' only: the same place, aim and angle are taken from there
        name, rest = s.split('=', 1); png, glb = rest.rsplit(':', 1); rec = json.load(open(png + '.record.json')); rec.setdefault('cameraOfThisStill', {'aim': rec['camera']['aimM'], 'fov': rec['camera']['fovDeg']})
        J, B = g.load(glb); M = g.read_mesh(J, B, a.mesh); T = M['T']; part = M['part'].ravel()[T]; anyh = (part == a.hair).any(1)
        th, lined, hairpx, im = lines(png, box, a, pad); S2 = sr.stand(M, rec); big = [x0 - pad, y0 - pad, x1 + pad, y1 + pad]; ids = sr.raster(S2, T, big); H, W = ids.shape
        rows = [int(r) for r in np.unique(ids[pad:-pad, pad:-pad]) if r >= 0 and anyh[r]]; E = {}
        for r in rows:
            t = T[r]
            for i in range(3): E.setdefault((int(min(t[i], t[(i + 1) % 3])), int(max(t[i], t[(i + 1) % 3]))), []).append(r)
        def at(pts):                                                 # px of the padded box under points of the still; -1 off it
            xi = np.floor(pts[:, 0]).astype(int) - (x0 - pad); yi = np.floor(pts[:, 1]).astype(int) - (y0 - pad); ok = (xi >= 0) & (xi < W) & (yi >= 0) & (yi < H); return np.where(ok, xi, 0), np.where(ok, yi, 0), ok
        def turn(pa, pb):
            xa, ya, oa = at(pa); xb, yb, ob = at(pb); ok = oa & ob & lined[ya, xa] & lined[yb, xb]; d = np.abs(th[ya, xa] - th[yb, xb]) % np.pi; return np.degrees(np.minimum(d, np.pi - d)), ok, ids[ya, xa], ids[yb, xb]
        across = []; inside = [[] for _ in moves]; marks = []; read = 0
        for (p, q), rs in sorted(E.items()):
            A = S2[p, :2]; Bq = S2[q, :2]; v = Bq - A; ln = float(np.hypot(*v))
            if ln < a.least: continue
            u = v / ln; n = np.array([-u[1], u[0]]); tt = np.arange(a.ends, ln - a.ends + 1e-9, 1.0); pts = A[None] + tt[:, None] * u[None]; inb = (pts[:, 0] >= x0) & (pts[:, 0] < x1) & (pts[:, 1] >= y0) & (pts[:, 1] < y1); pts = pts[inb]
            if not len(pts): continue
            read += 1; d, ok, ra, rb = turn(pts + a.side * n, pts - a.side * n)
            two = ok & (ra != rb) & np.isin(ra, rs) & np.isin(rb, rs) if len(rs) == 2 else np.zeros(len(pts), bool)
            across += list(d[two]); marks += [(float(x), float(y), bool(t >= a.turn)) for (x, y), t in zip(pts[two], d[two])]
            for i, (dx, dy) in enumerate(moves):
                m = pts + np.array([dx, dy])[None]; d, ok, ra, rb = turn(m + a.side * n, m - a.side * n); one = ok & (ra == rb) & (ra >= 0); one[one] &= anyh[ra[one]]; inside[i] += list(d[one])
        across = np.array(across); allin = np.concatenate([np.array(v) for v in inside]) if any(len(v) for v in inside) else np.array([]); sa = float((across >= a.turn).mean()) if len(across) else None; si = float((allin >= a.turn).mean()) if len(allin) else None
        onhair = (ids >= 0) & anyh[np.maximum(ids, 0)]
        e = {'still': os.path.basename(png), 'stillSha256': sha(png), 'stillsOwnHead': {q: rec['head'][q] for q in ('file', 'sha256', 'bytes') if q in rec.get('head', {})}, 'edgesOf': os.path.basename(glb), 'edgesOfSha256': sha(glb), 'camera': rec.get('camera'), 'view': rec.get('view'), 'forward': rec.get('asDrawn', {}).get('headsForwardInTheRoom'), 'checkout': rec.get('checkout'),
             'rowsWithAHairCornerDrawnInTheBox': len(rows), 'edges': len(E), 'edgesRead': read, 'standAgreement_hairPxOnHairRows': round(float((hairpx & onhair)[pad:-pad, pad:-pad].sum()) / max(int(hairpx[pad:-pad, pad:-pad].sum()), 1), 4),
             'placesAcrossAnEdge': int(len(across)), 'placesInsideARow': int(len(allin)), 'shareTurningAcrossAnEdge': None if sa is None else round(sa, 4), 'shareTurningInsideARow': None if si is None else round(si, 4),
             'PL4': round(sa / si, 3) if sa is not None and si else None, 'toldBeside': {'meanTurnAcrossDeg': round(float(across.mean()), 2) if len(across) else None, 'meanTurnInsideDeg': round(float(allin.mean()), 2) if len(allin) else None,
                 'theEightMoves_placesAndShareTurning': [[len(v), round(float((np.array(v) >= a.turn).mean()), 4) if len(v) else None] for v in inside],
                 'PL4ByEachMoveAlone': [round(sa / float((np.array(v) >= a.turn).mean()), 3) if sa is not None and len(v) and (np.array(v) >= a.turn).any() else None for v in inside]}}
        out['stills'][name] = e; cells.append((name, im[pad:-pad, pad:-pad], S2, E, marks))
    if a.marks:
        kk = 2; w, h = (x1 - x0) * kk, (y1 - y0) * kk; Sh = Image.new('RGB', (w * len(cells) + 6 * (len(cells) - 1), h + 22), (30, 30, 30)); d = ImageDraw.Draw(Sh)
        for i, (name, im, S2, E, marks) in enumerate(cells):
            c = Image.fromarray(im.astype(np.uint8)).resize((w, h), Image.LANCZOS); dc = ImageDraw.Draw(c)
            for p, q in E: dc.line([((S2[p, 0] - x0) * kk, (S2[p, 1] - y0) * kk), ((S2[q, 0] - x0) * kk, (S2[q, 1] - y0) * kk)], fill=(0, 150, 150), width=1)
            for x, y, t in marks: dc.point(((x - x0) * kk, (y - y0) * kk), fill=(255, 255, 0) if t else (0, 255, 0))
            Sh.paste(c, (i * (w + 6), 22)); d.text((i * (w + 6) + 4, 4), '%s: PL4 %s' % (name, out['stills'][name]['PL4']), fill=(255, 255, 255))
        Sh.save(a.marks, quality=90)
    json.dump(out, open(a.json, 'w'), indent=1)
    for n, e in out['stills'].items(): print(n, '| PL4', e['PL4'], '| across', e['placesAcrossAnEdge'], e['shareTurningAcrossAnEdge'], '| inside', e['placesInsideARow'], e['shareTurningInsideARow'], '| mean turn', e['toldBeside']['meanTurnAcrossDeg'], e['toldBeside']['meanTurnInsideDeg'], '| each move', e['toldBeside']['PL4ByEachMoveAlone'], '| edges read', e['edgesRead'])

if __name__ == '__main__': main()

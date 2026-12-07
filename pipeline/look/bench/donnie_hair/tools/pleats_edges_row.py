"""Row PL3, the pleats parted from the relief's lumps by where the corners lie (B1937 (2), Donnie). A reading; nothing is made.

  python3 -B pleats_edges_row.py --stills 'name=still.png:head.glb[,name=still.png:head.glb...]' --box x0,y0,x1,y1 --json out.json
        [--near 1.5] [--shift K] [--hair 6] [--mesh head] [--marks out.jpg] and the settings of tools/pleats_row.py (row PL), the same defaults:
        [--hairLum 90] [--inset 3] [--grad 1.0] [--tensor 2.0] [--coh 0.5] [--energy 4.0] [--step 6] [--turn 20] [--pile 12]

A pleat comes from a strand direction that runs straight inside a three-point row of the head and bends at the row's edge, so a pleat's corners lie on the
drawn rows' edges; the corners of the relief's lumps do not.
LINED PX, PX WITH A TURN READ, CORNER PX and PILED CORNER PX are those of tools/pleats_row.py, reckoned here by the same lines of code (its numbers are told
again so that the two can be laid side by side).
THE EDGES: the head file's rows are stood into the still's frame by the still's own record (tools/still_rows.py: `stand`, `raster`); the rows that draw one px
or more of the box (the nearest front-facing row of a px) and have a hair corner (_PART = --hair) give their three edges. A px is NEAR AN EDGE when its centre
lies within --near px of one of those edges.
PL3 = (corner px near an edge / corner px) over (lined px near an edge / lined px). Near 1 says chance: the corners lie no nearer the edges than lines do.
Told beside, no bar: the same over the px with a turn read (a corner can only be found among those), the same for the piled corner px, the share of the
box's hair px that the stood rows say are hair (`standAgreement`: how far the standing can be trusted), the count of rows and edges drawn.
A still of Brandon's file is read against the edges of the BUILT head named beside it (his own rows are smaller than a px): that reading is the chance check.
--shift K: the chance check: PL3 read again with the same edges moved K px off their places eight ways (right, left, down, up, the four slants): what PL3
reads when the corners have no tie to the edges; the spread of those eight is the row's own noise on that still.
--marks: every still's box at twice the size: the edges cyan, corner px magenta, corner px near an edge yellow.
"""
import sys, os, json, argparse, hashlib
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
import still_rows as sr

def corners(png, box, a, pad=16):
    """The lines of tools/pleats_row.py `read`: lined px, px with a turn read, corner px, piled corner px, on the box with a pad."""
    x0, y0, x1, y1 = box; full = np.asarray(Image.open(png).convert('RGB')).astype(float); im = full[y0 - pad:y1 + pad, x0 - pad:x1 + pad]; L = im @ [0.299, 0.587, 0.114]
    hair = nd.binary_erosion(L < a.hairLum, structure=np.ones((3, 3), bool), iterations=a.inset) if a.inset else (L < a.hairLum)
    gx = nd.gaussian_filter(L, a.grad, order=(0, 1)); gy = nd.gaussian_filter(L, a.grad, order=(1, 0)); Jxx = nd.gaussian_filter(gx * gx, a.tensor); Jyy = nd.gaussian_filter(gy * gy, a.tensor); Jxy = nd.gaussian_filter(gx * gy, a.tensor)
    coh = np.sqrt((Jxx - Jyy) ** 2 + 4 * Jxy ** 2) / np.maximum(Jxx + Jyy, 1e-9); th = 0.5 * np.arctan2(2 * Jxy, Jxx - Jyy) + np.pi / 2
    lined = hair & (coh >= a.coh) & ((Jxx + Jyy) / 2 >= a.energy); H, W = L.shape; ys, xs = np.nonzero(lined); ux = np.cos(th[ys, xs]); uy = np.sin(th[ys, xs])
    ax = np.rint(xs + a.step * ux).astype(int); ay = np.rint(ys + a.step * uy).astype(int); bx = np.rint(xs - a.step * ux).astype(int); by = np.rint(ys - a.step * uy).astype(int)
    ok = (ax >= 0) & (ax < W) & (ay >= 0) & (ay < H) & (bx >= 0) & (bx < W) & (by >= 0) & (by < H); ok[ok] &= lined[ay[ok], ax[ok]] & lined[by[ok], bx[ok]]
    inbox = (xs >= pad) & (xs < W - pad) & (ys >= pad) & (ys < H - pad); ok &= inbox; d = np.abs(th[ay[ok], ax[ok]] - th[by[ok], bx[ok]]) % np.pi; d = np.degrees(np.minimum(d, np.pi - d))
    turn = np.full(L.shape, np.nan); turn[ys[ok], xs[ok]] = d; read = ~np.isnan(turn); corner = np.nan_to_num(turn, nan=0) >= a.turn; lab, n = nd.label(corner, structure=np.ones((3, 3), bool)); piled = np.zeros_like(corner)
    for k, sl in enumerate(nd.find_objects(lab)):
        if sl[0].stop - sl[0].start >= a.pile: piled |= lab == k + 1
    c = lambda m: m[pad:-pad, pad:-pad]
    return im[pad:-pad, pad:-pad], c(L < a.hairLum), c(lined), c(read), c(corner), c(piled)

def edge_distance(S, T, rows, box):
    """The distance (px) from every px centre of the box to the nearest of the rows' edges; the edges as a list of point pairs."""
    x0, y0, x1, y1 = box; E = set()
    for r in rows:
        t = T[r]
        for i in range(3): E.add((int(min(t[i], t[(i + 1) % 3])), int(max(t[i], t[(i + 1) % 3]))))
    E = sorted(E); D = np.full((y1 - y0, x1 - x0), 1e9); X, Y = np.meshgrid(np.arange(x0, x1) + 0.5, np.arange(y0, y1) + 0.5)
    for p, q in E:
        A = S[p, :2]; Bq = S[q, :2]; v = Bq - A; n2 = float(v @ v)
        xa = int(max(np.floor(min(A[0], Bq[0])) - 4, x0)) - x0; xb = int(min(np.ceil(max(A[0], Bq[0])) + 4, x1)) - x0; ya = int(max(np.floor(min(A[1], Bq[1])) - 4, y0)) - y0; yb = int(min(np.ceil(max(A[1], Bq[1])) + 4, y1)) - y0
        if xb <= xa or yb <= ya: continue
        px = X[ya:yb, xa:xb] - A[0]; py = Y[ya:yb, xa:xb] - A[1]; tt = np.clip((px * v[0] + py * v[1]) / max(n2, 1e-12), 0, 1); dd = np.hypot(px - tt * v[0], py - tt * v[1]); D[ya:yb, xa:xb] = np.minimum(D[ya:yb, xa:xb], dd)
    return D, E

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json', required=True); ap.add_argument('--marks'); ap.add_argument('--near', type=float, default=1.5); ap.add_argument('--hair', type=int, default=6); ap.add_argument('--mesh', default='head'); ap.add_argument('--shift', type=float, default=0)
    ap.add_argument('--hairLum', type=float, default=90); ap.add_argument('--inset', type=int, default=3); ap.add_argument('--grad', type=float, default=1.0); ap.add_argument('--tensor', type=float, default=2.0); ap.add_argument('--coh', type=float, default=0.5)
    ap.add_argument('--energy', type=float, default=4.0); ap.add_argument('--step', type=int, default=6); ap.add_argument('--turn', type=float, default=20); ap.add_argument('--pile', type=int, default=12)
    a = ap.parse_args(); box = [int(v) for v in a.box.split(',')]; x0, y0, x1, y1 = box; sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/pleats_edges_row.py', 'box': box, 'nearPx': a.near, 'hairLumUnder': a.hairLum, 'insetPx': a.inset, 'gradSigmaPx': a.grad, 'tensorSigmaPx': a.tensor, 'coherenceAtLeast': a.coh, 'energyAtLeast': a.energy, 'stepPx': a.step, 'turnDeg': a.turn, 'pilePx': a.pile, 'stills': {}}; cells = []
    for s in a.stills.split(','):
        # a still of his file's draw names its camera under 'camera' only: the same place, aim and angle are taken from there
        name, rest = s.split('=', 1); png, glb = rest.rsplit(':', 1); rec = json.load(open(png + '.record.json')); rec.setdefault('cameraOfThisStill', {'aim': rec['camera']['aimM'], 'fov': rec['camera']['fovDeg']}); J, B = g.load(glb); M = g.read_mesh(J, B, a.mesh); T = M['T']; part = M['part'].ravel()[T]; anyh = (part == a.hair).any(1); allh = (part == a.hair).all(1)
        im, hairpx, lined, read, corner, piled = corners(png, box, a); S2 = sr.stand(M, rec); ids = sr.raster(S2, T, box); seen = np.unique(ids[ids >= 0]); rows = [int(r) for r in seen if anyh[r]]; D, E = edge_distance(S2, T, rows, box); near = D <= a.near
        onhair = (ids >= 0) & anyh[np.maximum(ids, 0)]; sh = lambda m: float((m & near).sum()) / max(int(m.sum()), 1); ratio = lambda m, base: (round(sh(m) / sh(base), 3) if sh(base) > 0 and m.sum() else None)
        e = {'still': os.path.basename(png), 'stillSha256': sha(png), 'stillsOwnHead': {q: rec['head'][q] for q in ('file', 'sha256', 'bytes') if q in rec.get('head', {})}, 'edgesOf': os.path.basename(glb), 'edgesOfSha256': sha(glb), 'camera': rec.get('camera'), 'view': rec.get('view'), 'forward': rec.get('asDrawn', {}).get('headsForwardInTheRoom'), 'checkout': rec.get('checkout'),
             'rowsWithAHairCornerDrawnInTheBox': len(rows), 'ofThemAllHair': int(sum(bool(allh[r]) for r in rows)), 'edges': len(E), 'standAgreement_hairPxOnHairRows': round(float((hairpx & onhair).sum()) / max(int(hairpx.sum()), 1), 4), 'hairPx': int(hairpx.sum()),
             'linedPx': int(lined.sum()), 'pxWithATurnRead': int(read.sum()), 'cornerPx': int(corner.sum()), 'piledCornerPx': int(piled.sum()), 'shareOfTheBoxNearAnEdge': round(float(near.mean()), 4),
             'shareNearAnEdge': {'linedPx': round(sh(lined), 4), 'pxWithATurnRead': round(sh(read), 4), 'cornerPx': round(sh(corner), 4), 'piledCornerPx': round(sh(piled), 4)},
             'PL3_cornerShareOverLinedShare': ratio(corner, lined), 'toldBeside': {'cornerShareOverTurnReadShare': ratio(corner, read), 'piledCornerShareOverLinedShare': ratio(piled, lined), 'piledCornerShareOverTurnReadShare': ratio(piled, read)}}
        if a.shift > 0:                                          # the chance check: the same edges moved off their places
            q = int(np.ceil(a.shift)) + 1; big = [x0 - q, y0 - q, x1 + q, y1 + q]; idb = sr.raster(S2, T, big); rb = [int(r) for r in np.unique(idb[idb >= 0]) if anyh[r]]; Db, _ = edge_distance(S2, T, rb, big); k = int(round(a.shift)); k2 = int(round(a.shift * 0.7071)); got = []
            for dx, dy in ((k, 0), (-k, 0), (0, k), (0, -k), (k2, k2), (k2, -k2), (-k2, k2), (-k2, -k2)):
                ns = Db[q + dy:q + dy + (y1 - y0), q + dx:q + dx + (x1 - x0)] <= a.near; shs = lambda m: float((m & ns).sum()) / max(int(m.sum()), 1); got.append(round(shs(corner) / shs(lined), 3) if shs(lined) > 0 and corner.sum() else None)
            e['chanceCheck_PL3WithTheEdgesMoved'] = {'movedByPx': a.shift, 'theEightMoves': 'right, left, down, up and the four slants', 'PL3': got, 'least': min(got), 'most': max(got), 'mean': round(float(np.mean(got)), 3)}
        out['stills'][name] = e; cells.append((name, im, corner, near, S2, E))
    if a.marks:
        k = 2; w, h = (x1 - x0) * k, (y1 - y0) * k; Sh = Image.new('RGB', (w * len(cells) + 6 * (len(cells) - 1), h + 22), (30, 30, 30)); d = ImageDraw.Draw(Sh)
        for i, (name, im, corner, near, S2, E) in enumerate(cells):
            m = im.astype(np.uint8).copy(); m[corner & ~near] = (255, 0, 255); m[corner & near] = (255, 255, 0); c = Image.fromarray(m).resize((w, h), Image.NEAREST); dc = ImageDraw.Draw(c)
            for p, q in E: dc.line([((S2[p, 0] - x0) * k, (S2[p, 1] - y0) * k), ((S2[q, 0] - x0) * k, (S2[q, 1] - y0) * k)], fill=(0, 220, 220), width=1)
            Sh.paste(c, (i * (w + 6), 22)); d.text((i * (w + 6) + 4, 4), '%s: PL3 %s' % (name, out['stills'][name]['PL3_cornerShareOverLinedShare']), fill=(255, 255, 255))
        Sh.save(a.marks, quality=90)
    json.dump(out, open(a.json, 'w'), indent=1)
    for n, e in out['stills'].items(): print(n, '| PL3', e['PL3_cornerShareOverLinedShare'], '| moved', e.get('chanceCheck_PL3WithTheEdgesMoved', {}).get('PL3'), '| beside', e['toldBeside'], '| near', e['shareNearAnEdge'], '| rows', e['rowsWithAHairCornerDrawnInTheBox'], 'edges', e['edges'], '| stand', e['standAgreement_hairPxOnHairRows'], '| corner', e['cornerPx'], 'lined', e['linedPx'])

if __name__ == '__main__': main()

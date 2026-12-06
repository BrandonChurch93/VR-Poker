"""The radius of the fringe's free ends (the locks' tips) on Brandon's file and on the rough head: places only, no colour, no light.

  python3 -B tip_radius.py --head rough.glb [--win -56,58,56,100] [--zmin -40] [--pxmm 10] [--core 4] [--back 1.0] [--least 4] [--edge 3] --json out.json --sheet out.jpg

Both outlines are drawn straight from the front of the head file (x across, y up, no perspective) at --pxmm px a mm: the rough's hair rows (three points of _PART 6)
with their middle in the window, and his hair triangles (the kept list, in the head file's frame) with their middle in the same window.
A free end = a piece of the outline that an opening with a disc of --core mm takes away (the lock's end beyond the body), of at least --least mm2, whose tip
stands more than --edge mm inside the window's sides and top (the window's own cut is not a lock's end).
Thickness at a tip: of points laid evenly by area on that surface within --near mm of the tip (across and up), the 5..95 spread along the axis they spread least on
(a flat blade gives about nought; a round end gives its own depth), and their 5..95 spread front to back.
Its tip = its px farthest from the body. The cap = its px within --back mm of that farthest distance. The radius is the one whose round end has that cap's
area at that depth (a pointed end gives a small one; under back/2 is written as that bound). Also given: the cap's width at --back mm from the end."""
import sys, os, json, argparse
import numpy as np
from PIL import Image, ImageDraw
import scipy.ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
from tip_rows import cam, raster

def disc(r):
    r = int(round(r)); y, x = np.mgrid[-r:r + 1, -r:r + 1]; return x * x + y * y <= r * r
def cap_area(r, d): return r * r * np.arccos(1 - d / r) - (r - d) * np.sqrt(max(2 * r * d - d * d, 0))
def radius_of(A, d):
    if A <= cap_area(d / 2, d) * 1.0001: return None
    lo, hi = d / 2, 50.0
    for _ in range(60):
        m = (lo + hi) / 2
        if cap_area(m, d) < A: lo = m
        else: hi = m
    return (lo + hi) / 2

def ends(mask, pxmm, a, box):
    core = nd.binary_opening(mask, structure=disc(a.core * pxmm)); free = mask & ~core; lab, n = nd.label(free); dist = nd.distance_transform_edt(~core); out = []
    for i in range(1, n + 1):
        m = lab == i; ar = m.sum() / pxmm ** 2
        if ar < a.least: continue
        dm = np.where(m, dist, -1); k = np.unravel_index(np.argmax(dm), dm.shape); x, y = int(k[1]), int(k[0])
        if box and not (box[0] <= x <= box[2] and box[1] <= y <= box[3]): continue
        cap = m & (dist >= dist[k] - a.back * pxmm); A = cap.sum() / pxmm ** 2; r = radius_of(A, a.back)
        ring = m & (np.abs(dist - (dist[k] - a.back * pxmm)) < 0.75); w = ring.sum() / 1.5 / pxmm
        out.append({'tipPx': [x, y], 'endAreaMm2': round(float(ar), 1), 'lengthBeyondTheBodyMm': round(float(dist[k] / pxmm), 2), 'capAreaMm2': round(float(A), 3), 'widthMm_atBack': round(float(w), 2),
                    'radiusMm': round(float(r), 2) if r else None, 'radiusUnderMm': a.back / 2 if r is None else None})
    return sorted(out, key=lambda e: e['tipPx'][0]), core

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--win', default='-56,58,56,100'); ap.add_argument('--zmin', type=float, default=-40.0); ap.add_argument('--pxmm', type=float, default=10.0)
    ap.add_argument('--core', type=float, default=4.0); ap.add_argument('--back', type=float, default=1.0); ap.add_argument('--least', type=float, default=4.0); ap.add_argument('--edge', type=float, default=3.0); ap.add_argument('--near', type=float, default=2.5)
    ap.add_argument('--his', default='/tmp/tripo/donnie'); ap.add_argument('--frames', default=os.path.join(HERE, '..', 'tripo', 'hair.on_head.frames.json')); ap.add_argument('--key', default='donnie.rough')
    ap.add_argument('--kept', default=os.path.join(HERE, '..', 'tripo', 'donnie.hair.kept.npz')); ap.add_argument('--json'); ap.add_argument('--sheet')
    a = ap.parse_args(); a.box = None; x0, y0, x1, y1 = [float(v) for v in a.win.split(',')]; k = a.pxmm; pad = 8.0; W = int((x1 - x0 + 2 * pad) * k); H = int((y1 - y0 + 2 * pad) * k)
    proj = lambda Pmm: np.stack([(Pmm[:, 0] - x0 + pad) * k, (y1 + pad - Pmm[:, 1]) * k, -Pmm[:, 2]], 1)
    inwin = lambda mid: (mid[:, 0] >= x0) & (mid[:, 0] <= x1) & (mid[:, 1] >= y0) & (mid[:, 1] <= y1) & (mid[:, 2] > a.zmin)
    M = g.read_mesh(*g.load(a.head), 'head'); P = M['P'].astype(float) * 1000; T = M['T']; part = M['part'].ravel(); hair = (part[T] == 6).all(1); fr = hair & inwin(P[T].mean(1)); mr = raster(proj(P), T[fr], W, H) >= 0
    F = json.load(open(a.frames))[a.key]; I = np.load(a.his + '/I.npy'); kept = np.unpackbits(np.load(a.kept)['kept'])[:len(I)].astype(bool); Ih = I[kept]; q, inv = np.unique(Ih, return_inverse=True); Th = inv.reshape(Ih.shape)
    HP = (F['s'] * (np.load(a.his + '/P.npy')[q].astype(float) @ np.array(F['R']).T) + np.array(F['t'])) * 1000; fh = inwin(HP[Th].mean(1)); mh = raster(proj(HP), Th[fh], W, H) >= 0
    out = {'head': os.path.basename(a.head), 'window': a.win, 'zminMm': a.zmin, 'pxAMm': k, 'coreMm': a.core, 'backMm': a.back, 'leastMm2': a.least, 'edgeMm': a.edge, 'view': 'straight from the front of the head file, no perspective'}
    sheet = []
    rng = np.random.default_rng(7)
    def lay(LP, LT, n=600000):
        ar = 0.5 * np.linalg.norm(np.cross(LP[LT[:, 1]] - LP[LT[:, 0]], LP[LT[:, 2]] - LP[LT[:, 0]]), axis=1); i = rng.choice(len(LT), n, p=ar / ar.sum()); u = rng.random((n, 2)); f = u.sum(1) > 1; u[f] = 1 - u[f]
        return LP[LT[i, 0]] + u[:, :1] * (LP[LT[i, 1]] - LP[LT[i, 0]]) + u[:, 1:] * (LP[LT[i, 2]] - LP[LT[i, 0]])
    lays = {'his': lay(HP, Th[fh]), 'rough': lay(P, T[fr])}
    for name, m, nt in (('his', mh, int(fh.sum())), ('rough', mr, int(fr.sum()))):
        e, core = ends(m, k, a, None); e = [x for x in e if (x0 + a.edge - x0 + pad) * k <= x['tipPx'][0] <= (x1 - a.edge - x0 + pad) * k and x['tipPx'][1] >= (pad + a.edge) * k]
        for x in e:
            tx, ty = x['tipPx'][0] / k + x0 - pad, y1 + pad - x['tipPx'][1] / k; S = lays[name]; S = S[(S[:, 0] - tx) ** 2 + (S[:, 1] - ty) ** 2 <= a.near ** 2]
            if len(S) > 20:
                c = S - S.mean(0); w, V = np.linalg.eigh(c.T @ c / len(S)); t = c @ V[:, 0]; z = S[:, 2]; x['samplesNearTheTip'] = int(len(S))
                x['thicknessMm_leastAxis_5to95'] = round(float(np.percentile(t, 95) - np.percentile(t, 5)), 2); x['frontToBackMm_5to95'] = round(float(np.percentile(z, 95) - np.percentile(z, 5)), 2)
        for x in e: x['tipMm'] = [round(x['tipPx'][0] / k + x0 - pad, 1), round(y1 + pad - x['tipPx'][1] / k, 1)]; w = x['widthMm_atBack']; x['radiusByWidthMm'] = round((w * w / 4 + a.back ** 2) / (2 * a.back), 2)
        rr = [x['radiusMm'] if x['radiusMm'] else a.back / 2 for x in e]; ww = [x['widthMm_atBack'] for x in e]; rw = [x['radiusByWidthMm'] for x in e]
        out[name] = {'trianglesDrawn': nt, 'outlineMm2': round(float(m.sum() / k / k), 1), 'freeEnds': len(e), 'radiusMm_least_mid_most': [round(float(v), 2) for v in (min(rr), np.median(rr), max(rr))] if rr else None,
                     'radiusByWidthMm_least_mid_most': [round(float(v), 2) for v in (min(rw), np.median(rw), max(rw))] if rw else None,
                     'widthMmAtBack_least_mid_most': [round(float(v), 2) for v in (min(ww), np.median(ww), max(ww))] if ww else None, 'endsWithRadiusUnderHalfTheBack': int(sum(x['radiusMm'] is None for x in e)), 'ends': e}
        C = np.zeros((H, W, 3), np.uint8); C[m] = (150, 150, 150); C[core] = (70, 70, 70); im = Image.fromarray(C); d = ImageDraw.Draw(im); d.text((6, 4), name, fill=(255, 255, 255))
        for x in e:
            px, py = x['tipPx']; d.ellipse([px - 5, py - 5, px + 5, py + 5], outline=(255, 230, 0)); d.text((px + 8, py - 4), str(x['radiusMm'] if x['radiusMm'] else '<' + str(a.back / 2)), fill=(255, 255, 255))
        sheet.append(im)
    if a.sheet:
        sh = Image.new('RGB', (W, H * 2 + 4), (40, 40, 90)); sh.paste(sheet[0], (0, 0)); sh.paste(sheet[1], (0, H + 4)); sh.save(a.sheet, quality=90); out['sheet'] = os.path.basename(a.sheet)
    print(json.dumps({kk: ({k2: v2 for k2, v2 in v.items() if k2 != 'ends'} if isinstance(v, dict) and 'ends' in v else v) for kk, v in out.items()}, indent=1))
    for n in ('his', 'rough'): print(n, [(x['tipMm'], x['radiusMm'], x['radiusByWidthMm'], x['widthMm_atBack'], x['lengthBeyondTheBodyMm'], x.get('thicknessMm_leastAxis_5to95'), x.get('frontToBackMm_5to95')) for x in out[n]['ends']])
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()

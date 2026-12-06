"""The hair's mean Lab from the seat at each of the light's gains, against the hair of the approved picture V1 and against Brandon's file (B1515 (4), B1536 (5)).

  python3 -B gain_lab.py --dir DIR --gains 0,0.25,0.5,0.75,1 --names tree,laid --head tree=a.glb,laid=b.glb --hisGain 0.25 --v1 /tmp/v1/V1.png
                         [--v1boxes crown=2250,428,2420,467,side=2420,505,2470,570] [--views rest,toPlayer,toSal] [--shrink 1] --json out.json [--sheet out.jpg]

DIR/q<gain>/NAME.rough.VIEW.png with its record (game_three_views.mjs, --query donniehair=<gain>); DIR/q<hisGain>/his.rough.VIEW.png is Brandon's file in the same room.
V1 is a COPY of the approved picture (never the file in references/approved); its hair = the px of the named boxes (x0,y0,x1,y1 in V1's own px), all of them.
The built head's hair px = px where a hair row (three points of _PART 6) is the nearest row to the camera (tip_rows.cam, raster), shrunk by --shrink px; crown and
sides = the hair rows with their middle outside the fringe window. Brandon's hair px on his still = px where the nearest of ALL his points is a point of a kept hair
triangle (his points drawn one px each into a depth picture), shrunk the same. Lab: CIE Lab (D65) of the stored 8-bit sRGB values, the mean of the px' Lab; a
distance is between two means (seat_hair_lab.lab's reckoning, written out here again)."""
import sys, os, json, argparse
import numpy as np
from PIL import Image, ImageDraw
import scipy.ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
from tip_rows import cam, raster
def lab(rgb):
    c = rgb.astype(np.float64) / 255; c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    xyz = c @ np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]]).T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116); return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
ml = lambda im, m: [round(float(v), 2) for v in lab(im[m]).mean(0)]; dist = lambda p, q: round(float(np.linalg.norm(np.array(p) - np.array(q))), 2)
ap = argparse.ArgumentParser(); ap.add_argument('--dir', required=True); ap.add_argument('--gains', default='0,0.25,0.5,0.75,1'); ap.add_argument('--names', required=True); ap.add_argument('--head', required=True); ap.add_argument('--hisGain', default='0.25')
ap.add_argument('--v1', required=True); ap.add_argument('--v1boxes', default='crown=2250,428,2420,467,side=2420,505,2470,570'); ap.add_argument('--views', default='rest,toPlayer,toSal'); ap.add_argument('--shrink', type=int, default=1)
ap.add_argument('--win', default='-56,58,56,100'); ap.add_argument('--zmin', type=float, default=-40.0); ap.add_argument('--json'); ap.add_argument('--sheet')
ap.add_argument('--his', default='/tmp/tripo/donnie'); ap.add_argument('--frames', default=os.path.join(HERE, '..', 'tripo', 'hair.on_head.frames.json')); ap.add_argument('--key', default='donnie.rough'); ap.add_argument('--kept', default=os.path.join(HERE, '..', 'tripo', 'donnie.hair.kept.npz'))
a = ap.parse_args(); x0, y0, x1, y1 = [float(v) for v in a.win.split(',')]; names = a.names.split(','); heads = dict(h.split('=') for h in a.head.split(',')); gains = a.gains.split(','); rd = lambda p: np.asarray(Image.open(p).convert('RGB'))
V = rd(a.v1); t = a.v1boxes.replace('=', ',').split(','); boxes = {t[i]: [int(v) for v in t[i + 1:i + 5]] for i in range(0, len(t), 5)}; vm = np.zeros(V.shape[:2], bool); v1 = {'pictureSize': [V.shape[1], V.shape[0]], 'boxes': {}}
for n, b in boxes.items(): m = np.zeros(V.shape[:2], bool); m[b[1]:b[3], b[0]:b[2]] = True; vm |= m; v1['boxes'][n] = {'box': b, 'px': int(m.sum()), 'lab': ml(V, m), 'meanRgb': [round(float(v), 1) for v in V[m].mean(0)]}
v1['lab'] = ml(V, vm); v1['px'] = int(vm.sum()); out = {'v1': v1, 'shrinkPx': a.shrink, 'window': a.win, 'hisGain': a.hisGain, 'views': {}}
F = json.load(open(a.frames))[a.key]; I = np.load(a.his + '/I.npy'); kept = np.unpackbits(np.load(a.kept)['kept'])[:len(I)].astype(bool); HPall = F['s'] * (np.load(a.his + '/P.npy').astype(float) @ np.array(F['R']).T) + np.array(F['t']); ish = np.zeros(len(HPall), bool); ish[np.unique(I[kept])] = True
M = {}
for n in names:
    m = g.read_mesh(*g.load(heads[n]), 'head'); P = m['P'].astype(float); T = m['T']; hair = (m['part'].ravel()[T] == 6).all(1); mid = P[T].mean(1) * 1000
    M[n] = (P, T, hair, hair & ~((mid[:, 0] >= x0) & (mid[:, 0] <= x1) & (mid[:, 1] >= y0) & (mid[:, 1] <= y1) & (mid[:, 2] > a.zmin)))
cells = []
for v in a.views.split(','):
    o = {}; hs = f'{a.dir}/q{a.hisGain}/his.rough.{v}.png'; him = rd(hs); rec = json.load(open(hs + '.record.json')); W, H, proj = cam(rec); S = proj(HPall); ok = (S[:, 2] > 0) & (S[:, 0] >= 0) & (S[:, 0] < W) & (S[:, 1] >= 0) & (S[:, 1] < H)
    px = S[ok, 1].astype(int) * W + S[ok, 0].astype(int); order = np.lexsort((S[ok, 2], px)); first = np.r_[True, np.diff(px[order]) != 0]; hm = np.zeros(H * W, bool); hm[px[order][first]] = ish[ok][order][first]; hm = nd.binary_erosion(hm.reshape(H, W), iterations=a.shrink) if a.shrink else hm.reshape(H, W)
    o['his'] = {'hairPx': int(hm.sum()), 'lab': ml(him, hm), 'toV1': dist(ml(him, hm), v1['lab'])}; masks = {}
    for n in names:
        P, T, hair, cs = M[n]; rec = json.load(open(f'{a.dir}/q{gains[0]}/{n}.rough.{v}.png.record.json')); W, H, proj = cam(rec); who = raster(proj(P), T, W, H); on = who >= 0
        sh = lambda m: nd.binary_erosion(m, iterations=a.shrink) if a.shrink else m; masks[n] = (sh(on & hair[np.clip(who, 0, None)]), sh(on & cs[np.clip(who, 0, None)])); o[n] = {'headSha256': rec['head']['sha256'][:8], 'hairPx': int(masks[n][0].sum()), 'crownAndSidesPx': int(masks[n][1].sum()), 'gains': {}}
    for q in gains:
        for n in names:
            st = f'{a.dir}/q{q}/{n}.rough.{v}.png'; im = rd(st); L = ml(im, masks[n][0]); Lc = ml(im, masks[n][1])
            o[n]['gains'][q] = {'lab': L, 'toV1': dist(L, v1['lab']), 'toHis': dist(L, o['his']['lab']), 'crownAndSides': {'lab': Lc, 'toV1': dist(Lc, v1['lab']), 'toHis': dist(Lc, o['his']['lab'])}, 'darkUnder16Px': int((im[masks[n][0]].max(1) < 16).sum())}
            if a.sheet and n == names[-1]:
                ys, xs = np.where(masks[n][0]); b = (max(xs.min() - 10, 0), max(ys.min() - 10, 0), min(xs.max() + 10, W), min(ys.max() + 10, H)); cells.append((f'{v} {n} gain {q}', Image.fromarray(im).crop(b)))
                if q == gains[-1]: cells.append((f'{v} his file', Image.fromarray(him).crop(b)))
    for n in names: o[n]['nearestV1'] = min(gains, key=lambda q: o[n]['gains'][q]['toV1']); o[n]['nearestHis'] = min(gains, key=lambda q: o[n]['gains'][q]['toHis'])
    out['views'][v] = o
if a.sheet:
    b = boxes; ux0 = min(v[0] for v in b.values()) - 110; uy0 = min(v[1] for v in b.values()) - 50; vc = Image.fromarray(V).crop((ux0, uy0, ux0 + 420, uy0 + 420)); d = ImageDraw.Draw(vc)
    for n, v in b.items(): d.rectangle((v[0] - ux0, v[1] - uy0, v[2] - ux0, v[3] - uy0), outline=(255, 230, 0), width=2)
    per = len(gains) + 1; hh = max(c.height for _, c in cells); ww = max(c.width for _, c in cells); nv = len(cells) // per; sh = Image.new('RGB', (per * (ww + 6) + vc.width + 6, max(nv * (hh + 18), vc.height + 18)), (30, 30, 30)); d = ImageDraw.Draw(sh)
    for i, (tt, c) in enumerate(cells): x = (i % per) * (ww + 6); y = (i // per) * (hh + 18); d.text((x + 4, y + 3), tt, fill=(255, 255, 255)); sh.paste(c, (x, y + 18))
    d.text((per * (ww + 6) + 4, 3), 'V1 (a copy), the boxes read', fill=(255, 255, 255)); sh.paste(vc, (per * (ww + 6), 18)); sh.save(a.sheet, quality=88); out['sheet'] = [os.path.basename(a.sheet), sh.size]
print(json.dumps(out, indent=1))
if a.json: json.dump(out, open(a.json, 'w'), indent=1)

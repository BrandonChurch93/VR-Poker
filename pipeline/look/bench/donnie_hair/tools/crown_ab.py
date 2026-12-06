"""The crown's Lab (L, a, b) of Donnie's hair from the seat, drawn several ways, against the crown box of the approved picture V1 (B1559 (4)).

  python3 -B crown_ab.py --still LABEL=STILL.png@HEAD.glb [--still ...] [--hisStill LABEL=STILL.png ...] --v1 /tmp/v1/V1.png [--v1box 2250,428,2420,467]
                         [--ymin 100] [--shrink 1] --json out.json [--sheet out.jpg --title words]

Each STILL has its record beside it (game_three_views.mjs), which gives the camera. V1 is a COPY of the approved picture (never the file in references/approved).
The crown of a built head = the px where the nearest row to the camera is a hair row (three points of _PART 6) whose middle lies above --ymin mm in the head
file's frame (the fringe window ends at 100 mm) and outside the fringe window, shrunk by --shrink px. The crown of Brandon's file on a --hisStill = the px where
the nearest of all his points is a point of a kept hair triangle above --ymin and outside the window, shrunk the same.
Lab: CIE Lab (D65) of the stored 8-bit sRGB values, the mean of the px' Lab (gain_lab.lab's reckoning, written out here again)."""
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
r2 = lambda v: [round(float(x), 2) for x in v]
ap = argparse.ArgumentParser(); ap.add_argument('--still', action='append', default=[]); ap.add_argument('--hisStill', action='append', default=[]); ap.add_argument('--v1', required=True); ap.add_argument('--v1box', default='2250,428,2420,467')
ap.add_argument('--ymin', type=float, default=100.0); ap.add_argument('--shrink', type=int, default=1); ap.add_argument('--win', default='-56,58,56,100'); ap.add_argument('--zmin', type=float, default=-40.0)
ap.add_argument('--json'); ap.add_argument('--sheet'); ap.add_argument('--title', default='')
ap.add_argument('--his', default='/tmp/tripo/donnie'); ap.add_argument('--frames', default=os.path.join(HERE, '..', 'tripo', 'hair.on_head.frames.json')); ap.add_argument('--key', default='donnie.rough'); ap.add_argument('--kept', default=os.path.join(HERE, '..', 'tripo', 'donnie.hair.kept.npz'))
a = ap.parse_args(); x0, y0, x1, y1 = [float(v) for v in a.win.split(',')]; rd = lambda p: np.asarray(Image.open(p).convert('RGB'))
inwin = lambda m: (m[:, 0] >= x0) & (m[:, 0] <= x1) & (m[:, 1] >= y0) & (m[:, 1] <= y1) & (m[:, 2] > a.zmin)
sh = lambda m: nd.binary_erosion(m, iterations=a.shrink) if a.shrink else m
def read(im, m): p = im[m]; L = lab(p); return {'px': int(m.sum()), 'lab': r2(L.mean(0)), 'meanRgb': [round(float(v), 1) for v in p.mean(0)]}
V = rd(a.v1); b = [int(v) for v in a.v1box.split(',')]; vm = np.zeros(V.shape[:2], bool); vm[b[1]:b[3], b[0]:b[2]] = True
out = {'crownIs': f'hair rows with their middle above {a.ymin:g} mm in the head file\'s frame and outside the fringe window {a.win} (z > {a.zmin:g})', 'shrinkPx': a.shrink, 'v1': {'box': b, **read(V, vm)}, 'stills': {}}
cells = [('V1 (a copy), the box read', None)]; heads = {}
for s in a.still:
    label, rest = s.split('=', 1); png, glb = rest.split('@')
    if glb not in heads:
        m = g.read_mesh(*g.load(glb), 'head'); P = m['P'].astype(float); T = m['T']; mid = P[T].mean(1) * 1000; heads[glb] = (P, T, (m['part'].ravel()[T] == 6).all(1) & (mid[:, 1] > a.ymin) & ~inwin(mid))
    P, T, crown = heads[glb]; rec = json.load(open(png + '.record.json')); W, H, proj = cam(rec); who = raster(proj(P), T, W, H); mk = sh((who >= 0) & crown[np.clip(who, 0, None)]); im = rd(png)
    out['stills'][label] = {'still': os.path.basename(os.path.dirname(png)) + '/' + os.path.basename(png), 'checkout': rec['checkout']['commit'][:8], 'page': rec['page'].split(',')[0], 'painted': (rec.get('asDrawn') or {}).get('painted') and {k: v for k, v in rec['asDrawn']['painted'].items() if k != 'draws'}, 'fovDeg': rec['camera']['fovDeg'], 'view': rec['view']['name'], 'headSha256': rec['head']['sha256'][:8], **read(im, mk)}
    cells.append((label, (im, mk)))
if a.hisStill:
    F = json.load(open(a.frames))[a.key]; I = np.load(a.his + '/I.npy'); kept = np.unpackbits(np.load(a.kept)['kept'])[:len(I)].astype(bool); HP = F['s'] * (np.load(a.his + '/P.npy').astype(float) @ np.array(F['R']).T) + np.array(F['t'])
    ish = np.zeros(len(HP), bool); ish[np.unique(I[kept])] = True; mm = HP * 1000; ish &= (mm[:, 1] > a.ymin) & ~inwin(mm)
for s in a.hisStill:
    label, png = s.split('=', 1); rec = json.load(open(png + '.record.json')); W, H, proj = cam(rec); S = proj(HP); ok = (S[:, 2] > 0) & (S[:, 0] >= 0) & (S[:, 0] < W) & (S[:, 1] >= 0) & (S[:, 1] < H)
    px = S[ok, 1].astype(int) * W + S[ok, 0].astype(int); order = np.lexsort((S[ok, 2], px)); first = np.r_[True, np.diff(px[order]) != 0]; hm = np.zeros(H * W, bool); hm[px[order][first]] = ish[ok][order][first]; mk = sh(hm.reshape(H, W)); im = rd(png)
    out['stills'][label] = {'still': os.path.basename(os.path.dirname(png)) + '/' + os.path.basename(png), 'checkout': rec['checkout']['commit'][:8], 'page': rec['page'].split(',')[0], 'painted': (rec.get('asDrawn') or {}).get('painted') and {k: v for k, v in rec['asDrawn']['painted'].items() if k != 'draws'}, 'fovDeg': rec['camera']['fovDeg'], 'view': rec['view']['name'], 'hisFile': rec['head']['howItStands'], **read(im, mk)}
    cells.append((label, (im, mk)))
v = out['v1']['lab']
for o in out['stills'].values(): o['aLessV1'] = round(o['lab'][1] - v[1], 2); o['bLessV1'] = round(o['lab'][2] - v[2], 2)
if a.sheet:
    tiles = []
    for label, c in cells:
        if c is None:
            t = Image.fromarray(V).crop((b[0] - 150, b[1] - 60, b[2] + 150, b[3] + 330)); d = ImageDraw.Draw(t); d.rectangle((150, 60, 150 + b[2] - b[0], 60 + b[3] - b[1]), outline=(255, 230, 0), width=2); t = t.resize((t.width * 300 // t.height, 300), Image.LANCZOS); tiles.append((label, t, out['v1'])); continue
        im, mk = c; ys, xs = np.where(mk); bx = (max(xs.min() - 30, 0), max(ys.min() - 20, 0), min(xs.max() + 30, im.shape[1]), min(ys.max() + 110, im.shape[0])); edge = mk & ~nd.binary_erosion(mk); pic = im.copy(); pic[edge] = (255, 230, 0)
        t = Image.fromarray(pic).crop(bx); k = 300 / t.height; tiles.append((label, t.resize((int(t.width * k), 300), Image.NEAREST), out['stills'][label]))
    per = 4; ww = max(t.width for _, t, _ in tiles) + 8; rows = (len(tiles) + per - 1) // per; S = Image.new('RGB', (per * ww, 22 + rows * 344), (30, 30, 30)); d = ImageDraw.Draw(S)
    d.text((4, 4), (a.title + '. ' if a.title else '') + 'Yellow line: the px read as the crown.', fill=(255, 230, 0))
    for i, (label, t, o) in enumerate(tiles):
        x = (i % per) * ww; y = 22 + (i // per) * 344; d.text((x + 4, y + 2), label, fill=(255, 255, 255)); d.text((x + 4, y + 16), f"L {o['lab'][0]}  a {o['lab'][1]}  b {o['lab'][2]}   px {o['px']}", fill=(200, 200, 200)); S.paste(t, (x, y + 34))
    S.save(a.sheet, quality=88); out['sheet'] = [os.path.basename(a.sheet), S.size]
print(json.dumps(out, indent=1))
if a.json: json.dump(out, open(a.json, 'w'), indent=1)

"""A hairline_island.py patch with its rows painted by kind, to see in a still which rows a seen thing lies on: the all-skin rows (_PART 0) magenta 255,0,255,
the rows of hair and skin points green 0,255,0, the pale texels (mean of r, g, b over --pale) of the all-hair rows (_PART 6) yellow 255,255,0; every other texel as
the patch has it (--hairBlue: the all-hair rows wholly blue 0,0,255; --flatNormal: nothing painted, the patch's normal texels all flat). With --count still.png --box x0,y0,x1,y1: the px of each marker colour in that box of a still drawn with the marked patch bound.

  python3 -B island_mark_rows.py --head head.glb --patch patch.npz --out marked.npz [--pale 110] [--json out.json]
  python3 -B island_mark_rows.py --count still.png --box x0,y0,x1,y1 [--plain still_unmarked.png] [--json out.json]"""
import sys, os, json, argparse
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
ap = argparse.ArgumentParser(); ap.add_argument('--head'); ap.add_argument('--patch'); ap.add_argument('--out'); ap.add_argument('--pale', type=float, default=110.0); ap.add_argument('--count'); ap.add_argument('--plain'); ap.add_argument('--also', help='a third still of the same camera: how many of the px that are pale in --plain and blue in --count are pale in it too, and the mean of r, g, b over those px in each'); ap.add_argument('--box'); ap.add_argument('--hairBlue', action='store_true', help='the all-hair rows wholly blue 0,0,255'); ap.add_argument('--flatNormal', action='store_true', help='nothing painted: the patch as it is with its normal texels all flat 128,128,255'); ap.add_argument('--json'); a = ap.parse_args()
MARK = {'allSkinRows_magenta': (255, 0, 255), 'hairAndSkinRows_green': (0, 255, 0), 'paleTexelsOfAllHairRows_yellow': (255, 255, 0)}
if a.count:
    from PIL import Image
    x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; im = np.asarray(Image.open(a.count).convert('RGB')).astype(int)[y0:y1, x0:x1]; r, g_, b = im[..., 0], im[..., 1], im[..., 2]
    isM = (r - g_ > 60) & (b - g_ > 60); isG = (g_ - r > 60) & (g_ - b > 60); isY = (r - b > 90) & (g_ - b > 90); isB = (b - r > 60) & (b - g_ > 60)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/island_mark_rows.py', 'still': os.path.basename(a.count), 'box': [x0, y0, x1, y1], 'px': int(im.shape[0] * im.shape[1]), 'magenta_allSkinRows': int(isM.sum()), 'green_hairAndSkinRows': int(isG.sum()), 'yellow_paleTexelsOfAllHairRows': int(isY.sum()), 'blue_allHairRows': int(isB.sum())}
    if a.plain:
        pl = np.asarray(Image.open(a.plain).convert('RGB')).astype(int)[y0:y1, x0:x1]; pale = pl.mean(2) > a.pale; out['inTheUnmarkedStill'] = {'still': os.path.basename(a.plain), 'palePx_meanOver': a.pale, 'pale': int(pale.sum()), 'paleThatAreMagentaInTheMarked': int((pale & isM).sum()), 'paleThatAreGreen': int((pale & isG).sum()), 'paleThatAreYellow': int((pale & isY).sum()), 'paleThatAreBlue': int((pale & isB).sum()), 'paleThatAreNoMarker': int((pale & ~isM & ~isG & ~isY & ~isB).sum()), 'paleInTheMarkedStillToo': int((pale & (np.asarray(Image.open(a.count).convert('RGB')).astype(int)[y0:y1, x0:x1].mean(2) > a.pale) & ~isM & ~isG & ~isY & ~isB).sum())}
else:
    import ear_glbio as g
    from hairline_island import raster
    J, B = g.load(a.head); M = g.read_mesh(J, B, 'head'); part = M['part'].ravel(); T = M['T']; p = dict(np.load(a.patch)); S = int(p['picture']); pic = np.zeros((S, S, 3), np.uint8); pic[p['colour_row'], p['colour_col']] = p['colour_rgb']; n = {k: 0 for k in MARK}; rows_n = {k: 0 for k in MARK}
    for i, r in enumerate(p['rows']):
        xs, ys, w = raster(p['row_uv'][i] * S)
        if not len(xs): continue
        k = 'allSkinRows_magenta' if (part[T[r]] == 0).all() else (None if (part[T[r]] == 6).all() else 'hairAndSkinRows_green')
        if a.flatNormal: continue
        if k: pic[ys, xs] = MARK[k]; n[k] += len(xs); rows_n[k] += 1
        elif a.hairBlue: pic[ys, xs] = (0, 0, 255); n['allHairRows_blue'] = n.get('allHairRows_blue', 0) + len(xs)
        else:
            m = pic[ys, xs].astype(float).mean(1) > a.pale; pic[ys[m], xs[m]] = MARK['paleTexelsOfAllHairRows_yellow']; n['paleTexelsOfAllHairRows_yellow'] += int(m.sum()); rows_n['paleTexelsOfAllHairRows_yellow'] += int(m.any())
    if a.flatNormal: p['normal_rgb'] = np.tile(np.array([128, 128, 255], np.uint8), (len(p['normal_rgb']), 1))
    p['colour_rgb'] = pic[p['colour_row'], p['colour_col']]; np.savez_compressed(a.out, **p); out = {'tool': 'pipeline/look/bench/donnie_hair/tools/island_mark_rows.py', 'patch': os.path.basename(a.patch), 'texelsPainted': n, 'rowsPainted': rows_n, 'out': os.path.basename(a.out)}
if a.count and a.plain and a.also:
    al = np.asarray(Image.open(a.also).convert('RGB')).astype(int)[y0:y1, x0:x1]; m = pale & isB
    out['thePxPaleInThePlainStillAndBlueInTheMarked'] = {'px': int(m.sum()), 'meanRgbInThePlainStill': [round(float(v), 1) for v in pl[m].mean(0)] if m.any() else None, 'also': os.path.basename(a.also), 'paleInItToo': int((m & (al.mean(2) > a.pale)).sum()), 'meanRgbInIt': [round(float(v), 1) for v in al[m].mean(0)] if m.any() else None,
                                                         'brightestInThePlainStill_meanOfRgb': round(float(pl[m].mean(1).max()), 1) if m.any() else None, 'brightestInIt': round(float(al[m].mean(1).max()), 1) if m.any() else None}
print(json.dumps(out, indent=1))
if a.json: json.dump(out, open(a.json, 'w'), indent=1)

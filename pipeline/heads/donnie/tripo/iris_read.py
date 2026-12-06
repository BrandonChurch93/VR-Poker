"""iris_read.py: the iris's width and its mean darkness read off front frames drawn by his_file_sheet.py (one camera, one even light), each eye, his file's
frame beside the tiers'. No picture is made.
In each frame, about each eye's middle (the middle of his painted dark disc, the same place for every frame): the iris's level is the middle luma within
--core-mm of the middle, the white's level the middle luma in two boxes left and right of the iris; a pixel is iris when its luma is under half-way between
the two. The width is the longest run of iris pixels along a row, over the rows within --rows-mm of the middle. The darkness is the mean luma (0 to 255,
Rec. 709 weights on the picture's own values) over the iris pixels within 0.8 of the half width from the middle, and 1 minus it over 255.
    python3 iris_read.py --frames his=his.front.png,film=film.front.png,rough=rough.front.png --eyes left=45.96,0.14 right=-46.2,0.42 --out read.json
"""
import argparse, json, os
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--frames', required=True); ap.add_argument('--eyes', nargs='+', required=True); ap.add_argument('--out', required=True)
ap.add_argument('--core-mm', type=float, default=3.0); ap.add_argument('--rows-mm', type=float, default=3.0); ap.add_argument('--white-mm', default='11,13,2'); ap.add_argument('--against', default='his')
a = ap.parse_args(); w0, w1, wh = [float(v) for v in a.white_mm.split(',')]
out = dict(tool='iris_read.py', how=__doc__.split('\n', 2)[2].strip().split('\n    python3')[0], frames={}, againstHis={})
for item in a.frames.split(','):
    name, path = item.split('='); rec = json.load(open(os.path.splitext(path)[0] + '.json')); cam = rec['camera']; W, H = cam['px']; fw, fh = cam['frameMm']; cx, cy = cam['centreMm']
    k = H / fh; im = np.asarray(Image.open(path).convert('RGB')).astype(float); lum = im @ np.array([0.2126, 0.7152, 0.0722])
    yy, xx = np.mgrid[0:H, 0:W]; X = (xx + 0.5 - W / 2) / k + cx; Y = (H / 2 - yy - 0.5) / k + cy
    row = dict(file=os.path.basename(path), pxAMm=round(k, 4), commit=rec.get('commitLabel'), drawnSha256=rec.get('drawnSha256'), eyes={})
    for e in a.eyes:
        en, v = e.split('='); ex, ey = [float(t) for t in v.split(',')]; rho = np.hypot(X - ex, Y - ey)
        iris = float(np.median(lum[rho < a.core_mm])); white = float(np.median(lum[(np.abs(X - ex) > w0) & (np.abs(X - ex) < w1) & (np.abs(Y - ey) < wh)])); mid = 0.5 * (iris + white)
        best = 0; best_y = None
        for r in np.unique(yy[(np.abs(Y - ey) < a.rows_mm)]):
            line = (lum[r] < mid) & (np.abs(X[r] - ex) < 16); run = 0
            for c in np.nonzero(np.abs(X[r] - ex) < 16)[0]:
                run = run + 1 if line[c] else 0
                if run > best: best = run; best_y = float(Y[r, 0])
        half = best / k / 2; core = (rho < 0.8 * half) & (lum < mid); mean = float(lum[core].mean()); rgb = [round(float(t), 1) for t in im[core].mean(0)]
        row['eyes'][en] = dict(irisLevelLuma=round(iris, 1), whiteLevelLuma=round(white, 1), halfWayLuma=round(mid, 1), widthPx=int(best), widthMm=round(best / k, 2), widestRowMmOverTheMiddle=None if best_y is None else round(best_y - ey, 2),
                               meanLuma255=round(mean, 1), darkness=round(1 - mean / 255, 4), meanColour255=rgb, pixelsRead=int(core.sum()))
    out['frames'][name] = row
ref = out['frames'][a.against]['eyes']
for name, row in out['frames'].items():
    if name == a.against: continue
    out['againstHis'][name] = {en: dict(widthOverHis=round(v['widthMm'] / ref[en]['widthMm'], 3), meanLumaOverHis=round(v['meanLuma255'] / ref[en]['meanLuma255'], 3), darknessOverHis=round(v['darkness'] / ref[en]['darkness'], 3),
                                        whiteLevelOverHis=round(v['whiteLevelLuma'] / ref[en]['whiteLevelLuma'], 3)) for en, v in row['eyes'].items()}
json.dump(out, open(a.out, 'w'), indent=1)
for name, row in out['frames'].items():
    for en, v in row['eyes'].items(): print('%-6s %-5s width %5.2f mm (%3d px)  mean luma %5.1f  colour %s  white %5.1f  %s' % (name, en, v['widthMm'], v['widthPx'], v['meanLuma255'], v['meanColour255'], v['whiteLevelLuma'], out['againstHis'].get(name, {}).get(en, '')))

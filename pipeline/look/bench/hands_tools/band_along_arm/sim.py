#!/usr/bin/env python3
"""The band's picks by sums, no draw (BARS.md): the standing rough still of frame 833 with the cloth's colour picture
changed for another, made from two draws that stand (the draw with the colour picture out, one flat colour, and the
catch of the cloth's faces on the screen, left_cuff/cuff_px.mjs): each px of the cloth = the flat draw's px, in linear
light, times the new picture's colour there over the flat colour. Read then with fold_way_b.py as the bars read a still.
The first row is the check: the chain's own picture put back this way, beside the standing still's read."""
import sys, os, json, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import fold_way_b
PR = '1380,1000,2000,1530|1590,1175,1680,1500|poly:1500,1192;1678,1138;1716,1192;1756,1294;1850,1372;1915,1525;1588,1525;1585,1440;1545,1330'
PL = '700,690,1380,1530|1250,800,1050,1200|poly:1168,808;1258,854;1186,1000;1045,1250;945,1250;945,1160;825,1145;1000,960'
FLAT = np.array([0.05958, 0.12107, 0.25150])
def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def srgb(l): l = np.clip(l, 0, 1); return 255.0 * np.where(l <= 0.0031308, l * 12.92, 1.055 * l ** (1 / 2.4) - 0.055)
_map = None
def uvmap():
    global _map
    if _map is not None: return _map
    d = json.load(open('/tmp/wp/leftcuff/rough_2720.json')); W, H = d['width'], d['height']
    zb = np.full((H, W), np.inf); col = np.zeros((H, W)); row = np.zeros((H, W)); has = np.zeros((H, W), bool)
    for side in ('left', 'right'):
        g = d['got'][side][0]; sx = (np.array(g['sx']) * .5 + .5) * W; sy = (1 - (np.array(g['sy']) * .5 + .5)) * H; sz = np.array(g['sz'])
        cu = np.array(g['us']) * 1280 - 736; rv = np.array(g['vs']) * 768 - 240; T = np.array(g['tris']).reshape(-1, 3)
        for t in T:
            x, y, z = sx[t], sy[t], sz[t]
            if (z >= 1).any(): continue
            den = (y[1] - y[2]) * (x[0] - x[2]) + (x[2] - x[1]) * (y[0] - y[2])
            if den >= 0: continue    # faces away (the screen's y runs down)
            x0, x1 = max(0, int(np.floor(x.min()))), min(W - 1, int(np.ceil(x.max()))); y0, y1 = max(0, int(np.floor(y.min()))), min(H - 1, int(np.ceil(y.max())))
            if x1 < x0 or y1 < y0: continue
            yy, xx = np.mgrid[y0:y1 + 1, x0:x1 + 1]; px = xx + 0.5; py = yy + 0.5
            a = ((y[1] - y[2]) * (px - x[2]) + (x[2] - x[1]) * (py - y[2])) / den; b = ((y[2] - y[0]) * (px - x[2]) + (x[0] - x[2]) * (py - y[2])) / den; c = 1 - a - b
            ins = (a >= 0) & (b >= 0) & (c >= 0); zz = a * z[0] + b * z[1] + c * z[2]; ok = ins & (zz < zb[y0:y1 + 1, x0:x1 + 1])
            if not ok.any(): continue
            for arr, val in ((zb, zz), (col, a * cu[t[0]] + b * cu[t[1]] + c * cu[t[2]]), (row, a * rv[t[0]] + b * rv[t[1]] + c * rv[t[2]])): arr[y0:y1 + 1, x0:x1 + 1][ok] = val[ok]
            has[y0:y1 + 1, x0:x1 + 1][ok] = True
    _map = (col, row, has); return _map
G = float(os.environ.get("SIM_G", "1.0"))   # the page's tone curve: the power that makes the chain's own picture, put back, read as the standing still
_flat = None
def sim(picture, out):
    """picture: 512 x 512 x 3, 8 bit sRGB (the denim's colour picture). Writes the still it would give; returns its path."""
    global _flat
    col, row, has = uvmap()
    if _flat is None: _flat = (lin(np.asarray(Image.open('/tmp/wp/band/rough3/colour_picture_out.png').convert('RGB')).astype(float)), np.asarray(Image.open('/tmp/wp/band/rough3/as_it_stands.png').convert('RGB')).astype(float))
    fl, base = _flat; P = lin(picture.astype(float)); n = P.shape[0]
    m = has & (col >= 0) & (col < n) & (row >= 0) & (row < n)
    c = col[m] - 0.5; r = row[m] - 0.5; c0 = np.floor(c).astype(int); r0 = np.floor(r).astype(int); fc = (c - c0)[:, None]; fr = (r - r0)[:, None]
    c1 = np.clip(c0 + 1, 0, n - 1); r1 = np.clip(r0 + 1, 0, n - 1); c0 = np.clip(c0, 0, n - 1); r0 = np.clip(r0, 0, n - 1)
    tex = (P[r0, c0] * (1 - fc) + P[r0, c1] * fc) * (1 - fr) + (P[r1, c0] * (1 - fc) + P[r1, c1] * fc) * fr
    o = base.copy(); o[m] = srgb(fl[m] * (tex / FLAT) ** G); Image.fromarray(np.clip(o + 0.5, 0, 255).astype(np.uint8)).save(out); return out
def reads(f):
    out = []
    for side, arg in (('right', PR), ('left', PL)):
        r = fold_way_b.read(f'{f}|{side}|{arg}'); out.append((side, r))
    return out
def line(name, f):
    return f'{name} | ' + ' | '.join('%s: %.1f, %.1f, %.2f, %.2f; band %.1f' % (s, r['way'], r['rms'], r['along'], r['narrow'], r['rmsband']) for s, r in reads(f))
if __name__ == '__main__':
    print('picture | each sleeve: way (deg off the axis), light and shade % rms, share along, narrow share; the band along the arm alone % rms')
    print(line('the standing still', '/tmp/wp/band/rough3/as_it_stands.png'))
    for arg in sys.argv[1:]:
        name, f = arg.split('='); print(line(name + ', by sums', sim(np.asarray(Image.open(f).convert('RGB')), f'/tmp/wp/band/sim/{name}.png')))

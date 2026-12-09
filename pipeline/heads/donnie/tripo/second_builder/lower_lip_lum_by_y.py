#!/usr/bin/env python3
"""lower_lip_lum_by_y.py: a PRINT, read-only (B4767): the lower lip's Lum row by row from its top to 10 px under its crease, on a
copy of the approved picture and on stills, by the rule of the second mouth's teethlip.py as he mailed it in words at 12:20 AM
MT, Dec 9 (his file is on a branch of his that is not pushed; this is my writing of his words, checked against the numbers
he printed for the copy). It changes nothing and judges nothing; no bar is set on it.

    python3 -B second_builder/lower_lip_lum_by_y.py --pic NAME=FILE.png,x0,y0,x1,y1 [--pic ..] [--rest NAME=FILE.png,x0,y0,x1,y1,LAUGHNAME ..]
        [--flat NAME=TRACE.json ..] [--says ".."] --out r.json

THE RULE (his words): Lum = 0.299 R + 0.587 G + 0.114 B on the 8-bit px of the cut x0,y0 to x1,y1 (x1, y1 outside). TEETH-COLOURED
px: hue 17 to 45 degrees, saturation (max - min) / max under 0.47, Lum 90 or over. UPPER TEETH: the largest 4-joined piece of
them that touches no edge of the cut and is under 0.3 of the cut's height. OPENING: the upper teeth and the dark px (Lum under
50) 8-joined to them; W its width, mid its middle column. LIP'S TOP: in each of the 7 middle columns, down from the opening's
lowest px in that column, the row under the first run of teeth-coloured px that begins within 0.35 W (the lower teeth); the
median of the 7. CREASE: the darkest row (sum of Lum over the 7 columns) in the 0.35 W rows under the lip's top; h = crease less
top. RULE 1, the deeper box: columns round(mid - W/10) to round(mid + W/10), rows round(top + 0.15 h) to round(top + 0.85 h).
RULE 2, the top band: the same columns, rows top + 2 to top + 2 + max(1, round(0.05 W)) - 1. Printed: both boxes' mean Lum and
band over box.
BY Y (B4767): for each row from the lip's top to 10 px under the crease the mean Lum over the deeper box's columns; the row is
said as px under the lip's top.
AT REST (--rest; MY rule, his has none: there are no teeth to find): the columns, W and mid are the laugh picture's named last.
Down the 7 middle columns' mean Lum from the cut's top to the laugh's lip's top: the longest run of rows under 50 is the mustache; the lip's top = the
darkest row from 3 px under that run's end to the laugh's lip's top, that is the shut line; the crease = the darkest row from
round(0.05 W) px under it through the 0.35 W rows under it. The copy has no picture at rest.
FLAT COLOUR (--flat): a trace of the same still by trace_box.py holds for each px the colour of the head's own picture there
(8-bit, as the file holds it, no light and no grade laid on it); the same rows and columns are read on those colours; px the
trace does not hold or that the head did not draw are counted out. THE LIGHT'S MOUTH BOX by the same trace: for each px the
mean of its triangle's three points at rest, in m, is laid in the light's own line (src/world/lights.ts of the page's tree,
Donnie's mouthBox 0, -0.084, 0.010 with radii 0.036, 0.012, 0.018): keep = 1 - smoothstep(0.75, 1.15, length((p - middle) /
radii)); 1 = the skin grade is held off the px, 0 = the grade is laid on in full; the row's mean keep is printed.
numpy and PIL.
"""
import argparse, colorsys, hashlib, json, os, subprocess
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--pic', action='append', default=[]); ap.add_argument('--rest', action='append', default=[]); ap.add_argument('--flat', action='append', default=[]); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def pieces(mask, eight):
    H, Wd = mask.shape; seen = np.zeros(mask.shape, bool); out = []; nb = [(1, 0), (-1, 0), (0, 1), (0, -1)] + ([(1, 1), (1, -1), (-1, 1), (-1, -1)] if eight else [])
    for y, x in zip(*np.nonzero(mask)):
        if seen[y, x]: continue
        s = [(y, x)]; seen[y, x] = True; g = []
        while s:
            p = s.pop(); g.append(p)
            for dy, dx in nb:
                q = (p[0] + dy, p[1] + dx)
                if 0 <= q[0] < H and 0 <= q[1] < Wd and mask[q] and not seen[q]: seen[q] = True; s.append(q)
        out.append(g)
    return out
def cut(f, box): return np.asarray(Image.open(f).convert('RGB').crop(box)).astype(float)
def lum(c): return 0.299 * c[..., 0] + 0.587 * c[..., 1] + 0.114 * c[..., 2]
def teeth_coloured(c):
    mx, mn = c.max(2), c.min(2); L = lum(c); sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0); hue = np.zeros(mx.shape)
    for (y, x), _ in np.ndenumerate(mx): hue[y, x] = colorsys.rgb_to_hsv(*(c[y, x] / 255.0))[0] * 360
    return (hue >= 17) & (hue <= 45) & (sat < 0.47) & (L >= 90)
def by_y(L, top, crease, c0, c1): return [[int(y - top), round(float(L[y, c0:c1 + 1].mean()), 1)] for y in range(top, min(crease + 10, L.shape[0] - 1) + 1)]
def boxes(L, top, crease, W, mid):
    h = crease - top; c0, c1 = int(round(mid - W / 10)), int(round(mid + W / 10)); r0, r1 = int(round(top + 0.15 * h)), int(round(top + 0.85 * h)); b0 = top + 2; b1 = b0 + max(1, int(round(0.05 * W))) - 1
    box = float(L[r0:r1 + 1, c0:c1 + 1].mean()); band = float(L[b0:b1 + 1, c0:c1 + 1].mean())
    return dict(lipsTopY=int(top), creaseY=int(crease), h=int(h), deeperBox=dict(x=[c0, c1], y=[r0, r1], lum=round(box, 1)), topBand=dict(x=[c0, c1], y=[b0, b1], lum=round(band, 1)), bandOverBox=round(band / box, 3), lumByYUnderTheLipsTop=by_y(L, top, crease, c0, c1)), (c0, c1)
done = {}
def laugh(name, f, box):
    c = cut(f, box); L = lum(c); H, Wd = L.shape; tc = teeth_coloured(c)
    cand = [g for g in pieces(tc, False) if min(p[0] for p in g) > 0 and max(p[0] for p in g) < H - 1 and min(p[1] for p in g) > 0 and max(p[1] for p in g) < Wd - 1 and (max(p[0] for p in g) - min(p[0] for p in g) + 1) < 0.3 * H]
    up = max(cand, key=len); um = np.zeros(L.shape, bool)
    for p in up: um[p] = True
    op = um.copy()
    for g in pieces(um | (L < 50), True):
        if any(um[p] for p in g):
            for p in g: op[p] = True
    xs = np.nonzero(op.any(0))[0]; x0, x1 = int(xs.min()), int(xs.max()); W = x1 - x0 + 1; mid = (x0 + x1) // 2; reach = int(round(0.35 * W)); tops = []; runs = []
    for x in range(mid - 3, mid + 4):
        col = np.nonzero(op[:, x])[0]; y = int(col.max()) if len(col) else int(np.nonzero(op.any(1))[0].max()); s = None
        for yy in range(y + 1, min(y + 1 + reach, H)):
            if tc[yy, x]: s = yy; break
        if s is None: continue
        e = s
        while e + 1 < H and tc[e + 1, x]: e += 1
        tops.append(e + 1); runs.append([s, e])
    top = int(np.median(tops)); rows = range(top + 1, min(top + reach, H - 1) + 1); crease = min(rows, key=lambda y: L[y, mid - 3:mid + 4].sum())
    r, cols = boxes(L, top, crease, W, mid)
    r.update(picture=dict(file=os.path.basename(f), sha256=sha(f), cut=list(box)), face='the laugh', openingX=[x0, x1], W=W, mid=mid, upperTeeth=dict(px=len(up), rows=[int(min(p[0] for p in up)), int(max(p[0] for p in up))], lum=round(float(L[um].mean()), 1)),
             lowerTeethRowsInTheMiddleColumn=runs[len(runs) // 2] if runs else None, columnsOfTheSevenThatFoundLowerTeeth=len(tops))
    done[name] = dict(r=r, box=box, cols=cols, W=W, mid=mid, top=top, teethTop=int(min(p[0] for p in up))); return r
def rest(name, f, box, of):
    q = done[of]; c = cut(f, box); L = lum(c); W, mid = q['W'], q['mid']; m7 = L[:, mid - 3:mid + 4].mean(1); runs = []; y = 0
    while y <= q['top']:
        if m7[y] < 50:
            e = y
            while e + 1 <= q['top'] and m7[e + 1] < 50: e += 1
            runs.append((e - y + 1, e)); y = e + 1
        else: y += 1
    must = max(runs)[1]; top = min(range(must + 3, q['top'] + 1), key=lambda y: m7[y]); lo = top + int(round(0.05 * W)); crease = min(range(lo, min(top + int(round(0.35 * W)), L.shape[0] - 1) + 1), key=lambda y: m7[y]); r, cols = boxes(L, top, crease, W, mid)
    r.update(picture=dict(file=os.path.basename(f), sha256=sha(f), cut=list(box)), face='at rest', columnsWAndMidAreThoseOf=of, W=W, mid=mid, mustachesLastDarkRow=int(must), lipsTopIs='the shut line by my rule', shutLinesLum=round(float(m7[top]), 1)); done[name] = dict(r=r, box=box, cols=cols, W=W, mid=mid, top=top); return r
out = []
for p in a.pic:
    name, v = p.split('=', 1); f, x0, y0, x1, y1 = v.split(','); r = dict(name=name, **laugh(name, f, (int(x0), int(y0), int(x1), int(y1)))); done[name]['r'] = r; out.append(r)
for p in a.rest:
    name, v = p.split('=', 1); f, x0, y0, x1, y1, of = v.split(','); r = dict(name=name, **rest(name, f, (int(x0), int(y0), int(x1), int(y1)), of)); done[name]['r'] = r; out.append(r)
for p in a.flat:
    name, tj = p.split('=', 1); q = done[name]; t = json.load(open(tj)); assert t['still']['sha256'] == q['r']['picture']['sha256'], 'the trace is not of that still'; bx = q['box']; col = {}; keep = {}
    for px in t['px']:
        r = px.get('drawnByThatRule') or {}
        if r.get('draw') != 'head' or r.get('coloursOfTheHeadsOwnPictureThere') is None: continue
        k = (px['at'][0] - bx[0], px['at'][1] - bx[1]); col[k] = r['coloursOfTheHeadsOwnPictureThere']; pm = np.mean(np.array(r['pointsAtRestMm'], float), 0) / 1000.0
        d = float(np.linalg.norm((pm - np.array([0.0, -0.084, 0.010])) / np.array([0.036, 0.012, 0.018]))); u = min(1.0, max(0.0, (d - 0.75) / 0.4)); keep[k] = 1.0 - u * u * (3 - 2 * u)
    c0, c1 = q['cols']; rows = []; miss = 0; R = q['r']
    def mean(y0, y1):
        ks = [(x, y) for y in range(y0, y1 + 1) for x in range(c0, c1 + 1) if (x, y) in col]; v = [0.299 * col[k][0] + 0.587 * col[k][1] + 0.114 * col[k][2] for k in ks]
        return (round(float(np.mean(v)), 1) if v else None), (round(float(np.mean([keep[k] for k in ks])), 2) if ks else None), (y1 - y0 + 1) * (c1 - c0 + 1) - len(v)
    for dy, _ in R['lumByYUnderTheLipsTop']:
        m, kp, k = mean(q['top'] + dy, q['top'] + dy); rows.append([dy, m, kp]); miss += k
    bx_, kb, _k1 = mean(*R['deeperBox']['y']); bd, kd, _k2 = mean(*R['topBand']['y'])
    R['flatColour'] = dict(trace=os.path.basename(tj), deeperBoxLum=bx_, topBandLum=bd, bandOverBox=round(bd / bx_, 3) if bx_ and bd else None, theLightsMouthKeep=dict(deeperBox=kb, topBand=kd),
                           byYUnderTheLipsTop_lum_mouthKeep=rows, pxOfTheRowsNotOnTheHeadOrNotTraced=miss)
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/lower_lip_lum_by_y.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, pictures=out,
               checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()]))), open(a.out, 'w'), indent=1, allow_nan=False)
for r in out: print(r['name'], 'W', r['W'], 'mid', r['mid'], 'top', r['lipsTopY'], 'crease', r['creaseY'], 'box', r['deeperBox'], 'band', r['topBand'], 'ratio', r['bandOverBox'], 'flat', (r.get('flatColour') or {}).get('bandOverBox'))

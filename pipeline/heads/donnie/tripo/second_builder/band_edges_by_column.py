#!/usr/bin/env python3
"""band_edges_by_column.py: the dark band between the upper lip and the upper teeth of a still, column by column, by the rule the
reader rq3 wrote for sheet m255 (its lines LAYOUT AND METHOD and (c)), so that a head's builder can count before a sheet what that
reader counted on one (numpy, PIL; no render, nothing judged).

    python3 -B band_edges_by_column.py STILL.png --box x0,y0,x1,y1 --seed x,y [--scale 0.8] [--out R.json]

Lum = 0.2126 R + 0.7152 G + 0.0722 B. Tooth px: G/R >= 0.72 and Lum >= 60. The mouth's corners: the first and last column of the
opening's dark (the px with Lum < 60 joined to --seed, a px of the dark between the tooth rows, inside --box); W their distance,
the middle half way. Per column: the upper tooth run = the topmost run of 4 or more tooth px (top, bottom, height h, T = mean Lum
without its two end px); lip peak = the brightest px that is no tooth px in the 14 px above the tooth top (Lp); min = the darkest
px from the lip peak down to 1 px below the tooth top; dip = 1 - min / (the lower of Lp and T). In the columns with dip >= 0.15:
upper edge where Lum crosses half way between min and Lp going up from min, lower edge where it crosses half way between min and T
going down from min, each read to a part of a px between two px. A step = a jump of 2 px or more between two neighbour columns
that both have a dip. Counted over the central half (middle - W/4 to middle + W/4) and over the central 0.76 W. Also: lit lip
rows (lip peak's run of px with Lum >= half way between min and Lp, upward until a px under that) over tooth rows h at the middle
7 columns, h over W, band px (Lum < 0.6 T) over h. The rule is rq3's as written; where its text leaves a choice the choice is
written in 'choices' and the count may differ from its own by that. --scale S: the still is made S times its size first
(PIL, LANCZOS), --box and --seed given in the still's own px and scaled with it: sheet m255 carried the 1600 x 900 stills' mouths at
0.8 of their size (W 127 px on the sheet, 159 px in the still, MEASURED), and a step of 2 px is a step of that picture's px."""
import argparse, json, sys
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('still'); ap.add_argument('--box', required=True); ap.add_argument('--seed', required=True); ap.add_argument('--out'); ap.add_argument('--scale', type=float, default=1.0)
a = ap.parse_args(); x0, y0, x1, y1 = (int(round(float(v) * a.scale)) for v in a.box.split(',')); sx, sy = (int(round(float(v) * a.scale)) for v in a.seed.split(','))
pic = Image.open(a.still).convert('RGB')
if a.scale != 1.0: pic = pic.resize((int(round(pic.size[0] * a.scale)), int(round(pic.size[1] * a.scale))), Image.LANCZOS)
im = np.asarray(pic).astype(float); L = 0.2126 * im[..., 0] + 0.7152 * im[..., 1] + 0.0722 * im[..., 2]
tooth = (im[..., 1] / np.maximum(im[..., 0], 1) >= 0.72) & (L >= 60); dark = L < 60
if not dark[sy, sx]: sys.exit('--seed is no dark px (Lum %.1f)' % L[sy, sx])
seen = np.zeros(L.shape, bool); st = [(sx, sy)]; seen[sy, sx] = True
while st:
    x, y = st.pop()
    for u, v in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
        if x0 <= u <= x1 and y0 <= v <= y1 and dark[v, u] and not seen[v, u]: seen[v, u] = True; st.append((u, v))
cols = np.nonzero(seen.any(0))[0]; cl, cr = int(cols[0]), int(cols[-1])
yl = float(np.nonzero(seen[:, cl])[0].mean()); yr = float(np.nonzero(seen[:, cr])[0].mean()); W = float(np.hypot(cr - cl, yr - yl)); mid = (cl + cr) / 2.0
def cross(x, ya, yb, level):
    # going from row ya toward yb (step +-1) the first place Lum crosses level, to a part of a px
    s = 1 if yb > ya else -1
    for y in range(ya, yb, s):
        p, q = L[y, x], L[y + s, x]
        if (p - level) * (q - level) <= 0 and p != q: return y + s * (level - p) / (q - p)
    return None
def column(x):
    t = tooth[y0:y1 + 1, x]; run = None; y = 0
    while y < len(t):
        if t[y]:
            e = y
            while e + 1 < len(t) and t[e + 1]: e += 1
            if e - y + 1 >= 4: run = (y + y0, e + y0); break
            y = e + 1
        else: y += 1
    if run is None: return None
    top, bot = run; h = bot - top + 1; T = float(L[top + 1:bot, x].mean()) if h > 2 else float(L[top:bot + 1, x].mean())
    ys = [y for y in range(max(y0, top - 14), top) if not tooth[y, x]]
    if not ys: return None
    yp = max(ys, key=lambda y: L[y, x]); Lp = float(L[yp, x]); ym = yp + int(np.argmin(L[yp:top + 2, x])); mn = float(L[ym, x]); dip = 1 - mn / min(Lp, T)
    r = {'x': x, 'toothTop': top, 'toothRows': h, 'T': round(T, 1), 'lipPeakRow': yp, 'Lp': round(Lp, 1), 'minRow': ym, 'min': round(mn, 1), 'dip': round(dip, 3),
         'bandPxOverToothRows': round(float((L[yp:top, x] < 0.6 * T).sum()) / h, 3)}
    lev = (mn + Lp) / 2; yt = yp
    while yt - 1 >= y0 and L[yt - 1, x] >= lev and not tooth[yt - 1, x]: yt -= 1
    yb = yp
    while yb + 1 < top and L[yb + 1, x] >= lev: yb += 1
    r['litLipRows'] = yb - yt + 1
    if dip >= 0.15:
        u = cross(x, ym, yp, (mn + Lp) / 2) if ym > yp else None; lo = cross(x, ym, min(bot, ym + 14), (mn + T) / 2)
        r['upperEdge'] = None if u is None else round(u, 2); r['lowerEdge'] = None if lo is None else round(lo, 2)
    return r
def over(lo, hi):
    c = [column(x) for x in range(int(round(lo)), int(round(hi)) + 1)]; d = [k for k in c if k and k['dip'] >= 0.15]
    def steps(key):
        n = 0; at = []
        for p, q in zip(c, c[1:]):
            if p and q and p.get(key) is not None and q.get(key) is not None and abs(p[key] - q[key]) >= 2: n += 1; at.append([q['x'], round(q[key] - p[key], 2)])
        return n, at
    us, ua = steps('upperEdge'); ls, la = steps('lowerEdge'); hh = [k['lowerEdge'] - k['upperEdge'] for k in d if k.get('lowerEdge') is not None and k.get('upperEdge') is not None]
    return {'columns': [int(round(lo)), int(round(hi))], 'columnsRead': len(c), 'columnsWithDip': len(d), 'meanDip': round(float(np.mean([k['dip'] for k in c if k])), 3) if any(c) else None,
            'halfDepthHeightPx': None if not hh else [round(float(np.mean(hh)), 2), round(float(np.std(hh)), 2)], 'upperEdgeSteps': us, 'upperEdgeStepsAt': ua, 'lowerEdgeSteps': ls, 'lowerEdgeStepsAt': la}, c
half, c = over(mid - W / 4, mid + W / 4); wide, _ = over(mid - 0.38 * W, mid + 0.38 * W)
m7 = [column(x) for x in range(int(round(mid)) - 3, int(round(mid)) + 4)]; m7 = [k for k in m7 if k]
out = {'tool': 'pipeline/heads/donnie/tripo/second_builder/band_edges_by_column.py', 'still': a.still, 'stillSha256': __import__('hashlib').sha256(open(a.still, 'rb').read()).hexdigest(), 'scale': a.scale, 'pxRead': list(pic.size), 'box': [x0, y0, x1, y1], 'seed': [sx, sy],
       'choices': 'corners = first and last column of the dark joined to the seed; the upper edge sought from min up to the lip peak, the lower from min down at most 14 px and not past the tooth run; a step counted only between two neighbour columns that both carry that edge',
       'corners': [[cl, round(yl, 1)], [cr, round(yr, 1)]], 'W': round(W, 1), 'middle': mid, 'centralHalf': half, 'central076W': wide,
       'middle7': {'toothRows': round(float(np.mean([k['toothRows'] for k in m7])), 2), 'litLipRows': round(float(np.mean([k['litLipRows'] for k in m7])), 2),
                   'litLipOverToothRows': round(float(np.mean([k['litLipRows'] for k in m7]) / np.mean([k['toothRows'] for k in m7])), 3),
                   'toothRowsOverW': round(float(np.mean([k['toothRows'] for k in m7]) / W), 3), 'toothTop': round(float(np.mean([k['toothTop'] for k in m7])), 2),
                   'bandPxOverToothRows': round(float(np.mean([k['bandPxOverToothRows'] for k in m7])), 3)},
       'columnsOfTheCentralHalf': [k for k in c if k]}
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps({k: out[k] for k in ('corners', 'W', 'middle', 'middle7')})); print(json.dumps(half)); print(json.dumps(wide))

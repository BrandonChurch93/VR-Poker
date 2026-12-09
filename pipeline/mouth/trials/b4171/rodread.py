#!/usr/bin/env python3
"""rodread.py <out.json|-> [--pair <dir of sal-head.{film,rough}.glb>] <name>=<still>:<view> ...: B4171 (3), the builder's own count on reader x2's rules (x2_m297.txt, 'HOW MEASURED') of two things on
Sal's laugh's stills: how far the lower strip's right end stands short of the cigar, and the largest step of the strip's top line. view = seat6 (the close
cell of the sheets: still crop 390,475 +600x270), seat (crop 490,508 +300x135 shown at twice its size, LANCZOS) or R (the copy's cell: a /tmp copy of F1's
sheet, crop 1630,470,1900,600 shown 561x270; never the approved file itself).
S = (max - min) / max; Lum = 0.2126 R + 0.7152 G + 0.0722 B. Masks, x2's: strip S < 0.40 and Lum > 60, pieces of 3 px or more (R: S < 0.34, Lum > 110);
upper row S < 0.47 and Lum > 60, the largest piece (R: S < 0.44, Lum > 60, pieces of 30 px or more); cigar G/R >= 0.22, R >= 6, Lum < 70, S > 0.78, the
largest piece (R: G/R >= 0.28, R >= 40, Lum < 110, S > 0.5). Boxes: upper row x125-430 (seat x75-380), y40-128 (R x205-512, y66-112); strip from x180
(seat x130; R x280) to the meeting point, y122-198 (R y140-185).
THE MEETING POINT (x2 placed his by eye at 3x; this is a rule): the leftmost column of the cigar in which a px of Lum 100 or more (the lit lip) lies within
8 px under the cigar's lowest px, the same holding in 6 of the next 8 columns. It falls 4 to 11 px LEFT of x2's own points in all five cells he names
(the copy's included), so a gap by this count is smaller than his by about 0.03 of the upper row's width.
Printed and written: gap = meeting x - the strip's last column (0 if the strip passes it), over the upper row's width; the strip's heights in its last 20
columns; the tall part (first to last column at 0.4 or more of the greatest height); the largest step = the greatest change of the top line's y between two
columns 12 or fewer apart, both inside the tall part and both 20 columns or more left of the meeting point (the thinning beside the cigar is not a step;
on a strip that reaches the cigar this is the tall part with its last 20 columns left out, B4188; on a strip that stops short every column of the tall
part counts, so a fall at its end is a step), over the greatest height; and x2's own figure beside it (the same over the whole strip)."""
import sys, json, hashlib, numpy as np
from PIL import Image
from scipy import ndimage
def cell(p, v):
    im = Image.open(p).convert('RGB')
    if v == 'R': return np.asarray(im.crop((1630, 470, 1900, 600)).resize((561, 270), Image.LANCZOS)).astype(float)
    if v == 'seat6': return np.asarray(im.crop((390, 475, 990, 745))).astype(float)
    return np.asarray(im.crop((490, 508, 790, 643)).resize((600, 270), Image.LANCZOS)).astype(float)
def pieces(m, least):
    lab, n = ndimage.label(m, structure=np.ones((3, 3))); out = np.zeros_like(m); sizes = []
    for i in range(1, n + 1):
        k = lab == i
        if k.sum() >= least: out |= k; sizes.append(int(k.sum()))
    return out, sizes, lab
def largest(m):
    lab, n = ndimage.label(m, structure=np.ones((3, 3)))
    if not n: return m
    return lab == 1 + int(np.argmax(ndimage.sum(m, lab, range(1, n + 1))))
def boxed(m, x0, x1, y0, y1):
    o = np.zeros_like(m); o[y0:y1 + 1, x0:x1 + 1] = m[y0:y1 + 1, x0:x1 + 1]; return o
def read(p, v):
    a = cell(p, v); R, G, B = a[..., 0], a[..., 1], a[..., 2]; mx = a.max(-1); S = np.where(mx > 0, (mx - a.min(-1)) / np.maximum(mx, 1), 0); L = 0.2126 * R + 0.7152 * G + 0.0722 * B
    isR = v == 'R'; ux = (205, 512) if isR else ((125, 430) if v == 'seat6' else (75, 380)); uy = (66, 112) if isR else (40, 128)
    up = pieces(boxed((S < 0.44) & (L > 60), *ux, *uy), 30)[0] if isR else largest(boxed((S < 0.47) & (L > 60), *ux, *uy))
    rod = largest((G / np.maximum(R, 1) >= 0.28) & (R >= 40) & (L < 110) & (S > 0.5)) if isR else largest((G / np.maximum(R, 1) >= 0.22) & (R >= 6) & (L < 70) & (S > 0.78))
    cols = np.nonzero(rod.any(0))[0]; under = {}
    for x in cols:
        yb = np.nonzero(rod[:, x])[0].max(); under[x] = bool((L[yb + 1:yb + 9, x] >= 100).any())
    meet = next((int(x) for x in cols if under[x] and sum(under.get(x + i, False) for i in range(1, 9)) >= 6), None)
    meety = int(np.nonzero(rod[:, meet])[0].max()) if meet is not None else None
    sx0 = 280 if isR else (180 if v == 'seat6' else 130); sy = (140, 185) if isR else (122, 198)
    st, sizes, _ = pieces(boxed((S < 0.34) & (L > 110) if isR else (S < 0.40) & (L > 60), sx0, meet if meet is not None else a.shape[1] - 1, *sy), 3)
    uxs = np.nonzero(up.any(0))[0]; uw = int(uxs.max() - uxs.min() + 1); out = {'still': p, 'stillSha256': hashlib.sha256(open(p, 'rb').read()).hexdigest(), 'view': v, 'upperRow': {'x': [int(uxs.min()), int(uxs.max())], 'width': uw, 'px': int(up.sum())}, 'cigarMeetsLip': [meet, meety]}
    if not st.any(): out['strip'] = None; return out
    h = st.sum(0); xs = np.nonzero(h)[0]; top = {int(x): int(np.nonzero(st[:, x])[0].min()) for x in xs}; g = int(h.max()); x1 = int(xs.max())
    tall = [int(x) for x in xs if h[x] >= 0.4 * g]; t0, t1 = tall[0], tall[-1]
    def step(lo, hi):
        best = (0, None)
        for x in xs:
            if x < lo or x > hi: continue
            for k in range(1, 13):
                if x + k in top and x + k <= hi and abs(top[x + k] - top[x]) > best[0]: best = (abs(top[x + k] - top[x]), [int(x), int(x + k), top[int(x)], top[int(x + k)]])
        return best
    s_in = step(t0, min(t1, (meet if meet is not None else t1) - 20)); s_all = step(int(xs.min()), x1); last = [int(h[x]) for x in range(x1 - 19, x1 + 1)]
    gap = max(0, meet - x1) if meet is not None else None
    out['strip'] = {'px': int(st.sum()), 'x': [int(xs.min()), x1], 'endY': int(np.nonzero(st[:, x1])[0].max()), 'greatestHeight': g, 'tallPart': [t0, t1], 'last20': last,
                    'gapPx': gap, 'gapOverUpperRowWidth': round(gap / uw, 4) if gap is not None else None,
                    'stepPx': s_in[0], 'stepAt': s_in[1], 'stepOverHeight': round(s_in[0] / g, 3), 'stepWholeStripPx': s_all[0], 'stepWholeStripAt': s_all[1], 'stepWholeStripOverHeight': round(s_all[0] / g, 3)}
    return out
if __name__ == '__main__':
    rec = {}; args = sys.argv[2:]
    if args and args[0] == '--pair':   # the sha256 of the pair the stills were drawn from, so a row can tell whether the record speaks of the pair that stands
        rec['pair'] = {t: hashlib.sha256(open(f'{args[1]}/sal-head.{t}.glb', 'rb').read()).hexdigest() for t in ('film', 'rough')}; args = args[2:]
    for arg in args:
        name, rest = arg.split('=', 1); p, v = rest.rsplit(':', 1); r = read(p, v); rec[name] = r; s = r['strip']
        print(f"{name}: upper row x{r['upperRow']['x'][0]}-{r['upperRow']['x'][1]} ({r['upperRow']['width']} px); the cigar meets the lip at {tuple(r['cigarMeetsLip'])}" + ("; NO strip" if not s else
              f"; strip x{s['x'][0]}-{s['x'][1]}, {s['px']} px, greatest {s['greatestHeight']}, tall part x{s['tallPart'][0]}-{s['tallPart'][1]}\n   right end {s['gapPx']} px short = {s['gapOverUpperRowWidth']:.3f} of the upper row's width; last 20 columns {s['last20']}\n   largest step inside the tall part, 20 columns or more left of the cigar, {s['stepPx']} px {s['stepAt']} = {s['stepOverHeight']:.2f} of the height; over the whole strip (x2's) {s['stepWholeStripPx']} px {s['stepWholeStripAt']} = {s['stepWholeStripOverHeight']:.2f}"))
    if sys.argv[1] != '-': json.dump(rec, open(sys.argv[1], 'w'), indent=1)

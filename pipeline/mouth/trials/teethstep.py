#!/usr/bin/env python3
"""teethstep.py <stills dir> <tier> <view> <face> [--mid x] [--tooth px]: B2347 (4)'s row: the step of the outer lower teeth
over the front row, in px of the drawn picture. On the part mask (builtmouth.py's palette, the same view of the same file
as the plain still) each column's top of the lower row is its topmost px of the row's colour, and its height the count of
the row's px. The front row is the four middle teeth: the columns 2 x `tooth` px each side of the piece's middle line
`mid` (teethrow.py's numbers: mid 539 front and 539.5 seat on 9b9243fd7, a tooth 30 px wide from the front at 13.3
degrees and 15 at the seat at 26.3). The front row's line is the median top of those columns; one front tooth's height is
the median height of those columns. The outer teeth are the row's columns outside them, each side read apart. A side's
step is the front row's line less the third highest top among its columns (three columns, so one mixed edge px is not a
tooth); printed too: the side's tallest column, where the step stands, and how many columns stand over the bar. The row
holds when on both sides the step is no more than one front tooth's height (B2347 (4): "the tops within one front
tooth's height of the front row's line", used where F1's copy shows no outer lower tooth). Read once with the tongue in
(<face>mask.png: what a reader sees) and, where it is there, with the tongue's triangles left out (<face>notongue.png)."""
import sys, os, numpy as np
from PIL import Image
a = sys.argv[1:]; opt = {}
for k in ('--mid', '--tooth'):
    if k in a: i = a.index(k); opt[k] = float(a[i + 1]); a = a[:i] + a[i + 2:]
d, t, v, f = a[:4]; mid = int(round(opt.get('--mid', {'front': 539.0, 'seat': 539.5}[v]))); w = int(opt.get('--tooth', {'front': 30, 'seat': 15}[v]))
def read(tag):
    p = f"{d}/sal_{t}_{v}_{f}{tag}.png"
    if not os.path.exists(p): return None
    m = np.array(Image.open(p).convert('RGB')).astype(float)
    L = np.linalg.norm(m - np.array((150, 218, 84), float), axis=2) < 14
    cols = np.nonzero(L.sum(0) >= 2)[0]
    if not len(cols): return f"no px of the lower row"
    top = {int(x): int(np.nonzero(L[:, x])[0].min()) for x in cols}; h = {int(x): int(L[:, x].sum()) for x in cols}
    fr = [x for x in top if mid - 2 * w <= x < mid + 2 * w]
    if len(fr) < w: return f"front row shows in {len(fr)} columns only: no reading"
    line = float(np.median([top[x] for x in fr])); th = float(np.median([h[x] for x in fr])); out = []; ok = True
    for nm, xs in (('picture-left', [x for x in top if x < mid - 2 * w]), ('picture-right', [x for x in top if x >= mid + 2 * w])):
        if len(xs) < 3: out.append(f"{nm}: {len(xs)} columns, no reading"); continue
        srt = sorted(xs, key=lambda x: top[x]); x3 = srt[2]; step = line - top[x3]; over = sum(1 for x in xs if line - top[x] > th); tall = max(h[x] for x in xs)
        ok &= step <= th; out.append(f"{nm} (x {min(xs)}..{max(xs)}): step {step:.0f} px at x {x3}, tallest column {tall} px, {over} of {len(xs)} columns over the bar")
    return f"front row's line y {line:.0f}, a front tooth {th:.0f} px; " + "; ".join(out) + f": {'MET' if ok else 'NOT MET'} (bar: step no more than {th:.0f} px)"
for tag, nm in (('mask', 'with the tongue'), ('notongue', 'with no tongue')):
    r = read(tag)
    if r: print(f"TEETHSTEP {t} {v} {f} {nm}: {r}")

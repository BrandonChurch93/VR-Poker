#!/usr/bin/env python3
"""Reads lights_one.mjs's draws: on each sleeve's body (the outlines of outlines.json), the mean luma that light alone gives
(8-bit, of the picture as drawn), the folds' read as the bars make it, and the band along the arm alone (fold_way_b.py)."""
import sys, os, json, numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import fold_way_b
D = sys.argv[1]
PR = '1380,1000,2000,1530|1590,1175,1680,1500|poly:1500,1192;1678,1138;1716,1192;1756,1294;1850,1372;1915,1525;1588,1525;1585,1440;1545,1330'
PL = '700,690,1380,1530|1250,800,1050,1200|poly:1168,808;1258,854;1186,1000;1045,1250;945,1250;945,1160;825,1145;1000,960'
def luma(f, arg):
    p = np.asarray(Image.open(f).convert('RGB')).astype(float); pts = [tuple(float(v) for v in q.split(',')) for q in arg.split('poly:')[1].split(';')]
    im = Image.new('L', (p.shape[1], p.shape[0]), 0); ImageDraw.Draw(im).polygon(pts, fill=1); m = np.asarray(im).astype(bool)
    l = 0.2126 * p[..., 0] + 0.7152 * p[..., 1] + 0.0722 * p[..., 2]; return float(l[m].mean())
rest = sorted(f[:-4] for f in os.listdir(D) if f.endswith('.png') and f[:-4] not in ('as_it_stands', 'hook_set_nothing_changed', 'after_all_back')); names = ['as_it_stands'] + [n for n in ('hook_set_nothing_changed',) if os.path.exists(os.path.join(D, n + '.png'))] + rest + ['after_all_back']
for side, arg in (('right', PR), ('left', PL)):
    print(f'THE {side.upper()} SLEEVE (light | mean luma on the body | as the bars read it: way, % rms, share along | the band along the arm alone, % rms | its shape across the arm: lowest and highest %)')
    for n in names:
        f = os.path.join(D, n + '.png'); lu = luma(f, arg)
        if lu < 3.0: print(f'  {n} | {lu:.1f} | too dark to read (under 3 levels of 255)'); continue
        r = fold_way_b.read(f'{f}|{n}|{arg}')
        print(f"  {n} | {lu:.1f} | {r['way']:.1f}, {r['rms']:.1f}, {r['along']:.2f} | {r['rmsband']:.1f} | {100*min(r['prof']):.1f}, {100*max(r['prof']):.1f}")

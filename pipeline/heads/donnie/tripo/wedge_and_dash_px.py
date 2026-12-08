#!/usr/bin/env python3
"""wedge_and_dash_px.py: a READER (B2711 (2)): two named places of the rest still at 26.3 beside the hair's front edge before the ear,
on a head file and on Brandon's file drawn the same way (from_the_hairs_builder/game_three_views.mjs, --his HIS --hisShader, cam x3,
1920x1080, as the page lights and paints them), on each drawer:

    python3 wedge_and_dash_px.py --draws "ss:LITDIR;gl:LITDIR" [--name file] [--tier rough] [--wedge-box 1204,746,1214,762]
            [--dash-box 1229,772,1247,775] [--dark-under 60] [--bar-box 1219,772,1228,774] [--bright-over 165] --out r.json

THE WEDGE: the mean lum (0.2126 r + 0.7152 g + 0.0722 b) of every px of --wedge-box (both ends in) on the head's still and on his, and
the head's over his. THE DASH: the px of --dash-box with lum under --dark-under on the head's still and on his, with their places.
THE BRIGHT BAR (B2807: both readers of r71 named a bright bar beside the dash under the foot of the trial rm3, where his file's foot has
one thin pale rim): the px of --bar-box with lum over --bright-over on the head's still and on his, with their places.
The boxes are places of the picture, the same on both stills; the reader does not ask what is drawn there (skin or hair).
It judges nothing. What it cannot say: why a px is dark, or how the place looks."""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(); ap.add_argument('--draws', required=True); ap.add_argument('--name', default='file'); ap.add_argument('--tier', default='rough'); ap.add_argument('--wedge-box', default='1204,746,1214,762')
ap.add_argument('--dash-box', default='1229,772,1247,775'); ap.add_argument('--dark-under', type=float, default=60.0); ap.add_argument('--bar-box', default='1219,772,1228,774'); ap.add_argument('--bright-over', type=float, default=165.0); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest(); W = np.array([0.2126, 0.7152, 0.0722]); git = lambda *c: subprocess.check_output(('git',) + c, cwd=HERE).decode().strip(); r2 = lambda v: round(float(v), 2)
wb = [int(v) for v in a.wedge_box.split(',')]; db = [int(v) for v in a.dash_box.split(',')]; bb = [int(v) for v in a.bar_box.split(',')]
doc = dict(tool='pipeline/heads/donnie/tripo/wedge_and_dash_px.py', checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').splitlines() if l.strip()])),
           still='NAME.%s.x3.rest.rest.png: rest, 26.3 handed to the camera, 1920x1080' % a.tier, wedgeBox_x0_y0_x1_y1=wb, dashBox_x0_y0_x1_y1=db, darkUnderLum=a.dark_under, barBox_x0_y0_x1_y1=bb, brightOverLum=a.bright_over, drawers={})
for part in a.draws.split(';'):
    dr, D = part.split(':'); o = {}
    for n in ('his', a.name):
        f = os.path.join(D, '%s.%s.x3.rest.rest.png' % (n, a.tier)); rec = json.load(open(f + '.record.json')); L = np.asarray(Image.open(f).convert('RGB')).astype(np.float64) @ W
        w = L[wb[1]:wb[3] + 1, wb[0]:wb[2] + 1]; d = L[db[1]:db[3] + 1, db[0]:db[2] + 1]; yy, xx = np.nonzero(d < a.dark_under); b = L[bb[1]:bb[3] + 1, bb[0]:bb[2] + 1]; by, bx = np.nonzero(b > a.bright_over)
        o[n] = dict(headSha256=rec['head']['sha256'], drawer=rec['drawer'], pagesCommit=rec['checkout']['commit'], pagesFilesThatDifferFromTheCommit=rec['checkout']['filesThatDifferFromTheCommit'], stillSha256=sha(f),
                    wedge=dict(px=int(w.size), lum_mean=r2(w.mean()), lum_least=r2(w.min())), dash=dict(darkPx=int(len(yy)), leastLum=r2(d.min()), at_x_y=[[int(x) + db[0], int(y) + db[1]] for y, x in zip(yy, xx)]),
                    bar=dict(px=int(b.size), brightPx=int(len(by)), mostLum=r2(b.max()), lum_mean=r2(b.mean()), at_x_y=[[int(x) + bb[0], int(y) + bb[1]] for y, x in zip(by, bx)]))
    assert o['his']['drawer'] == o[a.name]['drawer']
    doc['drawers'][dr] = dict(drawer=o['his']['drawer'], his=o['his'], head=o[a.name], wedgeLum_headOverHis=round(o[a.name]['wedge']['lum_mean'] / o['his']['wedge']['lum_mean'], 4), dashDarkPx_headLessHis=o[a.name]['dash']['darkPx'] - o['his']['dash']['darkPx'], barBrightPx_headLessHis=o[a.name]['bar']['brightPx'] - o['his']['bar']['brightPx'])
    print(dr, o[a.name]['headSha256'][:8], 'wedge', o[a.name]['wedge']['lum_mean'], 'his', o['his']['wedge']['lum_mean'], 'over his', doc['drawers'][dr]['wedgeLum_headOverHis'], '| dash dark px', o[a.name]['dash']['darkPx'], 'his', o['his']['dash']['darkPx'], '| bar bright px', o[a.name]['bar']['brightPx'], 'his', o['his']['bar']['brightPx'])
json.dump(doc, open(a.out, 'w'), indent=1)

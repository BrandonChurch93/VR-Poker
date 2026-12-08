#!/usr/bin/env python3
"""disc_over_the_opening_print.py: a print (B3322 (1)). It holds no bar and judges nothing.

From eye_dark_over_the_opening_at_the_laugh.json (written by dark_over_the_opening_row.py with dark_over_the_opening.py, the reader):
for each eye of the copy of F3 and of each tier's laugh still on both drawers, the dark disc's width (the widest row of dark px of the
opening) and height (the tallest column of them) in px, the opening's width and height (its tallest column) in px, and the two
ratios, width over width and height over height. One px of the stills (26.3 handed to setCamera, 1600x900, from the seat) is held
by the rows as one px of the copy; the px are printed beside the ratios so that both can be read.
With --whole NAME=STILL.png (parts_still.mjs with --balls-at-rest --lids-at-rest: the whole disc in view) the same reader is run on
that still in the taller box of eye_parts_print.py, and the disc's width and height there are printed as the disc's own size.

    python3 -B disc_over_the_opening_print.py [--whole rough=S.png --whole film=S.png] [--out disc_over_the_opening_at_the_laugh.json]
"""
import argparse, hashlib, json, os, subprocess, sys, tempfile
ap = argparse.ArgumentParser(); ap.add_argument('--whole', action='append', default=[]); ap.add_argument('--out'); a = ap.parse_args()
H = os.path.dirname(os.path.abspath(__file__)); d = json.load(open(os.path.join(H, 'eye_dark_over_the_opening_at_the_laugh.json'))); TALL = 'left=696,366,768,420;right=830,366,920,420'
def eye(v): return dict(discWidthPx=v['darksWidestRowPx'], discHeightPx=v['darksTallestColumnPx'], openingWidthPx=v['openingsWidthPx'], openingHeightPx=v['openingsTallestColumnPx'],
    discWidthOverOpeningWidth=round(v['darksWidestRowPx'] / v['openingsWidthPx'], 3), discHeightOverOpeningHeight=round(v['darksTallestColumnPx'] / v['openingsTallestColumnPx'], 3))
c = d['copyOfF3']; c = c.get('eyes', c); out = dict(tool='pipeline/heads/donnie/tripo/disc_over_the_opening_print.py', from_='eye_dark_over_the_opening_at_the_laugh.json',
    what="B3322 (1): the dark disc's width and height over the opening's width and height at the laugh, left and right the picture's. Nothing here is a row.", copyOfF3={s: eye(c[s]) for s in ('left', 'right')}, tiers={})
for t, v in d['tiers'].items(): out['tiers'][t] = dict(headSha256=v['headSha256'], **{dr: {s: eye(v[dr]['eyes'][s]) for s in ('left', 'right')} for dr in ('gl', 'ss')})
for w in a.whole:
    t, p = w.split('=', 1); rec = json.load(open(p + '.record.json')); assert rec['head']['sha256'] == d['tiers'][t]['headSha256'] and rec['partsTakenOut'] == dict(ballsAtRest=True, lidsAtRest=True) and rec['checkout']['filesThatDifferFromTheCommit'] == 0, w
    f = tempfile.mktemp(suffix='.json'); subprocess.run([sys.executable, '-B', os.path.join(H, 'dark_over_the_opening.py'), '--picture', p, '--boxes', TALL, '--out', f], check=True, capture_output=True); r = json.load(open(f))['eyes']; os.remove(f)
    out['tiers'][t]['wholeDiscAimOffLidsAtRest'] = dict(pngSha256=hashlib.sha256(open(p, 'rb').read()).hexdigest(), drawer=rec['drawerAsked'], **{s: eye(r[s]) for s in ('left', 'right')})
json.dump(out, open(a.out or os.path.join(H, 'disc_over_the_opening_at_the_laugh.json'), 'w'), indent=1)
f = lambda e: ' / '.join('disc %dx%d opening %dx%d  w %.3f h %.3f' % (e[s]['discWidthPx'], e[s]['discHeightPx'], e[s]['openingWidthPx'], e[s]['openingHeightPx'], e[s]['discWidthOverOpeningWidth'], e[s]['discHeightOverOpeningHeight']) for s in ('left', 'right'))
print('copy      ', f(out['copyOfF3']))
for t, v in out['tiers'].items():
    for k in ('gl', 'ss', 'wholeDiscAimOffLidsAtRest'):
        if k in v: print('%-5s %-4s' % (t, k[:5]), f(v[k]))

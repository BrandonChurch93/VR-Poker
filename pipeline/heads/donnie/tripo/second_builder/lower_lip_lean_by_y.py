#!/usr/bin/env python3
"""lower_lip_lean_by_y.py: a PRINT, read-only (behind B4767's print): how the lower lip's triangles lean, row by row, in the
rows and columns lower_lip_lum_by_y.py read. It changes nothing and judges nothing; no bar is set on it.

    python3 -B second_builder/lower_lip_lean_by_y.py --lum LUM.json --trace NAME=TRACE.json [--trace ..] [--says ".."] --out r.json

LUM.json is lower_lip_lum_by_y.py's print; NAME is a picture's name in it; TRACE.json is trace_box.py's trace of that same still
(checked by the still's sha256). For each row from the lip's top to 10 px under the crease, over the deeper box's columns and
the px the head drew: the mean of the trace's leansUpDeg (how far the px's triangle, as the face's shapes laid it, leans up
from facing level; under 0 it leans down) and of its facesTheCamera (1 = square on). These are the TRIANGLES' leans: the
skin's normal map is not in them. Printed too: the mean lean over the top band's rows and over the deeper box's rows.
"""
import argparse, hashlib, json, os, subprocess
ap = argparse.ArgumentParser(); ap.add_argument('--lum', required=True); ap.add_argument('--trace', action='append', default=[]); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); L = {r['name']: r for r in json.load(open(a.lum))['pictures']}; out = []
mean = lambda v: round(sum(v) / len(v), 1) if v else None
for p in a.trace:
    name, tj = p.split('=', 1); R = L[name]; t = json.load(open(tj)); assert t['still']['sha256'] == R['picture']['sha256'], 'the trace is not of that still'
    x0, y0 = R['picture']['cut'][:2]; c0, c1 = R['deeperBox']['x']; top = R['lipsTopY']; rows = {}
    for px in t['px']:
        r = px.get('drawnByThatRule') or {}; x, y = px['at'][0] - x0, px['at'][1] - y0
        if r.get('draw') == 'head' and c0 <= x <= c1: rows.setdefault(y, []).append((r['leansUpDeg'], r['facesTheCamera']))
    by = [[dy, mean([v[0] for v in rows.get(top + dy, [])]), (lambda m: None if m is None else round(m, 2))((lambda v: sum(v) / len(v) if v else None)([v[1] for v in rows.get(top + dy, [])])), len(rows.get(top + dy, []))] for dy, _ in R['lumByYUnderTheLipsTop']]
    span = lambda y0_, y1_: mean([v[0] for y in range(y0_, y1_ + 1) for v in rows.get(y, [])])
    out.append(dict(name=name, face=R['face'], trace=os.path.basename(tj), stillSha256=R['picture']['sha256'], lipsTopY=top, creaseY=R['creaseY'], columns=[c0, c1], lumBandOverBox=R['bandOverBox'],
                    meanLeanUpDeg=dict(topBand=span(*R['topBand']['y']), deeperBox=span(*R['deeperBox']['y'])), byYUnderTheLipsTop_leanUpDeg_facesTheCamera_px=by))
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/lower_lip_lean_by_y.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, lum=dict(file=os.path.basename(a.lum), sha256=sha(a.lum)), pictures=out,
               checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()]))), open(a.out, 'w'), indent=1, allow_nan=False)
for r in out: print(r['name'], 'lum band/box', r['lumBandOverBox'], 'lean up deg: band', r['meanLeanUpDeg']['topBand'], 'box', r['meanLeanUpDeg']['deeperBox'], '|', ' '.join('%d:%s' % (b[0], b[1]) for b in r['byYUnderTheLipsTop_leanUpDeg_facesTheCamera_px'][::3]))

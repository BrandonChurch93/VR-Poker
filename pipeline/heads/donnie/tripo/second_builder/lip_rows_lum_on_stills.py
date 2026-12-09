#!/usr/bin/env python3
"""lip_rows_lum_on_stills.py: a PRINT, read-only (behind B4789 (3)): the lower lip's Lum row by row on several stills of ONE
face, head and camera, over the SAME rows and columns: those lower_lip_lum_by_y.py found on the lit still. For stills in which
the lights were changed (ring_still_lights_changed.mjs), where the teeth-coloured px may not be found again. It changes nothing.

    python3 -B second_builder/lip_rows_lum_on_stills.py --lum LUM.json --name NAME --still K=FILE.png [--still ..] [--trace TRACE.json]
        [--says ".."] --out r.json

NAME is a picture's name in LUM.json; its cut, lip's top, crease, columns, top band rows and deeper box rows are taken as they
stand there. For each still K: the mean Lum (0.299, 0.587, 0.114) of each row from the lip's top to 10 px under the crease over
the deeper box's columns, the top band's and the deeper box's mean Lum and band over box. With --trace (trace_box.py's of the
lit still): beside each row the mean rest height y in mm of the skin the head drew there (the mean of each px's triangle's
three points at rest). No bar is in this tool. numpy and PIL.
"""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--lum', required=True); ap.add_argument('--name', required=True); ap.add_argument('--still', action='append', required=True); ap.add_argument('--trace', default=''); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); R = [r for r in json.load(open(a.lum))['pictures'] if r['name'] == a.name][0]
x0, y0 = R['picture']['cut'][:2]; c0, c1 = R['deeperBox']['x']; top = R['lipsTopY']; dys = [d for d, _ in R['lumByYUnderTheLipsTop']]; skin = {}
if a.trace:
    t = json.load(open(a.trace)); assert t['still']['sha256'] == R['picture']['sha256'], 'the trace is not of the lit still'; acc = {}
    for px in t['px']:
        r = px.get('drawnByThatRule') or {}; x, y = px['at'][0] - x0, px['at'][1] - y0
        if r.get('draw') == 'head' and c0 <= x <= c1: acc.setdefault(y - top, []).append(float(np.mean([p[1] for p in r['pointsAtRestMm']])))
    skin = {d: round(float(np.mean(v)), 1) for d, v in acc.items()}
out = []
for s in a.still:
    k, f = s.split('=', 1); c = np.asarray(Image.open(f).convert('RGB')).astype(float); L = 0.299 * c[..., 0] + 0.587 * c[..., 1] + 0.114 * c[..., 2]
    row = lambda y: float(L[y0 + y, x0 + c0:x0 + c1 + 1].mean()); span = lambda ya, yb: float(L[y0 + ya:y0 + yb + 1, x0 + c0:x0 + c1 + 1].mean()); bd = span(*R['topBand']['y']); bx = span(*R['deeperBox']['y'])
    rec = json.load(open(f + '.record.json')) if os.path.exists(f + '.record.json') else {}
    out.append(dict(still=k, file=os.path.basename(f), sha256=sha(f), lightsChanged=rec.get('lightsChanged'), topBandLum=round(bd, 1), deeperBoxLum=round(bx, 1), bandOverBox=round(bd / bx, 3) if bx > 0 else None, lumByYUnderTheLipsTop=[[d, round(row(top + d), 1)] for d in dys]))
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/lip_rows_lum_on_stills.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, rowsOf=dict(name=a.name, lum=os.path.basename(a.lum), lumSha256=sha(a.lum), cut=R['picture']['cut'], lipsTopY=top, creaseY=R['creaseY'], columns=[c0, c1], topBandRows=R['topBand']['y'], deeperBoxRows=R['deeperBox']['y']),
               skinsRestHeightMmByYUnderTheLipsTop=[[d, skin.get(d)] for d in dys] if skin else None, stills=out, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()]))), open(a.out, 'w'), indent=1, allow_nan=False)
if skin: print('skin y mm', ' '.join('%d:%s' % (d, skin.get(d)) for d in dys[::3]))
for r in out: print(r['still'], 'band', r['topBandLum'], 'box', r['deeperBoxLum'], 'ratio', r['bandOverBox'], '|', ' '.join('%d:%.0f' % (d, v) for d, v in r['lumByYUnderTheLipsTop'][::3]), '|', r['lightsChanged'])

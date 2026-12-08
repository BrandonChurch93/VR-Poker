#!/usr/bin/env python3
"""lit_front_of_two_traces.py: a PRINT beside upper_lip_outline_of_two_traces.py (B3731 (3): "the lip's front outline not
moved more than 1 px"); reads only. Two traces (trace_box.py) of the same box from the same camera: a base head, a trial head.

    python3 -B lit_front_of_two_traces.py --base T0.json --trial T1.json [--dark 100] [--by 8] [--out r.json]

Why: the other reader finds the lit front's foot going UP from the skin's foot, so where a base column holds a lit px of skin
UNDER its dark run (a bead at the foot) it names that bead the foot, and a trial that turns the run up reads as a foot moved.
This one goes DOWN. In each column where both traces hold a px of the upper teeth:
THE LIT FRONT'S TOP: the first px of the box, from its top, that is NOT under --dark as lit, in each trace.
THE UPPER LIT FOOT: the last px of the unbroken lit stretch that starts there, in each trace.
THE FIRST ROW THAT DIFFERS: the first px from the box's top where the two traces' colours as lit differ by more than --by in
any channel (none: the box's foot + 1).
Said: over the columns, trial minus base of the top and of the upper lit foot (least, middle, most; columns over 1 px either
way; columns where the trial's is HIGHER by more than 1 px), and the first differing row minus the base's upper lit foot
(least, middle, most; the columns where px differ ABOVE the base's upper lit foot, that is inside the base's lit front).
What it cannot say: which part draws a px (the other reader does), or mm. It changes nothing and judges nothing."""
import argparse, hashlib, json, statistics
ap = argparse.ArgumentParser(); ap.add_argument('--base', required=True); ap.add_argument('--trial', required=True)
ap.add_argument('--dark', type=float, default=100.0); ap.add_argument('--by', type=float, default=8.0); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); lum = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
def read(path):
    T = json.load(open(path)); P = {tuple(p['at']): p for p in T['px']}
    def teeth(p):
        r = p.get('drawnByThatRule') or {}
        return bool(r) and (r['draw'] == 'teeth_upper' or (r['draw'] == 'mouth' and all(q == 1 for q in r.get('parts') or [0])))
    return T, P, {x for (x, y), p in P.items() if teeth(p)}
T0, P0, X0 = read(a.base); T1, P1, X1 = read(a.trial)
ys = sorted({y for x, y in P0}); xs = sorted(X0 & X1)
def front(P, x):
    top = next((y for y in ys if lum(P[(x, y)]['colour']) >= a.dark), None)
    if top is None: return None, None
    y = top
    while (x, y + 1) in P and lum(P[(x, y + 1)]['colour']) >= a.dark: y += 1
    return top, y
rows = []
for x in xs:
    t0, f0 = front(P0, x); t1, f1 = front(P1, x)
    d = next((y for y in ys if max(abs(p - q) for p, q in zip(P0[(x, y)]['colour'], P1[(x, y)]['colour'])) > a.by), ys[-1] + 1)
    rows.append(dict(x=x, base=[t0, f0], trial=[t1, f1], firstRowThatDiffers=d))
ok = [r for r in rows if None not in r['base'] and None not in r['trial']]
def st(v, extra=None):
    o = dict(least=min(v), middle=statistics.median(v), most=max(v)) if v else dict(least=None, middle=None, most=None)
    o.update(extra or {}); return o
dt = [r['trial'][0] - r['base'][0] for r in ok]; df = [r['trial'][1] - r['base'][1] for r in ok]; dd = [r['firstRowThatDiffers'] - r['base'][1] for r in ok]
out = dict(tool='pipeline/heads/donnie/tripo/lit_front_of_two_traces.py',
           base=dict(trace=dict(file=a.base.split('/')[-1], sha256=sha(a.base)), head=T0.get('head')),
           trial=dict(trace=dict(file=a.trial.split('/')[-1], sha256=sha(a.trial)), head=T1.get('head')),
           darkIsLumUnder=a.dark, differsIsMoreThanInAnyChannel=a.by, columnsReadInBoth=len(xs), columnsWithALitFrontInBoth=len(ok),
           columnsFirstLast=[xs[0], xs[-1]] if xs else None, rowsCountDownThePicture=True,
           trialMinusBasePx=dict(
               theLitFrontsTop=st(dt, dict(columnsThatDifferByMoreThan1Px=sum(abs(v) > 1 for v in dt), columnsThatDifferAtAll=sum(v != 0 for v in dt))),
               theUpperLitFoot=st(df, dict(columnsThatDifferByMoreThan1Px=sum(abs(v) > 1 for v in df), columnsWhereTheTrialsIsHigherByMoreThan1Px=sum(v < -1 for v in df),
                                           columnsWhereTheTrialsIsLowerByMoreThan1Px=sum(v > 1 for v in df), columnsThatDifferAtAll=sum(v != 0 for v in df)))),
           theFirstRowThatDiffersMinusTheBasesUpperLitFootPx=st(dd, dict(columnsWherePxDifferInsideTheBasesLitFront=sum(v <= 0 for v in dd),
                                                                         theirX=[r['x'] for r, v in zip(ok, dd) if v <= 0])),
           byColumnIs="x; [the lit front's top, the upper lit foot] rows in base and trial; the first row that differs", byColumn=rows)
if a.out: json.dump(out, open(a.out, 'w'), indent=1, allow_nan=False)
print(json.dumps({k: v for k, v in out.items() if k not in ('byColumn', 'base', 'trial')}))

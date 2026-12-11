#!/usr/bin/env python3
"""whose_by_the_notes_by_group.py: an ADDER. It changes nothing, judges nothing, holds no bar.

    python3 -B whose_by_the_notes_by_group.py [--out r.json]

It lays the classes of b6356/whose_by_the_notes_sums_standing_folder.json (whose, by the notes; the classes are the second builder's
own reading by hand) across the one page's groups AS CORRECTED (what moves the rows; that holding is the second builder's too, and the
kinds of each group are written below as the one page has them). A kind not written below is the head's shape's. The chin's fold's 4
rows are the one class "its mend may not be the head's" and stand with the lamps; the chin's depth's 4 stand with the head's shape.
It stops if the groups do not add to the one page's 73, 22, 9, 27, 12, 24, 2. What it does not do: read a note or say whose a row is."""
import argparse, json, os, sys
H = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(); ap.add_argument('--out', default=''); a = ap.parse_args()
G = {"the lower lids' 22": ["lower lids' edge on the file"],
     "the paint": ["eyes' discs: F3's hue", "mustache's ends and thickness", "pale rim at the hair's front edge, bar by bar", "skin beside the hair's front edge before the ear: the wedge"],
     "the lamps and the grade": ["round black middle on the page", "eyes at rest: the dark part of each eye", "upper lip is lit at the mouth's middle", "upper lip is lit beside the mouth's middle",
        "pale rim on the skin at the hair's front edge before the ear, by the light alone", "shade under the temple end", "lower lip is redder", "lower lip's top rim", "mustache's colour"],
     "the mouth's piece": ["laugh on the page: no band under Lum 40", "laugh on the page: no dark line under Lum 40", "lower lip's left corner at the hold", "mouth corners at the laugh's hold show no dark px",
        "mouth corners at the page's closed smile"],
     "the page": ["chin on the page: the body is drawn before no px", "chin at a spoken frame: at line A6.79's frame 171", "chin at the spoken frame with the jaw open widest"],
     "the head's skin, shape or light not told": ["rough head on the join at the laugh's peak"]}
want = {"the head's shape, less the lower lids' 22": 73, "the lower lids' 22": 22, "the paint": 9, "the lamps and the grade": 27, "the mouth's piece": 12, "the page": 24, "the head's skin, shape or light not told": 2}
R = json.load(open(os.path.join(H, 'b6356/whose_by_the_notes_sums_standing_folder.json')))['kindsByClass']; of = {k: g for g, ks in G.items() for k in ks}; X = {g: {} for g in want}
for c, ks in R.items():
    for k, n in ks.items():
        g = of.get(k, "the head's shape, less the lower lids' 22")
        if k == "by reader ty8" and c.startswith('"its mend'): g = "the lamps and the grade"
        X[g][c] = X[g].get(c, 0) + n
got = {g: sum(v.values()) for g, v in X.items()}
if got != want: sys.exit('STOP: the groups add to %s, not the one page\'s %s' % (got, want))
short = lambda c: 'named' if c.startswith('named') else c
T = {g: {} for g in X}
for g, v in X.items():
    for c, n in v.items(): T[g][short(c)] = T[g].get(short(c), 0) + n
for g in want: print('%2d | %s | %s' % (got[g], g, '; '.join('%s %d' % (c, n) for c, n in sorted(T[g].items()))))
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/whose_by_the_notes_by_group.py', says='both holdings are the second builder\'s own; the tool only adds', rows=sum(got.values()), groups=got, byGroupAndClass=X, byGroupNamedAsOne=T)
print('rows', out['rows'])
if a.out: json.dump(out, open(a.out, 'w'), indent=1)

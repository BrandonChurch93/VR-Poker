#!/usr/bin/env python3
"""whose_by_the_notes_sums.py: an ADDER. It changes nothing, judges nothing, holds no bar.

    python3 -B whose_by_the_notes_sums.py [--out r.json]

The classes below are the second builder's own reading by hand of each kind's note in shapes.test.mjs (the long paper's foot of Dec 11
holds the notes' words); this tool reads no note. It only adds: each row red by value in rhf6/unit_by_value/standing_folder.rows.json
is put in the class of the one kind whose words its title holds, and the classes are summed. Two kinds are split by the row's own
title: the chin by reader ty8 (the fold's rows apart from the depth's) and the lids from the seat (the rows whose title says red by
name apart from the other). It stops if a row holds no kind's words or more than one's. What it does not do: say whose a row is."""
import argparse, json, os, sys
H = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(); ap.add_argument('--out', default=''); a = ap.parse_args()
N = "named: "; C = [
 ("eyes: held on the player", N + "the faces' owner"), ("lower lip's left corner at the hold", N + "the second mouth"),
 ("mouth corners at the laugh's hold show no dark px", N + "the second mouth"), ("mustache's ends and thickness", N + "Brandon's file (B970)"),
 ("mustache's colour", N + "Brandon's file (B970)"), ("mouth corners on the page: no row of the head file", N + "this head file"),
 ("open mouth on the page: no black piece", N + "this head file"), ("laugh on the page: none of the head file's own", N + "this head file"),
 ("laugh on the page: no lit px", N + "this head file"), ("laugh on the page: no pale px of the head file", N + "this head file"),
 ("skin under the lower lip does not turn over", N + "this head file"), ("left mouth corner at the widest speech", N + "this head file"),
 ("upper lip in the spoken frame", N + "this head file"), ("eyes' forwards, on the file", N + "this head file"),
 ("mouth pocket does not come out", N + "this head file"), ("lips' skin beside the mouth corners", N + "this head file"),
 ("upper lip keeps its height", N + "this head file"), ("shade under the temple end", N + "the head's shape at the laugh, not the paint"),
 ("upper lip is lit at the mouth's middle", "cannot say"), ("upper lip is lit beside the mouth's middle", "cannot say"), ("lower lip is redder", "cannot say"),
 ("lower lip's top rim", "cannot say"), ("pale rim on the skin at the hair's front edge before the ear, by the light alone", "cannot say"),
 ("pale rim at the hair's front edge, bar by bar", "cannot say"), ("by reader ty8", "SPLIT ty8"),
 ("rough head on the join at the laugh's peak", "the head's skin"), ("picture-right mouth corner at the carried hold", "the head's skin"),
 ("lower lids' edge on the file", "no owner: a cause is named"), ("skin is shaded by the moved surface's normal", "no owner: a cause is named"),
 ("open mouth on the page: no skin is drawn inside", "no owner: a cause is named"), ("mouth corners at the page's closed smile", "no owner: a cause is named"),
 ("lids from the seat at 26.3 degrees upright", "SPLIT lids"), ("lids on the page: no counted px", "no owner: red by name on software drawing"),
 ("chin on the page: the body is drawn before no px", "no owner: the bar is on the body's draw"), ("chin at a spoken frame: at line A6.79's frame 171", "no owner: the bar is on the body's draw"),
 ("chin at the spoken frame with the jaw open widest", "no owner: the bar is on the body's draw")]
O = "no owner: the bar's owner or nothing"
C += [(k, O) for k in ("upper lids at the look down", "fold under the lower lip does not turn over", "lids at his laugh's peak from the seat", "eyes at the copy's size: the dark middle",
 "eyes at the copy's size: each eye's dark part", "eyes at the laugh: the dark's share", "eyes at the laugh, 13.3 from the seat", "upper lip's point under the mustache", "eyes' discs: F3's hue",
 "skin beside the hair's front edge before the ear: the wedge", "round black middle on the page", "eyes at rest: the dark part of each eye", "laugh on the page: no band under Lum 40",
 "laugh on the page: no dark line under Lum 40")]
F = json.load(open(os.path.join(H, 'rhf6/unit_by_value/standing_folder.rows.json')))['failedByValue']; sums = {}; kinds = {}
for r in F:
    n = r['name']; hit = [(k, c) for k, c in C if k in n]
    if len(hit) != 1: sys.exit('STOP: %d kinds for the row %s' % (len(hit), n[:120]))
    k, c = hit[0]
    if c == "SPLIT ty8": c = '"its mend may not be the head\'s"' if "the fold's darkest row" in n else O
    if c == "SPLIT lids": c = "no owner: red by name on software drawing" if 'red by name' in n else O
    sums[c] = sums.get(c, 0) + 1; kinds.setdefault(c, {}); kinds[c][k] = kinds[c].get(k, 0) + 1
named = sum(v for c, v in sums.items() if c.startswith(N)); noOwner = sum(v for c, v in sums.items() if c.startswith('no owner'))
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/whose_by_the_notes_sums.py', says='the classes are the second builder\'s own reading by hand; the tool only adds', rows=len(F), sums=sums, namedInAll=named, noOwnerInAll=noOwner, kindsByClass=kinds, kindsListed=len(C))
for c in sorted(sums): print('%3d | %s' % (sums[c], c))
print('rows', len(F), '| named in all', named, '| no owner in all', noOwner, '| kinds listed', len(C))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)

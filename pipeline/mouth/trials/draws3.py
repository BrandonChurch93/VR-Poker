#!/usr/bin/env python3
"""draws3.py <log of draw 1> <log of the later draws>: Vince's three draws of the far sheet with the blue body laid side by side, a row a still:
the far sheet's green over the piece's picture, the green inside the head's outline, the body's blue over the piece's picture and in the
piece's box, each as draw 1 / draw 2 / draw 3 (B1992 (1): a lone px counts when it stands in two draws of three)."""
import sys, json, re, collections
R = collections.defaultdict(dict)
for fn in sys.argv[1:]:
    for l in open(fn, errors='ignore'):
        m = re.match(r'DRAW85 (\d) (\w+): (\{.*\})', l)
        if m: r = json.loads(m.group(3)); R[r['still']][int(m.group(1))] = r
tot = collections.Counter()
for s, d in R.items():
    ks = sorted(d); g = lambda k: " / ".join(str(d[i].get(k)) for i in ks)
    print(f"DRAWS3 {s} draws {ks}: far sheet over the piece {g('greenInsideTheHeadOverThePiecesPicture')}; far sheet inside the head's outline {g('greenInsideTheHead')}; blue over the piece {g('bodyBlueOverThePiecesPicture')}; blue in the piece's box {g('bodyBlueInThePiecesBox')}")
    for i in ks: tot[i, 'g'] += d[i]['greenInsideTheHeadOverThePiecesPicture']; tot[i, 'b'] += d[i]['bodyBlueOverThePiecesPicture']
print('DRAWS3 stills', len(R), '; sums a draw: far sheet over the piece', {i: tot[i, 'g'] for i in (1, 2, 3)}, '; blue over the piece', {i: tot[i, 'b'] for i in (1, 2, 3)})

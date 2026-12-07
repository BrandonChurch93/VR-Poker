#!/usr/bin/env python3
"""sfsum.py <sface log>: bar 1 in short (B2139 (4)): a still a line: px of the far sheet over the piece's picture, px of the painted body in the piece's box,
and beside them the px of the far sheet inside the head but not over the piece (the shell's)."""
import sys, json
tot = [0, 0, 0]; n = 0
for l in open(sys.argv[1]):
    if not l.startswith('{'):
        if 'FAILED' in l or l.startswith('head'): print(l.strip()[:200])
        continue
    j = json.loads(l); a, b, c = j['greenInsideTheHeadOverThePiecesPicture'], j['bodyBlueInThePiecesBox'], j['greenInsideTheHead']; n += 1
    tot[0] += a; tot[1] += b; tot[2] += c
    print(f"{j['still']}: far sheet over the piece {a} px; body in the piece's box {b} px; far sheet inside the head off the piece {c - a} px{' at ' + str(j['box']) if c - a else ''}")
print(f"BAR1 {sys.argv[1]}: {n} stills; far sheet over the piece {tot[0]} px; body in the piece's box {tot[1]} px; shell {tot[2] - tot[0]} px: {'MET' if n and tot[0] == 0 and tot[1] == 0 else 'NOT MET'} over these stills")

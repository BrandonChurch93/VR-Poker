#!/usr/bin/env python3
"""frows.py <log> ...: the far sheet's and the body's rows of vface.sh's log, one short line a still"""
import sys, json
for f in sys.argv[1:]:
    for l in open(f):
        if l.startswith('{'):
            try: d = json.loads(l)
            except Exception: print('cut line', l[:60]); continue
            print(d['still'], 'far green over the piece', d['greenInsideTheHeadOverThePiecesPicture'], '| far green inside the head', d['greenInsideTheHead'], '| blue over the piece', d['bodyBlueOverThePiecesPicture'], '| outline px with no front', d['pxOfTheHeadsOutlineWithNoFrontDrawn'], '| piece px', d['piecesPicturePx'])

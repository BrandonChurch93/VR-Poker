#!/usr/bin/env python3
"""firstrow.py <fitted head glb>: the head draw's points, its triangles, and the first triangle row with a point of the piece (_PART 1..5), the piece's first point: the numbers
vface3.sh hands to trace30.mjs (--points) and to farcount.py / pxang.py (first piece row)."""
import sys; sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/mouth')
import numpy as np, glbio
g, b = glbio.load(sys.argv[1]); d = glbio.read_draw(g, b, 'head'); A = d['attrs']; F = np.asarray(d['idx']).reshape(-1, 3).astype(int)
part = np.round(np.asarray(A['_PART'])[:, 0]).astype(int); tp = part[F]; piece = ((tp >= 1) & (tp <= 5)).any(1)
rows = np.nonzero(piece)[0]; pp = np.nonzero((part >= 1) & (part <= 5))[0]
print(len(part), len(F), int(rows.min()), int(pp.min()), 'piecePointsInOneRun', bool(len(pp) == pp.max() - pp.min() + 1), 'pieceRows', int(piece.sum()), 'lastSkinRowAfterFirst', int((~piece[rows.min():]).sum()), 'parts', np.bincount(part).tolist())

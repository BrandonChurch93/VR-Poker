#!/usr/bin/env python3
"""scowlpts.py <head.glb>: the 8 points on each side that tests/faces.smile-scowl.test.ts takes as the mouth's corner (the points rising most in
mouthSmileLeft / mouthSmileRight beyond 15 mm from the middle), with each one's part and where it stands."""
import sys, numpy as np
sys.path.insert(0, '/home/user/workspace/vr-poker/pipeline/mouth'); import glbio
g, b = glbio.load(sys.argv[1]); D = glbio.read_draw(g, b, 'head'); A = D['attrs']; P = np.asarray(A['POSITION'], float)
part = np.round(np.asarray(A['_PART'], float).reshape(len(P), -1)[:, 0]).astype(int) if '_PART' in A else np.zeros(len(P), int)
for nm, side in (('mouthSmileLeft', 1), ('mouthSmileRight', -1)):
    t = D['targets'][D['names'].index(nm)]; ok = (P[:, 0] * side > 0.015); val = np.where(ok, t[:, 1], -9); top = np.argsort(-val)[:8]
    print(nm, 'parts', sorted(part[top].tolist()), 'rise mm', [round(float(v) * 1000, 1) for v in t[top, 1]], '| y mm', [round(float(v) * 1000, 1) for v in P[top, 1]], 'z mm', [round(float(v) * 1000, 1) for v in P[top, 2]])

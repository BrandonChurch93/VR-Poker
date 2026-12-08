#!/usr/bin/env python3
"""rowline.py <head.glb> <name>: the top line of the lower row of teeth at the laugh's peak in the head's own frame, read from the file's own
draw teeth_lower and its targets (jawOpen 0.6, mouthLowerDownLeft/Right 1.0, mouthSmileLeft/Right 1.0, mouthUpperUpLeft/Right 0.25): the
highest point in each 6 mm of x (a tooth). Prints mm; judges nothing. (-x is his right, the picture's left from in front and from the seat.)"""
import sys, json, numpy as np
sys.path.insert(0, '/home/user/workspace/vr-poker/pipeline/mouth')
import glbio
g, b = glbio.load(sys.argv[1]); d = glbio.read_draw(g, b, 'teeth_lower'); names = d['names']
P0 = np.array(d['attrs']['POSITION'], float)
mix = {'jawOpen': 0.6, 'mouthLowerDownLeft': 1.0, 'mouthLowerDownRight': 1.0, 'mouthSmileLeft': 1.0, 'mouthSmileRight': 1.0, 'mouthUpperUpLeft': 0.25, 'mouthUpperUpRight': 0.25}
P = P0.copy()
for k, v in mix.items():
    if k in names: P += v * d['targets'][names.index(k)]   # a shape the draw does not hold does not move it
mm = P * 1000; r0 = P0 * 1000
out = []
for x0 in range(-24, 24, 6):
    s = (mm[:, 0] >= x0) & (mm[:, 0] < x0 + 6)
    if s.any(): out.append((x0 + 3, round(float(mm[s, 1].max()), 1), round(float(r0[(r0[:,0]>=x0)&(r0[:,0]<x0+6), 1].max()), 1) if ((r0[:,0]>=x0)&(r0[:,0]<x0+6)).any() else None))
print(sys.argv[2], 'x mm : top at the peak (at rest):', ' '.join(f'{x}:{y}({r})' for x, y, r in out))

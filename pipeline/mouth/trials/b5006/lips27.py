#!/usr/bin/env python3
"""lips27.py <unfitted film head file> <fitted film head file> <out json>: B5006 (2). The skin points (part 0) of the fitted file that stand over 0.01 mm
from every point of the unfitted file at rest, each matched to the unfitted file's skin row of the same uv (the nearest of them if several share it), with its
rest place in both files, its move, and the difference of every shape's delta at it. Files alone, no draw. Nothing is changed."""
import sys, json, numpy as np
src = open('/home/user/workspace/VR-Poker/pipeline/mouth/trials/b4787/pairdiff.py').read().split("a, b = head(sys.argv[1]), head(sys.argv[2])")[0]; exec(src)
a, b = head(sys.argv[1]), head(sys.argv[2])
A = a['P'].astype(np.float64); B = b['P'].astype(np.float64); sa = np.nonzero(a['part'] == 0)[0]
rows = []
for i in np.nonzero(b['part'] == 0)[0]:
    if np.linalg.norm(A - B[i], axis=1).min() > 1e-5: rows.append(int(i))
out = []
for i in rows:
    same = sa[(a['UV'][sa] == b['UV'][i]).all(1)]
    if len(same) == 0: out.append({'fittedRow': i, 'unfittedRow': None}); continue
    j = int(same[np.argmin(np.linalg.norm(A[same] - B[i], axis=1))]); mv = (B[i] - A[j]) * 1000
    sh = {}
    for k, name in enumerate(a['names']):
        if name in b['names']:
            d = (np.asarray(b['T'][b['names'].index(name)][i], np.float64) - np.asarray(a['T'][k][j], np.float64)) * 1000
            if np.abs(d).max() > 1e-4: sh[name] = [round(float(v), 4) for v in d]
    out.append({'fittedRow': i, 'unfittedRow': j, 'rowsOfThatUv': int(len(same)), 'unfittedRestMm': [round(float(v), 4) for v in A[j] * 1000], 'fittedRestMm': [round(float(v), 4) for v in B[i] * 1000],
                'moveMm': [round(float(v), 4) for v in mv], 'moveLengthMm': round(float(np.linalg.norm(mv)), 4), 'normalSame': bool((a['N'][j] == b['N'][i]).all()), 'shapeDeltaDifferenceMm': sh})
json.dump({'unfitted': sys.argv[1], 'fitted': sys.argv[2], 'axes': 'the file\'s own POSITION numbers in mm, no node turn applied', 'points': out}, open(sys.argv[3], 'w'), indent=1)
print(f"skin rows of the fitted file over 0.01 mm from every point of the unfitted file at rest: {len(rows)}")
for o in out:
    if o['unfittedRow'] is None: print(f"  fitted row {o['fittedRow']}: no unfitted skin row of its uv"); continue
    print(f"  fitted row {o['fittedRow']} = unfitted row {o['unfittedRow']} ({o['rowsOfThatUv']} of that uv): rest ({o['unfittedRestMm'][0]:.2f}, {o['unfittedRestMm'][1]:.2f}, {o['unfittedRestMm'][2]:.2f}) mm, move ({o['moveMm'][0]:+.3f}, {o['moveMm'][1]:+.3f}, {o['moveMm'][2]:+.3f}) = {o['moveLengthMm']:.3f} mm; shapes whose delta differs there: " + (', '.join(f"{k} ({v[0]:+.3f}, {v[1]:+.3f}, {v[2]:+.3f})" for k, v in o['shapeDeltaDifferenceMm'].items()) or 'none'))

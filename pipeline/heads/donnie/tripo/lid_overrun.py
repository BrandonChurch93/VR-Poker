#!/usr/bin/env python3
"""lid_overrun.py: how far the upper lid's rim passes the lower lid's when eyeBlink and eyeLookDown add (reads only; numpy, glbio).

    python3 lid_overrun.py HEAD.glb [HEAD2.glb ..] [--down 0.9] [--band-mm 3] [--report r.json]

WHY: the page gives eyeBlink 1 on top of eyeLookDown; both shapes carry the upper lid down, and the two moves add.
For each side, on the draw 'head', in the band of +-band-mm across (x) round the point the eyeBlink shape moves most:
  the upper rim = the points eyeBlink moves down by 0.8 or more of the band's greatest move down;
  the lower rim = the points eyeBlink moves up by 0.8 or more of the band's greatest move up.
The gap is the upper rim's mean height less the lower rim's (file's y, said in mm; below 0: the upper rim stands under the lower),
at eyeBlink b and eyeLookDown d for (0,0), (1,0), (0,down), (1,down); and the eyeBlink at which, with eyeLookDown at --down, the gap is
what eyeBlink 1 alone leaves (the moves are sums, so the gap is a straight line in b). No score; it writes no head file.
"""
import json, sys, numpy as np, glbio
av = sys.argv[1:]
def opt(k, d):
    if k in av:
        i = av.index(k); v = av[i + 1]; del av[i:i + 2]; return v
    return d
down = float(opt('--down', 0.9)); band = float(opt('--band-mm', 3)); rep = opt('--report', None); out = {}
for p in av:
    J, B = glbio.load(p); row = {}
    sc = [n.get('scale', [1, 1, 1])[0] for n in J['nodes'] if n.get('name') == 'head'][0]
    m = [m for m in J['meshes'] if m.get('name') == 'head'][0]; pr = m['primitives'][0]; names = m['extras']['targetNames']
    P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float)
    unit = 1000.0 * sc if np.abs(P).max() < 5 else sc   # metres in the file: said in mm
    P = P * unit
    T = lambda nm: np.asarray(glbio.acc(J, B, pr['targets'][names.index(nm)]['POSITION']), float) * unit
    for s in ('Left', 'Right'):
        bl = T('eyeBlink' + s); ld = T('eyeLookDown' + s); i = int(np.linalg.norm(bl, axis=1).argmax())
        inb = np.abs(P[:, 0] - P[i, 0]) <= band
        dn = np.where(inb, -bl[:, 1], 0); up = np.where(inb, bl[:, 1], 0)
        U = np.where(dn >= 0.8 * dn.max())[0]; L = np.where(up >= 0.8 * up.max())[0]
        gap = lambda b, d: float((P[U, 1] + b * bl[U, 1] + d * ld[U, 1]).mean() - (P[L, 1] + b * bl[L, 1] + d * ld[L, 1]).mean())
        g00, g10, g0d, g1d = gap(0, 0), gap(1, 0), gap(0, down), gap(1, down)
        bstar = (g10 - g0d) / (g1d - g0d) if g1d != g0d else None
        row[s] = dict(bandMiddleXMm=round(float(P[i, 0]), 2), upperRimPoints=len(U), lowerRimPoints=len(L), blinksGreatestMoveDownMm=round(float(dn.max()), 3), blinksGreatestMoveUpMm=round(float(up.max()), 3),
                      lookDownsMeanMoveOfTheUpperRimMm=round(float(ld[U, 1].mean()), 3), lookDownsMeanMoveOfTheLowerRimMm=round(float(ld[L, 1].mean()), 3),
                      gapMm={'eyeBlink 0, eyeLookDown 0': round(g00, 3), 'eyeBlink 1, eyeLookDown 0': round(g10, 3), 'eyeBlink 0, eyeLookDown %g' % down: round(g0d, 3), 'eyeBlink 1, eyeLookDown %g' % down: round(g1d, 3)},
                      upperRimPassesFurtherByMm=round(g10 - g1d, 3), eyeBlinkThatLeavesTheGapOfBlink1AloneAtThatLookDown=None if bstar is None else round(bstar, 4))
    out[p] = row; print(p.split('/')[-1], json.dumps(row))
if rep: json.dump(dict(tool='pipeline/heads/donnie/tripo/lid_overrun.py', lookDown=down, bandMm=band, files=out), open(rep, 'w'), indent=1)

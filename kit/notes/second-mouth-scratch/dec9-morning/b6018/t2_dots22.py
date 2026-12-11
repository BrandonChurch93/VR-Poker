#!/usr/bin/env python3
"""SCRATCH t2_dots22.py <glbio dir> <rough glb> <records' file glb> <far_keep dir> <farlog.py print> <dots2.out>
Line 4: the 13 dots and the 7 px beside them, sample by sample: by how many mm the hidden triangle stands before the skin by the turned read and behind it truly. t2_dots19.py with its px list, one label and one line's end changed. Words first: b6018/dots22.words.txt. No bar. Nothing is written."""
import sys, io, json, contextlib, numpy as np
src = open('/tmp/l30/t2_dots5.py').read(); src = src[src.index('import sys, io, json'):src.index("names = {2: 'skin'")]
ns = {'__name__': 'dots16'}; buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(compile(src, 't2_dots5.py', 'exec'), ns)
P0, T, kind, FAR, part, dP = (ns[k] for k in ('P0', 'T', 'kind', 'FAR', 'part', 'dP'))
s13 = open('/tmp/l30/t2_dots13.py').read(); exec(s13[s13.index('def cover('):s13.index('def points_to(')], globals())
PX = {40: ([(503, 400), (504, 404), (505, 409), (506, 413), (507, 418), (508, 422)], []), 71: ([(448, 358), (445, 362), (446, 356), (447, 355), (451, 350)], []), 100: ([(618, 424), (502, 454), (511, 455), (520, 456), (442, 353)], []), 125: ([(690, 365), (617, 419), (691, 360), (691, 361)], [])}  # dots22: the 13 dots and the 7 px beside them
CELLS = [(1, 3), (3, 2), (0, 1), (2, 0)]  # y turned over, as t2_dots13.py
grid = lambda v: (int(np.rint(16 * v[0] - 8)) + 8, 11520 - (int(np.rint(16 * (720 - v[1]) - 8)) + 8))
tally = {}
for tick, (shown, told) in PX.items():
    F = FAR[tick]; S = F['px'](F['W'] + dP @ F['M'].T)
    sets = [('head', S, T, kind)] + [(nm, St, It, np.zeros(len(It), int)) for nm, (St, It) in zip([q['name'] for q in json.load(open('%s/rough.pose.on.%d.json' % (ns['argv'][4], tick)))['meshes'] if q['name'] in ('teeth_upper', 'teeth_lower')], F['teeth'])]  # second push: the first (70a75b29) stopped on a name the laying does not keep (KeyError tnames); the teeth's names read as t2_dots9.py reads them
    for what, lst in (('drawn by the still and by the turned read', shown), ('foretold, not shown by the still', told)):
        for (x, y) in lst:
            print('tick %d, px %d,%d (%s):' % (tick, x, y, what)); takes = 0; noskin = 0; second = 0
            for cx, cy in CELLS:
                Sx, Sy, Mx = 16 * x + 4 * cx + 2, 16 * y + 4 * cy + 2, 16 * x + 4 * (3 - cx) + 2; hits = []
                for lab, Sv, I, kd in sets:
                    A, B, C = Sv[I[:, 0]], Sv[I[:, 1]], Sv[I[:, 2]]; lo = np.minimum(np.minimum(A, B), C)[:, :2]; hi = np.maximum(np.maximum(A, B), C)[:, :2]
                    for k in np.flatnonzero((lo[:, 0] <= x + 2) & (hi[:, 0] >= x - 1) & (lo[:, 1] <= y + 2) & (hi[:, 1] >= y - 1)):
                        aI, bI, cI = grid(A[k]), grid(B[k]), grid(C[k]); ar = (bI[0] - aI[0]) * (cI[1] - aI[1]) - (bI[1] - aI[1]) * (cI[0] - aI[0])
                        if ar == 0: continue
                        skin = (lab == 'head' and int(kd[k]) == 2)
                        if ar * F['sign'] < 0 and not skin: continue
                        if not bool(cover(aI, bI, cI, np.array([Sx], dtype=np.int64), np.array([Sy], dtype=np.int64), True)[0]): continue
                        w3 = (A[k, 2], B[k, 2], C[k, 2]); hits.append((plane(aI, bI, cI, w3, Sx, Sy), plane(aI, bI, cI, w3, Mx, Sy), skin, lab, int(k), ('part ' + ' '.join(str(int(part[q])) for q in I[k])) if lab == 'head' else lab, ar * F['sign'] > 0))
                sk = [h for h in hits if h[2]]; pc = [h for h in hits if not h[2]]
                name = lambda h: '%s %d (%s%s)' % (h[3], h[4], h[5], '' if h[6] else ', its back')
                if not hits: print('   sample %.3f %.3f: no triangle covers it on the grid' % ((cx + .5) / 4, (cy + .5) / 4)); noskin += 1; continue
                bt = max(hits, key=lambda h: h[0]); br = max(hits, key=lambda h: h[1]); line = '   sample %.3f %.3f: covering %d all-skin, %d of the piece or teeth; nearest truly %s; nearest by the turned read %s' % ((cx + .5) / 4, (cy + .5) / 4, len(sk), len(pc), name(bt), name(br))
                if not sk: noskin += 1; line += '; NO all-skin triangle covers it'
                if pc and sk:
                    bp = max(pc, key=lambda h: h[1]); bs = max(sk, key=lambda h: h[1]); line += '; best piece %s stands %.3f mm %s the best skin by the turned read' % (name(bp), abs(1 / bp[1] - 1 / bs[1]) * 1000, 'before' if bp[1] > bs[1] else 'behind'); bpt = max(pc, key=lambda h: h[0]); bst = max(sk, key=lambda h: h[0]); line += ', and truly %s stands %.3f mm %s the best skin' % (name(bpt), abs(1 / bpt[0] - 1 / bst[0]) * 1000, 'before' if bpt[0] > bst[0] else 'behind')
                    if len(sk) > 1 and bp[1] > min(h[1] for h in sk) and bp[1] <= bs[1]: second += 1
                if not br[2]: takes += 1
                print(line)
            print('   IN ONE LINE: the piece or the teeth nearest by the turned read at %d of 4 samples; samples no all-skin triangle covers %d; samples where a second skin triangle stands before a piece that is before another skin %d' % (takes, noskin, second))
            tally.setdefault(what, []).append((tick, x, y, takes, noskin))
print('== IN ALL, no bar')
for what, v in tally.items(): print('%s: %d px; the piece nearest by the turned read at one sample or more at %d px (%s); a sample no all-skin triangle covers at %d px' % (what, len(v), sum(1 for q in v if q[3]), ' '.join('%d,%d' % (q[1], q[2]) for q in v if q[3]) or 'none', sum(1 for q in v if q[4])))

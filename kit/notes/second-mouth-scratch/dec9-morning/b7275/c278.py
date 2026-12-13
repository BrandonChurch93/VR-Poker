#!/usr/bin/env python3
# c278.py <print limit> <label>  -- B7275 (1), the reader. No start. It reads my kept answers alone:
#  c218p.film.json (the standing film, the page as it stands) and <label>.second.json (the film head of 0743e0b4, db9ba1f1,
#  the page as it stands). For each, at each corner: the corner point and its px, the box, the check's number (dark px of the
#  mouth's piece in the box, Lum under 40), the px of the piece in the box, the hollow's px and their Lum, the dark px by part.
#  It sets the two beside the limit of record (right 37, left 36; the lead's B7247 (1)) and calls nothing MET.
import sys, json
lim = int(sys.argv[1]); label = sys.argv[2]; D = '/tmp/l99'; DARK = 40; PIECE = {1, 2, 3, 4, 6}
NM = {0: 'none', 1: 'hollow', 2: 'gums', 3: 'lower teeth', 4: 'tongue', 5: 'part 5', 6: 'upper teeth', 7: 'skin'}
fs = [('the standing film (1b847a62)', D + '/c218p.film.json'), ('the film head of 0743e0b4 (db9ba1f1)', '%s/%s.second.json' % (D, label))]
LIMIT = (37, 36)
out = []; P = out.append
def rg(v): return ('%.1f to %.1f' % (min(v) / 10.0, max(v) / 10.0)) if v else 'none'
P('c278.py: label %s. Dark is Lum under %d. The page as it stands (every shadow on) for both. The check\'s number is the dark px of the mouth\'s piece in the box. The limit of record: right 37, left 36.' % (label, DARK))
for nm, f in fs:
    try:
        h = json.load(open(f))['hold']
    except Exception as e:
        P('%s: %s NOT READ (%s).' % (nm, f, e)); continue
    P('%s: loop points %s; shapes set %s.' % (nm, h.get('loopPoints'), h.get('shapesSet')))
    for n in (0, 1):
        pit = h['pits'][n]; pa = h['c218']['patches'][n]
        X0, X1, Y0, Y1 = pa['X0'], pa['X1'], pa['Y0'], pa['Y1']; x0, y0, x1, y1 = pit['box']
        xy = [(x, y) for y in range(Y0, Y1 + 1) for x in range(X0, X1 + 1)]; N = len(xy)
        K = [int(v) for v in pa['k'][:N]]; L = pa['L'][:N]
        inb = [i for i in range(N) if x0 <= xy[i][0] <= x1 and y0 <= xy[i][1] <= y1]
        pc = [i for i in inb if K[i] in PIECE]; dk = [i for i in pc if L[i] < DARK * 10]; ho = [i for i in inb if K[i] == 1]
        by = {}
        for i in inb:
            if L[i] < DARK * 10: by[K[i]] = by.get(K[i], 0) + 1
        P('   %s: point %d at px %s; box x %d to %d, y %d to %d (%d px read). THE CHECK\'S NUMBER %d (the tool\'s own darkPiece %s); limit of record %d: %s. Px of the piece in the box %d; hollow px %d, Lum %s; dark px of the box by part: %s; least Lum of the box %.1f.' % (
            pit['side'], pit['point'], pit['at'], x0, x1, y0, y1, len(inb), len(dk), pit.get('darkPiece'), LIMIT[n], 'over by %d' % (len(dk) - LIMIT[n]) if len(dk) > LIMIT[n] else 'not over',
            len(pc), len(ho), rg([L[i] for i in ho]), ', '.join('%s %d' % (NM.get(k, 'part %d' % k), v) for k, v in sorted(by.items())) or 'none', (min(L[i] for i in inb) / 10.0) if inb else -1))
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('Read only. Nothing started. Nothing deleted. No test, no bar, no list changes. It calls nothing MET.')
open('%s/c278py.%s.full.txt' % (D, label), 'w').write('\n'.join(out) + '\n')
cut = [l[:700] for l in out]
for l in cut[:lim]: print(l)
print('(%d lines left out of %d; limit %d)' % (max(0, len(cut) - lim), len(cut), lim))

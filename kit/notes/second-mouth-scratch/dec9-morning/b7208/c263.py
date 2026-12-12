#!/usr/bin/env python3
# c263.py <print limit> <label>  -- B7208 (2), the reader. No start. It reads my kept answers alone:
#  c218p.film.json (the standing film, the page as it stands), c236p.second.json (the third copy, the page as it stands),
#  <label>.second.json (the fourth copy, the page as it stands) and c245p.second.json (the standing film with Donnie's top light's
#  shadow off, which names the right 13 and the left 6: the hollow px of the box that are dark there).
#  It prints the check's two boxes on the three files and those 13 and 6 px by Lum on the three. It calls nothing MET.
import sys, json
lim = int(sys.argv[1]); label = sys.argv[2]; D = '/tmp/l99'; DARK = 40; PIECE = {1, 2, 3, 4, 6}
NM = {1: 'hollow', 2: 'gums', 3: 'lower teeth', 4: 'tongue', 6: 'upper teeth', 7: 'skin'}
fs = [('the standing film', D + '/c218p.film.json'), ('the third copy', D + '/c236p.second.json'), ('the fourth copy', '%s/%s.second.json' % (D, label)), ('c245p', D + '/c245p.second.json')]
out = []; P = out.append
J = [json.load(open(f))['hold'] for _, f in fs]
def rg(v): return ('%.1f to %.1f' % (min(v) / 10.0, max(v) / 10.0)) if v else 'none'
P('c263.py: label %s. Dark is Lum under %d. The page as it stands (every shadow on) for the standing film, the third copy and the fourth copy; c245p names the 13 and the 6. The check\'s number is the dark px of the mouth\'s piece in the box.' % (label, DARK))
for n in (0, 1):
    pit = [h['pits'][n] for h in J]; pa = [h['c218']['patches'][n] for h in J]
    geo = [(p['X0'], p['X1'], p['Y0'], p['Y1'], tuple(q['box'])) for p, q in zip(pa, pit)]
    if len(set(geo)) != 1: P('%s: the four answers do not share the patch and the box: NOT READ. %s' % (pit[0]['side'], geo)); continue
    X0, X1, Y0, Y1, (x0, y0, x1, y1) = geo[0]
    xy = [(x, y) for y in range(Y0, Y1 + 1) for x in range(X0, X1 + 1)]; N = len(xy)
    K = [[int(v) for v in p['k'][:N]] for p in pa]; L = [p['L'][:N] for p in pa]
    inb = [i for i in range(N) if x0 <= xy[i][0] <= x1 and y0 <= xy[i][1] <= y1]
    P('%s: point %d at px %s; box x %d to %d, y %d to %d; patch %d px.' % (pit[0]['side'], pit[0]['point'], pit[0]['at'], x0, x1, y0, y1, N))
    for f in range(3):
        pc = [i for i in inb if K[f][i] in PIECE]; dk = [i for i in pc if L[f][i] < DARK * 10]; ho = [i for i in inb if K[f][i] == 1]
        P('   %s: THE CHECK\'S NUMBER %d (px of the piece in the box %d); hollow px of the box %d, Lum %s, at 40 or over %d; the corner point here: %d at %s' % (
            fs[f][0], len(dk), len(pc), len(ho), rg([L[f][i] for i in ho]), sum(1 for i in ho if L[f][i] >= DARK * 10), pit[f]['point'], pit[f]['at']))
    the = [i for i in inb if K[3][i] == 1 and L[3][i] < DARK * 10]
    P('   THE %d px (hollow and dark in the box on c245p), x,y: Lum on the standing film / the third copy / the fourth copy: %s' % (len(the), '; '.join('%d,%d: %.1f / %.1f / %.1f%s' % (
        xy[i][0], xy[i][1], L[0][i] / 10.0, L[1][i] / 10.0, L[2][i] / 10.0, '' if K[0][i] == K[1][i] == K[2][i] == 1 else ' (parts %d %d %d)' % (K[0][i], K[1][i], K[2][i])) for i in the)))
    P('   OF THOSE %d: at 40 or over on the standing film %d, on the third copy %d, on the fourth copy %d; Lum on the fourth copy %s' % (len(the), sum(1 for i in the if L[0][i] >= 400), sum(1 for i in the if L[1][i] >= 400), sum(1 for i in the if L[2][i] >= 400), rg([L[2][i] for i in the])))
    for a, b in ((2, 1), (2, 0)):
        df = [i for i in range(N) if K[a][i] != K[b][i] or L[a][i] != L[b][i]]; by = {}
        for i in df: by.setdefault(K[a][i], []).append((L[a][i] - L[b][i]) / 10.0)
        P('   PX OF THE PATCH THAT DIFFER, %s against %s: %d of %d (part differs %d); in the box %d; %s' % (fs[a][0], fs[b][0], len(df), N, sum(1 for i in df if K[a][i] != K[b][i]), sum(1 for i in df if i in set(inb)),
            '; '.join('%s %d (Lum by %.1f to %.1f)' % (NM.get(k, 'part %d' % k), len(v), min(v), max(v)) for k, v in sorted(by.items())) or 'none'))
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('Read only. Nothing started. Nothing deleted. No test, no bar, no list changes. It names no value for any file and calls nothing MET.')
open('%s/c263py.%s.full.txt' % (D, label), 'w').write('\n'.join(out) + '\n')
cut = [l[:620] for l in out]
for l in cut[:lim]: print(l)
print('(%d lines left out of %d; limit %d)' % (max(0, len(cut) - lim), len(cut), lim))
